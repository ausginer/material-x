#!/usr/bin/env node
/**
 * Prints a finding that lives in a GitHub issue, or says why it isn't in order.
 *
 * ```
 * node .scripts/finding.ts 300
 * node .scripts/finding.ts 300 r2
 * ```
 *
 * The body is the contract, and each change of it is one amendment comment by
 * the owner's account. `Revision N` is a number that a writer types, so the
 * checks compare it with the amendments, and the time of the body's last edit
 * with the last amendment's. A body that was changed under the same number is
 * refused that way. An amendment is edited only to remove a quotation of the
 * owner at his request, so an edited one passes only when the owner's account
 * made each of its edits, and an amendment later in the order, posted no
 * earlier than the edit, records each with the line
 * `Edited: Amendment <n> at <time>`.
 *
 * Each edit of the body that GitHub lists is checked too. The owner's account
 * made it. The finding's edits start at the first text in the finding's form,
 * the opening text included, or at an earlier edit whose text GitHub no longer
 * returns. Each of them saves the revision after the amendments posted before
 * its second. The opening text isn't an edit, so it is never checked itself,
 * and an edit before the start is the issue's text before it was a finding.
 * An edit that doesn't save its revision passes only when an amendment posted
 * no earlier than it has the line `Edited: the body at <time>`.
 *
 * It refuses with exit 1, the cause on standard error and nothing on standard
 * output. It stores nothing.
 */
import { execFile } from 'node:child_process';

const ACCOUNT = 'Lodin';
const STAMP = '— ARCHITECT';
const TIERS: ReadonlySet<string> = new Set(['tier:A', 'tier:B', 'tier:C']);
const COMMENTS_LIMIT = 100;
const VERSIONS_LIMIT = 100;

const QUERY = `query($number: Int!) {
  repository(owner: "ausginer", name: "material-x") {
    issue(number: $number) {
      number title url state body lastEditedAt
      author { login }
      editor { login }
      userContentEdits(first: ${VERSIONS_LIMIT}) {
        totalCount
        nodes { editedAt editor { login } diff }
      }
      labels(first: 100) { nodes { name } }
      comments(first: ${COMMENTS_LIMIT}) {
        totalCount
        nodes {
          body createdAt lastEditedAt author { login }
          userContentEdits(first: ${VERSIONS_LIMIT}) {
            totalCount
            nodes { editedAt editor { login } }
          }
        }
      }
    }
  }
}`;

type Account = Readonly<{ login: string }>;

type Version = Readonly<{ editedAt: string; editor: Account | null }>;

/** A comment's versions, newest first. The oldest is its posted text. */
type Versions = Readonly<{ totalCount: number; nodes: readonly Version[] }>;

/** A version of the body. `diff` is the whole text saved, or `null`. */
type BodyVersion = Version & Readonly<{ diff: string | null }>;

type IssueComment = Readonly<{
  body: string;
  createdAt: string;
  lastEditedAt: string | null;
  author: Account | null;
  userContentEdits: Versions;
}>;

type Issue = Readonly<{
  number: number;
  title: string;
  url: string;
  state: string;
  body: string;
  lastEditedAt: string | null;
  author: Account | null;
  editor: Account | null;
  /** Newest first. The oldest is the issue's opening text. */
  userContentEdits: Readonly<{
    totalCount: number;
    nodes: readonly BodyVersion[];
  }>;
  labels: Readonly<{ nodes: ReadonlyArray<Readonly<{ name: string }>> }>;
  comments: Readonly<{
    totalCount: number;
    nodes: readonly IssueComment[];
  }>;
}>;

type Answer = Readonly<{
  data: Readonly<{ repository: Readonly<{ issue: Issue }> }>;
}>;

type Amendment = Readonly<{
  n: number;
  text: string;
  createdAt: string;
  lastEditedAt: string | null;
  versions: Versions;
}>;

function fail(message: string): never {
  process.stderr.write(`${message}\n`);
  process.exit(1);
}

