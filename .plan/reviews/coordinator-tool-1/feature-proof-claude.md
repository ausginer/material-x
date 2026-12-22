# #923 (Refs #917, step 1): feature proof

**Files read at `a77e71eb3`**, the head of `repo/coordinator-tool-1` and of #923, in slot h. The branch's base on `main` is `b23549615`.

Written by the reviewer on 2026-12-21, on the coordinator's task.

**Governing records:** [`repo:RD-214`](../../decisions/RD-214.md) properties 1 to 6, [`repo:RD-177`](../../decisions/RD-177.md) property 10 as amended, and the [plan](../../coordinator-tool-1/coordinator-tool-plan.md)'s §The interface, §Step 1 and witnesses W-1 to W-17. Step 2 (`arm`, property 7) isn't this unit's.

**Rechecked on 2026-12-22: #923 is accepted at `2f0eccdc7`,** as the [recheck](#recheck-at-2f0eccdc7) says. The rest of this report is as it was written at `a77e71eb3`.

**Verdict: #923 isn't accepted at `a77e71eb3`, for one finding in a document (reviewer-1).** The command holds properties 1 to 6 and the owner's batching requirement, every witness row fails without its mechanism, and the command worked against GitHub and against copies of the live files. `verify` passed on this head. A repair of reviewer-1 asks for a recheck of that line and `verify` on the new head, nothing else.

## Scope

