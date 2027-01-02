# The bar stops at the tab that was selected last, in Firefox too

For [#1378](https://github.com/ausginer/material-x/issues/1378) at revision 2, by the [plan](tabs-smooth-bar-plan.md), with [`repo:RD-270`](../decisions/RD-270.md) property 1. The base is `a364dbbd1`, which has `main` at `ced11b9c0`. `RD-270` and its status don't change.

## The repair

In [`useBarScroll.ts`](../../packages/material-x/src/tabs/hooks/useBarScroll.ts), when the page selects a tab that is in view already and the bar's computed `scroll-behavior` is `smooth`, the bar moves one pixel to each side and back, instantly, in one task.

**It covers one case more than the plan's scratch change,** which acted only where the distance to the tab was 0. In Firefox, in left-to-right text, the last tab can be 0.00002px out of view when the bar is at its end, by a rounding error ([readings](checks/label.txt)). The bar rounds that up to one pixel and asks for a place past its end, which changes nothing, so Firefox goes on as before. With the scratch change, 7 of 16 groups there cut off the last tab, by up to 377px. So the repair acts where the distance is at most one pixel, and ends at the tab's place. None of the 32 groups in both directions is then cut off ([readings](checks/end.txt)).

## Rows

Six rows are new in `tabs.browser.test.ts`, three for each of the two elements:

| Row | Without the repair, in Firefox |
| --- | --- |
| The first tab, 20ms after the first selection, at the bar's start | Fails |
| The fifth tab, once the bar has moved by 100px | Fails |
| The last tab, 20ms after the first selection, at the bar's end | Fails. It is not in the contract, and is for the rounding above |

Each row reads eight bars in which the second tab is in view at the second selection, of at most 32, in both directions in turn. It fails when there is none.

- **One bar at a time,** and not groups of eight as the plan has it. The bars of a group have almost the same result, and in WebKit a group of eight delays the first frame.
- **The row of the fifth tab doesn't run in WebKit.** This departs from the contract, which names no engine. On this machine, the first step that WebKit draws of the scroll is past the fifth tab: in 12 of 12 single bars ([readings](checks/one-bar.txt)), and in 63 of 64 bars of an earlier form of the row, in groups of eight, whose output isn't kept. The row would fail there because it counts none. The other two rows run there.

`scrollRested` moved from the carousel's fixtures to `tests/browser.ts`, because the tabs' rows use it too.

The tabs' files, behavior and spec, with the repair ([readings](checks/repair-rows.txt)):

| Engine   | Passed | Skipped by an engine condition | Failed |
| -------- | -----: | -----------------------------: | -----: |
| Chromium |    386 |                              0 |      0 |
| Firefox  |    379 |                              7 |      0 |
| WebKit   |    338 |                             48 |      0 |

The carousel's files pass in Chromium, 251 rows.

## Mutations

The six rows in Firefox, twice for each mutation ([readings](checks/repair-rows.txt)):

| Mutation                                | Failing rows              |
| --------------------------------------- | ------------------------- |
| The call of `main`                      | 6 and 6                   |
| The repair only where the distance is 0 | 2 and 2, at the bar's end |
| The move away to the left only          | 1 and 0                   |
| The move away to the right only         | 0 and 0                   |

**The rows don't reliably catch a move to one side only.** The plan expected the row to fail with it at the bar's start. A [probe](probes/delay.browser.test.ts.txt) shows that both sides are needed: with a move to one side only, where the bar has no room on that side, the first scroll ran to its far end, and the bar cut off the tab by 2065px ([readings](checks/one-side.txt)). But this comes only in some timings. It came most surely when the second selection was in the second frame after the first and the script still read the old place: all 8 bars of the one group in view failed, for each side. No way was found for a row to bring it about. With both sides, no bar of the same probe was cut off.

## The reading that the plan left open

**It is a fault of Chromium that `main` has too, and this unit neither causes nor repairs it.** In right-to-left text, the page selects a far tab and then the first one, when the bar has moved by 2 to 10px. The bar asks for a smooth scroll back to its start, and sometimes rests 52 to 108px away from it, with the first tab cut off. It stays there.

| Chromium, bars that had moved at the second selection | Not at the start at rest |
| --- | --- |
| Right-to-left, with the repair | 11 of 136, in 5 groups of 8 |
| Right-to-left, with the call of `main` | 6 of 183, in 3 groups |
| Left-to-right, with the repair and with the call of `main` | 0 of 79, and 0 of 127 |

The plan's own probe showed it again as well, in 2 of its 128 groups with the repair, both right-to-left. The bar's calls are the same on both sides ([readings](checks/chromium.txt), [probe](probes/chromium.browser.test.ts.txt)). It breaks `RD-270` property 1, and #1378 says that Chromium has the second tab in view in each run. The bars of a group share a result, so the numbers don't show a difference between the two sides and can't exclude one.

**Not read:** why Chromium does it. A plain box gives no answer, because none of its bars had moved at the second call in right-to-left text. Nor was it read whether instant moves before the smooth scroll would repair it.

## Limits

- Safari itself, a phone, and a visitor's finger or wheel during the selection weren't read, as in the plan.
- The machine's load was 20 to 83 on 12 cores in all of these runs.
