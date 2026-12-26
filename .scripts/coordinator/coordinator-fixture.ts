/**
 * A scratch repository that holds copies of the coordinator's scripts, with stubs
 * of `gh`, `tmux` and `clear-session.sh`. So no run of a test reads or writes
 * this repository's files, GitHub or a session.
 */
import { execFile } from 'node:child_process';
import {
  cp,
  mkdir,
  mkdtemp,
  readdir,
  readFile,
  rm,
  writeFile,
} from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { afterAll, expect, vi } from 'vitest';
import { SCRATCH_GIT_ENV } from '../vitest/scratch-git.ts';

Object.assign(process.env, SCRATCH_GIT_ENV);

export type Result = Readonly<{ code: number; out: string; err: string }>;

export type Fixture = Readonly<{
  main: string;
  /** A worktree of the repository, on the branch `slot`. */
  slot: string;
  gh: string;
}>;

export type Env = Readonly<Record<string, string>>;

const REPOSITORY = resolve(import.meta.dirname, '../..');

/**
 * Answers a call whose arguments have a line that `routes/<name>.pattern`
 * matches with `routes/<name>.out`, or fails with `routes/<name>.fail`. It
 * answers the n-th other call with `answers/<n>.json`, after `answers/<n>.go` exists
 * when `answers/<n>.wait` does. Without that file it fails with `answers/fail`.
 */
const STUB_GH = `#!/usr/bin/env sh
cd "\${0%/*}/answers"
n=1
until mkdir "call-$n" 2>/dev/null; do n=$((n + 1)); done
for arg do printf '%s\\n' "$arg"; done > "call-$n/arguments"
for route in ../routes/*.pattern; do
  if [ -e "$route" ] && grep -qE -f "$route" "call-$n/arguments"; then
    if [ -e "\${route%.pattern}.out" ]; then
      exec cat "\${route%.pattern}.out"
    fi
    cat "\${route%.pattern}.fail" >&2
    exit 1
  fi
done
if [ -e "$n.wait" ]; then
  until [ -e "$n.go" ]; do sleep 0.02; done
fi
if [ -e "$n.json" ]; then
  cat "$n.json"
else
  cat fail >&2
  exit 1
fi
`;

/** Prints the pids in `panes`, or fails without that file, as without a server. */
const STUB_TMUX = `#!/usr/bin/env sh
exec cat "\${0%/*}/panes"
`;

/** Notes the session that it is called with, and runs `clear/<session>.sh`. */
const STUB_CLEAR = `#!/usr/bin/env sh
stub="$(dirname "$(command -v gh)")/clear"
echo "$1" >> "$stub/calls"
exec sh "$stub/$1.sh"
`;

export const OWNER_STACK = `# Waits for you

Text of the owner's.

## #661 — A report

- **661-report:** file it.

\`\`\`md
## not-an-entry — inside a code block
\`\`\`

## gecko — Another report
No blank line above.

## Unlabelled section

Its text.
`;

export const NOTE = `# Note

- **before:** an item outside a section

## Words in force

- An unlabelled item.
- **priority:** the site first
  and then the rest

  after a blank line

## Out now
- **#908:** sent
- an old item without an id
- **#911:** armed

## Next

\`\`\`
- **#1:** inside a code block
\`\`\`
`;

const fixtures: string[] = [];

afterAll(async () => {
  await Promise.all(
    fixtures.map(
      async (base) => await rm(base, { recursive: true, force: true }),
    ),
  );
});

export async function execute(
  file: string,
  args: readonly string[],
  cwd: string,
  env: Env = {},
  timeout = 0,
): Promise<Result> {
  return await new Promise((done) => {
    execFile(
      file,
      [...args],
      { cwd, env: { ...process.env, ...env }, timeout },
      (error, out, err) => {
        done({
          code: error ? (typeof error.code === 'number' ? error.code : -1) : 0,
          out,
          err,
        });
      },
    );
  });
}

