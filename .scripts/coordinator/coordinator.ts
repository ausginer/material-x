#!/usr/bin/env node
/**
 * Does the coordinator's mechanical work: it edits the coordinator's two files,
 * reads the pull requests, the slots, the sessions and why a run failed, waits
 * for a change of a pull request, and arms, prepares, starts and pushes what its
 * caller names. `USAGE` has the interface.
 *
 * A call that succeeds prints one JSON document on one line and nothing else. An
 * error is text on standard error. Exit 64 refuses the call, for its form or its
 * content, and exit 1 is a failure of `gh`, `git` or a file. `arm`, `prepare`,
 * `start`, `board` and `push` print their JSON with exit 1 too, when they didn't
 * do all that the call asked for.
 */
import { arm } from './coordinator-arm.ts';
import { board } from './coordinator-board.ts';
import {
  findCheckout,
  readSlots,
  Refusal,
  type Slot,
} from './coordinator-checkout.ts';
import { edit } from './coordinator-edit.ts';
import { failures } from './coordinator-failures.ts';
import {
  type OpenPullRequest,
  readOpen,
  type Verify,
} from './coordinator-github.ts';
import { push } from './coordinator-push.ts';
import {
  type Memory,
  prepare,
  readMemory,
  readSessions,
  type Session,
} from './coordinator-sessions.ts';
import { start } from './coordinator-start.ts';
import { readUnconfirmed, wait } from './coordinator-wait.ts';

/** Each part is there when the call asks for it, or for none. */
type Status = Readonly<{
  pullRequests?: ReadonlyArray<
    Readonly<{
      number: number;
      title: string;
      branch: string;
      base: string;
      head: string;
      draft: boolean;
      labels: readonly string[];
      verify: Verify;
      conflict: boolean | null;
      armed: boolean;
      queue: OpenPullRequest['queue'];
    }>
  >;
  slots?: readonly Slot[];
  unconfirmed?: number | null;
  sessions?: readonly Session[] | null;
  memory?: Memory | null;
}>;

const PARTS: ReadonlySet<string> = new Set([
  'pullRequests',
  'slots',
  'unconfirmed',
  'sessions',
  'memory',
] satisfies ReadonlyArray<keyof Status>);

/** Exit status for a call that is refused, as `sysexits.h`'s `EX_USAGE`. */
const REFUSED = 64;

