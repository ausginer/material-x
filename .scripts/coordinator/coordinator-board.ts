/**
 * The `Work queue` project, and `board`, which sets the `Status` of its items.
 * The project's ids are read each time and are in no code.
 */
import {
  isNumber,
  messageOf,
  parseEntries,
  readFieldsFault,
} from './coordinator-entries.ts';
import { ask, OWNER, queryOf, request } from './coordinator-github.ts';

type Entry = Readonly<{ item: number; status: string }>;

export type OnBoard = Readonly<{
  items: ReadonlyArray<
    | Readonly<{ item: number; set: true }>
    | Readonly<{ item: number; set: false; refused: string }>
  >;
}>;

/** An issue or a pull request. */
export type Item = Readonly<{
  __typename: 'Issue' | 'PullRequest';
  id: string;
  state: 'OPEN' | 'CLOSED' | 'MERGED';
}>;

export type Board = Readonly<{
  id: string;
  field: Readonly<{
    id: string;
    options: ReadonlyArray<Readonly<{ id: string; name: string }>>;
  }>;
}>;

/** The project's number in the organization. */
const PROJECT = 1;
/** The status that only the project's workflows set. */
const DONE = 'Done';

const BOARD = `query {
  repositoryOwner(login: "${OWNER}") {
    ... on ProjectV2Owner {
      projectV2(number: ${PROJECT}) {
        id
        field(name: "Status") {
          ... on ProjectV2SingleSelectField { id options { id name } }
        }
      }
    }
  }
}`;

const ADD = `mutation($project: ID!, $content: ID!) {
  addProjectV2ItemById(input: { projectId: $project, contentId: $content }) {
    item { id }
  }
}`;

const SET = `mutation($project: ID!, $item: ID!, $field: ID!, $option: String!) {
  updateProjectV2ItemFieldValue(input: {
    projectId: $project, itemId: $item, fieldId: $field,
    value: { singleSelectOptionId: $option }
  }) {
    projectV2Item { id }
  }
}`;

export async function readBoard(): Promise<Board> {
  const { repositoryOwner } = await request<
    Readonly<{
      repositoryOwner: Readonly<{ projectV2?: Board | null }> | null;
    }>
  >(BOARD);
  const board = repositoryOwner?.projectV2;

  if (!board?.field) {
    throw new Error(`project ${PROJECT} or its field Status isn't there`);
  }

  return board;
}

/** The issue or the pull request. Rejects when there is none with the number. */
export async function readItem(number: number): Promise<Item> {
  const { item } = await ask<Readonly<{ item: Item }>>(
    queryOf(
      `item: issueOrPullRequest(number: ${number}) {
      __typename
      ... on Issue { id state }
      ... on PullRequest { id state }
    }`,
    ),
  );

  return item;
}

/** Sets the status of the item, and adds the item when the board lacks it. */
export async function setStatus(
  { id: project, field }: Board,
  { id: content }: Item,
  status: string,
): Promise<void> {
  const option = field.options.find(({ name }) => name === status);

  if (!option) {
    throw new Error(
      `the board has no status "${status}", only ${field.options.map(({ name }) => `"${name}"`).join(', ')}`,
    );
  }

  // It gives the item that is there when the board already has it.
  const { addProjectV2ItemById: added } = await request<
    Readonly<{
      addProjectV2ItemById: Readonly<{ item: Readonly<{ id: string }> }>;
    }>
  >(ADD, { project, content });
  await request(SET, {
    project,
    item: added.item.id,
    field: field.id,
    option: option.id,
  });
}

function readFault(value: unknown): string | null {
  const fault = readFieldsFault(value, ['item', 'status']);

  if (fault !== null) {
    return fault;
  }

  const { item, status } = value as Readonly<Record<string, unknown>>;

  return !isNumber(item)
    ? '"item" is not a number of an issue or a pull request'
    : typeof status !== 'string'
      ? '"status" is not a string'
      : null;
}

/** Why the entry isn't set, or `null` once it is. */
async function setOne(
  board: Board,
  { item: number, status }: Entry,
): Promise<string | null> {
  if (status === DONE) {
    return `only the project's workflows set ${DONE}`;
  }

  try {
    const item = await readItem(number);

    if (item.state !== 'OPEN') {
      return `it is ${item.state.toLowerCase()}`;
    }

    await setStatus(board, item, status);
  } catch (error) {
    return messageOf(error);
  }

  return null;
}

/** Sets the status of each item, in the order given. */
export async function board(json: string): Promise<OnBoard> {
  const entries = parseEntries<Entry>(
    json,
    'the items',
    'no status is set',
    readFault,
    [({ item }) => `#${item}`],
  );
  let project: Board;

  try {
    project = await readBoard();
  } catch (error) {
    const refused = `the board couldn't be read: ${messageOf(error)}`;

    return {
      items: entries.map(({ item }) => ({ item, set: false, refused })),
    };
  }

  const items: Array<OnBoard['items'][number]> = [];

  for (const entry of entries) {
    // GitHub asks for its writes one after another.
    // oxlint-disable-next-line no-await-in-loop
    const refused = await setOne(project, entry);
    items.push(
      refused === null
        ? { item: entry.item, set: true }
        : { item: entry.item, set: false, refused },
    );
  }

  return { items };
}
