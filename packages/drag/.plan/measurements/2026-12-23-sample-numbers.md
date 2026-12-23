# What a pointer sample's numbers cost, read 2026-12-23

**What was read:** `tests/hot-path.browser.test.ts`, `drag:DRI-17 hot path` › _"should allocate per sample only the CSS string a lifted write needs"_, for the amendment of [`DRD-83`](../decisions/DRD-83.md). **Tree:** `cc86af218` on `drag/drag-time-1`. **Browser:** Playwright's Chromium, headless, in the development container. **Reader:** the architect.

**How:** each run is the whole file in the `shipped` project. Each change below was made in the working tree and restored after the run. The row printed its bytes and the `clientX` and `clientY` of one move right before its window. Its warm-up, interval and keys weren't changed. The bytes per function are in [the readings](2026-12-23-sample-numbers.json), under the names in the first column.

- **Whole pixels:** the row's own moves, to `start.x + (i % 40)`, `start.y + 12`.
- **Fractional:** the same moves, 0.25 px and 0.5 px further. The event before the window read 105.25 and 32.5.
- **Without the field:** without `this.#drag.timeStamp = event.timeStamp` in `#move` and `#up`.
- **With an object:** `#move` also stores a new object on the `Drag`, right after the time.

| Readings | `Drag.timeStamp` | Moves | The kernel's bytes per move, one figure per run |
| --- | --- | --- | --- |
| `none-int` | not written | whole pixels | 3.07, 6.69, 8.44 |
| `field-int` | written | whole pixels | 17.05, 19.48, 23.49, 20.83, 18.85, 19.97, 22.33, 20.25, 16.69 |
| `none-frac` | not written | fractional | 33.36, 29.01, 30.89 |
| `field-frac` | written | fractional | 40.09, 46.68, 47.60 |
| `field-obj1-int` | written, and `{ x: this.#phase }` | whole pixels | 40.32, 34.84, 42.17, 41.13, 41.81 |
| `field-empty-int` | written, and `{}` | whole pixels | 39.72, 48.31, 50.48 |
| `field-obj-int` | written, and `{ x: event.clientX, y: event.clientY }` | whole pixels | 69.28, 73.12, 66.20 |

## Findings

1. **A number with a fraction costs about 10 to 14 B in this browser, and a whole coordinate costs nothing that the row resolves.** The time is such a number. So are both coordinates of a move that isn't on whole pixels.
2. **The kernel took memory for its numbers before `Drag.timeStamp`.** Without the field, fractional moves read 29 to 33 B per move, over the row's limit of 16. The row didn't show it, because it sends whole pixels only.
3. **The field adds about as much as one fractional coordinate.** Its bytes are in `#move`, where the kernel reads the event.
4. **With the field, one object per move still reads apart from none.** The highest of the nine readings without an object is 23.49 B, and the lowest of the five with the smallest one is 34.84 B.

## With a whole-number time

Read the same day, after the owner answered that the row keeps its limit of 16 and reads a whole-number time. In the row, before its list is composed, `Event.prototype`'s `timeStamp` getter was replaced by one that rounds the value, and restored after the test. The moves are the row's own, on whole pixels.

**The whole file,** by the architect, on the source of `cc86af218` and at `68fd4143a`, on a loaded machine. The first event's time before and after rounding is in [the readings](2026-12-23-sample-numbers.json) as `time`.

| Readings | `Drag.timeStamp` | The kernel's bytes per move, one figure per run |
| --- | --- | --- |
| `field-int-whole-time` | written | 7.85, 9.85, 8.96, 9.28, 12.61, 5.39 |
| `field-obj1-int-whole-time` | written, and `{ x: this.#phase }` | 30.73, 31.03, 38.93, 31.89, 31.75 |

The row at its limit of 16 also passed in three runs before these, without a printed figure.

**That row alone,** by Mx Architect Explainer, in a scratch clone at `cc86af218`, on a loaded machine. The coordinator relayed the figures, and the bytes per function weren't kept.

| `Drag.timeStamp` | Time | The kernel's bytes per move, one figure per run |
| --- | --- | --- |
| written | as it is | 22.15, 18.88, 19.27, 17.65, 18.40, 18.41 |
| written | whole | 10.63, 7.85, 9.84, 7.80, 10.52, 5.57 |
| written, and `{ x: this.#phase }` | whole | 35.36, 31.32, 28.93, 30.75, 32.89, 29.09, 27.64, 27.81, 33.96, 34.77, 33.77 |
| not written | whole | 5.25, 8.67, 4.77 |

**Finding 5. With a whole time, a limit of 16 separates the kernel from one object per move,** in the whole file and in the row alone. The highest reading without an object is 12.61 B, and the lowest with one is 27.64 B.

**Not read here:** the whole suite in one run, and CI.

**Not read in either part:** the effect on a frame's time, a move from a touch or a pen, another engine, and the getter of the [implementation report](../../../../.plan/bottom-sheets-1/implementation-report.md#the-contradiction).
