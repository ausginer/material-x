/**
 * Runs `.scripts/records/next-id.ts` as it is at a commit against this
 * repository, and reserves nothing: the copy that runs doesn't append to the
 * ledger. With `--kill-grep`, a signal stops `git grep`.
 *
 *     node .plan/next-id-stack-1/probes/dry-run.ts <commit> <family> [--kill-grep]
 */
import { execFile, spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { promisify } from 'node:util';

const REPOSITORY = resolve(import.meta.dirname, '../../..');
const [commit, family, kill] = process.argv.slice(2);
const { stdout } = await promisify(execFile)(
  'git',
  ['show', `${commit!}:.scripts/records/next-id.ts`],
  { cwd: REPOSITORY },
);

const source = (
  [
    ["resolve(import.meta.dirname, '../..')", JSON.stringify(REPOSITORY)],
    [
      "'../shared/lock.ts'",
      JSON.stringify(`${REPOSITORY}/.scripts/shared/lock.ts`),
    ],
    ["'./entry.ts'", JSON.stringify(`${REPOSITORY}/.scripts/records/entry.ts`)],
    ['await appendFile(', 'void String('],
    ['import { appendFile, readFile, stat }', 'import { readFile, stat }'],
  ] as const
).reduce((text, [anchor, replacement]) => {
  if (text.split(anchor).length !== 2) {
    throw new Error(`not found exactly once: ${anchor}`);
  }

  return text.replace(anchor, () => replacement);
}, stdout);

const directory = await mkdtemp(join(tmpdir(), 'next-id-dry-run-'));

try {
  await writeFile(join(directory, 'next-id.ts'), source);
  await writeFile(
    join(directory, 'git'),
    `#!/bin/sh\nif [ "$1" = grep ]; then kill -KILL $$; fi\nPATH='${process.env['PATH']!}' exec git "$@"\n`,
    { mode: 0o755 },
  );
  const run = spawn('node', [join(directory, 'next-id.ts'), family!], {
    stdio: 'inherit',
    env: {
      ...process.env,
      ...(kill === '--kill-grep' && {
        PATH: `${directory}:${process.env['PATH']!}`,
      }),
    },
  });
  const [code] = await once(run, 'exit');

  process.stdout.write(`exit ${String(code)}\n`);
} finally {
  await rm(directory, { recursive: true, force: true });
}
