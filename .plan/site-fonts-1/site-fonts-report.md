# The site's own fonts and the wait for them: the implementer's report

The implementer's report for #804 r5 and #767 r4, on `repo/site-fonts-1`, against [`repo:RD-183`](../decisions/RD-183.md), [`repo:RD-185`](../decisions/RD-185.md) and the [plan](site-fonts-plan.md). The branch merged `origin/main` at `16b3ec282`, which has #743 and #794, again at `39354707a`, at `7850fc2e6`, which has #839, #844 and #856, and at `7b7887074`, which has #862, #864 and #865. The remediation of the feature proof ([review](../reviews/site-fonts-1/feature-proof-claude.md)) and #860 r0 are in _The remediation_. The unit implements all the properties of both decisions, except the one reading in _What is open_.

## What was built

- **The recipe,** `just fonts` in `packages/site`. It writes `fonts/`: 21 text files, the icon font, and `fonts.json` with the rules' descriptors and the icons that the font holds. Google sends the same axes and files as the plan read. It builds the site and reads the built pages, and it goes on after a build that the check of the icons failed. The built pages name 85 icons.
- **The check of the icons,** an integration that reads the built pages' HTML and CSS when the build is done. The build fails and names the icon and the recipe when the font lacks one, and names the content when a rule in the icon font has one that it can't read.
- **The head:** four preloads, the fonts' rules, and the wait as a part of the one inline script.
- **The indicator,** first in the body, and the document's sheets in the snapshot.
- **The rows,** `fonts.node.test.ts` with FN1 to FN10, and #860's row.

### Choices that the plan left to the implementer

- **The 200 ms are a timer of the wait's script,** and not an animation in the style sheet. CG3 allows no finite animation on a page's load.
- **A small integration copies the licences** into the built site beside the files, because the bundler emits no file that nothing uses.
- **The icons of the elements' own roots** in states that a page may not show, such as a checked checkbox, are the one list kept by hand, in `src/fonts/icons.ts`.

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

## What is open

- **WebKit with scripts disabled and the fonts held** draws no frame of some pages, until material-x's repair has merged. The pull request that merges second makes FN3 read it.
- **For the review:** the six pages at the 23 widths, and the changes of `tests/support`, which every row uses.
- **Firefox's indicator on a cached page,** which the review saw once, wasn't reproduced. The review's edit 8 wasn't run again.
- **Not read:** Safari, a phone, and a system whose fallback font isn't Arial.
