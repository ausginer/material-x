# The site's pages fit a small phone with enlarged text: the first part

The implementer's report for [#1339](https://github.com/ausginer/material-x/issues/1339) r1, on `repo/enlarged-text-1` from `7fbba234d`, 2026-12-31. The [plan](enlarged-text-plan.md) has the approach, and [`repo:RD-292`](../decisions/RD-292.md) the properties.

## What is done

Home, Components, the component pages apart from their previous and next cards, Get started, Roadmap and the picker's controls fit a window of 240px, and one of 320px with every text at 200%. The repairs are the plan's: styles, and two places to break in `CoverageGlyphs.astro`.

The rows are in `packages/site/tests/rows/enlarged-text.node.test.ts`. ET1 to ET8 are the issue's witnesses 1 to 8. They open six pages, without the spec page. At 200% they hide the previous and next cards, which are still up to 36px too wide there.

## What differs from the trial

- **Home's size chart is repaired.** With enlarged text or at 240px, it has fewer columns where a name doesn't fit, so its names don't overlap. A rule of the chart's own was enough.
- **A trailing arrow in a button's label doesn't shrink.** At 240px the trial's rules let the label squeeze it, and it was cut.
- **Home's hero needs no rule for its column.** The columns of the closing band, of the spec band and of the facts card do: without the rule, their content goes into the padding, by up to 35px. Two rows of ET5, which the issue doesn't name, read it.
- **The facts card keeps its column's width at 320px,** and only its row of links is 1px wider, where the trial widened the whole column.
- **`mx-icon` is as it was.** The trial's rule for it isn't here, because the icon is #1344's.

## One existing row changed

The row of #1278 on the recolor bar's lines read the box of the variants' group, which now has a padding of 8px that its margin gives back. It reads the box without the padding.

## Readings

- **The rows:** in Chromium, Firefox and WebKit, 114 pass, and 14 are skipped, which are the rows at 200% in Firefox and WebKit.
- **[The mutations](checks/part-1-mutations.txt):** each of 19 fails a row.
- **[The text at its own size](checks/part-1-own-size.txt), witness 9,** in Chromium, against a build of `7fbba234d`: six pages of this part, a spec page, API reference and the 404 page at the eight widths, and all 118 pages at 320px. No line of text differs. The boxes that differ paint nothing, but for the line above a facts card's links at 320px, which is 0.14px longer, and three bars of Home's chart at 1440px, which move by up to 0.02px.
- **The width of all 118 pages,** without the previous and next cards: only the 79 spec pages below `/material-x/spec/` are too wide, by 49px at 240px and by 105px at 200%.
- **Eight files of rows with the site's own build, in Chromium:** 731 of 736 pass. The five that failed are the changed row at five widths, and they pass now. The whole of `home.node.test.ts` then ran in the three engines without the builds that must fail. Its nine failures there are the three rows that read those builds.
- **The order of the readings:** after the run of the eight files, of the mutations and of the width of all 118 pages, the rule for the buttons' labels lost two rows of links that never need it. The rows of this part, those of Home and witness 9 were read after that.

## No row reads

- the least width of a tile on Components, which would otherwise go 8px into the page's padding at 240px;
- the rules that only keep the look at the text's own size, apart from the title of Navigation bar. They are the count's margin, the links' margin, and the icon size, the padding and the alignment of Home's buttons. Witness 9 reads them.

## What is left for the second part

1. `main` with #1286 and #1322, then the spec pages: the switch _Rendered_ and _Markdown_, the facts and the toolbar's buttons, and the parts that #1322 adds.
2. The previous and next cards. Then the rule that hides them goes out of the rows.
3. The spec page in `PAGES` of the rows, and in ET3 the _Markdown_ view and the list of pages. In ET6, the switch.
4. Witness 9 again, against a build of `main` with those two.
5. After #1342, or in it: `.seeds` becomes `site-seeds` in the rule that wraps the swatches.
6. The status sentence of `repo:RD-292`.

**Not read:** a real phone, and the files of rows that this part doesn't touch, which `verify` runs.
