# The linear progress indicator and the carousel under a CSS zoom in WebKit: feature proof

**Files read at `f9bd44c25`,** the head of `material-x/container-units-zoom-1` (#1240), against `f22b69630`. Written by the reviewer on 2026-12-28, on the coordinator's task.

**Contract:** [#1236](https://github.com/ausginer/material-x/issues/1236) r0, with [`repo:RD-265`](../../decisions/RD-265.md). The implementer's [report](../../container-units-zoom-1/container-units-zoom-report.md) was read as a claim.

**Verdict: `f9bd44c25` isn't accepted.** Properties 1 and 2 hold in Chromium, Firefox and WebKit. Property 3 fails: at `zoom: 1`, an indicator breaks a page's columns, and Chromium draws one label of a carousel with other text smoothing. `verify` fails on this head in two jobs, and both failures come from the unit.

| Finding | Tier | Whose |
| --- | --- | --- |
| `reviewer-1`: an indicator in a multi-column block makes it about 1000px taller, in Chromium and WebKit | A | the architect for the form, then the implementer |
| `reviewer-2`: the text of a carousel's widest label is smoothed otherwise at `zoom: 1`, and five visual rows fail | A, hardly visible | the implementer |
| `reviewer-3`: a page's container unit or `@container` rule on the height, in a label, reads 1000px | A, a narrow case | the architect |
| `reviewer-4`: the site's row CP6 fails, because the indicator holds a box outside its own | B | with `reviewer-1` |
| `reviewer-5`: the sheet says that `.host` answers a page's `@container` rules, and `.ruler` does for the label | C | the implementer |
| `reviewer-6`: no row fails with a known height of 4px, the case that the 1000px are for | C | the implementer |

**`reviewer-1` to `reviewer-4` have one source:** the box of 1000px in the shadow trees.

## Findings

### An indicator breaks the columns of a page: `reviewer-1`, tier A

- **Current behavior.** A block of two columns holds four paragraphs and an indicator. It was 98px tall, and is 1048px now, with everything in the first column and the second one empty. With sections that have `break-inside: avoid`, as in a page that lays out cards by columns, it goes from 104 to 1204. In a multi-column block of a fixed height, what follows an indicator moves to the next column.
- **Where it was read:** at `zoom: 1` and at 1.25, with a value and without one, in Chromium and WebKit. Firefox is as before ([readings](checks/columns.txt)).
- **What it violates.** Property 3 of #1236: _"At `zoom: 1`, both are drawn as at `d0b64e3ec`."_ The indicator's own pixels are the same, but it takes other room. The report says _"The tall box changes nothing around it"_. Its reading covers a scroller and not columns.
- **Not affected.** A carousel in columns, and a printed page in Chromium: the pages and the places of the text are the same.
- **Required property.** An indicator takes only its own height in the page's layout, in columns too. No row reads this. The row for the scroll of the box around it doesn't catch it.

### One label's text is smoothed otherwise: `reviewer-2`, tier A

- **Current behavior.** The `chromium` job of [run 52398733766](https://github.com/ausginer/material-x/actions/runs/52398733766) fails five rows of `carousel.visual.browser.test.ts`: `multi-browse` at the start, between two stops and from right to left, `hero`, and `center-aligned-hero`. In each image, one label alone differs, the one of the widest item. Its letters were smoothed in gray, and now have colored edges, which is subpixel smoothing. The letters' places, the label's opacity of 1 and everything else are the same.
- **Whether a person sees it.** Hardly. The largest difference of a color is 90 of 255, at the edges of letters. It takes a screen on which Chromium smooths text by subpixels. Stored images already have colored edges in other labels, so neither way is wrong.
- **The form is the cause, and the runner's font settings only show it.** Chromium here draws text in gray, and there base and head are equal, as the implementer read. With subpixel text turned on in fontconfig, the same five cases differ here, and the three others that I drew don't ([readings](checks/label-text.txt)).
- **It is the box's height, and not the ratio.** A plain box of 1000px that is no container gives the head's image. An empty wrapper of no height gives the base's, byte for byte.
- **What it violates.** Property 3: _"Their other rows and images don't change."_ The pull request also says that no screenshot is expected to change. The comparison of 174 states is right as a reading, but its text was gray, so it couldn't see this.
- **Required property.** The five rows pass against the stored images. New images would need a change of property 3 by the architect.

### A page's rule on the height reads the item's hidden box: `reviewer-3`, tier A

- **Current behavior.** A page has a `container-type: size` of 500 × 300 around a carousel. In the content of a label, `10cqh` was 30px, and is 100px now, in the three engines. `10cqmax` changes in the same way. In Chromium and Firefox, `@container (height < 400px)` and `@container (orientation: landscape)` matched and no longer do. In WebKit those two rules are as before ([readings](checks/page-container.txt)).
- **What is promised.** `repo:RD-222` property 8, `carousel.mdx` and the JSDoc of the slot `label` promise that a page changes the text by the item's **width**. That holds: the width, `cqi` and `cqmin` are the same as before. No text says anything about the height.
- **Why it is a problem.** The page uses the platform correctly, and gets the size of a box that it can't see and that isn't the item's. Nothing tells its author. No documented promise or decision is broken, and the case is narrow.
- **Required property.** Either a label's content reads the page's own container for the height, or the documentation says what it reads. The architect decides which. Any known height that the label measures by has this effect, whatever its size.

### The site's row CP6 fails: `reviewer-4`, tier B

- **Current behavior.** `site-chromium` fails the row _should draw each tile in its column and each preview whole_ at 360, 599, 840 and 1280px, with _"Progress indicators: div cuts its content"_ and _"div is outside"_. The first is `.clip` and the second `.ruler`.
- **Nothing is cut in the drawing.** The row reads the boxes of the open shadow trees, and `.clip` hides nothing that is painted.
- **Why it is a problem.** `verify` can't pass, so the unit can't merge. The row also reports truly that an indicator now holds a box far outside its own, which is `reviewer-1`'s cause. An exception in the row would hide that.
- **Required property.** CP6 passes at the four widths.

### The comment on `.host` names the wrong container: `reviewer-5`, tier C

The item's sheet says that `.host` _"is a size container, by which a page's `@container` rules follow the item's width"_, and the report says that it _"stays the container of a page's `@container` rules"_. For the label, the documented use, the nearest container is now `.ruler`. `.host` is it only for the default slot. The widths are equal, so nothing drawn is wrong. **Required property:** the comments say which box answers for which slot.

### The known height isn't held by a row: `reviewer-6`, tier C

With `--_measured-height: 4px`, no row fails in the three engines, for the indicator or for the item. The comments give the size as the reason that the ratio is exact, and the implementer's reading has an error of 1.1px at 360px and `zoom: 0.8` with 4px, in Chromium too. The report names the survivor for the indicator. **Required property:** a row fails when the known height is too small for the ratio, or the record accepts the gap.

## The questions of the task

- **Is it the least?** One element for each item is needed, because no box there has a known height. For the indicator I also tried one element fewer, with `.indicator` as the clip. That changed the picture of each page that I drew at `zoom: 1`, and each page had an indicator at a fractional place. So the report's reason for the second element holds.
- **Does another form avoid the tall box?** None that I tried is right everywhere ([readings](checks/forms.txt)). They were experiments and not proposals:

| Form | The columns | The label's text | The zoom |
| --- | --- | --- | --- |
| `.clip` with `overflow: hidden`, and an item's `.ruler` that takes no pointer | Right in Chromium, broken in WebKit | As stored | Right |
| A known height of 64px | 112px in place of 98, in Chromium and WebKit | Still differs | Edges differ slightly in Chromium and WebKit |
| A container of the height alone, of no width | Right in WebKit, broken in Chromium | As stored | Right for the labels; the indicator wasn't finished |

So for the carousel, two forms keep the stored text and the right opacity, and both keep `reviewer-3`. For the indicator I know of none, and CP6 would still see the first one's box.

- **The cost.** In a carousel of 200 items, a change of the width and a frame of a scroll cost about the same in Chromium and Firefox. In WebKit the first took 4.3ms in place of 2.6 in one run, and no more than before in another. For 100 indicators without a value, one frame's style took 25 to 50% longer in the quieter run, which is 0.07 to 0.26ms for each. In the other run, under load, it didn't show clearly ([readings](checks/cost.txt)). I don't report it as a finding. The size grows by 45 to 52 bytes for each element, read from the implementer's record.
- **3 of the 18 witness rows pass before the repair.** They are among the four for the height of a wave's caps, whose place comes from the lines' ends, which the other rows read. So no row on the zoom is missing. The missing rows are the ones for `reviewer-1` and `reviewer-6`.

## What holds

- **Properties 1 and 2,** also in cases without a row: nested zooms, a zoom on the element itself, a zoom that changes while the element is drawn, zooms from 0.3 to 3, and right to left. WebKit now has the numbers that Chromium has on `main` ([readings](checks/zooms.txt)).
- **`zoom: 1`, apart from the findings.** I compared 576 states in each engine: motion, a value's transition, scroll, focus, both directions, two pixel ratios, reduced motion, forced colors and dark. Forced colors weren't emulated in WebKit. Firefox has no difference. Chromium has one, which didn't come back in four more tries ([readings](checks/zoom-one.txt)).
- **One change in WebKit is towards the other engines.** In a grid of `auto 1fr`, WebKit drew an indicator in the `auto` column over the full width. It is now 0 wide, as in Chromium and Firefox before and after. Property 3 taken literally excludes it.

## Beside the unit

**In WebKit, a page's own container around a carousel takes the label's `@container` rule.** With `@container (inline-size > 150px)` and a page's container of 480px, an item of 56px shows the text for a wide one, on `main` too. It happens where the rule's element is inside the slotted one, as in the documentation's example. A plain page without a component shows it as well, so the cause is the browser's ([readings](checks/page-container.txt)). `carousel.mdx` promises the item's width. The architect may register it.

## What ran

- **The affected files, unmutated, locally,** one engine at a time: the 25 files of the progress indicators and the carousel, and the shared files that load them, without the visual rows. Other sessions worked on the machine.

| Engine   | Passed | Skipped by their own conditions |
| -------- | ------ | ------------------------------- |
| Chromium | 1221   | 0                               |
| Firefox  | 1019   | 202                             |
| WebKit   | 1000   | 221                             |

- **`verify`,** [run 52398733766](https://github.com/ausginer/material-x/actions/runs/52398733766): `chromium` and `site-chromium` fail as above. `static`, `windows`, `docs` and `measurements` pass. It ran no Firefox and no WebKit.
- **Mutations repeated in the three engines** ([readings](checks/mutations.txt)): the width without the ratio, the label by `100cqi`, no clip, a known height of 4px in the indicator and, added here, in the item, the wavy stop indicator by `100cqw`, a positioned `.ruler`, and an `inline-size` container in the item. The first two fail in WebKit alone, as #1236 expects. The two of 4px and the stop indicator survive in all three. The others fail in all three.
- **The wavy stop indicator's survivor is accepted:** it shrinks where the line already covers it.
- **Mutations read from the implementer's record:** the gap, the lines' ends, the pieces of the track and the clip of a line by `100cqw`.
- **Baselines.** The unit has no proposal, and its label isn't set, so no inspection was owed. If the images are to change after all, the inspection is pending.

**Not read:** Safari itself, a vertical writing mode, printing outside Chromium, and forced colors in WebKit.
