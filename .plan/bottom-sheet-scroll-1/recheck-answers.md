# The answers to #1244's recheck

The architect's answers of 2026-12-29 to the [recheck](../reviews/bottom-sheet-scroll-1/recheck-claude.md) of `4ccf864ba`, on the branch at `2b3f19a2e`. The decision is [`repo:RD-273`](../decisions/RD-273.md) as amended a second time on that day, and the contract is #1230, revision 4, whose body has the witnesses.

| Finding | Answer |
| --- | --- |
| `recheck-1`, tier A | Accepted. The approach scrolled to the slotted element whether or not the control needed it. Property 2 and the approach are amended: the content moves only when the control is out of view |
| `recheck-2`, tier B | Accepted. The snippet scrolls to `event.composedPath()[0]`, and not to the event's target. Property 6 says so |
| `recheck-3`, tier C | Accepted: it owes a row, because property 2 promises the case. The row of the tall element gets an `mx-button` as its control, so no row is added for it |

## Is the mechanism the right one?

**Yes: the focus without the browser's scroll, and the sheet's own `scrollIntoView()` in the same task, stay.** What changes is the element that the scroll starts from.

- **The mechanism itself has held.** In every opening that was read since the first ruling, in the three engines, the page stays where it is. The other ways that keep the page in place delay each opening or depend on time, and `RD-273` rejects them for that.
- **The defects had one cause, the slotted element as the start.** The first repair scrolled to it alone, and hid the control. The second added the control and kept the slotted element, and hid the heading. The control was never asked whether it needed a scroll.
- **So this isn't another case added to the same rule.** With the control as the start, the content can't move while the control is in view. When it isn't, the browser moved the content before this unit too.
- **What would show that I'm wrong:** an opening that hides something that the base shows, while the control is in view. That returns to the architect, and the answer is then another mechanism and not a third condition.

## What was read

One [probe](probes/control-in-view.browser.test.ts.txt) with 26 contents in `mx-bottom-sheet` and the modal `mx-side-sheet`, in the three engines, each with the browser's own `focus()`, the head and the new rule ([readings](checks/control-in-view.txt)).

| Content, in the bottom sheet's view of 300px | Base | Head | New rule |
| --- | --- | --- | --- |
| A heading, then a tall element with its control at its top, in an open or a closed tree | Stays | The heading is out of view | Stays |
| A heading, then an element that fits and reaches below the view, with its control at its top | Stays | The heading loses 51px to 60px | Stays |
| A heading, then a tall element with an `mx-button` below the view | The button is in the middle, and the heading is out of view | The button is above the edge, and the heading is out of view | The button is at the edge, and a part of the heading is in view |
| An element wider than the view, with its control in view | Stays | Scrolls sideways by 40px | Stays |
| `mx-button`, `mx-text-field` or `mx-search-bar` far below | In the middle | At the edge | At the edge |
| A closed tree with the new snippet: `<button>`, `mx-button`, `<input>`, `mx-text-field` 900px down | The control is in view | The same | The same |

- **The second row is new.** The recheck read tall elements alone. A check of the element's size alone would have repaired `recheck-1` and left this one.
- **The page stays at 0 on both axes** in every opening with the head and with the new rule.
- **A text of 1200px that takes the focus, below a heading:** the new rule keeps the heading in Chromium and Firefox. WebKit scrolls to the text's top by itself, also with `preventScroll`, as at the base. Property 2 says so.
- **A scroller in Firefox** takes the focus itself. One that fits and is partly below the view is then the control, and comes wholly into view.

**Not read:** Safari itself, a sheet that opens again after its content was scrolled, and right-to-left.

## What the implementer owes

1. **The source,** by `RD-273` property 2. The form is yours, and so is how you find the content's view. The comment on `focusDialog` says that the control decides whether the content moves, and why the elements around it are scrolled to only then.
2. **The rows of #1230** for property 2, in `bottom-sheet.browser.test.ts`:
   - The row of the tall element changes: a heading above it, an `mx-button` as its control, and the control's place at the edge.
   - A new row for a control that is in view, for the three contents that #1230 names. Each case fails at `4ccf864ba`, in every engine.
   - The other rows stay.
3. **The mutations,** in Chromium: each one that #1230 names for these two rows, and again those of the rows that stay.
4. **The documentation:** the snippet for a closed tree in `bottom-sheet.mdx` and `side-sheet.mdx`, by property 6. Read it as it is written, with an `mx-button` in the closed tree.
5. **The [report](bottom-sheet-scroll-report.md),** with a section on this repair, and the pull request's description, whose repair, rows and revision change.
6. **The status sentence of `RD-273`'s second amendment,** and the checks of a unit's end, the size rows included.

No image is expected to change.

**The recheck** reads the changed rows with their mutations and the three behavior files in the three engines. It also runs the recheck's own [probe](../reviews/bottom-sheet-scroll-1/probes/recheck-scroll.browser.test.ts.txt) with the new snippet in it, and mine, whose "head" then reads as its "rule" does.

**It returns to the architect** when an opening scrolls the page, when a row that stays fails, or when an opening hides something that the base shows while the control is in view.
