# PR #1417, a smoothly scrolling tab bar that stops at the tab selected last, in Firefox too (#1378): feature proof

**Files were read at:** `66ff01abb`, the last commit of `material-x/tabs-smooth-bar-1` that changes code. The rulings of `1372d00a9` and `9f441cddd`, which change only records, were read too. The base is `ced11b9c0`. The mutations ran at `9f441cddd`, whose sources and rows are the same.

**Governing records:** [#1378](https://github.com/ausginer/material-x/issues/1378) and `repo:RD-270` property 1. The task names revision 2. The architect's [rulings](../../tabs-smooth-bar-1/tabs-smooth-bar-plan.md#rulings-on-the-report) came during the review with revision 3, and the verdict is by revision 3. The [plan](../../tabs-smooth-bar-1/tabs-smooth-bar-plan.md) and the [report](../../tabs-smooth-bar-1/tabs-smooth-bar-report.md) were read as claims.

**Verdict: the unit isn't accepted yet, for its rows and not for its source.** One thing blocks: the row of the moved bar that revision 3 asks for isn't there. At this head the row selects the fifth tab and skips WebKit, and ruling 1 has the implementer replace it. That change needs a recheck of the row in the three engines, with `main`'s call and the repair at a distance of 0 as mutations.

**The source holds what #1378 requires in the three engines.** No finding of mine blocks the unit.

| Finding | Tier | Blocks | For |
| --- | --- | --- | --- |
| `proof-1`: where the page's bar also snaps, Firefox can still leave the selected tab out of view | A | No | The architect |
| `proof-2`: no row fails without two of the repair's conditions | C | No | The implementer, with the row that is owed |
| `proof-3`: two JSDoc sentences of the test helpers say more than the code does | C | No | The same |

[A fault of `main`](#a-fault-of-main-that-has-no-issue) was found beside them, and has no issue yet.

**`verify` passes** at `66ff01abb`, with the tests in Chromium ([run 53232338906](https://github.com/ausginer/material-x/actions/runs/53232338906)), and at `9f441cddd`. Its Firefox and WebKit jobs are skipped, so those engines ran here. **No baselines proposal exists,** and the pull request has no `record-baselines` label. The unit changes nothing that is drawn at rest, so there was no image to inspect.

## The coordinator's questions

**Does a user, an event or an observer see the pixel?** No. In 12 cases for each engine, a bar at rest had a tab in view selected ([readings](checks/rest.txt)):

- Each frame, a `ScrollTimeline` in Chromium and WebKit, and the script right after the selection read the bar's own place. An `IntersectionObserver` reported nothing.
- The bar gets one `scroll` and one `scrollend`, which `main` doesn't send. Both read the real place, and neither leaves the shadow root. The plan names this cost.
- This is from what the page can read. The screen itself wasn't recorded.

**What happens while the visitor scrolls the bar by hand?** The same as on `main`, where it could be read ([readings](checks/hand.txt)):

| Engine | The visitor's scroll when the page selects a tab in view |
| --- | --- |
| Chromium, a finger | The drag and the fling go on, and the bar never jumps back |
| WebKit, a wheel | It ends at the selection, with the repair, with `main`'s call, and with no smooth scroll |
| Firefox | **Not read.** Playwright's wheel scrolls in one step there, also with Firefox's preferences for a smooth wheel, and it has no finger |

The plan accepts that the scroll ends in Firefox. That stays a claim.

**Is a page without a smooth scroll as on `main`?** Yes. The bar makes the one call of `main`, with the same place, and no event follows, in all 12 cases in each engine. The one addition is a read of a computed style.

**Do #1417 and #1410 meet?** No, as #1410's branch was at `2231cf182`:

- They share no changed file, and the two branches merge without a conflict.
- #1410 writes only to the bar of a container that isn't defined yet. This repair acts only on the new bar of an upgraded container, after its first frame. So the two never write to the same bar element.
- #1410's write is instant by its own argument, so a page's smooth scroll doesn't change it.

**Does a distance of up to 1px do harm?** No. A tab that is out of view by up to one pixel is wholly in view after it in each engine, and beyond one pixel the bar makes `main`'s call ([readings](checks/one.txt)).

## The required property

In Firefox, with two selections 20ms or two frames apart, at eight device scales from 0.3 to 2 and five CSS zooms from 0.3 to 3 ([readings](checks/scale.txt)): the second tab was cut off in 273 of 316 bars with `main`'s call, and in **0 of 318** with the repair. A small scale was the doubt, because one CSS pixel is less than one of the screen's there.

**The rows,** unmutated ([readings](checks/rows.txt)). The files are the tabs' behavior and spec files, and the two carousel files that the unit changes:

| Engine   | Passed | Skipped by an engine condition | Failed |
| -------- | -----: | -----------------------------: | -----: |
| Firefox  |    429 |                              8 |      0 |
| Chromium |    437 |                              0 |      0 |
| WebKit   |    372 |                             65 |      0 |

Two of WebKit's skipped rows are the unit's, those of the fifth tab.

## Mutations

Each ran in the three engines ([readings](checks/mutations.txt), [configuration](probes/mut.config.mts.txt)). None is read from the implementer's record alone.

| Mutation | Firefox | Chromium | WebKit |
| --- | --- | --- | --- |
| The call of `main` | 6 rows fail | 0 | 0 |
| The repair only where the distance is 0 | 2 fail, at the bar's end | 0 | 0 |
| The move away to the left only | 0 | 0 | 0 |
| The move away to the right only | 0 | 0 | 0 |
| The last move goes to the old place, not to the tab's | 0 | 0 | 0 |
| The repair on every bar, smooth or not | 0 | 0 | 0 |

- **Chromium and WebKit don't have the fault,** as the contract says, so the first two can fail only in Firefox.
- **A move to one side only** owes no row, by ruling 2.
- **The last two are `proof-2`.**
- **The row of the fifth tab doesn't fail each time.** With `main`'s call in Firefox, six runs had it twelve times, and it passed once. The other rows failed in all six. Ruling 1 replaces this row, and its recheck should repeat the mutation.

## Findings

### `proof-1`, tier A: with scroll snapping, the bar can still stop where the selected tab is out of view

**Current behavior.** The page gives the part `bar` a smooth scroll and `scroll-snap-type: x proximity` or `x mandatory`, and the tabs' part `impl` a `scroll-snap-align: start`. In Firefox, the page selects a tab far along the bar, and shortly after it one that is still in view. Some bars then run to the far end, and the selected tab is wholly out of view.

**Evidence** ([readings](checks/snap.txt)), in Firefox:

| Snapping    | Bars that cut off the tab, with the repair |
| ----------- | ------------------------------------------ |
| None        | 0 of 291                                   |
| `proximity` | 17 of 264, by up to 1029px                 |
| `mandatory` | 25 of 298, by up to 1029px                 |

- **It is rarer than on `main` and larger.** In another run with both kinds of snapping, `main`'s call cut the tab off in 84 of 244 bars, by up to 206px, and the repair in 10 of 242, by up to 1029px.
- **Chromium and WebKit cut off none,** with `main`'s call and with the repair.
- **The likely reason,** which wasn't traced in Firefox: the browser snaps each move of one pixel back to the tab's start, so no move changes the position. #1378 says that the first scroll then runs to its end.

**Why it is a problem.** It breaks `RD-270` property 1 with two documented parts. The plan's reason, _"Each move changes the position, so Firefox sends it"_, isn't true of such a bar.

**Why it doesn't block.** #1378 and its witness don't name snapping, `main` fails there more often, and no other engine gets worse. Whether it is a limit of this unit or a finding of its own is the architect's.

**Required property.** `RD-270` property 1 also holds for a bar that snaps, or the record says that it doesn't.

### `proof-2`, tier C: no row fails without two of the repair's conditions

**Current behavior.** The whole file `tabs.browser.test.ts` passes in the three engines with each of these mutations:

- **The repair on every bar.** The plan's approach 1 says that nothing changes on a page without a smooth scroll. There, the mutation adds two instant moves and the two events to each selection of a tab in view.
- **The last move goes to the bar's old place.** Ruling 3 says that the bar ends at the tab's place. With the mutation, a tab that is out of view by one pixel stays so.

**Why it is a problem.** The source is right in both cases now, by the readings above, and a later change could lose either unseen.

**Required property.** A row fails with each of the two mutations, or the record says why none is owed.

### `proof-3`, tier C: two JSDoc sentences of the test helpers aren't true of the code

- **`readCuts`** in `tabs.browser.test.ts`: _"It returns how much the bar at rest cuts off of `next`, for eight bars in which that tab was in view"_. It stops after 32 bars, so the list can be shorter, and empty. Both callers check for an empty list, and the JSDoc doesn't say why they have to.
- **`scrollRested`** in `tests/browser.ts`: _"Resolves when the scroll position of `scroller` has been the same for twenty frames."_ It reads `scrollLeft` alone, so it resolves during a vertical scroll. In the carousel's fixtures its parameter was a carousel, and it is now a shared helper for any element.

**Required property.** Each sentence is true for every caller that the helper's place and parameters allow.

## A fault of `main` that has no issue

**Under a CSS `zoom` below 1, a scrollable bar doesn't reach its selected tab,** in any of the three engines. It needs no smooth scroll, and this unit neither causes nor changes it. In a bar 400px wide with 20 tabs, the last tab was out of view by 343 to 376px at a zoom of 0.5 and by 258 to 283px at 0.75. At 1 and 1.5 it was in view. It is the same when the page selects the tab later and when the tab is the first selected one, so it breaks `RD-270` properties 1 and 2 ([readings](checks/zoom.txt), [probe](probes/zoom.mjs.txt)). Tier A. No issue was found for it in a search, and the architect registers one.

## The comments

The `comments` agent read the changed comments from `ced11b9c0` to `66ff01abb`. It read `useBarScroll.ts`, `tabs/utils.ts`, `tests/browser.ts` and `carousel.fixtures.ts` whole, `tabs.browser.test.ts` in part with each changed comment, and the diffs of `carousel-focus.browser.test.ts` and `carousel.spec.browser.test.ts`. Its two findings are `proof-3`, confirmed in the code. It has none in `useBarScroll.ts`, and neither do I. The JSDoc of `scrollRested` moved, and no condition of its old text is lost.

Its growth report: _"No JSDoc of an exported declaration or its member changed."_

## Scope and limits

- **Read:** the diff of the unit, the contract at revisions 2 and 3, `RD-270`, the plan with its rulings, the report and its readings, and #1410's source changes.
- **Not read:** Safari itself, a phone, a visitor's scroll in Firefox, and the cause of #1420, which is its own finding.
- **The machine's load** was 22 to 58 on 12 cores, with other sessions at work.
- **The probes** ran on the package's sources through Vite, outside the test runner, and `main`'s call was switched in by a transform. The mutations came the same way, so no source of the worktree was changed.
