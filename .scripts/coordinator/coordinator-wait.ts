/**
 * `wait`: ends at the first change of a pull request that asks for something, and
 * reports every change since the last report. A new head and an opened pull
 * request ask for nothing by themselves, so they are in the next report.
 *
 * The state is one file in the main checkout: the last report, whether a call
 * confirmed it, and what was last known of each pull request. A report is in
 * that file before it is printed, so one that nobody read is printed again.
 *
 * Several waits can run at once. Each change of the state has a new revision,
 * and an answer is compared only with the revision that was there before the
 * request, so an answer from before another wait's report is dropped.
 */
import { isDeepStrictEqual } from 'node:util';
import {
  type Checkout,
  locked,
  readText,
  Refusal,
  replaceFiles,
} from './coordinator-checkout.ts';
import {
  FAILURES,
  pause,
  PROPOSAL,
  type PullRequest,
  type PullRequests,
  readAll,
  readCommits,
  type Verify,
} from './coordinator-github.ts';

/** A removal from the queue, before its run's result is read. */
type Dequeued = Readonly<{
  event: 'dequeued';
  /** GitHub's reason as it is. */
  reason: string;
  at: string;
  commit: string | null;
  /** Whether the pull request is in the queue again. */
  queued: boolean;
}>;

type Change =
  | Readonly<{ event: 'opened'; branch: string; base: string }>
  | Readonly<{ event: 'head'; before: string }>
  | Readonly<{ event: 'verify'; verify: Verify }>
  | Readonly<{ event: 'conflict' }>
  | (Omit<Dequeued, 'commit'> &
      Readonly<{
        /** The queue run's. */
        verify: Verify | null;
      }>)
  | Readonly<{ event: 'merged'; commit: string }>
  | Readonly<{ event: 'closed' }>;

type Of = Readonly<{ pr: number; title: string; head: string }>;

export type Report = Readonly<{
  report: number;
  events: ReadonlyArray<Of & Change>;
}>;

/** A change whose queue run isn't read yet. */
type Unread = Exclude<Change, { event: 'dequeued' }> | Dequeued;
type Found = Of & Unread;

/** What was last known of an open pull request. */
type Known = Readonly<{
  head: string;
  /**
   * The head at the last report, or `null` when no report has the pull request
   * yet. A state file without it was written when each change was reported at
   * once, so its `head` is the reported one.
   */
  reported?: string | null;
  /** The last check run of `verify` that finished, or 0. */
  check: number;
  conflict: boolean;
  /** The removals from the queue, by GitHub's id. */
  removals: readonly string[];
}>;

type Knowledge = Readonly<{
  open: Readonly<Record<string, Known>>;
  /** When each pull request that closed at `since` or later did. */
  closed: Readonly<Record<string, string>>;
  /** From when on the next reading takes the closed ones, in milliseconds. */
  since: number;
}>;

type State = Knowledge &
  Readonly<{
    revision: number;
    report: Report | null;
    confirmed: boolean;
  }>;

async function readState(checkout: Checkout): Promise<State | null> {
  const text = await readText(checkout.pullRequests);

  return text === null ? null : (JSON.parse(text) as State);
}

/** The report that no `wait` has confirmed. */
function unconfirmedIn(state: State | null): Report | null {
  return state && !state.confirmed ? state.report : null;
}

export async function readUnconfirmed(
  checkout: Checkout,
): Promise<number | null> {
  return unconfirmedIn(await readState(checkout))?.report ?? null;
}

async function writeState(
  checkout: Checkout,
  before: State | null,
  { open, closed, since }: Knowledge,
  report: Pick<State, 'report' | 'confirmed'>,
): Promise<void> {
  const state: State = {
    revision: (before?.revision ?? 0) + 1,
    ...report,
    since,
    closed,
    open,
  };
  await replaceFiles(checkout, [
    [checkout.pullRequests, `${JSON.stringify(state, null, 2)}\n`],
  ]);
}

