import { execFile } from 'node:child_process';
import {
  chmod,
  copyFile,
  mkdir,
  mkdtemp,
  readFile,
  rm,
  writeFile,
} from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

const CLEAR = join(import.meta.dirname, 'clear-session.sh');

/** Screens that a live session drew, each with the cursor in its first line. */
const SCREENS = join(
  import.meta.dirname,
  '../.plan/session-clear-1/checks/screens',
);

/**
 * Answers from the files beside it:
 *
 * - `panes` has a line `id|pid|session name` for each pane, and the asked
 *   format is applied to it;
 * - `screens/` has the screens in the order of the readings, and the last one
 *   stays;
 * - `keys` gets the arguments of each `send-keys`. Then `typed.sh` or
 *   `enter.sh` runs, if it exists, as the session's answer to the keys.
 */
const STUB_TMUX = `#!/usr/bin/env sh
[ "$1 $2" = '-L mx' ] || exit 9
shift 2
cd "$(dirname "$0")"
case "$1" in
  list-panes)
    while IFS='|' read -r id pid name; do
      printf '%s\\n' "$4" | sed -e "s/#{pane_id}/$id/" \\
        -e "s/#{pane_pid}/$pid/" -e "s/#{session_name}/$name/"
    done < panes
    ;;
  display-message)
    set -- screens/*
    cat "$1"
    [ $# -eq 1 ] || rm "$1"
    ;;
  send-keys)
    shift
    printf '%s\\n' "$*" >> keys
    case "$*" in
      *Enter) answer=./enter.sh ;;
      *) answer=./typed.sh ;;
    esac
    [ ! -f "$answer" ] || sh "$answer"
    ;;
esac
`;

/** Lets the time limits of the script pass at once. */
const STUB_SLEEP = '#!/usr/bin/env sh\nexit 0\n';

const NAME = 'Mx Implementer B';
const TYPE_CLEAR = '-l -t %1 /clear';
const PRESS_ENTER = '-t %1 Enter';

type Run = Readonly<{
  code: number;
  stdout: string;
  /** The arguments of each `send-keys`. */
  keys: readonly string[];
}>;

/** A session file's fields. A test drops one by setting it to `undefined`. */
type Session = Readonly<{
  name?: string;
  status?: string;
  sessionId?: string;
  /** Only a session that moved to the background has it. */
  parkedJobId?: string;
}>;

const READY: Session = { name: NAME, status: 'idle', sessionId: 'before' };

let scratch: string;
/** Holds the stubs and the files that they read and write. */
let bin: string;
/** The `sessions` directory of the scratch `CLAUDE_CONFIG_DIR`. */
let sessions: string;

/** A saved screen, with `session` in place of the name of the probe's session. */
async function screen(name: string, session = NAME): Promise<string> {
  const text = await readFile(join(SCREENS, `${name}.txt`), 'utf8');
  return text.replace(/Mx (?:Probe [XY]|Throwaway C)(?= ─)/u, session);
}

/** Makes the next readings return `screens`, and then the last one. */
async function show(
  screens: readonly string[],
  directory = 'screens',
): Promise<void> {
  await rm(join(bin, directory), { recursive: true, force: true });
  await mkdir(join(bin, directory));
  await Promise.all(
    screens.map(
      async (text, index) =>
        await writeFile(join(bin, directory, String(index)), text),
    ),
  );
}

async function writeSession(
  fields: Session,
  path = join(sessions, '101.json'),
): Promise<void> {
  await writeFile(path, JSON.stringify(fields));
}

async function writePanes(...lines: readonly string[]): Promise<void> {
  await writeFile(join(bin, 'panes'), `${lines.join('\n')}\n`);
}

/** After `/clear` is typed, the session shows `screens` and has `fields`. */
async function answerTyped(
  screens: readonly string[],
  fields: Session = READY,
): Promise<void> {
  await show(screens, 'typed-screens');
  await writeSession(fields, join(bin, 'typed.json'));
  await writeFile(
    join(bin, 'typed.sh'),
    `rm -r screens && mv typed-screens screens && mv typed.json '${sessions}/101.json'\n`,
  );
}

/** After Enter, the session file has the text `json`. */
async function answerEnter(json: string): Promise<void> {
  await writeFile(join(bin, 'enter.json'), json);
  await writeFile(
    join(bin, 'enter.sh'),
    `mv enter.json '${sessions}/101.json'\n`,
  );
}

