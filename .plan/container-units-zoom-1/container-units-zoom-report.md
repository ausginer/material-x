# Container units under a CSS zoom (#1236): the report

**Implemented 2026-12-28 by the implementer, on `material-x/container-units-zoom-1`,** from `main` at `f22b69630`, on the coordinator's task for #1236 r0. [`repo:RD-265`](../decisions/RD-265.md) says that a page with a `zoom` is real. The unit changes no decision.

## The repair

**Each sheet measures the width against a height that it knows.** In a container of 1000px of height, WebKit gives `100cqh` the same error as `100cqw`. So `100cqw * tan(atan2(1000px, 100cqh))` is the width, in every engine and at every `zoom` that I read ([readings](checks/ratio.txt)). It stays right when WebKit repairs the fault, because the ratio is then 1.

- **Percentages, as in the date picker, aren't enough here.** The height of a wavy line's cap is a cosine of its place, and a label's opacity is a number. Both need the width as a number, and Chromium takes no percentage in `atan2()`.
- **The known height is large because layout rounds it.** With 4px, the height of a flat indicator, a width of 360px at `zoom: 0.8` is 1.1px off, in Chromium too, which is right on `main`. With 1000px no width that I read is off by more than 0.02px.
- **The tall box changes nothing around it** ([readings](checks/ruler.txt)). It isn't positioned, so the parts take their places from the same box as before.

| Element | New elements in the shadow tree |
| --- | --- |
| `mx-linear-progress-indicator` | `.clip`, which has no height and hides the tall box from the page's scroll, and `.ruler`, the container. The host is no container any more |
| The three carousel items | `.ruler` around the label's slot. `.host` clips it already, and stays the container of a page's `@container` rules |

**One element fewer in the indicator was possible, and I didn't take it.** `.indicator` could be the container, but then each part has to be mirrored alone in a right-to-left page. That moved some of the antialiasing at `zoom: 1`, mostly at fractional places, in the three engines.

**A page can see one difference.** For a label's content, the nearest container now has a height, of 1000px. So a page's `cqb` or `cqh` there, or a `@container` rule on the height, reads that box and not one outside the carousel. The documentation promises the item's width alone, and that is as it was.

## The properties

| Property | Witness | Before | Now |
| --- | --- | --- | --- |
| 1, the indicator | `linear-progress-indicator.browser.test.ts`: the runs of the lines, the track and the stop indicator, at 1.25 and 0.8 against 1. At 0.5 and without a value, flat and wavy: 8 rows. For a wavy one also the height of the lines and caps: 4 rows | The 8 rows fail in WebKit, and one of the 4 | Pass in the three engines |
| 2, the labels | `carousel-layout.browser.test.ts`: the first five labels at 360px, at 1.25 and 0.8, for each kind of item: 6 rows | The 6 rows fail in WebKit | Pass in the three engines |
| 3, `zoom: 1` | 174 states, compared byte by byte ([readings](checks/zoom-one.txt)) |  | None changed, in the three engines |

- **An indicator without a value and a wavy one had the fault too,** which #1236 lists as not read.
- **"Before"** is the new rows on `main`'s source. None fails there in Chromium or Firefox.
- **One more row** reads that the indicator adds nothing to the scroll of the box that it fills.
- **The progress indicators' and the carousel's files,** with `private-properties` and `axe`, pass: 708 tests in Chromium, 506 in Firefox and 487 in WebKit, the others skipped there by their own conditions. The visual rows run in CI alone.
- **The helper `read()` of the indicator's rows** takes a `zoom`, and its white margin is 20px in place of 4. At `zoom: 0.8`, 4px isn't a whole number of pixels, and the rows then read between two.

## Mutations

[`checks/mutations.txt`](checks/mutations.txt) has the failing rows of each of the 11.

- **Five put `100cqw` or `100cqi` back** in a place that the rows can see. Each fails in WebKit alone.
- **Three fail in both engines that I ran:** no clip, a positioned `.ruler`, and a `.ruler` without a known height in the item.
- **One puts it back in the width itself,** and fails in WebKit alone.
- **Two survive:**
  - **`100cqw` in the wavy stop indicator's shrinking.** It shrinks only where the line's end already covers it, in the same color, so nothing drawn changes.
  - **A known height of 4px in the indicator.** Its error is under the rows' tolerance of 1.25px, which is one pixel at `zoom: 0.8`. The [readings](checks/ratio.txt) show the error.

## Size

Each changed element grows by 45 to 52 bytes, and every budget holds ([readings](checks/size.txt)). The row `complete` grows by 308. The build renames all private properties together, so unchanged elements move too, from −67 to +39.

## Other container units

**None in `packages/material-x/src`.** The two sheets had the only ones, in `.css`, `.ts`, `.tsx`, `.html` and `.mdx` files. `packages/site/src` has two size containers, in `home.styles.css` and `code-card.styles.css`, and no container unit. `mx-modal-date-picker` isn't on `main`, and #1178 repairs it.

## Not read

Safari itself, whether WebKit has a report of the fault, and a vertical writing mode.
