# #1065, a circular progress indicator's change that turns back: feature proof

**Files were read at:** `62e3c9adf`, the head of `material-x/circular-turn-back-1` (#1104). **Change reviewed:** against its base `42c8d6a58`.

**Governing records:** #1065 r2, [`repo:RD-88`](../../decisions/RD-88.md) property 4, [`repo:RD-129`](../../decisions/RD-129.md) with its ruling of 2026-12-24, and the unit's [record](../../circular-turn-back-1/README.md).

**Lens:** feature proof.

**Verdict: not accepted at `62e3c9adf`.** In WebKit, a change that turns back in the same task as the change before it still jumps, by up to 3.2dp (`proof-1`). Everything else that #1065 requires holds in the three engines. `proof-2` is a question for the architect about the accepted cost, and `proof-3` is a number in the record.

## Scope

- **Read:** the whole diff, the hook, the element, the paths' generator, the test file and its helpers, and the two decisions.
- **Ran locally, one engine at a time** ([readings](checks/readings.txt)):
  - the affected files, unmutated, in Chromium: 11 files, 420 rows, all pass;
  - the base and six mutations in the three engines;
  - my own probes in the three engines: [the paths](probes/review-1104.browser.test.ts.txt), [changes in one frame](probes/review-1104-frame.browser.test.ts.txt) and [the cost](probes/review-1104-cost.browser.test.ts.txt);
  - the unit's cost probe in the three engines, and the architect's `third-change` probe in Firefox and WebKit.
- **From CI:** [run 51804145864](https://github.com/ausginer/material-x/actions/runs/51804145864) passes on `62e3c9adf`. It ended during this review. The affected browser files pass in its `firefox` and `webkit` jobs, except `axe.browser.test.ts`, which both skip.
- **Baselines:** the unit records no proposal and changes no drawing at rest, so no inspection is owed.
- **Not covered:** Safari itself, and WebKit's code.

## The properties

| #1065 r2 | Reading |
| --- | --- |
| `CP-D4`, the three witnesses | Hold in the three engines, and fail at `42c8d6a58` in each |
| 1, the rest of a change | Holds. Its rows pass in the three engines, and all 96 paths of the probe end in the right shape in each |
| 2, from the shape on the screen | Holds in Chromium and Firefox. **Fails in WebKit** for a second change in one task (`proof-1`) |
| 2, its row | Holds in the three engines, and fails at `42c8d6a58` in each, by 1.26dp |
| 2, the layout | Holds. See below |

**The repair in Firefox and WebKit.** For one change that turns back in a later frame, the five cases of the `third-change` probe read what they read in Chromium, within 0.01dp. After 30 turns in a row the path is within 0.03dp of the computed one in each engine. The page's `zoom`, a transform and right to left don't change the reading.

**The layout.** The hook reads the path's geometry in `readShape` alone, and calls it only before the end of the last change that took time. In each engine, the probe counts no such reading on a connection, from rest, on a change of `wavy`, on a move in the document or under reduced motion, and one reading of the shape for each turn. A change from rest costs what it does on the base.

**Not drawn.** An indicator that turns back under `display: none` and is shown again in the same task is at its own end 1 ms later in Firefox, and at the shape between in Chromium and WebKit. Nothing was on the screen when it turned back, and it ends in the right shape, so this isn't a finding.

## The mutations

All were repeated in the three engines, and none is read from the implementer's record, which has only the base's failures. The numbers are failed rows of `circular-progress-indicator.browser.test.ts`.

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| The base's source | 4 | 4 | 4 |
| M1. No `from` | 4 | 4 | 4 |
| M2. `from` is always the other element's end | 5 | 5 | 5 |
| M3. Every change that takes time reads the shape | 0 | 0 | 0 |
| M4. A change that turns back takes 250 ms | 1 | 1 | 1 |
| M5. No reading of reduced motion | 2 | 2 | 2 |
| M6. No `append` | 4 | 4 | 0 |

- **M3 passes, and the contract says why:** the review reads the source for the layout.
- **M6 passes in WebKit,** as in [#1064's review](../circular-wave-2/feature-proof-claude.md): its clock moves within a frame, so no two changes tie.

## The decisions

- **`repo:RD-88` property 4 holds.** The template keeps its two `<animate>` elements, and each change begins the matching one for 500 ms, or 1 ms under reduced motion.
- **`repo:RD-129` holds.** The hook adds no element and gives none another parent. Its lookup of the two elements was there before, and is #1094's.

## Findings

### proof-1 (tier A): in WebKit, a second change in one task starts from the connection's shape

- **Current behavior:** in WebKit, when the shape changes twice in one task, or with only a microtask between, the second change starts from the shape that the indicator had when it was connected, not from the shape on the screen.
  - An indicator is connected at 0.05, gets 0.5, and its wave grows to the end. It then gets 1 and 0.2 in one task. The troughs are at 18.80dp before, at 21.99dp 1 ms after, and at 20.40dp after 100 ms. The wave should stay whole.
  - One that is connected at 0.5 and rests as the ring at 0.97 gets 0.5 and 0.97 in one task. The troughs go from 22dp to 18.80dp, and the whole wave then flattens.
  - The same happens when the first of the two changes itself turns back another one: 18 of 30 cases on a running clock are wrong, by up to 3.16dp. On a stopped clock 53 of 96 paths are wrong, and 51 of them have two or more changes in the last task. The other two have a frame between the changes, but the clock stands still there.
- **Why it is a problem:** property 2 requires that a change during another one goes from the shape on the screen, and this is the jump that #1065 reports. A page that ends one process and starts the next in the same task reaches it.
- **Evidence:** the [readings](checks/readings.txt) of the frame probe and of the paths. Chromium and Firefox are right in all of these cases. A timer or a frame between the two changes gives the right start in WebKit too.
  - **The cause:** after the first change moves its `<animate>` with `append`, the path's geometry in WebKit is that of its own `d` for the rest of the task, and `readShape` reads that. Without the `append`, every case of the frame probe is right in WebKit. The `append` is what #1058 needs in Chromium and Firefox.
  - **It isn't a new jump:** the base is wrong in the same cases. The repair closes them in Chromium and Firefox, and not in WebKit.
  - **No row sees it:** _should draw the whole wave when the progress passes 0.95 and returns in one task (#1058)_ makes such a change, but reads the troughs 600 ms after it.
- **Required property:** property 2 holds in the three engines for a change in the same task as the one before it. A row reads the start of such a change on an indicator whose shape isn't the connection's, and fails in WebKit at `62e3c9adf`.

### proof-2 (tier A, for the architect): the cost was accepted on Chromium's numbers, and Firefox and WebKit cost more

- **Current contract:** Amendment 2 accepts 63 to 82 ms for 100 indicators that turn back in one task, and under 1 ms for one. Both were read in Chromium only.
- **Evidence:** medians in ms of my cost probe, on a machine under a heavier load than the implementer's, so compare the engines and not the absolute numbers:

  | One task, during a change | Base       | Head       |
  | ------------------------- | ---------- | ---------- |
  | 100 indicators, Chromium  | 3 to 4     | 122 to 126 |
  | 100 indicators, WebKit    | 8 to 9     | 261 to 279 |
  | 100 indicators, Firefox   | 124 to 136 | 826        |
  | 1 indicator, Chromium     | 0.2        | 1.2 to 1.3 |
  | 1 indicator, WebKit       | 0 to 1     | 2 to 3     |
  | 1 indicator, Firefox      | 0          | 2 to 3     |

  Firefox's 826 ms is for the changes to the ring. Those back to the wave read 100 ms, probably because the task before them outlasted the 500 ms, so they started from rest. The unit's own probe reads 499 to 640 ms there, and about 240 ms in WebKit.

- **Why it is a problem:** the reason for the acceptance doesn't cover the engine where the task blocks the page for more than half a second.
- **Required property:** the acceptance rests on readings of the three engines, and the unit's record gives them.

### proof-3 (tier C): the record's count of rows leaves out the spec file

- **Current behavior:** the record says that the behavior, accessibility and spec files, the upgrade file and the two `reduced-motion` files have 210 rows that pass.
- **Evidence:** at `62e3c9adf` those six files have 60, 7, 32, 6, 95 and 42 rows, which is 242. Without the spec file's 32 it is 210. All 242 pass here.
- **Required property:** the record's count is the count of the files that it names.
