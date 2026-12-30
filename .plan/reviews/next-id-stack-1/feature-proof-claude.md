# Feature proof of the repair of `next-id.sh` for any number of branches (#1282 r1, #1284)

**Verdict at `4b4bfb99f`: the repair does what its witnesses ask for.** The script gives the next number of all four families on this repository, and a `git` that is stopped makes it reserve nothing. Two findings are left. `reviewer-1` (tier B) is a reading that is still incomplete without a word, which was so before the unit. The architect says whether it belongs to #1282. `reviewer-2` (tier C) is a limit that the plan doesn't name.

**Read at** `4b4bfb99f`, against the merge base `c55101975`. **Contract:** #1282 r1 and [`repo:RD-76`](../../decisions/RD-76.md) properties 1 to 3. The [plan](../../next-id-stack-1/next-id-stack-plan.md) and its readings were tested as claims.

**Scope.** The whole diff, the 25 rows, and the script's behavior at the limits that the plan names or leaves out. **Not covered:** the other scripts that limit git's output to 64 MiB, and Windows beyond CI's job. The unit draws nothing, so it has no baselines proposal.

**No number was reserved.** Rows and probes ran in fixture repositories with ledgers of their own, and the runs on this repository used a copy of the script that doesn't append. The shared ledger gained `repo:RD-284` and `repo:RD-285` during the review, from slots `f` and `l`.

## Findings

#### reviewer-1 (B): the script hands out a number that is in use when git can't read a file on a branch

- **Current state.** `git grep` reports a file that it can't open as an error on standard error, skips it, and exits 0 or 1. The script accepts both, and doesn't print git's errors then. So it goes on with the numbers that it has and exits 0.
- **Evidence.** A fixture has `RD-15` on one branch, and the object of its file is missing. The script prints `repo:RD-2`, reserves it, exits 0 and prints no error ([reading](checks/edges.txt)). The script before the unit does the same. With a damaged file or a missing directory object, git exits 128 and the script refuses.
- **Requirement.** #1282 says that the script _"refuses when it couldn't read them all"_, and `RD-76` property 2 wants one more than the highest number in use. #1282's numbered property speaks only of a `git` that is stopped, and that one holds.
- **Why it is a problem.** It is the silent fault that #1282 describes, by another way: two decisions get one number, and nobody is told. It needs a file that git can't open, so it is rare. No such file was found or looked for in this repository.
- **Required property.** A reading of the branches in which git reports a file as unread doesn't count as complete.

#### reviewer-2 (C): the plan names one limit, and there is a second

- **Current state.** The plan's title says _"any number of branches"_, and its known limit is Node's string of about 512 MiB. The script also passes each branch's name to `git grep` as an argument, and the system limits their total size.
- **Evidence.** With names about as long as this repository's, 35,000 branches work and 45,000 stop with `spawn E2BIG` ([reading](checks/edges.txt)). This repository has 827.
- **Why it is a problem.** Only the record is incomplete. The script reserves nothing and exits 1 in both cases. For `repo:RD`, the limit of 512 MiB comes first.
- **Required property.** The plan's known limits are the ones that the script has.

## The contract's properties

| Property | Reading |
| --- | --- |
| A branch with 200,000 headings gives 200,001 | Holds. Before the unit, the row fails with the `RangeError`. |
| Headings over 64 MiB, the highest on the last branch, give one more than it | Holds. Before the unit, the row gets `repo:RD-2` instead of `repo:RD-16`. |
| A `git grep` that is stopped: exit 1, no address, the ledger as it was, and a message | Holds, for `SIGKILL` and also for `SIGTERM` after a part of the output. |
| This repository | `repo:RD-286`, `drag:DRD-84`, `drag:DRO-24` and `drag:DRI-23`, each with exit 0 ([reading](checks/dry-run.txt)). `repo:RD-286` is one more than the ledger's highest at that moment. The script before the unit still fails for `repo:RD`. |

**The plan's other claims hold:**

- **Past 512 MiB, the script reserves nothing.** 600 MiB of headings give exit 1 and an empty ledger. The message is Node's `Invalid string length`.
- **The other calls of git already refused.** `for-each-ref`, `worktree list` and both fetches, each stopped by a signal, reserve nothing, before and after the unit.
- **The counts are right.** The probe now gives 122,978 headings on 827 branches, and one `Math.max` call still fails at 124,000 arguments.

## Mutations

All were run by the reviewer ([reading](checks/mutations.txt)), and none was read from the implementer's record alone. The file is a Node test, so no engine applies and each ran once.

| Mutation | Rows that fail |
| --- | --- |
| None | none, 25 of 25 pass |
| The maximum is computed from arguments (the plan's) | 200,000 numbers |
| The output is limited to 64 MiB (the plan's) | over 64 MiB |
| A stopped `git` has the status 1 (the plan's) | the stopped `git` |
| The reading of the branches accepts a negative status | the stopped `git` |
| The limit and the status together | over 64 MiB, and the stopped `git` |
| The script as it was before the unit | the unit's three rows, and no other |
| The numbers of the branches are left out | five rows, two of them the unit's |

## CI

`verify` [run 52659006174](https://github.com/ausginer/material-x/actions/runs/52659006174) passes on `4b4bfb99f`. Its `chromium` job ran the file's 25 rows. The `firefox` and `webkit` jobs were skipped, as on every pull request, and no affected file runs in them.
