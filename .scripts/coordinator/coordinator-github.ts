/** GitHub as the coordinator's command reads it, and the pull requests in it. */
import { execFile } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';
import { JOBS, type Mode } from '../checks/ci-scope.ts';

export type Verify = Readonly<{
  result: 'passed' | 'failed' | 'cancelled' | 'pending' | 'none';
  /** `null` while the run's jobs allow more than one mode, or none. */
  mode: Mode | null;
  /** The run's URL. */
  run: string | null;
  failedJobs: readonly string[];
}>;

/** A reading of `verify` on one commit. */
export type VerifyReading = Readonly<{
  verify: Verify;
  /** The number of the finished check run, or 0. A later one is higher. */
  check: number;
}>;

/** A removal from the merge queue. */
export type Removal = Readonly<{
  id: string;
  /** GitHub's reason as it is. */
  reason: string;
  at: string;
  /** The merge group's commit, whose checks say why the queue's run failed. */
  commit: string | null;
}>;

export type PullRequest = Readonly<{
  number: number;
  title: string;
  head: string;
  branch: string;
  base: string;
  /** Oldest first. */
  removals: readonly Removal[];
}>;

export type OpenPullRequest = PullRequest &
  Readonly<{
    /** Whether its branch is in another repository. */
    fork: boolean;
    draft: boolean;
    labels: readonly string[];
    verify: VerifyReading;
    /** `null` when GitHub hasn't said. */
    conflict: boolean | null;
    autoMerge: boolean;
    queue: Readonly<{ position: number; state: string }> | null;
  }>;

export type ClosedPullRequest = PullRequest &
  Readonly<{
    closedAt: string;
    /** The commit on the base branch, or `null` when it closed without a merge. */
    mergeCommit: string | null;
  }>;

export type PullRequests = Readonly<{
  open: readonly OpenPullRequest[];
  closed: readonly ClosedPullRequest[];
  /** From when on the next reading takes the closed ones, in milliseconds. */
  next: number;
}>;

type Nodes<T> = Readonly<{ nodes: readonly T[] }>;
type Page = Readonly<{
  pageInfo: Readonly<{ hasNextPage: boolean; endCursor: string | null }>;
}>;

type CheckRun = Readonly<{
  databaseId: number;
  name: string;
  status: string;
  conclusion: string | null;
  checkSuite: Readonly<{
    /** The run's status, which also waits for the jobs that the verdict doesn't read. */
    status: string;
    workflowRun: Readonly<{
      databaseId: number;
      url: string;
      workflow: Readonly<{ name: string }>;
    }> | null;
  }>;
}>;

type Commit = Readonly<{
  oid: string;
  statusCheckRollup: Readonly<{
    contexts: Readonly<{ totalCount: number }> &
      Nodes<CheckRun | Readonly<Record<string, never>>>;
  }> | null;
}>;

type PullRequestNode = Readonly<{
  number: number;
  title: string;
  headRefOid: string;
  headRefName: string;
  baseRefName: string;
  updatedAt: string;
  timelineItems: Nodes<
    Readonly<{
      id: string;
      reason: string;
      createdAt: string;
      beforeCommit: Readonly<{ oid: string }> | null;
    }>
  >;
}>;

type OpenNode = PullRequestNode &
  Readonly<{
    isCrossRepository: boolean;
    isDraft: boolean;
    mergeable: 'MERGEABLE' | 'CONFLICTING' | 'UNKNOWN';
    autoMergeRequest: Readonly<{ enabledAt: string }> | null;
    mergeQueueEntry: Readonly<{ position: number; state: string }> | null;
    labels: Nodes<Readonly<{ name: string }>>;
    commits: Nodes<Readonly<{ commit: Commit }>>;
  }>;

type ClosedNode = PullRequestNode &
  Readonly<{
    state: 'CLOSED' | 'MERGED';
    closedAt: string;
    mergeCommit: Readonly<{ oid: string }> | null;
  }>;

type OpenPage = Page & Nodes<OpenNode>;
type ClosedPage = Page & Nodes<ClosedNode>;

export const OWNER = 'ausginer';
const NAME = 'material-x';
export const REPOSITORY = 'ausginer/material-x';

const WORKFLOW = 'verify';
/** What the branch of a baselines proposal starts with. */
export const PROPOSAL = 'baselines/';
/** How many readings in a row can fail before a command that waits does. */
export const FAILURES = 10;
/** Milliseconds between two readings. The tests make it short. */
const INTERVAL = Number(process.env['COORDINATOR_TEST_INTERVAL_MS'] ?? 60_000);