/** Runs `git` with an identity of its own, because a machine may have none. */
export async function tryGit(
  cwd: string,
  ...args: readonly string[]
): Promise<Result> {
  return await execute('git', ['-c', 'commit.gpgsign=false', ...args], cwd, {
    GIT_AUTHOR_NAME: 'Fixture',
    GIT_AUTHOR_EMAIL: 'fixture@example.invalid',
    GIT_COMMITTER_NAME: 'Fixture',
    GIT_COMMITTER_EMAIL: 'fixture@example.invalid',
  });
}

export async function git(
  cwd: string,
  ...args: readonly string[]
): Promise<string> {
  const { code, out, err } = await tryGit(cwd, ...args);

  if (code !== 0) {
    throw new Error(`git ${args.join(' ')}: ${err}`);
  }

  return out.trim();
}

/** A repository with its scripts committed, a worktree, and the two files. */
export async function createFixture(): Promise<Fixture> {
  const base = await mkdtemp(join(tmpdir(), 'coordinator-'));
  fixtures.push(base);
  const main = join(base, 'main');
  const slot = join(base, 'worktrees/x');
  const gh = join(base, 'bin');

  await Promise.all([
    mkdir(join(main, '.scripts'), { recursive: true }),
    ...['answers', 'routes', 'clear'].map(
      async (name) => await mkdir(join(gh, name), { recursive: true }),
    ),
    ...['sessions', 'ctx'].map(
      async (name) =>
        await mkdir(join(base, 'claude', name), { recursive: true }),
    ),
    mkdir(join(base, 'cgroup')),
    mkdir(join(base, 'tmp')),
  ]);
  await Promise.all([
    ...['coordinator.sh', 'coordinator', 'shared', 'checks/ci-scope.ts'].map(
      async (name) =>
        await cp(
          join(REPOSITORY, '.scripts', name),
          join(main, '.scripts', name),
          { recursive: true },
        ),
    ),
    writeFile(join(gh, 'gh'), STUB_GH, { mode: 0o755 }),
    writeFile(join(gh, 'tmux'), STUB_TMUX, { mode: 0o755 }),
    writeFile(join(main, '.scripts/clear-session.sh'), STUB_CLEAR, {
      mode: 0o755,
    }),
    writeFile(join(gh, 'answers/fail'), 'gh: no saved answer\n'),
  ]);
  await git(main, 'init', '-q', '-b', 'main');
  await writeFile(
    join(main, '.gitignore'),
    '/.coordinator/\n/owner-stack.md\n',
  );
  await git(main, 'add', '.');
  await git(main, 'commit', '-q', '-m', 'fixture');
  await git(main, 'worktree', 'add', '-q', '-b', 'slot', slot);
  await mkdir(join(main, '.coordinator'));
  await writeFile(join(main, 'owner-stack.md'), OWNER_STACK);
  await writeFile(join(main, '.coordinator/resume.md'), NOTE);

  return { main, slot, gh };
}

/** Runs the command from the slot, and ends it after `timeout` milliseconds. */
export async function run(
  { main, slot, gh }: Fixture,
  args: readonly string[],
  env: Env = {},
  timeout?: number,
): Promise<Result> {
  const all = {
    PATH: `${gh}:${process.env['PATH']!}`,
    CLAUDE_CODE_AGENT: 'coordinator',
    COORDINATOR_TEST_INTERVAL_MS: '10',
    COORDINATOR_TEST_IDLE_MS: '2000',
    COORDINATOR_TEST_CGROUP: join(main, '../cgroup'),
    CLAUDE_CONFIG_DIR: join(main, '../claude'),
    TMPDIR: join(main, '../tmp'),
    ...env,
  };

  return await execute(
    join(slot, '.scripts/coordinator.sh'),
    args,
    slot,
    all,
    timeout,
  );
}

