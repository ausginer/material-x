# The coordinator's command

**Status: decided 2026-12-21 as [`repo:RD-214`](../decisions/RD-214.md). Step 1 is implemented by #923, and step 2 is not implemented.** `RD-214` has the required properties and the reasons. This plan has the interface, the work, the witnesses and the readings. For #917.

**Two steps, two units, two pull requests.** Step 1 is `wait`, `status` and `edit`, on this branch, `repo/coordinator-tool-1`, and it is urgent. Step 2 is `arm`, on its own branch from `main` after step 1 merges. Step 1 needs nothing of step 2.

**The owner merges both.** Step 1 changes `.claude/agents/coordinator.md`, `.agents/docs/coordinator.md` and `.agents/docs/work-queue.md`. Step 2 changes `.agents/docs/coordinator.md`. No other path of either is owner-reserved.

## The interface

The names and the fields are part of the decision. What isn't here is the implementer's.

### `edit '<operations>'`

```ts
type Operation =
  | { op: 'add'; ask: string; title: string; text: string }
  | { op: 'replace'; ask: string; title?: string; text: string }
  | { op: 'remove'; ask: string }
  | { op: 'add'; task: string; section: string; text: string }
  | { op: 'replace'; task: string; section?: string; text: string }
  | { op: 'remove'; task: string };

type Edited = {
  /** One for each operation, in order: the text it took away, or null. */
  previous: Array<string | null>;
  note: { bytes: number; limit: number };
};
```

- **An id** is one word of characters other than white space, `*` and `:`, such as `#908`, `661-report` or `site-priority`.
- **`add`** puts an `ask` at the end of the file, and a `task` at the end of its section. `section` is the heading's text, such as `Out now`.
- **`replace`** keeps the entry's place, and the title or the section that isn't given. A `task` with another `section` moves to its end.
- **A line inside a fenced code block** starts no entry and no section.

### `status`

```ts
type Verify = {
  result: 'passed' | 'failed' | 'cancelled' | 'pending' | 'none';
  mode: 'full' | 'reduced' | null;
  run: string | null; // the run's URL
  failedJobs: string[];
};

type Status = {
  pullRequests: Array<{
    number: number;
    title: string;
    branch: string;
    base: string;
    head: string;
    draft: boolean;
    labels: string[];
    verify: Verify;
    conflict: boolean | null; // null: GitHub hasn't said
    armed: boolean; // auto-merge is on, or the queue holds it
    queue: { position: number; state: string } | null;
  }>;
  slots: Array<{
    slot: string;
    branch: string | null;
    head: string;
    changed: number;
    unpushed: number | null; // null: origin has no such branch
  }>;
  unconfirmed: number | null; // the report that no `wait` has confirmed
};
```

### `wait [<report>]`

```ts
type Report = {
  report: number;
  events: Array<
    { pr: number; title: string; head: string } & (
      | { event: 'opened'; branch: string; base: string }
      | { event: 'head'; before: string }
      | { event: 'verify'; verify: Verify }
      | { event: 'conflict' }
      | {
          event: 'dequeued';
          reason: string;
          at: string;
          verify: Verify | null;
          queued: boolean;
        }
      | { event: 'merged'; commit: string }
      | { event: 'closed' }
    )
  >;
};
```

- **`dequeued`** gives GitHub's reason as it is, such as `failed_checks`, `merge_conflict` or `manual`. The reason `merged` isn't an event: `merged` is. `verify` is the queue run's, and `queued` says whether the pull request is in the queue again.
- **A number that is no report's** is refused. An earlier report's number confirms nothing newer, so the unconfirmed report is printed.
- **The state** is `.coordinator/pull-requests.json` in the main checkout. Without it, the next `wait` starts anew.

### `arm '<pull requests>'`, in step 2

```ts
type Arm = { pr: number; accepted: string; review: string };

type Armed = {
  pullRequests: Array<
    | {
        pr: number;
        armed: true;
        head: string;
        verify: string;
        comment: string | null;
      }
    | { pr: number; armed: false; refused: string[] }
  >;
};
```

