# A bar that the page makes scroll smoothly stops at the tab that was selected last, in Firefox too

For [#1378](https://github.com/ausginer/material-x/issues/1378), on `material-x/tabs-smooth-bar-1`, from `main` at `ec2a7c1d3`. The issue is the contract, with [`repo:RD-270`](../decisions/RD-270.md) property 1 and its ruling of 2027-01-02 on a bar that snaps. This plan has the approach, the readings and the work. No question is open.

**A repair holds.** With a scratch change of a few lines in one file, no tab is cut off in Firefox in any pair of selections that was read, where `main` cuts it in most.

## The cause

**Firefox stops the first scroll and not the place.** When the second tab is in view, the bar asks for a smooth scroll to the place where the script reads it. By [Mozilla's bug 2035957](https://bugzilla.mozilla.org/show_bug.cgi?id=2035957), which is fixed in Firefox 154, a smooth scroll that changes nothing cancels the running one and sends no scroll of its own. The browser animates in another thread, which is ahead of what the script reads, and the bar rests where that thread has got to. The readings fit this: the box rests further on than the script read at the call. The bug's page was read, and not Firefox's code.

An instant scroll to the same place doesn't even stop the first one, as #1378 says.

## The approach

**When the selected tab is in view already, or at most one pixel out of it, the bar moves to each of its ends and then to the place that shows the tab, instantly, in one task.** At least one move away changes the position, so Firefox sends the last one too, and that is the place. The moves go as far as the ends because a bar that snaps takes a shorter one back ([ruling 5](#rulings-on-the-feature-proof)). The pixel is for a rounding error at the bar's end ([ruling 3](#rulings-on-the-report)). The bar then rests there, as in Chromium and WebKit, and no frame is drawn between the moves.

1. **Only where the bar's computed `scroll-behavior` is `smooth`.** On every other page nothing changes, because no scroll of the bar's own is under way there.
2. **In every engine alike.** Chromium and WebKit already end at that place, and go on to do so. A check of the browser would need a name or a feature to look for, and there is none.
3. **The move away has to change the position at either end of the bar,** and in both directions of the text. At the start, and at the end, one of the two sides has no room. Moves to both ends and then back need no branch. The implementer chooses the form.
4. **Only after the bar's first frame.** The first position is taken without an animation (`RD-270` property 2), and no scroll of the bar's runs before it.
5. **The comment says that it is a workaround for Firefox,** and when it can go: once Firefox ends at the place that it was asked for.

**What it costs:**

- Three calls and one read of a computed style for a selection of a tab in view, on a page that sets the smooth scroll.
- A `scroll` and a `scrollend` event on the bar, in its shadow root, also when the bar was at rest.
- **In Firefox, a visitor's own scroll of such a bar ends when the page selects a tab that is in view.** By bug 2035957 it goes on today, because Firefox ends only a script's scroll for such a call. The bar can't tell the two apart without a listener of its own. It is accepted: the visitor's scroll seldom coincides with a selection, and the bar then shows the selected tab, as property 1 asks. It wasn't read with a finger or a wheel, in any engine.

## What was read

All of it in Playwright's browsers on 2027-01-01, on a machine at a load of 26 to 57 on 12 cores.

| Question | Answer | Record |
| --- | --- | --- |
| Which call ends the first scroll of a plain box in Firefox? | The instant move away and back: no item is cut off after any of eight delays, and the box rests where it was at the call | [Readings](checks/box.txt), [probe](probes/box.browser.test.ts.txt) |
| Do the tabs hold with it, in Firefox? | Yes. Before any movement, `main` cuts the first tab off in 92 of 96 bars, and the change in none of 115. Once the bar has moved by 100px, `main` cuts the fifth off in 171 of 181, by up to 455px, and the change in none of 176 | [Readings](checks/bar.txt), [probe](probes/bar.browser.test.ts.txt), [patch](probes/instant-move.patch.txt) |
| In Chromium and WebKit? | Yes. In the same two cases, no tab is cut off with the change or without it | The same |
| With #1368's own probe, in Firefox? | None of its 128 pairs is cut off. Its feature proof read 14 to 48 on `main` and on #1368 | [Readings](checks/rows.txt) |
| Do the tabs' behavior rows pass with the change? | Yes, all in the three engines | The same |

**One reading is a fault of Chromium's own,** which `main` has too: #1420. In Chromium, with the change, 4 bars of one group had the first tab cut off by 77px. That tab wasn't in view at the second selection, so the bar made the call that it makes on `main` ([ruling 4](#rulings-on-the-report)).

## The work

| Where | What |
| --- | --- |
| `packages/material-x/src/tabs/hooks/useBarScroll.ts` | The approach above. Nothing else of the tabs changes |
| `packages/material-x/tests/tabs/tabs.browser.test.ts` | The rows of #1378 for `mx-tabs` and `mx-link-tabs` |

**How the row can be sure to fail without the repair.** Eight bars at once cost the time of one, and in the probe each group of eight in which the second tab was in view had at least one cut on `main`, but for one group of the fifth tab. So the row takes several groups. It counts only the bars whose second tab is in view at the second selection, and fails when there is none, because on a busy machine the scroll can be past it by then. Once the bar has moved, the second tab is therefore the first one that the bar shows whole ([ruling 1](#rulings-on-the-report)).

**Checks:** the tabs' behavior and spec files in Chromium, and the new row in the three engines, with and without the repair. The mutations are the bar's present call, the repair only where the distance is 0, the repair on every bar, and a last move to the bar's old place. A move to one side only owes no row ([ruling 2](#rulings-on-the-report)), and neither does a move by one pixel ([ruling 5](#rulings-on-the-feature-proof)).

**Documentation:** none. The JSDoc of `revealSelected` says what the bar does now, and no known limit is left.

## Rulings on the report

By the architect on 2027-01-02, on the [report](tabs-smooth-bar-report.md) at `66ff01abb`. #1378 revision 3 has what they change in the contract.

1. **The row of the moved bar runs in WebKit too, with another second tab.** The skip isn't right, because the row fails there for its choice of the tab and not for the engine. WebKit's first step is 300 to 1500px long, so the fifth tab is out of view by then, and another one is in view. The row now selects the first tab that the bar shows whole once it has moved by 100px, whichever that is, and counts only a bar that isn't at its end yet. In Firefox this tab also shows the fault more often, because it is the next one that the scroll cuts off: with `main`'s call, 28 of 32 single bars cut it off, and with the repair none of 32. In Chromium and WebKit none of 64 did in each ([readings](checks/near.txt), [probe](probes/near.browser.test.ts.txt)).
2. **The probe is enough for the move to one side only.** It shows that each side is needed, with the tab cut off by 2065px at each end of the bar, and that no bar fails with both. A row would have to meet a frame in which Firefox has begun the scroll and the script still reads the old place. No wait does that reliably, so the row would fail or pass by chance with the mutation. The comment at the call says why the bar moves to both sides, and that keeps a later reader from taking one out.
3. **The repair where the distance is at most one pixel is right.** The plan's condition was too narrow. At the bar's end the distance can be a rounding error, and the call then asks for a place past the end and changes nothing, which is the same fault: 7 of 16 groups cut off the last tab. Where the tab really is up to a pixel out of view, the bar ends at the tab's place as before, and only the animation of that one pixel is gone. A greater distance keeps the smooth scroll. The row of the last tab is now the third case of the witness.
4. **The cut in Chromium is #1420, and this unit can't hold it.** It also comes with this unit's repair, in 113 of 440 bars, and with the same instant moves before the smooth scroll, in 108 of 440. With `main`'s call it was 142 in the same run. Only an instant scroll in place of the smooth one held, and it takes the page's animation away from each selection. The cause isn't known, and finding it is that finding's work ([readings](checks/chromium-selection.txt)).

**What the implementer owes** is under the rulings on the feature proof.

## Rulings on the feature proof

By the architect on 2027-01-02, on the [feature proof](../reviews/tabs-smooth-bar-1/feature-proof-claude.md) of #1417 at `66ff01abb`. #1378 revision 4 has what they change in the contract. The numbers go on from the rulings on the report.

5. **`proof-1` is repaired here: the bar moves to both of its ends, and not by one pixel to each side.** The approach said that each move changes the position. That isn't so in a bar that snaps. The likely reason, which wasn't traced in Firefox, is that the browser takes a move of one pixel back to the same snap position, so no move changes anything and the first scroll runs to its end. A move to an end leaves that position. In Firefox, with `proximity` and `mandatory` and the alignments `start`, `center` and `end`, the one-pixel repair sent 24 of 1232 bars to the other end, 1029px from the tab, and the moves to the ends sent none of 1193 there ([readings](checks/snap-ends.txt), [probe](probes/snap-ends.mjs.txt)).
   - **Why here:** it is `RD-270` property 1, in the bar that this unit changes, and the unit made the cut larger than on `main`. The repair changes two places of a call and adds no case.
   - **Nothing else changes with it.** In the three engines, a bar at rest stays where it is and gets the same one `scroll` and one `scrollend` as with the one-pixel moves. In Chromium a finger's drag and fling go on, and in WebKit a wheel's scroll ends at the selection, as with `main`'s call ([readings](checks/ends-rest-and-hand.txt)). Firefox with a visitor's scroll stays unread.
   - **No row is owed for it.** The one-pixel repair fails in about 2 of 100 snapping bars, so a row would pass by chance with it. The comment at the call says why the moves go to the ends.
   - **A limit stays:** the bar rests at a snap position of the page, which can cut off part of the tab, as on `main`: with the alignment `end`, by up to 3px in Firefox and 38px in WebKit. `RD-270` says so.
6. **`proof-2` owes two rows,** because both mutations change what a page sees, and each shows at every selection. #1378 has them.
7. **`proof-3` is right,** and the two sentences change.
8. **The fault under a zoom is a finding of its own,** #1427, with its [readings](../tabs-zoom-1/checks/places.txt). It isn't repaired here: it needs no smooth scroll, and the indicator's motion has the same cause. Its unit starts after this one merges, because both change the same lines of `useBarScroll.ts`.

**What the implementer owes now.** This list replaces the one under the rulings on the report:

1. **The source:** the moves to both ends, and the comment at the call.
2. **The row of the moved bar** by ruling 1, without its skip.
3. **The two rows of ruling 6.**
4. **The two JSDoc sentences of `proof-3`.**
5. **The checks:** the rows in the three engines, and the four mutations of [the work](#the-work) in Firefox. The one on every bar also in Chromium and WebKit. Then the probe of ruling 5 in Firefox with the unit's own source: no bar rests at the far end.
6. **The report and the pull request's text:** the moves, the rows, the mutations and the Chromium reading.

The source changes, so the recheck reads it again with the rows.

## The other units of the tabs

They share no source file with this one, so the three can merge in any order. The one that comes later merges `main` and runs the tabs' rows.

- **#1173,** on `material-x/tabs-scroll-2`: it changes `TabCore.ts` and `utils.ts`, and its rows are the site's. It restores the visitor's position with an instant scroll during the upgrade. This repair acts only after the bar's first frame with a selected tab, so the two never act on the same scroll.
- **#1353,** on `material-x/tabs-line-zoom-1`: it changes the bar's sheet and gives the bar a `position`. Half of the bars in the reading had `position: relative`, and the repair holds on them too. The divider's box itself wasn't there.

## Rejected

- **A second scroll at `scrollend`.** It holds in Firefox. But the bar first goes past the tab and then comes back, and it needs a listener that outlives the selection.
- **`overflow: hidden` for a moment.** It ends the scroll, and also puts the bar back at its start when it has moved.
- **The tab stays cut off, as a known limit.** The repair is a few lines in one file, and a page reaches the fault with a documented part and one declaration.

## Not read

- Safari itself, a phone, and a visitor's finger or wheel during the selection.
- Firefox's own repair. No report of this fault was found at Mozilla in one search. [Bug 2035957](https://bugzilla.mozilla.org/show_bug.cgi?id=2035957) is the nearest. A report is the owner's to send, and nothing here waits for it.
- Other components that scroll to the place where they are.