export type Check = Readonly<{
  name: string;
  /** `null` while it runs. */
  conclusion: string | null;
  id: number;
  run?: number;
  workflow?: string;
  /** Its run's status. By default, the run has ended once each of its jobs has. */
  runStatus?: string;
}>;

export type Removal = Readonly<{
  id: string;
  reason: string;
  commit?: string;
  at?: string;
}>;

export type Node = Readonly<{
  number: number;
  head?: string;
  branch?: string;
  base?: string;
  fork?: boolean;
  mergeable?: string;
  queue?: Readonly<{ position: number; state: string }>;
  autoMerge?: boolean;
  draft?: boolean;
  labels?: readonly string[];
  checks?: readonly Check[];
  /** The commit that has the checks, when GitHub doesn't list the head yet. */
  listed?: string;
  removals?: readonly Removal[];
  updatedAt?: string;
  closedAt?: string;
  /** The commit on the base branch, for one that merged. */
  merged?: string;
}>;

export const URL = 'https://github.com/ausginer/material-x/actions/runs/';

/** The time on one day, as GitHub writes it. */
export function at(time: string): string {
  return `2026-12-21T${time}Z`;
}

export function toCommit(oid: string, checks: readonly Check[] = []): unknown {
  return {
    oid,
    statusCheckRollup:
      checks.length === 0
        ? null
        : {
            contexts: {
              totalCount: checks.length,
              nodes: checks.map(
                ({
                  name,
                  conclusion,
                  id,
                  run: runId = 1,
                  workflow = 'verify',
                  runStatus = checks.some(
                    (check) =>
                      (check.run ?? 1) === runId && check.conclusion === null,
                  )
                    ? 'IN_PROGRESS'
                    : 'COMPLETED',
                }) => ({
                  databaseId: id,
                  name,
                  status: conclusion === null ? 'IN_PROGRESS' : 'COMPLETED',
                  conclusion,
                  checkSuite: {
                    status: runStatus,
                    workflowRun: {
                      databaseId: runId,
                      url: `${URL}${runId}`,
                      workflow: { name: workflow },
                    },
                  },
                }),
              ),
            },
          },
  };
}

function toNode({
  number,
  head = 'a1',
  branch = `branch-${number}`,
  base = 'main',
  fork = false,
  mergeable = 'MERGEABLE',
  queue,
  autoMerge,
  draft = false,
  labels = [],
  checks,
  listed = head,
  removals = [],
  updatedAt = at('12:00:00'),
  closedAt,
  merged,
}: Node): unknown {
  return {
    number,
    title: `Title ${number}`,
    headRefOid: head,
    headRefName: branch,
    baseRefName: base,
    updatedAt: closedAt ?? updatedAt,
    timelineItems: {
      nodes: removals.map(
        ({ id, reason, commit, at: createdAt = at('12:00:00') }) => ({
          id,
          reason,
          createdAt,
          beforeCommit: commit ? { oid: commit } : null,
        }),
      ),
    },
    ...(closedAt
      ? {
          state: merged ? 'MERGED' : 'CLOSED',
          closedAt,
          mergeCommit: merged ? { oid: merged } : null,
        }
      : {
          isCrossRepository: fork,
          isDraft: draft,
          mergeable,
          autoMergeRequest: autoMerge ? { enabledAt: updatedAt } : null,
          mergeQueueEntry: queue ?? null,
          labels: { nodes: labels.map((name) => ({ name })) },
          commits: { nodes: [{ commit: toCommit(listed, checks) }] },
        }),
  };
}

export function page(
  nodes: readonly Node[],
  cursor: string | null = null,
): unknown {
  return {
    pageInfo: { hasNextPage: cursor !== null, endCursor: cursor },
    nodes: nodes.map(toNode),
  };
}

