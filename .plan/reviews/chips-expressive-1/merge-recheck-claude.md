# The chips' Expressive look, after the merge of `main` (#1299, #1319, `repo:RD-287`): recheck

**Files were read at:** `54e1b643e` (`material-x/chips-expressive-1`, slot `h`), PR #1319, on 2027-01-01. It is a merge commit, with the parents `f4191de61` (the closed unit) and `123f97c75` (`main`). **Subject:** what [_The merge of `main` after #1286_](../../chips-expressive-1/chips-expressive-plan.md#the-merge-of-main-after-1286) gives a recheck, and nothing else.

**Verdict: the merge is right, and is accepted at `54e1b643e` once `verify` passes there.** Its `chromium` job was still running when this was written ([run 53071028264](https://github.com/ausginer/material-x/actions/runs/53071028264)). Two findings, both tier C, are on the plan's text. Neither asks for a change before the merge of #1319.

## The tree

**The merge commit is the command's output, and `traits-baseline.json` is the only file that differs.** `git merge-tree` on the two parents, with the base `18f17c2d5`, reports one conflict, in that file. `18f17c2d5` is still the newest commit of `repo/spec-rows-1` that the branch holds.

**`traits-baseline.json` is `main`'s file with this unit's changes alone.** A script takes `main`'s file, removes the two elements' entries and the rows that name them, renames `ChipLike` to `FilterChipLike`, and sorts the keys. The result equals the merged file. The entry of `mx-scroll-field` and the section `KeepOpen`, which `main` added, are there.

**The branch made the rename before this merge.** `f9b4f8507`, the unit's implementation of 2026-12-30, is the only commit of the branch that brings `FilterChipLike` into `packages/material-x`. The accepted head `3b610c81f` has the new name and no `ChipLike`. The merge adds one line with the new name, in the entry of `mx-scroll-field`.

## The rows

| Engine  | Files | Passed | Skipped | Failed |
| ------- | ----- | ------ | ------- | ------ |
| Firefox | 5     | 421    | 10      | 0      |
| WebKit  | 5     | 411    | 20      | 0      |

The files are `traits-baseline.browser.test.ts` and the four chip files, unmutated. The counts are those of the feature proof at `be13d813c`. So the chips press as before with #1317's change of the press. The commands are in [`merge-recheck.txt`](checks/merge-recheck.txt).

## The names of the removed elements

`git grep -iE "(assist|suggestion)-?chip"` finds two lines outside `.plan/` and `packages/tproc/tokens/`, and both are in `.agents/docs/`, which _Work_ step 6 allows:

- `accessibility.md` line 142, whose text is the same as before the merge. #1356 only moved it, from line 122.
- `architecture.md` line 101. #1356 changed this line for the carousel's items, and it still names the two elements.

**#1356 adds no new place that names them.** The package's README, which #1356 also changed, names neither at this head. The documentation unit still owes the two lines.

## Findings

### The plan leaves the rename out of the snapshot's difference (reviewer-5, tier C)

- **Current text:** the plan says that the entries and the rows of the two removed elements go from `main`'s file, _and nothing else changes_.
- **Why it is a problem:** it is false. Each entry also has `FilterChipLike` for `ChipLike`, and the symbol's row moves in the order of `mx-filter-chip`'s keys.
- **Evidence:** the script's result above, and `f9b4f8507`.
- **Required property:** the record names each difference that the merge has from `main`'s file. This report does, so the plan needs no change for the merge.

### The documentation unit's list misses a deleted file (reviewer-6, tier C)

- **Current text:** _What other work this changes_ says that the line in `accessibility.md` also loses `src/chip/chip.tpl.html`.
- **Why it is a problem:** the unit deleted `src/chip/ChipCore.ts` too, in `f9b4f8507`. `accessibility.md` cites it on line 142 and on line 148, and line 148 names neither removed element, so the grep doesn't find it.
- **Evidence:** `git grep -n ChipCore 54e1b643e -- ':!.plan'` finds those two lines alone, and the file isn't in `packages/material-x/src/chip/`.
- **Required property:** after the documentation unit, no project document cites a file that #1319 deletes.

## What wasn't read

- Chromium, which is `verify`'s.
- Any other file that `main` brings. Each was read in its own unit.
- No mutation was repeated, and neither the `comments` pass nor the `baselines` pass was launched: the merge has no comment and no image of its own.
