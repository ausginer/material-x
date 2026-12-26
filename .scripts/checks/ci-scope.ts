/**
 * `verify`'s mode (`repo:RD-248`), by the first line that applies to the run's
 * commit _H_:
 *
 * 1. A run started by hand is `full`.
 * 2. A run is `reduced` if _H_ carries `[noci]` and every path that differs from
 *    the last verified commit _B_ to _H_ is a record or Markdown (`repo:RD-15`).
 * 3. A pull request's run is `full` if the pull request changes how the engines
 *    are installed, configured or chosen, and otherwise `chromium`.
 * 4. A push run is `chromium` if a run on _H_ has already passed in `full` mode.
 * 5. Every other run is `full`.
 *
 * A failure to read the API or the history makes the run `full`. On a
 * `merge_group` run, _H_ is the merge group's commit, whose message is the
 * queue's: a `[noci]` on the pull request's head doesn't carry over
 * (`repo:RD-96`).
 *
 * `node .scripts/checks/ci-scope.ts`, in a full-history checkout, with `EVENT` (the
 * event name), `HEAD_SHA` (_H_), `BASE_REF` (a pull request's base branch),
 * `GITHUB_REPOSITORY` and a token `gh` reads. It uses Node's built-in modules,
 * `git` and `gh`, and installs nothing. It writes `mode` to `GITHUB_OUTPUT` and a
 * line to `GITHUB_STEP_SUMMARY` when those are set, and exits non-zero only if it
 * can't name a mode.
 */
import { execFile } from 'node:child_process';
import { appendFile } from 'node:fs/promises';

export type Mode = 'reduced' | 'chromium' | 'full';

const CHROMIUM_JOBS: readonly string[] = [
  'system-deps',
  'static',
  'windows',
  'chromium',
  'site-chromium',
  'docs',
];

/**
 * The gate's jobs that run in each mode. `verify.yml` states them again, in the
 * jobs' conditions and in its `verify` job, and
 * `verify-workflow.node.test.ts` compares the two.
 */
export const JOBS: Readonly<Record<Mode, readonly string[]>> = {
  reduced: ['records'],
  chromium: CHROMIUM_JOBS,
  full: [...CHROMIUM_JOBS, 'firefox', 'webkit', 'site-firefox', 'site-webkit'],
};

export type VerifiedRun = Readonly<{ sha: string; url: string }>;

export type Decision = Readonly<{
  mode: Mode;
  /** Why the mode is what it is. */
  reason: string;
  head: string;
  /** The verified run that the mode relies on, or `null`. */
  base: VerifiedRun | null;
  /** The paths that rule out a mode with fewer jobs. */
  paths: readonly string[];
}>;

/** One `gh api` request: the parsed JSON answer for an API path. */
export type Api = (path: string) => Promise<unknown>;

export type DecideOptions = Readonly<{
  event: string;
  head: string;
  /** The revision of a pull request's base branch. Other events don't read it. */
  target: string;
  repository: string;
  /** The full-history checkout that `git` reads. */
  cwd: string;
  api: Api;
}>;

type WorkflowRuns = Readonly<{
  workflow_runs: ReadonlyArray<
    Readonly<{ id: number; head_sha: string; html_url: string }>
  >;
}>;

type RunJobs = Readonly<{
  jobs: ReadonlyArray<Readonly<{ name: string; conclusion: string | null }>>;
}>;

/** A path that says how the engines are installed, configured or chosen. */
const ENGINE_PATH =
  /^(?:\.github\/|\.scripts\/vitest\/|(?:packages\/[^/]+\/)?vitest\.config\.ts$|package-lock\.json$|\.scripts\/checks\/ci-scope\.ts$)/u;

const MARKER = '[noci]';

/** A path under a directory named `.plan`, at any depth, or a `.md` file. */
export function isRecordPath(path: string): boolean {
  return path.endsWith('.md') || path.split('/').slice(0, -1).includes('.plan');
}

/** Whether a pull request that changes the path keeps the full run. */
export function isEnginePath(path: string): boolean {
  return ENGINE_PATH.test(path);
}

export function hasMarker(message: string): boolean {
  return message.includes(MARKER);
}

type GitResult = Readonly<{ code: number; stdout: string }>;

/** Runs `git`, and resolves with its exit status whatever it is. */
function git(cwd: string, args: readonly string[]): Promise<GitResult> {
  return new Promise((resolve) => {
    execFile(
      'git',
      [...args],
      { cwd, maxBuffer: 64 * 1024 * 1024 },
      (error, stdout) => {
        resolve({
          code: error ? (typeof error.code === 'number' ? error.code : -1) : 0,
          stdout,
        });
      },
    );
  });
}

