# The parts of the supporting text and the counter: the ruling on proof-1 and proof-2

Written 2026-12-17 by the architect, on `material-x/field-columns-1` at `38c27be7c`, on the two findings of [#825's feature proof](../reviews/field-columns-1/feature-proof-claude.md). #784 holds the contract, which this ruling takes to revision 3. This file holds the ruling, its reasons and the readings.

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

- **A text alone has more room** beside a suffix, a trailing icon or a select's arrow, because the first row's columns no longer limit it.
- **An element beside a paragraph can become higher.** It is the height of the width that #784's second amendment accepted, and the reason is the same: with neither text, the element is as narrow and 104px high, before and after. Such a page has to give the field a width.
- **In an element sized by its content, a text that makes it wider moves what stands at its end.** Property 5 requires the width.

## What the implementer does

- **Property 6 of #784 r3,** with its rows. One way that reaches it is the sheet in the [probe](probes/parts.browser.test.ts.txt), three rules for the text fields. Another design that has the property is as good. The select shares the styles, and its part keeps what it has.
- **The report and the pull request's description** name each change below, with its condition. The numbers are owed in the report only.

  | Change | Condition | Numbers |
  | --- | --- | --- |
  | A supporting text or a counter that appears moves nothing in the first row | The element has a width of its own. In one sized by its content, a text wider than the first row makes the element wider, and its suffix, trailing icon or arrow moves with its end | With one word of 28 letters, a trailing icon goes from 33px to 180px. It went to 217px before |
  | A supporting text or a counter alone has more room, so it can take a line less | A text field with a suffix or a trailing icon, and each select | In a select 300px wide, a long text ends at 273px and did at 247px |
  | An element with a text can be higher, and not only narrower | It is sized by its content, and its container has less room than it needs | Beside a paragraph, a filled `mx-multiline-text-field` with _At least 8 characters_ and _Ann_ goes from 93px wide and 92px high to 33px and 140px. Without the text it is 32px and 104px, before and after |
  | A page's `padding-inline-end` on `counter` replaces the row's padding, and isn't added to it | A page that styles the part in a text field | With 40px, the counter ends 40px from the edge and did 56px from it |
  | The box of the select's `support` is the whole row | A page that gives the part a background or a `text-align` | In a select 300px wide, the box ends at 300px and did at 176px |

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

## Not read

- Safari.
- The package's own rows with the design in the source. The probe adopts its sheet from outside.
