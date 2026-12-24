/**
 * `arm`: checks the conditions that a script can decide, and arms each pull
 * request that meets them all. A reading that fails is a condition that isn't
 * met, so nothing is armed on what isn't known.
 */
import { git, Refusal } from './coordinator-checkout.ts';
import {
  armPullRequest,
  comment,
  type OpenPullRequest,
  readOpen,
  readRecordings,
} from './coordinator-github.ts';

type Arm =
  | Readonly<{
      pr: number;
      /** The head that the review accepted, as a full SHA. */
      accepted: string;
      /** The sentence of the comment that names the review. */
      review: string;
    }>
  | Readonly<{
      pr: number;
      /** The pull request changes only records, and has no review. */
      records: true;
    }>;

export type Armed = Readonly<{
  pullRequests: ReadonlyArray<
    | Readonly<{
        pr: number;
        armed: true;
        head: string;
        /** The URL of `verify`'s run. */
        verify: string;
        /** The comment's URL, or `null` when it couldn't be written. */
        comment: string | null;
      }>
    | Readonly<{
        pr: number;
        armed: false;
        /** Every condition that isn't met. */
        refused: readonly string[];
      }>
  >;
}>;

/** What GitHub has on every pull request, read once for the whole call. */
type Readings = Readonly<{
  open: readonly OpenPullRequest[];
  recordings: Awaited<ReturnType<typeof readRecordings>>;
}>;

const MAIN = 'refs/remotes/origin/main';
const SHA = /^[0-9a-f]{40}$/u;
const RECORD = /^(?:packages\/[^/]+\/)?\.plan\//u;
/** What the branch of a baselines proposal starts with. */
const PROPOSAL = 'baselines/';

/** The paths whose change the owner merges himself. */
const RESERVED = [
  /^(?:AGENTS\.md|CLAUDE\.md|CONTRIBUTING\.md|\.npmrc)$/u,
  /^\.scripts\/(?:cl\.sh$|clear-session\.sh$|coordinator|shared\/)/u,
  /^(?:\.agents\/docs|\.claude|\.codex|\.devcontainer|\.github)\//u,
  /^packages\/[^/]+\/CHANGELOG\.md$/u,
];

/**
 * How `git diff-tree` lists paths. A moved file is listed at both of its paths,
 * and a path that isn't ASCII is printed as it is.
 */
const PATHS = ['-r', '--no-renames', '--name-only', '-z'];

/** Runs `git` in the repository that has this file. */
async function read(...args: readonly string[]): Promise<string> {
  return await git(import.meta.dirname, args);
}

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

/** What `check` refuses, or its failure as a refusal. */
async function attempt(
  check: () => Promise<readonly string[]>,
): Promise<readonly string[]> {
  try {
    return await check();
  } catch (error) {
    return [`a condition couldn't be read: ${messageOf(error)}`];
  }
}

function notRecords(paths: readonly string[]): readonly string[] {
  return paths.filter((path) => !RECORD.test(path));
}

/** The paths that the pull request changes. */
async function readChanges(head: string): Promise<readonly string[]> {
  const paths = await read('diff-tree', ...PATHS, '--merge-base', MAIN, head);

  return paths.split('\0').filter(Boolean);
}

async function checkReserved(
  head: string,
  changes: Promise<readonly string[]>,
): Promise<readonly string[]> {
  const reserved = (await changes).filter((path) =>
    RESERVED.some((pattern) => pattern.test(path)),
  );
  const manifests = await read(
    'diff-tree',
    '-r',
    '-p',
    '--merge-base',
    MAIN,
    head,
    '--',
    // `glob` keeps the star within one directory, so a manifest deeper in a
    // package, such as one saved as evidence, isn't the package's.
    ':(top,glob)packages/*/package.json',
  );

  return [
    ...(reserved.length > 0
      ? [`owner-reserved: it changes ${reserved.join(', ')}`]
      : []),
    ...(/^[-+][ \t]*"version":/mu.test(manifests)
      ? ["owner-reserved: it changes a package's version"]
      : []),
  ];
}

async function checkRecords(
  changes: Promise<readonly string[]>,
): Promise<readonly string[]> {
  const paths = await changes;
  const others = notRecords(paths);

  return paths.length === 0
    ? ['it changes no file, so it has no records']
    : others.length > 0
      ? [`it changes more than records: ${others.join(', ')}`]
      : [];
}