/** The check that the branch rule requires, which reads the other jobs' results. */
export const VERDICT = 'verify';
/** The workflow's jobs that the verdict doesn't read. */
const OUTSIDE: ReadonlySet<string> = new Set(['deploy', 'measurements']);
const HARMLESS: ReadonlySet<string | null> = new Set([
  'SUCCESS',
  'SKIPPED',
  'NEUTRAL',
]);
const CHECKS_LIMIT = 100;
const PULL_REQUESTS_LIMIT = 100;

/**
 * How far before the last change the reading of closed pull requests starts, in
 * milliseconds. It covers the delay with which a change reaches GitHub's lists.
 */
const OVERLAP = 10 * 60_000;

/** How long one `gh` call can take, in milliseconds. */
const TIMEOUT = 60_000;

const CHECKS = `oid
  statusCheckRollup {
    contexts(first: ${CHECKS_LIMIT}) {
      totalCount
      nodes {
        ... on CheckRun {
          databaseId name status conclusion
          checkSuite {
            status
            workflowRun { databaseId url workflow { name } }
          }
        }
      }
    }
  }`;

const PULL_REQUEST = `number title headRefOid headRefName baseRefName updatedAt
  timelineItems(last: 20, itemTypes: [REMOVED_FROM_MERGE_QUEUE_EVENT]) {
    nodes {
      ... on RemovedFromMergeQueueEvent {
        id reason createdAt beforeCommit { oid }
      }
    }
  }`;

const OPEN = `open: pullRequests(states: OPEN, first: ${PULL_REQUESTS_LIMIT}) {
  pageInfo { hasNextPage endCursor }
  nodes {
    ${PULL_REQUEST}
    isCrossRepository isDraft mergeable
    autoMergeRequest { enabledAt }
    mergeQueueEntry { position state }
    labels(first: 100) { nodes { name } }
    commits(last: 1) { nodes { commit { ${CHECKS} } } }
  }
}`;

const CLOSED = `closed: pullRequests(
  states: [CLOSED, MERGED], first: 50, after: $after,
  orderBy: { field: UPDATED_AT, direction: DESC }
) {
  pageInfo { hasNextPage endCursor }
  nodes { ${PULL_REQUEST} state closedAt mergeCommit { oid } }
}`;

export function queryOf(fields: string, parameters = ''): string {
  return `query${parameters} {
  repository(owner: "${OWNER}", name: "${NAME}") {
    ${fields}
  }
}`;
}

/** Waits between two readings. */
export async function pause(): Promise<void> {
  await delay(INTERVAL);
}

/** What `gh` prints. Rejects with its message when it fails. */
export async function gh(args: readonly string[]): Promise<string> {
  return await new Promise((done, reject) => {
    execFile(
      'gh',
      [...args],
      { maxBuffer: 64 * 1024 * 1024, timeout: TIMEOUT },
      (error, out, stderr) => {
        if (error) {
          reject(new Error(`gh failed: ${stderr.trim() || error.message}`));
        } else {
          done(out);
        }
      },
    );
  });
}

/**
 * The answer's data. Rejects with `gh`'s message when `gh` fails, and for an
 * answer that has errors, because it lacks what they name.
 */
export async function request<T>(
  query: string,
  variables: Readonly<Record<string, string>> = {},
): Promise<T> {
  const stdout = await gh([
    'api',
    'graphql',
    '-f',
    `query=${query}`,
    ...Object.entries(variables).flatMap(([name, value]) => [
      '-f',
      `${name}=${value}`,
    ]),
  ]);
  const { data, errors } = JSON.parse(stdout) as Readonly<{
    data?: T;
    errors?: ReadonlyArray<Readonly<{ message: string }>>;
  }>;

  if (errors || !data) {
    throw new Error(
      `GitHub's answer has errors: ${errors?.map(({ message }) => message).join('; ') ?? 'no data'}`,
    );
  }

  return data;
}

/** The repository of the answer. */
export async function ask<T>(
  query: string,
  variables?: Readonly<Record<string, string>>,
): Promise<T> {
  const { repository } = await request<Readonly<{ repository: T }>>(
    query,
    variables,
  );

  return repository;
}

