# #857, the site's own fonts and the wait for them: second recheck of the feature proof

**Files read at `a8174107f`**, the head of `repo/site-fonts-1` and of #857, which contains `main` at `06323d474`, in slot f. Written by the reviewer on 2026-12-20, on the coordinator's task, after the [recheck](feature-proof-recheck-claude.md) at `d2c33ac38`.

**Governing records:** #804 r9, #767 r4 and #860 r1, with [`repo:RD-183`](../../decisions/RD-183.md) and [`repo:RD-185`](../../decisions/RD-185.md) read at `8edff62dd`, where neither differs from `d2c33ac38` or the head; the [plan](../../site-fonts-1/site-fonts-plan.md), with [the ruling on the recheck](../../site-fonts-1/site-fonts-plan.md#the-ruling-on-the-recheck) (`cdbdabb94`), [the ruling on the remediation of the recheck](../../site-fonts-1/site-fonts-plan.md#the-ruling-on-the-remediation-of-the-recheck) (`f48b5aede`) and [the ruling on the end scroll](../../site-fonts-1/site-fonts-plan.md#the-ruling-on-the-end-scroll) (`8edff62dd`); the implementer's [report](../../site-fonts-1/site-fonts-report.md), its parts from [the remediation of the recheck](../../site-fonts-1/site-fonts-report.md#the-remediation-of-the-recheck) on, and its records [recheck-remediation.txt](../../site-fonts-1/checks/recheck-remediation.txt), [noscript-loader.txt](../../site-fonts-1/checks/noscript-loader.txt) and [end-scroll-removed.txt](../../site-fonts-1/checks/end-scroll-removed.txt).

