/**
 * `.scripts/coordinator.sh`, driven through the shell wrapper in a scratch
 * repository: `edit`, `wait`, `status` and `arm`, and what every command shares.
 */
import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  type Result,
  type Fixture,
  type Env,
  OWNER_STACK,
  NOTE,
  tryGit,
  git,
  createFixture,
  run,
  type Check,
  type Node,
  URL,
  at,
  toCommit,
  page,
  answer,
  repository,
  save,
  countCalls,
  called,
  hold,
  PASSED,
  failed,
  failure,
  createOrigin,
  commit,
  start,
  push,
  propose,
  saveSession,
  savePanes,
} from './coordinator-fixture.ts';

async function edit(
  fixture: Fixture,
  operations: readonly unknown[],
  env: Env = {},
): Promise<Result> {
  return await run(fixture, ['edit', JSON.stringify(operations)], env);
}

type Files = Readonly<{ ownerStack: string; note: string }>;

async function readFiles({ main }: Fixture): Promise<Files> {
  const [ownerStack, note] = await Promise.all([
    readFile(join(main, 'owner-stack.md'), 'utf8'),
    readFile(join(main, '.coordinator/resume.md'), 'utf8'),
  ]);

  return { ownerStack, note };
}

const UNCHANGED: Files = { ownerStack: OWNER_STACK, note: NOTE };

type Report = Readonly<{
  report: number;
  events: ReadonlyArray<Readonly<Record<string, unknown>>>;
}>;

async function wait(
  fixture: Fixture,
  ...args: readonly string[]
): Promise<Report> {
  const { code, out, err } = await run(fixture, ['wait', ...args]);

  expect({ code, err }).toEqual({ code: 0, err: '' });

  return JSON.parse(out) as Report;
}

/** The report of a wait whose answers follow `before`, the last known one. */
async function change(
  before: unknown,
  ...answers: readonly unknown[]
): Promise<Report> {
  const fixture = await createFixture();
  await save(fixture, [before, ...answers]);
  await wait(fixture);

  return await wait(fixture, '1');
}

/** A baselines proposal, whose new head ends a wait. */
const PROPOSED: Node = { number: 1, branch: 'baselines/x' };

function event(
  pr: number,
  fields: Readonly<Record<string, unknown>>,
  head = 'a1',
): Readonly<Record<string, unknown>> {
  return { pr, title: `Title ${pr}`, head, ...fields };
}