/** The issue as GitHub has it. Fails with `gh`'s message when `gh` fails. */
async function read(number: string): Promise<Issue> {
  const stdout = await new Promise<string>((done) => {
    execFile(
      'gh',
      ['api', 'graphql', '-f', `query=${QUERY}`, '-F', `number=${number}`],
      { maxBuffer: 64 * 1024 * 1024 },
      (error, out, stderr) => {
        if (error) {
          fail(stderr.trim() || error.message);
        }

        done(out);
      },
    );
  });

  return (JSON.parse(stdout) as Answer).data.repository.issue;
}

/** Without CRLF, which GitHub's web editor writes, and without trailing space. */
function normalize(text: string): string {
  return text.replaceAll('\r\n', '\n').trimEnd();
}

/**
 * The `N` of a text that ends with `Revision N` and the stamp, in the finding's
 * form, or `undefined`.
 */
function revisionOf(text: string): number | undefined {
  const ending = text.split('\n').filter((line) => line.trim() !== '');
  const revision = /^Revision (\d+)$/u.exec(ending.at(-2) ?? '');

  return revision && ending.at(-1) === STAMP ? Number(revision[1]) : undefined;
}

/** The comments by the owner's account that are amendments, in their order. */
function amendmentsOf(comments: readonly IssueComment[]): Amendment[] {
  return comments.flatMap(
    ({ author, body, createdAt, lastEditedAt, userContentEdits }) => {
      const text = normalize(body);
      const match = /^### Amendment (\d+)(?:\n|$)/u.exec(text);

      return author?.login === ACCOUNT && match
        ? [
            {
              n: Number(match[1]),
              text,
              createdAt,
              lastEditedAt,
              versions: userContentEdits,
            },
          ]
        : [];
    },
  );
}

const [number = '', pinned, ...rest] = process.argv.slice(2);

if (
  !/^[1-9]\d*$/u.test(number) ||
  !/^r\d+$/u.test(pinned ?? 'r0') ||
  rest.length > 0
) {
  fail('usage: node .scripts/finding.ts <number> [r<revision>]');
}

const issue = await read(number);
const { author, editor, lastEditedAt, comments } = issue;

if (author?.login !== ACCOUNT) {
  fail(
    `#${number} was opened by ${author?.login ?? 'an absent account'}, not ${ACCOUNT}`,
  );
}

// GitHub's editor is absent for a body that was never edited, and for one whose
// editor's account is deleted. Only the time of the last edit tells them apart.
if ((editor || lastEditedAt !== null) && editor?.login !== ACCOUNT) {
  fail(
    `#${number} was last edited by ${editor?.login ?? 'an absent account'}, not ${ACCOUNT}`,
  );
}

const tiers = issue.labels.nodes
  .map(({ name }) => name)
  .filter((name) => TIERS.has(name));

if (tiers.length !== 1) {
  fail(
    `#${number} has ${tiers.length === 0 ? 'no tier label' : tiers.join(' and ')}, not exactly one of ${[...TIERS].join(', ')}`,
  );
}

const body = normalize(issue.body);
const current = revisionOf(body);

if (current === undefined) {
  fail(`#${number}'s body doesn't end with "Revision <N>" and "${STAMP}"`);
}

if (comments.totalCount > COMMENTS_LIMIT) {
  fail(
    `#${number} has ${comments.totalCount} comments, more than ${COMMENTS_LIMIT}`,
  );
}

const amendments = amendmentsOf(comments.nodes);

for (const [
  index,
  { n, text, lastEditedAt: edited, versions },
] of amendments.entries()) {
  if (!text.endsWith(`\n${STAMP}`)) {
    fail(`#${number}'s Amendment ${n} doesn't end with "${STAMP}"`);
  }

  if (versions.totalCount > VERSIONS_LIMIT) {
    fail(
      `#${number}'s Amendment ${n} has ${versions.totalCount} versions, more than ${VERSIONS_LIMIT}`,
    );
  }

  // Oldest first, without the posted text.
  const edits = versions.nodes.slice(0, -1).reverse();

  if (edited !== null && !edits.some(({ editedAt }) => editedAt === edited)) {
    fail(
      `#${number}'s Amendment ${n} was last edited at ${edited}, which GitHub doesn't list as an edit`,
    );
  }

  const later = amendments.slice(index + 1);

  for (const { editedAt, editor } of edits) {
    const record = `Edited: Amendment ${n} at ${editedAt}`;

    // A record names one edit, so each edit needs its own. Times compare as
    // text, as the body's below do, so a record in the edit's second counts.
    if (
      !later.some(
        (after) =>
          after.createdAt >= editedAt &&
          after.text.split('\n').includes(record),
      )
    ) {
      fail(`#${number}'s Amendment ${n} was edited at ${editedAt}`);
    }

    if (editor?.login !== ACCOUNT) {
      fail(
        `#${number}'s Amendment ${n} was edited at ${editedAt} by ${editor?.login ?? 'an absent account'}, not ${ACCOUNT}`,
      );
    }
  }
}