/** Runs `git`, and resolves with its output, or rejects unless it exits 0. */
async function gitOutput(
  cwd: string,
  args: readonly string[],
): Promise<string> {
  const { code, stdout } = await git(cwd, args);

  if (code !== 0) {
    throw new Error(`git ${args.join(' ')} exited with ${code}`);
  }

  return stdout;
}

/**
 * Whether `ancestor` is `commit` or one of its ancestors. The checkout holds
 * `commit`'s whole history, so a commit it doesn't hold, such as the head of a
 * deleted branch, is not an ancestor.
 */
async function isAncestor(
  cwd: string,
  ancestor: string,
  commit: string,
): Promise<boolean> {
  if ((await git(cwd, ['cat-file', '-e', `${ancestor}^{commit}`])).code !== 0) {
    return false;
  }

  const { code } = await git(cwd, [
    'merge-base',
    '--is-ancestor',
    ancestor,
    commit,
  ]);

  // Exit status 1 is the answer _no_; any other failure is no answer.
  if (code > 1 || code < 0) {
    throw new Error(`git merge-base --is-ancestor exited with ${code}`);
  }

  return code === 0;
}

/** The paths that differ between the commits, both paths of a rename included. */
async function changedPaths(
  cwd: string,
  from: string,
  to: string,
): Promise<readonly string[]> {
  const output = await gitOutput(cwd, [
    'diff',
    '--name-only',
    '--no-renames',
    from,
    to,
  ]);

  return output.split('\n').filter((path) => path !== '');
}

/**
 * Whether every job of the mode concluded `success` in the run. A matrix job is
 * in the run once for each leg, as `system-deps (webkit)`.
 */
async function passedIn(
  { repository, api }: DecideOptions,
  runId: number,
  mode: Mode,
): Promise<boolean> {
  const { jobs } = (await api(
    `repos/${repository}/actions/runs/${runId}/jobs?per_page=100`,
  )) as RunJobs;

  return JOBS[mode].every((job) => {
    const legs = jobs.filter(
      ({ name }) => name === job || name.startsWith(`${job} (`),
    );

    return (
      legs.length > 0 &&
      legs.every(({ conclusion }) => conclusion === 'success')
    );
  });
}

/**
 * _B_: among the ancestors of _H_, _H_ included, that have a successful `verify`
 * run in the event's mode, the newest, which is the one with the fewest commits
 * between it and _H_. A tie goes to the newer run. A pull request's run accepts
 * a run in `chromium` mode, whose jobs a `full` run has too. The queue's run
 * and a push run accept only a `full` one, so that no commit lands whose source
 * only Chromium has tested.
 */
async function findBase(options: DecideOptions): Promise<VerifiedRun | null> {
  const { event, cwd, head, repository, api } = options;
  const mode = event === 'pull_request' ? 'chromium' : 'full';
  const { workflow_runs: runs } = (await api(
    `repos/${repository}/actions/workflows/verify.yml/runs?status=success&per_page=100`,
  )) as WorkflowRuns;

  const verified = await Promise.all(
    runs.map(async (run) => {
      if (
        !(await isAncestor(cwd, run.head_sha, head)) ||
        !(await passedIn(options, run.id, mode))
      ) {
        return null;
      }

      const distance = Number(
        await gitOutput(cwd, [
          'rev-list',
          '--count',
          `${run.head_sha}..${head}`,
        ]),
      );

      return { sha: run.head_sha, url: run.html_url, distance };
    }),
  );

  let base: (VerifiedRun & Readonly<{ distance: number }>) | null = null;

  for (const candidate of verified) {
    if (candidate && (!base || candidate.distance < base.distance)) {
      base = candidate;
    }
  }

  return base && { sha: base.sha, url: base.url };
}

/** A run on _H_ itself that passed in `full` mode, whatever its event. */
async function findFullRun(
  options: DecideOptions,
): Promise<VerifiedRun | null> {
  const { head, repository, api } = options;
  const { workflow_runs: runs } = (await api(
    `repos/${repository}/actions/workflows/verify.yml/runs?head_sha=${head}&per_page=100`,
  )) as WorkflowRuns;
  const passed = await Promise.all(
    runs.map(async ({ id }) => await passedIn(options, id, 'full')),
  );
  const run = runs.find((_, index) => passed[index]);

  return run ? { sha: run.head_sha, url: run.html_url } : null;
}

