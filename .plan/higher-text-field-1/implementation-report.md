# A press beside the value, and the value of a higher field: implementation report

**Written 2027-01-01 by the implementer,** on `material-x/higher-text-field-1`, for [#1357](https://github.com/ausginer/material-x/issues/1357) at revision 2, [#1370](https://github.com/ausginer/material-x/issues/1370) at revision 2 and [#1374](https://github.com/ausginer/material-x/issues/1374) at revision 0. `main` at `6f0d77d17` is merged into the branch.

## What changed

- **#1357:** the one-line control of a text field is aligned to the start of its row, in `input.styles.css`. The `textarea` keeps its rule.
- **#1370 and #1374:** one hook, `core/utils/usePressBesideText.ts`, handles the press in both text fields and in the search view's bar. It follows the architect's second trial: the browser gives the caret's place, with `caretPositionFromPoint` at the point of the control nearest to the press.
- **`takesFocus`** moved from the interactive list item to `core/utils/takesFocus.ts`, unchanged. The hook asks it whether a press is on a control of the page.

Two things differ from the trials:

- **A press on an icon, a prefix or a suffix is beside the line at each of its heights.** In a filled field with a label, an icon's upper third is above the value's line, and the trials took a press there for one above the value.
- **An `email` or a `number` whose whole value Tab selected no longer keeps the selection.** The platform gives no `setSelectionRange` there, and the trials left the value selected, so the next key replaced it. `Selection.modify()` moves the caret to the end in Chromium and WebKit. It does nothing in Firefox, where the hook writes the same value again when the whole value is selected.

## An `email` or a `number` in Firefox

Revision 2 of #1370 accepts two states that stay as they were before the press, and the hook leaves both:

- A caret that the visitor moved into the middle of such a value stays there.
- A part of the value that was selected stays selected, and so does a whole text that isn't the control's value, such as `1e` or `12.` in a `number`.

Writing the value again would repair the first, but a `number` that shows `12.` has the value `12`, so the point that the visitor typed would be lost.

## A typed text that is no value

At `8bb7cec2c` a press beside a `number` that shows a typed `1e` or `-` erased that text in the three engines. The hook writes the value again when the selected text equals it, and there both are empty. It now writes no empty value (property 4).

## Witnesses

| Rows | Finding |
| --- | --- |
| `tests/text-field/field-higher.browser.test.ts` | #1357 property 1, at 200% in Chromium alone |
| `tests/text-field/field-press.browser.test.ts` | #1370, and #1357 property 2 |
| `tests/search/search-view-press.browser.test.ts` | #1374 |

**With the repair,** all 177 rows pass in Chromium. `field-press`, which revision 2 changes, also passes in Firefox, with 129 rows and 18 skipped, and in WebKit, with 131 and 16 skipped. The other two files passed in Firefox and WebKit at `8bb7cec2c` and weren't run there again.

**Without it,** with the hook's handler and the declaration off, 344 of the 516 runs of the 172 rows at `8bb7cec2c` fail in the three engines. The rows for Tab, for a button in `trail` and for a link in `support` pass both ways. Some rows pass in one engine without the repair, where that engine's caret was already at the place.

**The five rows of revision 2:**

| Row | Without its mechanism |
| --- | --- |
| `1e` or `-` typed, a press, then 5 | Both fail on the hook of `8bb7cec2c` in the three engines: the value is `5` |
| An `email` or a `number` with the caret in the middle, skipped in Firefox | Both fail with the handler off in Chromium (`129345`) and WebKit (`9`), and without `Selection.modify()` in Chromium |
| No `input` and no `change` from a press beside `1e` | Passes on the hook of `8bb7cec2c` too, because a written value fires neither |

The rows with a tap run in Chromium alone, because only its touch has a command.

## Checks

- In Chromium, the behavior rows of the text fields, search, list, select, tooltip and axe: 2326 pass, 12 are skipped. The spec rows of the text fields, search and select: 879 pass.
- After `main` at `6f0d77d17` was merged, whose date picker has an `mx-text-field`: the 172 rows of that head, and the 807 behavior rows of the date picker and the list, pass in Chromium. The other counts are from before that merge, at `10490b1bb`.
- The typecheck and lint pass, and the legacy scan finds nothing, also after the repair for revision 2. Each size row was inside its limit before that repair, which adds one condition.
- In Firefox and Chromium, a value that was typed, wholly selected and then pressed beside still fires its `change` when the field loses the focus. A scratch row read it in an `email` and a `number`, on the hook of `8bb7cec2c`.
- Visual rows run only in CI.

## Not read

- A tap in Firefox and WebKit with the built hook, real Safari and a real phone.
- A press with Shift, which a native field takes as an extension of the selection. The hook selects nothing there.