if (
  amendments.length !== current ||
  amendments.some(({ n }, index) => n !== index + 1)
) {
  fail(
    `#${number}'s body is r${current} and its amendments are ${amendments.map(({ n }) => n).join(', ') || 'none'}, not 1 to ${current} in order`,
  );
}

const last = amendments.at(-1);

// GitHub's times are whole seconds in one ISO form, so their order is the
// order of their text, and an edit in the amendment's own second passes.
if (lastEditedAt !== null && (!last || lastEditedAt > last.createdAt)) {
  fail(
    last
      ? `#${number}'s body was edited at ${lastEditedAt}, after Amendment ${last.n} at ${last.createdAt}`
      : `#${number}'s body is r0 and was edited at ${lastEditedAt}`,
  );
}

const bodyVersions = issue.userContentEdits;

if (bodyVersions.totalCount > VERSIONS_LIMIT) {
  fail(
    `#${number}'s body has ${bodyVersions.totalCount} versions, more than ${VERSIONS_LIMIT}`,
  );
}

const saved = bodyVersions.nodes.toReversed();

for (const { editedAt, editor: bodyEditor } of saved.slice(1)) {
  if (bodyEditor?.login !== ACCOUNT) {
    fail(
      `#${number}'s body was edited at ${editedAt} by ${bodyEditor?.login ?? 'an absent account'}, not ${ACCOUNT}`,
    );
  }
}

// The finding's edits start at the first version in the finding's form, or at
// the first edit whose text GitHub no longer returns, so a deletion exempts no
// edit. The edits before are the issue's text before it was a finding, and
// only their editor is checked. The opening text isn't an edit.
const boundary = saved.findIndex(({ diff }, index) =>
  diff === null ? index > 0 : revisionOf(normalize(diff)) !== undefined,
);

const unsaved = (
  boundary < 0 ? [] : saved.slice(Math.max(boundary, 1))
).flatMap(({ editedAt, diff }) => {
  // An edit in an amendment's own second counts as before that amendment.
  const k = amendments.filter(({ createdAt }) => createdAt < editedAt).length;
  const savedRevision = diff === null ? undefined : revisionOf(normalize(diff));
  const record = `Edited: the body at ${editedAt}`;

  if (
    savedRevision === k + 1 ||
    amendments.some(
      (after) =>
        after.createdAt >= editedAt && after.text.split('\n').includes(record),
    )
  ) {
    return [];
  }

  const as =
    diff === null
      ? 'with no text'
      : savedRevision === undefined
        ? 'without a revision'
        : `as r${savedRevision}`;

  return [`${editedAt} ${as} after Amendment ${k}`];
});

if (unsaved.length > 0) {
  fail(`#${number}'s body was saved at ${unsaved.join('; ')}`);
}

const wanted = pinned === undefined ? current : Number(pinned.slice(1));

if (wanted !== current) {
  fail(
    `#${number} is at r${current}, ${current > wanted ? 'later' : 'earlier'} than the given r${wanted}`,
  );
}

process.stdout.write(
  `${[
    `#${issue.number} r${current} ${tiers[0]!} ${issue.state} ${issue.url}`,
    issue.title,
    body,
    ...(last
      ? [
          '--- Amendments. They explain the changes and are not the contract. ---',
          ...amendments.map(({ text, createdAt }) => `${createdAt}\n${text}`),
        ]
      : []),
    `Comments left out: ${comments.totalCount - amendments.length}`,
  ].join('\n\n')}\n`,
);
