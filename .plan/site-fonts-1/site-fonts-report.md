# The site's own fonts and the wait for them: the implementer's report

The implementer's report for #804 r5 and #767 r4, on `repo/site-fonts-1`, against [`repo:RD-183`](../decisions/RD-183.md), [`repo:RD-185`](../decisions/RD-185.md) and the [plan](site-fonts-plan.md). The branch merged `origin/main` at `16b3ec282`, which has #743 and #794, and again at `39354707a`. The unit implements all the properties of both decisions, except the one reading in _What is open_.

## What was built

- **The recipe,** `just fonts` in `packages/site`. It writes `fonts/`: 21 text files, the icon font, and `fonts.json` with the rules' descriptors and the icons that the font holds. Google sends the same axes and files as the plan read. The pages of `main` name 97 icons.
- **The check of the icons.** The build fails and names the icon and the recipe when the font lacks one.
- **The head:** four preloads, the fonts' rules, and the wait as a part of the one inline script.
- **The indicator,** first in the body, and the document's sheets in the snapshot.
- **The rows,** `fonts.node.test.ts` with FN1 to FN10.

### Choices that the plan left to the implementer

- **The 200 ms are a timer of the wait's script,** and not an animation in the style sheet. CG3 allows no finite animation on a page's load.
- **A small integration copies the licences** into the built site beside the files, because the bundler emits no file that nothing uses.
- **The icons' list reads `content.ts`** and not `pages.ts`, because the recipe runs in Node, where `site.ts` can't load.

## Costs

Against a build of `main` at `16b3ec282`, over 112 pages, gzipped at level 9:

| What | Before | After | Growth |
| --- | --- | --- | --- |
| Home's HTML | 53,827 | 60,073 | 6,246 bytes |
| `/spec/`'s HTML | 17,752 | 24,005 | 6,253 bytes |
| A page's HTML, least, median and most |  |  | 6,011, 6,244 and 6,357 bytes |
| All scripts | 92,544 | 92,822 | 278 bytes |

A first visit loads the same four font files from the site as it loaded from Google: Roboto 43,136 bytes, Roboto Flex 84,764, Roboto Mono 12,680 and the icons 13,704. The icon font is under the plan's limit of 20 kB. The new rows take 82 s in Chromium, 97 s in Firefox and 93 s in WebKit, counted one after another. The time that the snapshot takes wasn't compared.

## Witnesses

- **FN1 to FN10 pass in Chromium, Firefox and WebKit.** With scripts disabled, FN3 leaves WebKit out, as #804 says.
- **Each fault of the plan's table fails its row,** in Chromium, and the `<svg>`'s in WebKit ([output](checks/witnesses.txt), [faults](probes/faults.txt)). With the wait removed, the navigation rail's page moves by 20px at 700px.
- **#767's property 1 holds.** With every request to another origin held, all 597 rows of `tests/rows` pass in Chromium and in Firefox, and 591 in WebKit, where FN3's six are left out ([probe](probes/held-network.txt)). No request was held. In a first run, CG3 timed out in WebKit, because the load event waited for the images of the spec's copy. `openPage` now refuses other origins, so the rows that did it themselves no longer do, but for `spec-page.node.test.ts`, whose code #839 changes.
- **After the merge of `39354707a`,** the site's whole suite passes in Chromium: 634 rows.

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

With both, 1 of 300 pairs differs ([probe](probes/upgraded-comparison.ts.txt)). The images are still compared exactly.

## An address with a fragment

The [probe](probes/fragment.ts.txt) read a heading of `/spec/` and one of the navigation rail's page, with the fonts after 1.5 s and after 5 s. When the wait ends, the heading is in the window, at the place that a prompt load gives it to within 3px, in all but one case. In WebKit, on `/spec/` with the fonts after 1.5 s, it is 98px too low and stays there. WebKit scrolls to it in the fallback fonts.

## What is open

- **WebKit with scripts disabled and the fonts held** draws no frame of some pages, until material-x's repair has merged. The pull request that merges second makes FN3 read it.
- **#839's row** in `spec-page.node.test.ts`, if #839 merges first.
- **For the review:** the six pages at the 23 widths, and the changes of `tests/support`, which every row uses.
- **Not read:** Safari, a phone, and a system whose fallback font isn't Arial.
