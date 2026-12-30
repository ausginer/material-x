# Material's rows, the labels and the videos on the spec pages: plan

**Written 2026-12-30 by the architect, on `repo/spec-rows-1`,** from `repo/spec-image-sizes-1` at `80dbe9fa4` (#1275, [`repo:RD-282`](../decisions/RD-282.md)), for [#1267](https://github.com/ausginer/material-x/issues/1267). The input is Mx Architect Explainer's note of 2026-12-29 with its mock-ups, and the owner's choice of its variant 2 in two units. #1266 was the first, and [its plan](../spec-image-sizes-1/spec-image-sizes-plan.md) left the rows, the labels and the player to this one. The decision is [`repo:RD-283`](../decisions/RD-283.md). It supersedes part of [`repo:RD-94`](../decisions/RD-94.md) property 4, one sentence of [`repo:RD-162`](../decisions/RD-162.md) property 6, and `RD-282` properties 1 and 2. An implementer takes the plan.

## What a reader sees

- **Material's rows.** A text stands beside its image, and two or three images or videos stand side by side, each with its own caption, as on m3.material.io. In an article narrower than 760px, as in a window under about 1,180px, the cells stand one under another.
- **Each image and video at the width that Material draws it:** its cell's width, 328, 502 or 676px in a row and 1,024px alone, and the article's width when the cells stand one under another.
- **_Do_, _Don't_ and _Caution_** have a green, red or amber line under their image or video, and an icon beside the word, as in the mock-up.
- **A player for each video,** with the browser's controls, in its place in the row. It is a black box with the browser's controls until the reader plays it, and it loads nothing before that. It plays muted and loops, as Material's videos do.
- **Material's changes since 2026-11-19,** which the pull brings: every one of the 83 pages has a newer timestamp at release `2026-12-17_12-20-16`.

The explainer's mock-up of sizes and rows read the article of _Cards_ at 34,019px and that of _Buttons_ at 51,070px at 1,440px, where #1266 leaves about 39,800 and 58,500. The players are taller than the lines they replace, so the built pages will be somewhat taller than the mock-up.

## Witnesses

The converter's rows are in `.scripts/m3-spec/convert.node.test.ts`, over content files that the tests write. The site's rows are in `packages/site/tests/rows/spec-rendering.node.test.ts`: the node rows read every built page of the copy, and the browser rows run in Chromium, Firefox and WebKit.

| # | Property | Witness | Mutation that fails it |
| --- | --- | --- | --- |
| 1 | `RD-283` property 1 | A content file with blocks of 1+2, 2+1, 1+1 and 1+1+1, one with an `EMPTY` and one with a `NULL` cell, and blocks of one chunk: each block of two or more chunks is between an opening and a closing mark, each chunk after a cell mark with its share, an empty cell is a mark alone, and a block of one chunk has no mark | Every share written as 1: the 1+2 and 2+1 blocks fail. A mark around a block of one chunk |
| 2 | `RD-283` property 1, the copy without its marks | The same content file, and the existing rows' content files: the converter's output with its mark lines and their blank lines removed equals, byte for byte, what it writes without marks. Run on every page of the copy too, after the second pull (the review below) | A mark written on the line of the item after it, or a cell joined to the next with one newline: the stripped text differs |
| 3 | `RD-283` property 1, balanced marks | A row whose text cell opens a part with a _baseline_ heading, which runs into the next row: the marks stay balanced, the emptied row is gone, and a cell that lost its content stays, empty, with its share. And over every page of the copy: each opening mark has its closing one, with cells only between them | The cut applied to the marks as to the other items: the rows fail |
| 4 | `RD-283` property 2 | A content file at `styles/motion/easing-and-duration` with a chunk without a type converts to the page's record; the same chunk on another page still refuses ([probe](probes/refuse.ts.txt)) | The ruling read after the chunks are parsed, as now |
| 5 | `RD-283` properties 1 and 3, node | For every built page: each row of the Markdown is one row element, with as many cells, in order, with the same shares; the blocks inside each cell are the Markdown's between its marks; no mark is left in the HTML, and SP3's row on comments stands | Marks dropped with the other comments: every row fails |
| 6 | `RD-283` property 4, node | For every image and video of every page: `width` is 1,024 alone and 328, 502 or 676 by its cell's share, `height` is `width` × the copy's ratio in whole pixels where the copy gives a size, and neither `height` nor `<picture>` where it doesn't | `RD-282`'s density kept: a 1,352px file in a third is 676 wide |
| 7 | `RD-283` property 3, browser | At 1,440 × 1,000 (an article of 1,024px): a row of each of 1+2, 2+1, 1+1 and 1+1+1 has cells of 328 and 676, 676 and 328, 502 and 502, and 328 three times, within 1px, 20px apart, with their tops in line, and each image fills its cell. At 2,560px (an article of 1,792px): a row is 1,024px wide at the article's start, and an image alone is 1,024px | Shares of the row less its gaps: 335 and 669 |
| 8 | `RD-283` property 3, one under another | At 1,200px (an article of 784px) the cells of a row are side by side; at 1,024px (608px) and at 599px they stand one under another in the copy's order, each as wide as the article, and an empty cell is 0px high | The choice made by the window's width at 1,000px, as Material makes it: at 1,024px the row stays side by side |
| 9 | `RD-283` property 5, node | For every page: each paragraph of one bold _Do_, _Don't_ or _Caution_ directly after an image's or a video's paragraph is drawn as a label of its kind, and no other paragraph is; the counts equal the Markdown's. The word stays text and the icon has `aria-hidden` | A bold _Do_ anywhere taken for a label; or the label read only after an image, so the labels of videos fail |
| 10 | `RD-283` property 5, browser | At 1,440px, a label of each kind: the line is directly under its image or video and as wide as it, within 1px, in a row and alone; the word and the icon have 4.5:1 or more with the article's background and the line 3:1 or more, in the light and the dark scheme. The icon font holds the three icons (`repo:RD-183` property 3's check) | The line as wide as the article: an image alone at 2,560px fails |
| 11 | `RD-283` property 6, node | For every page: each `Video:` line at an `http:` or `https:` address is a `<video>` at that address with `controls`, `muted`, `loop`, `playsinline`, `preload="none"`, no `autoplay`, the alt text as `aria-label`, property 4's size, and a link to the file inside it; the line's text isn't in the article; the `.md` keeps it. A video at another address stays its line of text. Each spec page's head has the referrer policy `no-referrer`. Today's row _"should keep each video a line of text with its link"_ changes | `preload="metadata"`, or `autoplay` added |
| 12 | `RD-283` property 6, browser | A page with videos, with the video's address served by the row: scrolled to a video and left 2 seconds, the page has requested nothing from it; after the row plays it, the request has no `Referer`. In the light and the dark scheme, the box of a video that hasn't played is black away from the controls, and the engine's controls are drawn in it: some pixel of the box is light | No referrer policy on the page: the request carries the page's origin. `preload` left out: Firefox and WebKit request the file at once. The video on the light surface: the box's pixel is white. `controls` left out: no pixel of the box is light |
| 13 | `RD-162` property 6 and `RD-282` property 3, which stand | The rows at 599px, the light surface and the alt text at 4.5:1 for each image (a video's box is witness 12's), and a window of 2,560px, rewritten for the cell's widths: no image or video wider than the article or 1,024px, each with its ratio | — |

