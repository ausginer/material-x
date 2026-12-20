# #857, the site's own fonts and the wait for them: feature proof

**Files read at `415609e70`**, the head of `repo/site-fonts-1` and of #857, which contains `main` at `39354707a`, in slot f. Written by the reviewer on 2026-12-19, on the coordinator's task.

**Governing records:** #804 r5 and #767 r4, with [`repo:RD-183`](../../decisions/RD-183.md) and [`repo:RD-185`](../../decisions/RD-185.md) read at `d2ef75462`; the [plan](../../site-fonts-1/site-fonts-plan.md); the implementer's [report](../../site-fonts-1/site-fonts-report.md), its [witnesses](../../site-fonts-1/checks/witnesses.txt) and [faults](../../site-fonts-1/probes/faults.txt). The branch changes neither decision after `d2ef75462` but for the status sentences, which say _"**Implemented** by #857"_ as [documentation.md](../../../.agents/docs/documentation.md#a-decisions-status) asks.

**Verdict: not accepted at `415609e70`.** What a visitor gets holds in the three engines: no page moves under him at any of the 23 widths, the pages are drawn as with Google's files, the indicator is shown, moves on across its upgrade and follows reduced motion, and every mutation of a required property's mechanism fails its row in each engine. Four rows that the unit adds or changes fail on unchanged code, `reviewer-1` to `reviewer-4`, and one check doesn't read what its property names, `reviewer-5`.

| Finding | Tier | Whose |
| --- | --- | --- |
| `reviewer-1`: in Firefox, FN3 takes the heading's image before the heading is drawn, and fails on unchanged code | B | the implementer |
| `reviewer-2`: the comparison with the upgraded page still finds Home's button group different under the suite's load | B | the implementer |
| `reviewer-3`: FN4's second page passes without a cache, so it doesn't read a cached page | B | the implementer |
| `reviewer-4`: FN4's second row fails on unchanged code when the engine is slow | B | the implementer |
| `reviewer-5`: the build's check of the icons reads a list kept by hand, and not the pages | B | the architect, as a question about `RD-183` property 3 and the plan |
| `reviewer-6`: the record's fault of HM1 changes nothing at the head | C | the implementer |

## Findings

### In Firefox, FN3 takes the heading's image before the heading is drawn: `reviewer-1`, tier B

- **Current behavior.** FN3's row _"should draw /<page>'s text within 1 s with scripts disabled"_ polls the first contentful paint until it is under 1 s, then takes one image of `main h1` at once. In Firefox that image is often the surface alone. The row failed on 2 to 4 of its 6 pages in 5 of 6 local Firefox runs of `fonts.node.test.ts`: the unmutated run, the instrumented run, and batches A, B and C, whose edits don't change a page with scripts disabled. It passed in the run of #767's witness, under the whole suite's load, and in CI.
- **The page is right.** Read from the same build at 300 ms, 600 ms, 1 s, 2 s, 4 s and 6 s, each of the six pages has its heading drawn in each reading ([probe](probes/fn3-disabled.ts.txt), _fn3-disabled_ in [probes.txt](checks/probes.txt)). With the row instrumented, the image of the window taken just after a failing image of the heading has the heading ([image](checks/fn3-firefox-roadmap-after.png), [output](checks/fn3-firefox.txt)).
- **Why it is a problem.** A row that fails without a fault is an unsound instrument, and this one is new in this unit. The heading is in Roboto Flex, whose file the row holds, so Firefox draws the paint that it counts as the first contentful one a little before it draws that text. Nothing in the row waits for the text.
- **Required property.** FN3 with scripts disabled fails only when a page has no text drawn within 1 s of the navigation, in each engine that it reads.

### The comparison with the upgraded page still finds Home's button group different under the suite's load: `reviewer-2`, tier B