/** An idle session `name` with an empty input, which answers /clear and Enter. */
async function prepare(name: string, tmuxName = name): Promise<void> {
  const fields = { ...READY, name };
  await writePanes(`%1|101|${tmuxName}`);
  await writeSession(fields);
  await show([await screen('empty', name)]);
  await answerTyped([await screen('typed-clear', name)], fields);
  await answerEnter(JSON.stringify({ ...fields, sessionId: 'after' }));
}

async function clear(
  args: readonly string[] = [NAME],
  agent?: string,
): Promise<Run> {
  const { code, stdout } = await new Promise<Omit<Run, 'keys'>>((resolve) => {
    execFile(
      CLEAR,
      args,
      {
        env: {
          ...process.env,
          CLAUDE_CODE_AGENT: agent,
          CLAUDE_CONFIG_DIR: scratch,
          PATH: `${bin}:${process.env['PATH']}`,
        },
      },
      (error, output) => {
        resolve({ code: error ? Number(error.code) : 0, stdout: output });
      },
    );
  });
  const keys = await readFile(join(bin, 'keys'), 'utf8').catch(() => '');
  return { code, stdout, keys: keys.split('\n').filter(Boolean) };
}

function expectRefusal(run: Run): void {
  expect(run.keys).toEqual([]);
  expect(run.code).toBe(1);
  expect(run.stdout).toMatch(/^Refused, nothing typed: .+\n$/u);
}

beforeEach(async () => {
  scratch = await mkdtemp(join(tmpdir(), 'clear-session-'));
  bin = join(scratch, 'bin');
  sessions = join(scratch, 'sessions');
  await mkdir(bin);
  await mkdir(sessions);
  await writeFile(join(bin, 'tmux'), STUB_TMUX);
  await writeFile(join(bin, 'sleep'), STUB_SLEEP);
  await chmod(join(bin, 'tmux'), 0o755);
  await chmod(join(bin, 'sleep'), 0o755);
  await prepare(NAME);
});

afterEach(async () => {
  await rm(scratch, { recursive: true, force: true });
});

