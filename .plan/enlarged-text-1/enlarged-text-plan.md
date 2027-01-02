# The site's pages fit a small phone with enlarged text: plan

**Written 2026-12-31 by the architect, on `repo/enlarged-text-1`,** from `main` at `e12dc14bc`, for [#1339](https://github.com/ausginer/material-x/issues/1339). The decision is [`repo:RD-292`](../decisions/RD-292.md). An implementer takes the plan. Size: medium.

**Amended 2026-12-31:** the owner answered the decision's question, so the unit also makes titles smaller on phones, and the first part is [done](enlarged-text-report.md). [The rulings on it](#rulings-on-the-first-part) and the [work list](#work-list) are new. The figures of the title rows below are with the smaller titles.

## What a visitor sees

- **No page scrolls sideways** on a phone that zooms the page to 150%, or that enlarges the text to 200%.
- **The titles are smaller on phones,** also with the text at its own size: 32px on the component pages, Components, Roadmap, API reference and the 404 page, as on the spec pages.
- **A long word of a title goes on in the next line** where the enlarged title is wider than the window, such as _Naviga/tion_ at 200%. It has no hyphen.
- **A button's label takes two lines** where one doesn't fit, and the button is then higher.
- **_Rendered_ and _Markdown_, and the color variants,** stay one row and scroll sideways on their own.
- **The previous and next cards are one under the other** where a word of a title doesn't fit beside the other card.
- **Without enlarged text, nothing else changes** from 320px, but for those cards on four spec pages under 360px, which `main` draws wrong.

## How a phone enlarges a page

There are three ways, and the pages of today fail in each. The figures are of a build of `main` at `0909d162b` with #1286, #1302 and #1314, in Chromium ([readings](checks/as-built.txt)).

| Way | What it does | Pages too wide |
| --- | --- | --- |
| The browser's zoom, as on Android | The window gets narrower: 360px at 150% is 240px | 115 of 118 at 240px, by up to 58px |
| Every text enlarged (`text-size-adjust`) | The sizes grow after the styles are computed, so no length follows them | 117 of 118 at 320px and 200% (#1339), by up to 264px |
| A larger root font size | Only sizes in `rem` grow, such as Home's title | Home, by 124px at 320px and 200% (#1339) |

**A ceiling in `vw` for a title acts on the third way alone.** It repairs Home's title there, and it does nothing for enlarged text.

## The causes, and the pages that show them

Seven pages show every cause. The amounts are how much wider the page is than its window with all the tried repairs but this one ([readings](checks/causes.txt)).

| Cause | Page that shows it | At 240px | At 320px, text at 200% |
| --- | --- | --- | --- |
| A long word of a title | Navigation bar | – | 18 |
|  | Components | – | 81 |
| The name of a token set in a heading | Buttons | – | 118 |
| The address of the spec page in the facts card | Navigation bar | 31 | 160 |
|  | Buttons | 8 | 115 |
| The label of a button that doesn't wrap | Buttons, the facts card | 33 | 115 |
|  | Home | 5 | 45 |
|  | the Buttons spec page, the toolbar | – | 20 |
| The switch _Rendered_ and _Markdown_ | the Buttons spec page | 49 | 95 |
| The color variants | Home | 29 | 127 |
| The row of seed swatches | Home | 19 | – |
| The count of available components | Roadmap | 35 | 175 |
|  | Home | 27 | 167 |
| The dates in the spec page's facts | the Buttons spec page | 3 | 105 |
| A path in step 1's text | Get started | 28 | 184 |
| The cards of a component page's notes | Buttons | 4 | – |

A component page shows one section at a time. The headings of the token sets and the notes are in sections that are closed at first, so a row must open them. #1339's first reading missed them for that reason.

**The two title rows were read again with the titles at 32px** ([readings](checks/title-size.txt)). At today's sizes they were 58 and 264px on Navigation bar, 45 and 234px on Components, and 30 and 204px on Roadmap, whose title no longer makes the page wider. So the rule that divides a word has no mutation that fails at 240px, and its mutation is read at 200%.

## The rows

The witnesses are in [#1339](https://github.com/ausginer/material-x/issues/1339), and their numbers here are its own. The rows go in a file of their own in `packages/site/tests/rows/`.

**They open seven pages,** and not all 118: Home, `components/`, `components/navigation-bar/`, `components/buttons/`, `spec/components/buttons/`, `get-started/` and `/roadmap/`. Each reading of the seven took 14 to 22 seconds in one engine, with the start of the browser. A reading of all 118 took 4 minutes, so it is the implementer's and the review's, once each. The probe for witness 9 is [`own-size.ts`](probes/own-size.ts.txt).

For witness 9, add the rule for the titles' size to the pages of the base. Otherwise everything under a title differs, because it moves up. Compare boxes and lines, and not pictures: full-page pictures of one unchanged page differ from one another in some runs. Boxes alone miss a title whose word is divided and which has as many lines as before. A difference of a few pixels in a box that paints nothing isn't a change. The [trial](checks/own-size.txt) changes no line of text, and only such boxes of the component pages at 320px.

## Approach

**Styles are enough, with one change of the markup.** The [trial](probes/trial.css.txt) adds rules to the built pages, and with them all 118 pages fit at 240px, and at 320px with the text at 200% ([readings](checks/with-trial.txt)). It is evidence that the approach works, and not the code to write.

- **The titles' size** is one rule under 600px for the shared title, with the type scale's _headline large_, as the spec pages have it. The sizes that Components and API reference have of their own there, and the first part's 4px of room for a component's title, then go away.
- **Titles and headings** divide a word only when it doesn't fit. Home's title also gets a ceiling from the window's width, for the root's font size.
- **The switch and the variants** scroll inside their own area, as the filter on Components does by `RD-172` property 14. Put the scroll area on the group itself and add no element around it, because #1265 moves the picker's controls into an element of their own.
- **Buttons with a label that wraps** need two things: the label may wrap, and the button's height has no cap.
- **The count of available components** needs places where its line may break: after the figure, and after its slash. No white space is there today, so this is the change of the markup, in `CoverageGlyphs.astro`.
- **The facts, the notes' cards and the swatches' row** wrap, or shrink to the window.

**Five traps that the trial met:**

- **A button without a cap on its height stretches in its row.** In Home's closing band the two buttons became 22 to 39px higher from 840px. Aligning the buttons to their row's start repairs it. Aligning the rows too moves the second button up.
- **Some buttons of Home get higher at the text's own size** without the cap: those with an icon of 24px in the label, and the outlined ones by 2px.
- **`overflow-wrap: break-word` doesn't shrink a grid's column.** The column must be allowed to be narrower than its content.
- **_Navigation_ is 2px wider than its column today at 320px,** in the titles of Navigation bar and Navigation rail, and stands in the page's padding. A rule that divides long words divides it there at the text's own size. The title needs a few pixels more room in component pages, and only there: with 8px more, the titles of Home at 412px and of API reference at 320px break their lines elsewhere. _With the titles at 32px, the word fits, and this trap is gone._
- **The count is wider than its line today at 320px,** by 2.9px of a gap that paints nothing. With a place to break, it breaks there also at the text's own size, unless the gap is taken out of the line.

## Order with the other units

| Unit | What it shares with this one | Order |
| --- | --- | --- |
| #1302, #1314 | the picker's controls, Home | both on `main`, and in this branch |
| #1286 | the spec pages' styles and their page file | first. It is open and ready |
| #1322, by the pull request #1343 | the spec pages' styles, the component pages' styles, and new parts: the list of sections, the previous and next cards, the button to the top | first. Its cards replace the ones that this unit would repair, and its new parts must have the properties too |
| #1265 | the picker's styles, and the group of variants | either order. The second one takes the other's change, which is a few rules |

**What can go first:** Home, the component pages, Get started, `/roadmap/` and the picker's controls don't wait for #1322, except for the previous and next cards on the component pages. They are the first part, and `main` comes in before the spec pages. All of it is one unit with one pull request, because the rows are the same for every page, and a second pull request would cost a second proof.

**A repair in material-x can go first, on its own:** `mx-icon` cuts its icon when every text is enlarged. It is #1344.

## Rulings on the first part

The [report](enlarged-text-report.md) departs from #1339 r1 in three places. All three are accepted, and #1339 r2 and `RD-292` now say so.

1. **Rows that the issue didn't name,** on the padding of Home's bands and of the facts card, and on the names of the size chart. They stay. Without their repairs, content runs up to 35px into a padding or names overlap, which a visitor sees. Property 2 names both now, and witness 5 reads them.
2. **A changed row of #1278,** which reads the variants' box without its padding. It stays. The padding paints nothing, and #1278 is about where the drawn parts begin and end. #1278 isn't amended. The review runs that finding's mutations against the changed row, because its measure is new.
3. **Boxes that differ from the base at the text's own size.** They stay: a line that is 0.14px longer, and three bars that move by up to 0.02px. No visitor can see it, and property 4 now allows it. A box that paints nothing may differ.

**Two limits of the rows:**

- **The least width of a tile on Components needs no row.** Without it, a tile goes 8px into the page's padding at 240px, and nothing is cut off or too wide.
- **ET4 leaves out the icons at 200%** because of #1344. The exception goes once #1344's repair is on `main`.

## Rulings on the feature proof

Of 2027-01-02, on the [proof](../reviews/enlarged-text-1/feature-proof-claude.md) at `56a1ad94c`. `RD-292` and #1339 r4 say what must hold.

| Finding | Ruling |
| --- | --- |
| proof-1 | Accepted. Format the file |
| proof-2 | Accepted for the names of the size chart, and the row must read text. The number _80.5_ and the words of the reasons stay, and property 2 names them |
| proof-3 | Allowed, in every engine, in windows from 1200 to 1250px |
| proof-4 | This unit repairs it |
| proof-5 | No change of a rule or a row. #1339 says why the two pass in Firefox |
| proof-6 | Accepted. The first comment goes away with the rule that it explains |
| PC2, the cross-fade | **The unit causes the failure, and a visitor misses the fade.** It blocks, and this unit repairs it |

**The third link of the facts card, asked by the implementer on the same day.** ET5 reads text now, and found a word that the reading of boxes had missed. It stays as it is, and property 2 of `RD-292` has its new limit and the reason. No style changes, and #1339 r4 doesn't either, because its witness 5 takes the limits from property 2.

**proof-2 and proof-3 have one cause and one repair.** The chart's names have a margin of -4px and a padding that gives it back. Chromium and Firefox take the margin off a column's least width, so two names can touch. WebKit doesn't, so there the names stay apart and the chart moves. Without the margin and the padding, the three engines do what WebKit does now: in every case read, two names are at least 8px apart and none goes into the padding, and the chart moves only from 1200px ([readings](checks/proof-chart-and-table.txt)). It is less code, and the wrong comment goes with it.

**proof-4 is this unit's,** although `main` has it. A visitor can't read three of the four packages' names in the cases that the unit is for, and a unit of its own would prove the same page again. In the trial, a row under 840px wraps, so a badge that doesn't fit beside the name is under it. Each name can then be read and _Source_ is whole in every case read, and nothing in the table moves in windows from 300px with the text at its own size, in the three engines.

**PC2: the shared sheet has become a file.** Chromium gives the new page no transition when it reaches that page's first frame before it knows the rule `@view-transition`. That the styles aren't resolved yet at that moment is inferred: a script that reads a layout before the footer also brings the fade back.

- **Astro puts a sheet under 4,096 bytes into each page,** and a larger one into a file. The shared sheet, `chrome.styles.css`, has the fade's rule. It has about 4,010 bytes on `main` and 4,336 on this branch.
- **The fade is lost where the sheet is a file** ([readings](checks/proof-cross-fade.txt)): after 11 of 30 presses on this branch, and after 0 of 30 with the sheet in the page. On `main`, 0 of 30, and 10 of 30 with the sheet as a file.
- **The proof's base lost it too, because it isn't `main`.** It has the rule for the titles' size, for witness 9, and its 147 bytes alone take the sheet over the limit.
- **It isn't the test's doing.** Without Playwright's emulation of the motion preference, 6 of 24 presses lost it.
- **The required property:** each built page has the fade's rule in its own HTML, whatever the size of a sheet. In the trial, with the rule in a `<style>` in the `<head>`, 0 of 48 presses lost it. A comment there says why it isn't in the sheet.
- **Rejected: a smaller sheet, or a higher limit for the whole site.** The next unit that adds a rule would lose the fade again, and nobody would know why.

**#1396 and PC2 don't meet.** It changes how a page moves to a place within itself. Its build has the sheet in the page and lost no fade in 64 presses.

## Work list

**The first part is done:** Home with the picker's controls and the count, Roadmap, the component pages without the previous and next cards, Components and Get started, with the rows ET1 to ET8.

**The second part,** by an implementer, in the same pull request. Step 1 can be done at once, and the others need #1286 and #1343 on `main`:

1. The titles' size, with the three rules that it replaces taken out. ET8 becomes witness 8 of #1339 r2.
2. `main` with #1286 and #1343, then the spec pages: the switch _Rendered_ and _Markdown_, the facts, the toolbar's buttons, and the parts that #1343 adds.
3. The previous and next cards, by property 6 of `RD-292`, with the row of witness 10. Then the rule that hides them goes out of the rows. A wrapping row does it. The least width at which a card stays beside the other decides two things ([readings](checks/neighbor-cards.txt)): 12px under half of the row, the cards are up to 11.6px unequal in some windows, and 6px under half, which is the exact share, a page that is right today changes at 320px. 7px under half did neither on the seven pages read, and the reading of witness 9 covers the rest.
4. The spec page in the rows' `PAGES`, the _Markdown_ view and the list of pages in ET3, and the switch in ET6.
5. When #1344's repair is on `main`: ET4 reads the icons at 200% too.
6. When #1342 is on `main`: the rule that wraps the swatches names `site-seeds` in place of `.seeds`. If this unit merges first, #1342 takes the change.
7. The mutations of witnesses 1 to 8 and 10 for what the second part adds or changes, and the reading of witness 9 against a build of `main` with #1286 and #1343.
8. The pull request's description, which says that without enlarged text only the titles on phones and the cards of four spec pages change, and names the four, and `Closes #1339` in place of `Refs`.
9. The status sentences of `RD-292`, of the decision and of its amendment.

The unit has a feature proof, because scrolling and line breaking are the engines' own. **The owner looks at the built pages before the merge,** the smaller titles, the 404 page and the cards of the four spec pages among them.

**The third part,** after the feature proof, by an implementer in the same pull request:

1. The fade's rule in each page's HTML, with the row of witness 12.
2. The size chart without the margin and the padding of its names. ET5 reads each line of text of the bands and of the facts card, and the space between two names.
3. The table of packages, with the row of witness 11.
4. The comment on the buttons' height in `home.styles.css` names the rule in `chrome.styles.css` that takes the greatest height away.
5. `just fmt` on `CoverageGlyphs.astro`.
6. The mutations of witnesses 5, 11 and 12. The reading of witness 9 for Home alone, in the three engines, with 1200, 1224 and 1250px beside its widths.
7. PC2's rows 20 times in a row in Chromium, and once in WebKit.
8. The pull request's description, which says that Home's size chart moves by up to 3.5px in windows from 1200 to 1250px, and that a package's badge goes under its name where it doesn't fit beside it.
9. The status sentence of `RD-292`'s last amendment.

Then the reviewer rechecks the findings and the rulings, and corrects what the proof says of PC2.

## Not read

- **A real phone.** How its browsers enlarge a page is from their documentation and the explainer that `RD-292` links.
- **Every text enlarged in Firefox and WebKit.** Firefox's setting for the system's text size (`font.size.systemFontScale` at 200) changed nothing in the desktop build.
- **The search view and the snackbar** in the three cases.
- **The parts that #1322 adds.**
- **The titles at 32px in Firefox and WebKit.**
- **All 118 pages in Firefox and WebKit.** The seven pages at 240px were read in both, with the trial, and Home with the larger root.

**Seen, and left:** with the text at 200%, the labels of the navigation bar are divided.
