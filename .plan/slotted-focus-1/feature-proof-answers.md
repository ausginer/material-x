# The answers to #1223's feature proof

The architect's answers of 2026-12-28 to the [feature proof](../reviews/slotted-focus-1/feature-proof-claude.md) of `6e283c82e`, on the branch at `0a266bda0`. The decision is [`repo:RD-271`](../decisions/RD-271.md), and the contract is `#1219 r2`.

| Finding | Answer |
| --- | --- |
| `proof-1`, tier A | Accepted, and repaired here: `RD-271` property 1 |
| `proof-2`, tier A | Accepted, and repaired here: `RD-271` property 2. It gets no issue of its own |

**`proof-2` belongs in this unit,** though it is older. Both findings are one question, when an opening may scroll the page. Its repair is one option of one call in `focusDialog`, which this unit already changes, and its row stands beside `proof-1`'s.

## What is inert

**The dialog for the standard side sheet, and the content for every other opening.** The author's departure stays for `mx-dialog`, for both variants of `mx-bottom-sheet` and for the modal side sheet. They are fixed to the window, so the native opening's focus on the dialog scrolls nothing there, and the opener's `blur` names the dialog or the sheet.

The standard side sheet is the one that is a box of the page's layout. There the native `show()` must not focus the dialog, because Chromium scrolls what it focuses into view.

I ran the ways with two probes in the three engines ([readings](checks/ruling.txt), [first probe](probes/ruling-ways.browser.test.ts.txt), [second probe](probes/ruling-inert-sheet.browser.test.ts.txt)). The numbers are how far the page scrolls, under a header of 64px, when the sheet opens:

| Standard side sheet | Chromium | Firefox | WebKit |
| --- | --: | --: | --: |
| A close button, the content inert (the head) | 88 | 0 | 0 |
| A close button, the content inert and the dialog `fixed` | 0 | 0 | 0 |
| The same in a column with a `transform` | 88 | 0 | 0 |
| A close button, the dialog inert, also with a `transform` | 0 | 0 | 0 |
| Only text, the dialog inert | 88 | 0 | 88 |
| Only text, the dialog inert, and its `focus()` with `preventScroll` | 0 | 0 | 0 |

**The author's reasons against the inert dialog, for this sheet alone:**

- **The opener's `blur` names no element:** in Chromium alone. `RD-271` accepts it.
- **`mx-chip-set` takes the focus out of the sheet:** no longer, since #1210.
- **WebKit loses its focus ring:** only after a mouse press on a closed sheet, where the other two engines draw none. A key and a script keep it.
- **The two rows of `useDialogLayer`** that the review saw fail in Chromium open a dialog that isn't in the page's layout, so they keep the inert content. On a trial of this form, the 7 behavior files of the three elements and of `useDialogLayer` pass: 501 rows in Chromium, 488 in Firefox and 469 in WebKit, with 0, 13 and 32 skipped.

## What the implementer owes

1. **`main` merged into the branch,** which brings #1210.
2. **The source.** During the native `show()` of the standard side sheet, the native dialog is inert, and its content isn't. At every other opening the content is, as now. When no slotted element takes the focus, `focusDialog` focuses the dialog without a scroll. The form is yours. The comments on `openDialog` and on `OpenDialogLayer` say which of the two is inert and why, and no longer that each opening focuses the dialog.
3. **The rows of `#1219 r2`** on the scroll position, for the standard side sheet, each with its mutation. Wait for the scroll position to settle: WebKit scrolls after the call.
4. **The documentation,** in `side-sheet.mdx`, after the bullet on what an opening focuses. For example: _"An opening of the standard sheet doesn't scroll the page when the element that gets the focus is in view, or when the sheet itself gets it. If your layout can open a sheet with only text outside the window, scroll to its place yourself."_
5. **The [report](slotted-focus-report.md):** the section on what is inert, without the chip set as a present reason, and with the scroll position. The pull request's description follows.
6. **`RD-271`'s status sentence,** and the checks of a unit's end.

No image is expected to change.

**The recheck** reads the new rows with their mutations in the three engines, the behavior files of the three elements and of `useDialogLayer`, and the review's own [probe](../reviews/slotted-focus-1/probes/sheet-scroll.browser.test.ts.txt) of the scroll position. In that probe no case scrolls, in any engine.

**It returns to the architect** when a row that is green at `0a266bda0` fails with the dialog inert, or when an opening from a closed or a closing sheet no longer returns the focus to the opener.