describe('coordinator.sh edit', () => {
  it("should apply a batch in order to the main checkout's files, from a worktree, and print one line", async () => {
    const fixture = await createFixture();

    const { code, out, err } = await edit(fixture, [
      { op: 'remove', ask: 'gecko' },
      { op: 'add', ask: '919-arm', title: 'Arm it?', text: 'Yes or no.' },
      { op: 'replace', ask: '919-arm', text: 'Yes, no or later.' },
      { op: 'replace', task: '#908', section: 'Next', text: 'accepted' },
      { op: 'add', task: '#920', section: 'Out now', text: 'sent\nto B' },
      { op: 'remove', task: '#911' },
    ]);

    expect({ code, err }).toEqual({ code: 0, err: '' });
    expect(out.split('\n')).toHaveLength(2);
    const { ownerStack, note } = await readFiles(fixture);
    expect(ownerStack).toBe(
      `${OWNER_STACK.replace('## gecko — Another report\nNo blank line above.\n\n', '')}\n## 919-arm — Arm it?\n\nYes, no or later.\n`,
    );
    expect(note).toBe(
      `${NOTE.replace('- **#908:** sent\n', '').replace('- **#911:** armed\n', '- **#920:** sent\n  to B\n')}\n- **#908:** accepted\n`,
    );
    expect(JSON.parse(out)).toEqual({
      previous: [
        '## gecko — Another report\nNo blank line above.',
        null,
        '## 919-arm — Arm it?\n\nYes or no.',
        '- **#908:** sent',
        null,
        '- **#911:** armed',
      ],
      note: { bytes: Buffer.byteLength(note), limit: 10_240 },
    });
    expect(await readdir(fixture.slot)).not.toContain('owner-stack.md');
    expect(await readdir(fixture.slot)).not.toContain('.coordinator');
    expect(await readdir(join(fixture.main, '.coordinator'))).toEqual([
      'resume.md',
    ]);
  });

  it('should change neither file when operations fail, and name each by its place, id and cause', async () => {
    const fixture = await createFixture();

    const { code, out, err } = await edit(fixture, [
      { op: 'remove', ask: '#661' },
      { op: 'remove', ask: 'nobody' },
      { op: 'remove', task: '#911' },
      { op: 'add', task: '#908', section: 'Next', text: 'again' },
    ]);

    expect({ code, out }).toEqual({ code: 64, out: '' });
    expect(err).toContain(
      'operation 2 (ask "nobody"): the file has no such entry',
    );
    expect(err).toContain(
      'operation 4 (task "#908"): the file already has an entry with this id',
    );
    expect(err).not.toMatch(/operation [13]/u);
    expect(await readFiles(fixture)).toEqual(UNCHANGED);
  });

  const refusals: ReadonlyArray<
    readonly [what: string, operation: unknown, cause: string]
  > = [
    [
      'a replacement of an unknown id',
      { op: 'replace', task: '#1', text: 'x' },
      'no such entry',
    ],
    [
      'a removal of an unlabelled section',
      { op: 'remove', ask: 'Unlabelled' },
      'no such entry',
    ],
    [
      'a removal of an item outside a section',
      { op: 'remove', task: 'before' },
      'no such entry',
    ],
    [
      'an addition of a present id',
      { op: 'add', ask: 'gecko', title: 'Again', text: 'x' },
      'already has',
    ],
    [
      'an unknown section',
      { op: 'add', task: 'new', section: 'Later', text: 'x' },
      'no section "Later"',
    ],
    [
      'an unknown section of a replacement',
      { op: 'replace', task: '#908', section: 'Later', text: 'x' },
      'no section "Later"',
    ],
    [
      'an unknown field',
      { op: 'replace', ask: 'gecko', text: 'x', section: 'Next' },
      'has no field "section"',
    ],
    [
      'an operation on both files',
      { op: 'remove', ask: 'gecko', task: '#908' },
      'has no field "task"',
    ],
    [
      'a missing field',
      { op: 'add', ask: 'new', text: 'x' },
      '"title" is not a string',
    ],
    ['an unknown operation', { op: 'set', ask: 'new' }, '"op" is not'],
    [
      'an id of two words',
      { op: 'add', ask: 'two words', title: 'T', text: 'x' },
      'is not an id',
    ],
    [
      'a title of two lines',
      { op: 'add', ask: 'new', title: 'T\n## x — y', text: 'x' },
      'not one line',
    ],
    [
      "an ask's text that starts a section",
      { op: 'replace', ask: 'gecko', text: 'x\n## y — z' },
      'would start a section',
    ],
    [
      "a task's text that starts an entry",
      { op: 'replace', task: '#908', text: 'x\n- **y:** z' },
      'would start an entry or a section',
    ],
    [
      "a task's text that starts a section",
      { op: 'replace', task: '#908', text: 'x\n## Next' },
      'would start an entry or a section',
    ],
    [
      'a text whose code block runs on into the file',
      { op: 'replace', ask: 'gecko', text: '```\nx' },
      "code block that isn't closed",
    ],
  ];

  for (const [what, operation, cause] of refusals) {
    it(`should refuse ${what}`, async () => {
      const fixture = await createFixture();

      const { code, out, err } = await edit(fixture, [operation]);

      expect({ code, out }).toEqual({ code: 64, out: '' });
      expect(err).toContain(cause);
      expect(await readFiles(fixture)).toEqual(UNCHANGED);
    });
  }

  it('should refuse an id that the file has twice', async () => {
    const fixture = await createFixture();
    const note = `${NOTE}\n- **#908:** a second one\n`;
    await writeFile(join(fixture.main, '.coordinator/resume.md'), note);

    const { code, err } = await edit(fixture, [{ op: 'remove', task: '#908' }]);

    expect(code).toBe(64);
    expect(err).toContain('the file has 2 entries with this id');
    expect((await readFiles(fixture)).note).toBe(note);
  });

  it("should refuse to edit a file whose code block isn't closed", async () => {
    const fixture = await createFixture();
    const ownerStack = `${OWNER_STACK}\n\`\`\`\nruns on\n`;
    await writeFile(join(fixture.main, 'owner-stack.md'), ownerStack);

    const { code, err } = await edit(fixture, [
      { op: 'add', ask: 'new', title: 'New', text: 'x' },
    ]);

    expect(code).toBe(64);
    expect(err).toContain("the file has a code block that isn't closed");
    expect((await readFiles(fixture)).ownerStack).toBe(ownerStack);
  });

  it('should refuse operations that are not a JSON array', async () => {
    const fixture = await createFixture();

    const results = await Promise.all([
      run(fixture, ['edit', '{"op":"remove","ask":"gecko"}']),
      run(fixture, ['edit', '[{']),
    ]);

    expect(results.map(({ code }) => code)).toEqual([64, 64]);
    expect(await readFiles(fixture)).toEqual(UNCHANGED);
  });

  it('should keep every byte outside the edited entries', async () => {
    const fixture = await createFixture();
    const files = {
      ownerStack: OWNER_STACK.replace('Text of', 'Text  \r\n\n\n*  of'),
      note: NOTE.replace('- An', '-   An').trimEnd(),
    };
    await writeFile(join(fixture.main, 'owner-stack.md'), files.ownerStack);
    await writeFile(join(fixture.main, '.coordinator/resume.md'), files.note);

    await edit(fixture, [
      { op: 'replace', ask: '#661', title: 'New', text: 'New text.' },
      { op: 'replace', task: 'priority', text: 'the rest first' },
    ]);

    expect(await readFiles(fixture)).toEqual({
      ownerStack: files.ownerStack.replace(
        /## #661[^]*?```\n(?=\n## gecko)/u,
        '## #661 — New\n\nNew text.\n',
      ),
      note: files.note.replace(
        'the site first\n  and then the rest\n\n  after a blank line',
        'the rest first',
      ),
    });
  });

  it('should return the text of an entry that was changed by hand', async () => {
    const fixture = await createFixture();
    await writeFile(
      join(fixture.main, 'owner-stack.md'),
      OWNER_STACK.replace('No blank line above.', 'The owner says (b).'),
    );

    const { out } = await edit(fixture, [
      { op: 'replace', ask: 'gecko', text: 'New.' },
    ]);

    expect(
      (JSON.parse(out) as Readonly<{ previous: unknown }>).previous,
    ).toEqual(['## gecko — Another report\nThe owner says (b).']);
  });

  it('should amend a passage and change no other byte, in entries that were changed by hand', async () => {
    const fixture = await createFixture();
    const files = {
      ownerStack: OWNER_STACK.replace('file it.', 'file  it (b).\r'),
      note: NOTE.replace('and then the rest', 'and then  the *rest*  '),
    };
    await writeFile(join(fixture.main, 'owner-stack.md'), files.ownerStack);
    await writeFile(join(fixture.main, '.coordinator/resume.md'), files.note);

    const { code, out } = await edit(fixture, [
      { op: 'amend', ask: '#661', old: 'it (b)', new: 'both ($&)' },
      { op: 'amend', task: 'priority', old: 'the *rest*', new: '' },
    ]);

    expect(code).toBe(0);
    expect(JSON.parse(out)).toMatchObject({ previous: [null, null] });
    expect(await readFiles(fixture)).toEqual({
      ownerStack: files.ownerStack.replace('it (b)', () => 'both ($&)'),
      note: files.note.replace('the *rest*', ''),
    });
  });

  it('should amend the text that an earlier operation of the batch wrote', async () => {
    const fixture = await createFixture();

    const { code } = await edit(fixture, [
      { op: 'replace', task: '#908', text: 'accepted at A' },
      { op: 'amend', task: '#908', old: 'at A', new: 'at B' },
    ]);

    expect(code).toBe(0);
    expect((await readFiles(fixture)).note).toBe(
      NOTE.replace('**#908:** sent', '**#908:** accepted at B'),
    );
  });

  const amendments: ReadonlyArray<
    readonly [
      what: string,
      amendment: Readonly<Record<string, string>>,
      cause: string,
    ]
  > = [
    [
      "a passage that isn't there",
      { task: '#908', old: 'armed', new: 'x' },
      "doesn't have the passage",
    ],
    [
      'a passage of the title alone',
      { ask: 'gecko', old: 'Another', new: 'x' },
      "doesn't have the passage",
    ],
    [
      'a passage that is there twice',
      { task: 'priority', old: 'the ', new: 'x' },
      'more than once',
    ],
    [
      'a passage that overlaps itself',
      { task: 'aaa', old: 'aa', new: 'x' },
      'more than once',
    ],
    ['an empty passage', { task: '#908', old: '', new: 'x' }, '"old" is empty'],
    [
      'a line break in the passage',
      { task: 'priority', old: 'first\n  and', new: 'x' },
      'has a line break',
    ],
    [
      'a line break in the replacement',
      { task: '#908', old: 'sent', new: 'x\ny' },
      'has a line break',
    ],
    [
      'a replacement that makes a line an entry',
      { task: 'priority', old: '  and then', new: '- **x:** and' },
      'would start or end',
    ],
    [
      'a replacement that makes a line a section',
      { ask: 'gecko', old: 'No blank', new: '## No blank' },
      'would start or end',
    ],
    [
      'a replacement that ends the entry before a line of it',
      { task: 'priority', old: '  and then', new: 'and then' },
      'would start or end',
    ],
    [
      "a replacement that takes the entry's mark",
      { task: '#908', old: ' sent', new: 'x' },
      'would start or end',
    ],
    [
      'a replacement that opens a code block',
      { ask: 'gecko', old: 'No blank', new: '```' },
      'would start or end',
    ],
    [
      "a replacement that opens a code block at the file's end",
      { task: 'aaa', old: 'last', new: '```' },
      'would start or end',
    ],
    [
      'an amendment without its replacement',
      { task: '#908', old: 'sent' },
      '"new" is not a string',
    ],
  ];

  for (const [what, amendment, cause] of amendments) {
    it(`should refuse ${what}, and change neither file`, async () => {
      const fixture = await createFixture();
      const note = `${NOTE}\n- **aaa:** aaa\n  last\n`;
      await writeFile(join(fixture.main, '.coordinator/resume.md'), note);

      const { code, out, err } = await edit(fixture, [
        { op: 'remove', ask: '#661' },
        { op: 'amend', ...amendment },
      ]);

      expect({ code, out }).toEqual({ code: 64, out: '' });
      expect(err).toContain(cause);
      expect(await readFiles(fixture)).toEqual({ ...UNCHANGED, note });
    });
  }

  describe("the note's limit", () => {
    const LIMIT = 10_240;

    /** Writes a note of `bytes` bytes with the entries `long` and `short`. */
    async function fill({ main }: Fixture, bytes: number): Promise<void> {
      const start = '## Out now\n- **short:** é\n- **long:** ';
      await writeFile(
        join(main, '.coordinator/resume.md'),
        `${start}${'x'.repeat(bytes - Buffer.byteLength(start) - 1)}\n`,
      );
    }

    const add = { op: 'add', task: 'new', section: 'Out now', text: 'x' };

    it('should refuse an addition to a full note, with the size and the longest entries', async () => {
      const fixture = await createFixture();
      await fill(fixture, LIMIT);
      const before = await readFiles(fixture);

      const { code, err } = await edit(fixture, [add]);

      expect(code).toBe(64);
      expect(err).toContain(
        `the note would have ${LIMIT + 13} bytes, more than its limit of ${LIMIT}`,
      );
      expect(err).toMatch(/longest entries, in bytes: long \(\d+\), short \(/u);
      expect(await readFiles(fixture)).toEqual(before);
    });

    it('should refuse an amendment that takes the note over its limit', async () => {
      const fixture = await createFixture();
      await fill(fixture, LIMIT);
      const before = await readFiles(fixture);

      const { code, err } = await edit(fixture, [
        { op: 'amend', task: 'short', old: 'é', new: 'éé' },
      ]);

      expect(code).toBe(64);
      expect(err).toContain(`the note would have ${LIMIT + 2} bytes`);
      expect(await readFiles(fixture)).toEqual(before);
    });

    it('should let the addition through with a later removal that makes room', async () => {
      const fixture = await createFixture();
      await fill(fixture, LIMIT);

      const { code } = await edit(fixture, [
        add,
        { op: 'remove', task: 'short' },
      ]);

      expect(code).toBe(0);
    });

    it('should let a batch make an oversized note smaller', async () => {
      const fixture = await createFixture();
      await fill(fixture, LIMIT + 500);

      const { code, out } = await edit(fixture, [
        { op: 'remove', task: 'short' },
      ]);

      expect(code).toBe(0);
      expect(JSON.parse(out)).toMatchObject({
        note: { bytes: LIMIT + 500 - Buffer.byteLength('- **short:** é\n') },
      });
    });

    it('should let a batch that only adds an ask through while the note is oversized', async () => {
      const fixture = await createFixture();
      await fill(fixture, LIMIT + 500);
      const before = await readFiles(fixture);

      const { code } = await edit(fixture, [
        { op: 'add', ask: 'new', title: 'New', text: 'x' },
      ]);

      expect(code).toBe(0);
      expect(await readFiles(fixture)).toEqual({
        ownerStack: `${before.ownerStack}\n## new — New\n\nx\n`,
        note: before.note,
      });
    });

    it('should refuse an addition to an oversized note', async () => {
      const fixture = await createFixture();
      await fill(fixture, LIMIT + 500);
      const before = await readFiles(fixture);

      const { code, err } = await edit(fixture, [add]);

      expect(code).toBe(64);
      expect(err).toContain(`it has ${LIMIT + 500} now`);
      expect(await readFiles(fixture)).toEqual(before);
    });
  });

  it('should lose no edit of 20 calls at the same time', async () => {
    const fixture = await createFixture();
    const ids = Array.from({ length: 20 }, (_, index) => `n${index}`);

    const results = await Promise.all(
      ids.map(
        async (task) =>
          await edit(
            fixture,
            [{ op: 'add', task, section: 'Out now', text: 'x' }],
            { COORDINATOR_TEST_HOLD_MS: '50' },
          ),
      ),
    );

    expect(results.map(({ code }) => code)).toEqual(ids.map(() => 0));
    const { note } = await readFiles(fixture);
    expect(ids.filter((id) => note.includes(`- **${id}:** x\n`))).toEqual(ids);
  }, 30_000);
});

describe('coordinator.sh wait', () => {
  it('should report every open pull request once, first', async () => {
    const fixture = await createFixture();
    await save(fixture, [
      answer(
        [{ number: 1, checks: failed(), mergeable: 'CONFLICTING' }],
        [{ number: 2, closedAt: at('11:59:00'), merged: 'm2' }],
      ),
    ]);

    const report = await wait(fixture);

    expect(report).toEqual({
      report: 1,
      events: [event(1, { event: 'opened', branch: 'branch-1', base: 'main' })],
    });
  });

  it('should report every change of one reading in one report', async () => {
    const report = await change(
      answer([
        { number: 1 },
        { number: 2 },
        { number: 3 },
        { number: 4, queue: { position: 1, state: 'QUEUED' } },
        { number: 5 },
        { number: 6 },
        { number: 7 },
      ]),
      answer(
        [
          { number: 1, head: 'a2' },
          { number: 2, checks: failed() },
          { number: 3, mergeable: 'CONFLICTING' },
          {
            number: 4,
            removals: [{ id: 'r1', reason: 'failed_checks', commit: 'q4' }],
          },
          { number: 7, checks: PASSED },
          { number: 8 },
        ],
        [
          { number: 6, closedAt: at('12:02:00') },
          { number: 5, closedAt: at('12:01:00'), merged: 'm5' },
        ],
      ),
      repository({ c0: toCommit('q4', failed(10, 9)) }),
    );

    expect(report).toEqual({
      report: 2,
      events: [
        event(1, { event: 'head', before: 'a1' }, 'a2'),
        event(2, { event: 'verify', verify: failure() }),
        event(3, { event: 'conflict' }),
        event(4, {
          event: 'dequeued',
          reason: 'failed_checks',
          at: at('12:00:00'),
          queued: false,
          verify: failure(9),
        }),
        event(7, {
          event: 'verify',
          verify: {
            result: 'passed',
            mode: 'full',
            run: `${URL}1`,
            failedJobs: [],
          },
        }),
        event(8, { event: 'opened', branch: 'branch-8', base: 'main' }),
        event(6, { event: 'closed' }),
        event(5, { event: 'merged', commit: 'm5' }),
      ],
    });
  });

  it('should report what a new pull request already has', async () => {
    const report = await change(
      answer([{ number: 2 }]),
      answer([
        { number: 1, mergeable: 'CONFLICTING', checks: failed() },
        { number: 2 },
      ]),
    );

    expect(report.events.map((found) => found['event'])).toEqual([
      'opened',
      'verify',
      'conflict',
    ]);
  });

  it('should report only the later removal of a new pull request', async () => {
    const report = await change(
      answer([{ number: 2 }]),
      answer([
        {
          number: 1,
          updatedAt: at('12:30:00'),
          removals: [
            { id: 'r0', reason: 'manual', at: at('09:00:00') },
            { id: 'r1', reason: 'merge_conflict', at: at('12:30:00') },
          ],
        },
        { number: 2 },
      ]),
    );

    expect(
      report.events.map((found) => [found['event'], found['reason']]),
    ).toEqual([
      ['opened', undefined],
      ['dequeued', 'merge_conflict'],
    ]);
  });

  it('should not take UNKNOWN as an answer about a conflict', async () => {
    const report = await change(
      answer([{ number: 1 }]),
      answer([{ number: 1, mergeable: 'UNKNOWN' }]),
      answer([{ number: 1, mergeable: 'MERGEABLE' }]),
      answer([{ number: 1, mergeable: 'UNKNOWN' }]),
      answer([{ number: 1, mergeable: 'CONFLICTING' }]),
    );

    expect(report.events).toEqual([event(1, { event: 'conflict' })]);
  });

  it('should report a conflict once when UNKNOWN comes between', async () => {
    const report = await change(
      answer([{ number: 1, mergeable: 'CONFLICTING' }]),
      answer([{ number: 1, mergeable: 'UNKNOWN' }]),
      answer([{ number: 1, mergeable: 'CONFLICTING' }]),
      answer([
        { number: 1, mergeable: 'CONFLICTING' },
        { number: 2, branch: 'baselines/x' },
      ]),
    );

    expect(report.events).toEqual([
      event(2, { event: 'opened', branch: 'baselines/x', base: 'main' }),
    ]);
  });

  it('should report a removal from the queue when the pull request is in it again', async () => {
    const queue = { position: 1, state: 'QUEUED' };

    const report = await change(
      answer([
        { number: 1, queue, removals: [{ id: 'r0', reason: 'manual' }] },
      ]),
      answer([
        {
          number: 1,
          queue,
          removals: [
            { id: 'r0', reason: 'manual' },
            { id: 'r1', reason: 'merge_conflict' },
          ],
        },
      ]),
    );

    expect(report.events).toEqual([
      event(1, {
        event: 'dequeued',
        reason: 'merge_conflict',
        at: at('12:00:00'),
        queued: true,
        verify: null,
      }),
    ]);
  });

  it('should report a landing as merged alone', async () => {
    const report = await change(
      answer([{ number: 1, queue: { position: 1, state: 'MERGEABLE' } }]),
      // The queue's removal can be in an answer before the merge is.
      answer([
        { number: 1, removals: [{ id: 'r1', reason: 'merged', commit: 'm1' }] },
      ]),
      answer(
        [],
        [
          {
            number: 1,
            closedAt: at('12:01:00'),
            merged: 'm1',
            removals: [{ id: 'r1', reason: 'merged', commit: 'm1' }],
          },
        ],
      ),
    );

    expect(report.events).toEqual([
      event(1, { event: 'merged', commit: 'm1' }),
    ]);
  });

  it('should report a run of verify whose first job was cancelled', async () => {
    const fixture = await createFixture();
    await save(fixture, [
      answer([{ number: 1 }]),
      answer([
        {
          number: 1,
          checks: [
            { name: 'scope', conclusion: 'CANCELLED', id: 1 },
            { name: 'verify', conclusion: 'FAILURE', id: 2 },
            { name: 'records', conclusion: 'SKIPPED', id: 3 },
            { name: 'static', conclusion: 'SKIPPED', id: 4 },
          ],
        },
      ]),
    ]);
    await wait(fixture);

    expect(await wait(fixture, '1')).toEqual({
      report: 2,
      events: [
        event(1, {
          event: 'verify',
          verify: {
            result: 'failed',
            mode: null,
            run: `${URL}1`,
            failedJobs: ['scope'],
          },
        }),
      ],
    });
  });

  it('should report a second failure of verify on the same head', async () => {
    const fixture = await createFixture();
    const rerun: readonly Check[] = [
      ...failed(),
      { name: 'webkit', conclusion: null, id: 5 },
    ];
    await save(fixture, [
      answer([{ number: 1 }]),
      answer([{ number: 1, checks: failed() }]),
      // The re-run's own verdict doesn't exist while its jobs run.
      answer([{ number: 1, checks: rerun }]),
      answer([
        {
          number: 1,
          checks: [
            ...failed(),
            { name: 'webkit', conclusion: 'FAILURE', id: 5 },
            { name: 'verify', conclusion: 'FAILURE', id: 6 },
          ],
        },
      ]),
    ]);
    await wait(fixture);

    const first = await wait(fixture, '1');
    const second = await wait(fixture, '2');

    expect(first.events).toEqual([
      event(1, { event: 'verify', verify: failure() }),
    ]);
    expect(second).toEqual({ report: 3, events: first.events });
    expect(await countCalls(fixture)).toBe(4);
  });

  it('should print a report again until its number confirms it', async () => {
    const fixture = await createFixture();
    await save(fixture, [
      answer([{ number: 1 }]),
      answer([{ ...PROPOSED, head: 'a2' }]),
    ]);

    const first = await wait(fixture);
    const again = await wait(fixture);
    const callsBefore = await countCalls(fixture);
    const next = await wait(fixture, '1');
    const earlier = await wait(fixture, '1');

    expect(again).toEqual(first);
    expect(callsBefore).toBe(1);
    expect(next.report).toBe(2);
    expect(earlier).toEqual(next);
    expect(await countCalls(fixture)).toBe(2);
  });

  it("should refuse a number that is no report's", async () => {
    const fixture = await createFixture();
    await save(fixture, [answer([{ number: 1 }])]);

    const early = await run(fixture, ['wait', '1']);
    await wait(fixture);
    const results = await Promise.all(
      ['0', '2', '-1', 'one'].map(
        async (number) => await run(fixture, ['wait', number]),
      ),
    );

    expect(early.code).toBe(64);
    expect(results.map(({ code }) => code)).toEqual([64, 64, 64, 64]);
    expect(results[1]!.err).toContain('the last one is 1');
    expect(await wait(fixture)).toMatchObject({ report: 1 });
  });

  it('should end two waits at the same time with one report', async () => {
    const fixture = await createFixture();
    await save(fixture, [
      answer([{ number: 1 }]),
      answer([{ number: 1 }]),
      answer([{ ...PROPOSED, head: 'a2' }]),
    ]);
    await wait(fixture);
    const release = await hold(fixture, 2);
    const older = wait(fixture, '1');
    await called(fixture, 2);

    const newer = await wait(fixture);
    await release();

    expect(newer).toEqual({
      report: 2,
      events: [event(1, { event: 'head', before: 'a1' }, 'a2')],
    });
    expect(await older).toEqual(newer);
  });

  it('should drop an answer from before the state changed', async () => {
    const fixture = await createFixture();
    await save(fixture, [
      answer([{ number: 1 }]),
      answer([{ ...PROPOSED, head: 'a2' }]),
      answer([{ ...PROPOSED, head: 'a3' }]),
      answer([{ ...PROPOSED, head: 'a3' }]),
      answer([{ ...PROPOSED, head: 'a4' }]),
    ]);
    await wait(fixture);
    const releaseOlder = await hold(fixture, 2);
    const releaseNewer = await hold(fixture, 4);
    const older = wait(fixture, '1');
    await called(fixture, 2);
    await wait(fixture);
    // It confirms the report of the head `a3`, and then its own answer is held.
    const newer = wait(fixture, '2');
    await called(fixture, 4);

    await releaseOlder();
    const report = await older;
    await releaseNewer();

    expect(report).toEqual({
      report: 3,
      events: [event(1, { event: 'head', before: 'a3' }, 'a4')],
    });
    expect(await newer).toEqual(report);
  });

  it('should report one that opened and merged since the last answer, behind a page of closed ones', async () => {
    const fixture = await createFixture();
    const old: Node = { number: 1, closedAt: at('11:59:00'), merged: 'm1' };
    await save(fixture, [
      answer([{ number: 2 }], [old]),
      answer(
        [{ number: 2 }],
        [
          { number: 5, closedAt: at('15:00:00') },
          { number: 4, closedAt: at('14:00:00') },
        ],
        'cursor-1',
      ),
      repository({
        closed: page(
          [{ number: 3, closedAt: at('13:00:00'), merged: 'm3' }, old],
          'cursor-2',
        ),
      }),
      repository({
        closed: page(
          [{ number: 0, closedAt: at('01:00:00'), merged: 'm0' }],
          'cursor-3',
        ),
      }),
    ]);
    await wait(fixture);

    const { events } = await wait(fixture, '1');

    expect(events.map(({ pr, event: name }) => [pr, name])).toEqual([
      [5, 'opened'],
      [5, 'closed'],
      [4, 'opened'],
      [4, 'closed'],
      [3, 'opened'],
      [3, 'merged'],
    ]);
    expect(
      await readFile(join(fixture.gh, 'answers/call-3/arguments'), 'utf8'),
    ).toContain('after=cursor-1');
  });

  it('should not report a closed pull request again after a comment on it', async () => {
    const old: Node = { number: 1, closedAt: at('09:00:00'), merged: 'm1' };

    const report = await change(
      answer([{ number: 2 }], [old]),
      answer(
        [{ number: 2, updatedAt: at('12:30:00') }],
        [{ ...old, updatedAt: at('12:30:00') }],
      ),
      answer([{ number: 2, branch: 'baselines/x', head: 'a2' }], []),
    );

    expect(report.events).toEqual([
      event(2, { event: 'head', before: 'a1' }, 'a2'),
    ]);
  });

  it('should change nothing after a failed reading and an answer with errors', async () => {
    const report = await change(
      answer([{ number: 1 }]),
      undefined,
      {
        data: {
          repository: {
            open: page([{ ...PROPOSED, head: 'a9' }]),
            closed: page([]),
          },
        },
        errors: [{ message: 'Something went wrong' }],
      },
      { data: null, errors: [{ message: 'Something went wrong' }] },
      // No list has it, so it isn't known to be closed.
      answer([]),
      answer([{ ...PROPOSED, head: 'a2' }]),
    );

    expect(report.events).toEqual([
      event(1, { event: 'head', before: 'a1' }, 'a2'),
    ]);
  });

  it("should fail with gh's message after 10 failed readings in a row, and keep the state", async () => {
    const fixture = await createFixture();
    await save(fixture, [answer([{ number: 1 }])]);
    await wait(fixture);
    await save(fixture, [answer([{ number: 1 }])], 10);
    await writeFile(join(fixture.gh, 'answers/fail'), 'gh: HTTP 502\n');

    // Nine failures, an answer, and then ten.
    const { code, out, err } = await run(fixture, ['wait', '1']);

    expect({ code, out }).toEqual({ code: 1, out: '' });
    expect(err).toContain('gh: HTTP 502');
    expect(await countCalls(fixture)).toBe(21);
    await save(fixture, [answer([{ ...PROPOSED, head: 'a2' }])], 21);
    expect((await wait(fixture)).events).toEqual([
      event(1, { event: 'head', before: 'a1' }, 'a2'),
    ]);
  });

  it('should keep an opened pull request and a new head for the report of the next event', async () => {
    const fixture = await createFixture();
    await save(fixture, [
      answer([{ number: 1 }]),
      answer([{ number: 1 }, { number: 2 }]),
      answer([{ number: 1, head: 'a2' }, { number: 2 }]),
      answer([
        { number: 1, head: 'a3' },
        { number: 2, head: 'a4' },
      ]),
      answer([
        { number: 1, head: 'a3', checks: failed() },
        { number: 2, head: 'a4' },
      ]),
    ]);
    await wait(fixture);

    const report = await wait(fixture, '1');

    expect(report).toEqual({
      report: 2,
      events: [
        event(1, { event: 'head', before: 'a1' }, 'a3'),
        event(1, { event: 'verify', verify: failure() }, 'a3'),
        event(2, { event: 'opened', branch: 'branch-2', base: 'main' }, 'a4'),
      ],
    });
    expect(await countCalls(fixture)).toBe(5);
  });

  it('should not report a kept change again after the report that had it', async () => {
    const fixture = await createFixture();
    await save(fixture, [
      answer([{ number: 1 }]),
      answer([{ number: 1, head: 'a2' }, { number: 2 }]),
      answer([{ number: 1, head: 'a2', checks: failed() }, { number: 2 }]),
      answer([
        { number: 1, head: 'a2', checks: failed() },
        { number: 2, checks: failed() },
      ]),
    ]);
    await wait(fixture);
    await wait(fixture, '1');

    const { events } = await wait(fixture, '2');

    expect(events).toEqual([event(2, { event: 'verify', verify: failure() })]);
  });

  it('should keep the change of a pull request that the answer of the next event lacks', async () => {
    const fixture = await createFixture();
    await save(fixture, [
      answer([{ number: 1 }, { number: 2 }]),
      answer([{ number: 1, head: 'a2' }, { number: 2 }]),
      answer([{ number: 2, checks: failed() }]),
      answer([
        { number: 1, head: 'a2', checks: failed() },
        { number: 2, checks: failed() },
      ]),
    ]);
    await wait(fixture);
    await wait(fixture, '1');

    const { events } = await wait(fixture, '2');

    expect(events).toEqual([
      event(1, { event: 'head', before: 'a1' }, 'a2'),
      event(1, { event: 'verify', verify: failure() }, 'a2'),
    ]);
  });

  const inspected: ReadonlyArray<readonly [what: string, node: Node]> = [
    ['a baselines proposal that opens', { number: 2, branch: 'baselines/x' }],
    ["a fork's pull request that opens", { number: 2, fork: true }],
    ['a new head of a baselines proposal', { ...PROPOSED, head: 'a2' }],
    ["a new head of a fork's", { number: 1, fork: true, head: 'a2' }],
  ];

  for (const [what, node] of inspected) {
    it(`should end at ${what}`, async () => {
      const report = await change(
        answer([{ number: 1 }]),
        answer(node.number === 1 ? [node] : [{ number: 1 }, node]),
      );

      expect(report.events).toEqual([
        node.number === 1
          ? event(1, { event: 'head', before: 'a1' }, 'a2')
          : event(2, {
              event: 'opened',
              branch: node.branch ?? 'branch-2',
              base: 'main',
            }),
      ]);
    });
  }

  it('should report what a killed wait has seen, and a conflict that came back', async () => {
    const fixture = await createFixture();
    const release = await hold(fixture, 4);
    await save(fixture, [
      answer([{ number: 1 }]),
      answer([{ number: 1, mergeable: 'CONFLICTING' }]),
      answer([{ number: 1, head: 'a2' }]),
      answer([{ number: 1, head: 'a2' }]),
      answer([{ number: 1, head: 'a2', mergeable: 'CONFLICTING' }]),
    ]);
    await wait(fixture);
    await wait(fixture, '1');
    const killed = await run(fixture, ['wait', '2'], {}, 1500);
    expect(await countCalls(fixture)).toBe(4);
    await release();

    const report = await wait(fixture, '2');

    expect(killed.out).toBe('');
    expect(report.events).toEqual([
      event(1, { event: 'head', before: 'a1' }, 'a2'),
      event(1, { event: 'conflict' }, 'a2'),
    ]);
  });

  it('should read a state file that has no reported heads, and report nothing in it again', async () => {
    const fixture = await createFixture();
    await writeFile(
      join(fixture.main, '.coordinator/pull-requests.json'),
      JSON.stringify({
        revision: 7,
        report: {
          report: 3,
          events: [event(1, { event: 'head', before: 'a0' })],
        },
        confirmed: false,
        since: Date.parse(at('11:50:00')),
        closed: {},
        open: { 1: { head: 'a1', check: 4, conflict: true, removals: [] } },
      }),
    );
    await save(fixture, [
      answer([{ number: 1, checks: PASSED, mergeable: 'CONFLICTING' }]),
      answer([{ number: 1, head: 'a2', checks: failed(5, 2) }]),
    ]);

    const again = await wait(fixture);
    const next = await wait(fixture, '3');

    expect(again.report).toBe(3);
    expect(next).toEqual({
      report: 4,
      events: [
        event(1, { event: 'head', before: 'a1' }, 'a2'),
        event(1, { event: 'verify', verify: failure(2) }, 'a2'),
      ],
    });
  });
});

describe('coordinator.sh status', () => {
  const REDUCED: readonly Check[] = [
    { name: 'records', conclusion: 'SUCCESS', id: 1 },
    { name: 'static', conclusion: 'SKIPPED', id: 2 },
    { name: 'verify', conclusion: 'SUCCESS', id: 3 },
  ];

  it('should read the pull requests with one call of gh', async () => {
    const fixture = await createFixture();
    await save(fixture, [
      repository({
        open: page([
          {
            number: 1,
            mergeable: 'UNKNOWN',
            queue: { position: 2, state: 'QUEUED' },
            checks: REDUCED,
            labels: ['hold'],
          },
          { number: 2, autoMerge: true, checks: PASSED.slice(0, 3) },
          { number: 3, draft: true, mergeable: 'CONFLICTING' },
        ]),
      }),
    ]);

    const { code, out, err } = await run(fixture, ['status']);
    const { pullRequests, unconfirmed } = JSON.parse(out) as Readonly<
      Record<string, unknown>
    >;

    expect({ code, err }).toEqual({ code: 0, err: '' });
    expect(out.split('\n')).toHaveLength(2);
    expect(await countCalls(fixture)).toBe(1);
    expect(unconfirmed).toBeNull();
    expect(pullRequests).toEqual([
      {
        number: 1,
        title: 'Title 1',
        branch: 'branch-1',
        base: 'main',
        head: 'a1',
        draft: false,
        labels: ['hold'],
        verify: {
          result: 'passed',
          mode: 'reduced',
          run: `${URL}1`,
          failedJobs: [],
        },
        conflict: null,
        armed: true,
        queue: { position: 2, state: 'QUEUED' },
      },
      expect.objectContaining({
        number: 2,
        verify: {
          result: 'pending',
          mode: 'full',
          run: `${URL}1`,
          failedJobs: [],
        },
        conflict: false,
        armed: true,
        queue: null,
      }),
      expect.objectContaining({
        number: 3,
        draft: true,
        verify: { result: 'none', mode: null, run: null, failedJobs: [] },
        conflict: true,
        armed: false,
      }),
    ]);
  });

  it.each<
    readonly [string, string | null, Readonly<Record<string, string | null>>]
  >([
    [
      'a full run',
      'full',
      { records: 'SKIPPED', static: 'SUCCESS', chromium: null, firefox: null },
    ],
    [
      'a run without Firefox and WebKit',
      'chromium',
      {
        records: 'SKIPPED',
        static: 'SUCCESS',
        chromium: null,
        firefox: 'SKIPPED',
        webkit: 'SKIPPED',
      },
    ],
    [
      'a run of records alone',
      'reduced',
      { records: null, static: 'SKIPPED', chromium: 'SKIPPED' },
    ],
    [
      'a run whose browser jobs have no check yet',
      null,
      { records: 'SKIPPED', static: 'SUCCESS', 'system-deps (webkit)': null },
    ],
    [
      'a run cancelled before its browser jobs started',
      null,
      {
        records: 'SKIPPED',
        static: 'SUCCESS',
        chromium: 'CANCELLED',
        firefox: 'CANCELLED',
        webkit: 'CANCELLED',
      },
    ],
    ['a run that is choosing its mode', null, { scope: null }],
  ])('should give the mode of %s', async (_, mode, jobs) => {
    const fixture = await createFixture();
    await save(fixture, [
      repository({
        open: page([
          {
            number: 1,
            checks: Object.entries(jobs).map(([name, conclusion], id) => ({
              name,
              conclusion,
              id: id + 1,
            })),
          },
        ]),
      }),
    ]);

    const { out } = await run(fixture, ['status']);

    expect(JSON.parse(out)).toMatchObject({
      pullRequests: [{ verify: { result: 'pending', mode } }],
    });
  });

  it("should read the newest run of verify, and no other workflow's jobs", async () => {
    const fixture = await createFixture();
    await save(fixture, [
      repository({
        open: page([
          {
            number: 1,
            checks: [
              ...failed(20, 7),
              ...PASSED,
              {
                name: 'verify',
                conclusion: 'SUCCESS',
                id: 30,
                run: 8,
                workflow: 'other',
              },
              // Neither job is one that the verdict reads.
              { name: 'measurements', conclusion: 'FAILURE', id: 31, run: 7 },
              { name: 'deploy', conclusion: null, id: 32, run: 7 },
            ],
          },
        ]),
      }),
    ]);

    const { out } = await run(fixture, ['status']);

    expect(JSON.parse(out)).toMatchObject({
      pullRequests: [{ verify: failure(7) }],
    });
  });

  it.each<readonly [string, string, readonly Check[]]>([
    [
      'verify itself runs',
      'IN_PROGRESS',
      [...PASSED.slice(0, 3), { name: 'verify', conclusion: null, id: 4 }],
    ],
    [
      'a failed run is run again',
      'IN_PROGRESS',
      [...failed(), { name: 'webkit', conclusion: null, id: 5 }],
    ],
    [
      'a failed run is run again and its next job has no check yet',
      'IN_PROGRESS',
      [...failed(), { name: 'webkit', conclusion: 'SUCCESS', id: 5 }],
    ],
    [
      'a run that passed is run again and waits for a runner',
      'QUEUED',
      [...PASSED, { name: 'webkit', conclusion: null, id: 5 }],
    ],
  ])('should give pending while %s', async (_, runStatus, checks) => {
    const fixture = await createFixture();
    await save(fixture, [
      repository({
        open: page([
          {
            number: 1,
            checks: checks.map((check) => ({ ...check, runStatus })),
          },
        ]),
      }),
    ]);

    const { out } = await run(fixture, ['status']);

    expect(JSON.parse(out)).toMatchObject({
      pullRequests: [{ verify: { result: 'pending', failedJobs: [] } }],
    });
  });

  it.each<readonly [string, readonly Check[], readonly string[]]>([
    [
      'were skipped',
      [
        { name: 'scope', conclusion: 'CANCELLED', id: 1 },
        { name: 'verify', conclusion: 'FAILURE', id: 2 },
        { name: 'static', conclusion: 'SKIPPED', id: 3 },
        { name: 'webkit', conclusion: 'SKIPPED', id: 4 },
      ],
      ['scope'],
    ],
    [
      'were cancelled',
      [
        { name: 'scope', conclusion: 'CANCELLED', id: 1 },
        { name: 'verify', conclusion: 'FAILURE', id: 2 },
        { name: 'static', conclusion: 'CANCELLED', id: 3 },
        { name: 'webkit', conclusion: 'CANCELLED', id: 4 },
      ],
      ['scope', 'static', 'webkit'],
    ],
    [
      'passed in an earlier attempt',
      [
        { name: 'webkit', conclusion: 'CANCELLED', id: 1 },
        { name: 'verify', conclusion: 'FAILURE', id: 2 },
        { name: 'static', conclusion: 'SUCCESS', id: 3 },
      ],
      ['webkit'],
    ],
  ])(
    'should give the result of a run that has ended and whose jobs after verify %s',
    async (_, checks, failedJobs) => {
      const fixture = await createFixture();
      await save(fixture, [
        repository({ open: page([{ number: 1, checks }]) }),
      ]);

      const { out } = await run(fixture, ['status']);

      expect(JSON.parse(out)).toMatchObject({
        pullRequests: [{ verify: { result: 'failed', failedJobs } }],
      });
    },
  );

  it("should read each slot's branch, changed files and unpushed commits", async () => {
    const fixture = await createFixture();
    const { main, slot } = fixture;
    const origin = join(main, '../origin.git');
    await git(main, 'init', '-q', '--bare', origin);
    await git(main, 'remote', 'add', 'origin', origin);
    await git(main, 'push', '-q', 'origin', 'slot');
    await git(main, 'worktree', 'add', '-q', '--detach', join(main, '../y'));
    await git(main, 'worktree', 'add', '-q', '-b', 'gone', join(main, '../z'));
    await git(main, 'worktree', 'lock', join(main, '../z'));
    await rm(join(main, '../z'), { recursive: true });
    await git(slot, 'commit', '-q', '--allow-empty', '-m', 'one');
    await git(slot, 'commit', '-q', '--allow-empty', '-m', 'two');
    await mkdir(join(slot, 'new'));
    await writeFile(join(slot, 'new/a'), '');
    await writeFile(join(slot, 'new/b'), '');
    await writeFile(join(slot, '.gitignore'), '');
    await save(fixture, [repository({ open: page([]) })]);

    const { out } = await run(fixture, ['status']);

    const head = expect.stringMatching(/^[0-9a-f]{40}$/u) as string;
    expect((JSON.parse(out) as Readonly<{ slots: unknown }>).slots).toEqual([
      { slot: 'main', branch: 'main', head, changed: 0, unpushed: null },
      { slot: 'x', branch: 'slot', head, changed: 3, unpushed: 2 },
      { slot: 'y', branch: null, head, changed: 0, unpushed: null },
    ]);
  });

  it('should name the report that no wait has confirmed', async () => {
    const fixture = await createFixture();
    await save(fixture, [
      answer([{ number: 1 }]),
      repository({ open: page([]) }),
    ]);
    await wait(fixture);

    const { out } = await run(fixture, ['status']);

    expect(JSON.parse(out)).toMatchObject({ unconfirmed: 1 });
  });

  it('should read only the parts that it is asked for', async () => {
    const fixture = await createFixture();

    const { code, out } = await run(fixture, ['status', 'sessions', 'memory']);

    expect(code).toBe(0);
    expect(JSON.parse(out)).toEqual({ sessions: null, memory: null });
    expect(await countCalls(fixture)).toBe(0);
  });

  it('should read every part without an argument', async () => {
    const fixture = await createFixture();
    await save(fixture, [repository({ open: page([]) })]);
    await savePanes(fixture, [11]);
    await saveSession(fixture, 11, { name: 'Mx A', id: 's1', tokens: 5 });
    const cgroup = join(fixture.main, '../cgroup');
    await writeFile(join(cgroup, 'memory.max'), '17179869184\n');
    await writeFile(
      join(cgroup, 'memory.stat'),
      'anon 10485760\nanon_thp 1048576\n',
    );

    const { out } = await run(fixture, ['status']);

    expect(JSON.parse(out)).toEqual({
      pullRequests: [],
      slots: expect.any(Array) as unknown,
      unconfirmed: null,
      sessions: [{ name: 'Mx A', status: 'idle', id: 's1', tokens: 5 }],
      memory: { anon: 10, limit: 16_384 },
    });
  });

  it('should give no limit for a container without one', async () => {
    const fixture = await createFixture();
    const cgroup = join(fixture.main, '../cgroup');
    await writeFile(join(cgroup, 'memory.max'), 'max\n');
    await writeFile(join(cgroup, 'memory.stat'), 'anon 1048576\n');

    const { out } = await run(fixture, ['status', 'memory']);

    expect(JSON.parse(out)).toEqual({ memory: { anon: 1, limit: null } });
  });

  it('should list the sessions of the panes, each with the tokens of its own reading', async () => {
    const fixture = await createFixture();
    await savePanes(fixture, [11, 12, 13, 14, 15]);
    await saveSession(fixture, 10, { name: 'Mx A', id: 'ended' });
    await saveSession(fixture, 11, { name: 'Mx A', id: 's1', tokens: 5 });
    await saveSession(fixture, 12, {
      name: 'Mx B/C',
      id: 's2',
      status: 'busy',
      tokens: 7,
      read: 'another',
    });
    await saveSession(fixture, 13, { name: 'Mx Coordinator', id: 's3' });
    await saveSession(fixture, 14, { name: 'Mx D', id: 's4', parked: true });

    const { out } = await run(fixture, ['status', 'sessions']);

    // Process 15 runs no session.
    expect(JSON.parse(out)).toEqual({
      sessions: [
        { name: 'Mx A', status: 'idle', id: 's1', tokens: 5 },
        { name: 'Mx B/C', status: 'busy', id: 's2', tokens: null },
        { name: 'Mx D', status: 'in the background', id: 's4', tokens: null },
      ],
    });
  });

  it('should give no sessions, and the other parts, when tmux or a session file cannot be read', async () => {
    const fixture = await createFixture();

    const without = await run(fixture, ['status', 'sessions', 'unconfirmed']);
    await savePanes(fixture, [11]);
    await writeFile(join(fixture.main, '../claude/sessions/11.json'), '{');
    const broken = await run(fixture, ['status', 'sessions', 'unconfirmed']);

    for (const { code, out } of [without, broken]) {
      expect(code).toBe(0);
      expect(JSON.parse(out)).toEqual({ sessions: null, unconfirmed: null });
    }
  });

  it("should fail with gh's message", async () => {
    const fixture = await createFixture();

    const { code, out, err } = await run(fixture, ['status']);

    expect({ code, out }).toEqual({ code: 1, out: '' });
    expect(err).toContain('gh: no saved answer');
  });
});

type ArmEntry =
  | Readonly<{ pr: number; accepted: string; review: string }>
  | Readonly<{ pr: number; records: true }>;

type Recording = Readonly<{ branch: string; status: string }>;

const REVIEW = 'The feature proof is `.plan/reviews/x/proof.md`.';
const COMMENT = 'https://github.com/ausginer/material-x/pull/1#issuecomment-1';

function accept({ number, head }: Node, accepted: string = head!): ArmEntry {
  return { pr: number, accepted, review: REVIEW };
}

function records({ number }: Node): ArmEntry {
  return { pr: number, records: true };
}

type ArmResult = Readonly<{
  code: number;
  err: string;
  pullRequests: ReadonlyArray<Readonly<Record<string, unknown>>>;
  /** The arguments of each call that writes to GitHub. */
  writes: ReadonlyArray<readonly string[]>;
}>;

/** Arms against the open pull requests. The write `failing` gets no answer. */
async function arm(
  fixture: Fixture,
  open: readonly Node[],
  arms: readonly ArmEntry[],
  recordings: readonly Recording[] = [],
  failing?: number,
): Promise<ArmResult> {
  const { gh } = fixture;
  await save(fixture, [
    {
      workflow_runs: recordings.map(({ branch, status }) => ({
        // eslint-disable-next-line camelcase -- GitHub's own name for the field
        head_branch: branch,
        status,
        html_url: `${URL}9`,
      })),
    },
    repository({ open: page(open) }),
  ]);
  await Promise.all(
    Array.from({ length: arms.length * 2 }, async (_, index) => {
      if (index !== failing) {
        await writeFile(join(gh, `answers/${index + 3}.json`), `${COMMENT}\n`);
      }
    }),
  );

  const { code, out, err } = await run(fixture, ['arm', JSON.stringify(arms)]);
  const calls = await countCalls(fixture);
  const writes = await Promise.all(
    Array.from({ length: Math.max(0, calls - 2) }, async (_, index) =>
      (await readFile(join(gh, `answers/call-${index + 3}/arguments`), 'utf8'))
        .trimEnd()
        .split('\n'),
    ),
  );

  expect(out.split('\n')).toHaveLength(2);

  return {
    code,
    err,
    writes,
    ...(JSON.parse(out) as Pick<ArmResult, 'pullRequests'>),
  };
}

/** The reasons for which the only pull request of a call is refused. */
async function refusalOf(
  fixture: Fixture,
  node: Node,
  entry: ArmEntry = accept(node),
  others: readonly Node[] = [],
  recordings: readonly Recording[] = [],
): Promise<readonly string[]> {
  const { code, err, pullRequests, writes } = await arm(
    fixture,
    [node, ...others],
    [entry],
    recordings,
  );

  expect({ code, err, writes }).toEqual({ code: 1, err: '', writes: [] });
  expect(pullRequests).toEqual([
    {
      pr: node.number,
      armed: false,
      refused: expect.any(Array) as unknown,
    },
  ]);

  return pullRequests[0]!['refused'] as readonly string[];
}

function mergeCall({ number, head }: Node): readonly string[] {
  return [
    'pr',
    'merge',
    String(number),
    '--repo',
    'ausginer/material-x',
    '--auto',
    '--match-head-commit',
    head!,
  ];
}

describe('coordinator.sh arm', () => {
  it('should arm the head that it checked, and comment with the accepted head, the review and the run', async () => {
    const fixture = await createOrigin();
    const node = await propose(fixture, 1, { 'src/a.ts': 'new\n' });

    const { code, err, pullRequests, writes } = await arm(
      fixture,
      // An ordinary pull request stacked on the branch doesn't hold it.
      [node, { number: 2, base: 'branch-1' }],
      [accept(node)],
      [
        { branch: 'branch-1', status: 'completed' },
        { branch: 'branch-2', status: 'in_progress' },
      ],
    );

    expect({ code, err }).toEqual({ code: 0, err: '' });
    expect(pullRequests).toEqual([
      {
        pr: 1,
        armed: true,
        head: node.head,
        verify: `${URL}1`,
        comment: COMMENT,
      },
    ]);
    expect(writes).toEqual([
      mergeCall(node),
      [
        'pr',
        'comment',
        '1',
        '--repo',
        'ausginer/material-x',
        '--body',
        `Armed at head ${node.head!}. Accepted at ${node.head!}. ${REVIEW} \`verify\` passed on the head: ${URL}1`,
        '',
        '— COORDINATOR',
      ],
    ]);
  });

  const states: ReadonlyArray<
    readonly [what: string, fields: Partial<Node>, reason: string]
  > = [
    ['a draft', { draft: true }, 'it is a draft'],
    [
      'one whose verify failed',
      { checks: failed() },
      'verify on its head: failed, webkit',
    ],
    [
      'one whose verify still runs',
      { checks: PASSED.slice(0, 3) },
      'verify on its head: pending',
    ],
    ['one without verify', { checks: [] }, 'verify on its head: none'],
    [
      'one whose verify passed on the commit before its head',
      { listed: 'a1' },
      'verify on its head: none',
    ],
    [
      'one with the label hold',
      { labels: ['hold'] },
      'owner-reserved: it has the label hold',
    ],
    ['one that is armed', { autoMerge: true }, 'it is already armed'],
    [
      'one that the queue holds',
      { queue: { position: 1, state: 'QUEUED' } },
      'the merge queue already holds it',
    ],
    [
      'one into another branch',
      { base: 'branch-9' },
      'its base is branch-9, and not main',
    ],
    ['one from a fork', { fork: true }, 'its branch is in a fork'],
  ];

  for (const [what, fields, reason] of states) {
    it(`should refuse ${what}`, async () => {
      const fixture = await createOrigin();
      const node = await propose(fixture, 1, { 'src/a.ts': 'new\n' }, fields);

      expect(await refusalOf(fixture, node)).toEqual([reason]);
    });
  }

  it('should refuse one that is not open', async () => {
    const fixture = await createOrigin();

    const { code, pullRequests, writes } = await arm(
      fixture,
      [],
      [{ pr: 1, records: true }],
    );

    expect({ code, writes }).toEqual({ code: 1, writes: [] });
    expect(pullRequests).toEqual([
      { pr: 1, armed: false, refused: ['it is not an open pull request'] },
    ]);
  });

  it('should refuse a baselines proposal', async () => {
    const fixture = await createOrigin();
    await start(fixture, 1);
    await commit(fixture, { 'src/a.ts': 'new\n' });
    await git(fixture.main, 'push', '-q', 'origin', 'HEAD:baselines/x');
    const node = await push(fixture, 1, { branch: 'baselines/x' });

    expect(await refusalOf(fixture, node)).toEqual([
      'owner-reserved: it is a baselines proposal',
    ]);
  });

  it('should refuse one with an open baselines proposal into its branch', async () => {
    const fixture = await createOrigin();
    const node = await propose(fixture, 1, { 'src/a.ts': 'new\n' });

    expect(
      await refusalOf(fixture, node, accept(node), [
        { number: 7, branch: 'baselines/branch-1', base: 'branch-1' },
      ]),
    ).toEqual(['a baselines proposal into its branch is open: #7']);
  });

  for (const status of ['queued', 'in_progress']) {
    it(`should refuse one whose baselines run is ${status}`, async () => {
      const fixture = await createOrigin();
      const node = await propose(fixture, 1, { 'src/a.ts': 'new\n' });

      expect(
        await refusalOf(
          fixture,
          node,
          accept(node),
          [],
          [{ branch: 'branch-1', status }],
        ),
      ).toEqual([`baselines.yml runs on its branch: ${URL}9`]);
    });
  }

  it('should name every condition that is not met', async () => {
    const fixture = await createOrigin();
    const node = await propose(
      fixture,
      1,
      { 'AGENTS.md': 'new\n' },
      { draft: true, labels: ['hold'] },
    );

    expect(await refusalOf(fixture, node, records(node))).toEqual([
      'it is a draft',
      'owner-reserved: it has the label hold',
      'owner-reserved: it changes AGENTS.md',
      'it changes more than records: AGENTS.md',
    ]);
  });

  it('should accept a clean merge of main and a commit of records after the accepted head', async () => {
    const fixture = await createOrigin();
    const { main } = fixture;
    await start(fixture, 1);
    const accepted = await commit(fixture, { 'src/a.ts': 'new\n' });
    await commit(fixture, {
      '.plan/reviews/x.md': 'x\n',
      'packages/x/.plan/y.md': 'y\n',
    });
    await git(main, 'checkout', '-q', 'main');
    await commit(fixture, { 'src/b.ts': 'main\n' });
    await git(main, 'push', '-q', 'origin', 'main');
    await git(main, 'checkout', '-q', 'branch-1');
    await git(main, 'merge', '-q', '--no-edit', 'main');
    const node = await push(fixture, 1);

    const { code, writes } = await arm(
      fixture,
      [node],
      [accept(node, accepted)],
    );

    expect(code).toBe(0);
    expect(writes[0]).toEqual(mergeCall(node));
    expect(writes[1]!.join('\n')).toContain(`Accepted at ${accepted}. `);
  });

  it('should refuse a merge of main whose conflict was resolved', async () => {
    const fixture = await createOrigin();
    const { main } = fixture;
    await start(fixture, 1);
    const accepted = await commit(fixture, { 'src/a.ts': 'new\n' });
    await git(main, 'checkout', '-q', 'main');
    await commit(fixture, { 'src/a.ts': 'main\n' });
    await git(main, 'push', '-q', 'origin', 'main');
    await git(main, 'checkout', '-q', 'branch-1');
    // It stops at the conflict, with its state for the commit that resolves it.
    expect((await tryGit(main, 'merge', '-q', 'main')).code).toBe(1);
    const merge = await commit(fixture, { 'src/a.ts': 'resolved\n' });
    const node = await push(fixture, 1);

    expect(await refusalOf(fixture, node, accept(node, accepted))).toEqual([
      `not accepted after ${accepted}: ${merge} is not a clean merge of main`,
    ]);
  });

  it('should refuse a merge of main without a conflict that has a change of its own', async () => {
    const fixture = await createOrigin();
    const { main } = fixture;
    await start(fixture, 1);
    const accepted = await commit(fixture, { 'src/a.ts': 'new\n' });
    await git(main, 'checkout', '-q', 'main');
    await commit(fixture, { 'src/b.ts': 'main\n' });
    await git(main, 'push', '-q', 'origin', 'main');
    await git(main, 'checkout', '-q', 'branch-1');
    await git(main, 'merge', '-q', '--no-commit', '--no-ff', 'main');
    const merge = await commit(fixture, { 'src/c.ts': 'its own\n' });
    const node = await push(fixture, 1);

    expect(await refusalOf(fixture, node, accept(node, accepted))).toEqual([
      `not accepted after ${accepted}: ${merge} is not a clean merge of main`,
    ]);
  });

  it('should refuse a merge of another branch', async () => {
    const fixture = await createOrigin();
    const { main } = fixture;
    await start(fixture, 2);
    await commit(fixture, { 'src/b.ts': 'other\n' });
    await start(fixture, 1);
    const accepted = await commit(fixture, { 'src/a.ts': 'new\n' });
    await git(main, 'merge', '-q', '--no-edit', 'branch-2');
    const node = await push(fixture, 1);

    expect(await refusalOf(fixture, node, accept(node, accepted))).toEqual([
      `not accepted after ${accepted}: ${node.head!} merges something other than main`,
    ]);
  });

  const later: ReadonlyArray<
    readonly [
      what: string,
      files: Readonly<Record<string, string | null>>,
      paths: string,
    ]
  > = [
    ['changes a source file', { 'src/b.ts': 'later\n' }, 'src/b.ts'],
    [
      'moves a source file into .plan/',
      { 'src/b.ts': null, '.plan/b.ts': 'b\n' },
      'src/b.ts',
    ],
    [
      'changes a file in a .plan/ elsewhere',
      { 'packages/x/src/.plan/y.md': 'y\n' },
      'packages/x/src/.plan/y.md',
    ],
  ];

  for (const [what, files, paths] of later) {
    it(`should refuse a commit after the accepted head that ${what}`, async () => {
      const fixture = await createOrigin();
      await start(fixture, 1);
      const accepted = await commit(fixture, { 'src/a.ts': 'new\n' });
      const last = await commit(fixture, files);
      const node = await push(fixture, 1);

      expect(await refusalOf(fixture, node, accept(node, accepted))).toEqual([
        `not accepted after ${accepted}: ${last} changes ${paths}`,
      ]);
    });
  }

  it("should refuse an accepted head that the branch's own history doesn't have", async () => {
    const fixture = await createOrigin();
    const { main } = fixture;
    // The accepted commit is in the head's history, but as a merged one.
    await start(fixture, 2);
    const accepted = await commit(fixture, { '.plan/x.md': 'x\n' });
    await start(fixture, 1);
    await commit(fixture, { 'src/a.ts': 'new\n' });
    await git(main, 'merge', '-q', '--no-edit', 'branch-2');
    const node = await push(fixture, 1);

    expect(await refusalOf(fixture, node, accept(node, accepted))).toEqual([
      `the accepted head ${accepted} isn't in the branch's own history`,
    ]);
  });

  it('should refuse each owner-reserved path, a moved one and one that is not ASCII included', async () => {
    const fixture = await createOrigin();
    const reserved = [
      'AGENTS.md',
      'CLAUDE.md',
      'CONTRIBUTING.md',
      '.npmrc',
      '.scripts/cl.sh',
      '.scripts/clear-session.sh',
      '.scripts/coordinator/coordinator.ts',
      '.scripts/coordinator-new.ts',
      '.scripts/shared/lock.ts',
      '.agents/docs/y.md',
      '.agents/docs/é.md',
      '.claude/agents/y.md',
      '.codex/y',
      '.devcontainer/y',
      '.github/workflows/y.yml',
      'packages/x/CHANGELOG.md',
    ];
    const nodes: Node[] = [];

    for (const [index, path] of reserved.entries()) {
      // oxlint-disable-next-line no-await-in-loop
      nodes.push(await propose(fixture, index + 1, { [path]: 'new\n' }));
    }

    nodes.push(
      await propose(fixture, reserved.length + 1, {
        '.agents/docs/x.md': null,
        'src/x.md': 'x\n',
      }),
    );

    const { code, pullRequests, writes } = await arm(
      fixture,
      nodes,
      nodes.map((node) => accept(node)),
    );

    expect({ code, writes }).toEqual({ code: 1, writes: [] });
    expect(pullRequests.map(({ refused }) => refused)).toEqual(
      [...reserved, '.agents/docs/x.md'].map((path) => [
        `owner-reserved: it changes ${path}`,
      ]),
    );
  });

  it("should refuse a change of a package's version", async () => {
    const fixture = await createOrigin();
    const node = await propose(fixture, 1, {
      'packages/x/package.json': '{\n  "name": "x",\n  "version": "1.0.1"\n}\n',
    });

    expect(await refusalOf(fixture, node)).toEqual([
      "owner-reserved: it changes a package's version",
    ]);
  });

  it('should arm one that changes another script, a manifest without its version, and a manifest in a .plan/', async () => {
    const fixture = await createOrigin();
    const node = await propose(fixture, 1, {
      '.scripts/records/finding.ts': 'new\n',
      'packages/x/package.json': '{\n  "name": "y",\n  "version": "1.0.0"\n}\n',
      'packages/x/.plan/evidence/package.json': '{\n  "version": "2.0.0"\n}\n',
    });

    const { code, writes } = await arm(fixture, [node], [accept(node)]);

    expect(code).toBe(0);
    expect(writes).toHaveLength(2);
  });

  it("should not count what main changed after the branch started as the pull request's", async () => {
    const fixture = await createOrigin();
    const { main } = fixture;
    const node = await propose(fixture, 1, { 'src/a.ts': 'new\n' });
    await git(main, 'checkout', '-q', 'main');
    await commit(fixture, {
      'AGENTS.md': 'new\n',
      'packages/x/package.json': '{\n  "name": "x",\n  "version": "1.0.1"\n}\n',
    });
    await git(main, 'push', '-q', 'origin', 'main');

    const { pullRequests } = await arm(fixture, [node], [accept(node)]);

    expect(pullRequests).toEqual([
      expect.objectContaining({ pr: 1, armed: true }),
    ]);
  });

  it('should fetch the commits of main and of the branch that its repository does not have', async () => {
    const fixture = await createOrigin();
    const clone = join(fixture.main, '../clone');
    const other: Fixture = { ...fixture, main: clone };
    await git(
      fixture.main,
      'clone',
      '-q',
      '-b',
      'main',
      join(fixture.main, '../origin.git'),
      clone,
    );
    await start(other, 1);
    const accepted = await commit(other, { 'src/a.ts': 'new\n' });
    await git(clone, 'checkout', '-q', 'main');
    await commit(other, { 'src/b.ts': 'main\n' });
    await git(clone, 'push', '-q', 'origin', 'main');
    await git(clone, 'checkout', '-q', 'branch-1');
    await git(clone, 'merge', '-q', '--no-edit', 'main');
    const node = await push(other, 1);

    const { pullRequests } = await arm(
      fixture,
      [node],
      [accept(node, accepted)],
    );

    expect(pullRequests).toEqual([
      expect.objectContaining({ pr: 1, armed: true }),
    ]);
  });

  it('should refuse when the fetch fails', async () => {
    const fixture = await createOrigin();
    const node = await propose(fixture, 1, { 'src/a.ts': 'new\n' });
    await rm(join(fixture.main, '../origin.git'), { recursive: true });

    expect(await refusalOf(fixture, node)).toEqual([
      expect.stringMatching(/^a condition couldn't be read: git fetch /u),
    ]);
  });

  it('should refuse when the changed paths cannot be read', async () => {
    const fixture = await createOrigin();
    const node = await propose(
      fixture,
      1,
      { 'src/a.ts': 'new\n' },
      { head: 'b'.repeat(40) },
    );

    const refused = await refusalOf(fixture, node, records(node));

    expect(refused).toHaveLength(2);
    expect(refused[0]).toMatch(
      /^a condition couldn't be read: git diff-tree /u,
    );
    expect(refused[1]).toBe(refused[0]);
  });

  const unreadable: ReadonlyArray<
    readonly [what: string, answers: readonly unknown[]]
  > = [
    ['the baselines runs', [undefined, repository({ open: page([]) })]],
    ['the pull requests', [{ workflow_runs: [] }]],
    [
      'an answer with errors',
      [{ workflow_runs: [] }, { errors: [{ message: 'no answer' }] }],
    ],
    ['an answer of another form', [{}, repository({ open: page([]) })]],
  ];

  for (const [what, answers] of unreadable) {
    it(`should refuse every pull request when it cannot read ${what}`, async () => {
      const fixture = await createFixture();
      await save(fixture, answers);

      const { code, out, err } = await run(fixture, [
        'arm',
        '[{"pr":1,"records":true},{"pr":2,"records":true}]',
      ]);

      const refused = [
        expect.stringMatching(/^GitHub couldn't be read: /u) as string,
      ];
      expect({ code, err }).toEqual({ code: 1, err: '' });
      expect(JSON.parse(out)).toEqual({
        pullRequests: [
          { pr: 1, armed: false, refused },
          { pr: 2, armed: false, refused },
        ],
      });
      expect(await countCalls(fixture)).toBeLessThanOrEqual(2);
    });
  }

  it('should arm the second pull request when the first is refused', async () => {
    const fixture = await createOrigin();
    const first = await propose(
      fixture,
      1,
      { 'src/a.ts': 'new\n' },
      { draft: true },
    );
    const second = await propose(fixture, 2, { 'src/a.ts': 'new\n' });

    const { code, err, pullRequests, writes } = await arm(
      fixture,
      [first, second],
      [accept(first), accept(second)],
    );

    expect({ code, err }).toEqual({ code: 1, err: '' });
    expect(pullRequests).toEqual([
      { pr: 1, armed: false, refused: ['it is a draft'] },
      expect.objectContaining({ pr: 2, armed: true, head: second.head }),
    ]);
    expect(writes).toHaveLength(2);
    expect(writes[0]).toEqual(mergeCall(second));
  });

  it('should refuse one that gh fails to arm, and write no comment', async () => {
    const fixture = await createOrigin();
    const node = await propose(fixture, 1, { 'src/a.ts': 'new\n' });

    const { code, err, pullRequests, writes } = await arm(
      fixture,
      [node],
      [accept(node)],
      [],
      0,
    );

    expect({ code, err }).toEqual({ code: 1, err: '' });
    expect(pullRequests).toEqual([
      {
        pr: 1,
        armed: false,
        refused: ['the arming failed: gh failed: gh: no saved answer'],
      },
    ]);
    expect(writes).toEqual([mergeCall(node)]);
  });

  it('should say that one is armed when its comment fails', async () => {
    const fixture = await createOrigin();
    const node = await propose(fixture, 1, { 'src/a.ts': 'new\n' });

    const { code, err, pullRequests } = await arm(
      fixture,
      [node],
      [accept(node)],
      [],
      1,
    );

    expect({ code, err }).toEqual({ code: 1, err: '' });
    expect(pullRequests).toEqual([
      {
        pr: 1,
        armed: true,
        head: node.head,
        verify: `${URL}1`,
        comment: null,
      },
    ]);
  });

  it('should arm one that changes only records beside an accepted one', async () => {
    const fixture = await createOrigin();
    const accepted = await propose(fixture, 1, { 'src/a.ts': 'new\n' });
    const recorded = await propose(fixture, 2, {
      '.plan/x.md': 'x\n',
      'packages/x/.plan/y.md': 'y\n',
    });

    const { code, err, pullRequests, writes } = await arm(
      fixture,
      [accepted, recorded],
      [records(recorded), accept(accepted)],
    );

    expect({ code, err }).toEqual({ code: 0, err: '' });
    expect(pullRequests.map(({ pr }) => pr)).toEqual([2, 1]);
    expect(writes).toHaveLength(4);
    expect(writes[0]).toEqual(mergeCall(recorded));
    expect(writes[1]!.slice(-3)).toEqual([
      `Armed at head ${recorded.head!}. It changes only records, so it needs no review. \`verify\` passed on the head: ${URL}1`,
      '',
      '— COORDINATOR',
    ]);
  });

  const claims: ReadonlyArray<
    readonly [
      what: string,
      files: Readonly<Record<string, string | null>>,
      fields: Partial<Node>,
      reason: string,
    ]
  > = [
    [
      'with a source file beside the records',
      { '.plan/x.md': 'x\n', 'src/a.ts': 'new\n' },
      {},
      'it changes more than records: src/a.ts',
    ],
    [
      'with a source file moved into .plan/',
      { 'src/a.ts': null, '.plan/a.ts': 'a\n' },
      {},
      'it changes more than records: src/a.ts',
    ],
    [
      'with a .plan/ elsewhere',
      { 'packages/x/src/.plan/y.md': 'y\n' },
      {},
      'it changes more than records: packages/x/src/.plan/y.md',
    ],
    [
      'that is a draft',
      { '.plan/x.md': 'x\n' },
      { draft: true },
      'it is a draft',
    ],
    [
      'with the label hold',
      { '.plan/x.md': 'x\n' },
      { labels: ['hold'] },
      'owner-reserved: it has the label hold',
    ],
    [
      'whose verify failed',
      { '.plan/x.md': 'x\n' },
      { checks: failed() },
      'verify on its head: failed, webkit',
    ],
  ];

  for (const [what, files, fields, reason] of claims) {
    it(`should refuse one given as records only ${what}`, async () => {
      const fixture = await createOrigin();
      const node = await propose(fixture, 1, files, fields);

      expect(await refusalOf(fixture, node, records(node))).toEqual([reason]);
    });
  }

  it('should refuse one given as records only that changes no file', async () => {
    const fixture = await createOrigin();
    await start(fixture, 1);
    await git(fixture.main, 'commit', '-q', '--allow-empty', '-m', 'empty');
    const node = await push(fixture, 1);

    expect(await refusalOf(fixture, node, records(node))).toEqual([
      'it changes no file, so it has no records',
    ]);
  });

  it('should hold one that changes only records to the accepted head that it is given with', async () => {
    const fixture = await createOrigin();
    await start(fixture, 1);
    const accepted = await commit(fixture, { '.plan/x.md': 'x\n' });
    const added = await commit(fixture, { 'src/c.ts': 'c\n' });
    const removed = await commit(fixture, { 'src/c.ts': null });
    const node = await push(fixture, 1);

    expect(await refusalOf(fixture, node, accept(node, accepted))).toEqual([
      `not accepted after ${accepted}: ${removed} changes src/c.ts; ${added} changes src/c.ts`,
    ]);
  });

  const accepted = 'a'.repeat(40);
  const forms: ReadonlyArray<
    readonly [what: string, entry: unknown, cause: string]
  > = [
    ['neither kind of field', { pr: 2 }, 'beside "pr"'],
    [
      'the fields of both kinds',
      { pr: 2, accepted, review: REVIEW, records: true },
      'beside "pr"',
    ],
    ['no review', { pr: 2, accepted }, 'beside "pr"'],
    ['an empty review', { pr: 2, accepted, review: ' ' }, '"review" is not'],
    [
      'an abbreviated SHA',
      { pr: 2, accepted: 'a1b2c3d4e', review: REVIEW },
      '"accepted" is not a full SHA',
    ],
    ['records: false', { pr: 2, records: false }, '"records" is not true'],
    ['an unknown field', { pr: 2, records: true, force: true }, 'beside "pr"'],
    ['no number', { records: true }, '"pr" is not a number'],
    ['a number as text', { pr: '2', records: true }, '"pr" is not a number'],
    ['no object', 2, "it isn't an object"],
  ];

  for (const [what, entry, cause] of forms) {
    it(`should refuse the whole call for an entry with ${what}`, async () => {
      const fixture = await createFixture();

      const { code, out, err } = await run(fixture, [
        'arm',
        JSON.stringify([{ pr: 1, records: true }, entry]),
      ]);

      expect({ code, out }).toEqual({ code: 64, out: '' });
      expect(err).toContain('entry 2: ');
      expect(err).toContain(cause);
      expect(await countCalls(fixture)).toBe(0);
    });
  }

  const calls: ReadonlyArray<
    readonly [what: string, argument: string, cause: string]
  > = [
    [
      'a number given twice',
      JSON.stringify([
        { pr: 1, records: true },
        { pr: 1, accepted, review: REVIEW },
      ]),
      '#1 is given twice',
    ],
    ['no JSON', '1,2', "aren't JSON"],
    ['no array', '{"pr":1,"records":true}', "aren't a JSON array"],
  ];

  for (const [what, argument, cause] of calls) {
    it(`should refuse a call with ${what}`, async () => {
      const fixture = await createFixture();

      const { code, out, err } = await run(fixture, ['arm', argument]);

      expect({ code, out }).toEqual({ code: 64, out: '' });
      expect(err).toContain(cause);
      expect(await countCalls(fixture)).toBe(0);
    });
  }
});

describe('coordinator.sh', () => {
  it('should let another role run status and failures alone', async () => {
    const fixture = await createFixture();
    const env = { CLAUDE_CODE_AGENT: 'implementer' };
    await savePanes(fixture, [11]);
    await saveSession(fixture, 11, { name: 'Mx A', id: 's1', tokens: 5 });

    const refused = [
      await edit(fixture, [{ op: 'remove', ask: 'gecko' }], env),
      await run(fixture, ['wait'], env),
      await run(fixture, ['arm', '[]'], env),
      await run(fixture, ['prepare', '[{"session":"Mx A","clear":true}]'], env),
      await run(
        fixture,
        ['start', '[{"slot":"x","branch":"new","issues":[1]}]'],
        env,
      ),
      await run(fixture, ['board', '[{"item":1,"status":"Next"}]'], env),
      await run(fixture, ['push', 'slot', 'a'.repeat(40)], env),
    ];
    const callsBefore = await countCalls(fixture);
    const cleared = await readdir(join(fixture.gh, 'clear'));
    await save(fixture, [repository({ open: page([]) })]);
    const readings = [
      await run(fixture, ['status'], env),
      // Its first request has no answer, so it fails after the check of the role.
      await run(fixture, ['failures', '1'], env),
    ];

    expect(refused.map(({ code }) => code)).toEqual(refused.map(() => 64));
    expect({ callsBefore, cleared }).toEqual({ callsBefore: 0, cleared: [] });
    expect(readings.map(({ code }) => code)).toEqual([0, 1]);
    for (const { err } of refused) {
      expect(err).toContain('this session is implementer');
    }

    expect(await readFiles(fixture)).toEqual(UNCHANGED);
    expect(await readdir(join(fixture.main, '.coordinator'))).toEqual([
      'resume.md',
    ]);
  });

  it('should let a session without a role run edit', async () => {
    const fixture = await createFixture();

    const { code } = await edit(fixture, [{ op: 'remove', ask: 'gecko' }], {
      CLAUDE_CODE_AGENT: '',
    });

    expect(code).toBe(0);
  });

  it('should print its usage for any other call', async () => {
    const fixture = await createFixture();

    const results = await Promise.all(
      [
        [],
        ['arm'],
        ['edit'],
        ['status', 'sessions', 'x'],
        ['wait', '1', '2'],
        ['prepare'],
        ['start', '[]', '[]'],
        ['board'],
        ['push', 'x'],
        ['failures'],
        ['clear', '[]'],
      ].map(async (args) => await run(fixture, args)),
    );

    for (const { code, out, err } of results) {
      expect({ code, out }).toEqual({ code: 64, out: '' });
      expect(err).toContain('usage: .scripts/coordinator.sh edit');
    }
  });
});
