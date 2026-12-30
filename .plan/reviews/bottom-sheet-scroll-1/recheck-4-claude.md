# PR #1244, a sheet that slides in leaves the page where it is: fourth recheck

**Files were read at:** `fc747206d`, the head of `material-x/bottom-sheet-scroll-1` and of PR #1244, with `main` merged at `cef71505a`. The [third recheck](recheck-3-claude.md) read `f113d3580`. Each mutation was reverted.

**Contract:** #1230 r6, with [`repo:RD-273`](../../decisions/RD-273.md) as amended a fourth time on 2026-12-30. The [answers](../../bottom-sheet-scroll-1/recheck-3-answers.md) give the scope. The [report](../../bottom-sheet-scroll-1/bottom-sheet-scroll-report.md) was read as a claim.

**Verdict: accepted at `fc747206d`, in the three engines. Nothing blocks.** None of the three conditions that return the unit to the architect holds. `recheck4-1` to `recheck4-3` are tier C, on the contract and the decision, and don't hold the unit.

**`verify` passes on this head,** in Chromium ([run 52805254126](https://github.com/ausginer/material-x/actions/runs/52805254126)). The unit has no baselines proposal, and its description expects no changed image.

## The conditions of the answers

| Condition | Reading |
| --- | --- |
| An opening scrolls the page | In none. In WebKit, 183 openings of the sheets with this source by the older probes, and 45 cases of the new one. In Chromium and in Firefox, 102 openings and 45 cases each |
| Chromium or Firefox gets another call than on `main` | No. Each opening calls `focus()` with no option on the same elements, and no scroll function. The place of the control and of the heading is the same as with the browser's own `focus()` in 34 of 34 cases, in each engine |
| WebKit shows less above a control that doesn't take text than the base does | In none |

- **The diff against `main`** of `focusDialog.ts` and the two sheets is the parameter `slidesIn`, the check of `navigator.vendor` and the option. `mx-bottom-sheet` passes `true` for both variants, and `mx-side-sheet` passes whether it is modal. `mx-dialog` passes nothing. An opening with `initial` and a change of variant don't reach the function.
- **`side-sheet.mdx`** is as on `main`. `bottom-sheet.mdx` has the text of property 4 and nothing about a closed shadow tree.
- **The seven rows** are those of #1230 r6.

## The findings of the third recheck

| Finding | State at `fc747206d` |
| --- | --- |
| `recheck3-1`, a control that takes text hides the heading above it | Repaired in Chromium: the head reads as the base in each case of the finding's table. In WebKit the loss stays, and `RD-273` names it as a cost |
| `recheck3-2`, a control that the upper edge cuts off, in Firefox | Repaired. The head reads as the base in each case |
| `recheck3-3`, the engines of the mutations | Closed. #1230 r6 names the engines, and each named mutation fails its rows in them |
| `recheck3-4`, a control taller than the view | Closed by the new property 2, which has no such rule |

## What WebKit shows less of

With this source, WebKit shows less above the control than the base in 10 of 115 cases ([readings](checks/recheck-4-readings.txt)). In each, the control takes text and isn't wholly in view at the start, so each is the cost that `RD-273` names.

| Control | Sheets | Openings |
| --- | --- | --- |
| A `contenteditable` of 290px that the lower edge cuts off | Both | 3 of 3 |
| A `contenteditable` of 700px above the view, when the sheet opens again | Both | 3 of 3 |
| A `contenteditable` of 700px far below | Both | 1 of 1 |
| A `<textarea>` of 290px that the lower edge cuts off | Side sheet | 1 of 3 |
| A `<textarea>` of 700px right below the view | Bottom sheet | 1 of 3 |
| An `mx-multiline-text-field` with 10 lines, by 3px | Both | 1 of 3 |

In the last three rows the base itself differs from one opening to the next.

**[webkit-alone](../../bottom-sheet-scroll-1/probes/webkit-alone.browser.test.ts.txt):** "head" reads as "alone" does in 74 of 81 cases, and differs by 1px in the place of the control in the other 7. The implementer's record has 79 and 2. The source now has one path for both, so the difference is the engine's.

## Findings

### No row fails when an element with `autofocus` is focused with the page's scroll

**recheck4-1, tier C, on the rows and on the contract.** To the architect. It doesn't hold the unit.

- **Current behavior:** property 1 holds for _whichever slotted element gets the focus_. `focusDialog` has one call for an element with `autofocus` and another for the first that takes focus. #1230's rows for property 1 read the second alone.
- **Evidence:** with the option removed from the first call (M7), every row passes in the three engines, and the page moves in WebKit in all 15 cases of a selected field with `autofocus`: by 20px to 266px down for the bottom sheet, and by 28px to 73px sideways for the modal side sheet. With the source as it is, the page stays in each of them, so the code is right.
- **Required property:** a row fails in WebKit with this mutation, or #1230 says that this part owes no row.

### The standard side sheet does lose more than the place inside a field when it focuses as the modal one does

**recheck4-2, tier C, on the contract.** To the architect. It doesn't hold the unit.

- **Current behavior:** #1230 says under property 5 that the standard side sheet owes no row, because _focusing as the modal one does would change only the place inside a long field in WebKit_.
- **Evidence:** with that mutation (M5), the `RD-271` row _should bring an action with autofocus below the window's edge into view_ fails in WebKit, in 3 of 3 runs. It passes unmutated.
- **Why it is a problem:** the reason is false, and it hides that a row does protect this part of property 5. No row is missing.
- **Required property:** the reason in #1230 agrees with this reading.

### In WebKit, an `<iframe>` far below stays out of view

**recheck4-3, tier C, on the decision.** To the architect. It doesn't hold the unit.

- **Current behavior:** property 2 says that Safari's engine _still brings a control that is out of view into view inside the sheet_. A slotted `<iframe>` far below gets the focus and stays wholly out of view, in both sheets, with one opening for each. The base does the same, so the opening is no worse than on `main`. At `f113d3580` the sheet's own scroll brought it into view.
- **Required property:** property 2 doesn't promise more than the engine does, or its costs name the `<iframe>`.

## Runs

**The three behavior files, unmutated,** one engine at a time ([counts](checks/recheck-4-mutations.txt)):

| Engine   | Passed, skipped by a condition, failed |
| -------- | -------------------------------------- |
| Chromium | 288, 0, 0                              |
| Firefox  | 275, 13, 0                             |
| WebKit   | 269, 19, 0                             |

**The mutations,** all repeated in the three engines, on the rows whose names have #1230, `RD-271` or `RD-273`. None was read from the implementer's record alone. The counts are of failing rows.

| Mutation | Chromium | Firefox | WebKit |
| --- | --: | --: | --: |
| M0: the source at `f113d3580` | 1 | 1 | 0 |
| M1: the browser's own `focus()` in both sheets | 0 | 0 | 3 |
| M2: `preventScroll` in every browser, in both sheets | 3 | 3 | 0 |
| M3: `mx-dialog` focuses as the sheets do | 0 | 0 | 1 |
| M4: `mx-dialog` focuses with `preventScroll` whatever the browser is | 1 | 1 | 1 |
| M5: the standard side sheet focuses as the modal one does | 0 | 0 | 1 |
| M6: the standard bottom sheet focuses without the option | 0 | 0 | 1 |
| M7: an element with `autofocus` is focused without the option | 0 | 0 | **0** |
| M8: an element without `autofocus` is focused without the option | 0 | 0 | 3 |

- **M0 to M4** are #1230's and fail the rows that the implementer's record names. That record has no run of M0 and M2 in WebKit. No row fails there: M0's row has no run in that engine, and #1230 names M2 for the other two.
- **M5 to M8** are the review's. M1, M3 and M5 to M8 change nothing in Chromium and Firefox, where the option is never given.

**The probes:** the review's [cut-off](probes/recheck-3-cut-off.browser.test.ts.txt) and [second-opening](probes/recheck-3-second-opening.browser.test.ts.txt), which the implementer hadn't read with this source, and a new one for the [calls](probes/recheck-4-calls.browser.test.ts.txt), each in the three engines. It has a field with `autofocus`, a page that was scrolled on both axes before the opening, and a page from right to left.

## Another observation

**In WebKit, `mx-dialog` can leave a selected `<input>` with `autofocus` far below out of view:** in 2 of 5 openings. Chromium and Firefox showed it in both openings read in each. This unit doesn't change `mx-dialog`'s call, so I expect the same on `main`, and didn't run it there.

## Not read

- Safari itself, a touch keyboard, and a scroll by a person during the opening.
- The third recheck's control probe in Chromium and Firefox. In WebKit, webkit-alone has its cases.
- The architect's probe with a busy main thread. webkit-alone has three busy cases.
- The visual rows, which `verify` runs in Chromium, and the whole package in Firefox and WebKit, which the merge queue runs.
- The documentation pages in Storybook.
- `main` after `cef71505a`.
