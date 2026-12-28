# An opening leaves the focus in a slotted frame, in `mx-dialog`, `mx-bottom-sheet` and `mx-side-sheet` (#1198)

Contract: #1198, revision 6, with [`repo:RD-151`](../decisions/RD-151.md) property 5, [`repo:RD-197`](../decisions/RD-197.md) property 7 and [`repo:RD-221`](../decisions/RD-221.md) property 8. The base is `d9f161b2d`.

## The repair

[`focusDialog`](../../packages/material-x/src/core/utils/focusDialog.ts) calls an element's `focus()` and then asks whether the element is the active element of its own tree. It asked whether the element matches `:focus`, which a frame doesn't. The element's own tree is the one to ask, because a page's closed shadow tree hides the element from the document. The three elements call this function at an opening, so none of their files changes, and their documentation already says what now holds.

## Rows

Four cases in [`dialog-frame.fixtures.ts`](../../packages/material-x/tests/dialog-frame.fixtures.ts), the issue's, run for `mx-dialog` and for both variants of each sheet: 20 rows. Each reads the active element, and which other slotted elements had a `focus` event. The side sheet has no close button in them, because that button comes before the content.

One more row, in [`dialog.browser.test.ts`](../../packages/material-x/tests/dialog/dialog.browser.test.ts), opens an `mx-dialog` in a closed shadow tree of the page, with a button and an `<iframe autofocus>`. It reads the active element of that tree. One element is enough, because the three share `focusDialog`. The [ruling on the feature proof](../reviews/iframe-focus-1/feature-proof-ruling-claude.md) asked for it.

## Mutations

| Source | Engine | Rows that fail |
| --- | --- | --- |
| `:focus` again, as at the base | Chromium | 16: the three cases in which the frame takes focus, and the closed shadow tree |
| `:focus` again, on the closed shadow tree's row alone | Firefox, WebKit | 1: that row |
| `document.activeElement`, on the closed shadow tree's row alone | Chromium, Firefox, WebKit | 1: that row, with the focus on the native dialog |
| Every frame counts as focused | Chromium | 2: the hidden frame, in `mx-bottom-sheet` |
| Every frame counts as focused | Firefox, WebKit | 5: the hidden frame, in each element and variant |

**The difference between the engines** is Chromium's own focus at an opening. With `focusDialog` doing nothing, the hidden frame's rows of `mx-dialog` and `mx-side-sheet` pass there, because the native opening focuses the slotted button. In `mx-bottom-sheet` it focuses the handle. The fixture says so.

## Suites

The behavior files of the three elements, one engine at a time:

| Engine   | Passed | Skipped by an engine condition |
| -------- | ------ | ------------------------------ |
| Chromium | 254    | 0                              |
| Firefox  | 241    | 13                             |
| WebKit   | 236    | 18                             |

Format, lint and typecheck of `packages/material-x` are clean. The legacy scan reports two click listeners in older rows of the dialog's tests, which this unit doesn't touch.

## Not run

- The other files of the package, which `verify` runs in Chromium.
- What the issue lists as not read: a frame that is served from another site, Safari itself, a screen reader, `<object>` and `<embed>`.
