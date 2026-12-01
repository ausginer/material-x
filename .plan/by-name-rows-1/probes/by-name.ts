// Reads which of the spec rows' `effective` reads return a value that a
// production package names by hand: an `append` entry whose value is a Material
// token name, at the read state or inherited from a parent state.
//
//     node .plan/by-name-rows-1/probes/by-name.ts <reads.jsonl>
//
// `reads.jsonl` is what `reads.sh` writes. Each `append` value that names a
// Material token is replaced with a marked literal before any package builds,
// so a read that returns the marker took its value from the naming.
import { readFileSync } from 'node:fs';
import { relative } from 'node:path';
import { TokenPackageProcessor } from '@ydinjs/tproc/TokenPackageProcessor.js';

const MARK = 'by-name:';
const append = TokenPackageProcessor.prototype.append;

TokenPackageProcessor.prototype.append = function markedAppend(group, tokens) {
  const marked = Object.fromEntries(
    Object.entries(tokens).map(([token, value]) => [
      token,
      typeof value === 'string' && value.startsWith('md.')
        ? `${MARK}${value}`
        : value,
    ]),
  );

  return append.call(this, group, marked);
};

const { resolveTokenContract } =
  await import('../../../packages/material-x/tests/support/visual-contracts.node.ts');

type Read = Readonly<{
  test: string;
  contract: string;
  state: string;
  tokens: readonly string[];
}>;

const reads: Read[] = readFileSync(process.argv[2]!, 'utf8')
  .split('\n')
  .filter(Boolean)
  .map((line) => JSON.parse(line) as Read);

const root = new URL('../../../', import.meta.url).pathname;
const found = new Set<string>();
let total = 0;

async function read(
  request: Read,
  token: string,
): Promise<string | number | undefined> {
  try {
    const { values } = await resolveTokenContract({
      ...request,
      tokens: [token],
    });
    return values[token];
  } catch {
    return undefined;
  }
}

/*
 * A name that resolves to a composite, such as a typescale, expands into
 * sub-tokens (`title.font` into `title.font.font-size`, …). Marked, it stays one
 * literal, so a sub-token read finds its marker on the nearest prefix.
 */
async function named(request: Read, token: string): Promise<string | null> {
  const segments = token.split('.');

  for (let end = segments.length; end > 0; end -= 1) {
    const value = await read(request, segments.slice(0, end).join('.'));

    if (value === undefined) {
      continue;
    }

    if (typeof value === 'string' && value.startsWith(MARK)) {
      const rest = segments.slice(end).join('.');
      return value.slice(MARK.length) + (rest ? ` (${rest})` : '');
    }

    return null;
  }

  throw new Error(`No value for ${request.contract} ${request.state} ${token}`);
}

for (const request of reads) {
  for (const token of request.tokens) {
    total += 1;
    const name = await named(request, token);

    if (name) {
      found.add(
        [
          relative(root, request.test),
          request.contract,
          request.state,
          token,
          name,
        ].join('\t'),
      );
    }
  }
}

console.log(`reads: ${reads.length} requests, ${total} token reads`);
console.log(`by-name: ${found.size} distinct (file, contract, state, token)`);
console.log('file\tcontract\tstate\ttoken\tnamed token');

for (const line of [...found].sort()) {
  console.log(line);
}
