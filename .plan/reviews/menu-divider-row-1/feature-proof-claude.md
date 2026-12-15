# #756, #754 r1, the menu's spec rows read an open menu at its full scale in WebKit: feature proof

**Files read at `f3565ca1b`**, the head of `material-x/menu-divider-row-1` and of #756, in slot h. Written by the reviewer on 2026-12-15, on the coordinator's task.

**Governing records:** #754 r1, read with `node .scripts/finding.ts 754 r1`, its properties 1 and 2. The implementer's [report](../../menu-divider-row-1/menu-divider-row-report.md), its `checks/` and its probe. #585's [report](../../menu-divider-flake-1/menu-divider-flake-report.md), which names the cause.

**Verdict: accepted at `f3565ca1b`, with no findings.** `verify` passes on the head. Properties 1 and 2 hold, and each of the contract's witnesses was repeated in a local WebKit:

- **The probe** reads the menu at its full scale with the head's helper, and below it with the helper at `e1be99747`, in each of three repeats.
- **20 consecutive runs** of the file in WebKit pass, 54 rows each.
- **The divider's row still discriminates:** it fails when the stylesheet changes the divider's block space, in the three engines.

## Scope

- **Read:** the whole diff from `e1be99747`, the whole spec file, `finishEntry` in `tests/menu/menu.browser.test.ts`, and the entry, the transition and the divider's margin in the menu's `main.styles.css`. `main` has moved since the merge base, with no change to the menu, the divider, `src/core` or the menu's tests.
- **Ran,** in slot h at `f3565ca1b`, one run at a time ([transcript](checks/runs.txt)): the file unmutated once in Chromium and 20 times in WebKit, the implementer's probe, the review's own order below, and two mutations of the stylesheet. Other sessions ran on the host, and its load average was between 8 and 26.
- **From CI:** `verify` run [49319775180](https://github.com/ausginer/material-x/actions/runs/49319775180) on `f3565ca1b` ([readings](checks/ci-verify.txt)). `menu.spec.browser.test.ts` passed with 54 rows in the `chromium`, `firefox` and `webkit` jobs.
- **Not read:** the hover row's timeouts that the report names under load, beyond the runs here, in which that row never failed. Earlier failed runs of `verify`.

## Property 1: each row reads the menu at its full scale

**Holds.** Every row opens its menu through `createMenu`, which is the file's one call site of the first `showPopover()`. One row, _"should enter on the fast effects and fast spatial curves"_, then opens the menu again and reads it during its entry on purpose. It reads computed durations and easings, which the scale doesn't change.

The implementer's probe reads one fixture. To read every row, the review's order [`forced-frames.ts.txt`](probes/forced-frames.ts.txt) holds each menu's `toggle` for two frames, so a rendering update always runs between `showPopover()` and the finish, and runs the whole file. The number of rows that fail:

| Run | Helper | WebKit | Firefox | Chromium |
| --- | --- | --- | --- | --- |
| The implementer's probe, 2 rows | head | 0, in 3 of 3 repeats | 0 | 0 |
| The implementer's probe, 2 rows | `e1be99747` | 1, in 3 of 3 repeats | 0 | 0 |
| The whole file in the order "frames", 54 rows | head | **0** | 0 | 0 |
| The whole file in the order "frames", 54 rows | `e1be99747` | **30** | 0 | 0 |

- **The defect was wider than the divider.** In WebKit, `e1be99747`'s helper fails 30 rows in that order. The one-line items' heights read 38.6 and 37.9 for 44, and the divider's spaces read 1.77 and 1.81 for 2. 26 color and state layer rows read an opacity that is too low, because the same finish starts a transition of `opacity`. The repair covers all of them.
- **The mutation that removes the mechanism is the `e1be99747` helper.** Only WebKit catches it. That isn't a gap: the contract and #585's report say that the transition is WebKit's, and Firefox and Chromium start none here.
- **The probe's two variants differ in strength.** `busyBeforeShow` failed with the old helper in each of the review's repeats, reading 1.71, 1.78 and 1.71 for 2. `busyAfterShow` failed in none of them, and once in three in the report. The witness rests on the first, and the report says so.

## Property 2: the divider's rows pass on every run

**Holds, by the contract's witness.**

- **20 consecutive runs of the file in WebKit passed** on `f3565ca1b`, with 54 rows each and no failed run between them, at load averages from 9 to 13.
- **The row still fails when the divider's space changes.** None of the mutations below is read from the implementer's record alone.

| Mutation of `::slotted(mx-divider)` | WebKit | Firefox | Chromium | Rows that fail |
| --- | --- | --- | --- | --- |
| D1, the report's: the block margin 1px larger | 2 | 2 | 2 | _"should space the line from the item above"_ and _"… below"_, reading 3 |
| D2, the review's: the block-end margin alone 1px larger | 1 | 1 | 1 | _"should space the line from the item below"_, reading 3 |

D2 shows that the row which failed in CI catches a change of its own side without the other row.

## Findings

**None.** The pass found no departure from #754 r1, and no row that the repair weakens.

## Baselines

**No proposal exists at `f3565ca1b`, and none is owed.** The unit changes no source and no visual row, and #756 has no `record-baselines` label. The `baselines` pass wasn't launched.

## Next

The architect's closure acceptance of #754. As far as this review goes, #756 can be armed for merging.
