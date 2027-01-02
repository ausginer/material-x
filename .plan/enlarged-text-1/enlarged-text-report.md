# The site's pages fit a small phone with enlarged text

The implementer's report for [#1339](https://github.com/ausginer/material-x/issues/1339) r1, on `repo/enlarged-text-1` from `7fbba234d`, 2026-12-31. The [plan](enlarged-text-plan.md) has the approach, and [`repo:RD-292`](../decisions/RD-292.md) the properties.

**The second part is [below](#the-second-part), and so is [the third](#the-third-part).** Each changes some of what the parts before it say.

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

**Not read:** a real phone, and the files of rows that this part doesn't touch, which `verify` runs.

## The second part

On 2027-01-01, for #1339 r2 and then the draft of r3, which adds property 6 of `RD-292` and witness 10. `main` is merged up to `5c538454f`, with #1286, #1343, #1355 and #1342. The whole unit is done with it.

- **The titles are 32px under 600px,** by one rule for the shared title. The rules for Components and API reference, the one that gave a component's title 4px of room, and the spec pages' own rule under 600px are gone. From 600px to 1199px, the spec pages keep their 45px.
- **_Rendered_ and _Markdown_** scroll in their own area, as the color variants do. The area takes the free space of its row, where a margin did before. An automatic margin and the padding together would make the toolbar wrap in windows up to 8px wider than today.
- **The toolbar's labels wrap,** by the rule that Home's buttons have.
- **A value of the spec page's facts** that doesn't fit beside its name is on the next line, and breaks only where it is wider than the whole line. The trial breaks it beside its name.
- **The previous and next cards** are by property 6.
- **The swatches:** #1342 keeps the class `seeds`, so the rule that wraps them needs no new name. Step 6 of the plan's work list has nothing to do.

### The rows

- **ET10 is witness 10.** ET1 to ET8 now open the spec page too, and no rule hides the cards. ET3 also opens the list of spec pages and the _Markdown_ view, and ET6 reads the switch. ET8 reads the titles' size.
- **ET4 reads the icons at 200% too,** against the width of the drawn icon and not the font size alone, because #1355 keeps them whole.
- **The rows TB2 of the spec page's toolbar changed:** they read the switch's box without its padding, as the changed row of #1278 does.

### Readings

All in Chromium.

- **The width of all 120 built pages,** the 404 page among them: none is wider than its window, at 240px and at 320px with the text at 200%.
- **[The mutations](checks/part-2-mutations.txt):** each fails a row.
- **[The text at its own size](checks/part-2-own-size.txt), witness 9,** against a build of `main` at `5c538454f` with the titles' new size: ten pages at the eight widths, and every page at 320px. A line of text, or a drawn box by more than 0.2px, differs on the four pages of property 6 alone. In addition, the names in the spec page's facts have wider boxes, which paint nothing.
- **[The cards](checks/part-2-cards.txt)** of all 113 pages that have them, at each 1px from 320 to 364px and at eight wider windows: only the four pages differ, up to 350px and 356px. Side by side, two cards are at most 1.6px unequal.
- **The toolbar** of the Buttons spec page at each 1px from 320 to 1700px: each control is where it is on `main`.
- **The site's rows:** the whole suite ran before the cards' basis was 7px, and eight files of it again after the merge of #1342: 660 of 662 rows pass. Every row that failed in either run passes now, but for one that timed out. Most of them failed on a machine with a load of about 50, where a limit of time was too short. The toolbar's rows TB2 are the exception, and they are [changed](#the-rows). The one left is the snapshot's _should serialize the site to the same bytes a second time_, which reached its limit of 240 seconds in both runs. `verify` runs it.

### Files shared with other open units

- **#1358:** `spec.styles.css`, `components.styles.css` and `spec-page.node.test.ts`. It also makes the list of pages open in a side sheet, so the rows of ET3 for the two lists must open the sheet after it.
- **#1324 with #1367:** none.

**Not read:** a real phone, and the second part in Firefox and WebKit.

## The third part

On 2027-01-02, for #1339 r4, after the [feature proof](../reviews/enlarged-text-1/feature-proof-claude.md) at `56a1ad94c`. `main` is merged up to `3d36aef06`, and the code is `8d637b7e9`.

- **The fade's rule is in a `<style>` in the `<head>` of `Page.astro`,** and no longer in `chrome.styles.css`. The shared sheet is still a file, of 4,256 bytes.
- **The names of the size chart** have no margin and no padding.
- **A row of the table of packages** wraps under 840px, so a badge that doesn't fit beside the name is under it.
- **The comment on the buttons' height** names `chrome.styles.css`, and `CoverageGlyphs.astro` is formatted.

### The rows

- **ET5 reads each line of text** in Home's bands and in the facts card, with the limits of property 2, and the space between two names of the size chart, also at 340px with the text at 200%.
- **It found a word that the reading of boxes had missed:** _m3.material.io_ in the facts card ends 3.4px into the padding at 320px and 200%. The architect [ruled](enlarged-text-plan.md#rulings-on-the-feature-proof) that it stays, with a limit of 4px.
- **ET11 is witness 11.** Witness 12 is PC3, in `page-change.node.test.ts`, beside the rows PC2.

### Readings

- **[The mutations](checks/part-3-mutations.txt)** of witnesses 5, 11 and 12, in Chromium: each of eight fails a row.
- **[Home at its own size](checks/part-3-own-size.txt), witness 9,** in the three engines: no line of text differs. The size chart moves by up to 3.23px at 1200px and 1.67px at 1224px, and by nothing over 0.2px at 1250px.
- **[The fade](checks/part-3-cross-fade.txt):** the rows PC2 pass 20 times in a row in Chromium, and once in WebKit.
- **The site's whole suite,** in Chromium, on a machine with a load of about 45: 1525 of 1530 rows pass. Five failed on a limit of time:
  - **PL-7,** _should serialize the site to the same bytes with the network available_, reached its 240 seconds. It passed in a run of the snapshot's file with PL-7 alone.
  - **Four rows of FN3,** the text within 1 s with scripts disabled. They passed in three more runs on this branch and in three on a build of `main`'s site, in turn, with a load of 33 to 38.

**Not read:** a real phone, and the new rows in Firefox and WebKit.