/** GitHub's answer to a reading of every pull request. */
export function answer(
  open: readonly Node[],
  closed: readonly Node[] = [],
  cursor: string | null = null,
): unknown {
  return repository({ open: page(open), closed: page(closed, cursor) });
}

export function repository(fields: Readonly<Record<string, unknown>>): unknown {
  return { data: { repository: fields } };
}

/** Saves the answers of `gh`'s next calls, from the one after `calls`. */
export async function save(
  { gh }: Fixture,
  answers: readonly unknown[],
  calls = 0,
): Promise<void> {
  await Promise.all(
    answers.map(async (value, index) => {
      // `undefined` leaves the call without an answer, so that it fails.
      if (value !== undefined) {
        await writeFile(
          join(gh, `answers/${calls + index + 1}.json`),
          JSON.stringify(value),
        );
      }
    }),
  );
}

export async function countCalls({ gh }: Fixture): Promise<number> {
  return (await readdir(join(gh, 'answers'))).filter((name) =>
    name.startsWith('call-'),
  ).length;
}

/** Waits until `gh` was called `calls` times. */
export async function called(fixture: Fixture, calls: number): Promise<void> {
  await vi.waitFor(
    async () => {
      expect(await countCalls(fixture)).toBe(calls);
    },
    { timeout: 10_000, interval: 10 },
  );
}

/** Holds the answer of call `n` until the returned function runs. */
export async function hold(
  { gh }: Fixture,
  n: number,
): Promise<() => Promise<void>> {
  await writeFile(join(gh, `answers/${n}.wait`), '');

  return async () => {
    await writeFile(join(gh, `answers/${n}.go`), '');
  };
}

export const PASSED: readonly Check[] = [
  { name: 'records', conclusion: 'SKIPPED', id: 1 },
  { name: 'static', conclusion: 'SUCCESS', id: 2 },
  { name: 'webkit', conclusion: 'SUCCESS', id: 3 },
  { name: 'verify', conclusion: 'SUCCESS', id: 4 },
];

/** A full run whose `webkit` failed, with the check numbers from `id` on. */
export function failed(id = 1, runId = 1): readonly Check[] {
  return [
    { name: 'records', conclusion: 'SKIPPED', id, run: runId },
    { name: 'static', conclusion: 'SUCCESS', id: id + 1, run: runId },
    { name: 'webkit', conclusion: 'FAILURE', id: id + 2, run: runId },
    { name: 'verify', conclusion: 'FAILURE', id: id + 3, run: runId },
  ];
}

export function failure(runId = 1): Readonly<Record<string, unknown>> {
  return {
    result: 'failed',
    mode: 'full',
    run: `${URL}${runId}`,
    failedJobs: ['webkit'],
  };
}

/** A fixture whose `origin` has `main`, with two source files. */
export async function createOrigin(): Promise<Fixture> {
  const fixture = await createFixture();
  const origin = join(fixture.main, '../origin.git');
  await git(fixture.main, 'init', '-q', '--bare', origin);
  await git(fixture.main, 'remote', 'add', 'origin', origin);
  await commit(fixture, {
    'src/a.ts': 'a\n',
    'src/b.ts': 'b\n',
    '.agents/docs/x.md': 'x\n',
    'packages/x/package.json': '{\n  "name": "x",\n  "version": "1.0.0"\n}\n',
  });
  await git(fixture.main, 'push', '-q', 'origin', 'main');

  return fixture;
}

/** Commits the files on the current branch. `null` removes one. */
export async function commit(
  { main }: Fixture,
  files: Readonly<Record<string, string | null>>,
): Promise<string> {
  for (const [path, text] of Object.entries(files)) {
    const target = join(main, path);

    if (text === null) {
      // oxlint-disable-next-line no-await-in-loop
      await rm(target);
    } else {
      // oxlint-disable-next-line no-await-in-loop
      await mkdir(dirname(target), { recursive: true });
      // oxlint-disable-next-line no-await-in-loop
      await writeFile(target, text);
    }
  }

  await git(main, 'add', '-A');
  await git(main, 'commit', '-q', '-m', 'change');

  return await git(main, 'rev-parse', 'HEAD');
}

