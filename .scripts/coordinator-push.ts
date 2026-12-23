/**
 * `push`: pushes a commit to its branch once `verify` has passed on the head
 * that is there. A push during a run cancels it, and a commit with `[noci]` gets
 * a reduced run only after a full one has passed.
 */
import { git, isBranchName, Refusal } from './coordinator-checkout.ts';
import { messageOf } from './coordinator-entries.ts';
import { FAILURES, pause, readOpen } from './coordinator-github.ts';

export type Pushed = Readonly<{ branch: string; commit: string }> &
  (
    | Readonly<{
        pushed: true;
        /** The run that it waited for, or `null` when the branch had the commit. */
        verify: string | null;
      }>
    | Readonly<{
        pushed: false;
        /** Every condition that isn't met. */
        refused: readonly string[];
      }>
  );

type Reading =
  | Readonly<{ state: 'pending' }>
  /** The head has no run. */
  | Readonly<{ state: 'none' }>
  /** The branch already has the commit. */
  | Readonly<{ state: 'there' }>
  | Readonly<{ state: 'passed'; run: string }>
  | Readonly<{ state: 'refused'; refused: readonly string[] }>;

const SHA = /^[0-9a-f]{40}$/u;
/**
 * How many readings in a row can find no run of `verify` on the head. GitHub
 * creates the run some time after the push.
 */
const RUNLESS = 10;

/** Runs `git` in the repository that has this file. */
async function read(...args: readonly string[]): Promise<string> {
  return await git(import.meta.dirname, args);
}

/** The head of `origin`'s branch, whose commits are here then, or `null`. */
async function fetchHead(branch: string): Promise<string | null> {
  const ref = `refs/heads/${branch}`;
  const [head] = (await read('ls-remote', 'origin', ref)).split('\t');

  if (!head) {
    return null;
  }

  await read(
    'fetch',
    '--quiet',
    'origin',
    `+${ref}:refs/remotes/origin/${branch}`,
  );

  return head;
}

async function isAncestor(first: string, second: string): Promise<boolean> {
  try {
    await read('merge-base', '--is-ancestor', first, second);
    return true;
  } catch (error) {
    const { code } = (error as Readonly<{ cause: { code?: unknown } }>).cause;

    if (code === 1) {
      return false;
    }

    throw error;
  }
}

async function readOnce(branch: string, commit: string): Promise<Reading> {
  const head = await fetchHead(branch);

  if (head !== null && (await isAncestor(commit, head))) {
    return { state: 'there' };
  }

  const open = (await readOpen()).filter(
    (candidate) => candidate.branch === branch && !candidate.fork,
  );
  const [pullRequest] = open;

  if (head === null || !pullRequest) {
    return {
      state: 'refused',
      refused: ['the branch has no open pull request'],
    };
  }

  // GitHub's list can be behind the branch, and its result is then an old head's.
  const verdict = pullRequest.head === head ? pullRequest.verify.verify : null;
  const refused = [
    ...((await isAncestor(head, commit))
      ? []
      : [`the commit doesn't have the pushed head ${head} in its history`]),
    ...(open.some(({ autoMerge }) => autoMerge)
      ? ['its pull request is armed']
      : []),
    ...(open.some(({ queue }) => queue !== null)
      ? ['the merge queue holds its pull request']
      : []),
    ...(verdict?.result === 'failed' || verdict?.result === 'cancelled'
      ? [
          `verify on the pushed head: ${[verdict.result, ...verdict.failedJobs].join(', ')}`,
        ]
      : []),
  ];

  return refused.length > 0
    ? { state: 'refused', refused }
    : verdict?.result === 'passed'
      ? { state: 'passed', run: verdict.run! }
      : { state: verdict?.result === 'pending' ? 'pending' : 'none' };
}

/** Reads until the state is neither `pending` nor, for a short time, `none`. */
async function untilDecided(
  branch: string,
  commit: string,
): Promise<Exclude<Reading, Readonly<{ state: 'pending' | 'none' }>>> {
  let failures = 0;
  let runless = 0;

  // Each reading follows the one before, so the loop awaits.
  /* oxlint-disable no-await-in-loop */
  while (true) {
    try {
      const reading = await readOnce(branch, commit);
      failures = 0;

      if (reading.state !== 'pending' && reading.state !== 'none') {
        return reading;
      }

      runless = reading.state === 'none' ? runless + 1 : 0;
    } catch (error) {
      failures += 1;

      if (failures === FAILURES) {
        throw error;
      }
    }

    if (runless === RUNLESS) {
      return {
        state: 'refused',
        refused: ['verify on the pushed head: none'],
      };
    }

    await pause();
  }
  /* oxlint-enable no-await-in-loop */
}

/** Waits for `verify` on the branch's pushed head, and then pushes the commit. */
export async function push(branch: string, commit: string): Promise<Pushed> {
  if (!SHA.test(commit)) {
    throw new Refusal('nothing is pushed: the commit is not a full SHA');
  }

  if (branch === 'main') {
    throw new Refusal('nothing is pushed: main takes no push');
  }

  if (!(await isBranchName(branch))) {
    throw new Refusal(
      `nothing is pushed: "${branch}" is not a name of a branch`,
    );
  }

  const refuse = (refused: readonly string[]): Pushed => ({
    branch,
    commit,
    pushed: false,
    refused,
  });

  try {
    await read('cat-file', '-e', `${commit}^{commit}`);
  } catch {
    return refuse(["this repository doesn't have the commit"]);
  }

  const reading = await untilDecided(branch, commit);

  if (reading.state === 'refused') {
    return refuse(reading.refused);
  }

  if (reading.state === 'there') {
    return { branch, commit, pushed: true, verify: null };
  }

  try {
    await read('push', '--quiet', 'origin', `${commit}:refs/heads/${branch}`);
  } catch (error) {
    return refuse([`the push failed: ${messageOf(error)}`]);
  }

  return { branch, commit, pushed: true, verify: reading.run };
}