const USAGE = `usage: .scripts/coordinator.sh edit '<operations>'
       .scripts/coordinator.sh status [<part>...]
       .scripts/coordinator.sh wait [<report>]
       .scripts/coordinator.sh arm '<pull requests>'
       .scripts/coordinator.sh prepare '<sessions>'
       .scripts/coordinator.sh start '<units>'
       .scripts/coordinator.sh board '<items>'
       .scripts/coordinator.sh push <branch> <commit>
       .scripts/coordinator.sh failures <run>...

A call that succeeds prints one line of JSON and nothing else. An error is text
on standard error, with exit 64 for a refused call and exit 1 when gh, git or a
file failed. Calls can run at the same time. Any role can run status and
failures.

arm, prepare, start and board take one JSON array. A wrong form refuses the
whole call. After that each entry stands alone, and one that is refused doesn't
hold the others: the exit is then 1, with the same JSON and no other text. What
can't be read is a refusal.

edit: changes entries of owner-stack.md (ask) and .coordinator/resume.md (task)
in the main checkout. <operations> is one JSON array of any of:

  { op: 'add', ask: id, title, text }       at the end of the file
  { op: 'replace', ask: id, title?, text }  in its place
  { op: 'remove', ask: id }
  { op: 'add', task: id, section, text }    at the end of the section
  { op: 'replace', task: id, section?, text }
      in its place, or at the end of another section
  { op: 'remove', task: id }
  { op: 'amend', ask: id, old, new }        one passage of the entry's text
  { op: 'amend', task: id, old, new }

  An id is one word without white space, * and :, such as #908. A section is the
  text of a "## " heading of the note. An ask is a section "## <id> — <title>",
  and a task is an item "- **<id>:** <text>" with its indented lines. A text is
  written without its heading or its mark, and a task's further lines without
  their indent.
  The passage old must be in the entry's text exactly once. Neither old nor new
  has a line break, and new can be empty.
  The operations apply in order, to both files or to neither. The note can't
  grow past 10,240 bytes.

  { previous: Array<string | null>, note: { bytes, limit } }
  previous has the entry that each replace and remove took away, whole, and null
  for add and amend.

status: reads the named parts, or every part: pullRequests, slots, unconfirmed,
sessions, memory. Only pullRequests asks GitHub, with one request.

  { pullRequests: Array<{ number, title, branch, base, head, draft, labels,
      verify, conflict, armed, queue: { position, state } | null }>,
    slots: Array<{ slot, branch, head, changed, unpushed }>,
    unconfirmed: number | null,
    sessions: Array<{ name, status, id, tokens: number | null }> | null,
    memory: { anon, limit: number | null } | null }
  verify: { result: 'passed' | 'failed' | 'cancelled' | 'pending' | 'none',
    mode: 'full' | 'chromium' | 'reduced' | null, run, failedJobs }
  mode: full tests in the three engines, chromium in Chromium only, and reduced
  checks records and Markdown. It is null while the run's jobs don't say which.
  conflict is null while GitHub hasn't said. armed: auto-merge is on, or the
  queue holds it. unpushed is null when origin has no such branch. unconfirmed
  is the report that no wait has confirmed. sessions has each one that runs in a
  pane of the tmux server mx, without the coordinator's own. tokens is null when
  no reading is of that session. memory is the container's anonymous memory and
  its limit, in MiB.

wait: ends at the first change of any pull request that asks for something, and
prints every change since the last report. An opened pull request and a new head
don't end it, unless the pull request is a baselines proposal or from a fork.
They are in the next report, with at most one head for each pull request, whose
before is the head at the last report. The first wait of all reports every open
pull request at once. It reads once a minute, so run it in the background. "wait <report>" confirms that report and waits for the next one.
"wait" prints a report that isn't confirmed again, at once.

  { report: number, events: Array<{ pr, title, head, event, ... }> }
  opened { branch, base }, head { before }, verify { verify }, conflict,
  dequeued { reason, at, verify | null, queued }, merged { commit }, closed
  The verify of dequeued is the queue run's, and queued says whether the pull
  request is in the queue again.

arm: checks each pull request, and arms those that pass, in the order given.
<pull requests> has any of:

  { pr, accepted, review }  accepted is the head that the review accepted, as a
                            full SHA, and review is the sentence of the comment
                            that names the review
  { pr, records: true }     it changes only records, and has no review

  It checks that the pull request is open, no draft, not from a fork, not armed
  and into main; that verify passed on the head; that it isn't owner-reserved;
  that no baselines proposal into its branch is open and none is being recorded;
  and that each commit after accepted is a clean merge of main or changes only
  records, or that the pull request changes only records. The review's verdict,
  the owner's open questions and a release freeze are the caller's to check.
  The exit is 1 too when a comment couldn't be written.

  { pullRequests: Array<{ pr, armed: true, head, verify, comment: string | null }
      | { pr, armed: false, refused: string[] }> }
  verify and comment are URLs. refused has every condition that isn't met.

prepare: makes each session ready for a task, and sends nothing. <sessions> has:

  { session, clear }  session is its name, and clear says whether to clear it

  With clear, it runs clear-session.sh once and waits up to 20 s until the session
  has been idle for 2 s. Without it, the session must be idle and have at most
  300,000 tokens.

  { sessions: Array<{ session, ready: true, cleared: boolean, id }
      | { session, ready: false, cleared: boolean | null, id: string | null,
          refused: string }> }
  cleared is false when nothing was typed, and null when /clear was typed and the
  clear isn't proved. id is the session's at the end of the call.

start: gives each unit its slot, in the order given. <units> has:

  { slot, branch, issues: number[], base? }  base is a branch of origin other than
                                             main, and issues can be empty

  It checks that the slot isn't the main checkout, has no changed or untracked
  file and has a head that origin has; that the branch is new, here and on origin;
  that origin has the base; and that each issue is open. Then it creates the
  branch from origin's base, comments on each issue with the slot, the branch and
  the base, and sets the issue to In progress.

  { units: Array<{ slot, branch, started: true, head,
        issues: Array<{ issue, comment: string | null, board: boolean }> }
      | { slot, branch, started: false, refused: string[] }> }
  After the switch, a comment that couldn't be written is null, a status that
  couldn't be set is board: false, and the exit is 1.

board: sets the Status of issues and pull requests, and adds one that the board
doesn't have. <items> has:

  { item, status }  item is the number, and status is a name that the board has

  It refuses Done, which only the project's workflows set, and a closed item.

  { items: Array<{ item, set: true } | { item, set: false, refused: string }> }

push: waits until verify has passed on the head that the branch has on origin,
and pushes <commit>, a full SHA, to it. It reads once a minute, so run it in the
background.

  It pushes nothing, with exit 1, when verify didn't pass or 10 readings in a row
  find no run; when the commit doesn't have the pushed head in its history; or
  when the branch has no open pull request, or one that is armed or queued. A
  commit that the branch already has is a success. main is refused.

  { branch, commit, pushed: true, verify: string | null }
  { branch, commit, pushed: false, refused: string[] }
  verify is the URL of the run that it waited for, and null when the commit was
  already there.

failures: reads why each job of the runs' last attempt failed or was cancelled.
<run> is a run's number or its URL.

  { runs: Array<{ run, finished, jobs: Array<{ job, conclusion,
      step: string | null, failures: Array<{ title, path, line, message }>,
      tail: string | null, log: string | null }> }> }
  tail is the end of the failed step's log, when failures is empty. log is the
  path of the job's whole log, without time stamps and color codes, and null when
  GitHub has none.
`;

