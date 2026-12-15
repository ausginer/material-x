# #732, the site's seed picker (S6): feature proof, fourth recheck

**Files read at `9983bb839`**, the head of `repo/site-picker-1` and of #732, from `origin`, in slot b. The change is `cb38942ee..9983bb839`: one comparison in `packages/site/tests/rows/picker.node.test.ts`, and the implementer's record. The reviewer wrote this record on 2026-12-15, on the coordinator's task. It rechecks `recheck-5` of the [third recheck](feature-proof-recheck-3-claude.md), which accepted the rest of the unit at `8dd7f0be2`.

**Governing records:** [`repo:RD-170`](../../decisions/RD-170.md), its [plan](../../site-picker-1/site-picker-plan.md), and the implementer's [report](../../site-picker-1/site-picker-report.md#remediation-of-the-third-recheck).

**Verdict: accepted at `9983bb839`.** `recheck-5` is repaired, the recheck has no finding, and `verify` passes on the head. Nothing of the unit is open.

## Scope

- **Read:** the remediation's diff and its evidence.
- **Ran,** in slot b at `9983bb839`, one engine at a time, on a machine shared with other slots ([output](checks/recheck-4.txt)):
  - **unmutated, in Chromium:** `picker.node.test.ts`, 39 rows, all passing;
  - **the [remediation's script](../../site-picker-1/probes/recheck-3-remediation-mutations.ts.txt), unchanged:** the row 100 times unmutated, the popover pinned to 328.9px with the new comparison and with the old one, M-17, M-15 and M-start, in the three engines. Its 100 repeats of the old comparison and its four long runs ran in Firefox only;
  - **[two more mutations](probes/recheck-4-mutations.ts.txt) in the three engines,** M-none and M-16.1;
  - **[P21](probes/recheck-4-p21.node.test.ts.txt) in the three engines,** which reads the popover's box on the built site at 1201 widths, and the remediation's [width probe](../../site-picker-1/probes/recheck-3-remediation-widths.ts.txt), unchanged.
- **No mutation is read from the implementer's record alone.**
- **Not covered:** Safari, and what the third recheck already accepted, whose files this change doesn't touch.

## `verify`

**Passed on `9983bb839`:** run [49501625523](https://github.com/ausginer/material-x/actions/runs/49501625523). `records` and `deploy` were skipped. `picker.node.test.ts` passes with its 39 rows in the `chromium`, `firefox` and `webkit` jobs, and so do the site's other 10 files of `tests/rows`.

## `recheck-5`: repaired

The row now expects the right edge within 0.05px of `box.width - 16`, where it expected it exactly.

**The row gives the same result on every run while the popover is in place.**

| Run | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| The row alone, 100 times | passes | passes | passes |
| The row alone, 100 times, with the old comparison | not run | fails 5 times | not run |
| PK3's and PK10's rows, 20 times each, four runs | not run | passes | not run |
| The popover pinned to 328.9px | passes | passes | passes |
| The same, with the old comparison | passes | fails | passes |

- **The failure came back here without a pinned width.** The old comparison failed 5 times in 100 in Firefox, each time with the finding's 1263.9999694824219. The implementer's 100 repeats of it all passed, so the report rests on the pinned width alone. This run shows the repair under the finding's own conditions too: the new comparison passed all 180 of its repeats in Firefox.
- **No width near the popover's own 329px brings it back.** P21 read the right edge at 1201 widths from 320px to 340px, in steps of Firefox's layout unit. In Firefox it isn't exactly 1264 at 320 of them, and the largest difference is 0.00003px. In Chromium and WebKit it is exactly 1264 at each. The tolerance is over a thousand times the difference, so it doesn't matter that the cause of the changing width isn't established.
- **The row's other comparisons don't have the defect.** The top edge is exactly 64 at each of those widths, in the three engines. PK3's row at 599px also compares edges exactly, and there the popover spans the window, so its edges are whole pixels: 0, 64 and 599 in each engine.

**The row fails when the popover isn't there.** Each mutation fails it on the right edge, in each of the three engines:

| Mutation                            | The right edge, where 1264 is expected |
| ----------------------------------- | -------------------------------------- |
| M-17: 17px from the inline end      | 1263                                   |
| M-15: 15px from the inline end      | 1265                                   |
| M-start: 16px from the inline start | about 345                              |
| M-none: no `inset-inline`           | about 329                              |
| M-16.1: 16.1px from the inline end  | about 1263.9                           |

M-16.1 shows that the tolerance hides no visible shift: the row still sees a tenth of a pixel.

## Findings

**None.**

The long runs had no timeout this time. The dependency on Google Fonts that caused them before is #767, and not this unit's.

## Baselines

**No proposal exists at `9983bb839`, and none is owed.** The site has no visual row, and the change is in a test. The `baselines` pass wasn't launched.

## Next

The unit is ready for the coordinator's merge step. `verify` has to pass on the commit that holds this record too.
