# PR #1417, a smoothly scrolling tab bar that stops at the tab selected last, in Firefox too (#1378): recheck

**Files were read at:** `67f5f0230`, whose source and rows are those of `cd32dbf15`. The base is `981d45702`. The [feature proof](feature-proof-claude.md) read `66ff01abb`, and the source changed after it, so this recheck read the source again.

**Governing records:** [#1378](https://github.com/ausginer/material-x/issues/1378) at revision 4, and `repo:RD-270` at `226851544` with its rulings. Its text is the same at the head. The [plan](../../tabs-smooth-bar-1/tabs-smooth-bar-plan.md) and the [report](../../tabs-smooth-bar-1/tabs-smooth-bar-report.md) were read as claims.

**Verdict: the unit is accepted, and no finding blocks it.** The properties of #1378 and `RD-270` property 1 hold in the three engines, and each owed row is there and fails with its mutation. `recheck-1` goes to the architect, because the contract doesn't name its case.

| Finding | Tier | Blocks | For |
| --- | --- | --- | --- |
| `recheck-1`: in a bar that snaps, Chromium tells the page that the bar has snapped to a tab at its other end, or to none | A | No | The architect |
| `recheck-2`: the plan says that a visitor's scroll ends in Firefox, and it goes on | C | No | The architect |
| `recheck-3`: a comment on the row's labels doesn't say what depends on them | C | No | The implementer |

**`proof-1`, `proof-2` and `proof-3` are repaired.**

**`verify` passes** at `67f5f0230`, with the tests in Chromium ([run 53255934379](https://github.com/ausginer/material-x/actions/runs/53255934379)). Its Firefox and WebKit jobs are skipped, so those engines ran here. **No baselines proposal exists,** and nothing that is drawn at rest changes, so there was no image to inspect.

## The coordinator's questions

### Does anything of the page see an end?

**No frame, `scroll` event or observer does.** One event of Chromium's does in a bar that snaps, and it is `recheck-1`.

- **What the page reads** ([readings](checks/recheck-seen.txt), [probe](probes/recheck-seen.mjs.txt)): about 300 selections in each engine with the repair, in both directions of the text, without snapping and with `proximity` and `mandatory` at three alignments. The bar was at rest or on its way, and the page selected the tab in a task, in a frame, in a `ResizeObserver` and in its own `scroll` listener. No `scroll` or `scrollend` listener, frame or `IntersectionObserver` read a place other than the bar's own. A bar at rest gets one `scroll` and one `scrollend`, as the plan says.
- **The screen** ([readings](checks/recheck-screen.txt), [probe](probes/recheck-screen.mjs.txt)): videos of 120 selections, without and with snapping, show an end in no frame in any engine. In the control, where the page leaves the bar at an end for two frames 30 times, 11 to 23 frames of each video show one.
- **A later change of the layout doesn't send a snapping bar to an end.** In 168 cases in each engine with the repair, the bar went nowhere by 100px or more and cut off no more than 40px of its selected tab, as with `main`'s call ([readings](checks/recheck-relayout.txt)).

### What happens to a visitor's finger or wheel?

**Firefox can be read, and the visitor's scroll goes on there.** WebDriver BiDi sends its input through the browser's own process ([readings](checks/recheck-visitor.txt), [probe](probes/recheck-visitor.mjs.txt), [second probe](probes/recheck-visitor-line.mjs.txt)).

| Engine | The visitor's scroll when the page selects a tab in view |
| --- | --- |
| Firefox, a finger | The drag and the fling go on to the place where they end without a selection, also when the selection comes during the fling |
| Firefox, a wheel with an animated scroll | It goes on to its end |
| Chromium, a finger | The drag and the fling go on ([readings](checks/recheck-hand.txt)) |
| WebKit, a wheel | It ends at the selection, as with `main`'s call and without a smooth scroll |

In Firefox this is 24 selections with the repair, and the bar never jumped back. `main`'s call did the same. After a fling the selected tab can be out of view again, as on `main`, because the visitor moved the bar on.

### Does a page without a smooth scroll get an event?

**No.** In 12 cases in each engine, a page without a smooth scroll selected a tab in view in a bar at rest. The bar made the one call of `main`, stayed where it was and got no event ([readings](checks/recheck-rest.txt)). The new row reads the same, and fails in each engine with the repair on every bar.

## The required property

In Firefox, with the repair:

- **No bar that snaps rested at the far end,** in 1117 bars. The largest cut was 3.2px, at the alignment `end`, where the page's own snap position cuts off that much ([readings](checks/recheck-firefox.txt)).
- **At eight device scales and five CSS zooms,** the second tab was cut off in 0 of 257 bars, and in 212 of 250 with `main`'s call.
- **A tab that is up to one pixel out of view** is wholly in view afterwards, in each engine.

## The rows

Unmutated, the four behavior and spec files of the tabs, their file for reduced motion, and the two carousel files that the unit changes ([readings](checks/recheck-rows.txt)):

| Engine   | Passed | Skipped by an engine condition | Failed |
| -------- | -----: | -----------------------------: | -----: |
| Firefox  |    433 |                              8 |      0 |
| Chromium |    441 |                              0 |      0 |
| WebKit   |    378 |                             63 |      0 |

None of the unit's ten rows is skipped in any engine. Each mutation ran on the ten rows in the three engines, and none is read from the implementer's record alone ([configuration](probes/recheck-mut.config.mts.txt)):

| Mutation | Firefox | Chromium | WebKit |
| --- | --- | --- | --- |
| The call of `main` | 6 fail, in each of five runs | 0 | 0 |
| The repair only where the distance is 0 | 2 fail, in each of three runs | 0 | 0 |
| The last move goes to the bar's old place | 2 fail | 2 fail | 2 fail |
| The repair on every bar | 2 fail | 2 fail | 2 fail |

- **The first two can fail only in Firefox,** because the other engines don't have the fault, as the contract says.
- **The row of the moved bar fails each time now.** At `66ff01abb` its predecessor passed once in twelve with `main`'s call.
- **A move to one side only and a move by one pixel** owe no row, by rulings 2 and 5, and weren't repeated on the rows.

## Findings

### `recheck-1`, tier A: in a bar that snaps, Chromium names a snapped tab that the bar doesn't show

**Current behavior.** The page gives the part `bar` a smooth scroll and a `scroll-snap-type`, and the part `impl` a `scroll-snap-align`. In Chromium, the page selects a tab that is in view, in a bar at rest. The bar stands still, and:

- **With `mandatory`,** the bar gets a `scrollsnapchange` whose target is a tab at the other end, wholly out of view.
- **With `proximity`,** its target is `null`, as if the bar had left its snap position.
- **With `proximity` at the bar's end,** the page's own style for `scroll-state(snapped)` also leaves the snapped tab, and comes back only with the next layout.

**Evidence** ([readings](checks/recheck-snapped.txt), [probe](probes/recheck-snapped.mjs.txt)). It came in all 18 cases: two kinds of snapping, three alignments, and the bar at its start, middle and end. With `mandatory`, no later event corrected it, also after a change of the layout. With `main`'s call and with the one-pixel moves of `66ff01abb`, no event came and the style stayed, in 18 cases each. Firefox and WebKit support neither the event nor the style.

**Why it is a problem.** Chromium doesn't have the fault of #1378, and the moves to the ends bring this one there. The style needs only documented parts. Ruling 5 says _"Nothing else changes with it"_, which isn't so for such a page.

**Why it doesn't block.** The place of the bar is right, which is what #1378 and `RD-270` property 1 require, and no later layout moves it. It needs a page that sets a smooth scroll and snapping, and then uses the event or the style. The event is sent on the bar in the shadow root.

**Required property.** The selection of a tab in view changes nothing that Chromium reports about the bar's snapped tab, or the record names this as an accepted limit.

### `recheck-2`, tier C: the plan's cost for a visitor in Firefox isn't real

**Current text.** The plan's _What it costs_ says: _"In Firefox, a visitor's own scroll of such a bar ends when the page selects a tab that is in view."_ It also gives as a reason that the bar then shows the selected tab. Its _Not read_ and the report's _Limits_ call the case unread.

**Evidence.** The readings above: the scroll goes on in all 24 selections, and after a fling the tab can be out of view.

**Required property.** The plan and the report say what was read.

### `recheck-3`, tier C: the comment on the row's labels doesn't say what depends on them

**Current text,** in `readCuts` of `tabs.browser.test.ts`: _"With these labels, in Firefox and in left-to-right text, the last tab is a tiny fraction of a pixel out of view at the bar's end."_

**Why it is a problem.** The row of the last tab fails with the repair at a distance of 0 only because of that fraction, which `useBarScroll.ts` rounds up to one pixel. By the implementer's [readings](../../tabs-smooth-bar-1/checks/label.txt), only two of twelve labels give it in a bar of that width. Whoever changes the labels loses the mutation unseen, and the comment doesn't say so.

**Required property.** The comment says what is lost with other labels.

## The comments

The `comments` agent read the changed comments from `981d45702` to `67f5f0230`. It read `useBarScroll.ts`, `tests/browser.ts` and `carousel.fixtures.ts` whole, `tabs.browser.test.ts` and `tabs.fixtures.ts` in part, and the diffs of `carousel-focus.browser.test.ts` and `carousel.spec.browser.test.ts`. Its one finding, which it calls borderline, is `recheck-3`, confirmed in the code. The JSDoc of `scrollRested` keeps the one condition of its old text, twenty frames at the same position. I have no finding on the comments in `useBarScroll.ts`.

Its growth report: _"No JSDoc of an exported declaration or its member changed."_

## Scope and limits

- **Read:** the whole diff of the unit, and the changes since `66ff01abb` line by line.
- **Not read:** Safari itself, a phone, and the style for `scroll-state(snapped)` in right-to-left text. The event comes there too.
- **Void readings:** Playwright's wheel, and BiDi's wheel in pixels, scroll in one step in Chromium and Firefox and say nothing about a scroll under way. Chromium's synthesized finger gesture didn't move the bar, so its finger was read with touch events.
- **The machine's load** was 17 to 42 on 12 cores during the rows, and under 15 during most of the probes, with other sessions at work.
- **The probes** ran on the package's sources through Vite, and a transform switched in `main`'s call and the one-pixel moves. The mutations came the same way, so no source of the worktree was changed.
