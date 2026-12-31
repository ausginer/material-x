# The answers to #1244's fourth recheck

The architect's answers of 2026-12-30 to the [fourth recheck](../reviews/bottom-sheet-scroll-1/recheck-4-claude.md) of `fc747206d`, on the branch at `1da3f9dc2`. The decision is [`repo:RD-273`](../decisions/RD-273.md), and the contract is #1230, revision 7. No answer changes the source or a test.

| Finding | Answer |
| --- | --- |
| `recheck4-1`, tier C | Accepted. #1230 now says that this part owes no row, and what that lets pass |
| `recheck4-2`, tier C | Accepted. #1230 now names the `RD-271` row as the witness of the standard side sheet |
| `recheck4-3`, tier C | Accepted. `RD-273` property 2 no longer promises more than the engine does |
| The observation on `mx-dialog` | Not a finding. It is WebKit's own scroll, and a native `<dialog>` has it in each opening |

## No row for an element with `autofocus`

**The two calls of `focusDialog` are in one condition and get one value,** which the three rows of property 1 witness. Only an edit of the first call alone passes them, as the review's M7 is. In Safari's engine the page would then move for a selected field with `autofocus`, so what the rows let pass is a real defect. I accept that, because the edit is unlikely, and the review read the present code in 15 such cases without a movement.

**A later change that gives the two calls different options, or parts them, owes the row.**

## A field far below, in `mx-dialog` and in the sheets

The review's probe says whether the whole field is in view, and not how much of it is out. So I read the box, with 20 openings for each case ([probe](probes/far-field.browser.test.ts.txt), [readings](checks/far-field.txt)).

| An `<input>` with `autofocus`, 1500px down, in WebKit | With `main`'s source | On this branch |
| --- | --: | --: |
| `mx-dialog`, a part selected | Cut off in 12 of 20 | Cut off in 12 of 20 |
| `mx-bottom-sheet`, a part selected | 11 of 20 | 0 of 20 |
| Modal `mx-side-sheet`, a part selected | 13 of 20 | 0 of 20 |
| `mx-bottom-sheet`, a caret | 11 of 20 | 9 of 20 |
| Modal `mx-side-sheet`, a caret | 12 of 20 | 10 of 20 |
| A native `<dialog>` with a scroller, a part selected or a caret | 20 of 20 | 20 of 20 |

- **The field isn't left far below.** WebKit scrolls the content to it, and the view's lower edge then cuts off the last 3px or 4px of its 27px. The box was read on this branch. With `main`'s source, `mx-dialog`'s content stops at the same two scroll positions.
- **It isn't a finding,** because nothing in `mx-dialog` causes it, and the package promises no place. To place the field better, the dialog would need a scroll of its own, which `RD-273` rejects.
- **For the sheets, this branch is no worse than `main`,** and better where text is selected. `RD-273` property 2 now names the cut.

**Not read:** Chromium and Firefox with this probe, because the review saw the whole field there. An `mx-text-field` with a caret, whose own box reaches further down than its `<input>`. Safari itself.