## How the review tells Material's changes from the marks

The pull writes no content file (`RD-94` property 3), so the copy can't be converted twice from one download. The unit pulls it twice instead, on one day and at one release, in two commits of their own:

1. **The pull without marks.** After the converter's change for ruled pages (witness 4) and before the marks, the whole copy is pulled with `just m3-spec-pull`. Its commit holds `m3-spec/` alone, and the pull's report goes to this plan's `checks/`. Its diff against the base is Material's change since `2026-11-19_06-20-01`, and only that.
2. **The pull with marks.** After the converter writes the marks, the whole copy is pulled again. Its commit holds `m3-spec/` alone too.

The review then reads, for each page, the second commit's Markdown with every mark line and the blank line after it removed, and compares it with the first commit's, byte for byte. It also compares the two manifests, which may differ only in each page's SHA-256. A record in `checks/` holds the command and its result, and the review runs it again. If the release or the day changes between the two pulls, the first is made again, because the head of each page names both.

A site row that pins a count of the copy, such as a number of pages, images or videos, is brought to the new copy in a commit after the first pull, and that commit names each row. A change that the pull's report shows to need a ruling, such as a new _no longer recommended_ note or a page added or removed, stops the unit and goes to the architect.

## Approach

- **The marks in the converter, and the drawing in the site's hast plugin.** The probe shows a mark arriving at the plugin as a raw node in order, and the hook after the visitors can group the nodes between marks as it groups the copy's head today; a heading inside keeps its id ([marks-probe](checks/marks-probe.txt)). The mdast plugin then drops every comment but the marks. The marks' exact text is the implementer's, within `RD-283` property 1.
- **The ruled page read for its record first,** before its chunks, so that a later change on a page that the copy doesn't hold can't stop the pull.
- **The row's layout in CSS, chosen by the article's own width,** not the window's. The cell's width is _share / sum × (row + 20) − 20_; the form of the rule is the implementer's.
- **Each image's and video's `width` from its cell,** which the plugin knows from the mark around it, and 1,024 outside a row. `RD-282`'s density and `<picture>` go.
- **The label found by the paragraph that the copy writes for it,** and drawn by CSS, with its icons from the site's icon font, as the copy button draws its own. No material-x element: `RD-162`'s reading C4 measured one at about 19 KB of HTML.
- **The video's paragraph found by the copy's line,** as the image's is found by its note, and replaced by the `<video>`. The referrer policy is a `<meta name="referrer">` in a spec page's head; the page's layout already takes what a page adds to its head.
- **The skill `use-m3-spec`** gains what a row's marks mean, in the unit, because it ships with the tool (`RD-94` property 10).

