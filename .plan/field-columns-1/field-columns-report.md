# The two rows of a field — implementation report

**Implemented on 2026-12-17 by the implementer,** on `material-x/field-columns-1`, for [#784](https://github.com/ausginer/material-x/issues/784) r2, from `material-x/field-rtl-1` at `69d081abc`, which is #820's head. "Before" below is that commit.

## What is implemented

- **The supporting text and the counter have a grid of their own,** `.texts`, under the field's row. It has the two `auto` columns that they shared with the value, and the row's inline padding. `text-field-core.tpl.html` has one more element for it. In `mx-select`, which has no counter, the supporting text's own element is that grid.
- **The value's two columns are `1fr` while an element has either text,** and `auto` otherwise, as before. A grid gives the room of an item that spans a flexible column to that column alone. So the texts size an element that takes its width from its content, and don't widen the column of an icon, a prefix or a suffix.
- **The rule that took an outlined input out of the label's `0%` column beside a supporting text is removed** (#748). The texts no longer share the columns that it made room in.

The element for the two texts is needed, because a grid has one set of columns for all its rows. The texts divide their row by their own lengths, and the value must not take part in that.

## Rows and witnesses

The rows are the blocks titled _supporting row (#784)_ in `text-field.browser.test.ts` and `select.browser.test.ts`, for each element, filled and outlined. [The results](checks/witnesses-2026-12-17.txt), of the two files:

| Source                         | Chromium | Firefox  | WebKit   |
| ------------------------------ | -------- | -------- | -------- |
| With the repair                | 278 pass | 278 pass | 276 pass |
| The six source files as before | 48 fail  | 48 fail  | 48 fail  |

The same 48 rows fail in each engine, and all are #784's. Fifteen of its rows pass before too:

- **An outlined text field with a prefix and no leading icon,** two rows, as the finding says. No mutation fails them.
- **The texts' places in their row, and their one line in an element sized by its content,** ten rows. They keep what was right before, and each fails with a mutation.
- **A filled element as wide with a supporting text as without one,** when its value is longer than the text, three rows. Property 5 says that they don't fail before. Each fails with a mutation.

Property 5 has twelve rows, two for each element, filled and outlined. Nine of them fail before: the comparison with no value for all six, and the comparison with no text for the three outlined ones.

Six mutations of the repair each fail rows in Chromium. Five ran before property 5 had its rows.

## The probe

[`two-rows.browser.test.ts.txt`](probes/two-rows.browser.test.ts.txt) draws the three elements with each combination of two labels, five supporting texts, three counters, three values and six sets of icons and affixes. [Its readings](checks/two-rows-2026-12-17.txt) are from the three engines, which agree on these numbers:

| Reading | Before | After |
| --- | --- | --- |
| Property 1: a text differs with a value, of 4560 elements with a width of their own | 624 | 0 |
| Property 2: the first row differs with a text, of 4224 | 1552 | 0 |
| Property 3: the label at rest ends past the value's cell, of 380 sized by their content | 21 | 0 |
| Property 4: an element with neither text differs from before, of 672 | — | 0 |
| Property 4: an element 300px wide differs from before, with texts on one line and no icon or affix, of 168 | — | 0 |

[`content-width.browser.test.ts.txt`](probes/content-width.browser.test.ts.txt) is the architect's probe of the widths. [Its readings](checks/content-width-2026-12-17.txt) give property 5, for 2112 elements sized by their content in a container 1000px wide, with a text and a value. The three engines agree:

| Reading | Before | After |
| --- | --- | --- |
| The element isn't as wide as the wider of its two rows | 1318 | 0 |
| A value that needs less room than the texts widens the element | 943 | 0 |

## Property 5: the width of an element sized by its content

**An element that takes its width from its content is as wide as the wider of its two rows,** so one with a supporting text can be narrower than before, filled and outlined. r1's property 4 said that such an element draws as before. The architect ruled that the departure stands, and r2 states the width as property 5. With _Supporting text_:

| Element         | Value | Before | After |
| --------------- | ----- | ------ | ----- |
| `mx-text-field` | _Ann_ | 135px  | 120px |
| `mx-select`     | _Ann_ | 171px  | 120px |
| `mx-select`     | none  | 156px  | 120px |

The old width came from the shared columns. Half of the value's width was added to the supporting text's column and half to the counter's, also when the value was shorter than the texts. In a select, the arrow's room was added to the supporting text's too, so a select is narrower without a value as well. Of 2112 elements with a text in the same container, none is wider, higher or lower than before.

## Other changes that a user sees

- **In an element with a width of its own and a word that doesn't fit,** the word runs past the element, as before. The value, the icons and the arrow now stay inside it. A multiline value then wraps at the element's width, so the element can be higher.
- **Beside an icon, the two texts divide their row differently** when both wrap: in a field 200px wide with every icon and affix, two long texts take one line more. Of 2112 elements 200px wide with a text, 376 are lower than before and 88 are higher, the multiline ones above among them.
- **Where the container has less room than the content needs,** the texts no longer keep an element sized by its content from becoming narrower, and they run past it. That happens with ordinary words, and not only with a long one. Beside a paragraph in a flex row 600px wide, a filled `mx-text-field` with _At least 8 characters_ is 33px wide and was 93px. With neither text it is 32px wide there, before and after, so such a page already has to give the field a width or keep it from shrinking. In Firefox, an outlined one is 77px wide there, with the text and without it.

## Verification

- **In Chromium:** the suites of the text fields, with #820's rows for right-to-left text, the select, forced colors, the private properties, axe, slotted content, the traits' baseline and parents and children: 1521 rows pass. Four rows of `text-field.browser.test.ts` and the twelve of property 5 were added after that run, and the two changed files ran again each time. The visual rows run only in CI.
- **The site's** `snapshot-fixture.node.test.ts` and `snapshot.node.test.ts`: 108 rows pass.
- **The two changed test files** ran in Firefox and WebKit too, because the coordinator's task asks for the witnesses in each engine.

## Limits

Safari isn't read. The committed images have fields 200px wide whose texts fit on one line, without an icon, so no image is expected to change. CI's visual rows pass with them at `6b1084fb8`, and the source hasn't changed since.
