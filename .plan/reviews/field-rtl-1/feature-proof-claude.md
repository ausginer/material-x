# Feature proof: the text fields and the select in right-to-left text

- **Reviewed:** `69d081abc110031cfa1fdc0b32395d83cb3a4125`, on `material-x/field-rtl-1` (#820), from `3b6e73927`.
- **Contract:** #766 r2, which names no decision of its own.
- **Verdict: #766 r2 is met in Chromium, Firefox and WebKit.** The pass found no defect.

## What was read

| Required property | Reading |
| --- | --- |
| 1. The label's distance from the inline start edge | Met. Its rows pass in the three engines for each element, filled and outlined, with and without a leading icon, at rest, with a value and with the focus. `dir` is on the field and on an ancestor. For an outlined field the label is inside the gap. |
| 2. The corners | Met, by its rows at rest and with a value, and by the painted pixels. |
| 3. The gap opens from its middle | Met. In Chromium and Firefox the row holds the outline's own transition. In WebKit it holds an animation that it starts, as r2 says. |
| 4. Left-to-right text draws as before | Met. The committed images of the select and of forced colors pass unchanged in CI's Chromium job, and the branch changes none. The probe below paints the same bytes with and without the repair. |

- **The unmutated pass.** Chromium ran locally: 1430 passed and 1 skipped in the test files of the text fields, the select, forced colors, the private properties, reduced motion and the CSS parts. Firefox and WebKit are from `verify`'s run [50021882294](https://github.com/ausginer/material-x/actions/runs/50021882294) on the reviewed head, where the affected files pass in both jobs. WebKit skips the forced colors file, which has an engine condition. The 114 new rows pass in each engine, with none skipped.
- **Without the repair, 69 of the 114 rows fail in each engine,** as the report says.
- **Baselines:** the unit has no proposal, and no visual row draws a field in right-to-left text. Nothing was inspected.

## Mutations

All of the implementer's were repeated in the three engines, and three were added ([readings](checks/mutations.txt)). None was read from the implementer's record alone. The three engines give the same numbers.

| Mutation | Failing rows in each engine |
| --- | --- |
| M0, the three sheets as at `3b6e73927` | 69 |
| M1, the label scales from the left in both directions | 72 |
| M2, the label moves as in left-to-right text | 48 |
| M3, the start section drops its right corners | 6 |
| M4, the end section drops its left corners | 6 |
| M5, the gap's halves at logical sides | 3 |
| M6, `[dir='rtl']` on the host in place of `:dir(rtl)` | 30 |
| R1, the halves shrink toward the gap's middle | 6, in both directions of text |
| R2, the layer doesn't unset the translation's sign | 3, in `private-properties.browser.test.ts` |
| R3, the label's origin follows a right-to-left ancestor and not the field | 6, in Chromium only, because the mutation needs `:host-context()` |

## The painted mirror image

The rows read boxes and computed styles. A [probe](probes/field-mirror.browser.test.ts.txt) compares the pixels instead: it paints a field in left-to-right text, and the same field in right-to-left text mirrored, with a solid box in place of each text ([readings](checks/mirror.txt)).

- **Each field is the mirror image,** but for antialiasing. Firefox and WebKit have no pixel that differs by more than 48 of 255 outside the case below. Chromium has up to 21, at the edges of the outline and of a label held half way.
- **The cases go beyond the rows:** a label of 200px and one wider than the field, a leading icon of 40px, a disabled field, `dir` changed after the value, `dir` on the host of the shadow tree that holds the field, every slot filled, and the transitions held half way.
- **Without the repair,** 105 of the 114 compared cases differ in each engine, and the other 9 are filled fields at rest.
- **In left-to-right text,** all 126 cases paint the same bytes on both trees, in each engine. Twelve of them have real text.
- **One case is 1px off in Firefox,** with and without the repair: a filled text field, of one line or of several, with a value and every slot, where a box as wide as the prefix is painted 1px from its mirrored place. It isn't the label or the outline, so it isn't #766's. Its cause wasn't looked for.

## The pull request's description

It is true. The row counts, the failures without the repair, the unchanged files of the select and the absence of a right-to-left visual row were each checked. The implementer's [probe](../../field-rtl-1/probes/webkit-gap-transition.browser.test.ts.txt), run again in WebKit, finds no transition of the gap's halves in either direction of text, with and without the repair. That is #823.

## Findings

None.

## Not covered

- **Safari.** WebKit here is Playwright's. #766 lists Safari as not read.
- **A field whose direction comes from the CSS `direction` property** and no `dir`. The repair reads `:dir(rtl)`, as the package's other sheets do, and #766 asks for `dir`.
- **#825,** which is stacked on this branch and has its own review.
- **The rest of the suite** wasn't run locally.
