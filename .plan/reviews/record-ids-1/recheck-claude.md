# `.scripts/next-id.sh` — recheck of the feature proof

**Read at `d69faeebc`** on `repo/record-ids-1` (#366), in slot b, read-only, on 2026-11-29, on the coordinator's request. It rechecks `reviewer-1` to `reviewer-6` of the [feature proof](feature-proof-claude.md) at `2be5cc151`, against [`repo:RD-76`](../../decisions/RD-76.md) as amended at `29dae46ce` (property 6) and the plan's [_The review conventions' words_](../../record-ids-1/record-ids-plan.md#the-review-conventions-words). Evidence: [runs](checks/recheck-runs.txt), [mutations](recheck.mutations.ts) and their [summary](checks/recheck-mutations.md). No run read or wrote this repository's ledger.

**Verdict: accepted.** `verify` passes on `d69faeebc`. Each of the six findings is resolved. One new observation, `recheck-1`, is tier C, routed to the architect, and doesn't block.

## Scope

- **Covered:** what changed since `276f62dc0`, which is the three rows in `next-id.node.test.ts`, the implementer's report, `RD-76`'s amendment and the plan's words, and the four edited places. Also a search of `.agents/`, `.claude/`, `AGENTS.md` and `CONTRIBUTING.md` against amended property 6.
- **Not repeated:** the feature proof's other mutations (`i1` to `i7`, `r4` to `r6`) and its probes. `.scripts/next-id.ts`, `next-id.sh` and `entry.ts` are byte-identical to `2be5cc151`, and none of the rows that those mutations name changed.
- **Engines:** as in the feature proof. The rows are node tests in the `repo` project, which CI runs in its `chromium` job.

## CI

`verify` run [46276152133](https://github.com/ausginer/material-x/actions/runs/46276152133) on `d69faeebc` succeeds. Every job passes except `records` and `deploy`, which the workflow skips. In the `chromium` job, `entry.node.test.ts` (33) and `next-id.node.test.ts` (22) pass.

## Findings rechecked

| Finding | Result | Evidence |
| --- | --- | --- |
| `reviewer-1`, the report's format | **Resolved.** `oxfmt --check . '!packages/**'` is clean, and `static` passes. | runs; job `static` |
| `reviewer-2`, the shared ledger | **Resolved.** The row _"should give a run in another worktree the number after one that a run in the main worktree reserved"_ fails under `r1`. | summary |
| `reviewer-3`, a dead run's lock | **Resolved.** The row _"should not keep the next run waiting after a run dies while it holds the lock"_ fails under `r2`. It waits until another process holds the lock, kills the run with `SIGKILL`, and gives the next run 3 s. | summary |
| `reviewer-4`, the fetch's retry | **Resolved.** The row _"should reserve a number when the fetch fails once and then succeeds"_ fails under `r3`. Its fixture is a `remote.origin.uploadpack` wrapper. | summary |
| `reviewer-5`, the stale report | **Resolved.** The report names #366, the 22 and 33 rows, the checks after the merge and the remediation. It says `verify` is pending on the head, which was true when it was written. | report |
| `reviewer-6`, the review conventions | **Resolved,** on the architect's ruling. See below. | diff, search |

**The mutations.** `r1` to `r3` ran with `@ydinjs/mutator` at `d69faeebc`, with the feature proof's edits unchanged and the new rows as their expectations. 22 rows ran unmutated, each mutation failed exactly its row, and the run exited 0. The implementer's own `r1` to `r3` (in `.plan/record-ids-1/next-id.mutations.ts`) have identical edits. Under `r2`, the mutated holder outlives its row, as the mutation intends, and leaves `sleep 3600` holding the fixture's lock. The reviewer killed those processes after the run. That is a cost of the mutation, not of the row.

**`reviewer-6` against amended property 6.** Each of the four places reads as the plan's words:

- `review-findings.md`'s paragraph is replaced whole by _"A number comes from its allocator, and no review allocates one."_
- `consolidator.md`'s _Then consolidate_ now ends _"propose decisions without a number … no summary numbers a finding."_
- `consolidator.md`'s witness paragraph keeps only _"A mechanical witness you cite must prove every claim you attach to it"_ and the sentence after it.
- `agent-workflow.md`'s sentence is _"How a number is given, and a review's local ids, follow `review-findings.md`."_

`RD-76` keeps the old text. A search for _canonical_, _high-water_, _Local →_, _allocat_ and _mint_ finds no remaining instruction that a pass, a summary or the consolidator propose, mint or register a numbered id, or keep a high-water mark. _"A summary's headings must not claim the ids they propose"_ stays, as the plan's words say.

## New observation

### recheck-1 — `RI-` is a series that the record allocates, and nothing hands out its number

**Tier C. Routed to the architect.** It doesn't block.

- **Current behavior:** `review-findings.md:33` says _"The repository's record allocates its `RD-` and `RI-`"_. The new paragraph at line 29 says a number comes from `next-id.sh` for a family that a scope row names as `minted`, or is an issue's. `repo`'s row names only `RD`, so `.scripts/next-id.sh repo:RI` is refused with exit 64, and its message says _"a finding is an issue"_. `RI-` has no entry today: the plan's reading 1 records that, and `RD-76` property 1 lists `RD` alone for `repo`.
- **Why it is a problem:** an architect who records the first `RI-` entry has no allocator, and the refusal points at findings, which `RI-` isn't. Amended property 6 says _"A number comes from the script or is an issue's."_
- **Evidence:** `review-findings.md:29` and `:33`; `entry.ts`'s `repo` row; `next-id.ts`'s refusal message.
- **Required property:** every series that a register still allocates has a stated way to get its next number, or the documents stop naming it as allocated. Which of the two is the architect's call under `RD-76` property 1.
