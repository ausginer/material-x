# The numbers of `mx-scroll-field` with every text enlarged: the implementation

Finding #1348 r2 and `repo:RD-293`, on `main` at `981d45702`.

## What changed

- **The host has `text-size-adjust: none`,** with the `-webkit-` form, as `mx-icon` does. The property inherits, so it reaches the numbers, the typed field and the hidden number that gives the field its width.
- **The first text of property 5** is in `scroll-field.mdx`. The second is still owed: [`accessibility.md`](accessibility.md) here has it, for a documentation pull request.
- **A sentence of `RD-293` was wrong and is corrected:** _No length of a style sheet follows an enlarged text._

## Readings

In Chromium with the emulation of a phone, at 200%, for two and for four digits. At 100% the field reads the same before and after.

|  | Before | Repaired |
| --- | --: | --: |
| The chosen number, scrolled and typed | 114px | 57px |
| The number below it | 90px | 45px |
| The digits of the chosen number, in a row of 52px | 83px | 43px |
| The field with two digits | 161 × 120px | 100 × 120px |
| The field with four digits | 306 × 120px | 186 × 120px |

The chosen number's row is in the middle of the field in each. [The picture](checks/enlarged-200.png) has the fields at 200%: the first four without the rule, and the last four with it.

## The sentence of RD-293

- **What is true in Chromium:** `lh`, `cap`, `ch`, `ex`, `ic`, `rlh`, `rcap`, `rch` and `rex` grow with the text. `em`, `rem`, `ric` and `px` don't ([readings](checks/lengths.txt), [probe](probes/lengths.ts)). On an element with `text-size-adjust: none`, its own units stay, and those of the root still grow.
- **What it changes for the rejected answer (b):** the rows can grow in the style sheet alone, to 88px at 200%. The script is still needed for the position. A field at 30 that is drawn when the text is enlarged goes to 18 at 200%, and to 25 at 130%, where the row also isn't a whole number of pixels ([trial](checks/follow.txt), [probe](probes/follow.browser.test.ts)).
- **The decision's ground:** (b) costs less code than the decision said. Its three reasons, the large number, the small phone and Android's own curve, don't rest on the sentence.
- **#1348 has the same sentence,** in option (b) of its question. Only the architect changes the body.

## Rows and mutations

`tests/scroll-field/scroll-field-enlarged.browser.test.ts` has four rows, for two and four digits, scrolled and typed. It is a file of its own, so it doesn't meet #1404's. It uses `enlargeText` of `tests/enlarged-text.fixtures.ts`, as the rows of the fields and the icon do, and runs in Chromium alone.

| Mutation, in Chromium | Rows that failed |
| --- | --: |
| No rule, as on `main` | 4 |
| The rule on the scroll container alone | 2 |
| The rule on the typed field alone | 4 |
| The rule on the chosen number and the typed field alone | 4 |
| The rule on all numbers, without the hidden one that gives the width | 4 |

**The suites in Chromium:** 1097 rows passed and 2 were skipped. They are the scroll field's files, the icon's, the enlarged fields, forced colors, the page reset and the files of the rules that every component follows. The visual rows run in CI alone. No image should change, because the rule does nothing to a text at its own size.

## Size

In Brotli bytes, by `just size`, without the rule and with it: `scroll-field/scroll-field` from 8244 to 8271, and `complete` from 80729 to 80856.

## `mx-time-picker` afterwards

The picker (#1403) has this field inside. Its page says under _Accessibility_: _"the periods and the support text follow the user's text size. The colon keeps its size."_ With this unit on `main`, it should say:

> **Enlarged text:** the periods and the support text follow the user's text size. The hour, the minute and the colon keep their size, and a zoom of the page enlarges them.

The same holds for the first item of _Missing requirements_ in the picker's text for `accessibility.md`, which names the colon alone. The hour and the minute belong there, with a link to `RD-293`. [`accessibility.md`](accessibility.md) here has both texts.

## Limits

- No real phone was read, and no enlarged text in Firefox and WebKit, whose desktop builds don't do it in the tests.
- Scrolling while the text is enlarged wasn't read.
