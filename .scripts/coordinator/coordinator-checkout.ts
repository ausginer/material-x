/**
 * The main checkout as the coordinator's command sees it: the files that the
 * command owns there, the lock on them, and the slots.
 */
import { execFile } from 'node:child_process';
import { mkdir, readFile, rename, rm, stat, writeFile } from 'node:fs/promises';
import { basename, dirname, join } from 'node:path';
import { lock } from '../shared/lock.ts';

/** A call that is refused for its form or its content, and changed nothing. */
export class Refusal extends Error {}

export type Checkout = Readonly<{
  /** The questions that wait for the owner. */
  ownerStack: string;
  /** The coordinator's resume note. */
  note: string;
  /** What `wait` has reported. */
  pullRequests: string;
  /** Where a file is written before it takes its place. */
  temporary: string;
  lock: string;
}>;

export type Slot = Readonly<{
  /** The slot's letter, or `main` for the main checkout. */
  slot: string;
  /** `null` when the head is detached. */
  branch: string | null;
  head: string;
  changed: number;
  /** `null` when `origin` has no such branch. */
  unpushed: number | null;
}>;

/**
 * Runs `git`, and rejects with its message unless it exits 0. It takes no
 * optional lock, such as the index's for `git status`, because a role may be
 * working in the worktree.
 */
export async function git(
  cwd: string,
  args: readonly string[],
): Promise<string> {
  return await new Promise((done, reject) => {
    execFile(
      'git',
      ['--no-optional-locks', ...args],
      { cwd, maxBuffer: 64 * 1024 * 1024 },
      (error, stdout, stderr) => {
        if (error) {
          reject(
            new Error(
              `git ${args.join(' ')} failed in ${cwd}: ${stderr.trim() || error.message}`,
              { cause: error },
            ),
          );
        } else {
          done(stdout);
        }
      },
    );
  });
}

/** Whether git takes the name for a branch as it is. It expands `@{-1}`. */
export async function isBranchName(name: string): Promise<boolean> {
  const taken = await git(import.meta.dirname, [
    'check-ref-format',
    '--branch',
    name,
  ]).catch(() => null);

  return taken?.trimEnd() === name;
}

/** Each worktree's fields by name, the main checkout's first. */
async function worktrees(): Promise<
  ReadonlyArray<ReadonlyMap<string, string>>
> {
  const listing = await git(import.meta.dirname, [
    'worktree',
    'list',
    '--porcelain',
    '-z',
  ]);

  return listing
    .split('\0\0')
    .filter(Boolean)
    .map(
      (block) =>
        new Map(
          block.split('\0').map((field) => {
            const [name, ...value] = field.split(' ');
            return [name!, value.join(' ')];
          }),
        ),
    );
}

export async function findCheckout(): Promise<Checkout> {
  const [listing, common] = await Promise.all([
    worktrees(),
    git(import.meta.dirname, [
      'rev-parse',
      '--path-format=absolute',
      '--git-common-dir',
    ]),
  ]);
  const root = listing[0]!.get('worktree')!;
  const own = join(root, '.coordinator');

  return {
    ownerStack: join(root, 'owner-stack.md'),
    note: join(own, 'resume.md'),
    pullRequests: join(own, 'pull-requests.json'),
    temporary: own,
    lock: join(common.trimEnd(), 'coordinator.lock'),
  };
}

/** Runs `work` while no other call of the command reads or writes a file to change it. */
export async function locked<T>(
  checkout: Checkout,
  work: () => Promise<T>,
): Promise<T> {
  const release = await lock(checkout.lock);

  try {
    return await work();
  } finally {
    await release();
  }
}

/** The file's text, or `null` when there is no such file. */
export async function readText(path: string): Promise<string | null> {
  try {
    return await readFile(path, 'utf8');
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      return null;
    }

    throw error;
  }
}

/**
 * Replaces each file whole. All the new texts are on disk before the first one
 * takes its place, so a disk that is full changes no file.
 */
export async function replaceFiles(
  checkout: Checkout,
  files: ReadonlyArray<readonly [path: string, text: string]>,
): Promise<void> {
  await mkdir(checkout.temporary, { recursive: true });
  const written = files.map(
    ([path, text]) =>
      [
        path,
        join(checkout.temporary, `.${basename(path)}.${process.pid}.tmp`),
        text,
      ] as const,
  );

  try {
    for (const [, temporary, text] of written) {
      // oxlint-disable-next-line no-await-in-loop
      await writeFile(temporary, text);
    }

    for (const [path, temporary] of written) {
      // oxlint-disable-next-line no-await-in-loop
      await rename(temporary, path);
    }
  } catch (error) {
    await Promise.all(
      written.map(
        async ([, temporary]) => await rm(temporary, { force: true }),
      ),
    );
    throw error;
  }
}

/** Whether `path` exists. A locked worktree's entry outlives its directory. */
async function exists(path: string): Promise<boolean> {
  try {
    await stat(path);
    return true;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      return false;
    }

    throw error;
  }
}

/** The number of commits that `origin`'s branch lacks, as the last fetch left it. */
async function countUnpushed(
  path: string,
  branch: string,
): Promise<number | null> {
  const remote = `refs/remotes/origin/${branch}`;
  const known = await git(path, ['for-each-ref', '--format=x', remote]);

  return known === ''
    ? null
    : Number(await git(path, ['rev-list', '--count', `${remote}..HEAD`]));
}

/**
 * The directory of the slot, or `null` when there is none. `cl` keeps the slots
 * in `worktrees/` beside the main checkout. Another worktree, such as a scratch
 * one with the same name, is no slot.
 */
export async function findSlot(slot: string): Promise<string | null> {
  const [main, ...others] = await worktrees();
  const path = join(dirname(main!.get('worktree')!), 'worktrees', slot);

  return others.some((fields) => fields.get('worktree') === path) &&
    (await exists(path))
    ? path
    : null;
}

/** Every worktree whose directory exists. */
export async function readSlots(): Promise<readonly Slot[]> {
  const slots = await Promise.all(
    (await worktrees()).map(async (fields, index): Promise<Slot | null> => {
      const path = fields.get('worktree')!;

      if (fields.has('bare') || !(await exists(path))) {
        return null;
      }

      const branch = fields.get('branch')?.slice('refs/heads/'.length) ?? null;
      const [changes, unpushed] = await Promise.all([
        git(path, ['status', '--porcelain', '--untracked-files=all']),
        branch === null ? null : countUnpushed(path, branch),
      ]);

      return {
        slot: index === 0 ? 'main' : basename(path),
        branch,
        head: fields.get('HEAD')!,
        changed: changes.split('\n').length - 1,
        unpushed,
      };
    }),
  );

  return slots.filter((slot) => slot !== null);
}