/** The tree of the merge of two commits, or `null` when they conflict. */
async function mergeTree(
  first: string,
  second: string,
): Promise<string | null> {
  try {
    return (await read('merge-tree', '--write-tree', first, second)).trim();
  } catch (error) {
    const { code } = (error as Readonly<{ cause: { code?: unknown } }>).cause;

    if (code === 1) {
      return null;
    }

    throw error;
  }
}

/** Why the commit needs a review, or `null` when it needs none. */
async function readObjection(
  commit: string,
  [first, second, ...more]: readonly string[],
): Promise<string | null> {
  if (second === undefined) {
    const paths = await read('diff-tree', '--no-commit-id', ...PATHS, commit);
    const others = notRecords(paths.split('\0').filter(Boolean));

    return others.length > 0 ? `changes ${others.join(', ')}` : null;
  }

  if (
    more.length > 0 ||
    (await read('rev-list', '--max-count=1', second, '--not', MAIN)) !== ''
  ) {
    return 'merges something other than main';
  }

  const [clean, tree] = await Promise.all([
    mergeTree(first!, second),
    read('rev-parse', `${commit}^{tree}`),
  ]);

  return clean === tree.trim() ? null : 'is not a clean merge of main';
}

async function checkAccepted(
  head: string,
  accepted: string,
): Promise<readonly string[]> {
  const line = (await read('rev-list', '--first-parent', '--parents', head))
    .trimEnd()
    .split('\n')
    .map((entry) => entry.split(' '));
  const at = line.findIndex(([commit]) => commit === accepted);

  if (at === -1) {
    return [`the accepted head ${accepted} isn't in the branch's own history`];
  }

  const objections = await Promise.all(
    line.slice(0, at).map(async ([commit, ...parents]) => {
      const objection = await readObjection(commit!, parents);
      return objection === null ? [] : [`${commit!} ${objection}`];
    }),
  );
  const named = objections.flat();

  return named.length > 0
    ? [`not accepted after ${accepted}: ${named.join('; ')}`]
    : [];
}

/** The conditions that the pushed commits decide. */
async function checkCommits(
  { head, branch }: OpenPullRequest,
  arm: Arm,
): Promise<readonly string[]> {
  await read(
    'fetch',
    '--quiet',
    'origin',
    `+refs/heads/main:${MAIN}`,
    `refs/heads/${branch}`,
  );
  const changes = readChanges(head);
  const refused = await Promise.all([
    attempt(async () => await checkReserved(head, changes)),
    attempt(async () =>
      'records' in arm
        ? await checkRecords(changes)
        : await checkAccepted(head, arm.accepted),
    ),
  ]);

  return refused.flat();
}

/** The conditions that GitHub's answers decide. */
function checkState(
  pullRequest: OpenPullRequest,
  { open, recordings }: Readings,
): readonly string[] {
  const { branch, base, fork, draft, labels, autoMerge, queue } = pullRequest;
  const { result, failedJobs } = pullRequest.verify.verify;
  const proposals = open.filter(
    (other) => other.base === branch && other.branch.startsWith(PROPOSAL),
  );
  const conditions: ReadonlyArray<readonly [broken: boolean, name: string]> = [
    [fork, 'its branch is in a fork'],
    [base !== 'main', `its base is ${base}, and not main`],
    [autoMerge, 'it is already armed'],
    [queue !== null, 'the merge queue already holds it'],
    [draft, 'it is a draft'],
    [
      result !== 'passed',
      `verify on its head: ${[result, ...failedJobs].join(', ')}`,
    ],
    [branch.startsWith(PROPOSAL), 'owner-reserved: it is a baselines proposal'],
    [labels.includes('hold'), 'owner-reserved: it has the label hold'],
    [
      proposals.length > 0,
      `a baselines proposal into its branch is open: ${proposals.map(({ number }) => `#${number}`).join(', ')}`,
    ],
    ...recordings
      .filter((run) => run.branch === branch)
      .map(
        ({ url }) =>
          [true, `baselines.yml runs on its branch: ${url}`] as const,
      ),
  ];

  return conditions.flatMap(([broken, name]) => (broken ? [name] : []));
}