- **Current behavior.** Of three local runs of `tests/rows` in Chromium, two failed on Home in `compareWithUpgraded`, each with `images: ["mx-connected-button-group #0"]`: PL-3's _"should draw / at 800px, held, as upgraded"_ in the run of #767's witness, and SR2's _"should draw the elements on / at 1280px, off, as upgraded"_ in the run with edit 17, which changes a seed's icon and not the group. Neither edit is in what the comparison reads.
- **Probe.** Pairs read as `compareWithUpgraded` reads them, with SR2's options, on `/` at 599px and 1280px, off and held ([probe](probes/upgraded-pairs.ts.txt)): 0 of 80 pairs differ in the group with one process, and 56 of 240 with five processes at once. Without the unit's `redraw` of the upgraded page, 35 of 240 differ. The differences are the labels' glyphs, up to 2,025 pixels and 179 of 255 in a channel ([image](checks/button-group-diff.png): the page off, the upgraded page, and the differing pixels in red), with the boxes equal.
- **Why it is a problem.** The [report](../../site-fonts-1/site-fonts-report.md#a-race-in-the-comparison-with-the-upgraded-page) repairs this race and reads 1 of 300 pairs after the repair. Its two causes are the GitHub button's edge and boxes read during a full-page image; the group's labels are a third, which the redraw doesn't remove. The suite runs many files at once, as on GitHub's runners, and under that load a row finds the difference in both of its pairs often enough to fail a run.
- **Required property.** PL-3's, SR2's and the other comparison rows on Home fail only for a difference that the page in its state draws, at the load under which the suite runs.

### FN4's second page passes without a cache: `reviewer-3`, tier B

- **Current behavior.** FN4's row _"… and show none on a second page"_ opens `/roadmap/` after the first page and finds no frame with the indicator. The tests' server answers at once, so the second page's fonts load within 200 ms whether the browser has them or not. With the row's server giving no cache header (edit X1), the row passes in Chromium and in Firefox (_batch X1_ in [mutations.txt](checks/mutations.txt)). In WebKit it failed on another assertion, `reviewer-4`'s.
- **The property holds.** With every font file held 400 ms on the second page, a page with `max-age=600` shows no indicator in the three engines. Without the header, Chromium asks for the four files again and shows the indicator in 13 of 49 frames ([probe](probes/cache.ts.txt), _cache.ts 400_ in [probes.txt](checks/probes.txt)). Firefox and WebKit showed none there either.
- **Why it is a problem.** `RD-183` property 7: _"A page whose fonts are cached doesn't show it."_ The row is its witness, and it passes with nothing cached, so a fault that keeps the fonts out of the cache passes it.
- **Required property.** FN4's second page fails when its fonts aren't served from the browser's cache.

### FN4's second row fails on unchanged code when the engine is slow: `reviewer-4`, tier B

- **Current behavior.** The row waits for a frame with the indicator, then reads the accessibility tree, then lets the scripts in. Three local failures had no fault in what failed:
  - **WebKit, `/`, twice:** in the run of #767's witness and in batch F, whose edit acts only once the scripts have come, the first tree read was the page's and not _progressbar "Loading"_. The first frame with the indicator had come so late that the wait reached its 3 s limit before the read.
  - **Firefox, `/get-started/`, once:** in the run of #767's witness, the cached second page showed the indicator in frames at 350 ms, 383 ms and 418 ms.
- **Probe.** In WebKit, with the scripts and the text fonts held, the first frame is the first with the indicator: 211 ms to 346 ms with one load at a time, and up to 1,105 ms with six at once ([probe](probes/indicator-held-scripts.ts.txt)). The Firefox case wasn't reproduced: 24 cached second pages with six processes at once showed no indicator.
- **Why it is a problem.** Each failure is in a row that the unit adds, and each reads after the state that it reads has ended. The report says that _"a row that expects the upgrade during the wait first checks that it was there"_: this one checks that the indicator was there, not that the wait still is. With the cache off (`reviewer-3`'s X1), WebKit also read the second page's frames before any had drawn the page.
- **Required property.** FN4 fails only for the faults that it guards: it reads the tree and the upgrade while the wait lasts, and the second page after a frame has drawn it.

### The build's check of the icons reads a list kept by hand, and not the pages: `reviewer-5`, tier B

- **Current behavior.** `checkIcons` compares `readIconNames()` with `fonts.json`. That list is `PAGE_ICONS` and `ELEMENT_ICONS`, written by hand in `src/fonts/icons.ts`, with the roadmap's and the components' icons, which are read. With `sailing`, which the font doesn't hold, in place of `check` in Home's `ThemeControls.astro` (edit 17), the build passes. In Chromium, no row of `tests/rows` names the icon: 596 of 597 pass, and the one failure is `reviewer-2`'s race. CG4 reads the drawn icons of `/components/` pages only.
- **Why it is a problem.** `RD-183` property 3: _"A build fails when the pages name an icon that the committed font doesn't hold."_ Its _Why_ says that such an icon is drawn as its clipped name and that no row would see it, which is what happens here.
- **Why it is the architect's.** The plan's step 2 says _"The build compares the pages' list with the committed one"_, and the list in a shared module is how the plan builds it. The implementation follows the plan. Whether a list kept by hand meets the property is the architect's to say. Before this unit, the same list built Google's request, with the same gap.
- **Required property.** For the architect: what the build reads when it checks the icons that the pages name.

### The record's fault of HM1 changes nothing at the head: `reviewer-6`, tier C

- **Current behavior.** [faults.txt](../../site-fonts-1/probes/faults.txt) gives HM1's fault as removing `grid-row: 3;` from `.home-shapes` under 600px. At `415609e70`, HM1 passes with it in the three engines, with the site's fonts and with every font refused (batches L1b and L1c). The hero, the code card and the bar have explicit rows 4 to 6, so the room is placed in row 3 without it. The output that the record gives for that fault is the output of removing the room's size, `grid-template-rows: auto auto calc(112px + 24px)` to `auto auto auto`: the same three failures, with the same numbers, in the three engines (batch L1d).
- **Why it is a problem.** #767 property 2's witness is the review's reading of this record, and the report's table says that HM1 fails with this fault. The row is sound; the record names a fault that doesn't show it.
- **Required property.** Each fault in the record changes the drawing that its row reads, at the head that the record is for.

## Scope

- **Read:** the diff from `39354707a` to `415609e70`: `packages/site`, the fonts, `.gitattributes` and `.plan/`. Nothing in material-x or core changes.
- **CI:** `verify` run [50135939862](https://github.com/ausginer/material-x/actions/runs/50135939862), on `415609e70`, passed. Its `firefox` job passed each of the site's 16 files of rows, `fonts.node.test.ts` with 37 rows; its `webkit` job passed each, `fonts.node.test.ts` with 37 rows and 6 skipped, FN3's readings with scripts disabled.
- **Ran in slot f,** one engine at a time:
  - **the site's whole suite, unmutated, in Chromium:** 634 rows in 18 files passed ([output](checks/unmutated-chromium.txt));
  - **the mutations below**, in batches of edits whose rows don't overlap, each batch with one build, its rows in the three engines with one file at a time ([edits](probes/mutations.txt), [output](checks/mutations.txt));
  - **#767 property 1's witness** in the three engines, with the implementer's patch: no request to another origin was held in any engine. 596 of 597 rows passed in Chromium and in Firefox, and 590 with 6 skipped in WebKit; the failure in each is `reviewer-2`'s or `reviewer-4`'s ([output](checks/held-network.txt));
  - **the review's probes** on the clean build ([probes](probes/), [readings](checks/probes.txt)).
- **`just fonts`** at the head wrote 22 files and 97 icons, and the tree had no change after it: the committed files are what Google sends today (`RD-183` property 3).
- **Baselines.** No proposal exists, and none is owed: the unit changes nothing that a visual row draws, and #857 has no `record-baselines` label. No `baselines` pass ran.
- **Not covered:** Safari, a phone, a system whose fallback font isn't Arial, a forced-colours system outside the engines' emulation, and `refuseOtherOrigins`'s remaining user in `tests/snapshot.node.test.ts`, which isn't under `tests/rows`.

## What the readings show

- **No font moves a page (`RD-183` properties 4 to 6).** The six pages at the 23 widths, with every font file, the icons' included, answered 1 s after its request and then 5 s after it: nothing in `<main>`'s first 900px moves by more than 8px from the first frame that draws the page's text, in any engine. With 1 s, the first drawn frame is at 1.06 s to 2.97 s. With 5 s, it is at 3.02 s to 4.38 s with four or five loads at once; one load at a time, Firefox's `/` and navigation rail's page are at 3.02 s to 3.27 s. The navigation rail's page asks for a fifth file, and a sixth in WebKit, of other character sets, and nothing moves when they come ([probe](probes/widths.ts.txt)).
- **The pages' typefaces (`RD-183` property 2).** Each of the six pages at 412px and 1280px, once with the site's files and once with Google's two style sheets in place of them, as the head had them at `4f53bc042`: the same loaded faces in each engine, and equal images in Firefox and WebKit. In Chromium, two of the twelve pairs differ in 10 and 2 pixels by at most 2 of 255 ([probe](probes/images.ts.txt)).
- **The indicator in forced colours** is drawn in the system's text colour, before its upgrade and after, light and dark, in each engine's emulation ([Chromium](checks/forced-light-chromium-before.png), [Firefox](checks/forced-light-firefox-before.png), [WebKit](checks/forced-light-webkit-before.png), and the dark ones beside them).
- **The four points that the implementer asked to be read:**
  - **the six pages at the 23 widths:** above;
  - **`openPage`'s refusal of other origins:** no row of `tests/rows` asks for another origin in any engine, and the rows that refused origins themselves now get it from `openPage`. FN4's second rows open with `isCached` and refuse nothing; their pages asked for no other origin;
  - **`compareWithUpgraded`:** `reviewer-2`;
  - **the 200 ms timer:** `RD-183` property 7's 200 ms holds in the three engines, and edit 7 fails FN4 in each. On a busy engine the indicator comes later than 200 ms (`reviewer-4`), and never earlier in any reading.
- **Costs.** The clean build's Home is 59,883 bytes gzipped and `/spec/` 23,749, beside the report's 60,073 and 24,005, which were read on the build after the merge of `16b3ec282`.

## Mutations

Each fails the rows named in all three engines, unless the line says otherwise.

**Repeated in the three engines,** for each required property's mechanism, for those that engines implement differently, and the review's own:

| Edit | What it removes | Rows that fail |
| --- | --- | --- |
| 1 | the site's fonts: a link to Google's put back | FN1, both rows |
| 2 | the wait | FN2, its 10 rows |
| 3 | the rules' end at the limit | FN2, the 5 rows after the limit (batch G) |
| 4 | the limit | FN3 with scripts enabled, 6 rows; FN2 after the limit |
| 5 | the `<svg>` | FN4, 4 rows in WebKit; Chromium and Firefox pass, as the plan says, because only WebKit holds its frames back |
| 6 | `opacity: 0` | FN4, the 2 rows of the surface |
| 7 | the 200 ms | FN4, the 2 rows of the surface |
| 8 | a forced style read in core's `useShadowDOM` | FN4, the 2 rows of the motion; in WebKit, `/` failed on its tree before its scripts came (`reviewer-4`), and `/get-started/` on the rotation |
| 9 | the wait for each font to load or fail | FN5 |
| 10 | the check of the icons | FN6 |
| 11 | Roboto Mono's file | FN7; FN1's two rows and FN2's ten fail too, on the count of files |
| 12 | the indicator's `display: none` | FN8 |
| 13 | the document's sheets in the snapshot | FN9, both rows; FN10's first |
| 14, own | `role="progressbar"` | FN4, the 2 rows of the motion, on the tree |
| 15, own | `visibility: hidden`, with `opacity` kept | FN4, the 2 rows of the motion, on the tree |
| 16, own | the end of the wait leaves an attribute | the build: _"html: added data-fonts-ended"_ on each page (`RD-183` property 9; the snapshot runs in Chromium for every engine) |
| 17, own | an icon that the font lacks, in Home's markup | none: `reviewer-5` |
| X1, own | the cache of FN4's server | none in Chromium and Firefox: `reviewer-3` |

**#767 property 2's rows, whose layout the fonts decide,** repeated in Firefox and WebKit, with Chromium from the implementer's record: HM8, CP6, CC12's two, CC16, SP17 and PK12 fail as the record says. HM1's edit doesn't fail in any engine, `reviewer-6`, and the room's size removed fails HM1's three rows in each. The edit that breaks a choice's label, which the report gives as surviving CC12's row on such labels, fails CC12's five other rows in each engine, as the record found in Chromium.

**Read from the implementer's Chromium record and not repeated:** the second document sheet left out and the comparison with a sheet's given text removed, both FN10, because the snapshot is built in Chromium whichever engine reads it; the roots' first sheet left out, for the rows that compare with the upgraded page.

## Observed, and not a finding

- **An address with a fragment in WebKit.** The report reads a heading of `/spec/` 98px too low after the wait when the fonts come after 1.5 s, because WebKit scrolls to it in the fallback fonts. No property covers it, and the plan has it under _Not read_. It is the architect's to weigh.
