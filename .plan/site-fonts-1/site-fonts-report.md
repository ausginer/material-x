# The site's own fonts and the wait for them: the implementer's report

The implementer's report for #804 r5 and #767 r4, on `repo/site-fonts-1`, against [`repo:RD-183`](../decisions/RD-183.md), [`repo:RD-185`](../decisions/RD-185.md) and the [plan](site-fonts-plan.md). The branch merged `origin/main` at `16b3ec282`, which has #743 and #794, again at `39354707a`, at `7850fc2e6`, which has #839, #844 and #856, and at `7b7887074`, which has #862, #864 and #865. The remediation of the feature proof ([review](../reviews/site-fonts-1/feature-proof-claude.md)) and #860 r0 are in _The remediation_, and that of its [recheck](../reviews/site-fonts-1/feature-proof-recheck-claude.md), after the merge of `dd67946eb`, in _The remediation of the recheck_. The unit implements all the properties of both decisions, except the one reading in _What is open_.

## What was built

- **The recipe,** `just fonts` in `packages/site`. It writes `fonts/`: 21 text files, the icon font, and `fonts.json` with the rules' descriptors and the icons that the font holds. Google sends the same axes and files as the plan read. It builds the site and reads the built pages, and it goes on after a build that the check of the icons failed. The built pages name 85 icons.
- **The check of the icons,** an integration that reads the built pages' HTML and CSS when the build is done. The build fails and names the icon and the recipe when the font lacks one, and names the content when a rule in the icon font has one that it can't read.
- **The head:** four preloads, the fonts' rules, and the wait as a part of the one inline script.
- **The indicator,** first in the body, and the document's sheets in the snapshot.
- **The rows,** `fonts.node.test.ts` with FN1 to FN10, and #860's row.

### Choices that the plan left to the implementer

- **The 200 ms are a timer of the wait's script,** and not an animation in the style sheet. CG3 allows no finite animation on a page's load.
- **A small integration copies the licences** into the built site beside the files, because the bundler emits no file that nothing uses.
- **The icons that no built page names** are the one list kept by hand, in `src/fonts/icons.ts`: those of the elements' own roots in states that a page may not show, such as a checked checkbox, and since #861 the close button of a failed copy's message, which a script adds.

## Costs

Against a build of `main` at `16b3ec282`, over 112 pages, gzipped at level 9:

| What | Before | After | Growth |
| --- | --- | --- | --- |
| Home's HTML | 53,827 | 60,073 | 6,246 bytes |
| `/spec/`'s HTML | 17,752 | 24,005 | 6,253 bytes |
| A page's HTML, least, median and most |  |  | 6,011, 6,244 and 6,357 bytes |
| All scripts | 92,544 | 92,822 | 278 bytes |

A first visit loads the same four font files from the site as it loaded from Google: Roboto 43,136 bytes, Roboto Flex 84,764, Roboto Mono 12,680 and the icons 13,704, and 12,772 since the font holds only the 85 icons that the built pages name. The icon font is under the plan's limit of 20 kB. The new rows take 82 s in Chromium, 97 s in Firefox and 93 s in WebKit, counted one after another. The time that the snapshot takes wasn't compared.

## Witnesses

- **FN1 to FN10 pass in Chromium, Firefox and WebKit.** With scripts disabled, FN3 leaves WebKit out, as #804 says.
- **Each fault of the plan's table fails its row,** in Chromium, and the `<svg>`'s in WebKit ([output](checks/witnesses.txt), [faults](probes/faults.txt)). With the wait removed, the navigation rail's page moves by 20px at 700px.
- **#767's property 1 holds.** With every request to another origin held, all 597 rows of `tests/rows` pass in Chromium and in Firefox, and 591 in WebKit, where FN3's six are left out ([probe](probes/held-network.txt)). No request was held. In a first run, CG3 timed out in WebKit, because the load event waited for the images of the spec's copy. `openPage` now refuses other origins, so the rows that did it themselves no longer do, but for `spec-page.node.test.ts`, whose code #839 changes.
- **After the merge of `39354707a`,** the site's whole suite passes in Chromium: 634 rows. **After the merge of `7850fc2e6` and the remediation,** 645 rows, and 667 after the merge of `7b7887074`; `fonts.node.test.ts` passes in Firefox, and in WebKit with FN3's six left out.

