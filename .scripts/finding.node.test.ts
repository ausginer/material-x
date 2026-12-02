import { execFile } from 'node:child_process';
import { chmod, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

const FINDING = join(import.meta.dirname, 'finding.ts');

/** Prints the saved answer, and fails on any call but `api graphql`. */
const STUB_GH = `#!/usr/bin/env sh
if [ "$1 $2" != 'api graphql' ]; then
  echo "stub gh: unexpected call: $*" >&2
  exit 70
fi
for arg do printf '%s\\n' "$arg"; done >> "\${0%/*}/call"
cat "\${0%/*}/answer.json"
`;

const USAGE = 'usage: node .scripts/finding.ts <number> [r<revision>]\n';
const ISSUE_URL = 'https://github.com/ausginer/material-x/issues/300';

const QUESTION = `query($number: Int!) {
  repository(owner: "ausginer", name: "material-x") {
    issue(number: $number) {
      number title url state body lastEditedAt
      author { login }
      editor { login }
      userContentEdits(first: 100) {
        totalCount
        nodes { editedAt editor { login } diff }
      }
      labels(first: 100) { nodes { name } }
      comments(first: 100) {
        totalCount
        nodes {
          body createdAt lastEditedAt author { login }
          userContentEdits(first: 100) {
            totalCount
            nodes { editedAt editor { login } }
          }
        }
      }
    }
  }
}`;

type Run = Readonly<{ code: number; stdout: string; stderr: string }>;
type Account = Readonly<{ login: string }> | null;

type Version = Readonly<{ editedAt: string; editor: Account }>;
type Versions = Readonly<{ totalCount: number; nodes: readonly Version[] }>;
type BodyVersion = Version & Readonly<{ diff: string | null }>;
type BodyVersions = Readonly<{
  totalCount: number;
  nodes: readonly BodyVersion[];
}>;

type IssueComment = Readonly<{
  author: Account;
  userContentEdits: Versions;
  body: string;
  createdAt: string;
  lastEditedAt: string | null;
}>;

type IssueOptions = Readonly<{
  author?: Account;
  editor?: Account;
  state?: string;
  body?: string;
  lastEditedAt?: string | null;
  versions?: BodyVersions;
  labels?: readonly string[];
  comments?: readonly IssueComment[];
  totalCount?: number;
}>;

const OWNER: Account = { login: 'Lodin' };
const STRANGER: Account = { login: 'stranger' };

let bin: string;

/** The time of day, on one day, as GitHub writes it. */
function at(time: string): string {
  return `2026-11-24T${time}Z`;
}

function bodyAt(revision: number): string {
  return `It breaks. Size: small.\n\n## What happens\n\nIt breaks.\n\nRevision ${revision}\n\n— ARCHITECT`;
}

function comment(
  body: string,
  time: string,
  overrides: Partial<IssueComment> = {},
): IssueComment {
  return {
    author: OWNER,
    userContentEdits: { totalCount: 0, nodes: [] },
    body,
    createdAt: at(time),
    lastEditedAt: null,
    ...overrides,
  };
}

function amendment(
  n: number,
  time: string,
  overrides: Partial<IssueComment> = {},
): IssueComment {
  return comment(
    `### Amendment ${n}\n\nReason ${n}.\n\n> Nothing replaced.\n\n— ARCHITECT`,
    time,
    overrides,
  );
}

/** A save of the body: its time of day, the text saved and its editor. */
type Save = readonly [time: string, text: string | null, editor?: Account];

/** The body's versions, from its saves oldest first, as GitHub lists them. */
function saves(...list: readonly Save[]): BodyVersions {
  const nodes = list
    .map(([time, diff, editor = OWNER]) => ({
      editedAt: at(time),
      editor,
      diff,
    }))
    .reverse();

  return { totalCount: nodes.length, nodes };
}

/** The body's saves of R2: opened at r0, then r1 and r2 with their amendments. */
const R2_SAVES: readonly Save[] = [
  ['09:00:00', bodyAt(0)],
  ['10:00:00', bodyAt(1)],
  ['11:00:00', bodyAt(2)],
];

/** A finding at r2 that is in order, with the body edited before Amendment 2. */
const R2: IssueOptions = {
  editor: OWNER,
  body: bodyAt(2),
  lastEditedAt: at('11:00:00'),
  versions: saves(...R2_SAVES),
  comments: [amendment(1, '10:00:00'), amendment(2, '11:00:05')],
};

/** The line by which a later amendment records an amendment's edit. */
function record(n: number, time: string): string {
  return `Edited: Amendment ${n} at ${at(time)}`;
}

/** Amendment `n`, recording the edits that `lines` name. */
function recording(
  n: number,
  time: string,
  lines: readonly string[],
): IssueComment {
  return comment(
    `### Amendment ${n}\n\nA quotation of the owner was removed at his request.\n\n${lines.join('\n')}\n\n— ARCHITECT`,
    time,
  );
}

/** An edit: its time of day and its editor. */
type Edit = readonly [time: string, editor: Account];

/**
 * A comment posted at `posted` and then edited as `edits` say, oldest first.
 * GitHub lists the versions newest first, and the oldest is the posted text.
 */
function edited(
  posted: string,
  ...edits: readonly Edit[]
): Partial<IssueComment> {
  const nodes = [[posted, OWNER] as const, ...edits]
    .map(([time, editor]) => ({ editedAt: at(time), editor }))
    .reverse();

  return {
    lastEditedAt: nodes[0]!.editedAt,
    userContentEdits: { totalCount: nodes.length, nodes },
  };
}

/**
 * A finding at r3 whose body was saved under `Revision 2` at 11:30, after
 * Amendment 2, and then as `Revision 3` before Amendment 3. `later` follows
 * Amendment 3.
 */
function savedUnderR2(
  amendment3: IssueComment = amendment(3, '12:00:00'),
  ...later: readonly IssueComment[]
): IssueOptions {
  return {
    editor: OWNER,
    body: bodyAt(3),
    lastEditedAt: at('11:59:00'),
    versions: saves(
      ...R2_SAVES,
      ['11:30:00', bodyAt(2)],
      ['11:59:00', bodyAt(3)],
    ),
    comments: [
      amendment(1, '10:00:00'),
      amendment(2, '11:00:05'),
      amendment3,
      ...later,
    ],
  };
}

/**
 * A finding at r2 whose body was opened as `opening` at 09:00 and saved as
 * `early` at the given times, then with Amendment 1 at 10:00, as `late`, and as
 * `Revision 2` at 10:59, before Amendment 2.
 */
function queued(
  opening: string | null,
  early: readonly Save[],
  late: readonly Save[],
): IssueOptions {
  return {
    editor: OWNER,
    body: bodyAt(2),
    lastEditedAt: at('10:59:00'),
    versions: saves(['09:00:00', opening], ...early, ...late, [
      '10:59:00',
      bodyAt(2),
    ]),
    comments: [amendment(1, '10:00:00'), amendment(2, '11:00:05')],
  };
}

/** Amendment 1, edited by the owner's account at 10:10. */
const EDITED_1 = amendment(
  1,
  '10:00:00',
  edited('10:00:00', ['10:10:00', OWNER]),
);

/** Amendment 1, edited at 10:05 by `editor` and at 10:10 by the owner's account. */
function editedTwice(editor: Account): IssueComment {
  return amendment(
    1,
    '10:00:00',
    edited('10:00:00', ['10:05:00', editor], ['10:10:00', OWNER]),
  );
}

/** `count` whole seconds from 10:10:00 on, as times of day. */
function seconds(count: number): string[] {
  return Array.from(
    { length: count },
    (_, index) =>
      `10:${String(10 + Math.floor(index / 60))}:${String(index % 60).padStart(2, '0')}`,
  );
}

/** R2 with Amendment 1 edited, and that edit recorded by Amendment 2. */
const RECORDED: IssueOptions = {
  ...R2,
  comments: [EDITED_1, recording(2, '11:00:05', [record(1, '10:10:00')])],
};

const UNRECORDED_1 = refusal(
  `#300's Amendment 1 was edited at ${at('10:10:00')}`,
);

/** Runs the command on the issue that the stub answers with. */
async function finding(
  options: IssueOptions,
  ...args: readonly string[]
): Promise<Run> {
  const {
    author = OWNER,
    editor = null,
    state = 'OPEN',
    body = bodyAt(0),
    lastEditedAt = null,
    versions = { totalCount: 0, nodes: [] },
    labels = ['pkg:core', 'tier:B'],
    comments = [],
    totalCount = comments.length,
  } = options;

  await writeFile(
    join(bin, 'answer.json'),
    JSON.stringify({
      data: {
        repository: {
          issue: {
            number: 300,
            title: 'The thing breaks',
            url: ISSUE_URL,
            state,
            body,
            lastEditedAt,
            author,
            editor,
            userContentEdits: versions,
            labels: { nodes: labels.map((name) => ({ name })) },
            comments: { totalCount, nodes: comments },
          },
        },
      },
    }),
  );

  return await run(args.length > 0 ? args : ['300']);
}

async function run(args: readonly string[]): Promise<Run> {
  return await new Promise((resolve) => {
    execFile(
      process.execPath,
      [FINDING, ...args],
      { env: { ...process.env, PATH: `${bin}:${process.env['PATH']}` } },
      (error, stdout, stderr) => {
        resolve({ code: error ? Number(error.code) : 0, stdout, stderr });
      },
    );
  });
}

function refusal(message: string): Run {
  return { code: 1, stdout: '', stderr: `${message}\n` };
}

beforeEach(async () => {
  bin = await mkdtemp(join(tmpdir(), 'finding-'));
  await writeFile(join(bin, 'gh'), STUB_GH);
  await chmod(join(bin, 'gh'), 0o755);
});

afterEach(async () => {
  await rm(bin, { recursive: true, force: true });
});

describe('finding', () => {
  describe('a finding in order', () => {
    it('should print r0 with its body', async () => {
      expect(await finding({})).toEqual({
        code: 0,
        stderr: '',
        stdout: `#300 r0 tier:B OPEN ${ISSUE_URL}\n\nThe thing breaks\n\n${bodyAt(0)}\n\nComments left out: 0\n`,
      });
    });

    it('should ask GitHub once, for the given number', async () => {
      await finding({}, '300');
      const call = await readFile(join(bin, 'call'), 'utf8');

      expect(
        call.split('\n').filter((line) => line === 'graphql'),
      ).toHaveLength(1);
      expect(call).toContain('\nnumber=300\n');
      expect(call).toContain(`\nquery=${QUESTION}\n`);
    });

    it('should print r2 with its amendments and without other comments', async () => {
      const result = await finding({
        ...R2,
        comments: [
          comment('Started: slot b.\n\n— COORDINATOR', '09:00:00'),
          amendment(1, '10:00:00'),
          comment('I think so.', '10:30:00'),
          amendment(2, '11:00:05'),
          comment(
            'Accepted for closure.\n\n### Amendment 3\n\n— ARCHITECT',
            '12:00:00',
          ),
        ],
      });

      expect(result).toEqual({
        code: 0,
        stderr: '',
        stdout: [
          `#300 r2 tier:B OPEN ${ISSUE_URL}`,
          'The thing breaks',
          bodyAt(2),
          '--- Amendments. They explain the changes and are not the contract. ---',
          `${at('10:00:00')}\n${amendment(1, '10:00:00').body}`,
          `${at('11:00:05')}\n${amendment(2, '11:00:05').body}`,
          'Comments left out: 3\n',
        ].join('\n\n'),
      });
    });

    it("should leave out another account's amendment", async () => {
      const result = await finding({
        ...R2,
        comments: [
          ...R2.comments!,
          amendment(3, '12:00:00', { author: STRANGER }),
        ],
      });

      expect(result.code).toBe(0);
      expect(result.stdout).not.toContain('Amendment 3');
      expect(result.stdout).toContain('\n\nComments left out: 1\n');
    });

    it("should leave out an absent account's amendment", async () => {
      const result = await finding({
        ...R2,
        comments: [...R2.comments!, amendment(3, '12:00:00', { author: null })],
      });

      expect(result.code).toBe(0);
      expect(result.stdout).not.toContain('Amendment 3');
    });

    it('should read CRLF line ends and a final line end', async () => {
      const crlf = (text: string): string =>
        `${text}\n`.replaceAll('\n', '\r\n');
      const result = await finding({
        ...R2,
        body: crlf(bodyAt(2)),
        comments: R2.comments!.map((entry) => ({
          ...entry,
          body: crlf(entry.body),
        })),
      });

      expect(result).toEqual(await finding(R2));
      expect(result.code).toBe(0);
    });

    it('should print a closed issue with its state', async () => {
      const result = await finding({ ...R2, state: 'CLOSED' });

      expect(result.code).toBe(0);
      expect(result.stdout).toContain(`#300 r2 tier:B CLOSED ${ISSUE_URL}\n`);
    });

    it('should print the given revision', async () => {
      expect(await finding(R2, '300', 'r2')).toEqual(await finding(R2));
    });

    it("should pass an edit in the last amendment's second", async () => {
      const result = await finding({ ...R2, lastEditedAt: at('11:00:05') });

      expect(result.code).toBe(0);
    });

    it('should print an edited amendment that a later amendment records', async () => {
      const result = await finding(RECORDED);

      expect(result.code).toBe(0);
      expect(result.stdout).toContain(
        `${at('10:00:00')}\n${EDITED_1.body}\n\n${at('11:00:05')}\n${RECORDED.comments![1]!.body}\n\n`,
      );
    });

    it('should print an amendment whose two edits the owner made and later amendments record', async () => {
      const result = await finding({
        ...R2,
        comments: [
          editedTwice(OWNER),
          recording(2, '11:00:05', [
            record(1, '10:05:00'),
            record(1, '10:10:00'),
          ]),
        ],
      });

      expect(result.code).toBe(0);
    });

    it("should print an edit that a record posted in the edit's second records", async () => {
      const result = await finding({
        ...R2,
        comments: [
          amendment(1, '10:00:00', edited('10:00:00', ['11:00:05', OWNER])),
          recording(2, '11:00:05', [record(1, '11:00:05')]),
        ],
      });

      expect(result.code).toBe(0);
    });

    it('should print an amendment with exactly 100 versions, each edit recorded', async () => {
      const times = seconds(99);
      const result = await finding({
        ...R2,
        comments: [
          amendment(
            1,
            '10:00:00',
            edited('10:00:00', ...times.map((time): Edit => [time, OWNER])),
          ),
          recording(
            2,
            '11:00:05',
            times.map((time) => record(1, time)),
          ),
        ],
      });

      expect(result.code).toBe(0);
    });

    it("should print a queue text edited before it was a finding's", async () => {
      const result = await finding({
        editor: OWNER,
        body: bodyAt(1),
        lastEditedAt: at('09:50:00'),
        versions: saves(
          ['09:00:00', 'Started from the queue.'],
          ['09:30:00', 'Started from the queue, and edited.'],
          ['09:50:00', bodyAt(1)],
        ),
        comments: [amendment(1, '10:00:00')],
      });

      expect(result.code).toBe(0);
    });

    it('should print a body edit that a later amendment records', async () => {
      const result = await finding(
        savedUnderR2(
          recording(3, '12:00:00', [`Edited: the body at ${at('11:30:00')}`]),
        ),
      );

      expect(result.code).toBe(0);
    });

    it('should print a body edit with no text that a later amendment records', async () => {
      const result = await finding({
        ...R2,
        versions: saves(
          ...R2_SAVES.slice(0, 2),
          ['10:30:00', null],
          R2_SAVES[2]!,
        ),
        comments: [
          amendment(1, '10:00:00'),
          recording(2, '11:00:05', [`Edited: the body at ${at('10:30:00')}`]),
        ],
      });

      expect(result.code).toBe(0);
    });

    it("should print a body edit that a record posted in the edit's second records", async () => {
      const result = await finding({
        ...R2,
        versions: saves(R2_SAVES[0]!, ['10:00:00', null], R2_SAVES[2]!),
        comments: [
          recording(1, '10:00:00', [`Edited: the body at ${at('10:00:00')}`]),
          amendment(2, '11:00:05'),
        ],
      });

      expect(result.code).toBe(0);
    });

    it("should print a body saved in the next amendment's second under its revision", async () => {
      const result = await finding({
        ...R2,
        lastEditedAt: at('11:00:05'),
        versions: saves(...R2_SAVES.slice(0, 2), ['11:00:05', bodyAt(2)]),
      });

      expect(result.code).toBe(0);
    });

    it('should print a queue text whose opening text GitHub no longer returns', async () => {
      const result = await finding({
        editor: OWNER,
        body: bodyAt(1),
        lastEditedAt: at('09:50:00'),
        versions: saves(
          ['09:00:00', null],
          ['09:30:00', 'Started from the queue, and edited.'],
          ['09:50:00', bodyAt(1)],
        ),
        comments: [amendment(1, '10:00:00')],
      });

      expect(result.code).toBe(0);
    });

    it('should read exactly 100 comments', async () => {
      const result = await finding({ totalCount: 100 });

      expect(result.code).toBe(0);
      expect(result.stdout).toContain('\n\nComments left out: 100\n');
    });
  });

  describe('a finding out of order', () => {
    it('should refuse with the message of gh when gh fails', async () => {
      await writeFile(
        join(bin, 'gh'),
        `#!/usr/bin/env sh\necho '{"data":{"repository":{"issue":null}}}'\necho 'gh: Could not resolve to an Issue with the number of 225.' >&2\nexit 1\n`,
      );

      expect(await run(['225'])).toEqual(
        refusal('gh: Could not resolve to an Issue with the number of 225.'),
      );
    });

    it('should refuse an issue that another account opened', async () => {
      expect(await finding({ author: STRANGER })).toEqual(
        refusal('#300 was opened by stranger, not Lodin'),
      );
    });

    it('should refuse an issue whose author is absent', async () => {
      expect(await finding({ author: null })).toEqual(
        refusal('#300 was opened by an absent account, not Lodin'),
      );
    });

    it('should refuse a body that another account edited last', async () => {
      expect(await finding({ ...R2, editor: STRANGER })).toEqual(
        refusal('#300 was last edited by stranger, not Lodin'),
      );
    });

    it('should refuse a body that an absent account edited last', async () => {
      expect(await finding({ ...R2, editor: null })).toEqual(
        refusal('#300 was last edited by an absent account, not Lodin'),
      );
    });

    it('should refuse an issue without a tier', async () => {
      expect(await finding({ labels: ['pkg:core'] })).toEqual(
        refusal(
          '#300 has no tier label, not exactly one of tier:A, tier:B, tier:C',
        ),
      );
    });

    it('should refuse an issue with two tiers', async () => {
      expect(await finding({ labels: ['tier:A', 'tier:C'] })).toEqual(
        refusal(
          '#300 has tier:A and tier:C, not exactly one of tier:A, tier:B, tier:C',
        ),
      );
    });

    const BAD_ENDING = refusal(
      '#300\'s body doesn\'t end with "Revision <N>" and "— ARCHITECT"',
    );

    it('should refuse a body without its revision', async () => {
      expect(
        await finding({
          body: 'It breaks.\n\nRevision 0\n\nIt breaks again.\n\n— ARCHITECT',
        }),
      ).toEqual(BAD_ENDING);
    });

    it('should refuse a body without its stamp', async () => {
      expect(
        await finding({ body: bodyAt(0).replace('ARCHITECT', 'COORDINATOR') }),
      ).toEqual(BAD_ENDING);
    });

    it('should refuse more than 100 comments', async () => {
      expect(await finding({ totalCount: 101 })).toEqual(
        refusal('#300 has 101 comments, more than 100'),
      );
    });

    it('should refuse an amendment without its stamp', async () => {
      expect(
        await finding({
          ...R2,
          comments: [
            amendment(1, '10:00:00', {
              body: '### Amendment 1\n\nReason. — ARCHITECT',
            }),
            amendment(2, '11:00:05'),
          ],
        }),
      ).toEqual(refusal('#300\'s Amendment 1 doesn\'t end with "— ARCHITECT"'));
    });

    it('should refuse an amendment that was edited', async () => {
      expect(
        await finding({
          ...R2,
          comments: [
            amendment(1, '10:00:00'),
            amendment(2, '11:00:05', edited('11:00:05', ['11:05:00', OWNER])),
          ],
        }),
      ).toEqual(refusal(`#300's Amendment 2 was edited at ${at('11:05:00')}`));
    });

    it("should refuse a record that names another time than the amendment's last edit", async () => {
      expect(
        await finding({
          ...RECORDED,
          comments: [
            amendment(
              1,
              '10:00:00',
              edited('10:00:00', ['10:10:00', OWNER], ['10:20:00', OWNER]),
            ),
            RECORDED.comments![1]!,
          ],
        }),
      ).toEqual(refusal(`#300's Amendment 1 was edited at ${at('10:20:00')}`));
    });

    it.each([
      ['after it was posted', '10:10:00'],
      ['in the second it was posted', '10:00:00'],
    ])(
      'should refuse a record in the edited amendment itself, edited %s',
      async (_, time) => {
        expect(
          await finding({
            ...R2,
            comments: [
              {
                ...recording(1, '10:00:00', [record(1, time)]),
                ...edited('10:00:00', [time, OWNER]),
              },
              amendment(2, '11:00:05'),
            ],
          }),
        ).toEqual(refusal(`#300's Amendment 1 was edited at ${at(time)}`));
      },
    );

    it.each([
      ['after it was posted', '10:00:00', '11:10:00'],
      ['in the second it was posted', '11:00:05', '11:00:05'],
    ])(
      'should refuse a record in an earlier amendment, edited %s',
      async (_, posted, time) => {
        expect(
          await finding({
            ...R2,
            comments: [
              recording(1, posted, [record(2, time)]),
              amendment(2, '11:00:05', edited('11:00:05', [time, OWNER])),
            ],
          }),
        ).toEqual(refusal(`#300's Amendment 2 was edited at ${at(time)}`));
      },
    );

    it.each([
      [
        'a comment that is not an amendment',
        comment(`${record(1, '10:10:00')}\n\n— ARCHITECT`, '10:30:00'),
      ],
      [
        "another account's amendment",
        {
          ...recording(3, '10:30:00', [record(1, '10:10:00')]),
          author: STRANGER,
        },
      ],
    ])('should refuse a record in %s', async (_, source) => {
      expect(
        await finding({
          ...R2,
          comments: [EDITED_1, source, amendment(2, '11:00:05')],
        }),
      ).toEqual(UNRECORDED_1);
    });

    it.each([
      ['stranger', STRANGER],
      ['an absent account', null],
    ])(
      'should refuse a recorded amendment that %s edited',
      async (name, editor) => {
        expect(
          await finding({
            ...RECORDED,
            comments: [
              amendment(
                1,
                '10:00:00',
                edited('10:00:00', ['10:10:00', editor]),
              ),
              RECORDED.comments![1]!,
            ],
          }),
        ).toEqual(
          refusal(
            `#300's Amendment 1 was edited at ${at('10:10:00')} by ${name}, not Lodin`,
          ),
        );
      },
    );

    it('should refuse an earlier edit without a record when the last edit has one', async () => {
      expect(
        await finding({
          ...R2,
          comments: [
            editedTwice(OWNER),
            recording(2, '11:00:05', [record(1, '10:10:00')]),
          ],
        }),
      ).toEqual(refusal(`#300's Amendment 1 was edited at ${at('10:05:00')}`));
    });

    it.each([
      ['stranger', STRANGER],
      ['an absent account', null],
    ])(
      'should refuse a recorded earlier edit that %s made',
      async (name, editor) => {
        expect(
          await finding({
            ...R2,
            comments: [
              editedTwice(editor),
              recording(2, '11:00:05', [
                record(1, '10:05:00'),
                record(1, '10:10:00'),
              ]),
            ],
          }),
        ).toEqual(
          refusal(
            `#300's Amendment 1 was edited at ${at('10:05:00')} by ${name}, not Lodin`,
          ),
        );
      },
    );

    it('should refuse a record posted before the edit that it names', async () => {
      expect(
        await finding({
          ...R2,
          comments: [
            amendment(1, '10:00:00', edited('10:00:00', ['12:00:00', OWNER])),
            recording(2, '11:00:05', [record(1, '12:00:00')]),
          ],
        }),
      ).toEqual(refusal(`#300's Amendment 1 was edited at ${at('12:00:00')}`));
    });

    it("should refuse a recorded last edit that the amendment's versions don't list", async () => {
      expect(
        await finding({
          ...R2,
          comments: [
            amendment(1, '10:00:00', { lastEditedAt: at('10:10:00') }),
            recording(2, '11:00:05', [record(1, '10:10:00')]),
          ],
        }),
      ).toEqual(
        refusal(
          `#300's Amendment 1 was last edited at ${at('10:10:00')}, which GitHub doesn't list as an edit`,
        ),
      );
    });

    it('should refuse an amendment with more than 100 versions', async () => {
      // GitHub gives the 100 newest, so the posted text isn't among them.
      const times = seconds(100);
      const listed = edited(
        '10:00:00',
        ...times.map((time): Edit => [time, OWNER]),
      );

      expect(
        await finding({
          ...R2,
          comments: [
            amendment(1, '10:00:00', {
              ...listed,
              userContentEdits: {
                totalCount: 101,
                nodes: listed.userContentEdits!.nodes.slice(0, 100),
              },
            }),
            recording(
              2,
              '11:00:05',
              times.map((time) => record(1, time)),
            ),
          ],
        }),
      ).toEqual(refusal("#300's Amendment 1 has 101 versions, more than 100"));
    });

    it('should refuse a missing amendment', async () => {
      expect(
        await finding({ ...R2, comments: [amendment(1, '11:00:05')] }),
      ).toEqual(
        refusal(
          "#300's body is r2 and its amendments are 1, not 1 to 2 in order",
        ),
      );
    });

    it('should refuse a surplus amendment', async () => {
      expect(
        await finding({
          ...R2,
          comments: [...R2.comments!, amendment(3, '12:00:00')],
        }),
      ).toEqual(
        refusal(
          "#300's body is r2 and its amendments are 1, 2, 3, not 1 to 2 in order",
        ),
      );
    });

    it('should refuse amendments out of order', async () => {
      expect(
        await finding({
          ...R2,
          comments: [amendment(2, '10:00:00'), amendment(1, '11:00:05')],
        }),
      ).toEqual(
        refusal(
          "#300's body is r2 and its amendments are 2, 1, not 1 to 2 in order",
        ),
      );
    });

    it('should refuse a body that was edited at r0', async () => {
      expect(
        await finding({ editor: OWNER, lastEditedAt: at('09:00:00') }),
      ).toEqual(
        refusal(`#300's body is r0 and was edited at ${at('09:00:00')}`),
      );
    });

    it('should refuse a body that was edited after its last amendment', async () => {
      expect(await finding({ ...R2, lastEditedAt: at('11:00:06') })).toEqual(
        refusal(
          `#300's body was edited at ${at('11:00:06')}, after Amendment 2 at ${at('11:00:05')}`,
        ),
      );
    });

    it('should refuse a body saved under the revision before its amendment', async () => {
      expect(await finding(savedUnderR2())).toEqual(
        refusal(
          `#300's body was saved at ${at('11:30:00')} as r2 after Amendment 2`,
        ),
      );
    });

    it('should name every body edit that saved another revision, oldest first', async () => {
      const options = savedUnderR2();

      expect(
        await finding({
          ...options,
          versions: saves(
            ...R2_SAVES,
            ['11:30:00', bodyAt(2)],
            ['11:40:00', bodyAt(2)],
            ['11:59:00', bodyAt(3)],
          ),
        }),
      ).toEqual(
        refusal(
          `#300's body was saved at ${at('11:30:00')} as r2 after Amendment 2; ${at('11:40:00')} as r2 after Amendment 2`,
        ),
      );
    });

    it.each([
      ['stranger', STRANGER],
      ['an absent account', null],
    ])(
      'should refuse a body that %s edited before a later edit',
      async (name, editor) => {
        expect(
          await finding({
            ...R2,
            versions: saves(
              ...R2_SAVES.slice(0, 2),
              ['10:30:00', bodyAt(2), editor],
              R2_SAVES[2]!,
            ),
          }),
        ).toEqual(
          refusal(
            `#300's body was edited at ${at('10:30:00')} by ${name}, not Lodin`,
          ),
        );
      },
    );

    it('should refuse a body with more than 100 versions', async () => {
      // GitHub gives the 100 newest, so the opening text isn't among them.
      const times = seconds(98);
      const all = saves(
        ...R2_SAVES.slice(0, 2),
        ...times.map((time): Save => [time, bodyAt(2)]),
      );

      expect(
        await finding({
          ...R2,
          lastEditedAt: all.nodes[0]!.editedAt,
          versions: { totalCount: 101, nodes: all.nodes.slice(0, 100) },
        }),
      ).toEqual(refusal("#300's body has 101 versions, more than 100"));
    });

    it('should refuse a body edit that an amendment posted before it records', async () => {
      expect(
        await finding({
          ...savedUnderR2(),
          comments: [
            amendment(1, '10:00:00'),
            recording(2, '11:00:05', [`Edited: the body at ${at('11:30:00')}`]),
            amendment(3, '12:00:00'),
          ],
        }),
      ).toEqual(
        refusal(
          `#300's body was saved at ${at('11:30:00')} as r2 after Amendment 2`,
        ),
      );
    });

    it('should refuse a body edit that a comment which is not an amendment records', async () => {
      expect(
        await finding(
          savedUnderR2(
            amendment(3, '12:00:00'),
            comment(
              `Edited: the body at ${at('11:30:00')}\n\n— ARCHITECT`,
              '12:30:00',
            ),
          ),
        ),
      ).toEqual(
        refusal(
          `#300's body was saved at ${at('11:30:00')} as r2 after Amendment 2`,
        ),
      );
    });

    it('should refuse a body edit saved without a revision', async () => {
      expect(
        await finding({
          ...R2,
          versions: saves(
            ...R2_SAVES.slice(0, 2),
            ['10:30:00', 'It breaks.\n\n— ARCHITECT'],
            R2_SAVES[2]!,
          ),
        }),
      ).toEqual(
        refusal(
          `#300's body was saved at ${at('10:30:00')} without a revision after Amendment 1`,
        ),
      );
    });

    it('should refuse a queue text saved as Revision 1 after Amendment 1', async () => {
      expect(
        await finding(
          queued('Started from the queue.', [], [['10:30:00', bodyAt(1)]]),
        ),
      ).toEqual(
        refusal(
          `#300's body was saved at ${at('10:30:00')} as r1 after Amendment 1`,
        ),
      );
    });

    it('should refuse a queue text whose save as Revision 1 and a later edit have no text', async () => {
      expect(
        await finding(
          queued(
            'Started from the queue.',
            [['09:50:00', null]],
            [['10:30:00', null]],
          ),
        ),
      ).toEqual(
        refusal(
          `#300's body was saved at ${at('09:50:00')} with no text after Amendment 0; ${at('10:30:00')} with no text after Amendment 1`,
        ),
      );
    });

    it('should refuse a finding whose opening text and save as Revision 1 have no text, saved as Revision 1 after Amendment 1', async () => {
      expect(
        await finding(
          queued(null, [['09:50:00', null]], [['10:30:00', bodyAt(1)]]),
        ),
      ).toEqual(
        refusal(
          `#300's body was saved at ${at('09:50:00')} with no text after Amendment 0; ${at('10:30:00')} as r1 after Amendment 1`,
        ),
      );
    });

    it('should refuse a body edit with no text', async () => {
      expect(
        await finding({
          ...R2,
          versions: saves(
            ...R2_SAVES.slice(0, 2),
            ['10:30:00', null],
            R2_SAVES[2]!,
          ),
        }),
      ).toEqual(
        refusal(
          `#300's body was saved at ${at('10:30:00')} with no text after Amendment 1`,
        ),
      );
    });

    it('should refuse a revision later than the given one', async () => {
      expect(await finding(R2, '300', 'r1')).toEqual(
        refusal('#300 is at r2, later than the given r1'),
      );
    });

    it('should refuse a revision earlier than the given one', async () => {
      expect(await finding(R2, '300', 'r3')).toEqual(
        refusal('#300 is at r2, earlier than the given r3'),
      );
    });
  });

  describe('usage', () => {
    it.each([
      [],
      ['drag:DRF-1'],
      ['#300'],
      ['0'],
      ['300', '2'],
      ['300', ''],
      ['300', 'r'],
      ['300', 'r2', 'r3'],
      ['--help'],
    ])('should print the usage for %j', async (...args) => {
      expect(await run(args)).toEqual({ code: 1, stdout: '', stderr: USAGE });
    });
  });
});
