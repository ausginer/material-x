/**
 * The sessions of the tmux server `mx` and the container's memory, and
 * `prepare`, which makes a session ready for a task.
 *
 * The session files, the panes and the context files are Claude Code's
 * internals. What can't be read is `null`, and never passes as ready.
 */
import { execFile } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { readText } from './coordinator-checkout.ts';
import {
  isObject,
  parseEntries,
  readFieldsFault,
} from './coordinator-entries.ts';

export type Session = Readonly<{
  name: string;
  /** Claude Code's word, or `in the background`. */
  status: string;
  id: string;
  /** `null` when no reading is of this session. */
  tokens: number | null;
}>;

/** In MiB. */
export type Memory = Readonly<{ anon: number; limit: number | null }>;

type Prepare = Readonly<{ session: string; clear: boolean }>;

export type Prepared = Readonly<{
  sessions: ReadonlyArray<
    | Readonly<{ session: string; ready: true; cleared: boolean; id: string }>
    | Readonly<{
        session: string;
        ready: false;
        /** `null` when the clear is typed and not proved. */
        cleared: boolean | null;
        id: string | null;
        refused: string;
      }>
  >;
}>;

type Run = Readonly<{
  /** `null` when it didn't start or a signal ended it. */
  code: number | null;
  out: string;
  err: string;
}>;

const CLAUDE = process.env['CLAUDE_CONFIG_DIR'] ?? join(homedir(), '.claude');
const CGROUP = process.env['COORDINATOR_TEST_CGROUP'] ?? '/sys/fs/cgroup';
const CLEAR = join(import.meta.dirname, '../clear-session.sh');
/** The session that calls, which doesn't read its own size. */
const COORDINATOR = 'Mx Coordinator';

/** The most tokens with which a session takes a task without a clear. */
const TOKENS = 300_000;
/** How long a cleared session has to become idle, in milliseconds. */
const IDLE = Number(process.env['COORDINATOR_TEST_IDLE_MS'] ?? 20_000);
/** How often its state is read in that time. */
const READINGS = 40;
/**
 * How long a cleared session must stay idle. Its file can say `idle` before
 * `/clear` is done.
 */
const STEADY = IDLE / 10;
const MIB = 1024 * 1024;

async function execute(file: string, args: readonly string[]): Promise<Run> {
  return await new Promise((done) => {
    execFile(file, [...args], (error, out, err) => {
      done({
        code: error ? (typeof error.code === 'number' ? error.code : null) : 0,
        out: out.trim(),
        err: err.trim() || (error?.message ?? ''),
      });
    });
  });
}

/** The tokens in the context file, when that file is of the session `id`. */
async function readTokens(name: string, id: string): Promise<number | null> {
  try {
    const context: unknown = JSON.parse(
      await readFile(
        join(CLAUDE, 'ctx', `${name.replaceAll('/', '_')}.json`),
        'utf8',
      ),
    );
    const usage =
      isObject(context) && context['session_id'] === id
        ? context['context_window']
        : null;
    const tokens = isObject(usage) ? usage['total_input_tokens'] : null;

    return typeof tokens === 'number' ? tokens : null;
  } catch {
    return null;
  }
}

/** The session of a pane's process, or `null` when it runs none. */
async function readSession(pid: string): Promise<Session | null> {
  const text = await readText(join(CLAUDE, 'sessions', `${pid}.json`));

  if (text === null) {
    return null;
  }

  const session: unknown = JSON.parse(text);
  const { name, sessionId: id, status } = isObject(session) ? session : {};

  if (typeof name !== 'string' || typeof id !== 'string') {
    throw new Error(`the session file of ${pid} has no name or no sessionId`);
  }

  return {
    name,
    // The file keeps the last state of a session that moved to the background.
    status:
      'parkedJobId' in (session as object)
        ? 'in the background'
        : typeof status === 'string'
          ? status
          : 'unknown',
    id,
    tokens: await readTokens(name, id),
  };
}

/**
 * Every session that runs in a pane of `mx`, without the coordinator's own. It
 * is `null` when tmux or a session file can't be read.
 *
 * The pane's process names the session file. The directory also has the files
 * of processes that ended, some with the name of a session that runs.
 */
export async function readSessions(): Promise<readonly Session[] | null> {
  const panes = await execute('tmux', [
    '-L',
    'mx',
    'list-panes',
    '-a',
    '-F',
    '#{pane_pid}',
  ]);

  if (panes.code !== 0) {
    return null;
  }

  try {
    const sessions = await Promise.all(
      panes.out.split('\n').filter(Boolean).map(readSession),
    );

    return sessions.filter(
      (session) => session !== null && session.name !== COORDINATOR,
    ) as readonly Session[];
  } catch {
    return null;
  }
}

