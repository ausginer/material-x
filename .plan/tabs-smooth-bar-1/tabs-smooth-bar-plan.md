# A bar that the page makes scroll smoothly stops at the tab that was selected last, in Firefox too

For [#1378](https://github.com/ausginer/material-x/issues/1378), on `material-x/tabs-smooth-bar-1`, from `main` at `ec2a7c1d3`. The issue is the contract: [`repo:RD-270`](../decisions/RD-270.md) property 1 and the two cases of its witness. This plan has the approach, the readings and the work. No decision changes, and no question is open.

**A repair holds.** With a scratch change of a few lines in one file, no tab is cut off in Firefox in any pair of selections that was read, where `main` cuts it in most.

## The cause

**Firefox stops the first scroll and not the place.** When the second tab is in view, the bar asks for a smooth scroll to the place where the script reads it. By [Mozilla's bug 2035957](https://bugzilla.mozilla.org/show_bug.cgi?id=2035957), which is fixed in Firefox 154, a smooth scroll that changes nothing cancels the running one and sends no scroll of its own. The browser animates in another thread, which is ahead of what the script reads, and the bar rests where that thread has got to. The readings fit this: the box rests further on than the script read at the call. The bug's page was read, and not Firefox's code.

An instant scroll to the same place doesn't even stop the first one, as #1378 says.

## The approach

**When the selected tab is in view already, the bar moves away from its place and back to it, instantly, in one task.** Each move changes the position, so Firefox sends it, and the last one is the place that the script read. The bar then rests exactly there, as in Chromium and WebKit, and no frame is drawn between the moves.

1. **Only where the bar's computed `scroll-behavior` is `smooth`.** On every other page nothing changes, because no scroll of the bar's own is under way there.
2. **In every engine alike.** Chromium and WebKit already end at that place, and go on to do so. A check of the browser would need a name or a feature to look for, and there is none.
3. **The move away has to change the position at either end of the bar,** and in both directions of the text. At the start, and at the end, one of the two sides has no room. The scratch change moves by one pixel to each side and then back, which needs no branch. The implementer chooses the form.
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

**One reading isn't explained.** In Chromium, with the change, 4 bars of one group had the first tab cut off by 77px. That tab wasn't in view at the second selection, so the bar made the call that it makes on `main`. 118 more bars with the change and 119 without it didn't repeat it, with a second look one second later, which the first run didn't have. The probe may have looked too early there.

## The work

| Where | What |
| --- | --- |
| `packages/material-x/src/tabs/hooks/useBarScroll.ts` | The approach above. Nothing else of the tabs changes |
| `packages/material-x/tests/tabs/tabs.browser.test.ts` | The row of #1378 for `mx-tabs` and `mx-link-tabs`, with its two cases |

**How the row can be sure to fail without the repair.** Eight bars at once cost the time of one, and in the probe each group of eight in which the second tab was in view had at least one cut on `main`, but for one group of the fifth tab. So the row takes several groups. It counts only the bars whose second tab is in view at the second selection, and fails when there is none, because on a busy machine the scroll can be past it by then.

**Checks:** the tabs' behavior and spec files in Chromium, and the new row in the three engines, with and without the repair. The mutations are the bar's present call, and the repair with the move away to one side only, at the bar's start.

**Documentation:** none. The JSDoc of `revealSelected` says what the bar does now, and no known limit is left.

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
