# The spec pages' navigation and token names — implementation report

By the implementer on 2026-12-30, on the coordinator's task for #1322 and #1325 r1, by the [plan](spec-navigation-plan.md), under [`repo:RD-288`](../decisions/RD-288.md) and [`repo:RD-289`](../decisions/RD-289.md) properties 1 to 4. The pull request is #1343. The input is `2300d004c` with `repo/spec-rows-1` at `67e7f983c` merged.

**Status: implemented.** `RD-289` property 5 is #1324's and isn't here. The [rulings on the feature proof](spec-navigation-plan.md#rulings-on-the-feature-proof) are answered in [the last section](#the-repair-after-the-feature-proof). A recheck and the owner's look at the pages follow.

## What there is

- **The tree** (`SpecTree.astro`, `ComponentTree.astro`): a sticky column from 840px, whose `.tree-list` scrolls below the filter field. An inline script after both trees, `show-current-page.ts`, moves the list to the current page.
- **The sections** come from the headings that Astro's render of the page returns. `section-mark.ts` marks the one that is being read.
- **The previous and the next page:** `NeighborCards.astro` and `neighbors.styles.css`, which the component pages now use too.
- **The button to the top:** `to-top.ts`, and the icon `arrow_upward` in `fonts/`.
- **The token names:** `markdown.ts` draws the quiet part, and the closed list of the deprecated tokens.
- **#1325:** the link in the facts has the color of the article's links.

## Choices that the plan left open

- **The button** is a small elevated icon button named _Back to top_. The landmark of the two cards is named _Previous and next page_.
- **The button leads to an empty element before the tree,** `#page-start`, and not to the tree. After a link to the tree itself, Tab skips the tree's summary in Firefox and WebKit, so that _Pages_ would not be next in the Tab order.
- **The list has a scroll padding of one item,** 40px. Without it, Firefox leaves a link that takes the focus partly outside the list.
- **A long name in the list of deprecated tokens can go on in the next line after a dot,** by a `<wbr>`, which adds no character to the text. Without it, a narrow window divided words.

## Where the rows differ from the plan

- **Witness 10** cuts the article to its first block in place of using the shortest page. The copy has no article so short that the side column or the tree could move the cards: a first form of the row on _Color resources_, the shortest at 1920px, passed with the mutation.
- **Witness 16's second mutation** takes a longer part on _FAB menu_ alone, and not the longest shared part of each table.
- **Witness 17's search** passes with the space between the two parts, because Pagefind divides a name into its words. The other two rows fail with it.

## The rows of before that changed

- **SP10,** the tree's groups and its filter: they read the links to pages and the pages' own items, because the sections are links and items too.
- **SP13,** the indexed text: it also looks for _Back to top_.
- **SP16 and TB5,** the page without scripts beside the upgraded one: without scripts, the comparison hides the button to the top, which is then always shown by design.
- **G2,** the scripts of each page: a page with a tree has one inline script more, as `RD-288` property 2 needs.
- **SP5,** what the copy left out in a closed disclosure: it reads `.left-out` alone, because the deprecated tokens are in a disclosure too.
- **The gray PNG** of `spec-rendering.node.test.ts` is in `tests/support/png.ts`, for both files. The fixture page has an earlier heading with a tab's name.

## What ran

| Rows | Engine | Result |
| --- | --- | --- |
| `spec-page.node.test.ts` and `spec-rendering.node.test.ts` | Firefox | 177 pass, 1 skipped |
| the same | WebKit | 176 pass, 1 skipped, 1 timed out: SP16 on _Navigation rail_ at 1280px waited 30 seconds for the page to load. SP16's 8 rows then passed twice, alone |
| The site's whole suite | Chromium | 1,359 of 1,360 pass. The other, G2's list of the scripts in each page, didn't know the tree's inline script. It passes with its update |

- **The mutations:** all 27 fail as they should ([checks/mutations.txt](checks/mutations.txt)). They are the plan's, and two more, in Firefox: without the list's scroll padding, and with the button leading to the tree.
- **The build's check** that no script changes a page at rest passes on all the pages.
- Format, lint and typecheck pass on the changed files, and the scan for legacy patterns has nothing from this unit.

## To know

- **The copy writes one set's title as** `**Type scale - Emphasized **` on _Typography_. It isn't valid bold, so the page shows the asterisks, as before this unit. The set is read from the code in the parentheses, so the names there are drawn right. The repair is the converter's, and a finding is proposed in the closing message.
- **SP13's first search** of a run can take longer than the row's 1 second on a busy machine. It failed in two of the runs and passed alone. This unit doesn't change the search.

## The repair after the feature proof

By an implementer on 2026-12-31, on the coordinator's task, from `f533cf7d1`. It is the plan's [work that is left](spec-navigation-plan.md#the-work-that-is-left) and nothing else.

- **Back after each press** (reviewer-1). `to-top.ts` listens to the button's `click`. When the page's address already has the button's fragment, the listener takes it from the current step, and the link then adds its own. The button is still a link, and its comment says that Back needs the page's script.
- **Witness 11's new row** is eight cases: two windows, two addresses at the start, and presses by mouse and by Enter.
- **The two comments** (reviewer-4 and reviewer-5): `type Box` is one element's box, and `hidden` has its reason.

| Rows | Engine | Result |
| --- | --- | --- |
| `spec-page.node.test.ts`, whole | Chromium | 129 pass |
| Its group _Navigation (repo:RD-288)_, with witnesses 11 and 13 | Firefox, WebKit | All pass |

- **The mutations** ([checks/mutations.txt](checks/mutations.txt), 11d and 11e): the link alone fails the eight cases in the three engines. A step with the same address added first fails them in Chromium.
- **In WebKit, the second mutation passes,** although the architect's probe found its second Back at the top on a page opened at the button's address. A likely cause, which wasn't checked, is that the row stops at the first right position while the probe waits 700 ms. So the probe was run on the repaired site too, and each Back is right in the three engines ([checks/back-after-each-press.txt](checks/back-after-each-press.txt)).
- Format, lint and typecheck pass on the changed files. The scan for legacy patterns has nothing from this change. The site's other row files weren't run.
