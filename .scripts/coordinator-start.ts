/**
 * `start`: gives a unit its slot. It checks every condition of an entry before
 * it switches the slot, because the comments and the statuses say that the slot
 * has the unit.
 */
import {
  type Board,
  type Item,
  readBoard,
  readItem,
  setStatus,
} from './coordinator-board.ts';
import {
  findSlot,
  git,
  isBranchName,
  Refusal,
} from './coordinator-checkout.ts';
import {
  attempt,
  isNumber,
  messageOf,
  parseEntries,
  readFieldsFault,
} from './coordinator-entries.ts';
import { comment } from './coordinator-github.ts';

type Start = Readonly<{
  slot: string;
  branch: string;
  issues: readonly number[];
  base?: string;
}>;

type StartedIssue = Readonly<{
  issue: number;
  /** The comment's URL, or `null` when it couldn't be written. */
  comment: string | null;
  /** Whether the board has the issue in progress. */
  board: boolean;
}>;

export type Started = Readonly<{
  units: ReadonlyArray<
    | Readonly<{
        slot: string;
        branch: string;
        started: true;
        head: string;
        issues: readonly StartedIssue[];
      }>
    | Readonly<{
        slot: string;
        branch: string;
        started: false;
        /** Every condition that isn't met. */
        refused: readonly string[];
      }>
  >;
}>;

const REMOTE = 'refs/remotes/origin';
const STATUS = 'In progress';
const NOTHING = 'nothing is started';

/** Runs `git` in the repository that has this file. */
async function read(...args: readonly string[]): Promise<string> {
  return await git(import.meta.dirname, args);
}

/** Whether the repository has the ref, or a ref below it. */
async function hasRef(ref: string): Promise<boolean> {
  return (await read('for-each-ref', '--format=x', ref)) !== '';
}

async function checkSlot(path: string): Promise<readonly string[]> {
  const [changes, head] = await Promise.all([
    git(path, ['status', '--porcelain', '--untracked-files=all']),
    git(path, ['rev-parse', 'HEAD']),
  ]);
  const holders = await read(
    'for-each-ref',
    '--format=x',
    `--contains=${head.trim()}`,
    REMOTE,
  );

  return [
    ...(changes === ''
      ? []
      : [
          `the slot has changed or untracked files: ${changes.split('\n').length - 1}`,
        ]),
    ...(holders === ''
      ? [`the slot's head ${head.trim()} is on no branch of origin`]
      : []),
  ];
}

async function checkBranch(branch: string): Promise<readonly string[]> {
  const [here, there] = await Promise.all([
    hasRef(`refs/heads/${branch}`),
    hasRef(`${REMOTE}/${branch}`),
  ]);

  return [
    ...(here ? [`the branch ${branch} exists here`] : []),
    // The ref outlives a branch that was deleted on origin after a merge.
    ...(there ? [`origin has or had the branch ${branch}`] : []),
  ];
}

/** Fetches the base by its name, so that a branch which `origin` lost is refused. */
async function checkBase(base: string): Promise<readonly string[]> {
  await read(
    'fetch',
    '--quiet',
    'origin',
    `+refs/heads/${base}:${REMOTE}/${base}`,
  );

  return [];
}

/** Reads the issue into `items`, and refuses one that isn't open. */
async function checkIssue(
  issue: number,
  items: Map<number, Item>,
): Promise<readonly string[]> {
  const item = await readItem(issue);
  const { __typename: type, state } = item;
  items.set(issue, item);

  return type !== 'Issue'
    ? [`#${issue} is a pull request, and not an issue`]
    : state !== 'OPEN'
      ? [`#${issue} is closed`]
      : [];
}

async function announce(
  issue: number,
  item: Item,
  board: Board | null,
  body: string,
): Promise<StartedIssue> {
  const url = await comment('issue', issue, body).catch(() => null);
  let set = false;

  if (board) {
    try {
      await setStatus(board, item, STATUS);
      set = true;
    } catch {
      // The result says that the status isn't set.
    }
  }

  return { issue, comment: url, board: set };
}

async function startOne({
  slot,
  branch,
  issues,
  base = 'main',
}: Start): Promise<Started['units'][number]> {
  const refuse = (...refused: readonly string[]): Started['units'][number] => ({
    slot,
    branch,
    started: false,
    refused,
  });
  const path = await findSlot(slot);

  if (path === null) {
    return refuse(
      slot === 'main'
        ? 'the main checkout is no slot'
        : `there is no slot ${slot}`,
    );
  }

  const items = new Map<number, Item>();
  const checks = await Promise.all([
    attempt(async () => await checkSlot(path)),
    attempt(async () => await checkBranch(branch)),
    attempt(async () => await checkBase(base)),
    ...issues.map(
      async (issue) =>
        await attempt(async () => await checkIssue(issue, items)),
    ),
  ]);
  const refused = checks.flat();

  if (refused.length > 0) {
    return refuse(...refused);
  }

  let head: string;

  try {
    // A branch that starts at a commit, and not at a ref, tracks nothing.
    head = (await read('rev-parse', `${REMOTE}/${base}`)).trim();
    await git(path, ['switch', '--quiet', '-c', branch, head]);
  } catch (error) {
    return refuse(`the switch failed: ${messageOf(error)}`);
  }

  const body = `Slot \`${slot}\`, branch \`${branch}\`, base \`${base}\`.

— COORDINATOR`;
  const board = issues.length > 0 ? await readBoard().catch(() => null) : null;
  const announced: StartedIssue[] = [];

  for (const issue of issues) {
    // GitHub asks for its writes one after another.
    // oxlint-disable-next-line no-await-in-loop
    announced.push(await announce(issue, items.get(issue)!, board, body));
  }

  return { slot, branch, started: true, head, issues: announced };
}

function readFault(value: unknown): string | null {
  const fault = readFieldsFault(value, ['slot', 'branch', 'issues'], ['base']);

  if (fault !== null) {
    return fault;
  }

  const fields = value as Readonly<Record<string, unknown>>;
  const name = ['slot', 'branch', 'base'].find(
    (field) =>
      field in fields &&
      (typeof fields[field] !== 'string' || fields[field] === ''),
  );
  const { issues } = fields;

  return name !== undefined
    ? `"${name}" is not a name`
    : !Array.isArray(issues) ||
        !issues.every(isNumber) ||
        new Set(issues).size !== issues.length
      ? '"issues" is not a list of different numbers'
      : null;
}

/** Starts each unit whose conditions are met, in the order given. */
export async function start(json: string): Promise<Started> {
  const entries = parseEntries<Start>(json, 'the units', NOTHING, readFault, [
    ({ slot }) => `the slot ${slot}`,
    ({ branch }) => `the branch ${branch}`,
  ]);

  for (const name of entries.flatMap(({ branch, base }) => [
    branch,
    base ?? 'main',
  ])) {
    // oxlint-disable-next-line no-await-in-loop
    if (!(await isBranchName(name))) {
      throw new Refusal(`${NOTHING}\n"${name}" is not a name of a branch`);
    }
  }

  try {
    await read('fetch', '--quiet', 'origin');
  } catch (error) {
    const refused = [`origin couldn't be fetched: ${messageOf(error)}`];

    return {
      units: entries.map(({ slot, branch }) => ({
        slot,
        branch,
        started: false,
        refused,
      })),
    };
  }

  const units: Array<Started['units'][number]> = [];

  for (const entry of entries) {
    // Two fetches or switches at once would wait for one lock of git's.
    // oxlint-disable-next-line no-await-in-loop
    units.push(await startOne(entry));
  }

  return { units };
}
