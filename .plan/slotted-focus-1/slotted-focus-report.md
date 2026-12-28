# An opening gives the focus to a slotted element that takes it, and not to a control inside one that doesn't (#1219)

Contract: #1219, revision 1, with [`repo:RD-151`](../decisions/RD-151.md) property 5, [`repo:RD-197`](../decisions/RD-197.md) property 7 and [`repo:RD-221`](../decisions/RD-221.md) property 8. The base is `1e7e0e20a`.

## The repair

`openDialog`, beside `focusDialog` in [`focusDialog.ts`](../../packages/material-x/src/core/utils/focusDialog.ts), makes the children of the native dialog `inert` while the native method opens it. Chromium then finds no control and focuses the dialog itself, as Firefox and WebKit do. `focusDialog` moves the focus on from there. `mx-dialog` and `useDialogLayer`, which opens both sheets, call it.

## The dialog's content is inert, and not the dialog

The issue's evidence reads the native dialog `inert` while it opens. That meets both properties of the contract, and it was this unit's first version. It has a side effect that the evidence doesn't read, so the unit doesn't use it ([readings](checks/readings.txt)):

- **The opener's `blur` names no element.** Its `relatedTarget` is `null`: in Chromium for each opening, and in Firefox and WebKit for a modal one. To a listener, the focus has left the page.
- **`mx-chip-set` then takes the focus out of a standard sheet, in Chromium.** The page's `remove` listener calls the sheet's `show()` and removes the chip in the same task. The set still holds its record of the removed chip and focuses the next one. At the base, the focus stays in the sheet.
- **In WebKit, an opening by a mouse press loses its focus ring.** At the base, WebKit draws one.

With the content inert, none of this happens. The focus after each opening and each closing, and its ring, are as at the base in the three engines. Firefox and WebKit read as at the base in every case. In Chromium, the `blur` of the opener now names the dialog or the sheet, where it named the slotted element when the browser's own opening focused one.

## Rows

| Rows | Where | Count |
| --- | --- | --- |
| The three contents of the issue | `mx-dialog`, and both variants of each sheet | 15 |
| A text field and a button: the field has the focus and has had one `focus` and no `blur` | The same five | 5 |
| The opener's `blur` names the sheet | Both variants of `mx-bottom-sheet`, because the three elements share `openDialog` | 2 |

The contents are in [`dialog-focus.fixtures.ts`](../../packages/material-x/tests/dialog-focus.fixtures.ts). The first two sets open `mx-bottom-sheet` without its handle. With it, Chromium's own opening focuses the handle, and the rows pass with the defect.

The comment on the hidden frame's case in `dialog-frame.fixtures.ts` is gone. It said that the case shows its defect in Chromium only in `mx-bottom-sheet`, and it now shows it in all five places.

## Mutations

In Chromium, on the behavior files of the three elements. The names of the rows are in the [readings](checks/readings.txt).

| Source | Rows that fail |
| --- | --- |
| No inert content, as at the base | 15: the three contents, in the five places |
| No inert content, and the dialog's `focus()` right after the native opening | 5: the text field |
| The dialog inert, and not its content | 2: the opener's `blur` |
| Every frame counts as focused | 5: the hidden frame of #1198 |

## Suites

One engine at a time. Firefox and WebKit ran the files of the three elements, of `useDialogLayer`, and the package-wide files that open one of the elements. Chromium also ran the files of `mx-chip-set`, the search and the snackbar.

| Engine   | Passed | Failed | Skipped by an engine condition |
| -------- | ------ | ------ | ------------------------------ |
| Chromium | 1637   | 0      | 5                              |
| Firefox  | 922    | 0      | 191                            |
| WebKit   | 895    | 0      | 218                            |

Format, lint and typecheck of `packages/material-x` are clean. The legacy scan reports two click listeners in older rows of the dialog's tests, which this unit doesn't touch.

## Not run

- The other files of the package, and the visual rows, which `verify` runs in Chromium.
- Safari itself and a screen reader, which the issue lists as not read.