`accepted` is the head _A_ as a full SHA, and `review` is the sentence of the audit comment that names what accepted it. The pull requests are armed in the order given.

### One turn in a REPL script

```js
const c = '/workspaces/material-x/.scripts/coordinator.sh';
const edited = await $`${c} edit ${JSON.stringify([
  { op: 'remove', ask: '919-arm' },
  {
    op: 'replace',
    task: '#908',
    section: 'Out now',
    text: 'proof accepted at 263fbfaff; SENT the closure to Mx Architect B. Then arm.',
  },
])}`.json();
const now = await $`${c} status`.json();
const wait = await $`${c} wait 17`.timeout(5000).nothrow();
({ edited, now, wait: wait.running?.outputPath ?? wait.output });
```

`wait` moves to the background after 5 s, and its end is a notice with the output's path. Read that file's first line: `JSON.parse((await file(path).lines())[0])`. An unconfirmed report comes back inside the 5 s.

## Step 1

1. **`.scripts/coordinator.sh` and `.scripts/coordinator.ts`** (`RD-214` properties 1 to 6). Further files, if the size calls for them, have paths that start with `.scripts/coordinator`, because step 2 reserves that prefix. Node.js's built-in modules, `git`, `gh` and `flock` are enough.
2. **The lock** is `next-id.ts`'s `lock`, moved to a module that both import. `next-id.ts` runs when it is imported, so it can't be imported from there.
3. **The documents:**
   - **`.claude/agents/coordinator.md` §Your own session:** `RD-177` property 10 as amended. The note and `owner-stack.md` are changed with `edit` only, several entries in one call. What `status` prints stays out of the note. The questions for the owner go to `owner-stack.md` before the coordinator asks or waits. After a compaction, run `status`, and `wait` without a number.
   - **`.claude/agents/coordinator.md`, a new section on the command,** with the four facts that a caller needs: one JSON argument for many operations; all or nothing; `wait` in the background, one at a time, and its confirmation; the first line of a background task's file. The interface itself is the command's usage text.
   - **`.agents/docs/coordinator.md`:** what `owner-stack.md` is, and that `wait` is how the coordinator follows every pull request, with what each event asks for. A new head owes nothing by itself. A failed `verify` goes to the implementer. A conflict is the merge of `main` or its routing. A removal from the queue leaves the pull request open and unarmed, so it is armed again or routed by the failed job. A merge goes to the digest.
   - **`.agents/docs/work-queue.md` §Recovery:** `status` replaces `gh pr list` and `git worktree list`.
4. **The records:** `RD-214`'s and `RD-177`'s status sentences, once the pull request has its number. The pull request says `Refs #917`.

**After the merge, the coordinator** gives each entry of its note an id, as `- **<id>:** <text>`, and deletes `watch.sh` and its own queue watcher. Until then, its entries can't be addressed. `owner-stack.md` already has the form. The command finds the main checkout from any worktree, so the coordinator can use slot h's copy once the feature proof accepts it.

**The implementer never runs `edit` or `wait` against the real files.** Both write to the main checkout. `status` only reads, and it is run once for real.

### Witnesses

`.scripts/coordinator.node.test.ts`, in the `repo` project. Each row has a scratch repository with a worktree and a stub `gh` on `PATH` that prints saved answers in order, as `finding.node.test.ts` and `next-id.node.test.ts` do. The time between two reads is settable for the tests.

