# `.scripts/next-id.sh` — feature proof

**Read at `2be5cc151`** on `repo/record-ids-1` (#366), in slot b, read-only, on 2026-11-29, on the coordinator's request. The governing record is [`repo:RD-76`](../../decisions/RD-76.md) with the owner's Q1 (a) and Q2 (a), its [plan](../../record-ids-1/record-ids-plan.md), and the implementer's [report](../../record-ids-1/record-ids-report.md) with its [witnesses](../../record-ids-1/checks/witnesses.txt). The reviewer's own runs: [runs](checks/runs.txt), [mutations](next-id.mutations.ts) with their [summary](checks/next-id-mutations.md) and [report](checks/next-id-mutations.json), and [probes](probes/probes.sh) with their [output](checks/probes.txt). No run read or wrote this repository's ledger: every row and probe builds its own fixture repository.

**Verdict: not accepted.** `verify` fails on the head, in `static`'s `fmt-check` (`reviewer-1`). The script behaves as `RD-76` properties 1 to 3 require, in every case the reviewer ran. Two of property 3's mechanisms have no row that fails when they are removed (`reviewer-2`, `reviewer-3`). The merge with `main` lost nothing from either side, and `ID-5`'s documents say what property 6 lists.

## Scope

- **Covered:** `.scripts/next-id.ts` and `next-id.sh` against `RD-76` properties 1 to 3 and the plan's `ID-1` to `ID-3` and _Tests_; `.scripts/next-id.node.test.ts` (19) and `entry.node.test.ts` (33); `entry.ts` after the merge `ce260a640`, against both sides; `ID-5`'s documents against property 6 (`agent-workflow.md` §Parallel units, `coordinator.md`, `CONTRIBUTING.md` _Reading one entry of a record_ and its change record) and `RD-64`'s dated note; a search of `.agents/`, `.claude/agents/`, `AGENTS.md` and `CONTRIBUTING.md` for text that still names a single minter or a hand-chosen number; the implementer's question about `review-findings.md:29`.
- **Not covered:** properties 4 and 5 as practice (who runs the script), which no code checks; `entry.ts`'s `--frozen` and frozen printing, which #353's review covered and the merge didn't change; Markdown link checks beyond the links that this unit adds, which resolve.
- **Engines.** The affected files are node tests in the `repo` project, which reads no engine. CI runs them in the `chromium` job only. Firefox and WebKit have no affected file, and the mutations ran once.

## CI

`verify` run [46274135911](https://github.com/ausginer/material-x/actions/runs/46274135911) on `2be5cc151`, a full run:

- `chromium` (job 141381646709): `entry.node.test.ts` (33) and `next-id.node.test.ts` (19) pass. `firefox` and `webkit` pass. The run's conclusion is _failure_, from `static` alone.
- `static` (job 141381567768) fails at `aube exec just fmt-check`: `.plan/record-ids-1/record-ids-report.md`, _"Format issues found in above 1 files"_. `lint` and `typecheck` were skipped after it (`reviewer-1`).
- The run on `7ad766235` was cancelled by the push of `2be5cc151`. No earlier commit of the branch has a run, because the branch had no pull request before `7ad766235`.

## Mutations

Run with `@ydinjs/mutator` at `2be5cc151` in one engine: 19 rows unmutated, and every outcome as expected (exit 0). The file ran from the reviewer's scratch directory and is committed here unchanged.

| Mutation | Source | Rows that fail |
| --- | --- | --- |
| `i1` no-lock | implementer, repeated | the ten concurrent runs |
| `i2` no-ledger | implementer, repeated | the ledger's number, the gap, the ten concurrent runs |
| `i3` no-fetch | implementer, repeated | the number only on `origin`; the fetch that fails twice |
| `i4` no-refs | implementer, repeated | `origin`'s number, the unpushed branch's, the index's |
| `i5` no-worktrees | implementer, repeated | the untracked file's number |
| `i6` missing-throws | implementer, repeated | the missing worktree |
| `i7` rf-handed-out | implementer, repeated | `repo:RF`'s refusal |
| `r1` ledger-per-worktree: the ledger is in the running worktree's own git dir | reviewer | **none** (`reviewer-2`) |
| `r2` dead-run-holds: the lock's holder outlives a run that dies | reviewer | **none** (`reviewer-3`) |
| `r3` no-retry: a fetch that fails once stops the run | reviewer | **none** (`reviewer-4`) |
| `r4` ledger-before-lock: the ledger is read before the lock | reviewer | the ten concurrent runs |
| `r5` no-origin-refs: `refs/remotes/origin` isn't read | reviewer | the number only on `origin` |
| `r6` no-index: `.plan/00-index.md` isn't read on refs | reviewer | the index's number |

All seven of the implementer's mutations were repeated, and each fails the rows in its record. None was read from the record alone.

## The merge with `main`

`git diff origin/main HEAD -- .scripts/entry.ts` and `git diff 6dfb4e9be b1d5b1097 -- .scripts/entry.ts`, compared:

- **`main`'s side is whole:** `frozenFamilies` in `Scope` and in the `drag` and `repo` rows, its comment sentence, `--frozen` in the command line and its usage line, the frozen paragraph printed after a frozen entry, and `checkFrozen`, which the diff doesn't touch.
- **The branch's side is whole:** `Scope`, `SCOPES`, `Document`, `Heading`, `headings()` and `workingTree()` exported, `workingTree()`'s `repository` parameter, `minted` in the type and the rows, and the command line in `main()` under `import.meta.main`.
- **One clause of the branch's comment is not carried:** _"a family absent from it is frozen"_. The merged comment says only what `minted` names, which is the accurate statement, because an unknown family is absent too.

`entry.node.test.ts` passes 33 rows locally and in CI.

## `ID-5`

Each place in property 6 says what the property requires. `agent-workflow.md` _Who runs where_ names any architect in any slot and the script, and keeps the challenge's boundary. _A decision is a file_ names the script in place of the single minter. `coordinator.md` drops the routing to the main slot's architect and the count of index conflicts. `CONTRIBUTING.md` has the command and a change-record row. `RD-64`'s dated note supersedes property 8. No other text in the documents that were searched names a single minter or the main slot's privilege. The change-record row of 2026-11-21 (`CONTRIBUTING.md:473`) still says _"proposed for the main slot's architect"_. That is a record of a past change, and it isn't counted.

**The implementer's question, `review-findings.md:29`:** _"There is no collision-free allocator for a series the record numbers by hand."_ After this unit the record numbers no series by hand. `RD`, `DRD`, `DRO` and `DRI` come from the script, which is collision-free for runs on this machine (rows, `P1`). A finding is an issue that GitHub numbers, and `RF`, `RQ` and `DRF` are frozen. Read as a statement about the series that the record still numbers, the sentence is false. Read as the paragraph's premise, it describes summaries that propose canonical finding ids, which `RD-56` already ended: the next paragraph says _"No pass or summary gives a finding a number."_ See `reviewer-6`.

## Findings

### reviewer-1 — `verify` fails on the head: the implementer's report fails `fmt-check`

**Tier C, blocking.**

- **Current behavior:** `oxfmt --check . '!packages/**'` rejects `.plan/record-ids-1/record-ids-report.md`. Formatting a copy changes only the final newline, which oxfmt removes. CI's `static` fails on it, and its `lint` and `typecheck` steps don't run.
- **Why it is a problem:** nothing is accepted until `verify` passes on its head (`handoff.md`, `test-architecture.md` _Engines in development and in review_). The file came in `b1d5b1097`, before the pull request existed, so no run read it until now.
- **Evidence:** job 141381567768's log; [runs](checks/runs.txt).
- **Required property:** `verify` passes on the head that is proposed for merging, with `lint` and `typecheck` run.

### reviewer-2 — no row shows that worktrees share one ledger

**Tier B.**

- **Current behavior:** the head keeps the ledger in `git rev-parse --git-common-dir`, and a run in a second worktree reads what a run in the main worktree reserved (`P1`: `RD-2`, then `RD-3`). Every row runs the script in the fixture's main worktree, whose git dir is the common dir. The test's own `ledger()` helper reads the common dir from that worktree too. `r1`, which keeps the ledger in the running worktree's own git dir, fails no row. Under `r1`, `P1` gives `RD-2` in both worktrees.
- **Why it is a problem:** `RD-76` property 3 places the ledger in the common `.git` so that every slot reads the same file. That is the mechanism of Q1 (a), and the reason the decision gives for it: two slots that each reserve a number, which nothing has written yet, must not get the same one. A regression of exactly that case would pass every row.
- **Evidence:** `r1` in [the summary](checks/next-id-mutations.md); `P1` in [probes](checks/probes.txt).
- **Required property:** a row fails when two runs in different worktrees of one repository can get one number.

### reviewer-3 — no row shows that a run that dies holding the lock doesn't block the next

**Tier B.**

- **Current behavior:** at the head, after a run is killed with SIGKILL in its critical section, the next run completes in 0.1 s (`P2`). `r2` makes the lock's holder a detached process that ignores its standard input, and releases it by killing its process group. Every row still passes, because every row's runs end normally. Under `r2`, `P2`'s next run waits until `timeout` kills it at 15 s, and `ps` shows the dead run's `flock` and `sleep` still holding `record-ids.lock` 188 s later.
- **Why it is a problem:** `RD-76` property 3 requires _"A lock left by a process that died doesn't block forever."_ The implementer's design meets it (the pipe closes when the process ends), but no row fails when that mechanism goes. The report's _Rows_ and witness table don't name this property.
- **Evidence:** `r2` in [the summary](checks/next-id-mutations.md); `P2` and the `ps` listing in [probes](checks/probes.txt).
- **Required property:** a row fails when a run that dies while it holds the lock leaves the next run waiting.

### reviewer-4 — the fetch's retry has no row, and a fixture can arrange it

**Tier C.**

- **Current behavior:** at the head, a fetch that fails once and then succeeds reserves a number (`P3`: exit 0, `RD-2`). `r3` makes the first failure stop the run, and fails no row. The report says the retry _"can't be arranged in a fixture without a hook in the fetch itself"_. `P3` arranges it with `remote.origin.uploadpack` set to a wrapper that fails on its first call, with no change to the script. Under `r3`, `P3` exits 1.
- **Why it is a problem:** `RD-76` property 2 and `ID-2` keep the retry for two sessions that fetch at once. The report's reason for leaving it without a row is contradicted. The consequence of a regression is bounded: the run exits 1 and reserves nothing.
- **Evidence:** `r3` in [the summary](checks/next-id-mutations.md); `P3` in [probes](checks/probes.txt).
- **Required property:** a row fails when a fetch that fails once and then succeeds reserves nothing.

### reviewer-5 — the implementer's report describes the unit before the merge and the pull request

**Tier C.**

- **Current behavior:** `record-ids-report.md` was last changed in `b1d5b1097`. It says that `ID-5`'s documents wait and _"the unit isn't finalized and has no pull request yet"_, counts _"`entry.node.test.ts`'s 26 rows"_, and lists `ID-5` under _What is left_. At the head, `ID-5` is in `7ad766235`, #366 is open, `entry.node.test.ts` has 33 rows, and `RD-76` says _"Implemented by #366"_. The report names no head and no `verify` state. The pull request's description has the current counts.
- **Why it is a problem:** `handoff.md` _Record the handoff_ requires, for a unit with a pull request, its head and `verify`'s state, and the record is where the next role reads them.
- **Evidence:** `git log -- .plan/record-ids-1/record-ids-report.md`; the report's _Rows_, _Checks_ and _What is left_.
- **Required property:** the unit's record describes the head that is proposed for merging, its checks after the merge, and `verify`'s state.

### reviewer-6 — `review-findings.md`'s paragraph on canonical ids no longer describes any series

**Tier B. Routed to the architect.** It partly predates this unit.

- **Current behavior:** `review-findings.md:29` says that _"there is no collision-free allocator for a series the record numbers by hand"_, that a summary proposes canonical ids, and that _"a pass that mints an id writes its entry into the owning register"_. After #353, every finding series is frozen and no pass or summary numbers a finding (the next paragraph). After this unit, every series that the record still numbers comes from `next-id.sh`. `consolidator.md:19` still tells the consolidator to _"propose canonical `I-` ids … for the register"_.
- **Why it is a problem:** a role that reads the paragraph is told to propose or mint ids in registers that are frozen, for a reason that is no longer true.
- **Evidence:** `review-findings.md:29-31`; `consolidator.md:19`; `RD-56`'s frozen paragraphs; `RD-76` property 1.
- **Required property:** the review conventions describe how a finding and a decision get their numbers after `RD-56` and `RD-76`. `RD-76` property 6 doesn't list `review-findings.md` or `consolidator.md`, so whether this unit or another changes them is the architect's call.

## Not findings

- **The implementer's `probes/mutate.py` edits `.scripts/next-id.ts` in the invoking checkout and restores it.** `RD-65` property 4 applies mutations in a scratch copy. The documentation unit of `RD-65` hasn't merged, and no role definition names the mutator yet, so nothing required its use. Its outcomes agree with `i1` to `i7` above.
- **Ten concurrent runs in the real repository fetch at once,** and the row's fixture has nothing to fetch. A fetch that fails on a ref's lock twice exits 1 and reserves nothing, as property 2 allows.