async function readPullRequests(): Promise<
  NonNullable<Status['pullRequests']>
> {
  return (await readOpen()).map(
    ({ verify, autoMerge, queue, ...pullRequest }) => ({
      number: pullRequest.number,
      title: pullRequest.title,
      branch: pullRequest.branch,
      base: pullRequest.base,
      head: pullRequest.head,
      draft: pullRequest.draft,
      labels: pullRequest.labels,
      verify: verify.verify,
      conflict: pullRequest.conflict,
      armed: autoMerge || queue !== null,
      queue,
    }),
  );
}

/** Reads the named parts, or every part without a name, and nothing else. */
async function status(parts: readonly string[]): Promise<Status> {
  const has = (part: keyof Status): boolean =>
    parts.length === 0 || parts.includes(part);
  const [pullRequests, slots, unconfirmed, sessions, memory] =
    await Promise.all([
      has('pullRequests') ? readPullRequests() : undefined,
      has('slots') ? readSlots() : undefined,
      has('unconfirmed') ? findCheckout().then(readUnconfirmed) : undefined,
      has('sessions') ? readSessions() : undefined,
      has('memory') ? readMemory() : undefined,
    ]);

  return { pullRequests, slots, unconfirmed, sessions, memory };
}

/** Refuses a session of another role. It prevents a mistake, not an intent. */
function requireCoordinator(command: string): void {
  const agent = process.env['CLAUDE_CODE_AGENT'];

  if (agent && agent !== 'coordinator') {
    throw new Refusal(
      `${command} is the coordinator's, and this session is ${agent}: only status and failures are for every role`,
    );
  }
}

/** The result, with exit 1 unless the call did all that it was asked for. */
function report<T>(result: T, done: boolean): T {
  if (!done) {
    process.exitCode = 1;
  }

  return result;
}

/** Runs a command that takes one JSON argument. */
async function act(command: string, json: string): Promise<unknown> {
  switch (command) {
    case 'edit':
      return await edit(await findCheckout(), json);
    case 'arm': {
      const armed = await arm(json);
      return report(
        armed,
        armed.pullRequests.every((one) => one.armed && one.comment !== null),
      );
    }
    case 'prepare': {
      const prepared = await prepare(json);
      return report(
        prepared,
        prepared.sessions.every(({ ready }) => ready),
      );
    }
    case 'start': {
      const started = await start(json);
      return report(
        started,
        started.units.every(
          (unit) =>
            unit.started &&
            unit.issues.every((one) => one.comment !== null && one.board),
        ),
      );
    }
    default: {
      const onBoard = await board(json);
      return report(
        onBoard,
        onBoard.items.every(({ set }) => set),
      );
    }
  }
}

const ACTS: ReadonlySet<string> = new Set([
  'edit',
  'arm',
  'prepare',
  'start',
  'board',
]);

async function run(args: readonly string[]): Promise<unknown> {
  const [command, argument, second, ...rest] = args;

  if (command === 'status' && args.slice(1).every((part) => PARTS.has(part))) {
    return await status(args.slice(1));
  }

  if (command === 'failures' && argument !== undefined) {
    return await failures(args.slice(1));
  }

  if (
    command === 'wait' &&
    /^\d+$/u.test(argument ?? '0') &&
    second === undefined
  ) {
    requireCoordinator(command);
    return await wait(
      await findCheckout(),
      argument === undefined ? undefined : Number(argument),
    );
  }

  if (
    command === 'push' &&
    argument !== undefined &&
    second !== undefined &&
    rest.length === 0
  ) {
    requireCoordinator(command);
    const pushed = await push(argument, second);
    return report(pushed, pushed.pushed);
  }

  if (
    command !== undefined &&
    ACTS.has(command) &&
    argument !== undefined &&
    second === undefined
  ) {
    requireCoordinator(command);
    return await act(command, argument);
  }

  throw new Refusal(USAGE);
}

try {
  process.stdout.write(`${JSON.stringify(await run(process.argv.slice(2)))}\n`);
} catch (error) {
  process.stderr.write(
    `${(error instanceof Error ? error.message : String(error)).trimEnd()}\n`,
  );
  process.exitCode = error instanceof Refusal ? REFUSED : 1;
}
