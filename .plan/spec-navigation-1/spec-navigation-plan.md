# Finding one's way on the spec pages, and token names that a person can read: plan

**Written 2026-12-30 by the architect, on `repo/spec-navigation-1`,** from `repo/spec-rows-1` at `5d4b3e77d` (#1286), for [#1322](https://github.com/ausginer/material-x/issues/1322). The input is Mx Architect Explainer's brief of that day, with the properties that the owner agreed to and pictures of two trials. The decisions are [`repo:RD-288`](../decisions/RD-288.md), the navigation, and [`repo:RD-289`](../decisions/RD-289.md), the token names. An implementer takes the plan.

## What a reader sees

- **From 840px, the list of pages stays beside the article,** on the spec pages and the component pages. It scrolls on its own under the filter field, and opens at the current page.
- **Under the current page's link are its sections,** such as _Overview_, _Specs_, _Guidelines_ and _Accessibility_, and the one being read is marked.
- **At the article's end are the previous and the next page.**
- **Under 840px, a round button leads to the top,** where the list of pages is. It appears once that list is out of view.
- **Under a token table, a closed line says how many deprecated tokens it leaves out,** and opens a list with one on each line.
- **The first part of each token's name, which its whole table shares, is quieter,** so that the part that differs is read first.

**What differs from the pictures that the owner saw:**

- The button to the top is a round, light icon button with a shadow, and not a square one in the accent color. Material keeps that look for a screen's main action (`RD-288`).
- While the footer is in view, the list moves up by about its height, up to 121px, and the filter field goes partly under the top bar.
- The quiet part of a name is a little darker than in the trial, which was under 4.5:1 in the light theme.

## One unit

**The navigation and the token names are one unit, with one pull request.** They wait for the same pull requests, change the same style sheet, and the owner looks at the same pages once. The token names are small: one transform and its styles. A unit of their own would cost a second proof and a second wait, and save nothing. They are two decisions, because either can later change without the other. #1325, the color of a link in the spec pages' facts, goes with the unit, because it is a small change of the same style sheet and depends on neither decision. The token names come first in the work, so they can leave as a pull request of their own if the navigation is held up.

## Witnesses

The rows are in `packages/site/tests/rows/`: `spec-page.node.test.ts` for the navigation, `components.node.test.ts` for the component pages' tree, and `spec-rendering.node.test.ts` for the token names. A browser row serves a file of each image's size, as the rows of #1286 do, because WebKit collapses an image whose request fails and the page is then shorter.

| # | Property | Witness | Mutation that fails it |
| --- | --- | --- | --- |
| 1 | `RD-288` property 1 | At 1440×900 and at 1024×600, on a spec page with a tree longer than the window and on a component page: the tree's box is the same at the page's top and in its middle, starts under the top app bar and ends inside the window. After the list is scrolled to its end, the field is where it was, and no link's box meets the field's | The tree not sticky. The field inside the scrolling list |
| 2 | `RD-288` property 1, the keyboard | Shift+Tab from the list's last link to its first: each focused link is whole inside the list's box | The field sticky over the list, with no scroll padding |
| 3 | `RD-288` property 2 | With the page's entry held, and again with it failing, on _Tooltips_ and on _Buttons_ at 1440×900 and 1024×600: the current page's link and its sections are inside the list's box, and the page's scroll position is 0. With an address that names a section, the page is at that section too | The list moved by the entry. The link scrolled into view with a call that also scrolls the page |
| 4 | `RD-288` property 3, node | For each built page: a page with two or more tabs has them under its link, in the manifest's order, each leading to the id of the heading that it names; a page with one tab, and every other link of the tree, has none | The ids made from the tabs' names, on a fixture page whose earlier heading has a tab's name. The limit of two tabs removed |
| 5 | `RD-288` property 3, the filter | On _Buttons_, the filter's text _specs_ leaves no page, and _buttons_ leaves the current page with its sections; each count is of pages. The titles and counts of every group are as today with no filter | The filter reading each `li` of the tree, as it does now: its titles and its counts take the sections in |
| 6 | `RD-288` property 3, the view | _Markdown_ hides the sections, and _Rendered_ brings them back, with the mark right for the place | The sections left in the _Markdown_ view |
| 7 | `RD-288` property 4 | On _Buttons_, _Divider_ and _Checkbox_ at 390×844, 1440×900 and 1920×1080: a press on each section's link marks that section alone. A jump from the page's top to its end and back marks the last one, then none. After a scroll by the wheel, the mark is the last heading in or above the upper quarter. The address and the list's place don't change with the mark | The observer's root starting at the window: the jump to the end marks none. The rule for the page's end removed: _Divider_ at 1920×1080 marks _Guidelines_ for _Accessibility_ |
| 8 | `RD-288` properties 4 and 7 | No built page has a marked section, and the check that no script changes a page at rest passes on each | The first section marked when the page loads |
| 9 | `RD-288` property 5, node | For each built page: the two cards are the tree's neighbors of the page, across groups, with _All pages_ at each end, in a landmark whose name isn't the tree's; they stand between the article and the side column, outside what the search indexes | The order kept inside one group: the last page of _Components_ fails |
| 10 | `RD-288` property 5, browser | At 599, 1024, 1440 and 1920px, on a long page and on the shortest one: the cards start one fixed distance under the article, and at 1920px the side column doesn't move them | The grid's last flexible row left on the article: on a page shorter than its side column, the cards move down |
| 11 | `RD-288` property 6 | At 390×844 and at 800×900, on a spec page: no button at the top; after a scroll past the _Pages_ disclosure, the button is shown inside the window, above the navigation bar. A press by mouse and by Enter puts the page at its top, the next Tab reaches _Pages_, and Back returns to the place before. At 840px and wider, and on a component page, there is none | The button always shown. A script's scroll in place of the link: Back leaves the page |
| 12 | `RD-288` property 6, what it covers | At 320, 390 and 800px, scrolled to the page's end: the button's box meets no link or control. With a message of a copied token open, the two boxes don't meet | The page's end without its room. The snackbar's place as it is now |
| 13 | `RD-288` property 6, no scripts | With scripts disabled, the button is shown and its link leads to the top; the sections and the cards are links | The button hidden by the HTML alone |
| 14 | `RD-289` property 1, node | For each built page: each paragraph of the Markdown that names left-out tokens is one closed disclosure, whose summary has their count, in the singular for one, and whose list has the same names in the same order; no such paragraph is left in the article | The plural for one token. The paragraphs with one token left out |
| 15 | `RD-289` property 1, browser | On _Sliders_, with the list open: two columns at 1440px and one at 390px, no item divided between two columns, and no item wider than the article | One column at each width |
| 16 | `RD-289` property 2 | For each built page: in each token table's first column and each list, the quiet part is the name of the set that the Markdown writes above the table, and a dot, and it is nowhere else. In both schemes of each theme that the picker offers, its contrast with the surface is 4.5:1 or more and less than the rest of the name's | `outline` as the color. The longest shared part in place of the set: _FAB menu_ fails |
| 17 | `RD-289` property 3 | Each name's text in the page is the Markdown's; a selection of a cell copies it whole; the site's search finds a page by the full name of a token in a table and of one in a list | A space or a `<wbr>` written as text between the two parts |
| 18 | `RD-289` property 4 | The rows that compare each `.md` file with the copy and the manifest's checksums stand as they are | — |

The rows of today that read the tree's `li`, the columns and the grid's rows (_SP10_, _SP11_) change where the new parts require it, and the implementer's note names each.

## Approach

- **The tree.** The column is sticky, and the list below the field is the part that scrolls, so nothing passes under the field and no layer is needed ([probe](probes/tree-column.ts.txt)). `SpecTree.astro` and `ComponentTree.astro` share it through their common styles.
- **The place at the start.** An inline script directly after the tree moves the list by its own scroll position. It writes no element's state, so [`repo:RD-182`](../decisions/RD-182.md) property 2 isn't touched. Both trees use the same one.
- **The sections.** Astro's rendering of a page returns its headings with their ids. Those that are tabs in the manifest are the list, so no id is made twice.
- **The mark.** One observer over the tabs' headings, whose root reaches far above the window, and one for the page's end ([probe](probes/section-rule.ts.txt)). For the end, count the footer when most of it is in view: a whole one was never counted in Chromium at three window sizes.
- **The cards.** The component pages have them, with their styles in `components.styles.css`, which a spec page doesn't load. The two kinds of page should share one part rather than hold two copies.
- **The button.** Its place on the page is known to the browser through the same kind of observer, on the _Pages_ disclosure. The HTML has it hidden, because the build writes the page at its top. The `scripting` media feature shows it without scripts.
- **The icon.** `arrow_upward` joins the icon font through `just fonts` in `packages/site`, which reads Google Fonts. The font is a binary file, so when another branch changes it too, run the recipe again after the merge.
- **The token names.** The site's hast plugin finds the set in the paragraph above a table, and the left-out tokens in the paragraph after it.

The form of the code is the implementer's.

## Order with the other units

- **It waits for #1275 and #1286.** #1286 has one more change by the owner's wish, the black box of a video that hasn't played, which is on that branch and not here. This branch takes it before the work starts.
- **#1270 moves the pages under `material-x/`,** and with them the page files and the paths of most rows that this unit changes. The coordinator should let it merge first. If this unit merges first, #1270 takes its new rows and links to the new addresses.
- **#1302 and #1314** change the picker's and Home's styles and rows, and no file of this unit.

## Work list

1. This branch takes `main` or #1286's last state, once #1286 is ready.
2. The token names (witnesses 14 to 18).
3. The tree that stays, and its place at the start, on both kinds of page (witnesses 1 to 3).
4. The sections, the filter and the mark (witnesses 4 to 8).
5. The previous and the next page (witnesses 9 and 10).
6. The button to the top, with its icon (witnesses 11 to 13).
7. The color of the link in the facts, as #1325 requires. Its body has the property and the witness, and the pull request closes it with #1322.
8. The two decisions' status sentences, once the pull request has its number. `RD-289` property 5 stays unimplemented.

## After this unit: the component pages

#1324 implements `RD-289` property 5, on its own branch, once this unit has merged. It needs no plan of its own. The quiet part's color should have one definition for both kinds of page, and not a second copy.

| Property | Witness | Mutation that fails it |
| --- | --- | --- |
| `RD-289` property 5 | For each built component page with token tables: in each table's first column, the quiet part is the name of the set in the heading above and a dot, and it is nowhere else. In both schemes, its color is that of the quiet part on the Buttons spec page | The names in the column _Value_ marked too. `on-surface-variant` as the color |
| `RD-289` property 3 | Each name's text is the store's, and its copy button copies it whole | The set's part left out of the text |

The rows of #851 on these tables, which fit from 600px and break a name only after a dot or a hyphen, stand as they are.

## Question for the owner, answered

- **Q1. Should the token tables on the component pages also have the quieter first part?** They show the same names, under the same sets, in their section _Tokens_. The brief names the spec pages alone, so this unit leaves them. The architect recommends yes, as a small change after this unit, so that a name looks the same on both pages. **Answered 2026-12-30: yes, as recommended,** relayed by the coordinator. It is `RD-289` property 5, and #1324 implements it.