## The rows whose font changed (#767, property 2)

The rows that refused Google's fonts read their layout in Arial, and read it in Roboto, Roboto Flex and Roboto Mono now. **No row's number or width changed.** The rows of `chrome`, `roadmap`, `scheme` and `search` loaded Google's fonts, and read the same typefaces as before.

| Rows | What they read | Fails with |
| --- | --- | --- |
| HM1, the page that arrives in parts | the first screen's places | no row kept for the shape row's room |
| HM8 and CP6 | the tiles' columns and whole previews | one column less; a rail at its own size |
| PK12, the frames of the bar | the bar's controls | the controls displayed before their script has run |
| CC12 | the page's width, the choices in reach, the focus indicator | a row of choices without its own scroll |
| CC16 | the width of sliders and progress indicators | no width of their own in a preview |
| SP17 | a wide table's own scroll | the table without it |
| CC4 and SP11 | the sections' places, the columns | no fault was run |
| PL-3, CG1, SR2, RM10 and SP16 | boxes and images against the upgraded page | the first sheet of each root left out of the snapshot |

- **HM1 and PK12 leave out the frames of the wait,** which draw nothing of the page. PK7 reads the first frame's surface, which is now often the wait's, and that is the theme's surface too.
- **CC12's row on a label that breaks doesn't fail** when the group loses its `max-content` width, nor when each choice is 72px wide. It is the same in a build of `main` ([probe](probes/choice-labels.ts.txt)), so this unit didn't cause it.

## A race in the comparison with the upgraded page

This unit made an old race frequent, so its repair is here. `compareWithUpgraded` found a difference on Home in 18 of 120 pairs of pages, against 1 of 120 before this unit. Two things caused it:

- Chromium sometimes draws the edge of the upgraded GitHub button with colours that differ by up to 2 of 255. The upgraded page now draws itself anew before its image, after which 160 of 160 were equal.
- In 4 pairs all the boxes differed. They were read while a full-page image was taken, which changes the window's height. They are read before it now. That this was the cause is an inference: the difference didn't come back.

With both, 1 of 300 pairs differs ([probe](probes/upgraded-comparison.ts.txt)). The images are still compared exactly. Under the suite's load it was more; _The remediation_ has the repair.

## An address with a fragment

The [probe](probes/fragment.ts.txt) read a heading of `/spec/` and one of the navigation rail's page, with the fonts after 1.5 s and after 5 s. When the wait ends, the heading is in the window, at the place that a prompt load gives it to within 3px, in all but one case. In WebKit, on `/spec/` with the fonts after 1.5 s, it was 98px too low and stayed there, because WebKit scrolls to it in the fallback fonts. The wait now scrolls to it again (#860, in _The remediation_).

## The remediation

The [review](../reviews/site-fonts-1/feature-proof-claude.md) found six faults at `415609e70`; the plan's ruling on it amended steps 1 and 2 and FN6. The runs are in [checks/remediation-witnesses.txt](checks/remediation-witnesses.txt), and the faults in [probes/faults.txt](probes/faults.txt).

