/**
 * `.scripts/coordinator.sh`, driven through the shell wrapper in a scratch
 * repository: `prepare`, `start`, `board`, `push` and `failures`.
 */
import { readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  type Fixture,
  git,
  createFixture,
  run,
  type Node,
  URL,
  page,
  repository,
  save,
  countCalls,
  called,
  hold,
  PASSED,
  failed,
  createOrigin,
  commit,
  start,
  push,
  propose,
  route,
  routeFailure,
  readCalls,
  type SessionFile,
  toSessionFile,
  saveSession,
  savePanes,
} from './coordinator-fixture.ts';

const NEW = 'x/new-1';
const COMMENT =
  'https://github.com/ausginer/material-x/issues/5#issuecomment-1';
const SHA = 'a'.repeat(40);

type Json = Readonly<Record<string, unknown>>;
type Output = Readonly<{ code: number; err: string; json: Json }>;

/** Runs a command whose result is JSON, also for a refusal. */
async function read(
  fixture: Fixture,
  args: readonly string[],
): Promise<Output> {
  const { code, out, err } = await run(fixture, args);

  expect(out.split('\n')).toHaveLength(2);

  return { code, err, json: JSON.parse(out) as Json };
}

/** Gives `clear-session.sh` its behavior for the session. */
async function onClear(
  { gh }: Fixture,
  session: string,
  script: string,
): Promise<void> {
  await writeFile(join(gh, `clear/${session}.sh`), script);
}

async function readCleared({ gh }: Fixture): Promise<string> {
  return await readFile(join(gh, 'clear/calls'), 'utf8').catch(() => '');
}

