#!/usr/bin/env node
/**
 * Does the coordinator's mechanical work: it edits the coordinator's two files,
 * reads the state of the pull requests and the slots, waits for a change of a
 * pull request, and arms the pull requests that its caller names. `USAGE` has
 * the interface.
 *
 * A call that succeeds prints one JSON document on one line and nothing else. An
 * error is text on standard error. Exit 64 refuses the call, for its form or its
 * content, and exit 1 is a failure of `gh`, `git` or a file. `arm` prints its
 * JSON with exit 1 too, when it didn't arm every pull request with its comment.
 */
import { arm } from './coordinator-arm.ts';
import {
  findCheckout,
  readSlots,
  Refusal,
  type Slot,
} from './coordinator-checkout.ts';
import { edit } from './coordinator-edit.ts';
import {
  type OpenPullRequest,
  readOpen,
  type Verify,
} from './coordinator-github.ts';
import { readUnconfirmed, wait } from './coordinator-wait.ts';

type Status = Readonly<{
  pullRequests: ReadonlyArray<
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
  slots: readonly Slot[];
  unconfirmed: number | null;
}>;

/** Exit status for a call that is refused, as `sysexits.h`'s `EX_USAGE`. */
const REFUSED = 64;

const USAGE = `usage: .scripts/coordinator.sh edit '<operations>'
       .scripts/coordinator.sh status
       .scripts/coordinator.sh wait [<report>]
       .scripts/coordinator.sh arm '<pull requests>'

A call that succeeds prints one line of JSON and nothing else. An error is text
on standard error, with exit 64 for a refused call and exit 1 when gh, git or a
file failed. Calls can run at the same time.

edit: changes entries of owner-stack.md (ask) and .coordinator/resume.md (task)
in the main checkout. <operations> is one JSON array of any of:

  { op: 'add', ask: id, title, text }       at the end of the file
  { op: 'replace', ask: id, title?, text }  in its place
  { op: 'remove', ask: id }
  { op: 'add', task: id, section, text }    at the end of the section
  { op: 'replace', task: id, section?, text }
      in its place, or at the end of another section
  { op: 'remove', task: id }

  An id is one word without white space, * and :, such as #908. A section is the
  text of a "## " heading of the note. An ask is a section "## <id> — <title>",
  and a task is an item "- **<id>:** <text>" with its indented lines. A text is
  written without its heading or its mark, and a task's further lines without
  their indent.
  The operations apply in order, to both files or to neither. The note can't
  grow past 10,240 bytes.

  { previous: Array<string | null>, note: { bytes, limit } }
  previous has the entry that each replace and remove took away, whole.

status: reads the open pull requests, with one request, and the slots.

  { pullRequests: Array<{ number, title, branch, base, head, draft, labels,
      verify, conflict, armed, queue: { position, state } | null }>,
    slots: Array<{ slot, branch, head, changed, unpushed }>,
    unconfirmed: number | null }
  verify: { result: 'passed' | 'failed' | 'cancelled' | 'pending' | 'none',
    mode: 'full' | 'reduced' | null, run, failedJobs }
  conflict is null while GitHub hasn't said. armed: auto-merge is on, or the
  queue holds it. unpushed is null when origin has no such branch. unconfirmed
  is the report that no wait has confirmed.

wait: ends at the first change of any pull request since the last report, and
prints every change that it found. It reads once a minute, so run it in the
background. "wait <report>" confirms that report and waits for the next one.
"wait" prints a report that isn't confirmed again, at once.

  { report: number, events: Array<{ pr, title, head, event, ... }> }
  opened { branch, base }, head { before }, verify { verify }, conflict,
  dequeued { reason, at, verify | null, queued }, merged { commit }, closed
  The verify of dequeued is the queue run's, and queued says whether the pull
  request is in the queue again.

arm: checks each pull request, and arms those that pass, in the order given.
<pull requests> is one JSON array of any of:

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
  A wrong form refuses the whole call. A pull request that is refused doesn't
  hold the others: the exit is then 1, with the same JSON. It is 1 too when a
  comment couldn't be written.

  { pullRequests: Array<{ pr, armed: true, head, verify, comment: string | null }
      | { pr, armed: false, refused: string[] }> }
  verify and comment are URLs. refused has every condition that isn't met.
`;

async function status(): Promise<Status> {
  const checkout = await findCheckout();
  const [pullRequests, slots, unconfirmed] = await Promise.all([
    readOpen(),
    readSlots(),
    readUnconfirmed(checkout),
  ]);

  return {
    pullRequests: pullRequests.map(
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
    ),
    slots,
    unconfirmed,
  };
}

/** Refuses a session of another role. It prevents a mistake, not an intent. */
function requireCoordinator(command: string): void {
  const agent = process.env['CLAUDE_CODE_AGENT'];

  if (agent && agent !== 'coordinator') {
    throw new Refusal(
      `${command} is the coordinator's, and this session is ${agent}: only status is for every role`,
    );
  }
}

async function run(args: readonly string[]): Promise<unknown> {
  const [command, argument, ...rest] = args;

  if (command === 'status' && argument === undefined) {
    return await status();
  }

  if (command === 'edit' && argument !== undefined && rest.length === 0) {
    requireCoordinator(command);
    return await edit(await findCheckout(), argument);
  }

  if (
    command === 'wait' &&
    /^\d+$/u.test(argument ?? '0') &&
    rest.length === 0
  ) {
    requireCoordinator(command);
    return await wait(
      await findCheckout(),
      argument === undefined ? undefined : Number(argument),
    );
  }

  if (command === 'arm' && argument !== undefined && rest.length === 0) {
    requireCoordinator(command);
    const armed = await arm(argument);

    if (armed.pullRequests.some((one) => !one.armed || one.comment === null)) {
      process.exitCode = 1;
    }

    return armed;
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
