# The wave of a circular progress indicator when a change turns back during another one

The repair of #1065 r3, on `material-x/circular-turn-back-1`, from `42c8d6a58`. The cause is in the finding, and the readings before the repair are in [`circular-wave-2`](../circular-wave-2/README.md). The branch's first repair, up to `62e3c9adf`, read the start from the drawing. The [review](../reviews/circular-turn-back-1/feature-proof-claude.md) didn't accept it, and r3 requires a computed start.

**The mechanism,** in [`hooks/useArcShape.ts`](../../packages/material-x/src/progress-indicator/hooks/useArcShape.ts). The `<animate>` that a change begins gets a `from`, so it no longer starts from what lies under it:

| The change | Its `from` |
| --- | --- |
| At once: on a connection, on a change of `wavy`, or under reduced motion | Its own end |
| From rest | The other element's end |
| During another change | The shape on the screen |

**The shape on the screen** is the ring's coordinates mixed with the wave's at the current amplitude. The two are the same lines, and an `<animate>` mixes them in the same way.

**The amplitude is computed, and no geometry is read** (property 2). The hook keeps two values of the last change that takes time: the amplitude that it started from, and its begin on the SVG's clock. A change that turns back moves that amplitude toward the former change's end by the former change's easing at the time since its begin. The browser evaluates the easing, on an `Animation` without a target that never plays, so the script has no curve of its own. The two values also carry a change that was itself turned back, and two changes in one task.

**At rest nothing is computed or mixed.** When the last change's time is over, or it took no time, the `from` is the other element's end as the template writes it.

**The decisions hold.** The template keeps its two `<animate>` elements, and each change begins the matching one (`repo:RD-88` property 4). No element is added or gets another parent (`repo:RD-129`). The hook takes the same arguments, so the lookup of the two elements stays for #1094.

## The path of a change that turns back

**Property 2 requires it:** a change during another one goes from the shape on the screen to its own end, on its own easing over its whole time, and the former change has no more part in it. The architect added the property on this repair's question, because the shapes between differ from `main`'s, also in the two control cases, which had no jump.

On `main`, the former change went on under the new one, so the wave first moved on in the old direction. With the repair, the wave goes from its start to its end on the easing. The troughs' radius in dp, in Chromium:

| Case | Time after the turn back | `main` | With the repair |
| --- | --- | --- | --- |
| Connected wavy, flattens for 250 ms, back to the wave (18.8) | 1 ms | 19.29 | 19.29 |
|  | 100 ms | 19.35 | 19.04 |
| Connected flat, grows for 100 ms, back to the ring (22) | 1 ms | 20.39 | 20.40 |
|  | 250 ms | 19.40 | 20.64 |

All five cases are in [the readings](checks/third-change.txt). They are the first repair's, and the computed start reads the same in each.

The review's probes read the repair in Chromium, Firefox and WebKit ([readings](checks/repair.txt)): 0 of 96 paths on a stopped clock are wrong, and 0 of 30 on the running clock. After 30 turns in a row, the path is within 0.03dp of the due one.

## Rows

- **The three witnesses** fail at `42c8d6a58` in Chromium, by 2.69dp, 1.60dp and 2.98dp, and pass with the repair.
- **Property 2's row on the path** reads the troughs 250 ms after a turn back to the ring, where 20.65dp is due. It fails at `42c8d6a58`, by 1.26dp.
- **Property 2's row on two changes in one task** reads the troughs 1 ms after them, where 18.8dp is due. It fails at `42c8d6a58` in the three engines, and at `62e3c9adf` in WebKit, by 3.19dp each time.
- **A row turns a change back while the indicator is hidden.**
- **With the repair:**
  - The behavior file passes in the three engines: 61 rows in Chromium and Firefox, and 60 in WebKit, which skips one.
  - In Chromium, the behavior, accessibility and spec files of the indicator, `progress-indicator-upgrade` and the two `reduced-motion` browser files have 61, 7, 32, 6, 95 and 42 rows. All 243 pass. At `62e3c9adf` they had 242, and this record wrongly said 210, without the spec file's 32.
  - The node files `circular-template`, `wave` and `reduced-motion` pass, 13 rows.
- **Not run here:** the visual rows, which CI runs.

## Cost

Medians in ms of the review's [cost probe](../reviews/circular-turn-back-1/probes/review-1104-cost.browser.test.ts.txt), for one task that changes 100 indicators ([readings](checks/repair.txt)). The machine was under load, so compare the columns and not the absolute numbers:

| 100 indicators change    | Engine   | `42c8d6a58` | With the repair |
| ------------------------ | -------- | ----------- | --------------- |
| From rest                | Chromium | 2 to 3      | 1 to 2          |
|                          | WebKit   | 5           | 5 to 6          |
|                          | Firefox  | 52 to 65    | 89 to 97        |
| During the change before | Chromium | 2           | 19              |
|                          | WebKit   | 4 to 5      | 23 to 24        |
|                          | Firefox  | 69 to 72    | 115 to 118      |

- **Firefox's readings vary by more than the difference:** in an earlier pair of runs, a change from rest took 117 to 118 ms at `42c8d6a58` and 69 to 70 ms with the repair, and one during another change took 111 to 113 ms and 110 to 112 ms.
- **One indicator** that turns back takes 0.4 ms in Chromium, and at most 1 ms in the other two, whose clock counts whole milliseconds.
- **The first repair,** which forced a layout for each turn, took 122 to 126 ms in Chromium, 261 to 279 ms in WebKit and up to 826 ms in Firefox in the review.

**Size,** in Brotli: the entry goes from 3772 B at `42c8d6a58` to 4027 B, and `complete` from 57396 B to 57581 B. The architect's probe, whose reading r3 accepts, has 4008 B. The other 19 B leave out the mixing at rest, which takes his probe 15 to 22 ms for 100 changes in Chromium and WebKit.

## Not taken

- **The amplitude read from the drawn path,** as at `62e3c9adf`: it forces a layout, and in WebKit it is out of date for the rest of a task that moved an `<animate>`.
- **The easing's curve in the script:** the browser has it.
- **One way for every change, with the mix also at rest:** it is a little smaller, and costs each change from rest what a turn back costs.
