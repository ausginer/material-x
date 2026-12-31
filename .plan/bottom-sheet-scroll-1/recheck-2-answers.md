# The answers to #1244's second recheck

The architect's answers of 2026-12-29 to the [second recheck](../reviews/bottom-sheet-scroll-1/recheck-2-claude.md) of `d186eee72`, on the branch at `51f101812`. The decision is [`repo:RD-273`](../decisions/RD-273.md) as amended a third time on that day, and the contract is #1230, revision 5, whose body has the witnesses. This architect didn't write `RD-273` or its first two amendments.

| Finding | Answer |
| --- | --- |
| `recheck2-1`, tier A | Accepted, both cases. A control that is out of view goes to the middle of the view, where the browsers put it, and the elements around it no longer move the content. Property 2 and the approach are amended |
| `recheck2-2`, tier A | Accepted: the decision's sentence was wrong for a `contenteditable`. The loss stays, and `RD-273` names it as a cost |
| `recheck2-3`, tier C | Accepted, by a narrower property. Property 2 now measures only above and below, and its sideways sentence is the browser's own `nearest`. It owes no row, and #1230 says so |

## Is the mechanism replaced?

**The placement is, and the focus without the browser's scroll stays.**

- **The condition of the [first answers](recheck-answers.md) isn't met,** as the review says: nothing is hidden while the control is wholly in view. But both cases of `recheck2-1` come from the same two choices, the least scroll and the elements around the control. A condition for a sheet that opens again would have been the third repair of that placement, so it is gone.
- **The new placement copies the browsers' own.** The readings show what they do: a control in view stays, one that the edge cuts off moves by the part that is cut off, and one that is out of view goes to the middle. An opening that does the same can't hide what `main` shows, and the code gets shorter.
- **The control that is taller than the view doesn't change this.** The sheet scrolls nothing there. WebKit scrolls by itself after every focus with `preventScroll`, and the ways that keep the page in place without `preventScroll` delay each opening in every browser. A heading above a tall editor, in one engine, that a person can scroll back to doesn't outweigh that.

## What was read

One [probe](probes/control-in-middle.browser.test.ts.txt) with 50 contents in the two sheets, 100 openings for each way and engine, against the browser's own `focus()`, and six contents more that are wider than the view ([readings](checks/control-in-middle.txt)).

|  | Chromium | Firefox | WebKit |
| --- | --: | --: | --: |
| Openings in which the page scrolls | 0 | 0 | 0 |
| Openings that show less of the heading than the base, the control wholly out of view | 0 | 0 | 0 |
| The same, the control cut off by the edge | 0 | 3, by 1px, 4px and 50px | 1, by 2px |
| The same, a control that takes text and is taller than the view | 0 | 0 | 4 |

- **The sheet that opens again** shows its heading and its first control, in the three engines, with a `<button>`, an `mx-button`, an `<input>` with a selection and an `mx-text-field`. In WebKit the base hid the heading for the last two.
- **The control that is cut off by 15px in an element that fits** moves the content by 15px, and by 75px at `d186eee72`.
- **An `mx-button`, `mx-text-field`, `mx-search-bar` or `mx-multiline-text-field` far below** has its control in the middle, 122px or more from both edges in the bottom sheet's view of 300px. That leaves room for a label and a supporting text.
- **The heights alone are enough.** In the six wider contents, a rule that also measures the widths places nothing better, and leaves a wide button at the lower edge.

**Not read:** Safari itself, the control in a closed tree with the new placement, and a scroll by a person during the opening.

## What the implementer owes

1. **The source,** by `RD-273` property 2. The form is yours. The comments on `focusDialog` and on the function that scrolls say why the control goes to the middle, and no longer speak of the elements around it.
2. **The rows of #1230,** in `bottom-sheet.browser.test.ts` and `side-sheet.browser.test.ts`:
   - The two rows of an `mx-button` far below, and the row of the tall element, now read the middle of the view and not its lower edge.
   - Three rows are new, for `mx-bottom-sheet`: a sheet that opens again after its content was scrolled, a control that the edge cuts off, and a control that only its element's own scroller hides.
   - The row of the text field far below goes. The two rows of the `mx-button` fail with the same mutations.
   - The other rows stay. A fixture that nothing uses any more goes too.
3. **The mutations,** in Chromium: each one that #1230 names, for the changed, the new and the staying rows.
4. **The [report](bottom-sheet-scroll-report.md),** with a section on this repair, and the pull request's description: the repair, the accepted costs, the rows and revision 5.
5. **The status sentence of `RD-273`'s third amendment,** and the checks of a unit's end, the size rows included.

The documentation pages keep their text and snippets: each sentence is still true. No image is expected to change.

**The recheck** reads the changed and new rows with their mutations, and the three behavior files in the three engines. It also runs [recheck-2-title](../reviews/bottom-sheet-scroll-1/probes/recheck-2-title.browser.test.ts.txt), [recheck-2-tall-controls](../reviews/bottom-sheet-scroll-1/probes/recheck-2-tall-controls.browser.test.ts.txt) and the contents of [control-in-view](probes/control-in-view.browser.test.ts.txt) with a closed tree. The "rule" of that probe is the old one, and says nothing about the head any more.

**It returns to the architect** when an opening scrolls the page, or when an opening shows less above the control than the base does and `RD-273` doesn't name the case as a cost.

**#1259 and #1178** change `useDialogLayer.ts`, or no file of the dialogs' shared code. Neither changes `focusDialog.ts`, so this ruling waits for neither.