| # | Row | Fails when |
| --- | --- | --- |
| W-1 | a batch over both files applies in order, from a worktree, and writes the main checkout's files; standard output is one line of JSON and standard error is empty | a file of the worktree is written, or a second line is printed |
| W-2 | a batch whose second and fourth operations fail changes neither file, exits 64, and names both by place, id and cause | the first file is written before the second is checked, or the first error ends the check |
| W-3 | refused: `replace` and `remove` of an unknown id; `add` of a present one; an id that the file has twice; an unknown section; an unknown field; a text that would start an entry or a section | any of them is let through |
| W-4 | text outside the edited entries, unlabelled items and a fenced block with a `## ` line in it are the same bytes after an edit | the file is printed again from a parsed form |
| W-5 | `previous` has the text of a replaced entry that was changed by hand | it is null, or the new text |
| W-6 | the note at the limit: an `add` is refused, with the size and the longest entries; the same `add` with a `remove` that makes room passes. With the note over the limit: a batch that makes it smaller passes; a batch that only adds an `ask` passes and writes it; an `add` of a `task` is refused | the check runs for each operation, refuses a batch that doesn't make the note larger, or lets an oversized note grow |
| W-7 | 20 calls of `edit` at the same time, each adding its own entry: all 20 are there | the lock covers the write and not the read |
| W-8 | each event of the interface, from a before and an after answer, with every change of one read in one report | an event is dropped, or the first one ends the report |
| W-9 | `mergeable` going from `MERGEABLE` to `UNKNOWN` ends nothing; `CONFLICTING`, `UNKNOWN`, `CONFLICTING` is one conflict | `UNKNOWN` is taken as a value |
| W-10 | a removal and a new entry to the queue between two reads is `dequeued` with `queued: true`; the reason `merged` gives only `merged` | the entry's presence is compared, and not the removal events |
| W-11 | `verify` that failed, and after a re-run failed again on the same head, is reported twice | the result is compared, and not the check run |
| W-12 | `wait` without a number prints the last report again, with no call of `gh`; `wait <number>` doesn't; a number above the last is refused | the report is closed when it is printed |
| W-13 | two waits at the same time, one of them with an older answer: one report, and no event back to the older head | an answer that was read before the state changed is compared with it |
| W-14 | a pull request that opened and merged while nothing waited is reported, also when more closed ones than one page holds came after it | only open pull requests and known numbers are read |
| W-15 | a failed read, and an answer with `errors`, change nothing and end nothing; 10 in a row exit 1 with `gh`'s message | a missing pull request is taken as closed, or a failure ends the wait |
| W-16 | `status` gives `conflict: null` for `UNKNOWN`, `armed: true` for a queued pull request without auto-merge, `verify`'s mode for a reduced run, and a slot's changed and unpushed counts, with one call of `gh` | any of these is read from another field |
| W-17 | with `CLAUDE_CODE_AGENT` as `implementer`, `edit` and `wait` refuse and write nothing, and `status` runs | the check is missing, or covers `status` |

### After the feature proof

The [feature proof](../reviews/coordinator-tool-1/feature-proof-claude.md) of #923 asked whether `edit` accepts a batch that doesn't make an oversized note larger. It does (`RD-214` property 3, amended 2026-12-22). The implementer owes, in #923:

1. **The size check of `edit`,** with its comment: refused only when the note is over the limit and larger than it was.
2. **W-6's two new cases,** each over the limit: the `ask` alone, which the check at `a77e71eb3` refuses, and the `add` of a `task`.
3. **The status sentence** of `RD-214`'s amendment.

The usage text and the coordinator's definition stay as they are, because both are still true.

## Step 2

1. **`arm`** (`RD-214` property 7), with `RD-96`'s properties 2 and 3 as they stand when the step starts. An open question of the owner's, on pull requests that change only evidence, may amend them first.
   - **A merge of `main` without a conflict** is a commit with two parents, the second on `origin/main`, whose tree is what `git merge-tree --write-tree <parent 1> <parent 2>` gives with exit 0.
   - **A pull request that is armed, queued, closed or from a fork** is refused, and so is one whose base isn't `main`.
   - **The owner-reserved paths** come from the pushed head, and that head is the one that is armed.
2. **`coordinator.md` §Arm a pull request:** conditions 2 and 6 and the reserved list as `RD-96` amends them, the command in place of the shell check, and which conditions stay the coordinator's. Two cases stay by hand, with `gh pr merge --auto`: a revert of the coordinator's own squash commit, and what the owner tells it to arm without a review.
3. **The records:** the status sentences of `RD-214` and `RD-96`. The pull request says `Closes #917` and `Refs #464`.

