# Feature proof: the tooltips' rows count `close` after its task

- **Reviewed:** `12ff9858a8c7c6fa025878df87e044c0a672365d`, on `material-x/tooltip-close-rows-1` (#833), from `30cf44fad`.
- **Contract:** #811 r1, which names no decision.
- **Verdict: #811 r1 is met,** and the head is accepted. One sentence of the pull request's description is wrong (`reviewer-1`, tier C). `reviewer-2` is older than this unit and doesn't hold it.

## What was read

| Required property | Reading |
| --- | --- |
| 1. One `close`, read after its `toggle` | Met. At 40 ms busy, each of the four rows passed in 50 of 50 runs in Chromium and WebKit, and in 350 of 350 in Firefox. |
| 2. No `close`, read after a late one would come | Met. Each of the two rows fails in every run, in the three engines, when the tooltip fires a `close` in a task after the call or the removal. |
| 3. A wrong count is still found | Met. Each of the four rows fails in 20 of 20 runs, in the three engines, with no `close` and with two. |
| No source file of the package changes | Met. Under `packages/`, the diff has two test files and their fixtures. |

- **The unmutated pass.** Chromium ran locally: 169 passed and 2 skipped in the five files of `tests/tooltip` other than the visual one. Firefox and WebKit are from `verify`'s run [50044297511](https://github.com/ausginer/material-x/actions/runs/50044297511) on the reviewed head, where the same files pass in both jobs.
- **Baselines:** the unit changes nothing that a visual row draws, and has no proposal. Nothing was inspected.
- **Not covered:** the long-press row, which #811 leaves as it is, and rows of other components.

## The old wait

Property 1 says that _"should close on close(), with one close"_ fails in some runs in Firefox without the repair.

- **The row itself** failed in 20 of the implementer's 200 busy runs, and in none of my 350.
- **The same calls in a loop** that starts them from a timer show the fault, where the row starts them straight after a frame. At 40 ms busy, one frame came before `close` in 300 of 300 tries in Firefox and in WebKit, and in 19 of 300 in Chromium. The fixture read one `close` in all of them ([probe](probes/frame-and-fixture.browser.test.ts.txt)).

So the repair is needed, though the row itself seldom shows it. The hide row and the "second shows" row failed with the old wait in 50 of 50 busy runs in WebKit too, where the report had no reading.

## The fixture

`queuedTogglesFired` does what its comment says in the three engines ([probe](probes/fixture-order.browser.test.ts.txt)). In 100 tries with the page free and 100 at 40 ms busy, nothing came late: the tooltip's `close`, the `toggle` of five other popovers and of a `<details>`, a timer set before the call, and a timer set in the last of those popovers' `toggle`. An open plain tooltip and an open persistent rich tooltip stay open, and the marker is removed.

## The two limits in the report

**The click row never failed with the old wait, because it was never exposed.** The `click` helper waits for the driver's release and then for a frame of its own, before the row's wait. With 40 ms busy in the button's `click`, `close` had come by the end of the release in 30 of 30 runs in each engine. #811 lists the row by reading, and says under _Not read_ that its order wasn't read. Property 1 asks only that the row passes, so nothing is missing. The new wait is harmless there, and keeps the four rows alike.

**The `isConnected` check is outside #811.** Property 2's witness is a late `close`, which both rows catch. Without the check, all five files of `tests/tooltip` still pass in the three engines. The removal row can't cover it in any engine: the platform queues no `toggle` to closed when an open popover is removed. What the check does instead is `reviewer-2`.

## Mutations

Repeated in the three engines ([readings](checks/readings.txt), [changes to the unit's script](probes/witnesses.patch.txt)). None was read from the implementer's record alone.

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| The old wait, 40 ms busy | No row fails | 2 rows fail | 2 |
| No `close` | 4 | 4 | 4 |
| Two in the `toggle` | 4 | 4 | 4 |
| Two, the second in a later task | 4 | 4 | 4, with a timer |
| `close()` of a closed tooltip fires one, from a timer or a `toggle` | 1 | 1 | 1 |
| The removal fires one from a timer | 1 | 1 | 1 |
| No `isConnected` check | Survives | Survives | Survives |

The implementer's second `close` in a later task uses `scheduler.postTask`, which Playwright's WebKit doesn't have, so it fired nothing there and no row failed. I repeated it in the three engines with a timer that no row fakes.

## Findings

### `reviewer-1` (tier C): the description says that the browser fires `close`

- **Finding:** #833's description says _"The browser fires `close` from a queued `toggle`"_.
- **Current behavior:** the browser queues and fires the popover's `toggle`. The tooltip's own listener fires `close` from it (`useTooltipBehavior.ts`, the `toggle` listener).
- **Why it is a problem:** a reader of the description looks for a platform event that popovers don't have. The rest of the description agrees with the readings.
- **Required property:** the description says that the tooltip fires `close`, from a `toggle` that the browser queues. It needs no commit.

### `reviewer-2` (tier A, older than this unit): a tooltip closed and then removed in one task fires no `close`

- **Finding:** `close()` followed by `remove()` in the same task closes the tooltip with no `close`.
- **Current behavior / contract:** `repo:RD-155` property 6 says that the host fires `close` _"each time the tooltip closes, by any way"_, and excepts a tooltip _"removed from the document while open"_. This one is already closed when it is removed. Both tooltips' pages say that the host fires `close` each time it closes.
- **Why it is a problem:** a page that closes a tooltip and removes it at once never gets the event that the documentation promises. The source comment explains the `isConnected` check by the removal of an open tooltip, which fires no `close` without the check too.
- **Evidence:** in the three engines, `show()`, `close()` and `remove()` in one task give a `toggle` to closed and 0 `close` events with the check, and 1 without it. An open tooltip that is removed gives no `toggle` to closed, and 0 either way ([readings](checks/readings.txt)). Only `mx-tooltip` and `close()` were read.
- **Required property:** the tooltip and `RD-155` property 6 agree about a tooltip that closes and then leaves the document before its `toggle`, and a row shows it.
- **Route:** the architect, who rules which of the two is right. It doesn't hold #833.