/** Starts the branch `branch-<number>` from `origin`'s `main`. */
export async function start({ main }: Fixture, number: number): Promise<void> {
  await git(main, 'checkout', '-q', '-b', `branch-${number}`, 'origin/main');
}

/** Pushes the current branch, and resolves with its open pull request. */
export async function push(
  { main }: Fixture,
  number: number,
  fields: Partial<Node> = {},
): Promise<Node> {
  await git(main, 'push', '-q', 'origin', `HEAD:refs/heads/branch-${number}`);

  return {
    number,
    head: await git(main, 'rev-parse', 'HEAD'),
    checks: PASSED,
    ...fields,
  };
}

/** A pull request whose one commit has the files. */
export async function propose(
  fixture: Fixture,
  number: number,
  files: Readonly<Record<string, string | null>>,
  fields?: Partial<Node>,
): Promise<Node> {
  await start(fixture, number);
  await commit(fixture, files);

  return await push(fixture, number, fields);
}

/**
 * Saves the answer to every call of `gh` with a line that `pattern` matches, an
 * extended regular expression. The routes are tried in the order of their names.
 */
export async function route(
  { gh }: Fixture,
  name: string,
  pattern: string,
  answer: unknown,
): Promise<void> {
  const path = join(gh, 'routes', name);
  await writeFile(`${path}.pattern`, `${pattern}\n`);
  await writeFile(
    `${path}.out`,
    typeof answer === 'string' ? answer : JSON.stringify(answer),
  );
}

/** Makes every call that `pattern` matches fail with the message. */
export async function routeFailure(
  { gh }: Fixture,
  name: string,
  pattern: string,
  message: string,
): Promise<void> {
  const path = join(gh, 'routes', name);
  await writeFile(`${path}.pattern`, `${pattern}\n`);
  await writeFile(`${path}.fail`, `${message}\n`);
}

/** The arguments of each call of `gh`, in order, one on a line. */
export async function readCalls(fixture: Fixture): Promise<readonly string[]> {
  return await Promise.all(
    Array.from(
      { length: await countCalls(fixture) },
      async (_, index) =>
        await readFile(
          join(fixture.gh, `answers/call-${index + 1}/arguments`),
          'utf8',
        ),
    ),
  );
}

export type SessionFile = Readonly<{
  name: string;
  id: string;
  status?: string;
  tokens?: number;
  /** The session of the context file, when it is another one. */
  read?: string;
  parked?: boolean;
}>;

/** The text of a session file. */
export function toSessionFile({
  name,
  id,
  status = 'idle',
  parked,
}: SessionFile): string {
  return JSON.stringify({
    name,
    sessionId: id,
    status,
    ...(parked ? { parkedJobId: 'job' } : {}),
  });
}

/** Writes the files of a session whose process is `pid`. */
export async function saveSession(
  { main }: Fixture,
  pid: number,
  session: SessionFile,
): Promise<void> {
  const claude = join(main, '../claude');
  await writeFile(join(claude, `sessions/${pid}.json`), toSessionFile(session));

  if (session.tokens !== undefined) {
    await writeFile(
      join(claude, `ctx/${session.name.replaceAll('/', '_')}.json`),
      JSON.stringify({
        // eslint-disable-next-line camelcase -- the owner's status line writes it
        session_id: session.read ?? session.id,
        // eslint-disable-next-line camelcase -- the owner's status line writes it
        context_window: { total_input_tokens: session.tokens },
      }),
    );
  }
}

/** Gives the tmux server one pane for each process. */
export async function savePanes(
  { gh }: Fixture,
  pids: readonly number[],
): Promise<void> {
  await writeFile(join(gh, 'panes'), `${pids.join('\n')}\n`);
}