/**
 * The one mode that the run's jobs allow. GitHub creates a job's check once the
 * jobs that it needs have ended. So a job without a check says nothing yet, and
 * neither does a cancelled one, which may never have started.
 */
function readMode(jobs: ReadonlyMap<string, CheckRun>): Mode | null {
  const gate = new Set(Object.values(JOBS).flat());
  const modes = (Object.keys(JOBS) as Mode[]).filter((mode) =>
    [...gate].every((name) => {
      const job = jobs.get(name);

      return (
        !job ||
        job.conclusion === 'CANCELLED' ||
        JOBS[mode].includes(name) === (job.conclusion !== 'SKIPPED')
      );
    }),
  );

  return modes.length === 1 ? modes[0]! : null;
}

/** Reads the newest run of the workflow on the commit, at its last attempt. */
function readVerify({ oid, statusCheckRollup }: Commit): VerifyReading {
  const contexts = statusCheckRollup?.contexts;

  if (contexts && contexts.totalCount > CHECKS_LIMIT) {
    throw new Error(
      `${oid} has ${contexts.totalCount} checks, more than ${CHECKS_LIMIT}`,
    );
  }

  const checks = (contexts?.nodes ?? [])
    .filter((node): node is CheckRun => 'checkSuite' in node)
    .flatMap((check) => {
      const run = check.checkSuite.workflowRun;
      return run?.workflow.name === WORKFLOW ? [{ check, run }] : [];
    });
  const newest = Math.max(...checks.map(({ run }) => run.databaseId));
  const jobs = new Map<string, CheckRun>();
  let url: string | null = null;

  // A new attempt of the run repeats a job's name with a higher number.
  for (const { check, run } of checks) {
    if (run.databaseId === newest) {
      ({ url } = run);

      if ((jobs.get(check.name)?.databaseId ?? 0) < check.databaseId) {
        jobs.set(check.name, check);
      }
    }
  }

  const verdict = jobs.get(VERDICT);

  if (checks.length === 0 || verdict?.conclusion === 'SKIPPED') {
    return {
      verify: { result: 'none', mode: null, run: null, failedJobs: [] },
      check: 0,
    };
  }

  const gate = [...jobs.values()].filter(({ name }) => !OUTSIDE.has(name));
  // While the run goes on, a job later than the verdict is a new attempt's,
  // whose verdict doesn't exist yet. In a run that has ended, it is one that was
  // skipped, cancelled before it started or copied from an earlier attempt.
  const finished =
    verdict?.status === 'COMPLETED' &&
    (verdict.checkSuite.status === 'COMPLETED' ||
      gate.every(({ databaseId }) => databaseId <= verdict.databaseId));

  return {
    verify: {
      result: finished
        ? verdict.conclusion === 'SUCCESS'
          ? 'passed'
          : verdict.conclusion === 'CANCELLED'
            ? 'cancelled'
            : 'failed'
        : 'pending',
      mode: readMode(jobs),
      run: url,
      failedJobs: gate
        .filter(
          ({ name, status, conclusion }) =>
            name !== VERDICT &&
            status === 'COMPLETED' &&
            !HARMLESS.has(conclusion),
        )
        .map(({ name }) => name),
    },
    check: finished ? verdict.databaseId : 0,
  };
}

function toPullRequest(node: PullRequestNode): PullRequest {
  return {
    number: node.number,
    title: node.title,
    head: node.headRefOid,
    branch: node.headRefName,
    base: node.baseRefName,
    removals: node.timelineItems.nodes.map(
      ({ id, reason, createdAt, beforeCommit }) => ({
        id,
        reason,
        at: createdAt,
        commit: beforeCommit?.oid ?? null,
      }),
    ),
  };
}

function toOpen(node: OpenNode): OpenPullRequest {
  const commit = node.commits.nodes[0]?.commit;

  return {
    ...toPullRequest(node),
    fork: node.isCrossRepository,
    draft: node.isDraft,
    labels: node.labels.nodes.map(({ name }) => name),
    // Right after a push, the last commit can be the one before the head.
    verify: readVerify(
      commit?.oid === node.headRefOid
        ? commit
        : { oid: node.headRefOid, statusCheckRollup: null },
    ),
    conflict:
      node.mergeable === 'UNKNOWN' ? null : node.mergeable === 'CONFLICTING',
    autoMerge: node.autoMergeRequest !== null,
    queue: node.mergeQueueEntry,
  };
}

