/**
 * `.scripts/coordinator.sh`, driven through the shell wrapper in a scratch
 * repository that holds copies of the scripts, with a stub `gh` on `PATH`. So
 * no run reads or writes this repository's files or GitHub.
 */
import { execFile } from 'node:child_process';
import {
  copyFile,
  mkdir,
  mkdtemp,
  readdir,
  readFile,
  rm,
  writeFile,
} from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterAll, describe, expect, it, vi } from 'vitest';

type Result = Readonly<{ code: number; out: string; err: string }>;

type Fixture = Readonly<{
  main: string;
  /** A worktree of the repository, on the branch `slot`. */
  slot: string;
  gh: string;
}>;

type Env = Readonly<Record<string, string>>;

const REPOSITORY = resolve(import.meta.dirname, '..');

/**
 * Answers its n-th call with `answers/<n>.json`, after `answers/<n>.go` exists
 * when `answers/<n>.wait` does. Without that file it fails with `answers/fail`.
 */
const STUB_GH = `#!/usr/bin/env sh
cd "\${0%/*}/answers"
n=1
until mkdir "call-$n" 2>/dev/null; do n=$((n + 1)); done
for arg do printf '%s\\n' "$arg"; done > "call-$n/arguments"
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

const OWNER_STACK = `# Waits for you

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

