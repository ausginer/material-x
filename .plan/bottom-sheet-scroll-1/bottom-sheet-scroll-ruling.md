# The ruling on #1230's question

The architect's answer of 2026-12-28 to the [report](bottom-sheet-scroll-report.md), at `c2b249bb6`. The decision is [`repo:RD-273`](../decisions/RD-273.md), with its reasons and what was rejected. The contract is #1230, whose body has the witnesses.

**The answer is the report's A, for both variants of `mx-bottom-sheet` and for the modal `mx-side-sheet`.** The report's readings all stand. Three things are new, from three probes in the three engines ([readings](checks/ruling.txt)).

| Read | Result |
| --- | --- |
| The modal side sheet on a page that scrolls sideways, with a selection ([probe](probes/ruling-load.browser.test.ts.txt)) | WebKit scrolls the page by 48px to 52px, also from right to left. With A it stays |
| A page's own `focus()` on a field in a `<form>`, right after the opening ([probe](probes/ruling-ways.browser.test.ts.txt)) | WebKit scrolls the page by 23px. With A's two calls it stays, and the field is in view ([probe](probes/ruling-scope.browser.test.ts.txt)) |
| A's cost ([probe](probes/ruling-ways.browser.test.ts.txt)) | A typed text reopens where it was left. A text that a script set opens at 0, and the first key brings the caret into view |

## What the implementer owes

1. **The source,** by `RD-273` properties 1, 2 and 5. The form is yours. `focusDialog` serves `mx-dialog` and the standard side sheet too, and their openings don't change. Its comment says which openings the browser doesn't scroll for, and why.
2. **The rows of the issue,** each with its mutation. Wait for the scroll position to settle, because WebKit scrolls after the call. `side-sheet.browser.test.ts` has `scrollSettled()` for it.
3. **The documentation,** by property 4, in `bottom-sheet.mdx`.
4. **`RD-273`'s status sentence,** and the checks of a unit's end. The pull request says `Closes #1230`.

No image is expected to change.

**It returns to the architect** when a row that is green at `c2b249bb6` fails, or when an opening scrolls the page in an engine with the repair.