- **`reviewer-1`:** with scripts disabled, FN3 waits up to 1 s after the first contentful paint for the heading to be drawn. Firefox counts that paint a little before it draws the heading. `font-display: block` still fails FN3's six rows in Chromium.
- **`reviewer-2`:** `compareWithUpgraded` counts a key only when it differs in three images of the same pair, and again in a second pair. Under the load of 5 processes, the comparison of Home found no difference in 1,440 comparisons, against 3 of 240 before it ([probe](probes/upgraded-comparison-repeat.ts.txt)). The difference was a raster of a label's glyphs that Chromium draws otherwise in one image and not in the next of the same page: the boxes, the fonts and the state were equal.
- **`reviewer-3`:** FN4's second page counts the text fonts that the server sends. It fails with the cache header removed (X1): 6 in place of 3.
- **`reviewer-4`:** FN4 reads the tree only while the wait still runs, and reads the page again, up to three times, when the wait ended first. The second page's text fonts come after 400 ms, so the page waits for them only when they aren't cached.
- **`reviewer-5`:** the check is the plan's amended step 2. It reads `mx-icon`'s text and `data-icon` in the HTML, and the string contents of rules with the icon font in the CSS and in `<style>`. FN6 builds [a fixture page](../../packages/site/tests/fixture/icon-page.astro) that names three icons that the font lacks, one in each way, and a rule whose content is `var(--icon)`. Each of the six faults of the check fails FN6. With `sailing` in place of `check` in `ThemeControls.astro`, the build fails, `just fonts` writes a font with `sailing`, and the build passes.
- **`reviewer-6`:** HM1's fault is now the room's size, `auto auto auto` in place of `auto auto calc(112px + 24px)`. It fails HM1's three rows.
- **#767 property 3 (#838, Amendment 1, item 2):** #838's rows in `spec-page.node.test.ts` open their pages with `openSpec`, which waits for the fonts, and no longer with their own `openWithFonts`. With `spec.styles.css` of `c71a1d9f7`, the rows fail on both pages at 320px, 600px and 840px.
- **#860:** when the wait ends, it scrolls the fragment's target into view again, unless the visitor has scrolled, touched, clicked or pressed a key during the wait. #860's row opens `/spec/` at a heading below the first screen with the text fonts after 1.5 s, and reads the heading at the place of a prompt load, to within 3px, in the first frame after the wait and 500 ms later. It passes in Chromium and WebKit; with the scroll removed it fails in WebKit, 98px too low. The row doesn't record each frame with `withPage`: its reads of the layout in every frame keep WebKit from showing the fault.

### A gap in plan step 2 and FN6, for the architect

The owner chose the check that reads the three ways to name an icon above, and that also fails when a rule in the icon font has a content that is neither a string nor `attr(data-icon)`. A new way to name an icon in CSS then fails the build instead of passing. Plan step 2 and FN6 don't say what the check does with such a content, and FN6 didn't name an icon through a CSS string. The architect rules on both in the recheck.

