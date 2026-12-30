# Recheck of the repair of `next-id.sh` for any number of branches (#1282 r2, #1284)

**Verdict at `e6f7bf6a5`: `reviewer-1` and `reviewer-2` are resolved, and the recheck has no new finding.** When `git grep` reports a file that it couldn't read, the script reserves nothing, exits 1 and prints git's text. The plan names the second limit.

**Read at** `e6f7bf6a5`. **Contract:** #1282 r2, [`repo:RD-76`](../../decisions/RD-76.md) property 2 and the [plan](../../next-id-stack-1/next-id-stack-plan.md). The findings are those of the [feature proof](feature-proof-claude.md) at `4b4bfb99f`, by another reviewer.

**Scope.** The change from `4b4bfb99f` to `e6f7bf6a5`: the check of `git grep`, its row, the plan's amendment and the implementer's readings. **Not covered:** the rest of the unit, except that its three other parts were taken back again on the new code. The probe with 20,000 and 45,000 branches and the one with 600 MiB of headings weren't run again, because the change doesn't touch them. The unit draws nothing, so it has no baselines proposal.

**No number was reserved** in the shared ledger. It had 221 lines before and after.

## The findings

| Finding | State |
| --- | --- |
| `reviewer-1` (B): the script hands out a number that is in use when git can't read a file on a branch | Resolved. #1282's property 2 holds. |
| `reviewer-2` (C): the plan names one limit, and there is a second | Resolved. The plan, the issue and the pull request name both, with the feature proof's figures. |

## What the script does now

All were run by the reviewer ([reading](checks/recheck.txt)). The number 15 is on one branch, and git can't read it there.

| Case | At `4b4bfb99f` | At `e6f7bf6a5` |
| --- | --- | --- |
| The file's object is missing, and `git grep` exits 0 | `repo:RD-2` | refuses |
| The file's object is missing, and `git grep` exits 1 | `drag:DRO-1` | refuses |
| git may not open the object, and `git grep` exits 0 | `repo:RD-2` | refuses |
| git may not open the object, and `git grep` exits 1 | `drag:DRO-1` | refuses |
| The object is damaged | refuses | refuses |

**The change refuses no sound reading that was tried:**

- **This repository:** `repo:RD-286`, `drag:DRD-84`, `drag:DRO-24` and `drag:DRI-23`, each with exit 0. `git grep` writes nothing to standard error over its 833 refs.
- **A family that no file has** still gets its first number: `git grep` exits 1 and writes nothing.
- **An `origin/HEAD` that names a deleted branch** changes nothing.
- **`GIT_TRACE=1`** makes the script refuse, and its message shows the trace. The plan accepts such a refusal.

## The implementer's open points

- **A file without permission, and a `git grep` that exits 1 and writes to standard error:** both refuse, as the table shows.
- **The first three mutations on the new code:** each still fails its own row alone.
- **`git for-each-ref` skips a broken ref and exits 0:** true, and it isn't a way to a wrong number in the cases tried. The script fetches first, and `git fetch` fails on such a ref, so the script refuses before it lists the branches. This was read for a ref file that is empty, damaged or not to be opened, for an invalid name, and for a branch of `origin` that the fetch doesn't ask for. A ref that breaks between the fetch and the listing wasn't tried.

## Observations

Neither is a finding.

- **A directory of refs that git may not open hides its branches.** `git fetch` and `git for-each-ref` both exit 0 and report nothing, so the script gives `repo:RD-2`, before the change and after it. #1282's property 2 speaks of what git reports. No case is known in which this happens here: one account owns the repository.
- **No row has a `git grep` that exits 1 and reports a file.** A check that reads standard error only after exit 0 passes all 26 rows. The script refuses that case, and #1282 asks for no witness of it.

## Mutations

All were run by the reviewer ([reading](checks/recheck-mutations.txt)), and none was read from the implementer's record alone. The file is a Node test, so no engine applies and each ran once.

| Mutation | Rows that fail |
| --- | --- |
| None | none, 26 of 26 pass |
| The maximum is computed from arguments | 200,000 numbers |
| The output is limited to 64 MiB | over 64 MiB |
| A stopped `git` has the status 1 | the stopped `git` |
| Standard error is ignored when `git grep` exits 0 or 1 (the fourth change) | the file that git can't read |
| Only standard error is checked, not the status | the stopped `git` |
| git's text is left out of the message | the file that git can't read |
| Standard error counts only when `git grep` exits 0 | none |

## CI

`verify` [run 52799880705](https://github.com/ausginer/material-x/actions/runs/52799880705) on `e6f7bf6a5` is pending: its `chromium` job, which has the file's 26 rows, hadn't ended when this was written. `static`, `windows`, `docs`, `measurements` and `site-chromium` pass. In slot `o`, the 26 rows pass with the repository's own configuration.
