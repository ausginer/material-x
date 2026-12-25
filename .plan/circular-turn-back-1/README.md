# The wave of a circular progress indicator when a change turns back during another one

The repair of #1065 r2, on `material-x/circular-turn-back-1`, from `42c8d6a58`. The cause is in the finding, and the readings before the repair are in [`circular-wave-2`](../circular-wave-2/README.md).

**The mechanism,** in [`hooks/useArcShape.ts`](../../packages/material-x/src/progress-indicator/hooks/useArcShape.ts). The `<animate>` that a change begins gets a `from`, so it no longer starts from what lies under it:

| The change | Its `from` |
| --- | --- |
| At once: on a connection, on a change of `wavy`, or under reduced motion | Its own end |
| From rest | The other element's end |
| During another change | The shape on the screen |

**The shape on the screen** is the ring's coordinates mixed with the wave's at the current amplitude. The two are the same lines, and an `<animate>` mixes them in the same way. The amplitude comes from one point of the drawn path: its middle, which is the trough at 6 o'clock.

**The decisions hold.** The template keeps its two `<animate>` elements, and each change begins the matching one (`repo:RD-88` property 4). No element is added or gets another parent (`repo:RD-129`). The hook takes the same arguments, so the lookup of the two elements stays for #1094.

## The path of a change that turns back

**Property 2 of #1065 r2 requires it:** a change during another one goes from the shape on the screen to its own end, on its own easing over its whole time, and the former change has no more part in it. The architect added the property on this repair's question, because the shapes between differ from `main`'s, also in the two control cases, which had no jump.

On `main`, the former change went on under the new one, so the wave first moved on in the old direction. With the repair, the wave goes from its start to its end on the easing. The troughs' radius in dp, in Chromium:

| Case | Time after the turn back | `main` | With the repair |
| --- | --- | --- | --- |
| Connected wavy, flattens for 250 ms, back to the wave (18.8) | 1 ms | 19.29 | 19.29 |
|  | 100 ms | 19.35 | 19.04 |
| Connected flat, grows for 100 ms, back to the ring (22) | 1 ms | 20.39 | 20.40 |
|  | 250 ms | 19.40 | 20.64 |

All five cases are in [the readings](checks/third-change.txt).

## Rows

- **The three witnesses** fail at `42c8d6a58` in Chromium, by 2.69dp, 1.60dp and 2.98dp, and pass with the repair.
- **Property 2's row** reads the troughs 250 ms after a turn back to the ring, where 20.65dp is due. In Chromium it reads 20.64dp with the repair, and 19.39dp at `42c8d6a58`, where it fails.
- **A new row turns a change back while the indicator is hidden,** because the repair reads the path's geometry there.
- **With the repair, in Chromium:** the behavior, accessibility and spec files of the indicator, `progress-indicator-upgrade` and the two `reduced-motion` browser files, 210 rows, all pass. The two node files pass, 12 rows. No existing row changed.
- **Not run here:** Firefox and WebKit, which CI runs, and the visual rows.

## Cost

**Reading the shape forces a layout,** so only a change during another one reads it. The task changes 100 indicators, and the figures are the medians of two runs, in ms ([probe](probes/change-cost.browser.test.ts.txt), [readings](checks/change-cost.txt)):

| 100 indicators change    | `42c8d6a58` | With the repair |
| ------------------------ | ----------- | --------------- |
| From rest                | 2.5 and 1.8 | 2.8 and 2.7     |
| During the change before | 2.3 and 1.5 | 82 and 63       |

One indicator that turns back takes under 1 ms. The architect accepted the cost and the size in r2, and property 2 limits the layout to a change during another one.

**Size,** in Brotli: the entry goes from 3772 B to 3960 B, and `complete` from 57396 B to 57662 B.

**Not taken:** the amplitude computed from the clock. It reads no layout, but needs the easing's curve in the script and the start of every change that was turned back.
