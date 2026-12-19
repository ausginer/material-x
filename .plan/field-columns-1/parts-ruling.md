# The parts of the supporting text and the counter: the ruling on proof-1 and proof-2

Written 2026-12-17 by the architect, on `material-x/field-columns-1` at `38c27be7c`, on the two findings of [#825's feature proof](../reviews/field-columns-1/feature-proof-claude.md). #784 holds the contract, which this ruling takes to revision 3. This file holds the ruling, its reasons and the readings, and the [ruling on the recheck](#the-ruling-on-the-recheck), which corrected two rows of the table below.

## The ruling on proof-1

1. **It is a defect of the unit, and #784 takes its property,** as property 6. The parts `support` and `counter` of the text fields reach the element's edges again, and the row's padding at an edge is the padding of the part there.
2. **The grid of the two texts stands,** and so does its element in the shadow tree. Only the place of the row's padding and the columns of the two parts change. No text moves by it.
3. **The counter's padding becomes its part's own, which is new.** Before the unit, that padding was on the slot inside the part, so a page's `padding-inline-end` on `counter` was added to it. Now it replaces it, as `padding-inline-start` on `support` always did.
4. **The select's part stands as the branch has it.** Its box is the whole row, where it ended at a column that the value sized.

## Why

- **The repair doesn't need the change.** #784 separates the two rows. Where the second row's padding is has no part in that, and the parts are documented.
- **A page lost something that it can't get back.** A page that aligns the supporting text with the field's edge sets the part's padding to 0. At `38c27be7c` the padding is on an element that is no part, and no public custom property sets it. The same rule works on `mx-select`, so the components disagree.
- **It costs nothing.** With the row's padding on the two parts, and each part in a column of its own, no size, first row or text of 7200 fields differs in any engine.
- **The counter's padding follows the support's,** because the two parts are one row's two ends. Keeping the old sum would need a rule that takes the padding back from the part's box, only so that a page can't remove it.

## The ruling on proof-2

**Each of the changes that it names stands.** None breaks a property, and each follows from the two rows being apart. Only the two texts are incomplete.

- **A text alone has more room,** because the first row's columns no longer limit it: a supporting text beside a suffix, a trailing icon or a select's arrow, and a counter beside a leading icon or a prefix.
- **An element beside a paragraph can become higher.** It is the height of the width that #784's second amendment accepted, and the reason is the same: with neither text, the element is as narrow and 104px high, before and after. Such a page has to give the field a width.
- **In an element sized by its content, a text that makes it wider moves what stands at its end.** Property 5 requires the width.

## What the implementer does

- **Property 6 of #784 r3,** with its rows. One way that reaches it is the sheet in the [probe](probes/parts.browser.test.ts.txt), three rules for the text fields. Another design that has the property is as good. The select shares the styles, and its part keeps what it has.
- **The report and the pull request's description** name each change below, with its condition. The numbers are owed in the report only.

  | Change | Condition | Numbers |
  | --- | --- | --- |
  | A supporting text or a counter that appears moves nothing in the first row | The element has a width of its own. In one sized by its content, a text wider than the first row makes the element wider, and its suffix, trailing icon or arrow moves with its end | With one word of 28 letters, a trailing icon goes from 33px to 180px. It went to 217px before |
  | A supporting text alone has more room, so it can take a line less | A text field with a suffix or a trailing icon, and each select | In a text field or a select 300px wide, a long supporting text ends at 273px and did at 247px |
  | A counter alone has more room, so it can take a line less | A text field with a leading icon or a prefix | In a text field 300px wide, a long counter starts at 32px. It started at 68px beside a leading icon and at 66px beside a prefix |
  | An element with a text can be higher, and not only narrower | It is sized by its content, and its container has less room than it needs | Beside a paragraph, a filled `mx-multiline-text-field` with _At least 8 characters_ and _Ann_ goes from 93px wide and 92px high to 33px and 140px. Without the text it is 32px and 104px, before and after |
  | A page's `padding-inline-end` on `counter` replaces the row's padding, and isn't added to it | A page that styles the part in a text field | With 40px, the counter ends 40px from the edge and did 56px from it |
  | The box of the select's `support` is the whole row | A page that gives the part a background or a `text-align` | In a select 300px wide, the box ends at 300px and did at 176px. An aligned text doesn't reach the row's padding, which starts at 284px: with `text-align: end`, _Supporting text_ ends at 194px and did at 176px, and with `center` its middle is at 105px and was at 96px. A text field without a counter has 194px and 105px too, before and after |

- **The description** also loses _Stacked on #820, whose branch is the base_, because the base is `main`, and its first paragraph gets the condition of the table's first row.

No JSDoc changes: each `@csspart` line is still true. A recheck then reads property 6, the rows and the two texts.

## The readings

The [transcript](checks/parts-2026-12-17.txt) has them, in Chromium, Firefox and WebKit, whose places agree within 0.5px, but for a field with a trailing icon, which is up to 1px narrower in Firefox.

- **The sweep:** 7200 fields, the two text fields, filled and outlined, in both directions of text, with five widths, four sets of icons and affixes, five supporting texts, three counters and three values. With the probe's sheet, none differs in its size, its first row or its texts.
- **The rules of a page,** in a field 300px wide with _Supporting text_ and _0/100_:

  | Rule | Reading | Before the unit | `38c27be7c` | As ruled |
  | --- | --- | --- | --- | --- |
  | `support`: `padding-inline-start: 0` | Start of the text | 0 | 16px | 0 |
  | `support`: `padding-inline-start: 40px` | Start of the text | 40px | 56px | 40px |
  | `support`: `display: none` | Start of the counter | 250px | 141px | 250px |
  | `counter`: `padding-inline-end: 0` | End of the counter | 284px | 284px | 300px |
  | `counter`: `padding-inline-end: 40px` | End of the counter | 244px | 244px | 260px |

  The first three of _Before the unit_ are the [review's](../reviews/field-columns-1/checks/readings.txt). The last two follow from the old sheet, which had the counter's padding inside its slot.

- **proof-2's cases** are read by the [second probe](probes/account.browser.test.ts.txt), with the source of `69d081abc` and at `38c27be7c`.

## The ruling on the recheck

Written on the same day, at `2f484767e`, on the three findings of the [recheck](../reviews/field-columns-1/feature-proof-recheck-claude.md), which accepts the source at `46ed0e4fc`. **No source and no row of #825 changes.** #784 is at revision 4, whose properties are those of revision 3.

- **recheck-1 is right, and the error was this ruling's.** The table had one condition for both texts, and it is the supporting text's. The counter's is a leading icon or a prefix. The two rows above are corrected. The change itself stands, for the same reason.
- **recheck-2: the place stands in #825, and the account names it.** The alignment isn't this unit's fault. A text field without a counter has always aligned its supporting text in half of the free room, and the select now has the same two places. The text should align to the whole row in all three elements, and [#846](https://github.com/ausginer/material-x/issues/846) requires it. #784 doesn't need it.
- **recheck-3: the row is owed by #846,** as its property 2, and not by #825. The source is right, and #784 names no such row.

**In Firefox, 64 of 2816 elements in 100px, and 72 beside a paragraph, are narrower with a text than with neither, and that stands.** All are `mx-select` with a value. With neither text, Firefox keeps such a select as wide as its value, so it runs past a container that is narrower, and WebKit doesn't: with _Ann Smith_ in 100px it is 146px wide in Firefox, and 100px in WebKit. With a text, a filled one now has WebKit's width, and cuts its value with an ellipsis as it does there. An outlined one keeps the room of its label. Property 5 requires nothing where the container has less room than the content needs. So Amendment 2's reason, that the element is as narrow with neither text, isn't true of these.

**What the implementer changes,** in one commit of the report alone, and in the description:

1. **The report's table,** in _Other changes that a user sees_: the three rows about a text alone and about the select's box are the ones [above](#what-the-implementer-does), word for word. They replace two.
2. **The report's sentence on Firefox,** after _with the text and without it_: _In Firefox, an `mx-select` with a value is narrower there with a text than with neither, because Firefox keeps one with neither text as wide as its value. A filled one then has the width that it has in WebKit._
3. **The description:** two of its points become these three:

   ```text
   - **A supporting text alone has more room beside a suffix or a trailing icon, and in each select. A counter alone has more room beside a leading icon or a prefix.** So each can take a line less.
   - **The box of the select's `support` part is the whole row.** A page that gives the part a background sees the difference.
   - **A `text-align` on that part doesn't reach the row's end.** In a select 300px wide, _Supporting text_ with `text-align: end` ends at 194px, and did at 176px. A text field without a counter has the same place, before and after. #846 has the repair.
   ```

These texts are the ruling's, so comparing them word for word is enough, and no recheck is owed.

The [readings](checks/aligned-text-2026-12-17.txt) of the aligned texts and of the selects in Firefox are from the [probe](probes/aligned-text.browser.test.ts.txt) and from the [width probe](probes/content-width.browser.test.ts.txt), run again.

## Not read

- Safari.
- The package's own rows with the design in the source. The probe adopts its sheet from outside.
