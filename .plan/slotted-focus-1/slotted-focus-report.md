# An opening gives the focus to a slotted element that takes it, and not to a control inside one that doesn't (#1219)

Contract: #1219, revision 2, with [`repo:RD-151`](../decisions/RD-151.md) property 5, [`repo:RD-197`](../decisions/RD-197.md) property 7, [`repo:RD-221`](../decisions/RD-221.md) property 8 and [`repo:RD-271`](../decisions/RD-271.md). The base is `1e7e0e20a`.

## The repair

`openDialog`, beside `focusDialog` in [`focusDialog.ts`](../../packages/material-x/src/core/utils/focusDialog.ts), calls the native method with some elements `inert` until it returns, so that Chromium finds no control to focus. `focusDialog` then moves the focus into the dialog. When no slotted element takes the focus, it focuses the dialog with `preventScroll`. `mx-dialog` and `useDialogLayer`, which opens both sheets, call `openDialog` and say which elements are inert.

## What is inert

| Opening | Inert | The browser's own opening |
| --- | --- | --- |
| `mx-dialog`, `mx-bottom-sheet` in both variants, the modal `mx-side-sheet` | The dialog's content | Focuses the dialog |
| The standard `mx-side-sheet` | The dialog | Focuses nothing |
| A change of variant of `mx-side-sheet`, as before this unit | The dialog | Focuses nothing |

**The content, where the dialog is fixed to the window.** The opener's `blur` then names the dialog or the sheet in each engine, and WebKit keeps the focus ring that it draws after a mouse press ([readings](checks/readings.txt)). With the dialog inert, that `blur` names no element: in Chromium for each opening, and in Firefox and WebKit for a modal one.

**The dialog, where it is a box of the page's layout.** With the content inert, Chromium focuses the dialog and scrolls the page to it. Under a header of the page, each opening then moved the header out of the window, also with the close button in view. The first form of this repair, at `6e283c82e`, did that, and this report hadn't read the scroll position. The [feature proof](../reviews/slotted-focus-1/feature-proof-claude.md) found it, and the [answers](feature-proof-answers.md) and `RD-271` settle it, with the two costs that the inert dialog has for this sheet.

**The scroll position:** the review's [probe](../reviews/slotted-focus-1/probes/sheet-scroll.browser.test.ts.txt) has 32 cases, each with two openings. None scrolls, in any of the three engines ([readings](checks/repair.txt)).

**`mx-chip-set` isn't a reason any more.** At `6e283c82e`'s base, it took the focus out of a standard sheet that was opened with the dialog inert. Since #1210, which is merged into this branch, the focus stays in the sheet in all 15 cases of the [probe](probes/chip-removal.browser.test.ts.txt), in the three engines.

## Rows

| Rows | Where | Count |
| --- | --- | --- |
| The three contents of the issue | `mx-dialog`, and both variants of each sheet | 15 |
| A text field and a button: the field has the focus and has had one `focus` and no `blur` | The same five | 5 |
| The opener's `blur` names the sheet | Both variants of `mx-bottom-sheet`, because each opening with inert content is one call of `openDialog` | 2 |
| The scroll position: the close button in view, also in a column with a `transform`; only text; an action with `autofocus` below the window's edge | The standard `mx-side-sheet`, in a sticky column under a header of 64px | 4 |

The contents are in [`dialog-focus.fixtures.ts`](../../packages/material-x/tests/dialog-focus.fixtures.ts). The first two sets open `mx-bottom-sheet` without its handle. With it, Chromium's own opening focuses the handle, and the rows pass with the defect.

The comment on the hidden frame's case in `dialog-frame.fixtures.ts` is gone. It said that the case shows its defect in Chromium only in `mx-bottom-sheet`, and it now shows it in all five places.

## Mutations

On the behavior files of the three elements. The names of the rows are in the [readings](checks/repair.txt).

| Source | Engine | Rows that fail |
| --- | --- | --- |
| No inert element, as at the base | Chromium | 16: the three contents, in the five places, and the scroll position with only text |
| No inert element, and the dialog's `focus()` right after the native opening | Chromium | 6: the text field, and the scroll position with only text |
| The dialog inert at every opening | Chromium | 2: the opener's `blur` |
| Every frame counts as focused | Chromium | 5: the hidden frame of #1198 |

The mutations of `RD-271`'s rows, on the behavior file of `mx-side-sheet`:

| Source | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| The content inert at the opening of the standard sheet | 3: the close button, also with a `transform`, and only text | 0 | 1: only text |
| The dialog's `focus()` without `preventScroll` | 1: only text | 0 | 1: only text |
| Each slotted element's `focus()` with `preventScroll` | 1: the action | 1: the action | 1: the action |

Firefox doesn't scroll to a dialog that it focuses, so the first two mutations can't show there.

## Suites

One engine at a time, after the merge of `main` at `6e7add69e`. Firefox and WebKit ran the files of the three elements, of `useDialogLayer`, and the package-wide files that open one of the elements. Chromium also ran the files of `mx-chip-set`, the search and the snackbar.

| Engine   | Passed | Failed | Skipped by an engine condition |
| -------- | ------ | ------ | ------------------------------ |
| Chromium | 1696   | 0      | 5                              |
| Firefox  | 927    | 0      | 198                            |
| WebKit   | 900    | 0      | 225                            |

Format, lint and typecheck of `packages/material-x` are clean. The legacy scan reports two click listeners in older rows of the dialog's tests, which this unit doesn't touch.

## Not run

- The other files of the package, and the visual rows, which `verify` runs in Chromium.
- Safari itself and a screen reader, which the issue lists as not read.
