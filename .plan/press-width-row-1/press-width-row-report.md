# #134's width row: a standard group's members' widths under a press

The implementer's report for [#134](https://github.com/ausginer/material-x/issues/134) r1 (`repo:RF-80`), on `material-x/press-width-row-1`, from `f5845c40f`. Its one remaining property is a row that reads each member's rendered width under a real press and after its release, and that fails when each `.host`'s width is held at its resting value. The settled padding rows of `repo:RD-156` property 5 pass under that mutation. The architect's probe and readings are in [`probes/`](probes/rf80-widths.spec.browser.test.ts.txt) and [`checks/rf80-widths.txt`](checks/rf80-widths.txt).

## The row

In `packages/material-x/tests/button/press.spec.browser.test.ts`, under `repo:RD-156 property 5: a standard group’s width`, the row is _should widen member %i and narrow its neighbours by the multiplied spaces, and restore each width after the release_, for members 0, 1 and 2 of a standard group of three `mx-button`s at the default size, small. Each case:

- reads each member's `.host` width, `getBoundingClientRect().width`, at rest;
- reads the widths again after a real pointer press on the member, settled, and after the release, settled;
- expects each pressed width to be the resting width plus the member's expected inline paddings minus twice the space. The paddings come from the existing `expectedPaddings`, with the space and the multiplier from the tokens through the existing `space()`, so the pressed member grows by space × multiplier for each side that has a neighbour, and each neighbour shrinks by space × multiplier;
- expects each released width to be the resting width.

Each reading is within `PIXEL`, 0.5px. A new helper, `widthsOf`, reads the widths.

## Runs

[Output](checks/width-row-runs.txt). Each run covers the 15 rows under `property 5` in `--project spec` (Chromium) and `spec/firefox` and `spec/webkit`.

| Engine   | Mutated: the width row | Mutated: the other 12 rows | Unmutated |
| -------- | ---------------------- | -------------------------- | --------- |
| Chromium | 3 of 3 fail            | 12 pass                    | 15 pass   |
| Firefox  | 3 of 3 fail            | 12 pass                    | 15 pass   |
| WebKit   | 3 of 3 fail            | 12 pass                    | 15 pass   |

The mutation is #134 r1's. After the group settles, `standardGroup()` adopts into each member's shadow root a sheet that sets `.host { box-sizing: border-box; inline-size: <its resting width>px; }`. Under it, the settled padding rows still pass, and so do the Space row, the multiplier row, the extent rows and the task row. Only the width row fails. The mutation was written into the test file for these runs, and the file was then restored from a copy saved before it. It isn't committed.

## Verification

- `press.spec.browser.test.ts`, whole, in Chromium: 70 passed.
- `aube exec just lint` on the file: clean. `aube exec just typecheck` in `packages/material-x`: clean. `aube exec oxfmt --check` from the root: clean.
- CI's `verify` runs the file in the other engines on the pull request's head.

## Limits

- The row reads one size, small, as the padding rows do.
- It reads a pointer press only. The Space row reads paddings, not widths.