- **Read:** the whole diff against `b23549615`: the five `.scripts/coordinator*` files, `lock.ts`, the change of `next-id.ts`, the test file, the three documents and the three records. The implementer's return, through the coordinator.
- **From CI:** `verify` run [50888634781](https://github.com/ausginer/material-x/actions/runs/50888634781), a full run on this head, passed; `records` and `deploy` were skipped. Its `chromium` job ran `coordinator.node.test.ts`, 51 rows, and `next-id.node.test.ts`, 22 rows, and both passed.
- **Ran locally:** `coordinator.node.test.ts` and `next-id.node.test.ts` unmutated, 73 of 73 rows; the 40 mutations of [checks/mutations.md](checks/mutations.md); `oxfmt --check`, `oxlint` and `eslint` on the changed files, all clean; and the probes below.
- **Engines:** the unit has no browser row. Its files are in the `repo` project, which CI runs in the `chromium` job only, so Firefox and WebKit owe this unit nothing, and the mutations ran once each, in Node.js.
- **Not run:** `edit` and `wait` on the main checkout's files. Every run of them was in a scratch repository with a stub `gh`.
- **No baselines proposal is owed:** the unit draws nothing.
- **The implementer's mutations aren't listed anywhere:** the pull request says 16, without naming them. So every mutation here is this review's.

## The properties

| Property | Reading |
| --- | --- |
| 1. `coordinator.sh` wraps a TypeScript file; it finds the main checkout from git; `wait` and `edit` refuse another role | **Holds.** Run from a worktree, `edit` writes the main checkout's files (W-1, mutation M5). `edit` and `wait` refuse `implementer` and write nothing, and `status` runs (W-17, M14, M15) |
| 2. Batching: many operations in one JSON argument; one line of JSON and nothing else; 64 and 1; no lost edit | **Holds.** The [Code Mode probe](#the-owners-requirement-one-repl-script) ran the plan's example. The lock covers the read (W-7, M1, M2). The real `status` printed one line and nothing on standard error |
| 3. `edit`: by id, all or nothing, `previous`, the 10 KB limit | **Holds,** with the readings of [the implementer's differences](#the-implementers-differences) below (W-2, W-3, W-5, W-6; M3, M6 to M8, M11 to M13) |
| 4. Markdown that the owner edits; other text byte for byte | **Holds** (W-4, M9, M10). On copies of the live `owner-stack.md` and note, each of the five asks was removed alone with the rest unchanged, and an `add` to three of the note's sections changed nothing else |
| 5. `status`: one request, the slots from git, `UNKNOWN` as unknown | **Holds** (W-16, M16 to M18, M37). Run for real, it read 9 open pull requests and 12 slots, with #908 and #913 `armed: true` by their queue entries and `conflict: null` |
| 6. `wait`: every change, repeated until confirmed, nothing from what isn't known, by check run, opened and closed between reads, once a minute | **Holds** (W-8 to W-15; M19 to M36, M39, M40). `readAll`, run alone against GitHub, read 9 open and 2 closed pull requests with no error |

## The owner's requirement: one REPL script

**The plan's example runs as written,** in one script of this session's REPL, against a scratch repository with a stub `gh`:

- **One `edit`** removed an ask, added one, moved a task to another section and added one. A text with a quote, backticks, `$HOME`, `${x}`, `$(date)` in a fenced block, `é` and line breaks reached both files byte for byte, because `$` passes the JSON as one argument.
- **`status` and `wait`** each gave one line that `.json()` reads.
- **A refused batch** with `.nothrow()` gave exit 64 and both failures, by place, id and cause.
- **`wait 1` under `.timeout(5000)`** moved to the background, ended 60 s later at the stub's new head, and its file had the report, an empty line and `[exited with code 0]`. `JSON.parse((await file(path).lines())[0])` read the report, and `status` then gave `unconfirmed: 2`.

## The implementer's differences

| Difference | Reading against the records |
| --- | --- |
| A reading of `wait` costs 5 points | **True:** with `rateLimit { cost }` added, `wait`'s query cost 5 and `status`'s 4. `RD-214`'s _Costs and limits_ says "about 4". No property depends on it: 60 readings an hour are 300 of 5,000. The sentence is the architect's to correct, if he wants it exact |
| A new pull request's `opened` comes with its finished state | **Within property 6,** which asks for every change that a read found. As `verify` is compared by its check run, a run that finished before the first read of a new pull request would otherwise never be reported. Witnessed (M32) |
| `edit` refuses an unclosed code block | **Within property 4.** After such a block, an added entry would be inside it and couldn't be addressed. The text's refusal is witnessed. The file's isn't (M38, reviewer-2) |
| `previous` holds the whole entry | **Within property 3,** whose reason is that the owner's words aren't lost unseen: the heading or the mark is more, not less. The usage text says so. A consequence for the caller: `previous` can't be sent back as `text` unchanged, because its first line would start a section or an entry, and `edit` refuses it |
| `status` leaves out a missing worktree and calls the main checkout `main` | **Within property 5.** The main checkout isn't a slot, and naming it adds a row. A locked worktree whose directory is gone has nothing for git to read, and would otherwise fail the call. Witnessed (M37) |
| While the note is over its limit, a batch that changes only `owner-stack.md` is refused | **As property 3 is written** ("no smaller than it was"). The note can only be over the limit by a hand edit. Then the coordinator can't write a question before asking it, as `RD-177` property 10 requires, unless the same batch makes the note smaller, which the refusal's list of the longest entries helps with. **A question for the architect, not a defect:** whether a batch that leaves the note's size unchanged should pass |

## Findings

### Two events of `coordinator.md` §Follow the pull requests are one list item (reviewer-1)

- **Tier C**, blocking acceptance at this head. **Route:** the implementer, on this branch.
- **Current:** `.agents/docs/coordinator.md` line 62 is ``- **`head`:** nothing by itself.- **`verify`:** passed, continue …``. The list has six items. `verify`'s instruction is the tail of `head`'s, and a rendered page shows no `verify` item.
- **Required:** plan §Step 1 item 3 asks for each event with what it asks for, and the decision's events are seven. `oxfmt --check` passes the file, because the joined line is valid Markdown, so no gate sees it.

### Two mechanisms survive their mutation (reviewer-2)

- **Tier C**, not blocking. **Route:** the implementer, a row each, on this branch or after it.
- **M38:** without the refusal of a file whose code block isn't closed, all rows pass. The rows give the refusal only a text with an open block.
- **M39:** when a pull request is new to the state, its removals from the queue before the last reading count as known. Without that filter, all rows pass. With it gone, a pull request that reopens, or that the open list missed, would report an old removal as `dequeued`, which property 6 calls no change.

## Not findings

- **Removing a task leaves its blank lines.** A probe that moved a task out of a section and added another left two blank lines before the next heading. Property 4 keeps the writer's text, and Markdown renders the same.
- **Writing both files isn't atomic across them.** Each is renamed into place, so a call that dies between the two renames leaves one changed. Property 2 asks for each file whole, and property 3's all or nothing is about which operations apply.

## Recheck at 2f0eccdc7

**#923 is accepted at `2f0eccdc7`, with no finding open.** reviewer-1 and reviewer-2 are resolved, and the size check holds `RD-214` property 3 as amended on 2026-12-22. Written by the reviewer on 2026-12-22, on the coordinator's task.

- **Read:** `315f5cdf2..2f0eccdc7` in slot h, against the amended property 3 and the plan's [After the feature proof](../../coordinator-tool-1/coordinator-tool-plan.md#after-the-feature-proof). The change is the size check, four rows, one line of `coordinator.md` and a status sentence. The rest of the proof stands and wasn't read again.
- **From CI:** `verify` run [50992172414](https://github.com/ausginer/material-x/actions/runs/50992172414), a full run on this head, passed. `records` and `deploy` were skipped.
- **Ran locally:** `coordinator.node.test.ts` and `next-id.node.test.ts` unmutated, 77 of 77 rows; the seven mutations below; `oxfmt --check` on the changed files, and `oxlint` and `eslint` on the two TypeScript files, all clean. As before, the unit has no browser row, so the mutations ran once each, in Node.js.

| Subject | Reading |
| --- | --- |
| reviewer-1 | **Resolved.** `head` and `verify` are two items, and the list has the decision's seven events |
| reviewer-2, M38 | **Resolved.** Without the refusal of a file whose code block isn't closed, its new row fails |
| reviewer-2, M39 | **Resolved.** Without the filter, the new pull request's old removal is reported and the new row fails. It also fails when every removal counts as known (M43), so the row holds both sides |
| Property 3, the limit | **Holds.** The batch is refused only when the note is over the limit and larger than it was, and the comment says the same |
| W-6, the `ask` alone | **Holds.** The row reads both files: the `ask` is written and the note is unchanged. It fails with the check of `a77e71eb3` (M41) |
| W-6, the `add` of a `task` to an oversized note | **Holds.** The row reads the refusal and that neither file changed. It is the only row that fails when an oversized note may grow (M42) |
| The status sentence of the amendment | **Present:** `RD-214` says "Implemented by #923" after it |

The mutations are in [checks/mutations.md](checks/mutations.md#recheck-at-2f0eccdc7).
