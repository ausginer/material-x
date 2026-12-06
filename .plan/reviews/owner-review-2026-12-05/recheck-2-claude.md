# #560's ripple-wiring row: recheck of `recheck-1`

**Files read at `8215ba5b3`**, the head of `material-x/owner-review-2026-12-05` and of #560, in slot b. The delta is `5b2296e13..8215ba5b3`: the architect's ruling `0b3aa0388`, and `8215ba5b3`, which adds `tests/core/animations/ripple-wiring.browser.test.ts` and records, with no source change. Each witness was written into slot b's sources and restored after its run, and the tree is clean. Browsers: Playwright's Chromium, Firefox and WebKit, one engine at a time. Written by the reviewer on 2026-12-06.

**Governing records:** the [plan](../../owner-review-2026-12-05/owner-review-plan.md)'s _Rows_, "the ripple's wiring", and §"The recheck's finding, ruled 2026-12-06", and the implementer's [report](../../owner-review-2026-12-05/owner-review-report.md), §"The ripple's wiring, 2026-12-06".

**Verdict: `recheck-1` is repaired. The row holds the ruling's property for the 17 elements, and both witnesses fail it in the three engines. No new finding.** `verify` passed on the head. **I accept #560 at `8215ba5b3`.** `recheck-2`, tier C, stays the owner's at the merge.

## `verify`

Run [47682411790](https://github.com/ausginer/material-x/actions/runs/47682411790) on `8215ba5b3` is a full run (the `scope` job: _"mode: full, because 8215ba5b3…'s message carries no [noci]"_). **Success**, with `static`, `docs`, `measurements`, `chromium`, `firefox` and `webkit` passing. `chromium`: 287 files passed. `firefox`: 204 passed and 1 skipped. `webkit`: 203 passed and 2 skipped. In each engine the affected files pass: `ripple-wiring.browser` (17 rows) and `ripple.browser` (30 rows).

## Readings

The transcript is [`checks/ripple-wiring.txt`](checks/ripple-wiring.txt), from [`probes/ripple-wiring.sh`](probes/ripple-wiring.sh).

1. **The row.** For each element whose template holds `.ripple`, the row presses the element at the centre of its box and reads the animations in its shadow root that `useRipple` starts: the script animations of an `::after` whose keyframes animate only `scale` and `translate`, which excludes CSS transitions and animations. It asserts that the press starts at least one, and that each one's target is the template's `.ripple`. The 17 elements are the 17 templates that hold `<div class="ripple">` and the 17 constructors that pass `root.querySelector<HTMLElement>('.ripple')!` (the [recheck](recheck-claude.md)'s reading 6). Each constructor holds that expression once, so the witness edits the right line.
2. **Unmutated:** 17 rows pass in Chromium, Firefox and WebKit.
3. **Witness A,** each of the 17 constructors passes `document.createElement('div')`: the 17 rows fail in each engine, because the press starts no animation in the shadow root (`started: false`).
4. **Witness B,** each of the 14 constructors whose template has `.host` passes that element: the 14 rows fail in each engine, each with other targets in its diff. In Chromium, where I read the diffs in full, the other target is `.host`. The rows of `mx-checkbox`, `mx-radio` and `mx-switch` pass. No witness run raised an error.
5. **Method.** I wrote each witness into all its files at once and ran the file. A row presses only its own element, so each failing row is its own element's witness. The implementer ran one element at a time in Chromium, and his results are the same.

## Findings

None. `recheck-1` is repaired. `recheck-2`, tier C, is the owner's at the merge, as the ruling says.

## Scope

**Covered:** the ruling, the new row file, the implementer's record and witness script, the row unmutated and both witnesses in the three engines, and CI's run on the head.

**Not covered:** the rest of the branch, which the [feature proof](feature-proof-claude.md) and the [recheck](recheck-claude.md) read, and which this delta doesn't change.
