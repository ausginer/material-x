// Whether the started command stops when its test times out. Runs a copy of
// `tests/compare.node.test.ts` whose limit is 700 ms, as it is and then without
// `signal`, samples the live `compare.ts` processes every 20 ms, and lists the
// scratch copies of `src` that a run leaves in its own temporary directory.
//
//   node .plan/reviews/dry-checks-1/feature-proof-claude-probes/timeout.mjs    (from packages/drag)
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';

const COPY = 'tests/compare-timeout-probe.node.test.ts';
const COMMAND = resolve('bench/compare.ts');

/** The live processes whose script is this package's `compare.ts`, by PID. */
async function live() {
  const found = new Map();

  for (const pid of await readdir('/proc')) {
    if (/^\d+$/.test(pid)) {
      const args = (
        await readFile(`/proc/${pid}/cmdline`, 'utf8').catch(() => '')
      ).split('\0');

      if (args[1] === COMMAND) {
        found.set(pid, args.slice(2).join(' ').trim());
      }
    }
  }

  return found;
}

function replaceOnce(text, find, replace) {
  if (text.split(find).length !== 2) {
    throw new Error(`the text does not occur exactly once: ${find}`);
  }

  return text.replace(find, () => replace);
}

const limited = replaceOnce(
  await readFile('tests/compare.node.test.ts', 'utf8'),
  'TIMEOUT = 120_000',
  'TIMEOUT = 700',
);

if ((await live()).size > 0) {
  throw new Error('another run of compare.ts is live');
}

for (const [name, text] of [
  ['as it is, with a limit of 700 ms', limited],
  [
    'the same without `signal`',
    replaceOnce(limited, '    signal,\n    stdio', '    stdio'),
  ],
]) {
  const scratch = await mkdtemp(join(tmpdir(), 'timeout-probe-'));

  await writeFile(COPY, text);

  try {
    const start = performance.now();
    const at = () => Math.round(performance.now() - start);
    const seen = new Map();
    const run = spawn(
      'aube',
      ['exec', 'just', 'test', '--project', 'node', COPY],
      {
        env: { ...process.env, NO_COLOR: '1', TMPDIR: scratch },
        stdio: ['ignore', 'pipe', 'pipe'],
      },
    );
    let output = '';
    let ended;

    run.stdout.setEncoding('utf8').on('data', (part) => (output += part));
    run.stderr.setEncoding('utf8').on('data', (part) => (output += part));

    const closed = once(run, 'exit').then(([code]) => {
      ended = at();
      return code;
    });

    // Until vitest has ended and no command has been live for 2 s.
    for (let quiet = 0; quiet < 100;) {
      const now = await live();

      for (const [pid, args] of now) {
        seen.set(pid, {
          args,
          first: seen.get(pid)?.first ?? at(),
          last: at(),
        });
      }

      quiet = ended === undefined || now.size > 0 ? 0 : quiet + 1;
      await sleep(20);
    }

    const code = await closed;

    console.log(`=== ${name}\n`);
    console.log(
      output
        .split('\n')
        .filter((line) => /[×✓] |Error: |Tests  /.test(line))
        .join('\n'),
    );
    console.log(`\nvitest exits ${code} at ${ended} ms`);

    for (const { args, first, last } of seen.values()) {
      console.log(`compare.ts ${args}: live from ${first} to ${last} ms`);
    }

    const left = (await readdir(scratch)).filter((entry) =>
      entry.startsWith('drag-'),
    );

    console.log(`scratch copies left: ${left.length}\n`);
  } finally {
    await rm(COPY, { force: true });
    await rm(scratch, { force: true, recursive: true });
  }
}