describe('clear-session', () => {
  describe('a ready session', () => {
    it.each(['empty', 'placeholder'])(
      'should type /clear and Enter on the %s screen',
      async (name) => {
        await show([await screen(name)]);
        const run = await clear();
        expect(run.keys).toEqual([TYPE_CLEAR, PRESS_ENTER]);
        expect(run.stdout).toBe(
          `Cleared ${NAME}: session before is now after.\n`,
        );
        expect(run.code).toBe(0);
      },
    );

    it('should press only Enter when the input has /clear', async () => {
      await show([await screen('typed-clear')]);
      const run = await clear();
      expect(run.keys).toEqual([PRESS_ENTER]);
      expect(run.code).toBe(0);
    });
  });

  describe('a session that is not ready', () => {
    it.each(['busy', 'waiting', 'shell', 'resting', undefined])(
      'should refuse the status %s with an empty input',
      async (status) => {
        await writeSession({ ...READY, status });
        expectRefusal(await clear());
      },
    );

    it.each(['draft', 'two-line-draft', 'shell-mode', 'permission-prompt'])(
      'should refuse the %s screen with the status idle',
      async (name) => {
        await show([await screen(name)]);
        expectRefusal(await clear());
      },
    );

    // The rule below the box is the one sign that the draft goes on.
    it('should refuse a draft whose first line is empty', async () => {
      await show([await screen('empty-first-line')]);
      expectRefusal(await clear());
    });

    it('should refuse an input of spaces', async () => {
      const empty = await screen('empty');
      await show([empty.replace(/^0 1 2 /u, '0 1 5 ')]);
      expectRefusal(await clear());
    });

    it('should refuse a hidden cursor', async () => {
      const empty = await screen('empty');
      await show([empty.replace(/^0 1 /u, '0 0 ')]);
      expectRefusal(await clear());
    });

    it('should refuse an input line without the prompt sign', async () => {
      const empty = await screen('empty');
      await show([empty.replace(/❯(?=.\n)/u, ' ')]);
      expectRefusal(await clear());
    });

    it('should refuse a session that moved to the background', async () => {
      await writeSession({ ...READY, parkedJobId: 'e7dfac11' });
      expectRefusal(await clear());
    });

    it.each(['other-session', 'subagent-view'])(
      'should refuse the %s screen in the pane of the asked session',
      async (name) => {
        await show([await screen(name)]);
        expectRefusal(await clear());
      },
    );

    it.each([
      ['Mx Reviewer', 'Mx Reviewer B'],
      ['Mx Reviewer B', 'Mx Reviewer'],
    ])('should refuse %s when the screen names %s', async (asked, shown) => {
      await prepare(asked);
      await show([await screen('empty', shown)]);
      expectRefusal(await clear([asked]));
    });

    it('should refuse a pane in copy mode', async () => {
      const empty = await screen('empty');
      await show([empty.replace(/^0/u, '1')]);
      expectRefusal(await clear());
    });

    it('should refuse a session file without a sessionId', async () => {
      await writeSession({ ...READY, sessionId: undefined });
      expectRefusal(await clear());
    });
  });

  describe('the check before Enter', () => {
    it('should not press Enter on a permission prompt', async () => {
      await answerTyped([await screen('permission-prompt')]);
      const run = await clear();
      expect(run.keys).toEqual([TYPE_CLEAR]);
      expect(run.code).toBe(2);
    });

    it('should not press Enter in a waiting session', async () => {
      await answerTyped([await screen('typed-clear')], {
        ...READY,
        status: 'waiting',
      });
      const run = await clear();
      expect(run.keys).toEqual([TYPE_CLEAR]);
      expect(run.code).toBe(2);
    });

    it('should not press Enter when other text follows /clear', async () => {
      await answerTyped([await screen('typed-clear-and-text')]);
      const run = await clear();
      expect(run.keys).toEqual([TYPE_CLEAR]);
      expect(run.code).toBe(2);
    });

    it('should not press Enter after the session moved to the background', async () => {
      await answerTyped([await screen('typed-clear')], {
        ...READY,
        parkedJobId: 'e7dfac11',
      });
      const run = await clear();
      expect(run.keys).toEqual([TYPE_CLEAR]);
      expect(run.code).toBe(2);
    });

    it('should not press Enter in another session', async () => {
      await answerTyped([await screen('typed-clear', 'Mx Throwaway B')]);
      const run = await clear();
      expect(run.keys).toEqual([TYPE_CLEAR]);
      expect(run.code).toBe(2);
    });

    it('should read again after one inconsistent screen', async () => {
      const typed = await screen('typed-clear');
      const empty = await screen('empty');
      // The cursor is already behind /clear, and the text isn't drawn yet.
      await answerTyped([empty.replace('0 1 2 ', '0 1 8 '), typed]);
      const run = await clear();
      expect(run.keys).toEqual([TYPE_CLEAR, PRESS_ENTER]);
      expect(run.code).toBe(0);
    });
  });

  describe('the proof', () => {
    it('should exit 2 when the sessionId stays', async () => {
      await answerEnter(JSON.stringify(READY));
      const run = await clear();
      expect(run.keys).toEqual([TYPE_CLEAR, PRESS_ENTER]);
      expect(run.code).toBe(2);
    });

    it('should not take an unreadable session file for a new sessionId', async () => {
      await answerEnter('{"name":');
      expect((await clear()).code).toBe(2);
    });
  });

  describe('the limits', () => {
    it.each(['Mx Coordinator', 'Mx Architect Explainer', 'RM Dev'])(
      'should refuse the ready session %s',
      async (name) => {
        await prepare(name);
        expectRefusal(await clear([name]));
      },
    );

    it('should refuse a name that no pane has', async () => {
      await writePanes(`%1|102|${NAME}`);
      expectRefusal(await clear());
    });

    it('should refuse a name that two panes have', async () => {
      await writePanes(`%1|101|${NAME}`, '%2|102|Mx Architect');
      await copyFile(join(sessions, '101.json'), join(sessions, '102.json'));
      expectRefusal(await clear());
    });

    it('should refuse a caller of another role', async () => {
      expectRefusal(await clear([NAME], 'architect'));
    });

    it('should refuse a caller whose role is empty', async () => {
      expectRefusal(await clear([NAME], ''));
    });

    it('should accept the coordinator as the caller', async () => {
      expect((await clear([NAME], 'coordinator')).code).toBe(0);
    });

    it.each([[[]], [['']], [[NAME, 'Mx Architect']]])(
      'should exit 64 for the arguments %j',
      async (args) => {
        const run = await clear(args);
        expect(run.keys).toEqual([]);
        expect(run.code).toBe(64);
      },
    );
  });

  describe('a renamed session', () => {
    beforeEach(async () => {
      await prepare('Mx Architect B', 'Mx Architect');
    });

    it('should be found by its current name', async () => {
      const run = await clear(['Mx Architect B']);
      expect(run.keys).toEqual([TYPE_CLEAR, PRESS_ENTER]);
      expect(run.code).toBe(0);
    });

    it("should not be found by its tmux session's name", async () => {
      expectRefusal(await clear(['Mx Architect']));
    });
  });
});
