# A script that hands out record identifiers — implementer's report

**Implements** [`repo:RD-76`](../decisions/RD-76.md) properties 1 to 3, on `repo/record-ids-1` from `6dfb4e9be`, by the [plan](record-ids-plan.md)'s `ID-1` to `ID-3` and its _Tests_. Requested by the coordinator on 2026-11-29. `ID-5`'s documents wait for `main`'s text after `RD-56`'s stage 4 merges (#353), because both change the same lines of `agent-workflow.md` and `coordinator.md`. So the unit isn't finalized and has no pull request yet ([below](#what-is-left)).

## What was built

- **`.scripts/next-id.sh <scope>:<family>`,** a wrapper of `next-id.ts`, as `entry.sh` is of `entry.ts`. It prints one address, such as `repo:RD-78`, and writes no record file.
- **The families are `entry.ts`'s scope rows.** Each row gains `minted`: `RD` for `repo`, and `DRD`, `DRO` and `DRI` for `drag`. A family absent from it, a retired scope's (`drag2` has none) and an unknown scope's are refused with exit 64. The message says that a finding is an issue with a `tier:` label. An address that isn't `<scope>:<family>`, such as a bare `RD`, is refused with exit 64 too.
- **`entry.ts` exports** `SCOPES`, `headings()` and `workingTree()`, which now takes the worktree to read. Its command line runs under `import.meta.main`, so importing it runs nothing. `ENTRY` stays private: exporting it needs a type annotation under `isolatedDeclarations`, which oxlint's `no-inferrable-types` refuses, and `headings()` is the same pattern.
- **The reading** (`ID-2`): `git fetch origin`, tried once more after 500 ms. A second failure exits 1 and reserves nothing. Then `git grep` reads every `refs/heads` and `refs/remotes/origin` tree for the family's headings in the scope's current-state paths. `git worktree list` gives each worktree, whose files are read as files, untracked ones included. A worktree whose path is missing is skipped and named on standard error.
- **The ledger and the lock** (`ID-3`): `record-ids` in `git rev-parse --git-common-dir`, one tab-separated line per number: the address, the time, the worktree and the branch. The ledger is read and appended under `flock(1)` on `record-ids.lock`, held by a child process whose standard input is the script's pipe. When the script ends in any way, the pipe closes, the child exits and the kernel releases the lock. So a run that died leaves no lock to detect or break, and no process ID is read, which another PID namespace would make unreliable. `flock` is util-linux's, in the devcontainer and on GitHub's Ubuntu runner.
- **A test hook,** `NEXT_ID_TEST_HOLD_MS`, holds a run between reading the ledger and appending to it, so that the concurrency row overlaps runs exactly where the lock matters.

## Rows

`.scripts/next-id.node.test.ts` (19), in the `repo` project. Each row builds a fixture: a bare `origin` and its clone, with copies of the three scripts, so each run reads and writes the fixture's own ledger and never this repository's.

- **Sources:** one more than the worktree's highest; each family read on its own (`DRD-40` doesn't move `RD`); a number only on `origin` (another clone's pushed branch); only on a local branch that isn't pushed; only in another worktree's untracked file; only in an index on a branch from before the move; only in the ledger.
- **Gap:** a reserved number that is never written isn't handed out again.
- **The ledger's line:** the address, a time, the worktree and the branch.
- **Concurrency:** ten runs started at once, each held 100 ms in the critical section, give ten consecutive numbers.
- **A missing worktree** is skipped and named, and the run succeeds.
- **A fetch that fails twice** exits 1, prints no address and leaves no ledger.
- **Refusals,** exit 64 and no ledger: `repo:RF`, `repo:RQ`, `drag:DRF`, `drag2:D`, `boxquad:BQ` and `repo:XD`, each saying where a finding goes, and the bare `RD`.

`entry.node.test.ts`'s 26 rows pass with `entry.ts`'s exports.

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

The retry of a fetch has no row: a fetch that fails once and then succeeds can't be arranged in a fixture without a hook in the fetch itself.

## Checks

The `repo` project's `next-id.node.test.ts` (19) and `entry.node.test.ts` (26) pass, the first in four runs. `entry.sh --duplicates` passes on the branch. oxfmt, oxlint and eslint are clean on the three `.ts` files. `tsc -p tsconfig.json` reports only `.storybook/docs/cem.ts`, which imports `custom-elements.json`, which is generated by a build that this unit doesn't run. The file is unchanged. The script was not run against this repository, so its ledger holds nothing from this unit.

## What is left

- **`ID-5`'s documents, on `main`'s text after #353 merges:** `agent-workflow.md` §Parallel units (_Who runs where_ and _A decision is a file_), `coordinator.md`'s paragraph on several units, and `CONTRIBUTING.md`'s _Reading one entry of a record_ with a row in its change record. Then the pull request, and `RD-76`'s status sentence in a commit after it opens.