describe('coordinator.sh prepare', () => {
  async function prepare(
    fixture: Fixture,
    ...sessions: ReadonlyArray<readonly [session: string, clear: boolean]>
  ): Promise<Output> {
    return await read(fixture, [
      'prepare',
      JSON.stringify(sessions.map(([session, clear]) => ({ session, clear }))),
    ]);
  }

  /** The shell text that gives process 11 the session in its file. */
  function become(
    { main }: Fixture,
    session: Parameters<typeof toSessionFile>[0],
  ): string {
    return `printf '%s' '${toSessionFile(session)}' > '${join(main, '../claude/sessions/11.json')}'`;
  }

  it('should call an idle session of 300,000 tokens ready without a clear', async () => {
    const fixture = await createFixture();
    await savePanes(fixture, [11]);
    await saveSession(fixture, 11, { name: 'Mx A', id: 's1', tokens: 300_000 });

    const { code, err, json } = await prepare(fixture, ['Mx A', false]);

    expect({ code, err }).toEqual({ code: 0, err: '' });
    expect(json).toEqual({
      sessions: [{ session: 'Mx A', ready: true, cleared: false, id: 's1' }],
    });
    expect(await readCleared(fixture)).toBe('');
  });

  const unready: ReadonlyArray<
    readonly [what: string, session: Partial<SessionFile>, refused: string]
  > = [
    ['of 300,001 tokens', { tokens: 300_001 }, 'it has 300001 tokens'],
    ['without a reading', {}, 'its number of tokens is unknown'],
    [
      'with the reading of another session',
      { tokens: 5, read: 'another' },
      'its number of tokens is unknown',
    ],
    ['that is busy', { tokens: 5, status: 'busy' }, 'its status is busy'],
    [
      'in the background',
      { tokens: 5, parked: true },
      'its status is in the background',
    ],
  ];

  for (const [what, session, refused] of unready) {
    it(`should refuse a session ${what} without a clear`, async () => {
      const fixture = await createFixture();
      await savePanes(fixture, [11]);
      await saveSession(fixture, 11, { name: 'Mx A', id: 's1', ...session });

      const { code, err, json } = await prepare(fixture, ['Mx A', false]);

      expect({ code, err }).toEqual({ code: 1, err: '' });
      expect(json).toEqual({
        sessions: [
          {
            session: 'Mx A',
            ready: false,
            cleared: false,
            id: 's1',
            refused: expect.stringContaining(refused) as unknown,
          },
        ],
      });
      expect(await readCleared(fixture)).toBe('');
    });
  }

  it('should refuse a name that no session has, one that two have, and every name without tmux', async () => {
    const fixture = await createFixture();
    const without = await prepare(fixture, ['Mx A', false]);
    await savePanes(fixture, [11, 12]);
    await saveSession(fixture, 11, { name: 'Mx A', id: 's1', tokens: 5 });
    await saveSession(fixture, 12, { name: 'Mx A', id: 's2', tokens: 5 });

    const { json } = await prepare(fixture, ['Mx A', false], ['Mx B', false]);

    const refuse = (session: string, refused: string): Json => ({
      session,
      ready: false,
      cleared: false,
      id: null,
      refused,
    });
    expect(without.json).toEqual({
      sessions: [refuse('Mx A', "tmux or a session file couldn't be read")],
    });
    expect(json).toEqual({
      sessions: [
        refuse('Mx A', '2 panes run a session with this name'),
        refuse('Mx B', 'no pane runs a session with this name'),
      ],
    });
  });

  it('should wait until a cleared session is idle', async () => {
    const fixture = await createFixture();
    const cleared = { name: 'Mx A', id: 's2' };
    await savePanes(fixture, [11]);
    await saveSession(fixture, 11, { name: 'Mx A', id: 's1', tokens: 400_000 });
    await onClear(
      fixture,
      'Mx A',
      `${become(fixture, { ...cleared, status: 'busy' })}
(sleep 0.4; ${become(fixture, cleared)}) > /dev/null 2>&1 &
`,
    );

    const { code, err, json } = await prepare(fixture, ['Mx A', true]);

    expect({ code, err }).toEqual({ code: 0, err: '' });
    expect(json).toEqual({
      sessions: [{ session: 'Mx A', ready: true, cleared: true, id: 's2' }],
    });
    expect(await readCleared(fixture)).toBe('Mx A\n');
  });

  it('should call a cleared session ready only when every reading for a time is idle', async () => {
    const fixture = await createFixture();
    const idle = { name: 'Mx A', id: 's2' };
    await savePanes(fixture, [11]);
    await onClear(
      fixture,
      'Mx A',
      `${become(fixture, idle)}
(
  sleep 0.05
  ${become(fixture, { ...idle, status: 'busy' })}
  sleep 0.4
  ${become(fixture, idle)}
  sleep 0.1
  ${become(fixture, { ...idle, status: 'busy' })}
) > /dev/null 2>&1 &
`,
    );

    // The session has to stay idle for 300 ms, and never does.
    const { code, out } = await run(
      fixture,
      ['prepare', JSON.stringify([{ session: 'Mx A', clear: true }])],
      { COORDINATOR_TEST_IDLE_MS: '3000' },
    );

    expect(code).toBe(1);
    expect(JSON.parse(out)).toMatchObject({
      sessions: [{ ready: false, cleared: true, id: 's2' }],
    });
  }, 15_000);

  it('should refuse a cleared session that stays busy, and say that it is cleared', async () => {
    const fixture = await createFixture();
    await savePanes(fixture, [11]);
    await onClear(
      fixture,
      'Mx A',
      become(fixture, { name: 'Mx A', id: 's2', status: 'busy' }),
    );

    const { code, json } = await prepare(fixture, ['Mx A', true]);

    expect(code).toBe(1);
    expect(json).toEqual({
      sessions: [
        {
          session: 'Mx A',
          ready: false,
          cleared: true,
          id: 's2',
          refused: 'it is cleared, and its status is busy, not idle, after 2 s',
        },
      ],
    });
  });

  const clears: ReadonlyArray<
    readonly [what: string, exit: number, cleared: boolean | null]
  > = [
    ['a refused clear', 1, false],
    ["a clear that isn't proved", 2, null],
  ];

  for (const [what, exit, cleared] of clears) {
    it(`should tell ${what} from the other results, and try once`, async () => {
      const fixture = await createFixture();
      await savePanes(fixture, [11]);
      await saveSession(fixture, 11, { name: 'Mx A', id: 's1', tokens: 5 });
      await onClear(fixture, 'Mx A', `echo 'Its line.'\nexit ${exit}\n`);

      const { code, err, json } = await prepare(fixture, ['Mx A', true]);

      expect({ code, err }).toEqual({ code: 1, err: '' });
      expect(json).toEqual({
        sessions: [
          {
            session: 'Mx A',
            ready: false,
            cleared,
            id: 's1',
            refused: 'Its line.',
          },
        ],
      });
      expect(await readCleared(fixture)).toBe('Mx A\n');
    });
  }

  it('should prepare the second session when the first is refused', async () => {
    const fixture = await createFixture();
    await savePanes(fixture, [11, 12]);
    await saveSession(fixture, 11, { name: 'Mx A', id: 's1', tokens: 5 });
    await saveSession(fixture, 12, { name: 'Mx B', id: 's2', tokens: 5 });
    await onClear(fixture, 'Mx A', 'exit 1\n');

    const { code, err, json } = await prepare(
      fixture,
      ['Mx A', true],
      ['Mx B', false],
    );

    expect({ code, err }).toEqual({ code: 1, err: '' });
    expect(json).toMatchObject({
      sessions: [
        { session: 'Mx A', ready: false },
        { session: 'Mx B', ready: true },
      ],
    });
  });

  const forms: ReadonlyArray<
    readonly [what: string, sessions: unknown, cause: string]
  > = [
    ['no clear', [{ session: 'Mx A' }], 'it has no field "clear"'],
    [
      'an unknown field',
      [{ session: 'Mx A', clear: true, message: 'x' }],
      'it has the unknown field "message"',
    ],
    ['no name', [{ session: '', clear: true }], '"session" is not a name'],
    ['a clear as text', [{ session: 'Mx A', clear: 'no' }], '"clear" is not'],
    [
      'a name given twice',
      [
        { session: 'Mx A', clear: true },
        { session: 'Mx A', clear: false },
      ],
      'Mx A is given twice',
    ],
  ];

  for (const [what, sessions, cause] of forms) {
    it(`should refuse the whole call with ${what}`, async () => {
      const fixture = await createFixture();

      const { code, out, err } = await run(fixture, [
        'prepare',
        JSON.stringify(sessions),
      ]);

      expect({ code, out }).toEqual({ code: 64, out: '' });
      expect(err).toContain(cause);
      expect(await readCleared(fixture)).toBe('');
    });
  }
});

/** Answers the reading of the issue or the pull request `number`. */
async function routeItem(
  fixture: Fixture,
  number: number,
  type: 'Issue' | 'PullRequest' = 'Issue',
  state = 'OPEN',
): Promise<void> {
  await route(
    fixture,
    `item-${number}`,
    `issueOrPullRequest\\(number: ${number}\\)`,
    repository({ item: { __typename: type, id: `content-${number}`, state } }),
  );
}