function toClosed(node: ClosedNode): ClosedPullRequest {
  if (node.state === 'MERGED' && !node.mergeCommit) {
    throw new Error(
      `#${node.number} is merged, and GitHub names no commit yet`,
    );
  }

  return {
    ...toPullRequest(node),
    closedAt: node.closedAt,
    mergeCommit: node.state === 'MERGED' ? node.mergeCommit!.oid : null,
  };
}

function toOpenList({ pageInfo, nodes }: OpenPage): OpenPullRequest[] {
  if (pageInfo.hasNextPage) {
    throw new Error(`more than ${PULL_REQUESTS_LIMIT} pull requests are open`);
  }

  return nodes.map(toOpen);
}

/** Every open pull request, with one request. */
export async function readOpen(): Promise<readonly OpenPullRequest[]> {
  const { open } = await ask<Readonly<{ open: OpenPage }>>(queryOf(OPEN));

  return toOpenList(open);
}

/**
 * Every open pull request, and every closed one that changed at `since` or
 * later. Without `since`, the closed ones start shortly before the last change.
 */
export async function readAll(since?: number): Promise<PullRequests> {
  const first = await ask<Readonly<{ open: OpenPage; closed: ClosedPage }>>(
    queryOf(`${OPEN}\n${CLOSED}`, '($after: String)'),
  );
  const changed = Math.max(
    0,
    ...[...first.open.nodes, ...first.closed.nodes].map(({ updatedAt }) =>
      Date.parse(updatedAt),
    ),
  );
  const from = since ?? changed - OVERLAP;
  const closed = [...first.closed.nodes];
  let { pageInfo } = first.closed;

  while (pageInfo.hasNextPage && Date.parse(closed.at(-1)!.updatedAt) >= from) {
    // Each page's cursor is in the page before.
    // oxlint-disable-next-line no-await-in-loop
    const next = await ask<Readonly<{ closed: ClosedPage }>>(
      queryOf(CLOSED, '($after: String)'),
      { after: pageInfo.endCursor! },
    );
    closed.push(...next.closed.nodes);
    ({ pageInfo } = next.closed);
  }

  return {
    open: toOpenList(first.open),
    closed: closed
      .filter(({ updatedAt }) => Date.parse(updatedAt) >= from)
      .map(toClosed),
    next: changed - OVERLAP,
  };
}

/** `verify` on each commit, by its SHA. A commit that GitHub no longer has is absent. */
export async function readCommits(
  commits: readonly string[],
): Promise<ReadonlyMap<string, Verify>> {
  if (commits.length === 0) {
    return new Map();
  }

  const answer = await ask<Readonly<Record<string, Commit | null>>>(
    queryOf(
      commits
        .map(
          (oid, index) =>
            `c${index}: object(oid: "${oid}") { ... on Commit { ${CHECKS} } }`,
        )
        .join('\n'),
    ),
  );

  return new Map(
    Object.values(answer)
      .filter((commit) => commit !== null)
      .map((commit) => [commit.oid, readVerify(commit).verify]),
  );
}

type RecordingRun = Readonly<{
  head_branch: string | null;
  status: string;
  html_url: string;
}>;

/** The runs that record visual baselines and haven't ended: each one's branch and URL. */
export async function readRecordings(): Promise<
  ReadonlyArray<Readonly<{ branch: string | null; url: string }>>
> {
  // The newest ones. A run ends long before a hundred others have started.
  const { workflow_runs: runs } = JSON.parse(
    await gh([
      'api',
      `repos/${REPOSITORY}/actions/workflows/baselines.yml/runs?per_page=100`,
    ]),
  ) as Readonly<{ workflow_runs: readonly RecordingRun[] }>;

  return runs
    .filter(({ status }) => status !== 'completed')
    .map((run) => ({ branch: run.head_branch, url: run.html_url }));
}

/** Arms the pull request, only while `head` is its head. */
export async function armPullRequest(
  number: number,
  head: string,
): Promise<void> {
  await gh([
    'pr',
    'merge',
    String(number),
    '--repo',
    REPOSITORY,
    '--auto',
    '--match-head-commit',
    head,
  ]);
}

/** Comments on the issue or the pull request, and resolves with the comment's URL. */
export async function comment(
  kind: 'issue' | 'pr',
  number: number,
  body: string,
): Promise<string> {
  const url = await gh([
    kind,
    'comment',
    String(number),
    '--repo',
    REPOSITORY,
    '--body',
    body,
  ]);

  return url.trim();
}
