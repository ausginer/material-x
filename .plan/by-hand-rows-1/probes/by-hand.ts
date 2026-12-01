// Reads which of the spec rows' `effective` reads return a value that a
// production package gives by hand: through `append`, or in the object that
// `t.set` takes instead of a set's name. It classifies each such value as a
// Material token name, a value from tproc's motion table, a literal, a
// `CSSVariable.ref` or a formula over references.
//
//     node .plan/by-hand-rows-1/probes/by-hand.ts <reads.jsonl>
//
// `reads.jsonl` is what `.plan/by-name-rows-1/probes/reads.sh` writes. Each
// value given by hand is replaced with a marked string before any package
// builds, so a read that returns the marker took its value from that entry,
// at the read state, from a parent state, or through another package's
// `effective` that the package appends.
import { readFileSync } from 'node:fs';
import { relative } from 'node:path';
import motionEffects from '@ydinjs/tproc/default/motion-effects.js';
import { t } from '@ydinjs/tproc/index.js';
import { TokenPackageProcessor } from '@ydinjs/tproc/TokenPackageProcessor.js';

const MARK = 'by-hand:';
const given: Array<Readonly<{ channel: string; value: unknown }>> = [];

function mark(channel: string, tokens: object): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(tokens).map(([token, value]) => {
      if (typeof value !== 'string' && typeof value !== 'number') {
        return [token, value];
      }

      given.push({ channel, value });
      return [token, `${MARK}${given.length - 1}`];
    }),
  );
}

const append = TokenPackageProcessor.prototype.append;

TokenPackageProcessor.prototype.append = function markedAppend(group, tokens) {
  return append.call(this, group, mark('append', tokens) as typeof tokens);
};

const set = t.set;

t.set = (setOrSetName) =>
  set(
    typeof setOrSetName === 'string'
      ? setOrSetName
      : (mark('set', setOrSetName) as typeof setOrSetName),
  );

const { resolveTokenContract } =
  await import('../../../packages/material-x/tests/support/visual-contracts.node.ts');

type Read = Readonly<{
  test: string;
  contract: string;
  state: string;
  tokens: readonly string[];
}>;

const motion = new Set<unknown>(Object.values(motionEffects));

/** What kind of value `value` is. */
function kind(value: unknown): string {
  if (typeof value === 'number') {
    return 'literal';
  }

  const text = String(value);

  if (text.startsWith('md.')) {
    return 'name';
  }

  if (/^var\(--[^,()]+(?:, [^()]*)?\)$/u.test(text)) {
    return 'reference';
  }

  if (text.includes('var(')) {
    return 'formula';
  }

  return motion.has(value) ? 'motion' : 'literal';
}

const reads: Read[] = readFileSync(process.argv[2]!, 'utf8')
  .split('\n')
  .filter(Boolean)
  .map((line) => JSON.parse(line) as Read);

const root = new URL('../../../', import.meta.url).pathname;
const found = new Map<string, string>();
let total = 0;

/*
 * A marked name that resolves to a composite stays one marked string, so a
 * sub-token read finds its marker on the nearest prefix.
 */
async function read(request: Read, token: string): Promise<string | null> {
  const segments = token.split('.');

  for (let end = segments.length; end > 0; end -= 1) {
    let value: string | number | undefined;

    try {
      const path = segments.slice(0, end).join('.');
      ({
        values: { [path]: value },
      } = await resolveTokenContract({ ...request, tokens: [path] }));
    } catch {
      continue;
    }

    if (typeof value !== 'string' || !value.startsWith(MARK)) {
      return null;
    }

    const rest = segments.slice(end).join('.');
    const channels: string[] = [];
    let entry = given[Number(value.slice(MARK.length))]!;
    channels.push(entry.channel);

    // A package that appends another package's `effective` copies that
    // package's marked values, so the marker leads to the original entry.
    while (typeof entry.value === 'string' && entry.value.startsWith(MARK)) {
      entry = given[Number(entry.value.slice(MARK.length))]!;
      channels.push(entry.channel);
    }

    return [
      kind(entry.value),
      channels.join(' of '),
      JSON.stringify(entry.value) + (rest ? ` (${rest})` : ''),
    ].join('\t');
  }

  throw new Error(`No value for ${request.contract} ${request.state} ${token}`);
}

for (const request of reads) {
  for (const token of request.tokens) {
    total += 1;
    const source = await read(request, token);

    if (source) {
      const [what, ...rest] = source.split('\t');
      found.set(
        [
          what,
          relative(root, request.test),
          request.contract,
          request.state,
          token,
          ...rest,
        ].join('\t'),
        what!,
      );
    }
  }
}

const counts: Record<string, number> = {};

for (const what of found.values()) {
  counts[what] = (counts[what] ?? 0) + 1;
}

console.log(`reads: ${reads.length} requests, ${total} token reads`);
console.log(
  `by hand: ${found.size} distinct (kind, file, contract, state, token): ${JSON.stringify(counts)}`,
);
console.log('kind\tfile\tcontract\tstate\ttoken\tchannel\tvalue given');

for (const line of [...found.keys()].sort()) {
  console.log(line);
}