The form of the code is the implementer's.

## Order with the other units

- **#1275 (`RD-282`)** is this branch's base and waits for its proof. Once it merges, this branch takes `main`. `RD-282`'s density and `<picture>` then leave `src/spec/markdown.ts`, and its rows of _SP6_ change for the cell's widths.
- **#1270 moves the spec pages under `material-x/`.** It changes `src/spec/markdown.ts`, `spec.styles.css`, `[...address].astro`, `Page.astro` and `spec-rendering.node.test.ts`, which this unit changes too. The unit that merges second takes `main` and gives its new rows and paths the other's addresses.

## Work list

1. The converter reads a ruled page for its record alone (witness 4).
2. The first pull, its report in `checks/`, and the site's rows that pin a count of the copy.
3. The marks in the converter (witnesses 1 to 3), and the skill's sentence on them.
4. The second pull, and the review's record of the copy without its marks.
5. The site: rows, widths, labels, players and the referrer policy (witnesses 5 to 13), with the comments of `src/spec/markdown.ts` and `spec.styles.css` brought to `RD-283`.
6. The three engines, one at a time, for the browser rows; the articles' heights of _Cards_ and _Buttons_ at 1,440px; and whether the search's index holds a video's alt text, which the fallback link carries. Each is recorded, and none is a requirement.
7. `RD-283`'s status sentence, once the pull request has its number.

## Questions for the owner

- **Q1. The labels: the mock-up's line, or Material's bar?** `RD-283` draws what he chose in the mock-up: a colored line under the image, with the icon and the word in its color. Material draws a bar filled in green, red or yellow, as wide as the image, with the icon and the word in a dark color inside it ([reading](checks/material-rows.txt)). He sees the line on the built pages before the merge, and the bar is a change of the label's CSS alone. Nothing waits for the answer.
  - **Answered 2026-12-30 by the owner,** relayed by the coordinator as (a): the mock-up's line. `RD-283` property 5 stands.