/** Marks the last report as read. An earlier report's number changes nothing. */
async function confirm(checkout: Checkout, number: number): Promise<void> {
  await locked(checkout, async () => {
    const state = await readState(checkout);
    const last = state?.report?.report ?? 0;

    if (number < 1 || number > last) {
      throw new Refusal(
        last === 0
          ? `there is no report ${number}: nothing is reported yet`
          : `there is no report ${number}: the last one is ${last}`,
      );
    }

    if (number === last && !state!.confirmed) {
      await writeState(checkout, state, state!, {
        report: state!.report,
        confirmed: true,
      });
    }
  });
}

/** The removals that `known` lacks. GitHub lists a landing as a removal too. */
function dequeued(
  { removals }: PullRequest,
  known: Known,
  queued: boolean,
): readonly Dequeued[] {
  return removals
    .filter(
      ({ id, reason }) => reason !== 'merged' && !known.removals.includes(id),
    )
    .map(({ reason, at, commit }) => ({
      event: 'dequeued',
      reason,
      at,
      commit,
      queued,
    }));
}

/** The head at the last report, or `null` when no report has the pull request. */
function reportedHead(known: Known | undefined): string | null {
  return known
    ? known.reported === undefined
      ? known.head
      : known.reported
    : null;
}

/** The changes that are measured from the last report, however many readings ago. */
function sinceReport(
  { head, branch, base }: PullRequest,
  reported: string | null,
): ReadonlyArray<Extract<Change, { event: 'opened' | 'head' }>> {
  return reported === null
    ? [{ event: 'opened', branch, base }]
    : reported === head
      ? []
      : [{ event: 'head', before: reported }];
}

/** The pull requests once a report has each of them at its head. */
function asReported(open: Knowledge['open']): Knowledge['open'] {
  return Object.fromEntries(
    Object.entries(open).map(([number, known]) => [
      number,
      { ...known, reported: known.head },
    ]),
  );
}

/**
 * What changed between the state and the answer, what is known after it, and
 * whether a change asks for a report now. Without a state, every open pull
 * request is new, and nothing else is news.
 */
function compare(
  state: State | null,
  answer: PullRequests,
): Readonly<{
  found: readonly Found[];
  knowledge: Knowledge;
  due: boolean;
}> {
  const from = state?.since ?? answer.next;
  const closing = new Set(answer.closed.map(({ number }) => number));
  const open: Record<string, Known> = {};
  const closed: Record<string, string> = {};
  const found: Found[] = [];
  // The first report is the state that the later ones start from.
  let due = !state;
  const report = (
    { number, title, head }: PullRequest,
    changes: readonly Unread[],
  ): void => {
    found.push(
      ...changes.map((change) => ({ pr: number, title, head, ...change })),
    );
  };

  // One that both lists have closed while GitHub made the answer.
  for (const pullRequest of answer.open.filter(
    (candidate) => !closing.has(candidate.number),
  )) {
    const { number, head, branch, verify, conflict, queue } = pullRequest;
    const before = state?.open[number];
    const reported = reportedHead(before);
    // What a new pull request already has is news too, but not to the first wait.
    const known = before ?? {
      head,
      check: state ? 0 : verify.check,
      conflict: !state,
      removals: pullRequest.removals
        .filter(({ at }) => !state || Date.parse(at) < from)
        .map(({ id }) => id),
    };

    const quiet = sinceReport(pullRequest, reported);
    const loud: readonly Unread[] = [
      ...(verify.check > known.check
        ? [{ event: 'verify', verify: verify.verify } as const]
        : []),
      ...(conflict && !known.conflict ? [{ event: 'conflict' } as const] : []),
      ...dequeued(pullRequest, known, queue !== null),
    ];

    report(pullRequest, [...quiet, ...loud]);
    // A proposal's head owes an inspection, and a fork's comes from outside.
    due ||=
      loud.length > 0 ||
      (quiet.length > 0 && (pullRequest.fork || branch.startsWith(PROPOSAL)));
    open[number] = {
      head,
      reported,
      check: Math.max(verify.check, known.check),
      conflict: conflict ?? before?.conflict ?? false,
      removals: pullRequest.removals.map(({ id }) => id),
    };
  }

  for (const pullRequest of answer.closed) {
    const { number, closedAt, mergeCommit } = pullRequest;
    const known = state?.open[number];
    const time = Date.parse(closedAt);

    if (time >= from) {
      closed[number] = closedAt;
    }

    // One that wasn't known as open has opened and closed since the last
    // answer, unless it closed before that and changed again, as by a comment.
    if (known || (state && time >= from && state.closed[number] !== closedAt)) {
      due = true;
      report(pullRequest, [
        ...sinceReport(pullRequest, reportedHead(known)),
        ...(known ? dequeued(pullRequest, known, false) : []),
        mergeCommit === null
          ? { event: 'closed' }
          : { event: 'merged', commit: mergeCommit },
      ]);
    }
  }

  // One that no list has isn't known to be closed. The next answer reads the
  // closed ones from the same time again, so that its end can't be missed.
  const missing = Object.entries(state?.open ?? {}).filter(
    ([number]) => !(number in open) && !closing.has(Number(number)),
  );

  return {
    found,
    due,
    knowledge: {
      open: {
        ...(due ? asReported(open) : open),
        ...Object.fromEntries(missing),
      },
      closed,
      since: missing.length > 0 ? from : Math.max(from, answer.next),
    },
  };
}

