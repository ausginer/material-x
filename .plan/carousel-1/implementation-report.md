# `mx-carousel`: the production unit's report

By the implementer, on the coordinator's task for #938, by the [plan](carousel-plan.md#production). It implements `repo:RD-222` with its amendments, `repo:RD-256` and `repo:RD-257`. The look and the motion are the accepted prototype's.

## What there is

- **`mx-carousel`, `mx-carousel-item`, `mx-carousel-button-item` and `mx-carousel-link-item`** in `packages/material-x/src/carousel/`, with their lines in `files.json`, `react.ts` and the lists that name every element, their stories and their page of documentation.
- **The site's page** `/components/carousel/`, its tile, and the roadmap without the carousel.
- **The site's build** opens each page in print media (`repo:RD-257`), and its rest check leaves out an animation on a scroll timeline (`repo:RD-256`).

## The repair for WebKit

In WebKit the items stood still while they moved to new places, and then jumped. Now `.place` has the keyframes of the places alone, and the numbers of a motion have an animation of the same scroll timeline on the visible box inside it. Row C31 fails in WebKit without this, 4 of its 4 rows, and passes in the three engines with it.

## The repairs after the feature proof

On the [findings](../reviews/carousel-1/feature-proof-claude.md) and the architect's [answers](carousel-plan.md#the-feature-proofs-findings):

- **proof-1:** an item that is hidden and shown again while a pointer holds it is arranged. `createPressedNeighbors` now remembers which items were shown when it told the neighbors last. The report of any other item is never taken for a press alone, so the carousel arranges its items, tells the neighbors in the same start of the springs and chooses the tab stop. Rows C32 read it. It forces style at most twice, by C20's new case. Nothing else in the component's source changes.
- **proof-2:** every row of `carousel.visual.browser.test.ts` allows animations, and `full-screen` has a row at the start. I took the 13 images in this container and looked at each: each shows the position that its row sets, and no two files are the same. A second run compared equal. These images aren't kept, because CI records the baselines.
- **proof-3:** rows C33, C34 and C35. In Firefox, C34 has the computed style alone.
- **The documentation** says how far `scrollBy()` goes.

## A CSS zoom in Firefox

On the coordinator's task, by `repo:RD-265`: Firefox applies a `zoom` twice to a registered length, and the carousel registered four, an item's distance from its new place and its speed. I read the carousel at `zoom: 0.75`, `1.5` and `2` in the three engines ([output](checks/zoom.txt), [probe](probes/zoom.browser.test.ts.txt)).

|  | At rest | At the start of a motion |
| --- | --- | --- |
| Chromium and WebKit | up to 1.6px, by the rounding of the border | the same |
| Firefox, before | the same | off by up to 57, 163 and 390px at the three zooms |
| Firefox, after | the same | up to 1.6px |

The four are numbers of pixels now, and the item's sheet multiplies them by `1px`, which is the decision's third property. `RD-222`'s contract doesn't change. Six rows in `carousel-rearrangement.browser.test.ts` read it, two at each zoom, and all six fail in Firefox without it. They are the plan's rows C36 and C37.

## The label of a disabled item in forced colors

On recheck-1 of the [recheck](../reviews/carousel-1/feature-proof-recheck-claude.md), by `repo:RD-123` property 5. The item's sheet gave `GrayText` to the edge alone. It now gives the same color to the text of the visible box, one declaration, and the label and the visual inherit it.

- **Four rows in `carousel.spec.browser.test.ts`** read the painted pixels of the label, in a button item and in a link item, disabled before and after it is drawn. They read no computed color, because Chromium's was right while it kept the old text. They are the plan's row C39.
- **Three mutations** ([output](checks/production-witnesses.txt), `GrayText-a` to `c`, now `C39a` to `C39c` in the script), in both engines:

  | The forced color is | Rows that fail in Chromium | In Firefox |
  | --- | --- | --- |
  | on the edge alone, as before | the button item disabled later, and both of the link item | all four |
  | on the text of a button item alone | both of the link item | both of the link item |
  | on the text of a link item alone | the button item disabled later | both of the button item |