**After the merge, the coordinator** deletes `arm-reviewed.sh` and `reserved.sh`, and closes #464 if nothing else of it is open.

### Witnesses

| # | Row | Fails when |
| --- | --- | --- |
| A-1 | a pull request that meets each condition is armed with its head in `--match-head-commit`, and gets the comment with _A_, the review, the run and the stamp | the head isn't passed |
| A-2 | each condition alone, broken: refused with that condition named, and no call that writes to GitHub | a check is dropped |
| A-3 | after _A_: a clean merge of `main` and a commit under `.plan/` pass; a resolved merge, a merge of another branch and a source commit are refused | a merge is taken by its parents alone |
| A-4 | each owner-reserved path and a changed `version` are refused, `.scripts/coordinator.ts` included; `.scripts/finding.ts` isn't | the list loses a path |
| A-5 | a failed fetch, a failed diff and an unreadable answer are refusals | a failed read passes as "nothing reserved" |
| A-6 | two pull requests, the first refused: the second is armed, the exit is 1, and the JSON has both | one refusal ends the call |
| A-7 | the comment fails after the arming: `armed: true`, `comment: null`, and exit 1 | the failure hides that the pull request is armed |

**`arm` isn't tried on a live pull request before its merge.** A wrong refusal costs a manual arming, and a wrong arming can land.

## Readings

Read by the architect on 2026-12-21, with `gh` 2.104.0, git 2.47.3 and Node.js 26.13.1.

1. **One request is enough.** Every open pull request, with its head, labels, `mergeable`, `autoMergeRequest`, `mergeQueueEntry`, removal events and the head's check runs, cost 4 points, of 5,000 an hour.
2. **A queued pull request has `autoMergeRequest: null`.** #884, #896 and #911 did. So "armed" is auto-merge or a queue entry.
3. **`mergeable` after a merge.** At 19:46, after #896 left the open list, all nine open pull requests were `UNKNOWN`. About 25 s later the five that weren't queued were `MERGEABLE`, and the four that were queued were still `UNKNOWN`. Three minutes earlier, two queued ones had been `MERGEABLE`.
4. **The removal event leads to the failure.** For #890, `REMOVED_FROM_MERGE_QUEUE_EVENT` has `reason: failed_checks` and `beforeCommit` `41ac3cb28`. That commit's check rollup has the queue run 50638277550, with `webkit` and `verify` failed. In the last 100 open or merged pull requests, the reasons are `merged`, `failed_checks`, `merge_conflict` and `manual`. The one `merge_conflict`, of #713, has no `beforeCommit`.
5. **`verify`'s check run doesn't exist while the run's other jobs run,** because the job needs them. #908 had ten checks of the run and none named `verify`. That is `pending`, and a head with no check of the workflow is `none`. In a reduced run, `records` isn't skipped. After a landing, one commit has two runs of `verify`, the queue's and the push's.
6. **A background task's file isn't only the command's output.** A command under `.timeout(1000)` moved to the background, went on, and its end came as a notice with the file's path. The file had the command's line, an empty line, and `[exited with code 0]`.
7. **`gh pr merge` passes `--match-head-commit` on** as `expectedHeadOid`, also when it enables auto-merge or enqueues (`pkg/cmd/pr/merge/http.go` and `merge.go` at `v2.104.0`). Read in the source and not tried.
8. **`git merge-tree` tells the two kinds of merge apart.** Of the 12 newest merge commits, 5 have the tree that it gives. The other 7 differ, and the three of those that were checked had conflicts.
9. **What follows the accepted head in practice.** #896, #908 and #911 each have one commit after it, which changes only files under `.plan/reviews/`.
10. **The files.** The note is 6.4 KB in six sections, five of them of list items, and none of its items has an id in the form of `RD-214` property 4. Every section of `owner-stack.md` starts with `## <id> — `.