/** Answers the reading of the board, and each write to it. */
async function routeBoard(fixture: Fixture): Promise<void> {
  await route(fixture, 'board', 'ProjectV2SingleSelectField', {
    data: {
      repositoryOwner: {
        projectV2: {
          id: 'project-9',
          field: {
            id: 'field-9',
            options: ['Next', 'In progress', 'Done'].map((name, index) => ({
              id: `option-${index}`,
              name,
            })),
          },
        },
      },
    },
  });
  await route(fixture, 'board-add', 'addProjectV2ItemById', {
    data: { addProjectV2ItemById: { item: { id: 'item-9' } } },
  });
  await route(fixture, 'board-set', 'updateProjectV2ItemFieldValue', {
    data: {
      updateProjectV2ItemFieldValue: { projectV2Item: { id: 'item-9' } },
    },
  });
}

/** The variables of each write to the board, in order. */
async function readBoardWrites(
  fixture: Fixture,
): Promise<ReadonlyArray<readonly string[]>> {
  return (await readCalls(fixture))
    .filter((call) => call.includes('mutation'))
    .map((call) =>
      call.split('\n').filter((line) => /^[a-z]+=(?!mutation)/u.test(line)),
    );
}

describe('coordinator.sh start', () => {
  /** An origin, the open issues 5 and 6, and a slot that can take a unit. */
  async function createSlot(): Promise<Fixture> {
    const fixture = await createOrigin();
    await routeItem(fixture, 5);
    await routeItem(fixture, 6);
    await routeBoard(fixture);
    await route(fixture, 'comment', '^comment$', `${COMMENT}\n`);

    return fixture;
  }

  async function startUnits(
    fixture: Fixture,
    ...units: readonly Json[]
  ): Promise<Output> {
    return await read(fixture, ['start', JSON.stringify(units)]);
  }

  async function readComments(fixture: Fixture): Promise<readonly string[]> {
    return (await readCalls(fixture)).filter((call) =>
      call.startsWith('issue\ncomment\n'),
    );
  }

  /** Moves `origin`'s main on, unseen by the repository of the fixture. */
  async function moveMain(fixture: Fixture): Promise<string> {
    const before = await git(fixture.main, 'rev-parse', 'HEAD');
    const head = await commit(fixture, { 'src/new.ts': 'new\n' });
    await git(fixture.main, 'push', '-q', 'origin', 'main');
    await git(fixture.main, 'update-ref', 'refs/remotes/origin/main', before);

    return head;
  }

  it("should start the branch at origin's present main, comment on each issue and set it in progress", async () => {
    const fixture = await createSlot();
    const head = await moveMain(fixture);

    const { code, err, json } = await startUnits(fixture, {
      slot: 'x',
      branch: NEW,
      issues: [5, 6],
    });

    expect({ code, err }).toEqual({ code: 0, err: '' });
    expect(json).toEqual({
      units: [
        {
          slot: 'x',
          branch: NEW,
          started: true,
          head,
          issues: [
            { issue: 5, comment: COMMENT, board: true },
            { issue: 6, comment: COMMENT, board: true },
          ],
        },
      ],
    });
    expect(await git(fixture.slot, 'branch', '--show-current')).toBe(NEW);
    expect(await git(fixture.slot, 'rev-parse', 'HEAD')).toBe(head);
    expect(
      await git(
        fixture.slot,
        'for-each-ref',
        '--format=%(upstream)',
        `refs/heads/${NEW}`,
      ),
    ).toBe('');
    expect(await readComments(fixture)).toEqual(
      [5, 6].map(
        (issue) => `issue
comment
${issue}
--repo
ausginer/material-x
--body
Slot \`x\`, branch \`${NEW}\`, base \`main\`.

— COORDINATOR
`,
      ),
    );
    expect(await readBoardWrites(fixture)).toEqual(
      [5, 6].flatMap((issue) => [
        ['project=project-9', `content=content-${issue}`],
        [
          'project=project-9',
          'item=item-9',
          'field=field-9',
          'option=option-1',
        ],
      ]),
    );
  });

  it('should start from the base that the caller names', async () => {
    const fixture = await createSlot();
    await start(fixture, 1);
    const head = await commit(fixture, { 'src/a.ts': 'new\n' });
    await push(fixture, 1);

    const { code, json } = await startUnits(fixture, {
      slot: 'x',
      branch: NEW,
      issues: [5],
      base: 'branch-1',
    });

    expect(code).toBe(0);
    expect(json).toMatchObject({ units: [{ started: true, head }] });
    expect((await readComments(fixture))[0]).toContain('base `branch-1`.');
  });

  it('should start a unit without an issue when the list is empty', async () => {
    const fixture = await createSlot();

    const { code, json } = await startUnits(fixture, {
      slot: 'x',
      branch: NEW,
      issues: [],
    });

    expect(code).toBe(0);
    expect(json).toMatchObject({ units: [{ started: true, issues: [] }] });
    expect(await countCalls(fixture)).toBe(0);
  });

  const refusals: ReadonlyArray<
    readonly [
      what: string,
      arrange: (fixture: Fixture) => Promise<unknown>,
      unit: Json,
      refused: string,
    ]
  > = [
    [
      'a changed file',
      async ({ slot }) => await writeFile(join(slot, '.gitignore'), 'x\n'),
      {},
      'the slot has changed or untracked files: 1',
    ],
    [
      'an untracked file',
      async ({ slot }) => await writeFile(join(slot, 'new'), 'x\n'),
      {},
      'the slot has changed or untracked files: 1',
    ],
    [
      "a head that origin doesn't have",
      async ({ slot }) =>
        await git(slot, 'commit', '-q', '--allow-empty', '-m', 'own'),
      {},
      'is on no branch of origin',
    ],
    [
      'the main checkout',
      async () => {},
      { slot: 'main' },
      'the main checkout is no slot',
    ],
    ['an unknown slot', async () => {}, { slot: 'y' }, 'there is no slot y'],
    [
      'a worktree elsewhere with the name of a slot',
      async ({ main }) =>
        await git(
          main,
          'worktree',
          'add',
          '-q',
          '--detach',
          join(main, '../scratch/y'),
        ),
      { slot: 'y' },
      'there is no slot y',
    ],
    [
      'a branch that exists only here',
      async ({ main }) => await git(main, 'branch', 'here'),
      { branch: 'here' },
      'the branch here exists here',
    ],
    [
      'a branch that exists only on origin',
      async ({ main }) => {
        await git(main, 'push', '-q', 'origin', 'main:refs/heads/there');
        await git(main, 'update-ref', '-d', 'refs/remotes/origin/there');
      },
      { branch: 'there' },
      'origin has or had the branch there',
    ],
    ['an unknown base', async () => {}, { base: 'nowhere' }, 'nowhere'],
    [
      'a base that origin has lost',
      async ({ main }) => {
        await git(main, 'push', '-q', 'origin', 'main:refs/heads/lost');
        await git(join(main, '../origin.git'), 'branch', '-D', 'lost');
      },
      { base: 'lost' },
      'lost',
    ],
    [
      'a closed issue',
      async (fixture) => await routeItem(fixture, 6, 'Issue', 'CLOSED'),
      { issues: [5, 6] },
      '#6 is closed',
    ],
    [
      'a pull request in place of an issue',
      async (fixture) => await routeItem(fixture, 6, 'PullRequest'),
      { issues: [6] },
      '#6 is a pull request',
    ],
    [
      "an issue that can't be read",
      async () => {},
      { issues: [7] },
      "a condition couldn't be read: gh failed",
    ],
  ];

  for (const [what, arrange, unit, refused] of refusals) {
    it(`should refuse ${what}, and leave the slot and GitHub as they are`, async () => {
      const fixture = await createSlot();
      await arrange(fixture);
      const head = await git(fixture.slot, 'rev-parse', 'HEAD');

      const { code, err, json } = await startUnits(fixture, {
        slot: 'x',
        branch: NEW,
        issues: [5],
        ...unit,
      });

      expect({ code, err }).toEqual({ code: 1, err: '' });
      expect(json).toEqual({
        units: [
          {
            slot: 'x',
            branch: NEW,
            ...(unit['slot'] ? { slot: unit['slot'] } : {}),
            ...(unit['branch'] ? { branch: unit['branch'] } : {}),
            started: false,
            refused: [expect.stringContaining(refused)],
          },
        ],
      });
      expect(await git(fixture.slot, 'branch', '--show-current')).toBe('slot');
      expect(await git(fixture.slot, 'rev-parse', 'HEAD')).toBe(head);
      expect(await readComments(fixture)).toEqual([]);
      expect(await readBoardWrites(fixture)).toEqual([]);
    });
  }

  it('should start the second unit when the first is refused', async () => {
    const fixture = await createSlot();
    await git(
      fixture.main,
      'worktree',
      'add',
      '-q',
      '--detach',
      join(fixture.main, '../worktrees/y'),
    );

    const { code, json } = await startUnits(
      fixture,
      { slot: 'x', branch: 'main', issues: [5] },
      { slot: 'y', branch: NEW, issues: [6] },
    );

    expect(code).toBe(1);
    expect(json).toMatchObject({
      units: [
        { slot: 'x', started: false },
        { slot: 'y', started: true },
      ],
    });
  });

  it('should refuse every unit when the fetch fails', async () => {
    const fixture = await createSlot();
    await rm(join(fixture.main, '../origin.git'), { recursive: true });

    const { code, json } = await startUnits(fixture, {
      slot: 'x',
      branch: NEW,
      issues: [],
    });

    expect(code).toBe(1);
    expect(json).toMatchObject({
      units: [
        {
          started: false,
          refused: [
            expect.stringMatching(/^origin couldn't be fetched: /u) as unknown,
          ],
        },
      ],
    });
  });

  it('should say that the slot has switched when the comment fails, and still set the status', async () => {
    const fixture = await createSlot();
    await routeFailure(fixture, 'a-comment', '^comment$', 'gh: HTTP 502');

    const { code, err, json } = await startUnits(fixture, {
      slot: 'x',
      branch: NEW,
      issues: [5],
    });

    expect({ code, err }).toEqual({ code: 1, err: '' });
    expect(json).toMatchObject({
      units: [
        { started: true, issues: [{ issue: 5, comment: null, board: true }] },
      ],
    });
    expect(await git(fixture.slot, 'branch', '--show-current')).toBe(NEW);
    expect(await readBoardWrites(fixture)).toHaveLength(2);
  });

  it('should say that the status is not set when the board fails', async () => {
    const fixture = await createSlot();
    await routeFailure(
      fixture,
      'a-board',
      'ProjectV2SingleSelectField',
      'gh: HTTP 502',
    );

    const { code, json } = await startUnits(fixture, {
      slot: 'x',
      branch: NEW,
      issues: [5],
    });

    expect(code).toBe(1);
    expect(json).toMatchObject({
      units: [
        {
          started: true,
          issues: [{ issue: 5, comment: COMMENT, board: false }],
        },
      ],
    });
  });

  const unit = { slot: 'x', branch: NEW, issues: [5] };
  const forms: ReadonlyArray<
    readonly [what: string, units: unknown, cause: string]
  > = [
    [
      'no list of issues',
      [{ slot: 'x', branch: NEW }],
      'it has no field "issues"',
    ],
    [
      'an issue as text',
      [{ ...unit, issues: ['5'] }],
      '"issues" is not a list',
    ],
    [
      'an issue given twice',
      [{ ...unit, issues: [5, 5] }],
      '"issues" is not a list',
    ],
    ['an unknown field', [{ ...unit, from: 'main' }], 'unknown field "from"'],
    [
      'a slot given twice',
      [unit, { ...unit, branch: 'other' }],
      'the slot x is given twice',
    ],
    [
      'a branch given twice',
      [unit, { ...unit, slot: 'y' }],
      `the branch ${NEW} is given twice`,
    ],
    [
      "a name that git doesn't take",
      [{ ...unit, branch: 'a..b' }],
      '"a..b" is not a name of a branch',
    ],
    [
      'a name that git would expand',
      [{ ...unit, base: '@{-1}' }],
      '"@{-1}" is not a name of a branch',
    ],
  ];

  for (const [what, units, cause] of forms) {
    it(`should refuse the whole call with ${what}`, async () => {
      const fixture = await createSlot();
      // `@{-1}` names the branch before the last switch.
      await git(fixture.slot, 'switch', '-q', '-c', 'second');

      const { code, out, err } = await run(fixture, [
        'start',
        JSON.stringify(units),
      ]);

      expect({ code, out }).toEqual({ code: 64, out: '' });
      expect(err).toContain(cause);
      expect(await countCalls(fixture)).toBe(0);
      expect(await git(fixture.slot, 'branch', '--show-current')).toBe(
        'second',
      );
    });
  }
});

describe('coordinator.sh board', () => {
  async function setItems(
    fixture: Fixture,
    ...items: ReadonlyArray<readonly [item: number, status: string]>
  ): Promise<Output> {
    return await read(fixture, [
      'board',
      JSON.stringify(items.map(([item, status]) => ({ item, status }))),
    ]);
  }

  it("should set the status by its name with the board's own ids, for an issue and a pull request", async () => {
    const fixture = await createFixture();
    await routeBoard(fixture);
    await routeItem(fixture, 5);
    await routeItem(fixture, 6, 'PullRequest');

    const { code, err, json } = await setItems(
      fixture,
      [5, 'Next'],
      [6, 'In progress'],
    );

    expect({ code, err }).toEqual({ code: 0, err: '' });
    expect(json).toEqual({
      items: [
        { item: 5, set: true },
        { item: 6, set: true },
      ],
    });
    // The first write of each adds the item, or finds the one that is there.
    expect(await readBoardWrites(fixture)).toEqual([
      ['project=project-9', 'content=content-5'],
      ['project=project-9', 'item=item-9', 'field=field-9', 'option=option-0'],
      ['project=project-9', 'content=content-6'],
      ['project=project-9', 'item=item-9', 'field=field-9', 'option=option-1'],
    ]);
  });

  it('should refuse what it cannot set without a write, and set the other item', async () => {
    const fixture = await createFixture();
    await routeBoard(fixture);
    await routeItem(fixture, 1);
    await routeItem(fixture, 2);
    await routeItem(fixture, 3, 'Issue', 'CLOSED');
    await routeItem(fixture, 4, 'PullRequest', 'MERGED');
    await routeItem(fixture, 6);
    await routeFailure(
      fixture,
      'item-5',
      'issueOrPullRequest\\(number: 5\\)',
      'gh: Could not resolve to an issue',
    );

    const { code, err, json } = await setItems(
      fixture,
      [1, 'Done'],
      [2, 'next'],
      [3, 'Next'],
      [4, 'Next'],
      [5, 'Next'],
      [6, 'Next'],
    );

    expect({ code, err }).toEqual({ code: 1, err: '' });
    expect(json).toEqual({
      items: [
        [1, "only the project's workflows set Done"],
        [2, 'no status "next", only "Next", "In progress", "Done"'],
        [3, 'it is closed'],
        [4, 'it is merged'],
        [5, 'Could not resolve to an issue'],
        [6, null],
      ].map(([item, refused]) =>
        refused === null
          ? { item, set: true }
          : {
              item,
              set: false,
              refused: expect.stringContaining(refused as string) as unknown,
            },
      ),
    });
    expect(await readBoardWrites(fixture)).toEqual([
      ['project=project-9', 'content=content-6'],
      ['project=project-9', 'item=item-9', 'field=field-9', 'option=option-0'],
    ]);
  });

  it('should refuse every item when the board cannot be read', async () => {
    const fixture = await createFixture();

    const { code, json } = await setItems(fixture, [5, 'Next']);

    expect(code).toBe(1);
    expect(json).toEqual({
      items: [
        {
          item: 5,
          set: false,
          refused: expect.stringMatching(
            /^the board couldn't be read: /u,
          ) as unknown,
        },
      ],
    });
  });

  it('should refuse a call of a wrong form before it reads anything', async () => {
    const fixture = await createFixture();

    const results = await Promise.all(
      [
        [{ item: '5', status: 'Next' }],
        [{ item: 5 }],
        [
          { item: 5, status: 'Next' },
          { item: 5, status: 'Queued' },
        ],
      ].map(
        async (items) => await run(fixture, ['board', JSON.stringify(items)]),
      ),
    );

    expect(results.map(({ code }) => code)).toEqual([64, 64, 64]);
    expect(await countCalls(fixture)).toBe(0);
  });
});

describe('coordinator.sh push', () => {
  type Branch = Readonly<{
    fixture: Fixture;
    /** The open pull request of `branch-1`, at the pushed head. */
    node: Node;
    /** A commit after the pushed head. */
    next: string;
  }>;

  async function createBranch(): Promise<Branch> {
    const fixture = await createOrigin();
    const node = await propose(fixture, 1, { 'src/a.ts': 'new\n' });
    const next = await commit(fixture, { 'src/a.ts': 'newer\n' });

    return { fixture, node, next };
  }

  async function pushTo(fixture: Fixture, commitId: string): Promise<Output> {
    return await read(fixture, ['push', 'branch-1', commitId]);
  }

  async function readRemote({ main }: Fixture): Promise<string> {
    return await git(
      join(main, '../origin.git'),
      'rev-parse',
      'refs/heads/branch-1',
    );
  }

  function list(...nodes: readonly Node[]): unknown {
    return repository({ open: page(nodes) });
  }

  it('should push after verify has passed on the pushed head, and not before', async () => {
    const { fixture, node, next } = await createBranch();
    await save(fixture, [
      list({ ...node, checks: PASSED.slice(0, 3) }),
      list(node),
    ]);
    const release = await hold(fixture, 2);
    const result = pushTo(fixture, next);
    await called(fixture, 2);
    const before = await readRemote(fixture);
    await release();

    const { code, err, json } = await result;

    expect(before).toBe(node.head);
    expect({ code, err }).toEqual({ code: 0, err: '' });
    expect(json).toEqual({
      branch: 'branch-1',
      commit: next,
      pushed: true,
      verify: `${URL}1`,
    });
    expect(await readRemote(fixture)).toBe(next);
  });

  it('should push nothing the second time, and succeed', async () => {
    const { fixture, node, next } = await createBranch();
    await save(fixture, [list(node)]);
    await pushTo(fixture, next);

    const { code, json } = await pushTo(fixture, next);

    expect(code).toBe(0);
    expect(json).toMatchObject({ pushed: true, verify: null });
    expect(await countCalls(fixture)).toBe(1);
  });

  it('should wait for the run of a head that moves while it waits', async () => {
    const { fixture, node, next } = await createBranch();
    const last = await commit(fixture, { 'src/a.ts': 'newest\n' });
    await save(fixture, [
      list({ ...node, checks: PASSED.slice(0, 3) }),
      // GitHub's list has the old head, whose run passed.
      list(node),
      list({ ...node, head: next, checks: PASSED.slice(0, 3) }),
      list({
        ...node,
        head: next,
        checks: PASSED.map((check) => ({ ...check, run: 2 })),
      }),
    ]);
    const release = await hold(fixture, 1);
    const result = pushTo(fixture, last);
    await called(fixture, 1);
    await git(
      fixture.main,
      'push',
      '-q',
      'origin',
      `${next}:refs/heads/branch-1`,
    );
    await release();

    const { code, json } = await result;

    expect(code).toBe(0);
    expect(json).toMatchObject({ pushed: true, verify: `${URL}2` });
    expect(await countCalls(fixture)).toBe(4);
    expect(await readRemote(fixture)).toBe(last);
  });

  it('should not push over a head that lands after the last reading of the branch', async () => {
    const { fixture, node, next } = await createBranch();
    const last = await commit(fixture, { 'src/a.ts': 'newest\n' });
    await save(fixture, [
      list(node),
      list({ ...node, head: next, checks: PASSED.slice(0, 3) }),
      list({
        ...node,
        head: next,
        checks: PASSED.map((check) => ({ ...check, run: 2 })),
      }),
    ]);
    const release = await hold(fixture, 1);
    const result = pushTo(fixture, last);
    await called(fixture, 1);
    await git(
      fixture.main,
      'push',
      '-q',
      'origin',
      `${next}:refs/heads/branch-1`,
    );
    await release();

    const { code, err, json } = await result;

    expect({ code, err }).toEqual({ code: 0, err: '' });
    expect(json).toMatchObject({ pushed: true, verify: `${URL}2` });
    expect(await countCalls(fixture)).toBe(3);
    expect(await readRemote(fixture)).toBe(last);
  });

  it('should say why origin refused the push when the head has not moved', async () => {
    const { fixture, node, next } = await createBranch();
    await writeFile(
      join(fixture.main, '../origin.git/hooks/pre-receive'),
      "#!/usr/bin/env sh\necho 'not today' >&2\nexit 1\n",
      { mode: 0o755 },
    );
    await save(fixture, [list(node)]);

    const { code, json } = await pushTo(fixture, next);

    expect(code).toBe(1);
    expect(json).toMatchObject({
      pushed: false,
      refused: [expect.stringContaining('not today') as unknown],
    });
    expect(await readRemote(fixture)).toBe(node.head);
  });

  it('should wait for a run that is pending in more than 10 readings', async () => {
    const { fixture, node, next } = await createBranch();
    await save(fixture, [
      ...Array.from({ length: 12 }, () =>
        list({ ...node, checks: PASSED.slice(0, 3) }),
      ),
      list(node),
    ]);

    const { code, json } = await pushTo(fixture, next);

    expect(code).toBe(0);
    expect(json).toMatchObject({ pushed: true, verify: `${URL}1` });
    expect(await countCalls(fixture)).toBe(13);
  });

  const refusals: ReadonlyArray<
    readonly [what: string, fields: Partial<Node> | null, refused: string]
  > = [
    [
      'verify failed',
      { checks: failed() },
      'verify on the pushed head: failed, webkit',
    ],
    [
      'verify was cancelled',
      {
        checks: [
          { name: 'static', conclusion: 'CANCELLED', id: 1 },
          { name: 'verify', conclusion: 'CANCELLED', id: 2 },
        ],
      },
      'verify on the pushed head: cancelled, static',
    ],
    [
      'verify has no run in 10 readings',
      { checks: [] },
      'verify on the pushed head: none',
    ],
    ['the pull request is armed', { autoMerge: true }, 'is armed'],
    [
      'the queue holds the pull request',
      { queue: { position: 1, state: 'QUEUED' } },
      'the merge queue holds',
    ],
    ['no pull request is open', null, 'no open pull request'],
    [
      "only a fork's pull request has the branch's name",
      { fork: true },
      'no open pull request',
    ],
  ];

  for (const [what, fields, refused] of refusals) {
    it(`should push nothing when ${what}`, async () => {
      const { fixture, node, next } = await createBranch();
      const open =
        fields === null ? [] : [{ ...node, ...fields, branch: 'branch-1' }];
      await save(
        fixture,
        Array.from({ length: 10 }, () => list(...open)),
      );

      const { code, err, json } = await pushTo(fixture, next);

      expect({ code, err }).toEqual({ code: 1, err: '' });
      expect(json).toEqual({
        branch: 'branch-1',
        commit: next,
        pushed: false,
        refused: [expect.stringContaining(refused)],
      });
      expect(await readRemote(fixture)).toBe(node.head);
    });
  }

  it("should push nothing when the commit doesn't have the pushed head in its history", async () => {
    const { fixture, node } = await createBranch();
    await start(fixture, 2);
    const other = await commit(fixture, { 'src/b.ts': 'other\n' });
    await save(fixture, [list(node)]);

    const { code, json } = await pushTo(fixture, other);

    expect(code).toBe(1);
    expect(json['refused']).toEqual([
      `the commit doesn't have the pushed head ${node.head!} in its history`,
    ]);
    expect(await readRemote(fixture)).toBe(node.head);
  });

  it('should refuse a commit that the repository does not have', async () => {
    const { fixture } = await createBranch();

    const { code, json } = await pushTo(fixture, SHA);

    expect(code).toBe(1);
    expect(json['refused']).toEqual([
      "this repository doesn't have the commit",
    ]);
  });

  it("should fail with gh's message after 10 failed readings in a row", async () => {
    const { fixture, next } = await createBranch();

    const { code, out, err } = await run(fixture, ['push', 'branch-1', next]);

    expect({ code, out }).toEqual({ code: 1, out: '' });
    expect(err).toContain('gh: no saved answer');
    expect(await countCalls(fixture)).toBe(10);
  });

  const forms: ReadonlyArray<
    readonly [what: string, branch: string, commitId: string, cause: string]
  > = [
    ['main', 'main', SHA, 'main takes no push'],
    ['a short SHA', 'branch-1', 'a1b2c3d', 'not a full SHA'],
    ["a name that git doesn't take", 'a..b', SHA, 'not a name of a branch'],
  ];

  for (const [what, branch, commitId, cause] of forms) {
    it(`should refuse ${what}`, async () => {
      const fixture = await createFixture();

      const { code, out, err } = await run(fixture, ['push', branch, commitId]);

      expect({ code, out }).toEqual({ code: 64, out: '' });
      expect(err).toContain(cause);
      expect(await countCalls(fixture)).toBe(0);
    });
  }
});

describe('coordinator.sh failures', () => {
  type Job = Readonly<{
    id: number;
    name: string;
    conclusion?: string | null;
    annotations?: readonly unknown[];
    /** The log's lines, or `null` when GitHub has none. */
    log?: readonly string[] | null;
  }>;

  const EXIT = annotate('', 'Process completed with exit code 1.', '.github');
  const TITLE = '[site/webkit] tests/a.test.ts > A > should [x] y';

  /** An annotation as GitHub gives it. */
  function annotate(
    title: string,
    message: string,
    path = 'tests/a.test.ts',
    level = 'failure',
  ): unknown {
    return {
      path,
      // eslint-disable-next-line camelcase -- GitHub's own name for the field
      start_line: 7,
      // eslint-disable-next-line camelcase -- GitHub's own name for the field
      annotation_level: level,
      title,
      message,
    };
  }

  /** A log's text as GitHub stores it, with a time stamp before each line. */
  function toLog(lines: readonly string[]): string {
    return `\u{FEFF}${lines
      .map((line) => `2026-12-15T13:52:51.7283462Z ${line}\n`)
      .join('')}`;
  }

  async function routeRun(
    fixture: Fixture,
    jobs: readonly Job[],
    status = 'completed',
  ): Promise<void> {
    await route(fixture, 'run', 'actions/runs/1$', {
      html_url: `${URL}1`,
      status,
    });
    await route(fixture, 'jobs', 'actions/runs/1/jobs', [
      {
        jobs: jobs.map(({ id, name, conclusion = 'failure' }) => ({
          id,
          name,
          conclusion,
          steps: [
            { name: 'Checkout', conclusion: 'success' },
            { name: `Run ${name}`, conclusion },
            { name: 'Upload', conclusion: 'skipped' },
          ],
        })),
      },
    ]);

    for (const { id, annotations = [EXIT], log = [] } of jobs) {
      // oxlint-disable-next-line no-await-in-loop
      await route(fixture, `annotations-${id}`, `check-runs/${id}/`, [
        annotations,
      ]);
      const pattern = `jobs/${id}/logs`;

      if (log) {
        // oxlint-disable-next-line no-await-in-loop
        await route(fixture, `log-${id}`, pattern, toLog(log));
      } else {
        // oxlint-disable-next-line no-await-in-loop
        await routeFailure(
          fixture,
          `log-${id}`,
          pattern,
          'gh: Not Found (HTTP 404)',
        );
      }
    }
  }

  /** The failed jobs that the command reads in the run. */
  async function readJobs(
    fixture: Fixture,
    run_ = '1',
  ): Promise<readonly Json[]> {
    const { code, err, json } = await read(fixture, ['failures', run_]);

    expect({ code, err }).toEqual({ code: 0, err: '' });

    return (
      json['runs'] as ReadonlyArray<Readonly<{ jobs: readonly Json[] }>>
    )[0]!.jobs;
  }

  const FAIL = '\u{1B}[41m\u{1B}[1m FAIL \u{1B}[22m\u{1B}[49m';

  it('should give the title, the place and the message of an annotation, and no other', async () => {
    const fixture = await createFixture();
    await routeRun(fixture, [
      { id: 10, name: 'static', conclusion: 'success' },
      {
        id: 11,
        name: 'webkit',
        annotations: [
          EXIT,
          annotate(TITLE, 'AssertionError: no\n\n'),
          annotate('', 'A note.', 'tests/a.test.ts', 'notice'),
          annotate('', 'A warning.', 'tests/a.test.ts', 'warning'),
        ],
      },
      { id: 12, name: 'verify' },
    ]);

    const jobs = await readJobs(fixture, `${URL}1`);

    expect(jobs).toEqual([
      {
        job: 'webkit',
        conclusion: 'failure',
        step: 'Run webkit',
        failures: [
          {
            title: TITLE,
            path: 'tests/a.test.ts',
            line: 7,
            message: 'AssertionError: no',
          },
        ],
        tail: null,
        log: expect.stringMatching(/\/11\.log$/u) as unknown,
      },
    ]);
  });

  it('should add a FAIL line that no annotation names, with its text', async () => {
    const fixture = await createFixture();
    await routeRun(fixture, [
      {
        id: 11,
        name: 'webkit',
        annotations: [EXIT, annotate(TITLE, 'AssertionError: no')],
        log: [
          'CC_FAIL_ON_ERROR: true',
          `${FAIL}  site/webkit  tests/b.test.ts > B > should read`,
          'Error: ENOENT: no such file',
          '',
          `${FAIL}  site/webkit  tests/a.test.ts > A > should [x] y`,
          '##[error]AssertionError: no',
          `${FAIL}  site/webkit  tests/c.test.ts > C > should write`,
          'Error: EACCES',
          '##[error]Process completed with exit code 1.',
          'Cleaning up',
        ],
      },
    ]);

    const [job] = await readJobs(fixture);

    expect(job!['failures']).toEqual([
      expect.objectContaining({ title: TITLE }),
      {
        title: 'FAIL   site/webkit  tests/b.test.ts > B > should read',
        path: null,
        line: null,
        message: 'Error: ENOENT: no such file',
      },
      {
        title: 'FAIL   site/webkit  tests/c.test.ts > C > should write',
        path: null,
        line: null,
        message: 'Error: EACCES',
      },
    ]);
  });

  it("should give the last 40 lines of the failed step when nothing names a failure, and GitHub's sentence for a job that ran out of time", async () => {
    const fixture = await createFixture();
    const lines = Array.from({ length: 50 }, (_, index) => `line ${index}`);
    await routeRun(fixture, [
      {
        id: 11,
        name: 'static',
        log: [
          ...lines,
          '##[error]Process completed with exit code 1.',
          'Cleaning up',
        ],
      },
      {
        id: 12,
        name: 'webkit',
        conclusion: 'cancelled',
        annotations: [
          annotate('', 'The job has exceeded the maximum time', '.github'),
        ],
      },
    ]);

    const [formatting, late] = await readJobs(fixture);

    expect(formatting).toMatchObject({
      failures: [],
      tail: lines.slice(-40).join('\n'),
    });
    expect(late).toMatchObject({
      conclusion: 'cancelled',
      failures: [
        {
          title: null,
          path: null,
          line: null,
          message: 'The job has exceeded the maximum time',
        },
      ],
      tail: null,
    });
  });

  it('should save the log without time stamps and color codes, with every other line', async () => {
    const fixture = await createFixture();
    await routeRun(fixture, [
      {
        id: 11,
        name: 'static',
        log: [
          'DragFault: on purpose',
          '',
          '\u{1B}[36;1mblue\u{1B}[0m [1m] 2026-12-15T13:52:51.7283462Z',
        ],
      },
    ]);

    const [job] = await readJobs(fixture);

    expect(await readFile(job!['log'] as string, 'utf8')).toBe(
      'DragFault: on purpose\n\nblue [1m] 2026-12-15T13:52:51.7283462Z\n',
    );
  });

  it('should give no log when GitHub has none, and fail when it cannot be read', async () => {
    const fixture = await createFixture();
    await routeRun(fixture, [{ id: 11, name: 'static', log: null }]);

    const [job] = await readJobs(fixture);
    await routeFailure(
      fixture,
      'log-11',
      'jobs/11/logs',
      'gh: Bad Gateway (HTTP 502)',
    );
    const { code, out, err } = await run(fixture, ['failures', '1']);

    expect(job).toMatchObject({ failures: [], tail: null, log: null });
    expect({ code, out }).toEqual({ code: 1, out: '' });
    expect(err).toContain('HTTP 502');
  });

  it('should read the failed jobs of a run that is not finished, and the verdict when no other job failed', async () => {
    const fixture = await createFixture();
    await routeRun(
      fixture,
      [
        { id: 11, name: 'webkit', conclusion: null },
        { id: 12, name: 'verify' },
      ],
      'in_progress',
    );

    const { json } = await read(fixture, ['failures', '1']);

    expect(json).toMatchObject({
      runs: [{ run: `${URL}1`, finished: false, jobs: [{ job: 'verify' }] }],
    });
  });

  it("should refuse what is neither a run's number nor its URL", async () => {
    const fixture = await createFixture();

    const results = await Promise.all(
      ['x', `${URL}1/job/2`, 'https://example.com/actions/runs/1'].map(
        async (argument) => await run(fixture, ['failures', '1', argument]),
      ),
    );

    expect(results.map(({ code }) => code)).toEqual([64, 64, 64]);
    expect(await countCalls(fixture)).toBe(0);
  });
});
