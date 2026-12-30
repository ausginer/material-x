# Container units under a CSS zoom (#1236): the report

**Implemented 2026-12-28 by the implementer, on `material-x/container-units-zoom-1`,** from `main` at `f22b69630`, on the coordinator's task for #1236. **The form changed on 2026-12-29:** this report is of the form of [`repo:RD-274`](../decisions/RD-274.md), on the [ruling](container-units-zoom-ruling.md) at `1d298b63a`. The first form, at `f9bd44c25`, had a box of 1000px in the shadow trees, and its [feature proof](../reviews/container-units-zoom-1/feature-proof-claude.md) didn't accept it. After the [recheck](../reviews/container-units-zoom-1/recheck-claude.md) of `338f10d58`, the indicator's ruler has a margin, on the [ruling](container-units-zoom-ruling.md#the-recheck) at `5436aac41`.

## The repair

**Each sheet divides its container unit by the browser's error, which it measures.** A box of a known width, the ruler, is a container. The element in it computes `100cqi` divided by that width, as a registered number, and its parts inherit the number. It is 1 without a `zoom`, and in an engine that scales a container unit once.

| Element | The ruler | The property |
| --- | --- | --- |
| `mx-linear-progress-indicator` | `.ruler` around `.indicator`, 64px wide. `.indicator` is now the container of the parts | `--_progress-indicator-unit-error` |
| The three carousel items | `.ruler` between `.pin` and `.place`, 40px wide. `.host` stays the container of the label and of the page's content | `--_carousel-unit-error` |

- **The ruler has no height and isn't positioned,** so the parts take their places from the same boxes as on `main`.
- **The indicator's ruler has a start margin of minus its width,** so it lies on the host's start side, where a box doesn't scroll. An indicator narrower than 64px that a page makes a scroll container has nothing to scroll. The carousel items don't have the fault, so their sheet has no margin.
- **The indicator's host stays a container,** as on `main`. Without that, the ruler's 64px would become the indicator's own width where a page sizes it by its content.
- **`carousel.mdx` has the sentence of property 6,** after the example under _Labels_.

## The properties

| Property | Witness |
| --- | --- |
| 1, the indicator | `linear-progress-indicator.browser.test.ts`: the runs of the lines, the track and the stop indicator, at 1.25 and 0.8 against 1, with a value and without one, flat and wavy: 8 rows. For a wavy one also the height of the lines and caps: 4 rows |
| 2, the labels | `carousel-layout.browser.test.ts`: the first five labels at 360px, at 1.25 and 0.8, for each kind of item: 6 rows |
| 3, `zoom: 1` | 576 states of the reviewer's probe, and 180 of the architect's ([readings](checks/form.txt)). Below |
| 4, the layout | The same file as 1: the height of a block of two columns, with a value and without one: 2 rows. The site's CP6, unchanged |
| 5, the height in a label | The same file as 2: `10cqh`, and a `@container` rule on the height, in a page's container of 300px, for the three kinds of item: 2 rows |
| 6, the documentation | It owes no row |
| 7, the indicator's own scroll | The same file as 1: the `scrollWidth` and `scrollHeight` of an indicator of 30px with `overflow: auto`, from left to right and from right to left: 2 rows |

**Two more rows on the indicator's layout.** One reads that it adds nothing to the scroll of the box around it. That box is now 30px wide, so the ruler is wider than the indicator. The other is new, and reads that an indicator sized by its content is 0 wide.

**`zoom: 1`,** read before the ruler had its margin:

- **Firefox:** no state differs.
- **WebKit:** 48 of the 576 states differ, which are all of the indicator's from left to right. The page has a grid of `auto 1fr`, the exception of property 3. There the indicator has its column's width from the first layout, as in the other two engines. On `main` it has the whole grid's width until the grid's width changes, and the recheck found the same in each column that it tried, `1fr 1fr` among them. Without that grid, none differs.
- **Chromium:** 4 of the 576 states differ, all of the indicator's. `main` differs from a copy of itself in the same way: in 12 runs of each, both pictures of each of the four states came from `main`'s source too.
- **The label's text:** with subpixel text on, the eight carousels of the reviewer's probe are the same as on `main`. The first form differs there in five, the five that failed in `verify`.

