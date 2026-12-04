# A script that hands out record identifiers — implementer's report

**Implements** [`repo:RD-76`](../decisions/RD-76.md), on `repo/record-ids-1` from `6dfb4e9be`, in #366: properties 1 to 3 by the [plan](record-ids-plan.md)'s `ID-1` to `ID-3` and its _Tests_, and property 6 by `ID-5`'s documents. Requested by the coordinator on 2026-11-29. The [feature proof](../reviews/record-ids-1/feature-proof-claude.md) at `276f62dc0` didn't accept `2be5cc151`. Its findings `reviewer-1` to `reviewer-6` are remediated as described [below](#remediation-of-the-feature-proof).

## What was built

- **`.scripts/next-id.sh <scope>:<family>`,** a wrapper of `next-id.ts`, as `entry.sh` is of `entry.ts`. It prints one address, such as `repo:RD-78`, and writes no record file.
- **The families are `entry.ts`'s scope rows.** Each row gains `minted`: `RD` for `repo`, and `DRD`, `DRO` and `DRI` for `drag`. A family absent from it, a retired scope's (`drag2` has none) and an unknown scope's are refused with exit 64. The message says that a finding is an issue with a `tier:` label. An address that isn't `<scope>:<family>`, such as a bare `RD`, is refused with exit 64 too.
- **`entry.ts` exports** `SCOPES`, `headings()` and `workingTree()`, which now takes the worktree to read. Its command line runs under `import.meta.main`, so importing it runs nothing. `ENTRY` stays private: exporting it needs a type annotation under `isolatedDeclarations`, which oxlint's `no-inferrable-types` refuses, and `headings()` is the same pattern.
- **The reading** (`ID-2`): `git fetch origin`, tried once more after 500 ms. A second failure exits 1 and reserves nothing. Then `git grep` reads every `refs/heads` and `refs/remotes/origin` tree for the family's headings in the scope's current-state paths. `git worktree list` gives each worktree, whose files are read as files, untracked ones included. A worktree whose path is missing is skipped and named on standard error.
- **The ledger and the lock** (`ID-3`): `record-ids` in `git rev-parse --git-common-dir`, one tab-separated line per number: the address, the time, the worktree and the branch. The ledger is read and appended under `flock(1)` on `record-ids.lock`, held by a child process whose standard input is the script's pipe. When the script ends in any way, the pipe closes, the child exits and the kernel releases the lock. So a run that died leaves no lock to detect or break, and no process ID is read, which another PID namespace would make unreliable. `flock` is util-linux's, in the devcontainer and on GitHub's Ubuntu runner.
- **A test hook,** `NEXT_ID_TEST_HOLD_MS`, holds a run between reading the ledger and appending to it, so that the concurrency row overlaps runs exactly where the lock matters.

## Rows

`.scripts/next-id.node.test.ts` (22), in the `repo` project. Each row builds a fixture: a bare `origin` and its clone, with copies of the three scripts, so each run reads and writes the fixture's own ledger and never this repository's.

- **Sources:** one more than the worktree's highest; each family read on its own (`DRD-40` doesn't move `RD`); a number only on `origin` (another clone's pushed branch); only on a local branch that isn't pushed; only in another worktree's untracked file; only in an index on a branch from before the move; only in the ledger.
- **Gap:** a reserved number that is never written isn't handed out again.
- **The ledger's line:** the address, a time, the worktree and the branch.
- **Concurrency:** ten runs started at once, each held 100 ms in the critical section, give ten consecutive numbers.
- **Two worktrees share the ledger:** a run in a second worktree, after a run in the main worktree reserved `RD-2`, gives `RD-3`.
- **A run that dies holding the lock** doesn't block the next: a run held in its critical section is killed with `SIGKILL`, and the next run gives `RD-2` within 3 s.
- **A missing worktree** is skipped and named, and the run succeeds.
- **A fetch that fails once and then succeeds** reserves a number. `remote.origin.uploadpack` is a wrapper that exits 1 on its first call.
- **A fetch that fails twice** exits 1, prints no address and leaves no ledger.
- **Refusals,** exit 64 and no ledger: `repo:RF`, `repo:RQ`, `drag:DRF`, `drag2:D`, `boxquad:BQ` and `repo:XD`, each saying where a finding goes, and the bare `RD`.

`entry.node.test.ts`'s 33 rows pass with `entry.ts`'s exports, after the merge with `main`.

## Witnesses

[Reading](checks/witnesses.txt), [script](probes/mutate.py). Each mutation edits `next-id.ts` once:

| Mutation | Rows that fail |
| --- | --- |
| `no-lock`: the ledger is read and appended without the lock | the ten concurrent runs |
| `no-ledger`: the ledger isn't read | the ledger's number, the gap, the ten concurrent runs |
| `no-fetch`: no fetch | the number only on `origin`; the failing fetch |
| `no-refs`: no ref is read | `origin`'s number, the unpushed branch's, the index's |
| `no-worktrees`: no worktree's files are read | the untracked file's number |
| `missing-throws`: a missing worktree stops the run | the missing worktree |
| `rf-handed-out`: `RF` is handed out | `repo:RF`'s refusal |

The feature proof's `r1` to `r3`, with their edits unchanged, each fail the row added for them ([mutations](next-id.mutations.ts), [summary](checks/next-id-mutations.md)). They ran with `@ydinjs/mutator` at `bc7570420`, in a scratch worktree that it creates and removes. 22 rows passed unmutated, and the mutator exited 0:

| Mutation | Rows that fail |
| --- | --- |
| `r1` ledger-per-worktree: the ledger is in the running worktree's own git dir | the second worktree's run |
| `r2` dead-run-holds: the lock's holder outlives a run that dies | the run after a dead one |
| `r3` no-retry: a fetch that fails once stops the run | the fetch that fails once |

## Checks

At `bc7570420`, after the merge with `main` at `3c6073894` (`ce260a640`):

- The `repo` project's `next-id.node.test.ts` (22) and `entry.node.test.ts` (33) pass, three runs in a row.
- `entry.sh --duplicates` and `entry.sh --frozen` pass.
- oxfmt, oxlint and eslint are clean on the scripts and the rows.
- `tsc -p tsconfig.json` reports only `.storybook/docs/cem.ts`, which imports `custom-elements.json`, which is generated by a build that this unit doesn't run. The file is unchanged.
- The script was not run against this repository, so its ledger holds nothing from this unit.
- `verify` on `2be5cc151` failed in `static` alone, on this report's format (`reviewer-1`). On the head after this remediation it is pending.

## Remediation of the feature proof

- **`reviewer-1`:** this report is formatted with oxfmt.
- **`reviewer-2` to `reviewer-4`:** the three rows above, with `r1` to `r3` as their witnesses.
- **`reviewer-5`:** this report describes the head, the checks after the merge and `verify`'s state.
- **`reviewer-6`:** on Architect B's ruling, which amends `RD-76` property 6 (`29dae46ce`), the four places in the plan's _The review conventions' words_ use its words:
  - `review-findings.md`'s paragraph on how a number is given;
  - `consolidator.md`'s _Then consolidate_;
  - `consolidator.md`'s paragraph that opened _Allocate each canonical prefix independently_;
  - the last sentence of `agent-workflow.md`'s paragraph on the repository's record.

## What is left

Nothing in the unit. The pull request is #366, and `RD-76`'s status says it is implemented by #366. Acceptance waits for `verify` on the head.
