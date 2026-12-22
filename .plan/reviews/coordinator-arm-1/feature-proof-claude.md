# #943 (Closes #917, step 2): feature proof

**Files read at `51ff37ae2`** (`51ff37ae22d316b345de76d2f4daa346ae1384d8`), the head of `repo/coordinator-arm-1` and of #943, in slot h.

Written by the reviewer on 2026-12-22, on the coordinator's task.

**Governing records:** [`repo:RD-214`](../../decisions/RD-214.md) property 7, [`repo:RD-96`](../../decisions/RD-96.md) properties 2 and 3 and [`repo:RD-215`](../../decisions/RD-215.md), as they are on this branch, and the [plan](../../coordinator-tool-1/coordinator-tool-plan.md)'s §The interface, §Step 2 and witnesses A-1 to A-11.

**Rechecked on 2026-12-22: #943 is accepted at `d8db28202`, on the condition that `verify` passes on it,** as the [recheck](#recheck-at-d8db28202) says. The run that the verdict below waits for failed, so #943 wasn't accepted at `51ff37ae2`. The rest of this report is as it was written there.

**Verdict: no blocking finding. #943 is accepted at `51ff37ae2`, on the condition that `verify` run [51016432211](https://github.com/ausginer/material-x/actions/runs/51016432211) passes on it.** The run was still in progress when this was written. `arm` holds property 7, the four readings agree with the records, and the documents say what the command does. One finding, reviewer-1, is about rows that are missing, and it doesn't block.

## Scope

- **Read:** the whole diff against `main`: the new `coordinator-arm.ts`, the changes of the other `.scripts/coordinator*` files, the test file, the two documents and the three records.
- **From CI:** run 51016432211, a full run on this head. `static`, `webkit`, `docs` and `measurements` had passed, `records` and `deploy` were skipped, and `chromium` and `firefox` were in progress. **Pending:** `chromium`, which runs this unit's test file, and the `verify` verdict.
- **Ran locally:** `coordinator.node.test.ts` unmutated, 113 of 113 rows; the 65 mutations of [checks/mutations.md](checks/mutations.md); `oxfmt --check` on the ten changed files, and `oxlint` and `eslint` on the five TypeScript files, all clean; the root's type check, with no error; `git diff --check`; the 46 relative links of the five Markdown files and their anchors, with a scratch script; and the probes below.
- **Engines:** the unit has no browser row. Its test file is in the `repo` project, which runs in Node.js, so the mutations ran in Node.js only, and Firefox and WebKit owe this unit nothing.
- **The implementer's mutations:** the pull request describes 31 by subject and doesn't list them. Every mutation here is this review's, and none is read from the implementer's record.
- **Not run:** `arm` on a live pull request, and `edit` and `wait` on the real files. Every run of `arm` had a stub `gh` and a scratch repository. Against GitHub, only reads ran: `status`, `readOpen` and `readRecordings`.
- **No baselines proposal is owed:** the unit draws nothing.

## Property 7