/** The events, each removal with the result of its queue run. */
async function withQueueRuns(
  found: readonly Found[],
): Promise<Report['events']> {
  const verifies = await readCommits(
    found.flatMap((event) =>
      event.event === 'dequeued' && event.commit !== null ? [event.commit] : [],
    ),
  );

  return found.map((event) => {
    if (event.event !== 'dequeued') {
      return event;
    }

    const { commit, ...rest } = event;

    return {
      ...rest,
      verify: commit === null ? null : (verifies.get(commit) ?? null),
    };
  });
}

/**
 * Confirms the report `number`, when it is given, and resolves with the next
 * one, or with the last one while it isn't confirmed.
 */
export async function wait(
  checkout: Checkout,
  number?: number,
): Promise<Report> {
  if (number !== undefined) {
    await confirm(checkout, number);
  }

  let failures = 0;

  // Each reading follows the one before, so the loop awaits.
  /* oxlint-disable no-await-in-loop */
  while (true) {
    const state = await readState(checkout);
    const unread = unconfirmedIn(state);

    if (unread) {
      return unread;
    }

    let knowledge: Knowledge;
    let events: Report['events'];

    try {
      const compared = compare(state, await readAll(state?.since));
      ({ knowledge } = compared);
      events = compared.due ? await withQueueRuns(compared.found) : [];
      failures = 0;
    } catch (error) {
      failures += 1;

      if (failures === FAILURES) {
        throw error;
      }

      await pause();
      continue;
    }

    const outcome = await locked(
      checkout,
      async (): Promise<Report | 'stale' | null> => {
        const current = await readState(checkout);

        if (current?.revision !== state?.revision) {
          return 'stale';
        }

        const { open, closed, since } = state ?? {};

        if (
          events.length === 0 &&
          isDeepStrictEqual({ open, closed, since }, knowledge)
        ) {
          return null;
        }

        const report =
          events.length === 0
            ? null
            : { report: (state?.report?.report ?? 0) + 1, events };
        await writeState(checkout, state, knowledge, {
          report: report ?? state?.report ?? null,
          confirmed: report === null,
        });

        return report;
      },
    );

    if (outcome === null) {
      await pause();
    } else if (outcome !== 'stale') {
      return outcome;
    }
  }
  /* oxlint-enable no-await-in-loop */
}
