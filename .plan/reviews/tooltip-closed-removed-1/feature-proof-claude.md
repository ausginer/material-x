# Feature proof: a tooltip that closes and is removed at once fires its `close`, and `show()` of an open snackbar never throws

- **Reviewed:** `6c276289a06d0fa914cc361781e59954b8f44b4f`, on `material-x/tooltip-closed-removed-1` (#844), from `8acce9fd8`.
- **Contract:** #840 r1, #812 r3 and #845 r0, with `repo:RD-155` property 6 and `repo:RD-152` properties 4 and 10 read at `4f2ab9624`.
- **Verdict: the three findings are met as they are written, and the head is accepted.** There is one finding, `reviewer-1`, tier B. A sentence that #840 prescribes is narrower than what the engines do, so it goes to the architect, who rules whether #844 changes it.

## What was read

| Required property | Reading |
| --- | --- |
| #840, `RD-155` property 6, its `close` | Met. `close()` and a removal in one task give one `close`, for both elements, transient and persistent, in the three engines. |
| #840, 1 and 2, the JSDoc and the pages | Met as written. The second exception isn't the whole case: `reviewer-1`. |
| #812, 1 and 2, the JSDoc and the pages | Met, and true. `show()` of a closed one throws an `InvalidStateError` in `beforetoggle` and opens in `toggle`, in every case read below. |
| #812, 3, no change of code | Met. The changes of code are #840's and #845's. |
| #845, `RD-152` properties 4 and 10 | Met. `show()` of an open snackbar throws nothing, and the snackbar closes once, at the second `show()`'s time, in the three engines. |
| #845, 1, a closed snackbar | Met. It throws and stays closed. The row _"should throw on show() outside the document, as showPopover() does"_ passes. |

- **The unmutated pass.** Chromium ran locally: 277 passed and 3 skipped in the eight files of `tests/tooltip` and `tests/snackbar` other than the visual ones. Firefox and WebKit are from `verify`'s run [50075880246](https://github.com/ausginer/material-x/actions/runs/50075880246) on the reviewed head, which passed, with the same eight files in both jobs.
- **Sizes:** the report's four figures are those of the pull request's size comment.
- **The description of #844** agrees with the readings. It names the two cases without a `close` and doesn't repeat the sentence of `reviewer-1`.
- **Baselines:** the unit changes nothing that a visual row draws, and has no proposal. Nothing was inspected.
- **Not covered:** Safari, and the other components' `close`.

## The neighbours

**A tooltip that leaves the document** was read in 26 ways for each of `mx-tooltip`, `mx-rich-tooltip` and a persistent `mx-rich-tooltip` ([probe](probes/leaves-the-document.browser.test.ts.txt), [readings](checks/leaves-the-document.txt)). The engines agree except on `moveBefore()`.

- **Removed while open,** it fires no `close`: by itself, with its parent, by the parent's `innerHTML`, or inside an `auto` popover, a manual one or a modal `mx-dialog` that is removed.
- **Moved while open** by `append()`, it closes and fires no `close`, because the move removes it. Closed and then moved, it fires one.
- **Closed by another's closing,** and removed in that task, it fires one.
- **Closed by its 1500 ms timer** and removed in that task, it fires one. #840 had this by reading only. The pointer events were synthetic and the timers fake.
- **Beside another popover** that is removed or hidden, it stays open.

**The snackbar's timer** was read in real time, with a manual popover, an `auto` one and an `mx-menu` ([probe](probes/show-again.browser.test.ts.txt), [readings](checks/show-again.txt)).

- **The second `show()`** came as the other popover opened, and as it closed by `hidePopover()`, a real Escape and a real press outside, in `beforetoggle` and in `toggle`. It also came in a `focusin` during the opening. All 23 cases close once, at the second `show()`'s time, in the three engines. This covers the closing and the `auto` kind, which #845 hadn't read.
- **`timeout` removed before the second `show()`:** the snackbar stays open, as `RD-152` property 10 says.
- **A closed snackbar's `show()` in a `focusin`,** which #812 hadn't read, throws while a manual or an `auto` popover moves focus. In an `mx-menu` it opens, because the menu moves focus in its `toggle`.

## Mutations

Each was repeated in the three engines ([readings](checks/mutations.txt)). M1 and M2 are the implementer's, and M3 to M5 are this review's. None was read from the implementer's record alone.

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| M1, the check of `isConnected` again | 1 row fails | 1 | 1 |
| M2, `showPopover()` on an open snackbar too | Survives | 1 | 1 |
| M3, an open snackbar's `show()` doesn't start the timer again | 2 | 2 | 2 |
| M4, a closed snackbar's `show()` swallows the refusal | 1 | 1 | 1 |
| M5, the tooltip fires `close` whenever it leaves the document | 2 | 2 | 2 |

M2 survives in Chromium because Chromium doesn't refuse the call, as #845 says.

## Findings

### `reviewer-1` (tier B): a tooltip that shows again in a later task can fire no `close` either

- **Finding:** the documentation limits the second exception to a tooltip that closes and shows again _"in the same task"_. A `show()` in a later task can also leave the page without the `close`.
- **Current behavior / contract:** the browser merges the two `toggle` events whenever the second comes before the first has fired, and other tasks can run in between. The sentence is in the `@event close` of both elements and on both pages. #840's required properties 1 and 2 prescribe it, and `RD-155` property 6 says _"in one task"_. The comment in `useTooltipBehavior.ts` says the same.
- **Why it is a problem:** the documentation promises a `close` with two exceptions. A page that shows the tooltip again from a timer or an animation frame is outside both, and can wait for a `close` that never comes.
- **Evidence:** 100 runs of each case ([probe](probes/the-sentences.browser.test.ts.txt), [readings](checks/the-sentences.txt)). No `show()` ran in the task of the `close()`. The table counts the runs with no `close`.

| `show()` comes in | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| A timer that was due before `close()` | 100 | 100 | 100 |
| A frame requested before `close()` | 30 | 6 | 8 |
| The same, when the task runs 40 ms after `close()` | 8 | 100 | 100 |
| A frame requested after `close()` | 0 | 0 | 0 |
| The same, when the task runs 40 ms after `close()` | 0 | 100 | 100 |
| A timer set, or a message posted, after `close()` | 0 | 0 | 0 |

- **Required property:** the `@event close`, the pages and `RD-155` property 6 name every case in which a tooltip that closes and shows again fires no `close`.
- **Route:** the architect. The behavior is the one that `RD-155` keeps, and only its description is wrong. The old sentences didn't name the case at all.

## Observations for the architect

None of these breaks a required property.

- **A tooltip shown from a menu's `toggle` can close at once.** The pages name a menu as the other popover, and its `toggle` as the moment to call `show()`. When the user closes an `mx-menu` by pressing a page button, the menu closes while the press is held, because focus leaves it. The tooltip opens then, and the release closes it as a press outside. This happened in 10 of 10 runs in each engine, for a plain and a persistent rich tooltip. After a press on a `<div>`, and for a snackbar in both cases, the element stays open ([readings](checks/the-sentences.txt)).
- **Firefox closes an open tooltip that `moveBefore()` moves,** with no `close`, and Chromium keeps it open. A native popover in a moved host's shadow tree does the same without material-x, so it is Firefox's, and an open snackbar closes there too ([probe](probes/move-before.browser.test.ts.txt), [readings](checks/move-before.txt)). No `toggle` fires there, so this unit's change has no part in it.
