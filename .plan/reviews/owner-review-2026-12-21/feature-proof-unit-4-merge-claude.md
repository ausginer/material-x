# #961, unit 4's `ChildContext`: check of the merge of main

**Files read at `8d297a3e3`,** the head of `material-x/child-context-1` and of #961, in slot k. Written by the reviewer on 2026-12-22, on the coordinator's task.

**Governing records:** my [feature proof](feature-proof-unit-4-claude.md) at `b8c4c936d` and its [recheck](feature-proof-unit-4-recheck-claude.md) at `b34a2d2de`, which accepted the unit, with [`repo:RD-204`](../../decisions/RD-204.md) and [`RD-209`](../../decisions/RD-209.md).

**Verdict: the merge holds at `8d297a3e3`,** with `verify` still running there. The accepted change is unchanged, main's lines are kept, and main's new code meets both decisions. One finding of tier C, `reviewer-3`, isn't the merge's: I missed it in the first pass. It doesn't block #961.

## Scope

- **Read:** the three merge commits, `9306a242b` and `8d297a3e3`, and the source that the branch gained since `b34a2d2de`. The unit itself wasn't reviewed again.
- **CI:** `verify`'s run [51067309908](https://github.com/ausginer/material-x/actions/runs/51067309908) was in progress at my last look. The coordinator follows it. What it has to show is in the [first pass](feature-proof-unit-4-claude.md#what-ci-still-has-to-show).
- **Not run:** a browser, the root typecheck, the root format check and ESLint. **Mutations:** none.

## The unit's change

- **It is the accepted one.** Outside `.plan/`, `git diff 0031746d6 b34a2d2de` and `git diff 6a73c437c 8d297a3e3` have the same stable patch id, `4ca985c25`, the same files and the same added, removed and context lines.
- **So no line of main's code is lost.** The second diff is everything that differs from main there, and each line that it removes is one that the accepted unit removed.
- **In `.plan/`,** the branch differs from main in the unit's own files, the five decisions' status sentences and two places of the plan.

## The merges

- **`286c0a37f` merges cleanly from the right base.** `git merge-tree --write-tree --merge-base=8fdc2c300 2378dbbcf 6a73c437c` gives its tree, `83ab3bd63`, with no conflict. `8fdc2c300` is #932's last head, which main holds as a squash. Without that base, git reports four conflicts, and the unit's side of each is the right one.
- **`b97d62b02` and `2378dbbcf`** differ from a plain merge in `RD-136.md` alone, in its status sentence. So the implementer's _"one conflict"_ is right.
- **`RD-136` is right.** Its sentence is main's with #933 added for `RD-208`, and #932 stays for `RD-209`'s part. Both are merged, as `6a73c437c` and `3148fad01`. Main's sentence names #932 alone.

## Main's code under `RD-204` and `RD-209`

- **oxlint exits 0 in `core`'s and `material-x`'s source,** with `ydin/host-first` at `error` and no suppression. A scratch file in each was reported, and is removed.
- **No call of `internals` has another first argument** than `this` or `host`, and no new code links a parent to its children. The gained source is #925's, #918's, #908's and #940's.
- **#940's list items** give a click on the space around their actions to the parent node. That is the browser's event passed on, as [`RD-220`](../../decisions/RD-220.md) property 2 decides, for any parent. It isn't a value or a report of the link.
- The plugin's tests pass, 32 of 32, and the register test, `.scripts/entry.node.test.ts`, 33 of 33.

## The records

- **`RD-204`, `RD-126`, `RD-168` and `RD-209` name #961,** each for its own part. `RD-126` leaves `RD-207`'s part open, and `RD-209` its other rules.
- **`unit-4.md` is true:** the pull request, the conflict, the unchanged diff, and that the sizes are from before the merge. Its count of Chromium rows on the merge is his reading.
- **The plan's list** now has the pressed button that joins, with both cases. Its reason holds in the stylesheet: a member's space grows by its press on each side that has a neighbour, less that neighbour's.

## Finding

### A comment says that the group moves the squeeze: `reviewer-3`, tier C

- **Current behavior.** The comment in [`standard/main.styles.css`](../../../packages/material-x/src/button-group/styles/standard/main.styles.css), lines 5 to 10, says that a member draws its spaces from its neighbours' presses, _"which the group moves"_.
- **Why it is a problem.** Since this unit, the group only tells the member, and the member moves its own springs (`RD-204` property 8). A reader looks for the springs in the group.
- **Where it comes from.** The comment is from #698. The unit made it false and didn't change it, at `b8c4c936d` already.
- **Required property.** The comment says who moves the values.
- **Route.** The implementer. Only a comment is wrong, so it can wait for the next unit that changes these files. If it does, the architect registers it.