function auditComment(arm: Arm, head: string, verify: string): string {
  const reason =
    'records' in arm
      ? 'It changes only records, so it needs no review.'
      : `Accepted at ${arm.accepted}. ${arm.review.trim()}`;

  return `Armed at head ${head}. ${reason} \`verify\` passed on the head: ${verify}

— COORDINATOR`;
}

async function armOne(
  arm: Arm,
  readings: Readings,
): Promise<Armed['pullRequests'][number]> {
  const { pr } = arm;
  const pullRequest = readings.open.find(({ number }) => number === pr);

  if (!pullRequest) {
    return { pr, armed: false, refused: ['it is not an open pull request'] };
  }

  const { head } = pullRequest;
  const refused = [
    ...checkState(pullRequest, readings),
    // `origin` doesn't have a fork's branch.
    ...(pullRequest.fork
      ? []
      : await attempt(async () => await checkCommits(pullRequest, arm))),
  ];

  if (refused.length > 0) {
    return { pr, armed: false, refused };
  }

  try {
    await armPullRequest(pr, head);
  } catch (error) {
    return {
      pr,
      armed: false,
      refused: [`the arming failed: ${messageOf(error)}`],
    };
  }

  const verify = pullRequest.verify.verify.run!;

  try {
    const url = await comment(pr, auditComment(arm, head, verify));

    return { pr, armed: true, head, verify, comment: url };
  } catch {
    return { pr, armed: true, head, verify, comment: null };
  }
}

/** What is wrong with the form of an entry, or `null`. */
function readFault(value: unknown): string | null {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return "it isn't an object";
  }

  const { pr, ...rest } = value as Readonly<Record<string, unknown>>;
  const names = Object.keys(rest);

  if (!Number.isSafeInteger(pr) || (pr as number) < 1) {
    return '"pr" is not a number of a pull request';
  }

  if (names.length === 1 && 'records' in rest) {
    return rest['records'] === true ? null : '"records" is not true';
  }

  if (names.length !== 2 || !('accepted' in rest) || !('review' in rest)) {
    return `its fields beside "pr" are neither "accepted" and "review" nor "records" alone: ${names.length > 0 ? names.join(', ') : 'none'}`;
  }

  if (typeof rest['accepted'] !== 'string' || !SHA.test(rest['accepted'])) {
    return '"accepted" is not a full SHA';
  }

  return typeof rest['review'] === 'string' && rest['review'].trim() !== ''
    ? null
    : '"review" is not a sentence';
}

function parseArms(json: string): readonly Arm[] {
  let entries: unknown;

  try {
    entries = JSON.parse(json);
  } catch (error) {
    throw new Refusal(`the pull requests aren't JSON: ${String(error)}`);
  }

  if (!Array.isArray(entries)) {
    throw new Refusal("the pull requests aren't a JSON array");
  }

  const faults = entries.flatMap((entry: unknown, index) => {
    const fault = readFault(entry);
    return fault === null ? [] : [`entry ${index + 1}: ${fault}`];
  });

  if (faults.length > 0) {
    throw new Refusal(`nothing is armed\n${faults.join('\n')}`);
  }

  const arms = entries as readonly Arm[];
  const twice = arms.find(
    ({ pr }, index) => arms.findIndex((other) => other.pr === pr) !== index,
  );

  if (twice) {
    throw new Refusal(`nothing is armed\n#${twice.pr} is given twice`);
  }

  return arms;
}

/** Arms each pull request that meets the conditions, in the order given. */
export async function arm(json: string): Promise<Armed> {
  const arms = parseArms(json);
  let readings: Readings;

  try {
    // The runs come first, so that a run that ends between the two readings is
    // seen as a run or by the proposal that it opened.
    const recordings = await readRecordings();
    readings = { recordings, open: await readOpen() };
  } catch (error) {
    const refused = [`GitHub couldn't be read: ${messageOf(error)}`];

    return {
      pullRequests: arms.map(({ pr }) => ({ pr, armed: false, refused })),
    };
  }

  const pullRequests: Array<Armed['pullRequests'][number]> = [];

  for (const entry of arms) {
    // The order given is the order in the merge queue.
    // oxlint-disable-next-line no-await-in-loop
    pullRequests.push(await armOne(entry, readings));
  }

  return { pullRequests };
}