const NOTE = `# Note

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

async function execute(
  file: string,
  args: readonly string[],
  cwd: string,
  env: Env = {},
): Promise<Result> {
  return await new Promise((done) => {
    execFile(
      file,
      [...args],
      { cwd, env: { ...process.env, ...env } },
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

async function git(cwd: string, ...args: readonly string[]): Promise<void> {
  const { code, err } = await execute(
    'git',
    ['-c', 'commit.gpgsign=false', ...args],
    cwd,
    {
      GIT_AUTHOR_NAME: 'Fixture',
      GIT_AUTHOR_EMAIL: 'fixture@example.invalid',
      GIT_COMMITTER_NAME: 'Fixture',
      GIT_COMMITTER_EMAIL: 'fixture@example.invalid',
    },
  );

  if (code !== 0) {
    throw new Error(`git ${args.join(' ')}: ${err}`);
  }
}

/** A repository with its scripts committed, a worktree, and the two files. */
async function createFixture(): Promise<Fixture> {
  const base = await mkdtemp(join(tmpdir(), 'coordinator-'));
  fixtures.push(base);
  const main = join(base, 'main');
  const slot = join(base, 'x');
  const gh = join(base, 'bin');
  const scripts = (await readdir(join(REPOSITORY, '.scripts'))).filter(
    (name) =>
      name === 'lock.ts' ||
      (name.startsWith('coordinator') && !name.includes('.test.')),
  );

  await Promise.all([
    mkdir(join(main, '.scripts'), { recursive: true }),
    mkdir(join(gh, 'answers'), { recursive: true }),
  ]);
  await Promise.all([
    ...scripts.map(
      async (name) =>
        await copyFile(
          join(REPOSITORY, '.scripts', name),
          join(main, '.scripts', name),
        ),
    ),
    writeFile(join(gh, 'gh'), STUB_GH, { mode: 0o755 }),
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

async function run(
  { slot, gh }: Fixture,
  args: readonly string[],
  env: Env = {},
): Promise<Result> {
  return await execute(join(slot, '.scripts/coordinator.sh'), args, slot, {
    PATH: `${gh}:${process.env['PATH']!}`,
    CLAUDE_CODE_AGENT: 'coordinator',
    COORDINATOR_TEST_INTERVAL_MS: '10',
    ...env,
  });
}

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

type Check = Readonly<{
  name: string;
  /** `null` while it runs. */
  conclusion: string | null;
  id: number;
  run?: number;
  workflow?: string;
}>;

type Removal = Readonly<{
  id: string;
  reason: string;
  commit?: string;
  at?: string;
}>;

type Node = Readonly<{
  number: number;
  head?: string;
  mergeable?: string;
  queue?: Readonly<{ position: number; state: string }>;
  autoMerge?: boolean;
  draft?: boolean;
  labels?: readonly string[];
  checks?: readonly Check[];
  removals?: readonly Removal[];
  updatedAt?: string;
  closedAt?: string;
  /** The commit on the base branch, for one that merged. */
  merged?: string;
}>;

const URL = 'https://github.com/ausginer/material-x/actions/runs/';

/** The time on one day, as GitHub writes it. */
function at(time: string): string {
  return `2026-12-21T${time}Z`;
}

function toCommit(oid: string, checks: readonly Check[] = []): unknown {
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
                }) => ({
                  databaseId: id,
                  name,
                  status: conclusion === null ? 'IN_PROGRESS' : 'COMPLETED',
                  conclusion,
                  checkSuite: {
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
  mergeable = 'MERGEABLE',
  queue,
  autoMerge,
  draft = false,
  labels = [],
  checks,
  removals = [],
  updatedAt = at('12:00:00'),
  closedAt,
  merged,
}: Node): unknown {
  return {
    number,
    title: `Title ${number}`,
    headRefOid: head,
    headRefName: `branch-${number}`,
    baseRefName: 'main',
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
          isDraft: draft,
          mergeable,
          autoMergeRequest: autoMerge ? { enabledAt: updatedAt } : null,
          mergeQueueEntry: queue ?? null,
          labels: { nodes: labels.map((name) => ({ name })) },
          commits: { nodes: [{ commit: toCommit(head, checks) }] },
        }),
  };
}

function page(nodes: readonly Node[], cursor: string | null = null): unknown {
  return {
    pageInfo: { hasNextPage: cursor !== null, endCursor: cursor },
    nodes: nodes.map(toNode),
  };
}

/** GitHub's answer to a reading of every pull request. */
function answer(
  open: readonly Node[],
  closed: readonly Node[] = [],
  cursor: string | null = null,
): unknown {
  return repository({ open: page(open), closed: page(closed, cursor) });
}

function repository(fields: Readonly<Record<string, unknown>>): unknown {
  return { data: { repository: fields } };
}

/** Saves the answers of `gh`'s next calls, from the one after `calls`. */
async function save(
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

async function countCalls({ gh }: Fixture): Promise<number> {
  return (await readdir(join(gh, 'answers'))).filter((name) =>
    name.startsWith('call-'),
  ).length;
}

/** Waits until `gh` was called `calls` times. */
async function called(fixture: Fixture, calls: number): Promise<void> {
  await vi.waitFor(
    async () => {
      expect(await countCalls(fixture)).toBe(calls);
    },
    { timeout: 10_000, interval: 10 },
  );
}

/** Holds the answer of call `n` until the returned function runs. */
async function hold({ gh }: Fixture, n: number): Promise<() => Promise<void>> {
  await writeFile(join(gh, `answers/${n}.wait`), '');

  return async () => {
    await writeFile(join(gh, `answers/${n}.go`), '');
  };
}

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

function event(
  pr: number,
  fields: Readonly<Record<string, unknown>>,
  head = 'a1',
): Readonly<Record<string, unknown>> {
  return { pr, title: `Title ${pr}`, head, ...fields };
}

const PASSED: readonly Check[] = [
  { name: 'records', conclusion: 'SKIPPED', id: 1 },
  { name: 'static', conclusion: 'SUCCESS', id: 2 },
  { name: 'webkit', conclusion: 'SUCCESS', id: 3 },
  { name: 'verify', conclusion: 'SUCCESS', id: 4 },
];

/** A full run whose `webkit` failed, with the check numbers from `id` on. */
function failed(id = 1, runId = 1): readonly Check[] {
  return [
    { name: 'records', conclusion: 'SKIPPED', id, run: runId },
    { name: 'static', conclusion: 'SUCCESS', id: id + 1, run: runId },
    { name: 'webkit', conclusion: 'FAILURE', id: id + 2, run: runId },
    { name: 'verify', conclusion: 'FAILURE', id: id + 3, run: runId },
  ];
}

function failure(runId = 1): Readonly<Record<string, unknown>> {
  return {
    result: 'failed',
    mode: 'full',
    run: `${URL}${runId}`,
    failedJobs: ['webkit'],
  };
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
      answer([{ number: 1, mergeable: 'CONFLICTING' }, { number: 2 }]),
    );

    expect(report.events).toEqual([
      event(2, { event: 'opened', branch: 'branch-2', base: 'main' }),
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
      answer([{ number: 1, head: 'a2' }]),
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
      answer([{ number: 1, head: 'a2' }]),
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
      answer([{ number: 1, head: 'a2' }]),
      answer([{ number: 1, head: 'a3' }]),
      answer([{ number: 1, head: 'a3' }]),
      answer([{ number: 1, head: 'a4' }]),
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
      answer([{ number: 2, head: 'a2' }], []),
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
            open: page([{ number: 1, head: 'a9' }]),
            closed: page([]),
          },
        },
        errors: [{ message: 'Something went wrong' }],
      },
      { data: null, errors: [{ message: 'Something went wrong' }] },
      // No list has it, so it isn't known to be closed.
      answer([]),
      answer([{ number: 1, head: 'a2' }]),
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
    await save(fixture, [answer([{ number: 1, head: 'a2' }])], 21);
    expect((await wait(fixture)).events).toEqual([
      event(1, { event: 'head', before: 'a1' }, 'a2'),
    ]);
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

  it('should give pending while a failed run is run again', async () => {
    const fixture = await createFixture();
    await save(fixture, [
      repository({
        open: page([
          {
            number: 1,
            checks: [...failed(), { name: 'webkit', conclusion: null, id: 5 }],
          },
        ]),
      }),
    ]);

    const { out } = await run(fixture, ['status']);

    expect(JSON.parse(out)).toMatchObject({
      pullRequests: [{ verify: { result: 'pending', failedJobs: [] } }],
    });
  });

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

  it("should fail with gh's message", async () => {
    const fixture = await createFixture();

    const { code, out, err } = await run(fixture, ['status']);

    expect({ code, out }).toEqual({ code: 1, out: '' });
    expect(err).toContain('gh: no saved answer');
  });
});

describe('coordinator.sh', () => {
  it('should let another role run status alone', async () => {
    const fixture = await createFixture();
    const env = { CLAUDE_CODE_AGENT: 'implementer' };
    await save(fixture, [repository({ open: page([]) })]);

    const results = [
      await edit(fixture, [{ op: 'remove', ask: 'gecko' }], env),
      await run(fixture, ['wait'], env),
      await run(fixture, ['status'], env),
    ];

    expect(results.map(({ code }) => code)).toEqual([64, 64, 0]);
    expect(results[0]!.err).toContain('this session is implementer');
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
      [[], ['arm'], ['edit'], ['status', 'x'], ['wait', '1', '2']].map(
        async (args) => await run(fixture, args),
      ),
    );

    for (const { code, out, err } of results) {
      expect({ code, out }).toEqual({ code: 64, out: '' });
      expect(err).toContain('usage: .scripts/coordinator.sh edit');
    }
  });
});
