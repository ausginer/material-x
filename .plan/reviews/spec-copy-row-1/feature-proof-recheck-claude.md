# The spec page's token copy row in WebKit (#753 r1, #764): recheck of `reviewer-1`

**Files were read at:** `e1809e3b1`, the head of `repo/spec-copy-row-1` and of #764, in slot f. **Diff reviewed:** `2f479499d..e1809e3b1`, two commits, which change text only. Written by the reviewer on 2026-12-15, on the coordinator's task. This is a recheck of the [feature proof](feature-proof-claude.md), which accepted the unit at `8f7d19c54`.

**Verdict: `reviewer-1` is closed, with no new finding. I accept the unit at `e1809e3b1`.** `verify` run [49502036544](https://github.com/ausginer/material-x/actions/runs/49502036544) passed on that head. It was a full run, and its `chromium`, `firefox` and `webkit` jobs each passed `tests/rows/spec-page.node.test.ts`, 39 tests.

## What was read

1. **The report's _Cause_** says that the press or the release missed the button, and that either `mousedown` or `mouseup` can land on another element while the page is moved. _"Only a release between the two misses"_ is now _"A press or a release between the two misses"_.
2. **The report's numbers agree with [`proof.txt`](checks/proof.txt).** Of the 7 empty runs of 100, 6 have `mousedown` on the button and `mouseup` on `html`. One has `mousedown` on `html` at 665 ms and `mouseup` on the button at 666 ms. The report's link to the review's readings resolves.
3. **`force-shift.ts`'s header** gives both cases for the unforced failure. It says that the probe forces the release's case alone, which is what its code does: it holds the refusals until a `mousedown`.
4. **The row's comment** says that a press or a release that arrives while the page is moved misses the button.
5. **Nothing else limits the miss to the release.** I searched the unit's record and the row's file for the release and for the press. What remains is the implementer's own run, whose release did miss, and `read-press.ts`'s count `releaseOffTheButton`, which counts what its name says.
6. **#764's description** says that the press or the release missed the button, and that either could land on another element.
7. **No code changed.** Each changed line of the two `.ts` files is in a comment.

## Scope

**Covered:** the text of the repair, #764's description, and `verify` on the head.

**Not covered:** no row, probe or mutation was run again, because no code changed. The feature proof's readings and mutations stand. Its note on `force-shift.ts`'s `-t` pattern also stands, and asks for nothing.

## Routing

- **The coordinator:** #764 has no open finding of this review.
- **The architect:** as the feature proof says, the closure acceptance of #753, and the page's move under lazy images.