/** The container's anonymous memory and its limit, or `null`. */
export async function readMemory(): Promise<Memory | null> {
  try {
    const [stat, max] = await Promise.all(
      ['memory.stat', 'memory.max'].map(
        async (name) => await readFile(join(CGROUP, name), 'utf8'),
      ),
    );
    const anon = Number(/^anon (\d+)$/mu.exec(stat!)![1]);
    const limit = max!.trim();

    return {
      anon: Math.round(anon / MIB),
      limit: limit === 'max' ? null : Math.round(Number(limit) / MIB),
    };
  } catch {
    return null;
  }
}

/** The one session with the name, or why there isn't one. */
async function findSession(name: string): Promise<Session | string> {
  const sessions = await readSessions();
  const [session, ...more] = (sessions ?? []).filter(
    (candidate) => candidate.name === name,
  );

  return sessions === null
    ? "tmux or a session file couldn't be read"
    : !session
      ? 'no pane runs a session with this name'
      : more.length > 0
        ? `${more.length + 1} panes run a session with this name`
        : session;
}

/** Why the session can't take a task without a clear, or `null`. */
function readObjection({ status, tokens }: Session): string | null {
  return status !== 'idle'
    ? `its status is ${status}, not idle`
    : tokens === null
      ? 'its number of tokens is unknown'
      : tokens > TOKENS
        ? `it has ${tokens} tokens, more than ${TOKENS}`
        : null;
}

/**
 * Waits until the session is idle in every reading for `STEADY`, and resolves
 * with the last reading. Its status isn't `idle` when the time is up.
 */
async function untilIdle(name: string): Promise<Session | string> {
  const end = Date.now() + IDLE;
  let idleSince: number | null = null;

  while (true) {
    // Each reading follows the one before.
    /* oxlint-disable no-await-in-loop */
    const session = await findSession(name);

    if (typeof session !== 'string' && session.status === 'idle') {
      idleSince ??= Date.now();

      if (Date.now() - idleSince >= STEADY) {
        return session;
      }
    } else if (Date.now() >= end) {
      return session;
    } else {
      idleSince = null;
    }

    await delay(IDLE / READINGS);
    /* oxlint-enable no-await-in-loop */
  }
}

async function prepareOne({
  session: name,
  clear,
}: Prepare): Promise<Prepared['sessions'][number]> {
  const refuse = (
    cleared: boolean | null,
    session: Session | string,
    refused: string,
  ): Prepared['sessions'][number] => ({
    session: name,
    ready: false,
    cleared,
    id: typeof session === 'string' ? null : session.id,
    refused,
  });

  if (!clear) {
    const session = await findSession(name);
    const objection =
      typeof session === 'string' ? session : readObjection(session);

    return objection === null
      ? {
          session: name,
          ready: true,
          cleared: false,
          id: (session as Session).id,
        }
      : refuse(false, session, objection);
  }

  const { code, out, err } = await execute(CLEAR, [name]);

  if (code !== 0) {
    // Exit 1 and a usage error typed nothing. After any other end, it may have.
    return refuse(
      code === 1 || code === 64 ? false : null,
      await findSession(name),
      out || err,
    );
  }

  const session = await untilIdle(name);

  return typeof session === 'string'
    ? refuse(true, session, session)
    : session.status === 'idle'
      ? { session: name, ready: true, cleared: true, id: session.id }
      : refuse(
          true,
          session,
          `it is cleared, and its status is ${session.status}, not idle, after ${IDLE / 1000} s`,
        );
}

function readFault(value: unknown): string | null {
  const fault = readFieldsFault(value, ['session', 'clear']);

  if (fault !== null) {
    return fault;
  }

  const { session, clear } = value as Readonly<Record<string, unknown>>;

  return typeof session !== 'string' || session === ''
    ? '"session" is not a name'
    : typeof clear !== 'boolean'
      ? '"clear" is not true or false'
      : null;
}

/** Makes each session ready for a task, all at the same time. */
export async function prepare(json: string): Promise<Prepared> {
  const entries = parseEntries<Prepare>(
    json,
    'the sessions',
    'nothing is prepared',
    readFault,
    [({ session }) => session],
  );

  return { sessions: await Promise.all(entries.map(prepareOne)) };
}
