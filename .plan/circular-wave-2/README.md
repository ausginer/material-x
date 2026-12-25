# The wave of a circular progress indicator after two changes in one frame

The repair of #1058 r1, read on 2026-12-24 on `material-x/circular-wave-2`, from `4e34f649e`. The cause and the readings before it are in [`circular-wave-1`](../circular-wave-1/README.md).

**The mechanism.** Each change of the shape moves the `<animate>` that it begins to the end of the arc's path, and then begins it. Of two that begin at the same time of the SVG's clock, the later one in the document wins, so the last change always wins. The template keeps both elements, and neither gets another parent.

**The lint rule.** `ydin/no-added-nodes` refuses every `append`. The call has a disable of that rule for its one line, which is the package's first. It adds no element, and `repo:RD-129` property 1 forbids a move to another parent only.

**Not taken:** `beginElementAt()` with an offset past the other's begin. It needs the last begin time as state, and a frame drawn while the clock stands still would show the shape before the last change.

## Readings

[`tied-rounds.browser.test.ts`](probes/tied-rounds.browser.test.ts.txt) says how to run it.

| Reading | Without the repair | With it |
| --- | --- | --- |
| The steps of _should grow the wave on standard when the progress passes 0.1_, 300 rounds in Firefox, 300 ms idle before each | 189 rounds tied, and 189 read the flat arc | 190 rounds tied, and none read the flat arc |
| The three rows that expect the wave (#1058), in Chromium and in Firefox | Fail | Pass |
| The row that expects the ring (#1058), in Chromium and in Firefox | Passes | Passes. It fails in Chromium when the wave wins every tie |
| Changes in later frames, with the clock paused and moved by the probe, in Chromium and in Firefox | The troughs of the ten steps | The same troughs, to 0.01dp |

WebKit wasn't run here. CI runs it.

**A third change during the second starts from the wrong shape, with the repair and without it.** The probe's second test reads it: a wave that has grown for 250 ms and then flattened for 100 ms has its troughs at 19.08dp, and a change back to the wave starts from 21.97dp. The arc then ends in the right shape. This repair doesn't change it.

## The architect's rulings

By the architect, 2026-12-24, at `4009d6d8e`, on the implementer's two questions, which the coordinator relayed.

**The disable of `ydin/no-added-nodes` is allowed.** The ruling is in [`repo:RD-129`](../decisions/RD-129.md), because it holds for other components too.

**The third change is a finding of its own, #1065,** and #1064 doesn't repair it. It is a real defect of tier A, and the plan's `CP-D4` already forbids it. It isn't #1058's: it happens in every engine, on changes in different frames, and it ends in the right shape. Its repair needs another mechanism, because the order of the two elements doesn't decide from which shape a change starts. #1058's third property said that every change in a later frame starts from the current shape, which was false on `main` too, so it now leaves this case out.

[`third-change.browser.test.ts`](probes/third-change.browser.test.ts.txt) reads it in the three engines, with the same result with the repair and without it ([readings](checks/third-change.txt)). Three quick changes aren't needed. A wave that has grown to its end, flattens for 250 ms and turns back jumps from 19.28dp to 21.99dp:

| Connected | Then | Troughs before the last change | 1 ms after it |
| --- | --- | --- | --- |
| Flat | The whole wave, flattening for 250 ms, back to the wave | 19.28dp | 21.99dp |
| Wavy | The ring, growing for 100 ms, back to the ring | 20.40dp | 18.80dp |
| Flat | Growing for 250 ms, flattening for 100 ms, back to the wave | 19.01dp | 21.99dp |
| Wavy (control) | Flattening for 250 ms, back to the wave | 19.28dp | 19.29dp |
| Flat (control) | Growing for 100 ms, back to the ring | 20.40dp | 20.39dp |

A change that goes back to the shape of the connection is right, because the path's own `d` has that shape.

## The merge of `main` with #1009

Merged on 2026-12-25, `8bbc48fc7` into `5c982c3b3`, under the four conditions of the [acceptance of #1058](https://github.com/ausginer/material-x/issues/1058#issuecomment-8038296791). #1009 moved the function that this repair changes from the element's constructor to [`hooks/useArcShape.ts`](../../packages/material-x/src/progress-indicator/hooks/useArcShape.ts).

- **The one conflict** was in `circular-progress-indicator.ts`. The file is `main`'s, unchanged. The move of the `<animate>`, its comment and its one-line disable are in the hook, before `beginElement()`.
- **The hook's documentation** has this branch's text on the time before the connection's callback. `main`'s text said that an `<animate>` begun before the connection would stay over the connection's own, which the move makes false.
- **Nothing else of the indicator differs from `main`** in `src/`.

| Reading on the merged code | Result |
| --- | --- |
| The files of `tests/progress-indicator/` without the visual ones, and the three `reduced-motion` files, in Chromium | 12 files, 330 rows passed |
| The same in Firefox | 12 files, 326 rows passed, 4 skipped |
| The same in WebKit | 12 files, 321 rows passed, 9 skipped |
| `circular-progress-indicator.browser.test.ts` in Chromium, without the `append` | The three rows that expect the wave (#1058) fail, and the other 52 pass |

The engines ran one at a time. Rows of other sessions could run on the machine at the same time.