/** The mode, or a rejection when something that it depends on can't be read. */
async function choose(options: DecideOptions): Promise<Omit<Decision, 'head'>> {
  const { event, cwd, head, target } = options;

  if (event === 'workflow_dispatch') {
    return {
      mode: 'full',
      reason: 'a run started by hand is always full',
      base: null,
      paths: [],
    };
  }

  const message = await gitOutput(cwd, ['log', '-1', '--format=%B', head]);
  let unreduced = `${head}'s message carries no ${MARKER}`;
  let base: VerifiedRun | null = null;
  let paths: readonly string[] = [];

  if (hasMarker(message)) {
    base = await findBase(options);

    if (base) {
      paths = (await changedPaths(cwd, base.sha, head)).filter(
        (path) => !isRecordPath(path),
      );

      if (paths.length === 0) {
        return {
          mode: 'reduced',
          reason: `${MARKER}, and every path in the range is a record or Markdown`,
          base,
          paths,
        };
      }

      unreduced =
        'the range changes paths that are neither records nor Markdown';
    } else {
      unreduced = 'no verified ancestor of the head was found';
    }
  }

  if (event === 'pull_request') {
    const mergeBase = (
      await gitOutput(cwd, ['merge-base', target, head])
    ).trim();
    const enginePaths = (await changedPaths(cwd, mergeBase, head)).filter(
      isEnginePath,
    );

    return enginePaths.length > 0
      ? {
          mode: 'full',
          reason: `${unreduced}, and the pull request changes how the engines are installed, configured or chosen`,
          base,
          paths: enginePaths,
        }
      : {
          mode: 'chromium',
          reason: `${unreduced}, and the merge queue tests in Firefox and WebKit`,
          base,
          paths,
        };
  }

  if (event === 'push') {
    const run = await findFullRun(options);

    return run
      ? {
          mode: 'chromium',
          reason: `${unreduced}, and the commit has already passed a full run`,
          base: run,
          paths,
        }
      : {
          mode: 'full',
          reason: `${unreduced}, and the commit has passed no full run`,
          base,
          paths,
        };
  }

  return { mode: 'full', reason: unreduced, base, paths };
}

export async function decide(options: DecideOptions): Promise<Decision> {
  const { head } = options;

  try {
    return { ...(await choose(options)), head };
  } catch (error) {
    return {
      mode: 'full',
      reason: `what the mode depends on can't be read: ${String(error)}`,
      head,
      base: null,
      paths: [],
    };
  }
}

/** An `Api` through `gh api`, with the token that `gh` reads. */
export async function ghApi(path: string): Promise<unknown> {
  const stdout = await new Promise<string>((resolve, reject) => {
    execFile(
      'gh',
      ['api', path],
      { maxBuffer: 64 * 1024 * 1024 },
      (error, output) => {
        if (error) {
          reject(new Error(`gh api ${path} failed`, { cause: error }));
        } else {
          resolve(output);
        }
      },
    );
  });

  return JSON.parse(stdout);
}

if (import.meta.main) {
  const {
    EVENT,
    HEAD_SHA,
    BASE_REF,
    GITHUB_REPOSITORY,
    GITHUB_OUTPUT,
    GITHUB_STEP_SUMMARY,
  } = process.env;

  if (!EVENT || !HEAD_SHA || !GITHUB_REPOSITORY) {
    throw new Error('EVENT, HEAD_SHA and GITHUB_REPOSITORY must be set');
  }

  const decision = await decide({
    event: EVENT,
    head: HEAD_SHA,
    target: `origin/${BASE_REF}`,
    repository: GITHUB_REPOSITORY,
    cwd: process.cwd(),
    api: ghApi,
  });

  const lines = [
    `H: ${decision.head}`,
    `B: ${decision.base ? `${decision.base.sha} (${decision.base.url})` : 'none'}`,
    `mode: ${decision.mode}, because ${decision.reason}`,
    ...decision.paths.map((path) => `not a smaller run because of: ${path}`),
  ];
  process.stdout.write(`${lines.join('\n')}\n`);

  if (GITHUB_OUTPUT) {
    await appendFile(GITHUB_OUTPUT, `mode=${decision.mode}\n`);
  }

  if (GITHUB_STEP_SUMMARY) {
    await appendFile(
      GITHUB_STEP_SUMMARY,
      `**verify mode: ${decision.mode}**, because ${decision.reason}.\n`,
    );
  }
}
