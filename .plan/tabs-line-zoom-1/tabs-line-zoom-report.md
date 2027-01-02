# The line under the tabs is there at every CSS zoom — report

Contract: [#1353](https://github.com/ausginer/material-x/issues/1353) at revision 2, with [`repo:RD-296`](../decisions/RD-296.md) and [`repo:RD-291`](../decisions/RD-291.md), read at `a6ed214bc`. The [plan](tabs-line-zoom-plan.md) has the approach. `origin/main` was merged at `2992e0828`.

**The plan's ground holds on that `main`.** Of the tabs, only #1368 changed something, in their scripts and rows, and it changed neither the bar's sheet nor a template. The code card's sheet is the same too.

## What changed

- **The divider's box draws the line in every color mode,** in the [bar's sheet](../../packages/material-x/src/tabs/styles/bar/main.styles.css). Forced colors give the box `CanvasText` in place of the divider's color, and take it out of the forcing, without which Firefox loses it in five rows.
- **The tabs' page says how to hide the line,** in _Theming_: `--md-sys-color-outline-variant: transparent` on the part `bar`. It also says that the line stays in forced colors.
- **The site's code card hides its line in that way.**
- **The bar's built sheet is smaller:** 4404 bytes and 832 with Brotli, from 4553 and 871.

**No image changes.** The sixteen pictures of the plan have the same hashes as before, in the three engines ([readings](checks/pictures.txt)).

## Rows

The 32 new rows are in [`tabs-divider.browser.test.ts`](../../packages/material-x/tests/tabs/tabs-divider.browser.test.ts), for a fixed and a scrollable bar each. The reading at each zoom is shared with the rows of forced colors, in `tabs.fixtures.ts`, so those now also read that the line is one pixel thick below a zoom of 1.

| Rows | Property of `RD-296` |
| --- | --- |
| The line is right below the indicator at ten positions, at a zoom of 0.5, 0.9, 1.1 and 1.25 | 1 and 2 |
| No line with the declaration on the part | 3 |
| The line across the bar at both ends of its scroll, with each of a page's styles on the part | 4 |
| A title on the tabs' baseline, a page's scrolling box, and a page's fixed box in a tab | 5 |
| The code card has no line, on Home and on Get started, in `code-card.node.test.ts` | 3 |

The tabs' four behavior files, unmutated ([readings](checks/rows.txt), [script](probes/run.mjs)):

| Engine   | Passed | Skipped by an engine condition | Failed |
| -------- | -----: | -----------------------------: | -----: |
| Chromium |    317 |                              0 |      0 |
| Firefox  |    310 |                              7 |      0 |
| WebKit   |    271 |                             46 |      0 |

In Chromium, the spec files of the tabs, `axe`, the divider's rows, `first-paint` and `preflight-restore` pass too, and so do the 26 rows of the site's code card ([readings](checks/site.txt)).

## Mutations

Failing rows of the same four files ([readings](checks/mutations.txt)):

| Mutation of the bar's sheet | Engine | Failing rows |
| --- | --- | --- |
| The sheet of `e464a5256` | Chromium | 8: the zooms 0.5 and 0.9, and a `background` and `background-image: none` on the part |
| The same | Firefox | 8: the same |
| The same | WebKit | 6: the zoom 1.1, and the same two styles |
| A divider that is one pixel of the screen thick at every zoom | Chromium | 6: the zooms 1.1 and 1.25, and 1.25 in forced colors |
| A divider in a color that the page doesn't change | Chromium | 43, the two of the hidden line among them |
| A divider that ends at the ends of the scrolled box | Chromium | 11: every style on a scrollable bar, the padding's among them |
| The divider on the bar's `::after` | Chromium | 20: the page's own `::after`, and 18 rows of forced colors, whose color the mutation leaves on `.divider` |
| `contain: layout` on the bar | Chromium | 6: the title, the scrolling box and the fixed box, and the scrolling box in forced colors |
| `will-change: transform` on the bar | Chromium | 2: the fixed box |
| A divider that takes presses | Chromium | 16: the presses on the divider, in both modes |
| The divider's own color in forced colors | Chromium | 17, all in forced colors |
| A divider that forced colors force | Chromium | 0. Chromium draws it still |
| The same | Firefox | 5, all in forced colors |

With the code card's sheet of `e464a5256`, both rows of the code card fail.

**The title's row in forced colors doesn't fail with `contain: layout`,** because the bar now has the same containment in both modes, and that row compares the two. The new row compares the bar with one whose containment the page takes away, and fails.

## Seen and not repaired

**A title on the tabs' baseline isn't on the labels' baseline,** before this unit as after it. Its text is 15px above the labels in Chromium, 14.5px above them in Firefox and 18px below them in WebKit ([readings](checks/title.txt), [probe](probes/title.browser.test.ts.txt)). `RD-296` property 5 asks only that the unit leaves the baseline as it was.

## Limits

- **Not read:** Safari itself, and a browser zoom below 100%. The rows of the code card ran in Chromium alone.
- The two styles that `RD-296` property 4 leaves out, `position: static` and an `overflow` that lets the tabs out of a scrollable bar, have no row.