**Answered** by [the ruling on what the check reads](site-fonts-plan.md#the-ruling-on-what-the-check-reads) at `c533acb53`, and implemented on #804 r8, #767 r4 and #860 r0. Step 2 reads the three ways, and a rule in the icon font whose `content` is neither a string nor `attr(data-icon)` fails the build. A rule in the icon font is one whose own declarations name the family in `font-family` or in the `font` shorthand. The check read `font-family` alone, so a rule that named the family in `font` escaped it. It reads both now. FN6's rule with `content: var(--icon)` names the family in `font`, and the comment at `readIconNames` says that a new way in the HTML, and a rule that takes the family from a custom property or from an ancestor, are read by the change that adds them.

- **FN6 fails with the new fault,** _a rule that names the family in `font` not read_: the message names the three icons and not `var(--icon)` ([output](checks/remediation-witnesses.txt), [faults](probes/faults.txt)). `fonts.node.test.ts` passes in Chromium, 39 rows, on a fresh build of the site.
- **FN3 is unchanged.** #866 (#858) hadn't merged when this started, so FN3 still leaves WebKit out with scripts disabled, as _What is open_ says.

## The remediation of the recheck

On #804 r9, #767 r4 and #860 r1, with the decisions at `cdbdabb94`, the [recheck](../reviews/site-fonts-1/feature-proof-recheck-claude.md) at `ae9a82095` and [the ruling on the recheck](site-fonts-plan.md#the-ruling-on-the-recheck). The branch merged `origin/main` at `dd67946eb`, which has #866 at `7037f6bd5`, #841 and #870. The readings are in [checks/recheck-remediation.txt](checks/recheck-remediation.txt), and the edits in [probes/recheck-check-edits.txt](probes/recheck-check-edits.txt).

### `recheck-3`: the place that the browser restores

- **When the wait ends, the fragment's target goes back to the place in the window where the browser's last scroll during the wait left it.** That scroll is the browser's scroll to the target, or its restore of the visitor's place on a reload or a return. The end of the wait moves nothing when the visitor has scrolled, touched, clicked or pressed a key, as before, or when `scrollY` has changed since the last scroll event of the wait.
- **The last condition is for Chromium.** Chromium restores the place again at the `load` event, after the fonts. The first form of the repair had no such condition, and on a reload whose fonts came after 1.5 s it moved Chromium from 457 to 506. Without the end's scroll Chromium kept 456, and with the condition it keeps 456.
- **Both sentences of #860's property hold in each engine that the [probe](probes/recheck-fragment.ts.txt) read, on `/spec/` at 1280px:**

  | Load | Chromium | Firefox | WebKit |
  | --- | --- | --- | --- |
  | the fonts after 1.5 s | the heading at 353, as prompt | 355, prompt 352 | 353, as prompt |
  | the wheel or Home during the wait | not undone | not undone | not undone |
  | a reload or a return after a scroll of 500px up | keeps 457 | keeps 422 | at the heading, 353 |
  | the same reload, the fonts after 1.5 s | keeps 456 | keeps 422 | at the heading, 353 |

  WebKit scrolls to the heading on a reload and a return, with the end's scroll and without it, so it restores no place, and the first sentence holds there. Firefox's late reload ended its wait at once: it kept the fonts in memory although the server held their requests ([output](checks/recheck-remediation.txt)). So a late reload is read in Chromium and WebKit only.

- **#860's row has a second reading,** _"should keep the place that the browser restores when the page at that address is reloaded"_. It waits until the browser has scrolled to the heading, turns the wheel up by 500px, reloads, and compares `scrollY` after the wait with `scrollY` before the reload, to within 3px. It leaves WebKit out, and a comment says why. It fails in Firefox with the end of the wait at `ae9a82095`: 921.5 against 421.5. It passes in Chromium and Firefox.
- **The row's first form timed out once in the whole suite in Chromium.** It turned the wheel without waiting for the browser's scroll to the heading. The inference is that the wheel came first, at `scrollY` 0, where it scrolls nothing, so the row waited for its scroll until the limit. In a [probe](probes/recheck-reload-steps.ts.txt) of its steps, 40 of 40 repeats passed. The row now waits until the page is at the heading, and each wait has its own limit of 5 s.
- **Observed, for the review: on the merged head, #860's first reading passes in WebKit without the end's scroll.** WebKit now scrolls to the heading again at the `load` event, after the fonts ([probe](probes/recheck-fragment-control.ts.txt)). At `d2c33ac38`, the recheck's S860 failed that reading in WebKit, 98px too low. So no engine fails the first reading without the end's scroll on this head. The scroll stays, because #860 asks for the place however late the fonts come, and the `load` event can come before them. Why WebKit's behaviour changed wasn't read.

### `recheck-1`: a rule that holds a nested rule, and properties that aren't `content`

- **The check reads each style sheet as blocks.** A rule's own declarations are those outside the rules nested in it, before and after them. A declaration is `content`, `font-family` or `font` by its exact name. Strings and comments are skipped as the CSS syntax has them.
- **The review's edits** ([output](checks/recheck-remediation.txt)): O1a, a nested `@media`, and O1b, a nested `&:hover`, fail the build and name `sailing` and `kayaking`. O2, `place-content: center`, passes. The site passes.
- **FN6's fixture page has both cases now.** The rule of `surfing` holds a nested `@media` after its declarations, and the rule of `var(--icon)` has `place-content: center`. FN6's second row reads that `var(--icon)` is the only content that the message names.

### `recheck-2`: a style sheet that the build writes into a script

- **A Vite plugin of the check's integration takes each style sheet that the site's code imports as text,** with `?inline` or `?raw`, as the client's build writes it. Vite writes such a module as `export default "<the sheet>"`, and the plugin takes that string. It keeps only the sheets that an emitted script holds, by the modules of each chunk. The check reads them as it reads an emitted sheet. The picker imports three: its two and material-x's `shape/cookie-9-sided.css`, which the site's own code imports. The styles of material-x's elements are in their own scripts, which import no sheet, and aren't read.
- **The recipe takes the names from the check's reading.** The plugin reads the sheets during the build, and `dist` doesn't hold them as sheets. So the build writes its reading to the file that `SITE_ICON_READING` names, before the check, and `just fonts` runs `MX_SNAPSHOT=off SITE_ICON_READING=.astro/icon-reading.json astro build` and then `write-fonts.ts` with that file. It removes the file first, so a build that stops before the check leaves none. The recipe and the check still read the same build with the same code.
- **FN6's fixture page names a fourth icon,** `rowing`, in `icon-page.styles.css`, which its script imports with `?inline` and adopts. The message names the four icons.
- **The review's O3,** `sailing` in `picker.styles.css`, fails the build naming `sailing`. `just fonts` then wrote a font with 86 icons, and the build passed. At the head, `just fonts` wrote 22 files and 85 icons, and the tree didn't change.
- **Each of FN6's faults fails FN6,** each with a build of the fixture page of its own: the seven of the recheck, and three new ones: a style sheet in a script not read, a rule's declarations before a nested rule lost, and a property whose name ends in `content` read as `content`.

### `recheck-4`: a comparison row with a difference in an image

- **A row with a difference takes six images in two pairs,** and with RED, Home's rows took 21 s to 27.5 s in WebKit under a load of 29 on 12 cores. The recheck's load was up to 64, so the 30 s limit came first.
- **Each row that compares a page with its upgraded page has a limit of 120 s,** `COMPARISON_TIMEOUT` in `tests/support/snapshot.ts`, with the reason at it: SR2, PL-3 on the site and on the fixture, RM10, and SP16, which had 120 s already. The components' rows keep their 180 s.
- **Each later image compares only the keys that still differ,** and the second pair only the keys of the first.
- **One image in the second pair was tried and isn't committed.** It took Home's rows to 12.4 s to 15.4 s at about the same load, but the whole suite in Chromium then failed SR2 on `mx-connected-button-group #0`. A [trace](probes/comparison-trace.txt) of 1,440 comparisons under 5 processes found that key in all three images of a first pair 8 times, twice with `mx-switch #0`. So Chromium also draws the button group in one of two rasters for a page's life, and the second pair is what tells it from a real difference. With one image there, the raster of one image can confirm it.
- **With RED, SR2's 8 rows fail on their images,** naming the icons and the elements that hold them: in WebKit in 2.3 s to 6.6 s, and in Firefox in 2.2 s to 4.5 s, under a load of about 2 to 7. A load like the recheck's wasn't read again.

### FN3 in WebKit with scripts disabled

- **FN3 reads the six pages in WebKit with scripts disabled,** but `/roadmap/`, and the comment names why. #866 merged before this unit, so this unit makes the reading.
- **`/roadmap/` draws no frame in WebKit while its fonts are held,** in 3 of 3 runs. The other five pages drew within 205 ms. It isn't #858's cause: `/roadmap/` still draws nothing with `anchor()`, `anchor-size()` and `position-try-fallbacks` taken out ([probe](probes/roadmap-first-paint.ts.txt)). It draws when any one of these rules is removed: the font variables of `:root`, `body`'s `font-family`, `code`'s `font-family`, or `.page-loader { display: none }`. The inference: WebKit doesn't count text whose web font is still loading as content, and each text of `/roadmap/` is in a web font, as plan item 1 read for the wait.
- **The owner chose on 2026-12-19** that FN3 leaves `/roadmap/` out in WebKit, and that the architect rules on a repair, with this candidate.
- **A candidate, not committed:** with scripts disabled, the empty `<svg class="page-loader">` stays displayed, fixed in the middle of the window, with `pointer-events: none`, and `mx-loading-indicator` stays under `display: none`. A [probe](probes/candidate-svg.ts.txt) added it to the served pages in two forms, `@media (scripting: none)` and a `<noscript><style>` in the head:
  - WebKit drew `/roadmap/` at 83 ms in both forms;
  - in Chromium, Firefox and WebKit, each of the six pages drew the same image as built, and the element in the middle of the window didn't change;
  - `(scripting: none)` matched in each engine with scripts disabled. With scripts enabled, the svg wasn't displayed after the wait.

### Verification

- The site's whole suite in Chromium: 668 rows pass before the merge of `06323d474`, and 693 after it. `fonts.node.test.ts`'s FN3 and #860 pass in Firefox, 14 rows, and in WebKit, 12 rows.
- `just fmt`, `just lint` and `just typecheck` in `packages/site` on the changed files. ESLint reports that it ignores `tests/fixture/icon-page.styles.css`, which no configuration covers. `icon-page.astro` has no formatter.
- Not run: the other engines' whole suites, which CI runs.

### #861 (#850)

- **The branch merged `origin/main` again at `06323d474`,** which has #861, #867, #875 and #876. #861's copy message has a close button whose `close` icon a script adds, so no built page names it. `close` is in the hand-kept list of `src/fonts/icons.ts`, and `just fonts` wrote a font with 86 icons, 12,752 bytes. The build without the new font failed its check, naming `close`.
- **#850's two rows in `spec-page.node.test.ts` read whether the site's icon font holds the close button's icon,** from `fonts.json`, and no longer read Google's request, which this unit removed.
- **Fault:** with `close` removed from the list and `just fonts` run again, the build passes and both rows fail: `held` is false. A `fonts.json` without `close` alone fails the build's check before any row runs.
- **#876 changed `compareWithUpgraded` on `main`:** both pages open in a window as high as the upgraded page, and each image is of that window. The merge keeps that, and this unit's three images in each pair. The boxes are read once before the images, which no longer change the window's height. The comment of the second pair now names WebKit's variant alone, since the button group's raster was read with full-page images, before #876. With RED, SR2's 8 rows fail on their images in Chromium, in 2.0 s to 3.9 s.
- **After the merge,** the site's whole suite passes in Chromium: 693 rows in 20 files.

## The ruling on the remediation

On #804 r9, #767 r4 and #860 r1, with the decisions at `f48b5aede`, and [the ruling on the remediation of the recheck](site-fonts-plan.md#the-ruling-on-the-remediation-of-the-recheck).

### `/roadmap/` in WebKit with scripts disabled

- **With scripts disabled, the empty `svg.page-loader` stays displayed,** fixed in the middle of the window, with `pointer-events: none`, by a rule under `@media (scripting: none)` in `chrome.styles.css`, the layout's sheet that every page has. The indicator stays under `display: none`. The rules of the wait and of the repair share the element's place, and the comment at the element in `Page.astro` names both uses.
- **FN3 reads the six pages in WebKit with scripts disabled,** and the comment that left `/roadmap/` out is gone. FN8 reads that the indicator isn't displayed, since the empty SVG beside it is.
- **Fault:** with the rule removed, FN3 fails on `/roadmap/` in WebKit, `expected Infinity to be less than 1000`, and its other 11 rows pass ([output](checks/noscript-loader.txt)).
- **On the final form, with scripts disabled and every font held** ([probe](probes/noscript-loader.ts.txt), [output](checks/noscript-loader.txt)): in Chromium, Firefox and WebKit, each page that draws without the repair has the same image with it, the same accessibility tree and the same element in the middle of the window. In WebKit, `/roadmap/` drew no frame without the repair, and its first contentful paint was at 82 ms with it. Each of the six pages drew within 476 ms in each engine.
- **With scripts enabled, nothing changes:** the site's whole suite passes in Chromium, FN4 and FN9 included.

### #860: the end scroll stays, because the probe doesn't confirm #858

- **The [probe](probes/scroll-cause.sh.txt) doesn't confirm #858 as the cause of the fault that the scroll repaired** ([output](checks/scroll-cause.txt)). With the end scroll removed, WebKit puts the heading at its place with material-x's style files as on the head, and also with the six style files that #866 changed at their text before #866. The built tooltip shows which form each build had. In both forms, #860's first row passes in WebKit, and the [reading](probes/scroll-cause.ts.txt) puts the heading at 64 or 65 with the text fonts after 1.5 s, against 64 with them at once, in 3 of 3 repeats. The ruling expected the heading about 98px too low before #866.
- **So the ruling's _Stop and ask_ applies, and the scroll stays.** The code and #860's row are as at `f48b5aede`. The fault that the recheck's S860 read at `d2c33ac38` has another cause, or no longer appears for a reason other than #866, which this unit didn't read.

### #860: the end scroll goes, on the ruling on the end scroll

On [the ruling on the end scroll](site-fonts-plan.md#the-ruling-on-the-end-scroll), with the decisions at `8edff62dd`.

- **The wait's script has no scroll at its end,** and none of what only the scroll used: the listeners of the visitor's input and of `scroll`, and their state. It has the form that it had before #860, and its comment no longer names #860.
- **#860's row is unchanged.** On the final form, `fonts.node.test.ts` passes in Firefox, 40 rows, and in WebKit, 39 rows, with #860's reload reading skipped there as before. The site's whole suite passes in Chromium, 693 rows ([output](checks/end-scroll-removed.txt)).
- **#860's rows pass with the scroll and without it.** With the scroll, as at `7c67ab13a`: the whole suite in Chromium, and `fonts.node.test.ts` in WebKit, as _Verification_ below says. Without it: the readings above. So no fault of the row is shown for the removal, as the ruling's item 3 says: the first reading fails only when WebKit keeps a scroll made in the fallback fonts again.

### Verification

- The site's whole suite in Chromium: 693 rows in 20 files pass. `fonts.node.test.ts` in WebKit: 39 rows pass, and the reload reading of #860 is skipped there, as before.
- `just fmt`, `just lint` and `just typecheck` in `packages/site` on the changed files. ESLint reports that it ignores `chrome.styles.css`, which no configuration covers. `Page.astro` has no formatter.
- Not run: the other engines' whole suites, which CI runs.

## The remediation of the second recheck

On #804 r9, #767 r4 and #860 r1, with the decisions at `8edff62dd`, and the [second recheck](../reviews/site-fonts-1/feature-proof-recheck-2-claude.md) at `a8174107f`. The readings are in [checks/recheck-2-remediation.txt](checks/recheck-2-remediation.txt).

### `recheck2-1`: the cards under the empty SVG in Chromium

- **With scripts disabled, the empty `svg.page-loader` is displayed and `visibility: hidden`,** in place of `pointer-events: none`. It keeps the ruling's form: displayed, fixed in the middle of the window, in the layout's sheet, drawing nothing. A hidden element takes no pointer event, so `pointer-events` goes.
- **The cause, as Chromium's layer tree reads it** ([probe](probes/loader-layers.ts.txt)): in a window as high as the page, as the comparison rows open it, the displayed SVG made Chromium composite 2 or 3 more layers for overlap, the link card's `a.host` and boxes of the cards' size, on `/` at 1280px, 800px and 599px and on `/components/` at 599px. Those are the cards that CI's five rows name. The upgraded page, without the SVG, has none of them. The inference is that CI's Chromium rasterizes those layers otherwise than the page's own, and that a local GPU-less run doesn't, as the review couldn't reproduce the images. With `visibility: hidden`, the layers are those of the page without the SVG, on each of the four pages.
- **WebKit still counts the hidden SVG:** `/roadmap/` has its first contentful paint at 77 ms with the repair and none without it. In the three engines, each page that draws without the repair has the same image with it, the same accessibility tree and the same element in the middle of the window. FN3 passes in WebKit, and its fault, the rule removed, is the one that [noscript-loader.txt](checks/noscript-loader.txt) read, since the state without the rule is the same.
- **`verify` on the new head** is what reads CI's Chromium. The closing message gives its result.

### `recheck2-2`: the family's name in another case

- **A rule is in the icon font when its own `font-family` or `font` names `material symbols` in any case,** as a browser matches a family's name. The comment of `readRuleContents` says so.
- **FN6's fixture names `surfing` in a rule whose family is `'material symbols outlined'`,** so FN6's first row reads the case. Fault: with the family matched in its case alone, FN6's message names `kayaking, rowing, sailing` without `surfing`, and the row fails.

### `recheck2-3` and `recheck2-4`: comments

- **#860's reload reading** says that WebKit scrolls to the heading on such a reload, so it restores no place that the reading could compare, and no longer names the wait's scroll.
- **The comment of `readIconNames`** names each case of step 2's last item, a sheet whose text a script writes itself included.

### Verification

- The site's whole suite in Chromium: 693 rows in 20 files pass. `fonts.node.test.ts` in WebKit: 39 rows pass and #860's reload reading is skipped. In Firefox: 40 rows pass.
- `just fmt`, `just lint` and `just typecheck` in `packages/site` on the changed files. ESLint reports that it ignores `chrome.styles.css`. `icon-page.astro` has no formatter.

## What is open

- **The cause of #860's earlier failures in WebKit** isn't known, as the ruling on the end scroll says. #860's row reads WebKit in each run.
- **For the review:** the six pages at the 23 widths, and the changes of `tests/support`, which every row uses.
- **Firefox's indicator on a cached page,** which the review saw once, wasn't reproduced. The review's edit 8 wasn't run again.
- **Not read:** Safari, a phone, and a system whose fallback font isn't Arial.
