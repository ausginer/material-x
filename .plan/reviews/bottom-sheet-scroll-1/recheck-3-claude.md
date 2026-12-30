# PR #1244, a sheet that slides in leaves the page where it is: third recheck

**Files were read at:** `f113d3580`, the head of `material-x/bottom-sheet-scroll-1` and of PR #1244. The second [recheck](recheck-2-claude.md) read `d186eee72`, and the base is `2fff6f9a6`. Each mutation was reverted.

**Contract:** #1230 r5, with [`repo:RD-273`](../../decisions/RD-273.md) as amended a third time on 2026-12-29. The [answers](../../bottom-sheet-scroll-1/recheck-2-answers.md) give the scope. The [report](../../bottom-sheet-scroll-1/bottom-sheet-scroll-report.md) was read as a claim.

**Verdict: the code does what #1230 r5 asks, in the three engines, and `recheck2-1` is repaired. `f113d3580` isn't accepted yet,** because `recheck3-1` and `recheck3-2` need the architect's answer first. Both are on the decision. An opening can still hide a heading that the base shows, in cases that `RD-273` doesn't name as a cost, and the answers send such a case back to the architect.

**`verify` passes on this head,** in Chromium ([run 52646070370](https://github.com/ausginer/material-x/actions/runs/52646070370)). The unit has no baselines proposal, and its description expects no changed image.

## Findings

### A control that takes text can hide the heading above it, in Chromium too

**recheck3-1, tier A, on the decision.** To the architect. New in this unit.

- **Current behavior:** Chromium's own scroll follows the caret of a `<textarea>` or a `contenteditable`, and not its box. So the base leaves a large one where it is while its first line is in view, and brings that line into view when it isn't. The head measures the box. WebKit's own scroll does the same for a `contenteditable`.
- **Evidence:** three openings for each case, in both sheets, with the same result in each unless the table says otherwise ([cut-off probe](probes/recheck-3-cut-off.browser.test.ts.txt), [second-opening probe](probes/recheck-3-second-opening.browser.test.ts.txt), [readings](checks/recheck-3-readings.txt)). The table has the height of the heading that is in view, at the base and then at the head. The first four cases have a real `<h2>` of 28px, and 29px in Firefox. The heights of the control are the bottom sheet's, whose view is 300px.

| Case | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| First opening, a `<textarea>` of 290px that the lower edge cuts off | 28 → **0** | 29 → 0, a named cost | 0 → 0 |
| The same with a `contenteditable` | 28 → **0** | 29 → 0, a named cost | 28 → **0** |
| The sheet opens again, a `<textarea>` of 700px wholly above the view | 28 → **0** | 0 → 0 | 0 → 0 |
| The same with a `contenteditable` | 28 → **0** | 0 → 0 | 28 → **0** |
| A part's heading, and a `<textarea>` of 700px right below the view | 22 → **0** | 0 → 0 | 0 → 0. In the side sheet, 22 → 0 in 1 of 3 |

- **When the sheet opens again,** the head shows the end of the control, and its first line, with the caret, is out of view. The base shows the heading and the first line.
- **The package's own `mx-multiline-text-field` isn't worse off in Chromium.** With 10 and 40 lines, the head shows as much of the heading as the base, or more. In Firefox and in WebKit's side sheet, 10 lines lose at most 3px.
- **The requirement:** the code follows property 2. The costs in `RD-273` name a cut-off control for Firefox alone. For a tall text above the view they say that _"the browser's own scroll showed its middle"_. That is so for a text with `tabindex`, and not for these controls in Chromium.
- **A `contenteditable` far below the view** hides a part's heading right above it in Chromium and WebKit, 22px → 0, with one opening for each case ([probe](probes/recheck-3-control.browser.test.ts.txt)).
- **Why it is a problem:** a sheet with a heading and one large text area is correct use, and in Chromium its first opening now hides the heading.
- **Required property:** the decision says what such an opening shows above a control that takes text, or names the loss as a cost that it accepts, with its engines.

### In Firefox, a first control that the upper edge cuts off now hides the heading above it

**recheck3-2, tier A, on the decision.** To the architect. New in this unit, in Firefox alone.

- **Current behavior:** a person scrolls a sheet until its first control is partly above the view, and closes the sheet. At the next opening the head scrolls back by the part that was cut off, so the heading stays out of view. When enough of the control was cut off, Firefox's own scroll put it in the middle, and the heading came back.
- **Evidence:** the second-opening probe, in 3 of 3 openings for each case and in both sheets:

| First control, and the part that is cut off | The heading in view, base → head |
| --- | --- |
| A `<button>` of 30px, by 15px or 29px | 100px → **0** |
| The `<input>` of an `mx-text-field`, by 10px of 24px | 29px → **0** |
| A `<button>` of 30px under a part's heading, by 15px | 23px → **0** |
| A `<button>` of 30px by 1px, an `mx-button` of 40px by 10px | 0 → 0 |

- **Chromium and WebKit** show no heading there, at the base and at the head.
- **The requirement:** the code follows property 2, which asks for the least scroll. But the cost in `RD-273` for Firefox speaks of a control that Firefox _left_ cut off. The answers say that the browsers move a cut-off control by the part that is cut off. In Firefox that isn't so for these cases.
- **Why it is a problem:** it is the harm of `recheck2-1`, for a smaller range of scroll positions and in one engine.
- **Required property:** the decision says what such an opening shows above the control, or names the loss as a cost that it accepts.

### In WebKit, three mutations that #1230 names no longer fail their rows

**recheck3-3, tier C, on the contract.** To the architect. It doesn't hold the unit.

- **Current behavior:** #1230 says that these rows fail with each mutation, and names no engine. In WebKit they pass:

| Mutation | Rows that pass in WebKit, and fail in Chromium and Firefox |
| --- | --- |
| `preventScroll`, and no scroll of the sheet's own | The two rows of the `mx-button`. The tall element's, the second opening's and the cut-off control's pass too, though #1230 doesn't name this mutation for them |
| The scroll to the slotted element alone | The two rows of the `mx-button` |
| No scroll below the first open shadow tree | The row of the tall element |

- **The cause:** WebKit scrolls the content by itself after a focus with `preventScroll`, and puts the control where the rows now expect it. The earlier rows read the lower edge, which WebKit doesn't choose.
- **The rows are sound:** each fails with its mutations in Chromium and Firefox.
- **Required property:** #1230 names the engines in which these mutations show, as it does for the other rows.

### No row reads where a control taller than the view goes when it is wholly out of view

**recheck3-4, tier C, on the rows and on the contract.** To the architect. It doesn't hold the unit.

- **Current behavior:** property 2 asks for the least scroll there. Every row passes in the three engines when such a control goes to the middle instead (M12). The probes show that the code is right.
- **Required property:** a row fails with this mutation, or #1230 says that this part owes no row.

## The findings of the second recheck

| Finding | State at `f113d3580` |
| --- | --- |
| `recheck2-1`, a sheet that opens again hides the heading | Repaired for a control that was wholly above the view, in each engine: a `<button>`, an `<input>` and an `mx-text-field`, and an `mx-button` in Chromium and Firefox. The second case, a control cut off by 1px, moves the content by 1px. `recheck3-1` and `recheck3-2` are what is left of it |
| `recheck2-2`, a tall `contenteditable` in WebKit | Named as a cost. It reads as `RD-273` says: 6 of 6 openings at the head, 0 of 6 at the base |
| `recheck2-3`, the sideways half | Closed by the narrower property. #1230 says that it owes no row |

## What the implementer didn't check

- **A control in a closed tree with the documentation's listener** is in view, and the page stays, in both sheets and in the three engines: a `<button>`, an `mx-button`, an `<input>` and an `mx-text-field` far below the view. It is at the view's edge, as `RD-273` says, or nearer the middle when the element with the tree fits in the view, because the sheet then shows the whole element. When the sheet opens again, a heading right above it is out of view, which `RD-273` names too. In Firefox, an element with no box and a closed tree takes no focus, also at the base.
- **The page doesn't move** in any of the 389 openings that the probes made at the head, in each engine. They include `show()`, a page that was scrolled before the opening, and fields with a selection.
- **A control that is wholly in view** loses nothing above it, in none of the 68 cases of [recheck-2-title](probes/recheck-2-title.browser.test.ts.txt), in each engine.
- **The architect's [probe](../../bottom-sheet-scroll-1/probes/control-in-middle.browser.test.ts.txt)** with this source, in the cases that recheck-2-title doesn't have: one of 44 shows less than the base, in Firefox alone. It is the scroller of 250px, by 50px, which `RD-273` names.
- **New cases** in a third [probe](probes/recheck-3-control.browser.test.ts.txt): a scroller of the element's own that is above, below or half below the view, also a smooth one, an `autofocus` far below, a sticky heading, and controls 1px lower and higher than the view. None shows less than the base outside the findings and the named costs. An `<iframe>` far below is now in view, and the base left it out of view.

## Runs

**The three behavior files, unmutated,** one engine at a time ([counts](checks/recheck-3-mutations.txt)):

| Engine   | Passed, skipped by a condition, failed |
| -------- | -------------------------------------- |
| Chromium | 293, 0, 0                              |
| Firefox  | 280, 13, 0                             |
| WebKit   | 275, 18, 0                             |

The `mx-dialog` row that failed once in Firefox in the second recheck passed.

**The mutations,** all repeated in the three engines, on the 17 rows whose names have #1230, `RD-271` or `RD-273` ([rows](checks/recheck-3-mutations.txt)). None was read from the implementer's record alone. The counts are of failing rows.

| Mutation | Chromium | Firefox | WebKit |
| --- | --: | --: | --: |
| M0: the source at `d186eee72` | 5 | 5 | 5 |
| M0b: the source at `4ccf864ba` | 8 | 8 | 8 |
| M1: the browser's own `focus()` in both sheets | 0 | 1 | 3 |
| M2: `preventScroll`, and no `scrollIntoView()` | 5 | 5 | 0 |
| M3: `mx-dialog` focuses as the sheets do | 1 | 1 | 1 |
| M4: the standard side sheet focuses as the modal one does | 0 | 1 | 0 |
| M5: `scrollIntoView()` on the slotted element alone | 8 | 8 | 6 |
| M6: the least scroll to the control alone | 4 | 4 | 4 |
| M7: a scroll to the slotted element when it fits, also when the control is in view | 3 | 3 | 3 |
| M8: a scroll also to a control taller than the view that is partly in it | 1 | 1 | 1 |
| M9: no scroll below the first open shadow tree | 1 | 1 | 0 |
| M10: a control that the edge cuts off goes to the middle | 2 | 2 | 2 |
| M11: the middle, without asking whether the content had to move | 1 | 0 | 1 |
| M12: a control taller than the view goes to the middle too when it is out of view | 0 | 0 | 0 |
| M13: only a control below the view counts as out of view | 1 | 1 | 1 |
| M14: only a control above the view counts as out of view | 3 | 3 | 3 |

- **M1** shows property 1 in WebKit alone, **M4** shows in Firefox alone, and **M11** can't show in Firefox, as #1230 says. The one row that M1 fails in Firefox is the cut-off control's, because Firefox puts that control elsewhere.
- **M10** fails one row more than in the implementer's record. The review's form of it also moves a control taller than the view.
- **M12 to M14** are the review's.

## Another observation

**In WebKit, a second opening focuses the sheet and not its `mx-button`** in the probes, at the base and at the head alike. The second recheck saw it too. So this unit doesn't cause it, and its condition wasn't found. The content then stays scrolled, and the heading out of view.

## Not read

- Safari itself, a touch keyboard, and a scroll by a person during the opening.
- The share of a control that has to be cut off before Firefox puts it in the middle.
- The merges with #1259 and #1178, which the task leaves out.
- The visual rows, and the whole package in Firefox and WebKit, which the merge queue runs.
- The documentation pages in Storybook. This change doesn't touch them.
