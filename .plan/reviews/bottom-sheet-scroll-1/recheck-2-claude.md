# PR #1244, a sheet that slides in leaves the page where it is: second recheck

**Files were read at:** `d186eee72`, the head of `material-x/bottom-sheet-scroll-1` and of PR #1244. The first [recheck](recheck-claude.md) read `4ccf864ba`, and the base is `2fff6f9a6`. Each mutation was reverted.

**Contract:** #1230 r4, with [`repo:RD-273`](../../decisions/RD-273.md) as amended a second time on 2026-12-29. The [answers](../../bottom-sheet-scroll-1/recheck-answers.md) give the scope. The [report](../../bottom-sheet-scroll-1/bottom-sheet-scroll-report.md) was read as a claim.

**Verdict: the code does what #1230 r4 asks, and the three findings of the recheck are repaired. `d186eee72` isn't accepted yet,** because `recheck2-1` and `recheck2-2` need the architect's answer first. Both are on the decision: an opening can still hide a heading that the base shows, in cases that `RD-273` doesn't name as a cost.

**`verify` passes on this head,** in Chromium ([run 52611102199](https://github.com/ausginer/material-x/actions/runs/52611102199)). The unit has no baselines proposal, and its description expects no changed image.

## Does an opening hide something that the base shows while the control is in view?

| The control before the opening scrolls | Does the head hide more than the base? |
| --- | --- |
| Wholly in view | **No,** in none of 40 openings of the new [probe](probes/recheck-2-title.browser.test.ts.txt), in each engine |
| Larger than the view, and partly in it | **Yes, in WebKit,** for a `contenteditable`: `recheck2-2` |
| Out of view, or cut off by the edge | **Yes:** `recheck2-1` |

- **By property 2's words, "in view" is the first row,** so the condition that sends the mechanism back isn't met there. Whether the second row meets it is the architect's call.
- **What the 40 openings have:** a heading, and then 11 of the package's elements or an element of the page, also right to left, in a window of 400px, with a scroller of its own, at the very edge of the view, and in a sheet that opens again. One pair has a `scroll-margin` on the control: the content then moves by 20px, and at the base by as much or more.

## Findings

### A sheet that opens again after its content was scrolled hides the heading above its first control

**recheck2-1, tier A, on the decision.** To the architect. New in this unit, in the three engines.

- **Current behavior:** a person scrolls down in a sheet and closes it. The browser keeps the content's place. At the next opening, the first control is above the view, and the least scroll puts it at the view's upper edge. The heading right above it stays out of view. The base scrolls further, and shows the heading.
- **Evidence:** a real `<h2>`, then the control, then a long text, with the content scrolled to 700px before the close. Three openings for each case, with the base's own source ([probe](probes/recheck-2-tall-controls.browser.test.ts.txt), [readings](checks/recheck-2-readings.txt)). `mx-bottom-sheet` and the modal `mx-side-sheet` read the same:

| First control | Base | Head |
| --- | --- | --- |
| `<button>` | The heading is in view, in the three engines | **Out of view,** in the three engines |
| `<input>` | In view in Chromium and Firefox, and in 3 of 6 openings in WebKit | **Out of view,** in the three engines |
| `mx-button` | In view in Chromium and Firefox. WebKit focused the sheet instead, as _Another observation_ says | **Out of view** in Chromium and Firefox |

- **An `mx-text-field`** reads as the `mx-button` does in Chromium and Firefox, with one opening for each case.
- **A second case with the same cause:** a first opening whose control is cut off by the lower edge, in an element that fits in the view. The control needs 1px, and the content moves by 61px to show the whole element. Of a heading of 100px, 39px are left in `mx-bottom-sheet`, against 99px or 100px at the base. In Firefox, 0.4px is enough.
- **The requirement:** the code follows property 2, which asks for the least scroll, and in the second case for the element around the control. But the decision's costs name only the control's place at the edge and its focus ring. The answers list the sheet that opens again as not read.
- **Why it is a problem:** it is the harm of `recheck-1`: the person doesn't see what the sheet is, and has to scroll back.
- **Required property:** the decision says what such an opening shows above the control, or names the loss as a cost that it accepts.

### In WebKit, a tall `contenteditable` that is partly in view now hides the heading above it

**recheck2-2, tier A, on the decision.** To the architect. New in this unit, in WebKit alone.

- **Current behavior:** the sheet has a heading and then a `contenteditable` of 700px, whose top is in view. The opening focuses it. In WebKit, the content scrolls to its top within two frames, and the heading is gone.
- **Evidence:** the same probe. The heading is out of view in 6 of 6 openings at the head, and in 0 of 6 at the base. Chromium and Firefox keep it in view at both.
- **The cause:** the sheet's code scrolls nothing here. WebKit scrolls by itself after a `focus()` with `preventScroll`, and for this element not after a plain `focus()`.
- **The requirement:** property 2 lets Safari scroll a control larger than the view to its top, _"as it did before this decision"_. That is so for the text of 1200px with `tabindex`, and in most openings for a `<textarea>` of 700px: 12 of 18 at the base, and 18 of 18 at the head. For a `contenteditable` it isn't so.
- **Required property:** the decision's sentence is true for each control that it covers, or the loss is named as a cost.

### No row reads the sideways half of property 2

**recheck2-3, tier C, on the rows and on the contract.** To the architect. It doesn't hold the unit.

- **Current behavior:** property 2 counts both axes. Every row passes in the three engines when the sheet reads only the vertical place to learn whether the content moved (M14), and when an element counts as fitting by its height alone (M15). The code is right in the architect's case of an element wider than the view.
- **Required property:** a row fails with each of the two, or #1230 says that the sideways half owes no row.

## Is a plain block enough in place of the heading?

**Yes.** The rows were run again with a real `<h2>` at its natural size in place of the block of 100px. They pass, and M0, M5, M11 and M12 fail the same rows as with the block, in the three engines. The opening treats both alike, because neither takes focus. The row reads that the content's place is 0, and the block is the first thing in the content, so it is wholly in view.

## The findings of the recheck

| Finding | State at `d186eee72` |
| --- | --- |
| `recheck-1`, the heading above a tall element | Repaired for a control that is in view, in each case of the recheck's [probe](probes/recheck-scroll.browser.test.ts.txt). The three new cases fail at `4ccf864ba` in the three engines |
| `recheck-2`, the snippet and an `mx-button` | Repaired. The probe with the new snippet's line has the `mx-button` in view, in both sheets. Both MDX pages have that line |
| `recheck-3`, a control in a tree inside the slotted element's tree | Repaired: the row of the tall element fails with M10, in the three engines |

- **The recheck's probe:** the page is at 0 on both axes in each of its 69 openings, in each engine. Each control is in view, with the two exceptions that the report names: the text of 1200px, and in Firefox an element without a box and with a closed tree, which takes no focus.
- **The architect's [probe](../../bottom-sheet-scroll-1/probes/control-in-view.browser.test.ts.txt):** its "head" reads exactly as its "rule" in all 52 cases, in each engine.
- **The other properties hold.** The page is at 0 in every opening of the new probes too. M3 and M4 show property 5 as #1230 says.

## Runs

**The three behavior files, unmutated,** one engine at a time ([counts](checks/recheck-2-mutations.txt)):

| Engine   | Passed, skipped by a condition, failed               |
| -------- | ---------------------------------------------------- |
| Chromium | 291, 0, 0                                            |
| Firefox  | 277, 13, 1. Then 278, 13, 0 in each of three repeats |
| WebKit   | 273, 18, 0                                           |

**The Firefox failure** is in `mx-dialog moved or removed while open, full-screen layout (#1045) should fire one close and return the focus when the page closes it before the removal`. It didn't come back, and three runs of that file with the base's source pass too. The cause wasn't established. Other sessions kept the machine busy. It isn't counted against this unit.

**The mutations,** all repeated in the three engines, on the 15 rows whose names have #1230, `RD-271` or `RD-273` ([rows](checks/recheck-2-mutations.txt)). None was read from the implementer's record alone. The counts are of failing rows. M0 to M13 fail the same rows as in its report.

| Mutation | Chromium | Firefox | WebKit |
| --- | --: | --: | --: |
| M0: the source at `4ccf864ba` | 4 | 4 | 4 |
| M1: the browser's own `focus()` in both sheets | 3 | 3 | 7 |
| M2: `preventScroll`, and no `scrollIntoView()` | 4 | 4 | 4 |
| M3: `mx-dialog` focuses as the sheets do | 1 | 1 | 1 |
| M4: the standard side sheet focuses as the modal one does | 0 | 1 | 0 |
| M5: `scrollIntoView()` on the slotted element alone | 6 | 6 | 6 |
| M6: `scrollIntoView()` on the control alone | 1 | 1 | 1 |
| M7: the same scrolls with `block: 'center'` | 3 | 3 | 3 |
| M8: the same scrolls, and then the control to the middle | 3 | 3 | 3 |
| M9: the browser's own `focus()`, and then the same scrolls | 3 | 3 | 3 |
| M10: no scroll below the first open tree | 1 | 1 | 1 |
| M11: a scroll to each element that fits, also when the control is in view | 1 | 1 | 1 |
| M12: a scroll also to a control larger than the view that is partly in it | 1 | 1 | 1 |
| M13: a scroll also to an element that doesn't fit | 1 | 1 | 1 |
| M14: only the vertical place says whether the content moved | 0 | 0 | 0 |
| M15: an element fits by its height alone | 0 | 0 | 0 |

- **M4** shows in Firefox alone, as #1230 says.
- **M14 and M15** are the review's, and `recheck2-3`.

## Another observation

**In WebKit, a second opening sometimes focuses the sheet and not its `mx-button`.** It isn't a finding, because its condition wasn't found.

- In the probe of the tall controls, it was so in each second opening, 12 of 12 at the head and 12 of 12 at the base, in both sheets. So this unit doesn't cause it.
- In a smaller [probe](probes/recheck-2-second-opening.browser.test.ts.txt), no second or third opening showed it. That probe has no page that scrolls, and no scroll between the close and the opening.

## Not read

- What `RD-273` lists as not read, Safari itself and a touch keyboard included.
- The visual rows, and the whole package in Firefox and WebKit, which the merge queue runs.
- The eleven wider files of the first recheck, which weren't repeated. `verify` ran them in Chromium on this head.
- The documentation pages in Storybook. Their text and snippets were read in the source.
