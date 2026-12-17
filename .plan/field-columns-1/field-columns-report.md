# The two rows of a field — implementation report

**Implemented on 2026-12-17 by the implementer,** on `material-x/field-columns-1`, for [#784](https://github.com/ausginer/material-x/issues/784) r3, from `material-x/field-rtl-1` at `69d081abc`, which is #820's head. "Before" below is that commit. Properties 1 to 5 are at `c26921334`, and property 6 came after the [ruling](parts-ruling.md) on the feature proof, on the branch with `main` merged at `c71a1d9f7`.

## What is implemented

- **The supporting text and the counter have a grid of their own,** `.texts`, under the field's row. It has the two `auto` columns that they shared with the value, between two columns as wide as the row's inline padding. `text-field-core.tpl.html` has one more element for it. In `mx-select`, which has no counter, the supporting text's own element is that grid, with the padding on itself.
- **The parts `support` and `counter` each span the padding's column at their edge,** and have the padding themselves.
- **The value's two columns are `1fr` while an element has either text,** and `auto` otherwise, as before. A grid gives the room of an item that spans a flexible column to that column alone. So the texts size an element that takes its width from its content, and don't widen the column of an icon, a prefix or a suffix.
- **The rule that took an outlined input out of the label's `0%` column beside a supporting text is removed** (#748). The texts no longer share the columns that it made room in.

The element for the two texts is needed, because a grid has one set of columns for all its rows. The texts divide their row by their own lengths, and the value must not take part in that.

## Rows and witnesses

**This section is about properties 1 to 5.** [Property 6](#property-6-the-parts-reach-the-elements-edges) has its own. The rows are the blocks titled _supporting row (#784)_ in `text-field.browser.test.ts` and `select.browser.test.ts`, for each element, filled and outlined. [The results](checks/witnesses-2026-12-17.txt), of the two files:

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

## Property 6: the parts reach the element's edges

The box of `support` starts at the field's inline start, and the box of `counter` ends at its inline end. A page's padding on either part is the whole distance from the edge.

**The design isn't the ruling's probe.** The probe has two columns and the padding on the parts. There, a page that hides the counter lets a long supporting text run to the field's edge, because the padding goes away with the part. With a column for each padding, the other text stays in its place whichever part is hidden. One more row than the finding asks for reads that.

[The results](checks/property-6-witnesses-2026-12-17.txt) are of the same two test files. Skipped rows aren't counted:

| Source | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| With the repair | 312 pass | 312 pass | 310 pass |
| The two style sheets as at `6934dfeb5` | 24 fail | 24 fail | 24 fail |
| The select's padding on its slot, inside the part | 4 fail | 4 fail | 4 fail |
| The select's padding outside its part, as a margin | 6 fail | 6 fail | 6 fail |
| The ruling's probe as the source | 4 fail | 4 fail | 4 fail |

The same rows fail in each engine. Property 6 has 34 rows:

- **The text fields' 24 that the finding names** are the ones that fail without the repair.
- **The text fields' four about a hidden counter** pass without it, and fail with the ruling's probe as the source.
- **The select's six** pass without it, as the finding says. All six fail when the padding is outside the part, and the four that set a padding fail when it is on the slot.

[`repair-parts.browser.test.ts.txt`](probes/repair-parts.browser.test.ts.txt) is the architect's probe of the parts, with the repair in the source and the styles of `38c27be7c` to compare with. [Its readings](checks/repair-parts-2026-12-17.txt) find no difference in the size, the first row or the texts of 7200 fields, in each engine. Its readings with a page's rules are the _As ruled_ column of the [ruling](parts-ruling.md#the-readings).

## Other changes that a user sees

The architect ruled that each of these stands. The [ruling](parts-ruling.md) has the reasons and this table's readings:

| Change | Condition | Numbers |
| --- | --- | --- |
| A supporting text or a counter that appears moves nothing in the first row | The element has a width of its own. In one sized by its content, a text wider than the first row makes the element wider, and its suffix, trailing icon or arrow moves with its end | With one word of 28 letters, a trailing icon goes from 33px to 180px. It went to 217px before |
| A supporting text alone has more room, so it can take a line less | A text field with a suffix or a trailing icon, and each select | In a text field or a select 300px wide, a long supporting text ends at 273px and did at 247px |
| A counter alone has more room, so it can take a line less | A text field with a leading icon or a prefix | In a text field 300px wide, a long counter starts at 32px. It started at 68px beside a leading icon and at 66px beside a prefix |
| An element with a text can be higher, and not only narrower | It is sized by its content, and its container has less room than it needs | Beside a paragraph, a filled `mx-multiline-text-field` with _At least 8 characters_ and _Ann_ goes from 93px wide and 92px high to 33px and 140px. Without the text it is 32px and 104px, before and after |
| A page's `padding-inline-end` on `counter` replaces the row's padding, and isn't added to it | A page that styles the part in a text field | With 40px, the counter ends 40px from the edge and did 56px from it |
| The box of the select's `support` is the whole row | A page that gives the part a background or a `text-align` | In a select 300px wide, the box ends at 300px and did at 176px. An aligned text doesn't reach the row's padding, which starts at 284px: with `text-align: end`, _Supporting text_ ends at 194px and did at 176px, and with `center` its middle is at 105px and was at 96px. A text field without a counter has 194px and 105px too, before and after |

And these:

- **In an element with a width of its own and a word that doesn't fit,** the word runs past the element, as before. The value, the icons and the arrow now stay inside it. A multiline value then wraps at the element's width, so the element can be higher.
- **Beside an icon, the two texts divide their row differently** when both wrap: in a field 200px wide with every icon and affix, two long texts take one line more. Of 2112 elements 200px wide with a text, 376 are lower than before and 88 are higher, the multiline ones above among them.
- **Where the container has less room than the content needs,** the texts no longer keep an element sized by its content from becoming narrower, and they run past it. That happens with ordinary words, and not only with a long one. Beside a paragraph in a flex row 600px wide, a filled `mx-text-field` with _At least 8 characters_ is 33px wide and was 93px. With neither text it is 32px wide there, before and after, so such a page already has to give the field a width or keep it from shrinking. In Firefox, an outlined one is 77px wide there, with the text and without it. In Firefox, an `mx-select` with a value is narrower there with a text than with neither, because Firefox keeps one with neither text as wide as its value. A filled one then has the width that it has in WebKit.

## Verification

- **With property 6, in Chromium:** 2005 rows pass, and none fails, in the 25 behavior, contract and Node test files that name a text field, the select or the field's styles. Material X typechecks, and 77 rows pass in the site's two snapshot files below. The earlier run recorded 108 there, and the reason for the difference wasn't read. After a second merge of `main`, at `634b369b1`, which has #805's change of the select's menu, the two changed test files pass in each engine, 327 rows, and the select's, the menu's, the text fields', the forced colors' and the private properties' files pass in Chromium, 1506 rows.
- **Before property 6, in Chromium:** the suites of the text fields, with #820's rows for right-to-left text, the select, forced colors, the private properties, axe, slotted content, the traits' baseline and parents and children: 1521 rows pass. Four rows of `text-field.browser.test.ts` and the twelve of property 5 were added after that run, and the two changed files ran again each time. The visual rows run only in CI.
- **The site's** `snapshot-fixture.node.test.ts` and `snapshot.node.test.ts`: 108 rows pass.
- **The two changed test files** ran in Firefox and WebKit too, because the coordinator's task asks for the witnesses in each engine.

## Limits

Safari isn't read. The committed images have fields 200px wide whose texts fit on one line, without an icon, so no image is expected to change. CI's visual rows pass with them at `6b1084fb8`. Property 6 changed the styles after that, and the probe finds every text in its place.
