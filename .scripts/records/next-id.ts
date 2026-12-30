#!/usr/bin/env node
/**
 * Reserves the next number of a record family and prints its address.
 *
 * ```
 * .scripts/next-id.sh repo:RD
 * .scripts/next-id.sh drag:DRI
 * ```
 *
 * **The number is one more than the highest in use on this machine** (`repo:RD-76`):
 * on every local branch and every `origin` branch after a fetch, in every
 * worktree's files, committed or not, and in the ledger of numbers already
 * handed out. Each source is read for the family's entry headings in the scope's
 * current-state documents, with the resolver's heading pattern, so a decision in
 * an index, on a branch from before the decisions moved to files, counts too.
 * Numbers never go back: a reserved number that is never written is a gap.
 *
 * **The ledger is `record-ids` in the repository's common `.git`,** which every
 * worktree shares, one line per number: the address, the time, the worktree and
 * the branch. It isn't tracked or pushed. Reading it, choosing the number and
 * appending it happen under one exclusive lock, so two runs give two numbers.
 * The fetch and the reading of refs and worktrees come before the lock: what
 * another run reserved meanwhile is in the ledger, read under the lock.
 *
 * **The lock is `flock(1)` on `record-ids.lock`, held by a child process** whose
 * standard input is this process's pipe. When this process ends in any way, the
 * pipe closes, the child exits and the kernel releases the lock, so a run that
 * died leaves nothing to break.
 *
 * It writes no record file. Exit 64 refuses the argument: a family that isn't
 * handed out, or an address that isn't `<scope>:<family>`. Exit 1 is a failure
 * that reserved nothing, such as a fetch that fails twice.
 */
import { execFile } from 'node:child_process';
import { appendFile, readFile, stat } from 'node:fs/promises';
import { join, posix, resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { lock } from '../shared/lock.ts';
import { headings, SCOPES, workingTree, type Document } from './entry.ts';

const REPOSITORY = resolve(import.meta.dirname, '../..');

const FAMILY = /^([a-z][a-z0-9-]*):([A-Za-z][A-Za-z0-9]*)$/u;

/** Exit status for an argument that is refused, as `sysexits.h`'s `EX_USAGE`. */
const REFUSED = 64;

/**
 * Test hook: milliseconds a run waits between reading the ledger and appending
 * to it, so that a test can make runs overlap exactly where the lock matters.
 */
const HOLD = Number(process.env['NEXT_ID_TEST_HOLD_MS'] ?? 0);

type GitResult = Readonly<{ code: number; stdout: string; stderr: string }>;

/**
 * Runs `git` in this worktree, and resolves with its status and output. The
 * status is -1 when `git` didn't start or a signal stopped it. The output has no
 * limit, because it grows with the number of branches.
 */
const git = async (args: readonly string[]): Promise<GitResult> =>
  await new Promise((done) => {
    execFile(
      'git',
      [...args],
      { cwd: REPOSITORY, maxBuffer: Infinity },
      (error, stdout, stderr) => {
        done({
          code:
            error === null
              ? 0
              : typeof error.code === 'number'
                ? error.code
                : -1,
          stdout,
          stderr,
        });
      },
    );
  });

const exit = (code: number, message: string): never => {
  process.stderr.write(`${message}\n`);
  process.exit(code);
};

/** Runs `git` and fails, reserving nothing, when it doesn't exit 0. */
async function gitOrFail(args: readonly string[]): Promise<string> {
  const { code, stdout, stderr } = await git(args);

  if (code !== 0) {
    exit(1, `git ${args.join(' ')} failed, so nothing is reserved\n${stderr}`);
  }

  return stdout;
}

/**
 * Fetches `origin`, and tries once more on failure: two sessions that fetch at
 * once can fail on a ref's lock.
 */
async function fetchOrigin(): Promise<void> {
  const args = ['fetch', '--quiet', '--no-write-fetch-head', 'origin'];

  if ((await git(args)).code === 0) {
    return;
  }

  await delay(500);
  const { code, stderr } = await git(args);

  if (code !== 0) {
    exit(1, `git fetch origin failed twice, so nothing is reserved\n${stderr}`);
  }
}

/** The numbers of `family` that the entry headings in `lines` claim. */
function numbers(lines: readonly string[], family: string): number[] {
  return headings(lines).flatMap(({ local }) => {
    const dash = local.lastIndexOf('-');

    return local.slice(0, dash) === family
      ? [Number(local.slice(dash + 1))]
      : [];
  });
}

/**
 * The family's numbers on every local and `origin` branch, read from the
 * scope's current-state paths at each ref's tree.
 */
async function onRefs(
  pathspecs: readonly string[],
  family: string,
): Promise<number[]> {
  const refs = (
    await gitOrFail([
      'for-each-ref',
      '--format=%(refname)',
      'refs/heads',
      'refs/remotes/origin',
    ])
  )
    .split('\n')
    .filter(Boolean);

  if (refs.length === 0) {
    return [];
  }

  // `git grep` exits 1 when nothing matches, which is an answer and not a failure.
  // It skips a file that it can't read and still exits 0 or 1, so its message on
  // standard error is the only sign of a skipped file.
  const { code, stdout, stderr } = await git([
    'grep',
    '-h',
    '-E',
    `^#### ${family}-[0-9]+`,
    ...refs,
    '--',
    ...pathspecs,
  ]);

  if ((code !== 0 && code !== 1) || stderr !== '') {
    exit(1, `git grep failed, so nothing is reserved\n${stderr}`);
  }

  return numbers(stdout.split('\n'), family);
}

/**
 * The family's numbers in every worktree's files, tracked or not. A worktree
 * whose path is missing is skipped and named on standard error.
 */
async function inWorktrees(
  documents: (path: string) => Promise<readonly Document[]>,
  family: string,
): Promise<number[]> {
  const paths = (await gitOrFail(['worktree', 'list', '--porcelain', '-z']))
    .split('\0\0')
    .map((block) => block.split('\0'))
    .filter((fields) => !fields.includes('bare'))
    .flatMap((fields) =>
      fields
        .filter((field) => field.startsWith('worktree '))
        .map((field) => field.slice('worktree '.length)),
    );
  const found = await Promise.all(
    paths.map(async (path) => {
      try {
        await stat(path);
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
          process.stderr.write(
            `skipped the worktree ${path}: its path doesn't exist\n`,
          );
          return [];
        }

        throw error;
      }

      return (await documents(path)).flatMap(({ source }) =>
        numbers(source.split('\n'), family),
      );
    }),
  );

  return found.flat();
}

