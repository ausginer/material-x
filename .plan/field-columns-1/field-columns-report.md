# The two rows of a field — implementation report

**Implemented on 2026-12-17 by the implementer,** on `material-x/field-columns-1`, for [#784](https://github.com/ausginer/material-x/issues/784) r1, from `material-x/field-rtl-1` at `69d081abc`, which is #820's head. "Before" below is that commit.

## What is implemented

- **The supporting text and the counter have a grid of their own,** `.texts`, under the field's row. It has the two `auto` columns that they shared with the value, and the row's inline padding. `text-field-core.tpl.html` has one more element for it. In `mx-select`, which has no counter, the supporting text's own element is that grid.
- **The value's two columns are `1fr` while an element has either text,** and `auto` otherwise, as before. A grid gives the room of an item that spans a flexible column to that column alone. So the texts size an element that takes its width from its content, and don't widen the column of an icon, a prefix or a suffix.
- **The rule that took an outlined input out of the label's `0%` column beside a supporting text is removed** (#748). The texts no longer share the columns that it made room in.

The element for the two texts is needed, because a grid has one set of columns for all its rows. The texts divide their row by their own lengths, and the value must not take part in that.

## Rows and witnesses

The rows are the blocks titled _supporting row (#784)_ in `text-field.browser.test.ts` and `select.browser.test.ts`, for each element, filled and outlined. [The results](checks/witnesses-2026-12-17.txt), of the two files:

| Source                         | Chromium | Firefox  | WebKit   |
| ------------------------------ | -------- | -------- | -------- |
| With the repair                | 266 pass | 266 pass | 264 pass |
| The six source files as before | 39 fail  | 39 fail  | 39 fail  |

The same 39 rows fail in each engine, and all are #784's. Twelve of its rows pass before too:

- **An outlined text field with a prefix and no leading icon,** two rows, as the finding says. No mutation fails them.
- **The texts' places in their row, and their one line in an element sized by its content,** ten rows. They keep what was right before, and each fails with a mutation.

Five mutations of the repair each fail rows in Chromium.

## The probe

[`two-rows.browser.test.ts.txt`](probes/two-rows.browser.test.ts.txt) draws the three elements with each combination of two labels, five supporting texts, three counters, three values and six sets of icons and affixes. [Its readings](checks/two-rows-2026-12-17.txt) are from the three engines, which agree on these numbers:

| Reading | Before | After |
| --- | --- | --- |
| Property 1: a text differs with a value, of 4560 elements with a width of their own | 624 | 0 |
| Property 2: the first row differs with a text, of 4224 | 1552 | 0 |
| Property 3: the label at rest ends past the value's cell, of 380 sized by their content | 21 | 0 |
| Property 4: an element with neither text differs from before, of 672 | — | 0 |

## For the architect: property 4 and an element sized by its content

**An element that takes its width from its content, with a text and a value, is narrower than before,** filled and outlined, without an icon or an affix too. Property 4 says that it draws as before when its texts and its value have their room. With _Supporting text_ and the value _Ann_, it was 135px wide and is 120px, which is its width without the value. Nothing is lost: in 2112 such elements in each engine, none is wider, higher or lower than before.

The old width came from the shared columns. Half of the value's width was added to the supporting text's column and half to the counter's, also when the value was shorter than the texts. To keep that width, the value would have to take part in the texts' columns again. Now the element is as wide as the wider of its two rows, and an outlined one also has room for its label at rest. This also answers the second point of the finding's _Not read_: the outlined elements are narrower.

## Other changes that a user sees

- **In an element with a width of its own and a word that doesn't fit,** the word runs past the element, as before. The value, the icons and the arrow now stay inside it. A multiline value then wraps at the element's width, so the element can be higher.
- **Beside an icon, the two texts divide their row differently** when both wrap: in a field 200px wide with every icon and affix, two long texts take one line more. Of 2112 elements 200px wide with a text, 376 are lower than before and 88 are higher, the multiline ones above among them.
- **An element sized by its content in a container that is too narrow** no longer grows past the container for a long word of its texts. It is as narrow as the container, and the word runs past it. In Firefox, an outlined one still has at least its label's width, as before.

## Verification

- **In Chromium:** the suites of the text fields, with #820's rows for right-to-left text, the select, forced colors, the private properties, axe, slotted content, the traits' baseline and parents and children: 1521 rows pass. Four rows of `text-field.browser.test.ts` were added after that run, and the two changed files ran again. The visual rows run only in CI.
- **The site's** `snapshot-fixture.node.test.ts` and `snapshot.node.test.ts`: 108 rows pass.
- **The two changed test files** ran in Firefox and WebKit too, because the coordinator's task asks for the witnesses in each engine.

## Limits

Safari isn't read. The committed images have fields 200px wide whose texts fit on one line, without an icon, so no image is expected to change. CI's visual rows decide it.
