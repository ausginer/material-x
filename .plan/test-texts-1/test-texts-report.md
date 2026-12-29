# The texts of the roadmap's statuses, and the comment of `resizeObserved`: the implementer's report

Written on 2026-12-29, on `repo/test-texts-1` from `2b1ffdacf`, for #1231 r0 and #1227 r0. Both are done. Only a test and a comment of a test helper change, so nothing that a user of the packages or the site gets changes.

## #1231: a row for the texts

**The row** is _"should give each status its own text in the legend"_, under _"#1231: the statuses' texts"_ in `packages/site/tests/rows/roadmap.node.test.ts`. It reads the legend of the built Roadmap page, pairs each glyph's `data-status` with the text beside it, and compares the four pairs with texts that the row writes.

- **Why the legend.** It has all four statuses whichever the components have, so the row names no component. On the fixture's page no component is planned since the FAB menu has elements.
- **The glyphs' own texts** come from the same map, `STATUS_LABELS`. RM5 compares each glyph's text with that map's, so with this row a wrong text fails in the legend and in a glyph. Home draws the same map, which HM3 checks.

**Witnesses,** each a run of the whole file in Chromium on a new build of the site ([output](checks/mutations.txt)):

| The texts in each other's place in `STATUS_LABELS` | Rows that fail | Pass |
| --- | --- | --- |
| _planned_ and _not started_ | The new row alone | 41 of 42 |
| _available_ and _in progress_ | The new row, and RM5's row on the counts | 40 of 42 |

**Unmutated,** `roadmap.node.test.ts` and `home.node.test.ts` pass in Chromium, 151 of 151.

## #1227: the comment

**The issue's evidence covers one case,** the observer that disconnects and observes again. A [probe](probes/resize-observer-order.mjs.txt) without the package reads the order in eleven cases, five times each, in Playwright's Chromium 158, Firefox 159 and WebKit 27.2, with the helper called in an animation frame's callback and in a task ([readings](checks/resize-observer-order.txt)). Each case gave one order in its five runs, and the same one for both ways to call the helper.

| The other observer | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| Goes on observing | before the helper | before | before |
| Observes one more element after the call | before | before | before |
| Disconnects and observes again before the call | before | before | before |
| Disconnects, or unobserves, and observes again after the call | before | **after** | before |
| Was created before the call, and first observes after it | before | **after** | **after** |
| Is created after the call | after | after | after |
| Reports a size that another observer's callback changed | after | after | after |

The fourth line agrees with the readings that the issue names. The old comment was also wrong in the fifth line, for Firefox and WebKit, and in the last line, for all three. The new comment states each line that comes later.

**The comment inside the helper** speaks of the helper's own observer alone, which is created in the call: its first report comes after those of the observers that were observing already, in the three engines. That doesn't hold for every observer that starts observing. One that was created earlier and observes for the first time reports before them in Chromium, and one that disconnected and observes again does so in Chromium and WebKit ([the review's readings](../reviews/test-texts-1/checks/resize-observers.txt), its finding `reviewer-1`).

**No row changes.** The helper's code is as it was.

## Checks

- `tests/tabs`, the behavior rows, which are the only ones that call `resizeObserved`: 143 of 143 in Chromium.
- The root's `typecheck`, and `fmt` and `lint` on the two changed test files, pass. The scan for legacy patterns finds nothing.

## Not checked

- Safari itself. The WebKit readings are Playwright's.
- The new row in Firefox and WebKit, which the merge queue runs. It reads the built HTML and starts no browser of its own.
