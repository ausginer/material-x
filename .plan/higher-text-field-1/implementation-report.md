# A press beside the value, and the value of a higher field: implementation report

**Written 2027-01-01 by the implementer,** on `material-x/higher-text-field-1`, for [#1357](https://github.com/ausginer/material-x/issues/1357) at revision 3, [#1370](https://github.com/ausginer/material-x/issues/1370) at revision 4 and [#1374](https://github.com/ausginer/material-x/issues/1374) at revision 0. `main` at `981d45702` is merged into the branch.

## What changed

- **#1357:** the one-line control of a text field is aligned to the start of its row, in `input.styles.css`. The `textarea` keeps its rule.
- **The value moves in a field that its own content makes higher,** which revision 3 of #1357 requires. With an `mx-icon-button` in `trail`, a field is 72px high, and its value is 8px higher than on `main`, beside its prefix. Beside a prefix with a line of 40px, the value is 8px above the prefix's middle, and on `main` the two are on one line. #1357 accepts that.
- **#1370 and #1374:** one hook, `core/utils/usePressBesideText.ts`, handles the press in both text fields and in the search view's bar. It follows the architect's second trial: the browser gives the caret's place, with `caretPositionFromPoint` at the point of the control nearest to the press.
- **`takesFocus`** moved from the interactive list item to `core/utils/takesFocus.ts`, unchanged. The hook asks it whether a press is on a control of the page.

Two things differ from the trials:

- **A press on an icon, a prefix or a suffix is beside the line at each of its heights.** In a filled field with a label, an icon's upper third is above the value's line, and the trials took a press there for one above the value.
- **An `email` or a `number` whose whole value Tab selected no longer keeps the selection.** The platform gives no `setSelectionRange` there, and the trials left the value selected, so the next key replaced it. `Selection.modify()` moves the caret to the end in Chromium and WebKit. It does nothing in Firefox, where the hook writes the same value again when the whole value is selected.

## The repair for the feature proof

The [feature proof](../reviews/higher-text-field-1/feature-proof-claude.md) read `37d4968cd`.

- **proof-1, a line without text:** repaired. Below the last character, Firefox and WebKit answer with 0 or 1, whatever the text is. The hook computes the index of the pressed line, and takes no answer that can't be on it. The caret then goes to the end.
- **proof-2, a line higher than its font:** repaired. The cause isn't the font's box: the label covers the top of such a line, the browser answers with the label, and the hook then took the end. The hook now asks at the middle of the line, and at the height of the press only when something covers the middle.
- **proof-3:** ruled in revision 3 of #1357. The declaration stays, two new rows read it, each filled and outlined, and the comment in `input.styles.css` covers such a field.
- **proof-4:** both sentences are corrected.

**A third case came up in the scan of each pixel,** and neither the proof nor #1370 names it. In a scrolled `mx-multiline-text-field`, the control's top can cut a line. A press before that line, or on the top of the leading icon, put the caret at the end of the text, in WebKit at the usual text size, in Chromium and Firefox with a CSS `zoom`, and in Chromium with enlarged text. The hook now scrolls the line into view before it asks.

## The repair for the recheck

The [recheck](../reviews/higher-text-field-1/recheck-claude.md) read `dfb7b9486`, and the [rulings](recheck-ruling.md) have the list. The hook still takes the browser's answer. What changed is where it asks and how it checks the answer.

- **proof-5, a scrollbar that takes up width:** repaired. The hook asks beside the text and not on the scrollbar, whose side follows the control's direction.
- **proof-6, a line of one character:** repaired. An answer also counts when the two ends of the line are different places, which they aren't below the text. This covers a field that is one character wide too.
- **The first pixel of an empty last line:** repaired. The hook asks at the height of the press only when the middle of the line gave no answer, and no longer after it refused one.
- **proof-8:** the three comments are corrected.

**One end of the line can be under an element of the page.** The hook then can't compare the two ends, so an answer that only this comparison would accept isn't taken, and the caret goes to the end of the text. The architect's trial does the same, and a row reads it below the text.

**The row with a `zoom` of 2 has another value.** The comparison of the two ends made its short line right without the factor of the `zoom` too. It now presses beside an empty line below a short one, and fails without the factor in the three engines.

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

**At `37d4968cd`,** all 177 rows passed in Chromium. `field-press`, which revision 2 changes, also passes in Firefox, with 129 rows and 18 skipped, and in WebKit, with 131 and 16 skipped. The other two files passed in Firefox and WebKit at `8bb7cec2c` and weren't run there again.

**Without it,** with the hook's handler and the declaration off, 344 of the 516 runs of the 172 rows at `8bb7cec2c` fail in the three engines. The rows for Tab, for a button in `trail` and for a link in `support` pass both ways. Some rows pass in one engine without the repair, where that engine's caret was already at the place.

**The five rows of revision 2:**

| Row | Without its mechanism |
| --- | --- |
| `1e` or `-` typed, a press, then 5 | Both fail on the hook of `8bb7cec2c` in the three engines: the value is `5` |
| An `email` or a `number` with the caret in the middle, skipped in Firefox | Both fail with the handler off in Chromium (`129345`) and WebKit (`9`), and without `Selection.modify()` in Chromium |
| No `input` and no `change` from a press beside `1e` | Passes on the hook of `8bb7cec2c` too, because a written value fires neither |

**The repairs for the feature proof and the recheck** add rows. `field-press` has 218 now: 214 pass in Chromium with 4 skipped, 188 in Firefox with 30 skipped, and 194 in WebKit with 24 skipped. The rows of the scrollbar run in WebKit alone. The new rows for the scrollbar, for the line of one character and for the first pixel of an empty last line fail on the hook of `dfb7b9486`, each in at least one engine:

| New row, on the hook of `dfb7b9486` | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| After a line, with a scrollbar of 15px, in both directions | Skipped | Skipped | Fails |
| Before a line, with a scrollbar of 15px, in both directions | Skipped | Skipped | Passes |
| Before the second line of `-` and 60 letters | Fails | Fails | Fails |
| The first pixel of an empty last line, at the left edge | Passes | Fails | Passes |
| The same, at the right edge | Passes | Passes | Fails |

Without one mechanism, this many rows of `field-press` fail:

| Without | Chromium | Firefox | WebKit |
| --- | --: | --: | --: |
| The scrollbar's width | 0 | 0 | 2 |
| The scrollbar's side in a right-to-left field | 0 | 0 | 2 |
| The comparison of the line's two ends | 1 | 1 | 1 |
| The check that both ends gave an answer | 0 | 1 | 0 |
| The whole check of the answer | 0 | 26 | 12 |
| Its clause on empty lines | 4 | 4 | 4 |
| The end of the text after a refused answer, with a second question instead | 0 | 2 | 1 |
| The question at the middle of the line | 13 | 10 | 10 |
| The second question, at the height of the press | 4 | 4 | 4 |
| The scroll of a cut line into view | 1 | 1 | 1 |
| The factor of the CSS `zoom` | 1 | 1 | 1 |

- **Chromium needs no check of the answer,** because it gives the end below the text.
- **Without `align-self: start`,** 10 rows failed in Chromium, 8 in Firefox and 8 in WebKit at `dfb7b9486`. Four of them are the new rows of #1357: the box 72px high and the prefix with a line of 40px, filled and outlined. This wasn't read again, because the repair for the recheck doesn't change the declaration.

**The scans after the repair for the recheck** ([readings](checks/repair-scan.txt)) put no caret on another line in the three engines, except on a pixel at the border of two lines. They are the scan below, the reviewer's lines, the reviewer's scan [with more states](probes/repair-scan.browser.test.ts.txt), and the narrow fields of #1409's branch. Chromium had its own scrollbar of 15px in all but the last. The places that differ on the pressed line are those of the limit in the rulings.

**The scan of each pixel** of the repair for the feature proof ([readings](checks/scan.txt), [probe](probes/scan.browser.test.ts.txt)) finds each reachable point right in the three engines. It presses beside the text and on both icons, in 15 states of the field with 11 values, and in Chromium at 150% and 200% too.

The rows with a tap run in Chromium alone, because only its touch has a command.

## Checks

- In Chromium, the behavior rows of the text fields, search, list, select, tooltip and axe: 2326 pass, 12 are skipped. The spec rows of the text fields, search and select: 879 pass.
- After `main` at `6f0d77d17` was merged, whose date picker has an `mx-text-field`: the 172 rows of that head, and the 807 behavior rows of the date picker and the list, pass in Chromium. The other counts are from before that merge, at `10490b1bb`.
- The typecheck and lint pass, and the legacy scan finds nothing, also after the repair for revision 2. Each size row was inside its limit before that repair, which adds one condition.
- In Firefox and Chromium, a value that was typed, wholly selected and then pressed beside still fires its `change` when the field loses the focus. A scratch row read it in an `email` and a `number`, on the hook of `8bb7cec2c`.
- **With the repair for the feature proof,** the folders `text-field`, `search`, `list`, `date-picker`, `tooltip`, `side-sheet`, `scroll-field` and `toolbar`, and the other files that have a text field or a search view, behavior and spec rows, one engine after another:

  | Engine   | Passed | Skipped | Failed |
  | -------- | -----: | ------: | -----: |
  | Chromium |   5756 |       9 |      1 |
  | Firefox  |   5257 |     506 |      1 |
  | WebKit   |   5217 |     545 |      0 |

  The two failures are a state layer's opacity in a drag of `mx-sortable-list` and the notches of `mx-scroll-field` under a zoom. Neither component uses the hook, and each file passes when it runs alone in its engine.

- The typecheck, lint, the legacy scan and the size rows pass with that repair too.
- **With the repair for the recheck,** the behavior and spec rows of the folders `text-field`, `search` and `date-picker` in Chromium: 2051 pass and 11 are skipped. `field-press`, `field-higher` and `search-view-press` pass in the three engines. The typecheck, lint, the legacy scan and the size rows pass.
- Visual rows run only in CI.

## Not read

- A press in a field with Firefox's own scrollbar where it takes up width. Firefox's scrollbar took none in the field here.
- A tap in Firefox and WebKit with the built hook, real Safari and a real phone.
- A press with Shift, which a native field takes as an extension of the selection. The hook selects nothing there.