**Verdict: not accepted at `a8174107f`, because `verify` fails on the head.** Run [50609332715](https://github.com/ausginer/material-x/actions/runs/50609332715) fails 5 rows in its `chromium` job, each a page with scripts disabled compared with its upgraded page, on the cards in the band of the page where the repair of `/roadmap/` displays its empty SVG (`recheck2-1`). The `firefox` and `webkit` jobs pass. Apart from that failure:

- the recheck's four findings are closed;
- FN3 reads the six pages in WebKit with scripts disabled, and the repair of `/roadmap/` holds the ruling's four properties in each reading made, except property 3 in CI's Chromium, which is `recheck2-1`;
- #860's rows pass without the end scroll in the three engines, and a return from another page keeps the restored place in Chromium and Firefox;
- the close icon of a failed copy's message draws its glyph in the three engines;
- step 2 holds in `icons.ts` and `icon-check.ts`, except a family name in another case (`recheck2-2`).

| Finding | Tier | Whose |
| --- | --- | --- |
| `recheck2-1`: in CI's Chromium, 5 rows find that a page with scripts disabled draws the cards in the band of `svg.page-loader` otherwise than the upgraded page; `verify` fails | A | the implementer; the architect if the ruling's form of the repair can't hold its property 3 in Chromium |
| `recheck2-2`: the check of the icons misses a rule that names the icon font's family in another case | B | the implementer |
| `recheck2-3`: the comment of #860's reload reading names the wait's scroll, which the head removes | C | the implementer |
| `recheck2-4`: the comment at the reader of the icons doesn't name a sheet whose text a script writes itself, which step 2 says it names | C | the implementer |

## The recheck's findings

- **`recheck-1`, closed.** `readIconContents` reads each sheet as nested blocks, skips strings and comments, and takes a declaration by its exact name. In one build with the review's edits ([edits](probes/recheck-2-mutations.txt), [output](checks/recheck-2-mutations.txt)):
  - O1a, a rule in the icon font that holds a nested `@media`, and O1b, one that holds a nested `&:hover`, fail the build and name `sailing` and `kayaking`;
  - O2, `place-content: center` in `[data-icon]::before`, is read as nothing: no line names `center`.
  - FN6's fixture has both cases, and its second row reads that `var(--icon)` is the only content that the message names.
- **`recheck-2`, closed as the ruling on the recheck amends step 2.** A Vite plugin of the check takes each sheet that the client's scripts import with `?inline` or `?raw`, and keeps those that an emitted chunk holds. In the same build:
  - O3, `surfing` in `picker.styles.css`, fails the build naming it;
  - O4, `skiing` in a sheet that `picker.ts` imports with `?raw`, fails it too.
  - FN6 names its fourth icon, `rowing`, from `icon-page.styles.css`, which the fixture's script imports with `?inline`, and passes on the head.
  - The recipe reads the same names: `just fonts` at the head wrote 22 files and 86 icons, and the tree didn't change. With O3 naming `sailing`, the build failed naming `sailing`, `just fonts` wrote 87 icons with `sailing`, and the build then passed.
- **`recheck-3`, closed by the ruling on the end scroll.** The wait's script has no scroll, no listener of the visitor's input or of `scroll`, and no state of them, and its comment doesn't name #860. #860's reload reading fails with the end scroll as at `d2c33ac38` (SCROLL) in Firefox, 910.5 against 410.5, and passes in Chromium. WebKit leaves the reading out. On the head it passes in Chromium and Firefox (batch B, CI's three jobs).
- **`recheck-4`, closed.** Each comparison row has `COMPARISON_TIMEOUT`, 120 s, and each later image compares only the keys that still differ. With RED, SR2's 8 rows fail on their images, naming the icons and the elements that hold them, under a load average of 5 to 17 on 12 cores:
  - Chromium in 2.1 s to 4.0 s;
  - Firefox in 3.4 s to 8.7 s;
  - WebKit in 4.0 s to 16.5 s.
- **The recheck's owed reading, FN3 in WebKit with scripts disabled, is made.** FN3 reads the six pages in WebKit with scripts disabled, and no comment leaves a page out. Its 12 rows pass in Chromium locally and in CI's three jobs. The repair is read below.

## `/roadmap/` in WebKit with scripts disabled: the ruling's four properties

1. **Each of the six pages draws a frame within 1 s.** FN3 passes in the three engines. With the `@media (scripting: none)` rule removed (NOSCRIPT), FN3 fails on `/roadmap/` in WebKit, _"expected Infinity to be less than 1000"_, and its other rows pass. Chromium and Firefox pass without the rule, because they draw the page without it (batch B).
2. **The repair is in the layout that every page shares.** The rule is in `chrome.styles.css`, which `Page.astro` imports, and each page under `src/pages` uses `Page`. Holds.
3. **With scripts disabled, it draws nothing that a visitor sees, adds nothing to the accessibility tree and takes no pointer event.** The review read `/roadmap/` once in each engine with every font held, with the repair and with a rule that hides the SVG ([probe](probes/recheck-2-roadmap.ts.txt), [output](checks/recheck-2-probes.txt)):
   - WebKit drew no frame without the repair, and drew its first contentful paint at 129 ms with it. The image at 1.5 s has the same bytes with the repair and without it, in each engine ([WebKit's](checks/recheck-2-webkit-roadmap-with.png));
   - the accessibility tree is the same, and has no image;
   - the SVG is 48px square in the middle of the window, with `pointer-events: none` and `aria-hidden="true"`. A point at its middle and at its corners hits the card and its paragraphs under it.

   The implementer's [record](../../site-fonts-1/checks/noscript-loader.txt) reads the six pages in a window 900px high in the three engines, with the same result. In a window as high as the page, as the comparison rows open a page, CI's Chromium draws some cards otherwise: `recheck2-1`.

4. **With scripts enabled, nothing changes.** FN4 and FN9, the rows of property 7, pass in Chromium locally and in CI's three jobs. Each comparison row of a page with its scripts held passes in CI's Chromium.

## #860 r1 without the end scroll

- **The rows.** Both readings pass in Chromium locally and in CI's `chromium` and `firefox` jobs. CI's `webkit` job passes the first and skips the reload reading, as #860 r1 says. Batch B read both in the three engines with SCROLL, as above.
- **No fault of the first reading is owed,** as the ruling's item 3 says. The review's own probe ([probe](probes/recheck-2-fragment.ts.txt), [output](checks/recheck-2-probes.txt)) opens `/spec/#group-foundations` at 1280px:
  - with the text fonts after 1.5 s, the heading is at 64 in the first frame after the wait and 500 ms later, and at 64 in a prompt load, in each engine, three times each;
  - **a return from another page,** which #860 r1 asks the review to read once in each engine: after a scroll of 500px up, Chromium and Firefox keep `scrollY` at 409 and 411. WebKit is at the heading, 64, as on a reload, so it restores no place and the first sentence holds there. The same three readings hold for a reload.
- **Not read:** a reload or a return whose text fonts come late, which #860 r1 leaves unread.

## #861's close icon (#850)

- **The font holds `close`.** `close` is in `UNNAMED_ICONS`, with a comment that names `src/spec/status.ts`, and `fonts.json` lists 86 icons. #850's two rows read `held` from `fonts.json` and pass in Chromium locally and in CI's three jobs.
- **The glyph draws in each engine.** The review's [probe](probes/recheck-2-close.ts.txt) opens `/spec/components/navigation-rail/` with the clipboard refused and presses a token. The close button's `mx-icon` draws `close` 24px wide in Chromium, Firefox and WebKit. With the icon font of `d2c33ac38`, which lacks `close`, served in its place, the same text is 120px wide, the name in letters ([WebKit with the committed font](checks/recheck-2-webkit-close-committed.png), [with that of `d2c33ac38`](checks/recheck-2-webkit-close-old-font.png)).
- **The row's fault is read from the record:** with `close` removed from the list and `just fonts` run again, the build passes and both rows fail on `held`. The rows read `fonts.json` in Node, so the engine doesn't change that fault.

## Step 2 against `icons.ts` and `icon-check.ts`

- **What the check reads:** each `.html` and `.css` file that the build wrote, before the snapshot, and each sheet that the client's scripts import as text, as the bundler writes it. Holds (O3, O4, FN6).
- **A rule in the icon font:** a rule whose own declarations, before and after its nested rules, name the family in `font-family` or in `font`. Holds for the nested cases (O1a, O1b) and for `font` (FN6), except a family name in another case (`recheck2-2`).
- **A content that the check can't read fails the build,** naming the content and `src/fonts/icons.ts`. Holds: `content: 'hiking' !important` (O5) fails it as _"the content \"hiking\"!important"_.
- **A dependency's published scripts aren't read,** and the list kept by hand has the icons of material-x's roots and the close button. Holds.
- **The comment at the reader** names two of the three exceptions of step 2's last item, and not a sheet whose text a script writes itself (`recheck2-4`). The plugin reads only modules whose id ends in `.css?inline` or `.css?raw`, so such a sheet isn't read, as step 2 allows.
- **FN6's ten faults** are read from the implementer's [record](../../site-fonts-1/checks/recheck-remediation.txt): the seven of the recheck, a style sheet in a script not read, a rule's declarations before a nested rule lost, and a property whose name ends in `content` read as `content`. The build doesn't depend on the engine.

## Findings

### In CI's Chromium, a page with scripts disabled draws the cards in the band of the empty SVG otherwise than the upgraded page: `recheck2-1`, tier A

- **Current behavior.** `verify` run 50609332715 on the head fails 5 rows in its `chromium` job ([output](checks/recheck-2-comparison.txt)). Each compares a page with scripts disabled (`off`) with its upgraded page, and finds no box that differs and images that do:
  - SR2, `/` at 599px: `mx-link-card` #2 and #3, `mx-slider #0` and `mx-icon #21`, which are in those cards;
  - SR2, `/` at 1280px, and PL-3, `/` at 1280px: `mx-link-card` #2 and #3, and `mx-icon #21`;
  - PL-3, `/` at 800px: `mx-link-card #3` and `mx-icon #21`;
  - CG1, `/components/` at 599px: `mx-link-card #16`.

  Each row of the same pages with the scripts held passed, and `verify` passed on `5c64f8214`, before the repair. The rows open both pages in a window as high as the upgraded page (#876), so `svg.page-loader`, which the repair displays with scripts disabled, is fixed in the middle of the page. In the review's reading of those pages in Chromium ([probe](probes/recheck-2-under-loader.ts.txt)), the SVG's 48px band crosses one row of cards in each case, and each key that CI names is in that row: cards #0 to #3 of `/` at 1280px, #2 and #3 at 599px and 800px, and #15 and #16 of `/components/` at 599px. That the SVG causes the difference is the review's inference from that place; CI keeps no images.

- **Not reproduced locally.** The 5 rows passed in the review's Chromium run of the site's whole suite and in a run of the comparison rows of the three files after a fresh build. The review's [probe](probes/recheck-2-comparison.ts.txt) compared the four pages 16 times each as built, 4 times in one process and 3 times in each of 4 processes at once, and found no key that differs, with the SVG displayed or hidden.
- **Why it is a problem.** The ruling's property 3 says that each page that draws without the repair has the same image with it, in each engine. PL-3, SR2 and CG1 read that a page with scripts disabled draws as its upgraded page does (`repo:RD-143`), and they fail where the repair's element is. Nothing is accepted or proposed for merging until `verify` passes on its head.
- **Required property.** With scripts disabled, the repair changes no image that the comparison rows read, in each engine and in CI, and `verify` passes on the head. If the ruling's form, an element fixed in the middle of the window, can't hold property 3 in Chromium, the architect states which form holds.

### The check of the icons misses a rule that names the icon font's family in another case: `recheck2-2`, tier B

- **Current behavior.** `readRuleContents` takes a rule as in the icon font when a `font-family` or `font` value includes `Material Symbols`, in that case (`src/fonts/icons.ts` line 62). With O6 alone, a rule with `content: 'canoe'` and `font-family: 'material symbols outlined'` in `spec.styles.css`, the build passes. Its CSS holds `.review-lower:before{content:"canoe";font-family:material symbols outlined}`, and `fonts.json` doesn't list `canoe` ([output](checks/recheck-2-mutations.txt)). A browser matches a family name in any case: the text `close` in `'material symbols outlined'` draws the 25px glyph, as in the family as the site writes it, in Chromium, Firefox and WebKit ([probe](probes/recheck-2-family-case.ts.txt), [output](checks/recheck-2-probes.txt)).
- **Why it is a problem.** Step 2: _"A rule in the icon font is a rule whose own declarations name the icon font's family, in `font-family` or in the `font` shorthand."_ Such a rule names the family, draws its `content` in the icon font, and a page that names an icon that the font lacks passes the build, which `RD-183` property 3 rules out. The check had the same case at `d2c33ac38`, and the recheck didn't read it. No source of the site writes the family in another case today.
- **Required property.** The check takes a rule as in the icon font when its own declarations name the family in any case in which a browser matches it.

### The comment of #860's reload reading names the wait's scroll, which the head removes: `recheck2-3`, tier C

- **Current behavior.** `tests/rows/fonts.node.test.ts` line 954: _"On such a reload, WebKit scrolls to the heading with the wait's scroll and without it, so it restores no place that the reading could compare."_ The head has no wait's scroll.
- **Why it is a problem.** #860 r1 asks for a comment that says why the reading leaves WebKit out. The reason holds, but a reader of the head looks for a scroll that the code no longer has.
- **Required property.** The comment says why the reading leaves WebKit out in terms of the code that the head has.

### The comment at the reader of the icons doesn't name a sheet whose text a script writes itself: `recheck2-4`, tier C

- **Current behavior.** The comment of `readIconNames` in `src/fonts/icons.ts`: _"A new way in the HTML, and a rule that takes the family from a custom property or from an ancestor, are read here by the change that adds them"_.
- **Why it is a problem.** Step 2's last item, as the ruling on the recheck amends it, lists three cases that the check reads only in the change that adds them, the third being _"a sheet whose text a script writes itself instead of importing a style sheet"_, and says _"A comment at the code that reads the names says so."_ A developer who adds such a sheet reads in the comment that a new way in a style sheet fails the check, and it doesn't.
- **Required property.** The comment at the code that reads the names names each case of step 2's last item.

## Scope

- **Read:** the diff from `d2c33ac38` to `a8174107f` in `packages/site` and `.plan/`, apart from what the merges of `9b7c00b69` and `5c64f8214` brought from `main`, and the merges' changes to the unit's files: `icons.ts`, the font, `spec-page.node.test.ts`'s #850 rows, and `tests/support/snapshot.ts` with #876.
- **CI:** `verify` run [50609332715](https://github.com/ausginer/material-x/actions/runs/50609332715), on `a8174107f`, failed (`recheck2-1`). Its `firefox` job passed each of the site's files of rows, `fonts.node.test.ts` with 40 rows, and `spec-page.node.test.ts`, `home.node.test.ts`, `snapshot.node.test.ts` and `components.node.test.ts`. Its `webkit` job passed each, `fonts.node.test.ts` with 39 rows and 1 skipped, #860's reload reading. Its `chromium` job failed the 5 rows above and passed the rest, `fonts.node.test.ts` and `spec-page.node.test.ts` included.
- **Ran in slot f,** one engine at a time, with other slots' runs on the same machine, at a load average of 5 to 20 on 12 cores:
  - the site's whole suite in Chromium, unmutated: 693 rows in 20 files pass;
  - batch B in the three engines;
  - the review's edits of the check, built once, and the recipe;
  - the review's probes of the fragment, `/roadmap/`, the close icon and the family's case in the three engines, and of the comparison in Chromium;
  - the comparison rows of three files in Chromium, after a fresh build.
- **Baselines.** No proposal exists and none is owed: the unit changes no row of `material-x`'s visual layer, the site has no visual rows, and #857 has no `record-baselines` label. No `baselines` pass ran.
- **Not covered:** Safari, a phone, Firefox and WebKit's whole suites locally, which CI ran, a reload or a return with the text fonts late, and the 23 widths of #804's evidence, which the proof read at `415609e70`.

## Mutations

**Repeated in the three engines,** for what the remediation changed ([edits](probes/recheck-2-mutations.txt), [output](checks/recheck-2-mutations.txt)):

| Edit | What it removes | Rows that fail |
| --- | --- | --- |
| NOSCRIPT | the repair of `/roadmap/` with scripts disabled | FN3's `/roadmap/` with scripts disabled, in WebKit; Chromium and Firefox draw the page without it |
| SCROLL | the head's wait, replaced by the end scroll's first form of `d2c33ac38` | #860's reload reading in Firefox; Chromium keeps its place; WebKit leaves the reading out |
| RED, own | an image that differs with equal boxes | SR2's 8 rows on their images in each engine, within 2.1 s to 16.5 s (`recheck-4`) |
| the icon font of `d2c33ac38`, own probe | `close` in the font | the close icon draws its name, 120px wide, in place of the 24px glyph, in each engine |

**Built once,** because the build doesn't depend on the engine: O1a to O6, the recipe, and O6 alone (`recheck-1`, `recheck-2`, `recheck2-2`).

**Read from the records and not repeated:** FN6's ten faults and #850's fault of the close icon, from the implementer's [record](../../site-fonts-1/checks/recheck-remediation.txt) and [report](../../site-fonts-1/site-fonts-report.md); the recheck's batches at `d2c33ac38` for the mechanisms that the remediation didn't change: X1, 14, 8, `font-display: block`, C838 and ROOTS; and the proof's batches at `415609e70` that the recheck read from them.
