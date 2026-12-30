/**
 * Runs `.scripts/next-id.sh` of a source tree in fixture repositories, each with
 * its own ledger, in the cases that #1282's rows don't have.
 *
 *     node edges.ts <source tree> [case ...]
 */
import { execFile, execFileSync } from 'node:child_process';
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const [tree, ...only] = process.argv.slice(2);
const git = (cwd: string, args: readonly string[], input?: string): string =>
  execFileSync(
    'git',
    [
      '-c',
      'commit.gpgsign=false',
      '-c',
      'user.name=F',
      '-c',
      'user.email=f@example.invalid',
      '-c',
      'gc.auto=0',
      ...args,
    ],
    {
      cwd,
      input,
      encoding: 'utf8',
      maxBuffer: Infinity,
      stdio: ['pipe', 'pipe', 'pipe'],
    },
  );

function fixture(): { base: string; main: string } {
  const base = mkdtempSync(join(tmpdir(), 'next-id-edges-'));
  const main = join(base, 'main');
  git(base, ['init', '-q', '--bare', '-b', 'main', join(base, 'origin.git')]);
  git(base, ['init', '-q', '-b', 'main', main]);
  mkdirSync(join(main, '.scripts'));
  for (const name of ['next-id.sh', 'records', 'shared']) {
    cpSync(join(tree!, '.scripts', name), join(main, '.scripts', name), {
      recursive: true,
    });
  }
  commit(main, '.plan/decisions/RD-1.md', '#### RD-1 — Repository\n');
  git(main, ['remote', 'add', 'origin', join(base, 'origin.git')]);
  git(main, ['push', '-q', 'origin', 'main']);
  return { base, main };
}

function commit(main: string, path: string, source: string): void {
  mkdirSync(join(main, path, '..'), { recursive: true });
  writeFileSync(join(main, path), source);
  git(main, ['add', '.']);
  git(main, ['commit', '-q', '-m', path]);
}

const run = async (
  main: string,
  env: Record<string, string> = {},
): Promise<string> =>
  await new Promise((done) => {
    const from = Date.now();
    execFile(
      join(main, '.scripts/next-id.sh'),
      ['repo:RD'],
      { cwd: main, env: { ...process.env, ...env } },
      (error, out, err) => {
        const ledger = join(main, '.git/record-ids');
        const text = err
          .split('\n')
          .filter((line) => /Error|error|failed|fatal|unable/u.test(line))
          .slice(0, 4)
          .map((line) => line.slice(0, 160));
        done(
          `exit ${error ? String(error.code) : 0}, prints ${JSON.stringify(out)}, ledger ${existsSync(ledger) ? JSON.stringify(readFileSync(ledger, 'utf8').split('\t')[0]) : 'empty'}, ${((Date.now() - from) / 1000).toFixed(1)} s\n    stderr: ${JSON.stringify(text)}`,
        );
      },
    );
  });

/** A `git` that runs `body` before the real one. */
function shim(base: string, body: string): Record<string, string> {
  mkdirSync(join(base, 'bin'));
  writeFileSync(
    join(base, 'bin/git'),
    `#!/bin/sh\n${body}\nPATH='${process.env['PATH']!}' exec git "$@"\n`,
    { mode: 0o755 },
  );
  return { PATH: `${join(base, 'bin')}:${process.env['PATH']!}` };
}

function branches(
  main: string,
  count: number,
  name: (index: number) => string,
): void {
  const head = git(main, ['rev-parse', 'HEAD']).trim();
  git(
    main,
    ['update-ref', '--stdin'],
    Array.from(
      { length: count },
      (_, index) => `create refs/heads/${name(index)} ${head}\n`,
    ).join(''),
  );
  git(main, ['pack-refs', '--all']);
}

const many =
  (count: number) =>
  async (main: string): Promise<string> => {
    branches(
      main,
      count,
      (index) => `material-x/some-unit-name-${String(index).padStart(6, '0')}`,
    );
    return await run(main);
  };

const cases: Record<string, (main: string, base: string) => Promise<string>> = {
  'grep prints a part and is stopped by SIGTERM': async (main, base) =>
    await run(
      main,
      shim(
        base,
        'if [ "$1" = grep ]; then echo "#### RD-1 — Part"; kill -TERM $$; fi',
      ),
    ),
  'grep exits 2': async (main, base) =>
    await run(main, shim(base, 'if [ "$1" = grep ]; then exit 2; fi')),
  'for-each-ref is stopped': async (main, base) =>
    await run(
      main,
      shim(base, 'if [ "$1" = for-each-ref ]; then kill -KILL $$; fi'),
    ),
  'worktree list is stopped': async (main, base) =>
    await run(
      main,
      shim(base, 'if [ "$1" = worktree ]; then kill -KILL $$; fi'),
    ),
  'fetch is stopped twice': async (main, base) =>
    await run(main, shim(base, 'if [ "$1" = fetch ]; then kill -KILL $$; fi')),
  'the headings are 600 MiB together': async (main) => {
    git(main, ['switch', '-q', '-c', 'long']);
    commit(
      main,
      '.plan/decisions/RD-9.md',
      `#### RD-9 — ${'x'.repeat(2 ** 20)}\n`,
    );
    branches(main, 600, (index) => `long-${index}`);
    git(main, ['switch', '-q', 'main']);
    return await run(main);
  },
  '20,000 branches': many(20_000),
  '35,000 branches': many(35_000),
  '45,000 branches': many(45_000),
  'the highest number is in a file whose object is missing': async (main) => {
    git(main, ['switch', '-q', '-c', 'broken']);
    commit(main, '.plan/decisions/RD-15.md', '#### RD-15 — Highest\n');
    const blob = git(main, [
      'rev-parse',
      'HEAD:.plan/decisions/RD-15.md',
    ]).trim();
    git(main, ['switch', '-q', 'main']);
    rmSync(join(main, '.git/objects', blob.slice(0, 2), blob.slice(2)), {
      force: true,
    });
    return await run(main);
  },
};

for (const [name, probe] of Object.entries(cases)) {
  if (only.length > 0 && !only.includes(name)) continue;
  const { base, main } = fixture();
  try {
    console.log(`${name}\n    ${await probe(main, base)}`);
  } finally {
    rmSync(base, { recursive: true, force: true });
  }
}