/** The numbers of `address`'s family that the ledger's lines hand out. */
function inLedger(ledger: string, family: string, scope: string): number[] {
  const prefix = `${scope}:${family}-`;

  return ledger
    .split('\n')
    .map((line) => line.split('\t')[0]!)
    .filter((address) => address.startsWith(prefix))
    .map((address) => Number(address.slice(prefix.length)))
    .filter((number) => Number.isInteger(number));
}

const handedOut = [...SCOPES].flatMap(([name, { minted = [] }]) =>
  minted.map((family) => `${name}:${family}`),
);
const [argument, ...rest] = process.argv.slice(2);

if (argument === undefined || rest.length > 0) {
  exit(REFUSED, 'usage: .scripts/next-id.sh <scope>:<family>    e.g. repo:RD');
}

const parsed =
  FAMILY.exec(argument!) ??
  exit(
    REFUSED,
    `not a qualified family: ${argument!}\n` +
      `a family is <scope>:<family>, such as repo:RD; this script hands out ${handedOut.join(', ')}`,
  );
const [, scopeName, family] = parsed;
const scope = SCOPES.get(scopeName!);

if (!scope?.minted?.includes(family!)) {
  exit(
    REFUSED,
    `${argument!} isn't handed out: this script hands out ${handedOut.join(', ')}\n` +
      'a finding is an issue with a `tier:` label, and GitHub numbers it (.agents/docs/findings.md)',
  );
}

await fetchOrigin();

const pathspecs = scope!.currentState.map((entry) =>
  posix.join(scope!.root, entry),
);
const [common, branch, refs, worktrees] = await Promise.all([
  gitOrFail(['rev-parse', '--path-format=absolute', '--git-common-dir']),
  gitOrFail(['branch', '--show-current']),
  onRefs(pathspecs, family!),
  inWorktrees(async (path) => await workingTree(scope!, path), family!),
]);
const ledgerPath = join(common.trim(), 'record-ids');
const release = await lock(`${ledgerPath}.lock`);

let ledger = '';

try {
  ledger = await readFile(ledgerPath, 'utf8');
} catch (error) {
  if ((error as NodeJS.ErrnoException).code !== 'ENOENT') {
    throw error;
  }
}

if (HOLD > 0) {
  await delay(HOLD);
}

// Every branch repeats the family's numbers, so there are too many for the
// arguments of one `Math.max` call.
const highest = [
  ...refs,
  ...worktrees,
  ...inLedger(ledger, family!, scopeName!),
].reduce((left, right) => Math.max(left, right), 0);
const address = `${scopeName!}:${family!}-${highest + 1}`;

await appendFile(
  ledgerPath,
  `${address}\t${new Date().toISOString()}\t${REPOSITORY}\t${branch.trim() || '(detached)'}\n`,
);
await release();

process.stdout.write(`${address}\n`);
