# The bar stops at the tab that was selected last, in Firefox too

For [#1378](https://github.com/ausginer/material-x/issues/1378) at revision 4, by the [plan](tabs-smooth-bar-plan.md) and its rulings, with [`repo:RD-270`](../decisions/RD-270.md) property 1. The source and the rows are those of `cd32dbf15`.

## The repair

In [`useBarScroll.ts`](../../packages/material-x/src/tabs/hooks/useBarScroll.ts), when the page selects a tab that is in view already, or at most one pixel out of it, and the bar's computed `scroll-behavior` is `smooth`, the bar moves to both of its ends and then to the place that shows the tab, instantly, in one task.

- **The moves go to the ends and not by one pixel to each side,** by [ruling 5](tabs-smooth-bar-plan.md#rulings-on-the-feature-proof). The script asks for the bar's whole scroll width to each side, and the browser limits that to the ends, in both directions of the text.
- **A distance of up to one pixel counts as in view,** by [ruling 3](tabs-smooth-bar-plan.md#rulings-on-the-report). In Firefox, in left-to-right text, the last tab can be 0.00002px out of view at the bar's end, by a rounding error ([readings](checks/label.txt), [more](checks/end.txt)).

## A bar that snaps

The probe of ruling 5 ran in Firefox on the unit's own source, with `proximity` and `mandatory` and the alignments `start`, `center` and `end` ([readings](checks/snap-own-source.txt), [probe](probes/snap-own-source.mjs.txt)). The one-pixel moves ran beside it as a control:

| Moves | Snapping bars that ran to the far end or cut off more than 3.2px |
| --- | --- |
| To both ends, the unit's source | 0 of 1197 |
| One pixel to each side | 16 of 1173, by up to 1029px |

With the alignment `end`, the page's own snap position cuts off up to 3.2px of the tab, as `RD-270` allows. Without snapping, neither cut off a tab, in 205 and 201 bars.

## Rows

Ten rows in `tabs.browser.test.ts`, five for each of the two elements:

| Row | Fails with |
| --- | --- |
| The first tab, 20ms after the first selection, at the bar's start | `main`'s call, in Firefox |
| The last tab, 20ms after the first selection, at the bar's end | `main`'s call, and the repair only where the distance is 0, in Firefox |
| The first tab that the bar shows whole once it has moved by 100px | `main`'s call, in Firefox |
| A tab that is half a pixel out of view, in a bar at rest | A last move to the bar's old place, in each engine |
| A tab in view, in a bar without a smooth scroll: no move and no `scroll` event | The repair on every bar, in each engine |

- **Each of the first three** reads up to eight bars, of at most 32, in both directions in turn. A bar counts when the second tab is in view at its selection and the far one isn't yet. The row fails when none counts.
- **The row of the moved bar runs in WebKit too,** and no row of the unit is skipped in any engine.
- `scrollRested` is in `tests/browser.ts`, because the tabs' rows and the carousel's use it. Its JSDoc and that of `readCuts` say what `proof-3` asked for.

The tabs' behavior and spec files, and the two carousel files that the unit changes, without a mutation ([readings](checks/ends-rows.txt)):

| Engine   | Passed | Skipped by an engine condition | Failed |
| -------- | -----: | -----------------------------: | -----: |
| Firefox  |    433 |                              8 |      0 |
| Chromium |    441 |                              0 |      0 |
| WebKit   |    378 |                             63 |      0 |

## Mutations

The ten rows, with each mutation ([readings](checks/ends-rows.txt), [configuration](probes/ends-mutations.config.mts.txt)):

| Mutation | Firefox | Chromium | WebKit |
| --- | --- | --- | --- |
| The call of `main` | 6 fail, in each of three runs | 0 | 0 |
| The repair only where the distance is 0 | 2 fail, at the bar's end | Not run | Not run |
| The repair on every bar | 2 fail | 2 fail | 2 fail |
| The last move goes to the bar's old place | 2 fail | 2 fail | 2 fail |

Chromium and WebKit don't have the fault, so `main`'s call fails nothing there. A move to one side only and a move by one pixel owe no row, by rulings 2 and 5. The [probe](probes/delay.browser.test.ts.txt) of the move to one side shows that both sides are needed: without one of them, the bar cut off the tab by 2065px ([readings](checks/one-side.txt)).

## The reading in Chromium

In Chromium, in right-to-left text, a first tab that is already out of view by a few pixels at the second selection can stay cut off. It is a fault of its own, #1420, and `main` has it too. The bar makes the same call there with this unit and without it, so the unit neither causes nor repairs it ([readings](checks/chromium.txt), [more](checks/chromium-selection.txt)).

## Limits

- Safari itself and a phone weren't read, nor a visitor's scroll in Firefox during the selection.
- The fault under a CSS `zoom` is #1427 and isn't repaired here.
- The machine's load was 24 to 40 on 12 cores in the runs on `cd32dbf15`.