- **The images,** taken here before and after the repair: `carousel-forced-colors` differs, and the other 12 are the same files. In the new one the label and the edge of the disabled item are `GrayText`, and the focused item and the third are as before. CI records the baseline.
- **One case stays: a link item in Chromium whose label the page colors itself** is drawn in `CanvasText` when it is disabled. Chromium replaces the page's color with one of its own there, and not with the box's. `mx-link-button` does the same, and Firefox draws both in `GrayText` ([reading](checks/forced-label.txt), [probe](probes/forced-label.browser.test.ts.txt)). Of three rules for the page's element that I tried, only an `!important` color changes it, which the owner's answer to `repo:RD-127` Q1 rules out for a selected part. `repo:RD-267` accepts the case, and no row reads it.

## The edge of an item in forced colors

On recheck-3 of the [second recheck](../reviews/carousel-1/feature-proof-recheck-2-claude.md), by `repo:RD-123` properties 2 and 3. The edge was a border, which made the item's box 2px narrower inside. The label fades by that width, so a medium item's label was a little transparent, and it stood 1px further in.

- **The edge is a pseudo-element of the visible box now,** over the item's content, as the plan proposes. The box keeps its size, so the label is opaque and in its place. Nothing else in the component's source changes.
- **Row C40** in `carousel.spec.browser.test.ts` is 12 rows. Ten read the painted edge on each side of an item whose picture fills it: the three kinds of item, and the two that can be disabled, in `multi-browse` and in `full-screen`. Two read the label of the medium item, at the default widths and with `largemaxwidth="70"`, and compare it with the same carousel without forced colors. They take the place of the row that read the border's computed style.
- **Its mutations** ([output](checks/production-witnesses.txt)) fail in Chromium and in Firefox alike: with a border, both rows on the label, and with an outline, all ten on the edge. C39's three fail as before.
- **The images,** taken here before and after: `carousel-forced-colors` differs, and the other 12 are the same files. In the new one, each label is 1px further out, and the edges, the colors and the focus indicator look as before.
- **What I saw beside it** became recheck-6, whose repair is [below](#a-small-largemaxwidth).

## A small `largemaxwidth`

On recheck-6 of the [third recheck](../reviews/carousel-1/feature-proof-recheck-3-claude.md), by `repo:RD-222` property 4 as it is amended. With a small limit, the large items could be narrower than the medium one, and lose their labels.

- **The rule** is the plan's _steady_: the fewest large items that keep to the limit, and then fewer, until a large item is wider than the next one with all that the rounding can leave. In `Arrangement.ts`, the three layouts now share one formula, so there is one comparison and not two.
- **Computed with the source itself** and not with a copy of its formulas, at each quarter of a pixel up to 4000: at the default limits nothing differs from the source before, with 1 to 40 items. With nine limits from 1 to 560, from a width of 173 on, a large item is always the widest, the number of large items never falls, and the items fill the room. I didn't keep that script.
- **The browser agrees.** The recheck's own probe finds no large label hidden or partly transparent at any of its widths and limits in Chromium, with and without forced colors ([output](checks/narrow-large-after.txt)).
- **Row C41** in `carousel-layout.browser.test.ts` is three rows, one for each layout. `C41a` and `C41b` each fail all three in Chromium ([output](checks/production-witnesses.txt)).
- **Row C40's case** with `largemaxwidth="70"` reads the fourth item, at 67px, as the plan computed. `C40a` still fails it.
- **The images,** taken here before and after: all 13 are the same files. I compared them on the merged `main`, so only the rule differs between the two.
- **The documentation's sentence on the limit,** on recheck-8 of the [fourth recheck](../reviews/carousel-1/feature-proof-recheck-4-claude.md), was too narrow. `carousel.mdx` and the JSDoc of `largemaxwidth` now name both cases in which the items are wider than the limit: too few items for the carousel's width, and a small limit. No behavior changes. Format, lint and typecheck of material-x pass, and the scan for legacy patterns finds nothing.

## The row on moved children

On recheck-4. `parent-child-sequences.browser.test.ts` now has at most 60 sequences in the document at a time, for every link. Each group still runs in one task and is read as before, and the limit stays at 60 seconds.

| The row, in WebKit | Alone | In a run of all the affected files |
| --- | --: | --: |
| the carousel and its items | 16.9 s | 21.9 s |
| the tabs and their panels, the slowest | - | 23.1 s |

The load was between 23 and 45. The architect read 56 to 58 seconds without the groups, at a load of about 20.

**The groups lose nothing that the row found before.** I ran the three mutations of the [row's plan](../parent-child-1/parent-child-plan.md#rows) in Chromium, with the file as it was and with the groups ([output](checks/sequence-mutations.txt)). Each fails the same links in both. `H-no-release`, in `Holder.ts`, fails 7 of the 11, and so does `H-stale-list`.

**A gap of the row, from before the groups:** `H-no-update` fails no link, and none of the three fails the row of the carousel, of the chip set or of the two toolbars. I didn't look for the cause, and changed nothing for it.

## A second key soon after the first

On recheck-2 of the recheck, by the [plan's ruling](carousel-plan.md#a-second-key-soon-after-the-first). When the page reads the carousel at the stop of the item to bring into view, `useItemFocus` scrolls there at once and not smoothly, so Firefox no longer ends an earlier scroll between two stops. _At the stop_ is within a pixel, because the browser rounds the position that is read and a stop can be a fraction.

- **Row C38** in `carousel-focus.browser.test.ts` has twelve carousels at once, as the plan asks. It reads each position once it has been the same for twenty frames. It passes in the three engines, and its mutation failed it in Firefox in 3 of 3 runs ([output](checks/production-witnesses.txt)).
- **C10's two rows on the indicator** wait until the carousel is at rest at the second item's stop, and press the key then. The second key soon after the first is most likely why one of them failed once: the recheck stopped the same steps halfway in 2 of 68 runs.

## Items that a page's own element passes on

By `repo:RD-126` property 2, which #1175 brought with `main`. A page's own element around the carousel passes the page's items on through a slot of its own.

- **The carousel finds them** by `useChildren`, as its siblings do, and they need nothing more. In every layout, from left to right and from right to left, such items have the same places, widths, snap positions and tab stop as direct ones, also after a scroll. I read that in the three engines, with a probe that I didn't keep.
- **A slot that the wrapper hides takes its items out.** `followForwardedSlots` reports the change, as in `TabsCore.ts` and `ToolbarCore.ts`. The tab stop and the keys follow from `useRovingTabindex`. The arrangement needed one thing that the siblings don't have: it kept a place for each such item, which showed as a hole. `getShown` now leaves them out for the places, the pressed neighbors and the carousel's own tab stop.
- **`getForwardedSlots`** is the walk that `followForwardedSlots` had inside it. The carousel uses it too.
- **Two more rows,** on recheck-5: two wrappers of which the inner one hides its slot, and a pressed item beside a hidden slot. The recheck's R2 and R3 are W5 and W6 in the script, and each fails its row, with an open and with a closed root.
- **A slot that a style alone hides** keeps its items' places, as an item does that a style alone hides. The tab stop and the keys leave both out.

## Rows and witnesses

**Every mutation that the plan names for C1 to C41 fails its row:** [output](checks/production-witnesses.txt), and for C1 to C25 and C31 to C41 the [script](probes/witnesses.mjs). C4's, C15a's, C36's and C38's run in Firefox, and C30's and C31a's in WebKit. C32's to C35's ran in the three engines on `53a888569`, and so did `tests/carousel/` without a mutation. After the repair for a `zoom`, C15, C18 and C31 ran again, because it changes the sheet and the keyframes that they mutate, and C15a's edit follows the new sheet. The other mutations of C1 to C31 weren't run again. After the repair of recheck-2, C35's ran again in Chromium, because it changes the same line.

**The items of a wrapper** have rows in `forwarded-children.browser.test.ts`, and `roving-children.browser.test.ts` had the carousel's two interactive items already. The script's W1 to W6 fail them in Chromium. W1 is in `useChildren`, which every parent uses: 8 of its 51 failing rows are the carousel's.

Three rows didn't fail at first, and I changed the rows:

- **C5** changed the width by so little that the old position in pixels still snapped to the same item. It now also has `hero`.
- **C12:** `focus()` from a script gives visible focus, so the carousel itself brought the item into view. The row now presses an item first, and the browser's own scroll is read.
- **C20,** _the tab stop is chosen twice_: a count of the style updates over a later task also takes in the browser's own, and it wasn't stable. Two rows now count the reads of an item's computed style. One choice makes one, and a change of the layout makes none.

## Frames

[`p3.mjs`](probes/p3.mjs) on the final source, with a load of 2 to 7 ([output](checks/production-frames.txt)):

| Engine | Read | A gap off 8 by more than 1px |
| --- | --- | --- |
| Chromium | presented frames and boxes, each case once | none |
| Firefox | presented frames and boxes, each case once | none |
| WebKit | boxes, each case once | none |
| WebKit, a smooth scroll during a change of layout or width, 90 runs, the pointer over the carousel | boxes | 3 runs, by 5.5, 8.1 and 41.6px |
| The same with the pointer outside | boxes | none of 90 |

The three are inside the accepted cost. `p3.mjs` prints only the greatest gap of a run. In [`layout-frozen.mjs`](probes/layout-frozen.mjs), which counts the frames, 2 of 20 runs had a gap, each in one frame, and none of 12 with the pointer outside. The item stands off its keyframes' place for the first frame after a change, with every gap right, as in the architect's own reading of the repair.

## Sizes

Brotli bytes, with the package's size rows. No row has a ceiling for them, and none fails.

| Element                   |   P3 |  Now |
| ------------------------- | ---: | ---: |
| `mx-carousel`             | 6881 | 7380 |
| `mx-carousel-item`        | 3186 | 3460 |
| `mx-carousel-button-item` | 5950 | 6240 |
| `mx-carousel-link-item`   | 6176 | 6460 |

_Now_ was read on `e4e4326b4`, and Size Limit prints it to 10 bytes. I didn't attribute the growth to its causes.

## What the plan didn't foresee

- **Chromium drew one frame at the old scroll position** when a change of the width kept the numbers of the items. The carousel now reads the position at every arrangement.
- **Under reduced motion,** an item's own place in its style, without the animation, was another than the animation's.
- **A key in the frame after `focusin`** moved the focus before the carousel had scrolled to the first item, so the wrong one was brought into view.
- **Lint wants the host first in a hook,** so `usePressedNeighbors` and `useRearrangement` are `createPressedNeighbors` and `createRearrangement`.
- **The `fieldset` suite doesn't apply:** a button item isn't form-associated.
- **The site's tile** is about half a device pixel off its places in the three engines, by the rounding of its border under `zoom`.
- **Row RM5 needs three components without a page.** When the FAB menu and the side sheets have theirs, only the date and the time pickers are left, so those units meet it.
- **The story's title** is `Containment/Carousel`, by `repo:RD-258`. `main` puts the carousel in Containment too, so its page, its tile and its place in the coverage map needed no change.

## Checks

After the repair of recheck-6, with `main` at `d9f161b2d` and #1182 merged, on `e4e4326b4`, one engine at a time:

- **The merge of `main`** had the three conflicts that the plan names. Two keep both sides. In row RM5 of the site, the component in progress is _Date pickers_ now, because the side sheets have elements, and _FAB menu_ is the planned one, as on `main`. Two more places merged without a conflict and were wrong: the snapshot of the traits, where each side lacked the other's, and the site's count of the components with a page, which is 31.
- **`tests/carousel/`** without the visual rows and `forwarded-children` pass in Chromium (359 rows), Firefox (339, 20 skipped) and WebKit (325, 34 skipped).
- **The suites that the merge touches,** in Chromium: axe, the traits' snapshot, `hidden`, the private properties, `support/`, the own ARIA values, the slotted content, reduced motion, forced colors, the side sheet, `settleAnimations()` and `useFocusVisible`, 1841 rows. One failed, the traits' snapshot, and passes with its update.
- **The site's** roadmap, components, home and snapshot files in Chromium, on a new build: 534 rows pass, and the count above failed. Its row passes with the new number.
- Format, lint and typecheck of both packages, and the scan for legacy patterns, which finds nothing.

After the repairs of the second recheck, on `ea79f54b9`, one engine at a time:

- **`tests/carousel/`** without the visual rows, `forwarded-children` and `parent-child-sequences` pass in Chromium (367 rows), Firefox (347, 20 skipped) and WebKit (333, 34 skipped, among them every row in forced colors).
- **`tests/forced-colors/`** and the suite of the private properties pass in Chromium (285 rows).
- Format, lint and typecheck of material-x, and the scan for legacy patterns, which finds nothing.

With the items of a wrapper, after the merge of `main` at `a3782fd28`:

- **`tests/carousel/`** without the visual rows, `forwarded-children` and `roving-children` pass in Chromium (395 rows), Firefox (375, 20 skipped) and WebKit (370, 25 skipped).
- **The 13 images,** taken here with the source of `35a18389f` and with this one, are the same files. Nine are also the same as #1182's. The two of `uncontained` and the two of `full-screen` differ from #1182's with both sources. I see no difference in the two pairs that I looked at, and didn't look for the cause.
- Format, lint and typecheck of material-x, and the scan for legacy patterns, which finds nothing.

After the merge of `main` at `f52729a5e`, with the six categories of `repo:RD-258`:

- **One conflict,** in row RM5 of the site: the fixture's component in progress is _Side sheets_, which stands in Containment, before the pickers.
- **The site's** whole suite in Chromium, on a new build: 1151 rows pass, and 2 failed at a load of about 29. They are FN3, the first paint of `/components/` without scripts within a second, and SP13, a search of the specification. Their two files then passed twice, 124 rows each time.
- **`docs-build` and `docs-smoke`** pass, with 432 of 432 pages, among them the carousel's page and its 11 stories.
- Typecheck of the site and of material-x. `tests/carousel/` wasn't run again, because the merge changes only stories and documents in material-x.

After the repair of recheck-2, on the same `main`:

- **`tests/carousel/`** without the visual rows passes in Chromium (231 rows), Firefox (211, 20 skipped) and WebKit (206, 25 skipped). Its files with C10, C38 and C39 passed in five more Firefox runs.
- Format, lint and typecheck of material-x, and the scan for legacy patterns, which finds nothing.

After the repair in forced colors, with `main` at `4a8230012` merged:

- **`tests/carousel/`, `tests/forced-colors/`** and the suites of the private properties, of parents and children and of roving focus pass in Chromium (623 rows), Firefox (603, 20 skipped) and WebKit (383, 240 skipped, among them every row in forced colors).
- Format, lint and typecheck of material-x, and the scan for legacy patterns, which finds nothing.

After the repairs of 2026-12-28 before it, with `main` merged:

- **`tests/carousel/`** passes in Chromium (226 rows), Firefox (206, 20 skipped) and WebKit (205, 21 skipped), on `1078780a1`.
- **One Firefox row failed once,** most likely by [a second key soon after the first](#a-second-key-soon-after-the-first): _the focus indicator should be drawn whole beside the first item_ found the item at 13px and not 16, after 4 seconds, with a load of about 45 and a second Vitest run of mine beside it. The next run of all the files passed, and so did four of that file alone, at the same load.
- **material-x,** every project in Chromium, before the repair for a `zoom`: 11841 rows pass, 26 are skipped. After it, `tests/carousel/` and the suites of the private properties, of `settleAnimations()` and of parents and children ran.
- **The site's** `components`, `snapshot` and `snapshot-rest` files in Chromium, 320 rows, on a build from before the repair for a `zoom`. They weren't run again: that repair changes nothing that is drawn at rest, and `verify` runs them.
- **The 13 images** taken here are the same files before and after that repair.
- Typecheck of the repository, lint of material-x, and the scan for legacy patterns, which finds nothing in the changed files.

Before the feature proof, on the branch with `main` at `58ebc6642` merged:

- **material-x,** every project in Chromium: 11769 rows pass, 26 are skipped. `tests/carousel/` also passes in Firefox and WebKit, where 17 of its 191 rows are for Chromium alone. Those two ran before the merge.
- **The site,** every file in Chromium. A first run had a configuration of mine without the global setup, and its 24 failures were rows on the output of that setup. The six files with them pass with the site's own configuration, 553 rows.
- Format, lint and typecheck of both packages, and the root `fmt-check`.
- The scan for legacy patterns has one suggestion, `Promise.withResolvers()` in `tests/support/style-trace.ts`. I left it: lint refuses its `void` type argument.

## What I didn't check

- The images that CI records, which the recheck inspects, and the suites in Firefox and WebKit but `tests/carousel/` and row C30.
- A real device, real Safari, a screen reader and touch.
- A change of `largemaxwidth` or of the items during a smooth scroll in WebKit, more than once.

**The unit asks for a feature proof** in the three engines, as the plan's paragraph on the engines says.