- **Q2. The videos before they play: is a light box with a play control enough?** It loads nothing. The alternative is a frame of each video, which costs the whole file in Firefox and WebKit, 1.3 to 3.2 MB each, as soon as the page loads, or a script that loads each video as the reader nears it ([reading](checks/videos.txt)). Nothing waits for the answer; another choice is a new decision.
  - **Answered 2026-12-30 by the owner,** relayed by the coordinator as (a): no frame and no script. On the built pages he asked for the box to be black instead of light, because the light box reads to him as an error. `RD-283` is amended so, and the [ruling](#ruling-of-2026-12-30-on-the-owners-reading-of-the-pages) says what the implementer changes.

## Ruling of 2026-12-30 on the owner's reading of the pages

The owner read #1286's pages on 2026-12-30 and accepted them, with one change, which `RD-283`'s amendment of that day states in property 6: a video that the reader hasn't played has a black box, in the light and the dark scheme. Images keep the light surface of `RD-162` property 6. Mx Architect Explainer read the black box on the live page in the light theme, with each engine's controls visible ([black-box](checks/black-box/README.md)).

The implementer owes, in #1286:

1. **The black box** of a video before it plays, in both schemes, with the browser's controls visible in it. An image's surface and its alt text stay as they are.
2. **Witness 12's row on the box,** now _"should show the light surface in the box of a video that the reader hasn't played, in the dark scheme"_: in both schemes the box is black away from the controls, and some pixel of the box is light, the engine's controls. Its mutations are in the table.
3. **Witness 13's rows on the surface,** now _"should draw each image and video on a light surface, with its alt text at 4.5:1 or more"_: they read each image, and the video's box is witness 12's.
4. **The rule that makes Chromium's dark box transparent stays only if a property needs it.** It was there for the light surface. It goes if, without it, witness 12 holds in Chromium; if it doesn't, the rule's comment says why the black box needs it.
5. **The comments of `spec.styles.css` and `src/spec/markdown.ts`** that put a video on the light surface, brought to the amendment.
6. **The amendment's status sentence:** _"**Implemented** by #1286"_ after its _Unimplemented_ sentence, in the commit after the change.

The browser rows run in Chromium, Firefox and WebKit, and the dark theme is read there, which the explainer didn't read. The feature proof's recheck reads items 1 to 5. Nothing else of the proof's verdict changes.

## The closure, 2026-12-30

**Accepted by an architect who wrote neither the plan nor `RD-283`, at `18f17c2d5`,** the last commit that changes more than records, on the coordinator's task. The contract is `RD-283` as amended on 2026-12-30, and this plan. #1267 has no `tier:` label, so no _Accepted for closure_ comment is due on it ([findings.md](../../.agents/docs/findings.md#closing)), and #1286's `Closes #1267` closes it.

| Finding | Tier | How it is closed |
| --- | --- | --- |
| `reviewer-1` | C | The owner's answers are in this plan and in `RD-283`, by the [recheck](../reviews/spec-rows-1/recheck-claude.md) |
| `reviewer-2` | C | The four citations name the release that has their text, by the recheck |

**What it rests on:**

- **The [feature proof](../reviews/spec-rows-1/feature-proof-claude.md),** which accepts `08b75af5a`, and **the recheck,** which accepts `18f17c2d5` with no finding. Both read the affected files in the three engines.
- **`verify`,** which passed on `18f17c2d5` ([run 52836717498](https://github.com/ausginer/material-x/actions/runs/52836717498)), with Chromium's jobs only. The commits after it change only records.
- **The owner's answers,** as the coordinator gives them: he accepted the built pages, with the black box of a video that hasn't played, which `54ede2f72` draws.
- **The architect's own reading** of the converter's diff and of the two commits after the feature proof that change the site. The probe [`unmarked`](probes/unmarked.mjs.txt), run again on the branch's head, finds no file that differs from the first pull without its marks. No test was run.

**An image at another address** isn't in `RD-283`. The merge of the base brought a row on it, and `18f17c2d5` repairs what the row found: the copy's note stayed after the alt text. It is what `RD-162` property 3 already asks for, so no decision changes.

### The merge of `main` after #1275

**This merge has conflicts, although nothing in it is in dispute.** #1275 reaches `main` as one squash commit, and this branch has the same changes as commits of its own. Simulated with `main` at `530e24e10` and #1275 at `081beb818`, seven files conflict: `RD-162.md`, `RD-282.md`, #1275's plan, `markdown.ts`, `spec.styles.css`, the fixture page and `spec-rendering.node.test.ts`.

- **The right result can be computed.** With #1275's last commit as the merge base, Git merges the two without a conflict:

  ```sh
  git merge-tree --write-tree --merge-base=081beb818 origin/main HEAD
  ```

  It prints the tree that the merge commit must have. In the simulation, that is also the tree of a merge of `main` without #1275.

- **What the merge owes:** the implementer makes it with that tree. A recheck compares the merge commit's tree with the command's output, run on the merge's two parents, and reads nothing else. `verify` passes on the new head. The acceptance then stands.
- **If the command itself reports a conflict,** `main` has changed the same lines as this unit. The implementer then resolves it, and the recheck reads the resolution and its rows in the three engines.
- **A later merge of `main` without a conflict** owes `verify` on the new head, and no recheck.

**Nothing is owed on #1267 after the merge.** What the pull showed has issues of its own: #1287, #1288, #1290 and #1299 to #1301. The two items of `RD-283` _Not decided_ stay there, and nobody has asked for either.