## What ran

**The affected files, one engine at a time,** without the visual rows, which run in CI alone. The first line is the two components' folders with `private-properties` and `axe`. The second is the 15 shared files that load the elements, with the two files that this unit changes once more, after the last row was added.

| Files | Chromium    | Firefox                 | WebKit                  |
| ----- | ----------- | ----------------------- | ----------------------- |
| 15    | 704 passed  | 502 passed, 202 skipped | 483 passed, 221 skipped |
| 17    | 1434 passed | 1425 passed, 9 skipped  | 1427 passed, 7 skipped  |

The skipped rows are so by their own conditions. material-x's node project passes, 640 tests.

**With the ruler's margin,** the indicators' folder again, one engine at a time and without the visual rows: 213 passed in Chromium, 209 with 4 skipped in Firefox, and 204 with 9 skipped in WebKit. The other files weren't run again.

**The site's component and snapshot rows, in the three engines.** CP6 passes at its four widths in each. In the first run, with the engines side by side on a loaded machine, 9 of 1213 rows failed: five of CC4, on the section bar, and four of PL-1, on links before the upgrade, which timed out. Run again with one worker, every row of CC4 and PL-1 passed in the three engines.

**With the margin,** the site's rows that draw the indicator, or a page with it, pass in the three engines, 42 in each: CP6, CC16, CR1, CR4 and PL-2 to PL-4. They ran with one worker, on a fresh build.

## Mutations

[`checks/mutations.txt`](checks/mutations.txt) has the failing rows of the first 15, in Chromium and WebKit, and of the two on the margin, in the three engines.

- **Six leave a division out:** the width itself, the gap, the lines' ends, the track's pieces, a line's clip, and the label. Each fails in WebKit alone.
- **Six fail in both:** in the indicator, a ruler 1000px high, a positioned one, a host that is no container, and an error that isn't registered. In the item, an error that isn't registered, and a container of both axes, 1000px high, inside `.host`. The first fails property 4's rows and the last property 5's.
- **The ruler without its margin** fails both of property 7's rows, and no other row on the layout, in the three engines: the `scrollWidth` is 64 in place of 30.
- **Four survive:**
  - **The margin as `margin-left`,** which from right to left is on the other side. Property 7's rows pass, in the three engines, so they read that the margin is there and not its side.
  - **The wavy stop indicator without the division.** It shrinks only where the line's end already covers it, in the same color, so nothing drawn changes.
  - **A ruler 4px wide,** in the indicator and in the item. The ruling accepts this gap.

## What the ruling lists as not verified

- **The serialized form before the upgrade.** On the site's built pages with scripts off, the first eight labels of the carousel's page have the same opacity at 1.25 and 0.8 as at 1, in the three engines. The indicator there has no value and stands at its start, so its reading shows the width that the sheet computes and not the place of a line's end.
- **The time of a frame.** No clear change, for 200 carousel items and 100 indicators. The machine was loaded and the readings go both ways, so a small cost could be hidden.
- **The visual rows** run in CI alone. `verify` on the pull request's head has their result.

## Size

The indicator grows by 60 bytes, 16 of them for the margin, and the carousel's items by 27 to 37 ([readings](checks/size.txt)). The row `complete` grows by 142, 49 of them for the margin. The build renames all private properties together, so unchanged elements move too, from −80 to +36.

## Other container units

**None in `packages/material-x/src`.** The two sheets had the only ones, in `.css`, `.ts`, `.tsx`, `.html` and `.mdx` files. `packages/site/src` has two size containers, in `home.styles.css` and `code-card.styles.css`, and no container unit. `mx-modal-date-picker` isn't on `main`, and #1178 repairs it.

## The first form's readings

[`checks/ratio.txt`](checks/ratio.txt), [`checks/ruler.txt`](checks/ruler.txt) and [`checks/zoom-one.txt`](checks/zoom-one.txt) are of the first form, which measured by a known height. `ratio.txt` holds the error of a height of 4px that `repo:RD-274` names.

## Not read

Safari itself, and a vertical writing mode.