| Part | Reading |
| --- | --- |
| The conditions of the pull request's state: draft, `verify`, `hold`, a proposal, armed, queued, closed, a fork, another base | **Holds.** Each has its row, and each fails without its check (A-2) |
| Condition 2, the commits after _A_ | **Holds** (A-3). On real history it agrees with a second instrument, as [below](#real-pull-requests) |
| Records only, in place of condition 2 | **Holds** (A-8 to A-10). The caller's claim decides which rule applies: the mutation `paths-decide` fails two rows |
| The owner-reserved list | **Holds** (A-4). Each path of `RD-96` property 3 is in the list, and a moved file and a path that isn't ASCII are refused |
| Condition 6, the baselines | **Holds.** Only a pull request from `baselines/*` into the branch counts, and only the branch's own runs |
| It arms the head that it checked and no other | **Holds** (A-1). `gh` 2.104.0's source passes `--match-head-commit` on as `expectedHeadOid`, and sends it with the call that enables auto-merge or enqueues. Read, not tried |
| The audit comment | **Holds,** in both forms, with `RD-215` property 5's for records only |
| A wrong form is refused whole, with exit 64, before anything is read | **Holds** (A-11). No row's call reached `gh` |
| Each pull request alone; exit 1 with the JSON; empty standard error | **Holds** (A-6, A-7) |
| What it can't read is a refusal | **Holds** (A-5). A head that git doesn't have and a branch that `origin` lost are refused too |
| Another role | `arm` refuses it, as `edit` and `wait` do |

**The records and documents.** The status sentences of `RD-214`, `RD-96` and their amendments name #943. `coordinator.md` has conditions 2 and 6 and the reserved list as amended, the command in place of both shell checks, and the two cases that stay by hand. Its split between the command's conditions (1, 2, 3, 5, 6) and the coordinator's (4, 7 and the review's verdict) is property 7's. `.claude/agents/coordinator.md`'s sentence on `arm` agrees with both.

## The implementer's four readings

| Reading | Against the records |
| --- | --- |
| An empty commit after _A_ passes, and `records: true` on a pull request that changes nothing is refused | **Agrees.** The second half isn't silent: the plan says that `records: true` passes "when the pull request changes at least one path". For the first, `RD-96` property 2.2 excuses a commit that leaves the reviewed content as it was, and an empty commit changes no path at all. Both probed |
| A run of `baselines.yml` blocks in every state except `completed` | **Agrees.** Property 2.6 says "queued or in progress". GitHub's `waiting`, `pending` and `requested` are runs that haven't started, so they are queued in the property's sense, and a proposal can still come from them. All five states were probed and refuse, and `completed` arms. GitHub had 72 runs of the workflow, all `completed`, so the wider reading blocks nothing now |
| A blank review is a wrong form, exit 64 | **Agrees.** The interface asks for "the sentence of the audit comment that names what accepted it", and a blank one names nothing. Property 7 refuses an entry that doesn't give what accepted _A_ |
| When the comment fails, the JSON has `comment: null` and no cause | **Agrees.** The interface gives `comment: string \| null` and A-7 asks for `null` and exit 1. Property 7 asks for causes only of a refusal, and for an empty standard error, so there is no place for the cause. `coordinator.md` says what to do: write the comment by hand |

## Real pull requests

The 30 newest merged pull requests were fetched into a scratch clone, and `arm` ran on each with a stub `gh` that says every other condition is met.

- **Records only:** #919 and #926 arm, and the other 28 are refused with their paths named.
- **After the accepted head:** #896, #908 and #911, given the commit before their last one, arm. These are the units of the plan's reading 9, whose last commit is the review's record.
- **The owner-reserved list:** given with their own head as _A_, each of the 30 has the same result as the shell check that `main`'s `coordinator.md` has. The scripts that the list gained are read by A-4's row.
- **Merges:** the 30 have nine merge commits. `git show --remerge-diff` is empty for four and not for five, and `arm` refuses those five. It accepts three of the four. The fourth, `3e86ddec3` of #897, merges `origin`'s copy of its own branch and not `main`, so its refusal is right by property 2.2.

## Findings

### Three mechanisms of `arm` survive their mutation (reviewer-1)

- **Tier C**, not blocking. **Route:** the implementer, a row each, on this branch or after it.
- **Current:** the code is right in each case, and no row of the file fails without it.
  - **The comparison with the merge base** (`two-dot-diff`, `manifest-two-dot`). No row has a `main` that moved on after the branch started and wasn't merged into it. With the mutation, the paths that `main` changed count as the pull request's. #919 is then refused as owner-reserved, for paths that it doesn't change.
  - **The fetch of `main` and of the branch** (`no-fetch-main`, `no-fetch-branch`). The rows push from the repository that `arm` then reads, so it already has every commit. The rows see that a failed fetch refuses, and not that a fetch is needed.
  - **`verify` is read on the head** (`stale-head-verify`). GitHub's list can name the commit before the head right after a push, as the source's comment says. With the mutation, a probe armed a head on the earlier commit's `verify`. The mechanism is step 1's, and condition 3 now depends on it. GitHub's required check would still hold the merge.
- **Why it matters:** the first two fail as wrong refusals, which cost a manual arming. The third would arm a head whose `verify` nobody read.
- **Required:** each mechanism that a condition of property 7 rests on has a row that fails without it.

Two more mutations pass every row and aren't findings. **`octopus-unchecked`** is redundant: a merge with a third parent that adds anything has another tree than the merge of its first two, so the next check refuses it. **`cross-repository-not-asked`** removes a field from the query, which the stub doesn't read. Against GitHub, `readOpen` gave the field for all eight open pull requests.

## Not findings

- **A merge of `origin`'s copy of the same branch after _A_ is refused.** `RD-96` property 10 asks a role for such a merge when the remote branch has commits that it doesn't. By property 2.2 it isn't a merge of `main`, so the pull request needs a recheck or the owner's word. The coordinator avoids it by not pushing to a branch while a review is committing there.
- **An arming that `gh` doesn't answer within 60 s is reported as `armed: false`,** though GitHub may have accepted it. Read in the source and not tried. A second call then says "it is already armed", and `status` shows it. The audit comment is then the coordinator's to write.
- **The plan's sentence on owner-reserved paths is out of date.** It says that step 2 changes `coordinator.md` and no other owner-reserved path. The unit also changes `.claude/agents/coordinator.md`, which the coordinator asked for after the plan, and `.scripts/coordinator*`, which `RD-96` property 3.2 now reserves. Its conclusion, that the owner merges it, stands.

## Recheck at d8db28202

**No blocking finding. #943 is accepted at `d8db28202`** (`d8db282022694ac1c586adc04f81f1cf4b12f7f2`), **on the condition that `verify` run [51024817648](https://github.com/ausginer/material-x/actions/runs/51024817648) passes on it.** The row that failed in CI is repaired, and reviewer-1 is resolved. One new finding, reviewer-2, doesn't block. Written by the reviewer on 2026-12-22, on the coordinator's task.

- **Read:** `0dccac80e..d8db28202`, one commit, which changes only `coordinator.node.test.ts`. The command, the documents and the records are as they were at `51ff37ae2`, and that part of the proof stands.
- **From CI:** run 51016432211 failed on `51ff37ae2` in `chromium`, on one row of this unit's file, "should refuse a merge of main whose conflict was resolved". One test file of 399 failed. Run 51024817648 on this head was in progress when this was written: `static`, `docs` and `measurements` had passed. **Pending:** `chromium`, `firefox`, `webkit` and the verdict.
- **Ran locally:** the file with no git configuration, 116 of 116 rows, in slot h and in a scratch copy; the runs below, in scratch copies; `oxfmt --check`, `oxlint`, `eslint` and the root's type check, all clean.

**The proof at `51ff37ae2` missed this failure,** because every local run had the devcontainer's git identity. The verdict waited for CI, which has none.

| Subject | Reading |
| --- | --- |
| The cause | **Confirmed.** With an empty git configuration, the file of `51ff37ae2` fails that row alone, as in CI. CI's message is `changes src/a.ts`: the commit had one parent, so `arm` was right and the row was wrong |
| The repair | **Holds.** The row's merge has the fixture's identity, and the row now checks that the merge stops at its conflict. All 116 rows pass with an empty configuration, and with `user.useConfigOnly` too, which forbids git to make up an identity |
| reviewer-1, the merge base | **Resolved.** `two-dot-diff` and `manifest-two-dot` each fail the row on what `main` changed after the branch started |
| reviewer-1, the fetch | **Resolved.** `no-fetch-main` and `no-fetch-branch` each fail the row whose commits come from another clone |
| reviewer-1, `verify` on the head | **Resolved.** `stale-head-verify` fails the row whose checks are on the commit before the head |

Each of the five mutations is the one of [checks/mutations.md](checks/mutations.md), and fails its new row and no other.

### The rows read the machine's git settings (reviewer-2)

- **Tier C**, not blocking. **Route:** the implementer, on this branch or after it.
- **Current:** no row needs a git setting, but `tryGit` and the scripts under test read the machine's. Eight configurations were tried beside the empty one. Three change nothing: `user.useConfigOnly`; `merge.ff = false`; and a set of settings for diffs, renames, colour and quoting. Five break rows:

| Setting | Rows that fail, of 116 |
| --- | --- |
| `core.autocrlf = true` | 116: the copied `coordinator.sh` doesn't start |
| `core.hooksPath` with a `pre-commit` that fails | 116: the fixture's commit fails |
| `core.excludesFile` that ignores `.plan/` | 9 |
| `merge.ff = only` | 5 |
| `clone.defaultRemoteName`, in a set with others | 1, the new row with a clone |

- **Why it matters:** the devcontainer mounts the developer's `~/.gitconfig`, so such a setting reaches the rows there. CI and this devcontainer have none of them. Each failure is loud, and none lets a wrong `arm` pass. The first two come from step 1's fixture and aren't new.
- **Required:** a row's result depends on the scripts and its fixture, and not on the machine's git settings.
