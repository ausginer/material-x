/**
 * Runs `.scripts/next-id.sh` of a source tree in fixture repositories, each with
 * its own ledger, where git can't read a part of the branches, and where it reads
 * all of them. Each fixture has RD-1 on `main`, and `broken` has the number 15.
 *
 *     node recheck.ts <source tree>
 */
import { execFileSync, spawnSync } from 'node:child_process';
import {
  chmodSync,
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const [tree] = process.argv.slice(2);
const ENV = {
  ...process.env,
  GIT_CONFIG_SYSTEM: '/dev/null',
  GIT_CONFIG_GLOBAL: '/dev/null',
  GIT_AUTHOR_NAME: 'F',
  GIT_AUTHOR_EMAIL: 'f@example.invalid',
  GIT_COMMITTER_NAME: 'F',
  GIT_COMMITTER_EMAIL: 'f@example.invalid',
};
const git = (cwd: string, ...args: readonly string[]): string =>
  execFileSync('git', args, {
    cwd,
    env: ENV,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  }).trim();

function commit(main: string, path: string, source: string): void {
  mkdirSync(join(main, path, '..'), { recursive: true });
  writeFileSync(join(main, path), source);
  git(main, 'add', '.');
  git(main, 'commit', '-q', '-m', path);
}

/** The path of the loose object that `revision` names. */
function object(main: string, revision: string): string {
  const id = git(main, 'rev-parse', revision);
  return join(main, '.git/objects', id.slice(0, 2), id.slice(2));
}

type Case = Readonly<{
  family?: string;
  path?: string;
  heading?: string;
  env?: Readonly<Record<string, string>>;
  spoil: (main: string, path: string, base: string) => void;
}>;

const DRAG = {
  family: 'drag:DRO',
  path: 'packages/drag/.plan/decisions/DRO-15.md',
  heading: '#### DRO-15 — Highest\n',
};
const ref = (main: string): string => join(main, '.git/refs/heads/broken');

const cases: Readonly<Record<string, Case>> = {
  'nothing is spoiled': { spoil: () => undefined },
  'the object is missing': {
    spoil: (main, path) => rmSync(object(main, `broken:${path}`)),
  },
  'the object is missing, and no other file has the family': {
    ...DRAG,
    spoil: (main, path) => rmSync(object(main, `broken:${path}`)),
  },
  'git may not open the object': {
    spoil: (main, path) => chmodSync(object(main, `broken:${path}`), 0),
  },
  'git may not open the object, and no other file has the family': {
    ...DRAG,
    spoil: (main, path) => chmodSync(object(main, `broken:${path}`), 0),
  },
  'the object is damaged': {
    spoil: (main, path) => {
      const file = object(main, `broken:${path}`);
      chmodSync(file, 0o644);
      writeFileSync(file, 'damaged');
    },
  },
  "the branch's commit is missing": {
    spoil: (main) => rmSync(object(main, 'broken')),
  },
  'no file anywhere has the family': {
    family: 'drag:DRI',
    spoil: () => undefined,
  },
  'git writes a trace to standard error': {
    env: { GIT_TRACE: '1' },
    spoil: () => undefined,
  },
  "the branch's ref file is empty": {
    spoil: (main) => writeFileSync(ref(main), ''),
  },
  "the branch's ref file is damaged": {
    spoil: (main) => writeFileSync(ref(main), 'damaged\n'),
  },
  "the ref file of origin's branch is empty, and the fetch doesn't ask for it":
    {
      spoil: (main) => {
        git(main, 'push', '-q', 'origin', 'broken');
        git(main, 'branch', '-q', '-D', 'broken');
        git(
          main,
          'config',
          'remote.origin.fetch',
          '+refs/heads/main:refs/remotes/origin/main',
        );
        writeFileSync(join(main, '.git/refs/remotes/origin/broken'), '');
      },
    },
  "git may not open the branch's ref file": {
    spoil: (main) => chmodSync(ref(main), 0),
  },
  "git may not open the directory of the branch's ref": {
    spoil: (main) => {
      git(main, 'branch', '-q', '-m', 'broken', 'unit/broken');
      chmodSync(join(main, '.git/refs/heads/unit'), 0);
    },
  },
  "the branch's name is not a valid one": {
    spoil: (main) =>
      renameSync(ref(main), join(main, '.git/refs/heads/bro..ken')),
  },
  "origin/HEAD names a branch that doesn't exist": {
    spoil: (main) =>
      git(
        main,
        'symbolic-ref',
        'refs/remotes/origin/HEAD',
        'refs/remotes/origin/gone',
      ),
  },
};

for (const [name, probe] of Object.entries(cases)) {
  const base = mkdtempSync(join(tmpdir(), 'next-id-recheck-'));
  const main = join(base, 'main');
  const path = probe.path ?? '.plan/decisions/RD-15.md';
  const family = probe.family ?? 'repo:RD';

  try {
    git(base, 'init', '-q', '--bare', '-b', 'main', join(base, 'origin.git'));
    git(base, 'init', '-q', '-b', 'main', main);
    mkdirSync(join(main, '.scripts'));
    for (const script of ['next-id.sh', 'records', 'shared']) {
      cpSync(join(tree!, '.scripts', script), join(main, '.scripts', script), {
        recursive: true,
      });
    }
    commit(main, '.plan/decisions/RD-1.md', '#### RD-1 — Repository\n');
    git(main, 'remote', 'add', 'origin', join(base, 'origin.git'));
    git(main, 'push', '-q', 'origin', 'main');
    git(main, 'switch', '-q', '-c', 'broken');
    commit(main, path, probe.heading ?? '#### RD-15 — Highest\n');
    git(main, 'switch', '-q', 'main');
    probe.spoil(main, path, base);

    const { status, stdout, stderr } = spawnSync(
      join(main, '.scripts/next-id.sh'),
      [family],
      { cwd: main, env: { ...ENV, ...probe.env }, encoding: 'utf8' },
    );
    const ledger = join(main, '.git/record-ids');
    const refs = spawnSync(
      'git',
      [
        'for-each-ref',
        '--format=%(refname)',
        'refs/heads',
        'refs/remotes/origin',
      ],
      { cwd: main, env: ENV, encoding: 'utf8' },
    );
    const short = (text: string): string =>
      JSON.stringify(
        text
          .split('\n')
          .filter(Boolean)
          .slice(0, 3)
          .map((line) => line.slice(0, 130)),
      );

    console.log(
      `${name} (${family})\n    exit ${status}, prints ${JSON.stringify(stdout)}, ledger ${existsSync(ledger) ? readFileSync(ledger, 'utf8').split('\t')[0] : 'empty'}\n    stderr: ${short(stderr)}`,
    );
    if (refs.stderr !== '') {
      console.log(
        `    for-each-ref: exit ${refs.status}, stderr ${short(refs.stderr)}`,
      );
    }
  } finally {
    spawnSync('chmod', ['-R', 'u+rwX', base]);
    rmSync(base, { recursive: true, force: true });
  }
}
