# The site's pages fit a small phone with enlarged text: plan

**Written 2026-12-31 by the architect, on `repo/enlarged-text-1`,** from `main` at `e12dc14bc`, for [#1339](https://github.com/ausginer/material-x/issues/1339). The decision is [`repo:RD-292`](../decisions/RD-292.md). An implementer takes the plan. Size: medium.

## What a visitor sees

- **No page scrolls sideways** on a phone that zooms the page to 150%, or that enlarges the text to 200%.
- **A long word of a title goes on in the next line** where the title is wider than the window, such as _Naviga/tion_. It has no hyphen.
- **A button's label takes two lines** where one doesn't fit, and the button is then higher.
- **_Rendered_ and _Markdown_, and the color variants,** stay one row and scroll sideways on their own.
- **Without enlarged text, nothing changes** from 320px.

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
| A long word of a title | Navigation bar | 58 | 264 |
|  | Components | 45 | 234 |
|  | Roadmap | 30 | 204 |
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

## Witnesses

The rows go in a file of their own in `packages/site/tests/rows/`. _The seven pages_ are Home, `components/`, `components/navigation-bar/`, `components/buttons/`, `spec/components/buttons/`, `get-started/` and `/roadmap/`. Each reading of the seven took 14 to 22 seconds in one engine, with the start of the browser, so the rows don't open the other 111. The readings of all 118 below are the review's to repeat, once.

| # | Property of `RD-292` | Witness | Mutation that fails it |
| --- | --- | --- | --- |
| 1 | 1, a narrow window | The seven pages at 240px, each section of a component page open: the document isn't wider than the window | Each repair of the table above with a figure at 240px, taken away in turn |
| 2 | 1, enlarged text | The same at 320px, in the emulation of a phone with `text-size-adjust` at 200%. Chromium alone, because only its emulation enlarges text | Each repair with a figure in the last column, taken away in turn |
| 3 | 1, what a visitor opens | In both cases, the palette's popover, the _Markdown_ view and the lists of pages and of components, open: the document isn't wider than the window, and nothing in the popover is wider than it | The variants' group without its scroll area. The swatches' row without wrapping |
| 4 | 2, buttons | In both cases, on the seven pages: each button's label is inside its button, and no two buttons overlap | The cap on the button's height kept while the label wraps |
| 5 | 2, no clipping | In both cases, `main`, its sections and its cards don't clip a part that is wider than they are. A row of choices and a table may scroll | `overflow-x: hidden` on `main`, in place of the repairs |
| 6 | 2, rows of choices | At 240px, the switch and the variants are one line. Scrolled to the end, each shows the last choice's focus indicator whole | The scroll area without room for the indicator |
| 7 | 1 and 3, the root's font size | Home at 320px and 440px with the root at 150% and at 200%: the document fits, and each word of the title is on one line | The title's ceiling taken away. With `overflow-wrap` alone, the page fits and a word is divided |
| 8 | 4 | At 320px, with the text at its own size, each word of the title of Navigation bar is whole | The title without the room that the fourth trap names |
| 9 | 4 | The implementer's reading, repeated by the review, and no row: each box and each line of text of the seven pages at 320, 360, 412, 599, 600, 840, 1200 and 1440px, and of all 118 at 320px, is as in a build of the unit's base ([probe](probes/own-size.ts.txt)) | – |

For witness 9, compare boxes and lines, and not pictures: full-page pictures of one unchanged page differ from one another in some runs. Boxes alone miss a title whose word is divided and which has as many lines as before. A difference of a few pixels in a box that paints nothing isn't a change. The [trial](checks/own-size.txt) changes no line of text, and only such boxes of the component pages at 320px.

## Approach

**Styles are enough, with one change of the markup.** The [trial](probes/trial.css.txt) adds rules to the built pages, and with them all 118 pages fit at 240px, and at 320px with the text at 200% ([readings](checks/with-trial.txt)). It is evidence that the approach works, and not the code to write.

- **Titles and headings** divide a word only when it doesn't fit. Home's title also gets a ceiling from the window's width, for the root's font size.
- **The switch and the variants** scroll inside their own area, as the filter on Components does by `RD-172` property 14. Put the scroll area on the group itself and add no element around it, because #1265 moves the picker's controls into an element of their own.
- **Buttons with a label that wraps** need two things: the label may wrap, and the button's height has no cap.
- **The count of available components** needs places where its line may break: after the figure, and after its slash. No white space is there today, so this is the change of the markup, in `CoverageGlyphs.astro`.
- **The facts, the notes' cards and the swatches' row** wrap, or shrink to the window.

**Five traps that the trial met:**

- **A button without a cap on its height stretches in its row.** In Home's closing band the two buttons became 22 to 39px higher from 840px. Aligning the buttons to their row's start repairs it. Aligning the rows too moves the second button up.
- **Some buttons of Home get higher at the text's own size** without the cap: those with an icon of 24px in the label, and the outlined ones by 2px.
- **`overflow-wrap: break-word` doesn't shrink a grid's column.** The column must be allowed to be narrower than its content.
- **_Navigation_ is 2px wider than its column today at 320px,** in the titles of Navigation bar and Navigation rail, and stands in the page's padding. A rule that divides long words divides it there at the text's own size. The title needs a few pixels more room in component pages, and only there: with 8px more, the titles of Home at 412px and of API reference at 320px break their lines elsewhere.
- **The count is wider than its line today at 320px,** by 2.9px of a gap that paints nothing. With a place to break, it breaks there also at the text's own size, unless the gap is taken out of the line.

## Order with the other units

| Unit | What it shares with this one | Order |
| --- | --- | --- |
| #1302, #1314 | the picker's controls, Home | both on `main`, and in this branch |
| #1286 | the spec pages' styles and their page file | first. It is open and ready |
| #1322 | the spec pages' styles, the component pages' styles, and new parts: the list of sections, the previous and next cards, the button to the top | first. Its cards replace the ones that this unit would repair, and its new parts must have the properties too |
| #1265 | the picker's styles, and the group of variants | either order. The second one takes the other's change, which is a few rules |

**What can go first:** Home, the component pages, Get started, `/roadmap/` and the picker's controls don't wait for #1322, except for the previous and next cards on the component pages. The implementer can do them now, and take `main` before the spec pages. All of it is one unit with one pull request, because the rows are the same for every page, and a second pull request would cost a second proof.

**A repair in material-x can go first, on its own:** `mx-icon` cuts its icon when every text is enlarged. The architect proposes it as a finding of that package.

## Work list

1. The rows of witnesses 1, 2 and 7, failing, and of witness 8, which passes before the repairs too.
2. Home, with the picker's controls and the count, and Roadmap.
3. The component pages, Components and Get started.
4. `main` with #1286 and #1322, then the spec pages, with the parts that #1322 adds.
5. Witnesses 3 to 6, and the reading of witness 9.
6. The decision's status sentence, once the pull request has its number.

The unit has a feature proof, because scrolling and line breaking are the engines' own.

## Question for the owner

- **Q1. Should the titles of the component pages, Components, Roadmap and API reference be smaller on phones?** Their font size is 57px there, and 45px on Components and API reference. The spec pages have 32px. Today's sizes divide _Navigation_, _Components_ and _Roadmap_ in a 240px window, and in a 320px one with the text at 130%. With 32px, every title read is whole in both, and with the text at 200% in a 390px window only _Components_ is divided ([readings](checks/titles.txt)). The architect recommends 32px under 600px, as on the spec pages, as a small change of its own. It changes the look at the text's own size, so this unit doesn't do it, and doesn't wait for the answer.

## Not read

- **A real phone.** How its browsers enlarge a page is from their documentation and the explainer that `RD-292` links.
- **Every text enlarged in Firefox and WebKit.** Firefox's setting for the system's text size (`font.size.systemFontScale` at 200) changed nothing in the desktop build.
- **The search view and the snackbar** in the three cases.
- **The parts that #1322 adds,** which don't exist yet.
- **All 118 pages in Firefox and WebKit.** The seven pages at 240px were read in both, with the trial, and Home with the larger root.

**Seen, and left:** with the text at 200%, the labels of Home's size chart overlap one another, and the labels of the navigation bar are divided. The chart's labels are Home's, and witness 2 doesn't read them. The implementer repairs them if a rule of the chart's own is enough, and otherwise says so in the note.
