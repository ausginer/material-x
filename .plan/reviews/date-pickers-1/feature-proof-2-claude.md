# PR #1178, `mx-modal-date-picker`: second feature proof, with the inspection of #1179

**Files were read at:** `7c7e30f5a`, the head of `material-x/date-pickers-1` and of PR #1178. The proof covers what changed since `cd8c05edf`, which the [first proof](feature-proof-claude.md) read, and what those changes can reach. Runs and mutations were made in that worktree, and each mutation was reverted.

**Governing records:** [`repo:RD-217`](../../decisions/RD-217.md), [`repo:RD-218`](../../decisions/RD-218.md) with its seventh and eighth amendments, and the [plan](../../date-pickers-1/date-pickers-plan.md)'s sections _The repair of unit 1_ and _The month in a calendar of a new size_. The [report](../../date-pickers-1/implementation-report.md) was read as a claim.

**Verdict: the feature isn't proved yet.**

- **The nine findings of the first proof are repaired,** and so are the focus ring in forced colors (DP-60) and the closed picker that threw (DP-61). The affected files pass in Chromium, Firefox and WebKit.
- **The calendar's month still breaks the contract in three cases** (proof-10 to proof-12). The first two are serious: the calendar shows another year. The repairs caused none of them. The first proof missed proof-10 and proof-12.
- **Two instruments are weak:** one image of #1179 (proof-13), and the rows for a new height during the scroll of a button (proof-14).

**#1179:** 21 images are approved, and `input-error` holds for proof-13.

## The first proof's findings

| Finding | Result | Evidence |
| --- | --- | --- |
| proof-1, the targets of _previous_ and _next_ | **Repaired** | DP-57 in both directions and both layouts. At 320 and 280px of width the two are 48px apart too, 36px from the end, and the month's name reaches neither, in six languages (Chromium) |
| proof-2, a selected day that the page disables | **Repaired** | DP-58. Each of its four mutations fails |
| proof-3, a typed date outside 1900 to 2100 | **Repaired** | DP-59 |
| proof-4, the row for `moveBefore()` in Firefox | **Repaired** | DP-49 passes in Chromium and Firefox. WebKit has no `moveBefore()` and skips it |
| proof-5, the row for reduced motion in Firefox | **Repaired** | It passes in the three engines, and a smooth step now fails it in each |
| proof-6, the snapshot of the traits in WebKit | **Repaired** | `traits-baseline` passes in the three engines |
| proof-7, the literals without a row | **Repaired** | Each value of the plan's table that the unit draws has a row |
| proof-8, the tag's own first day of the week | **Repaired** | DP-11 |
| proof-9, a turn during the scroll of a button | **Repaired** | DP-37. A turn during three quick presses of _next_, during PageDown and right to left also ends in the right month (Chromium) |
| The focus ring in forced colors | **Repaired** | DP-60 in Chromium and Firefox. WebKit doesn't emulate forced colors |
| The closed picker that threw | **Repaired** | DP-61 in the three engines |

## New findings

### In a narrow window whose width isn't a whole number, the months run away

**proof-10, tier A.**

- **Contract:** `RD-218` property 11: a calendar _"opens with focus on the selected day"_. Property 17: an open dialog _"keeps its view, its month and its selection"_.
- **Current behavior:** where the calendar's width has a fraction, the calendar opens on another month and can go on through the years with no input. The header names a month, and the one in view is its neighbor, which is inert.
- **When it happens:** the dialog is as wide as the window in a window below 360px. A page zoom can give such a window a fraction. In a wider window I found no fault, in 14 readings at 50% to 300% in windows of 1280 and 1366px.
- **Evidence,** in Chromium with a real page zoom and the value 17 August 2025 ([readings](checks/widths-2.txt)):

  | Window and zoom | Calendar | Named in the first frame | Named after 0.8s | Named after 1.6s |
  | --- | --- | --- | --- | --- |
  | 1366px at 400% | 341.5px | July 2025 | June 2017 | September 2007 |
  | 1536px at 500% | 307.2px | August 2025, with July in view | The same | The same |

- **In the three engines,** the months run in the same way when the page gives the dialog a width of 320.4 or 341.5px by `::part(impl)`. Firefox at a real width of 319.9px showed the right month. WebKit has no reading of a real zoom.
- **Not caused by the repairs:** `useScrollPool.ts` of `cd8c05edf` does the same in Chromium.
- **Why it is a problem:** a user who enlarges the page to 400% on a 1366px screen can't use the calendar.
- **Required property:** the calendar shows the month that its header names, and moves only when something scrolls it, at each width.

### A window that turns just after a swipe shows another year

**proof-11, tier A. Read in Chromium alone, which is the only engine whose touch the tests can send.**

- **Contract:** `RD-218` property 17: _"a new width shows the month that the header names at once, also while the user scrolls the months"_.
- **Current behavior:** after the finger has left, the browser itself still scrolls to the next month. When the window turns then, the month is placed, and the browser's scroll goes on to its old place in pixels. The calendar stays in that other year, and the header names it. The time for it is short: I read it 1 and 5 frames after the finger or the wheel.
- **Evidence:** a finger leaves at 0.6 of a month, or at speed at 0.35, and the window turns 1 or 5 frames later, in both directions of the turn ([readings](checks/turns-2.txt)). The numbers are the turns that ended years away:

  | Scroll                 | Left to right | Right to left |
  | ---------------------- | ------------: | ------------: |
  | A finger that has left |       7 of 32 |      32 of 32 |
  | A turn of the wheel    |       0 of 12 |       8 of 12 |

  One example is April 2017 in place of September 2025. The wheel has no fault in Firefox and WebKit.

- **The repairs made it better:** with `useScrollPool.ts` of `cd8c05edf`, all 88 turns end years away.
- **A new height alone is right,** in both directions, also after the finger has left.
- **The plan's row is narrower than the property.** DP-37 keeps the finger on the glass during the turn, so it doesn't see this.
- **Required property:** a new width shows the month that the header names, and it stays, also while the browser ends the user's scroll.

### A turn of the wheel after _next_ leaves the calendar between two months

**proof-12, tier A, small. Chromium alone.**

- **Contract:** `RD-218` property 10: the dialog shows one month at a time, in a container that _"snaps to a month"_.
- **Current behavior:** the user presses _next_ and turns the wheel downward over the days before the scroll has ended. The scroll stops where it is, and stays there. The header names September, and part of August is in view.
- **Evidence:** 25 of 32 tries were still 1 to 325px off after 4s, and no `scrollend` event came. None of 32 were in Firefox or in WebKit ([readings](checks/stuck-2.txt)). The next press of a button ends it.
- **Not caused by the repairs:** the code that ends a scroll didn't change. I didn't run the older code.
- **Required property:** each scroll ends at a month.

### The image `input-error` has a press that is still fading

**proof-13, tier B. Found by the `baselines` pass and confirmed.**

- **Current behavior:** the row presses OK and takes the image while the ripple of the press is still drawn. The row's `settle` ends running animations, but the ripple's fade starts only 225ms after the press.
- **Evidence:** OK is `204/209/189` in the image. I read the same color 45 to 54ms after the release, and `219/222/207` a second later, which is the color of the hovered button ([readings](checks/opening-and-sizes-2.txt)).
- **Why it is a problem:** the image depends on how fast the runner is. A slower one draws another color, and the row then fails with no change.
- **Required property:** the row takes its image once the press has left nothing on the button.

### A new height during the scroll of a button has no reliable row

**proof-14, tier B.**

- **Contract:** `RD-218` property 17: during a scroll of a button, _"a new width or height of the calendar shows the month that the scroll goes to at once"_.
- **Current behavior:** no row changes the height alone during such a scroll. The report says that the mutation _"a new height places nothing"_ fails two rows in Firefox. In my seven runs in Firefox, rows failed in five, and not always the same ones. In two runs nothing failed. It never fails in Chromium or WebKit.
- **The same holds in Firefox** for the mutation that places a new width only during the scroll of a button: rows failed in three of seven runs. There the row of the swipe catches it in Chromium.
- **The element is right:** a window that gets 30px lower during the scroll shows September alone, in both directions (Chromium). The unchanged rows are stable, 14 of 14 runs in Firefox and in WebKit.
- **Required property:** a row fails each time when a new height alone is ignored during the scroll of a button.

## Do DP-61's rows prove anything?

**Yes: they prove the property, and not one mechanism.** The rows of a turn in the years, in the input view and in a closed dialog fail under no single change, because two mechanisms place the month: the return to the calendar, and the new width.

- **Without the return's placing alone,** nothing fails.
- **Without both,** the three rows fail in Chromium and Firefox, and two in WebKit.
- **Without both, and with the scroll at its old pixels,** the three fail in each engine.

So a change that loses the month there is caught. The report's sentence on them is right.

## The inspection of #1179

**The proposal is current:** `684c03c23` was recorded from `7c7e30f5a`. The `baselines` pass inspected all 22 images, approved 21 and held one. I looked at 14 of them, the held one among them.

Each image is `modal-date-picker-<name>-chromium-linux.png`:

| Images | Result |
| --- | --- |
| `calendar`, `calendar-dark`, `calendar-rtl`, `calendar-forced-colors` | **Approved** by the pass |
| `day-ordinary-hovered`, `day-today-hovered`, `day-selected-hovered`, `day-pressed` | **Approved** by the pass |
| `day-ordinary-focused`, `day-today-focused`, `day-selected-focused`, `day-disabled-focused` | **Approved** by the pass |
| `empty`, `four-weeks`, `six-weeks` | **Approved** by the pass |
| `low-ltr`, `low-rtl`, `low-input-stacked` | **Approved** by the pass |
| `years`, `years-forced-colors` | **Approved** by the pass |
| `input` | **Approved** by the pass |
| `input-error` | **Hold** for proof-13. The rest of the image is right |

- **The scope of the approvals:** each image was read against Material's date picker page. That page has no figure for right to left, forced colors, a low window, or a disabled day with the focus. There the approval rests on the row and on `RD-218`.
- **The two faults of the first inspection are gone:** the arrows stand over the last two columns, and a disabled arrow has no gray circle (#1185).

## Runs

**The affected files, unmutated,** one engine at a time: the picker's five behavior and spec files, `traits-baseline`, and the shared files `axe`, `core/hidden`, `default-keywords`, `reduced-motion`, `private-properties` and `preflight-restore`.

| Engine   | Passed | Failed | Skipped |
| -------- | -----: | -----: | ------: |
| Chromium |    997 |      0 |       0 |
| Firefox  |    823 |      0 |     174 |
| WebKit   |    820 |      0 |     177 |

**`verify`** (run 52226098332) has ended on this head and failed as expected: 22 rows fail, each with _No existing reference screenshot found_, and 16,982 pass. Every other job that ran passed, apart from the gate `verify` itself.

**The mutations, each repeated in the three engines.** The numbers are the failing rows of those that ran. The [changes](probes/mutations-2.json) and the [rows that failed](checks/mutations-2.txt) are saved.

| Row | Change | Chromium | Firefox | WebKit |
| --- | --- | --: | --: | --: |
| DP-57a | the boxes of 40 side by side | 9 of 11 | 9 of 11 | 9 of 11 |
| DP-57b | the switch 12px from the end | 3 of 7 | 3 of 7 | 3 of 7 |
| DP-58a | confirm disabled only without a selection | 7 of 7 | 7 of 7 | 7 of 7 |
| DP-58b | Enter confirms without a look at the bounds | 3 of 7 | 3 of 7 | 3 of 7 |
| DP-58c | the selection dropped | 3 of 7 | 3 of 7 | 3 of 7 |
| DP-58d | the focus stays on the disabled action | 3 of 7 | 3 of 7 | 3 of 7 |
| DP-59 | the calendar widened by the value alone | 2 of 2 | 2 of 2 | 2 of 2 |
| DP-11 | the first day from the resolved locale | 2 of 5 | 2 of 5 | 2 of 5 |
| DP-37a | no month placed at a new size | 5 of 11 | 4 of 9 | 4 of 9 |
| DP-37b | placed at every new size | 1 of 11 | 0 of 9 | 0 of 9 |
| DP-37c | a new width only during a button scroll | 1 of 11 | 0 of 9 | 0 of 9 |
| DP-37d | a new height never | 0 of 11 | 0 of 9 | 0 of 9 |
| DP-37e | places the shown date’s month and not the target of the scroll | 5 of 11 | 4 of 9 | 4 of 9 |
| DP-61a | places also where the calendar is not drawn | 1 of 11 | 1 of 9 | 1 of 9 |
| DP-61b | a return to the calendar and an opening place nothing | 0 of 11 | 0 of 9 | 0 of 9 |
| DP-61c | neither they nor a new width place it | 8 of 11 | 7 of 9 | 6 of 9 |
| DP-61d | as c, and at a return the scroll keeps its pixels | 3 of 4 | 3 of 4 | 3 of 4 |
| RM | a smooth step under reduced motion | 1 of 1 | 1 of 1 | 1 of 1 |
| DP-49 | no reaction to a disconnection | 2 of 3 | 3 of 3 | 2 of 2 |
| DP-60 | the edge whatever has the focus | 1 of 1 | 1 of 1 | no row |
| H-a | the label 20px from the start | 1 of 10 | 1 of 10 | 1 of 10 |
| H-c | 8px below the headline | 1 of 10 | 1 of 10 | 1 of 10 |
| C-a | the month button 36px high | 1 of 10 | 1 of 10 | 1 of 10 |
| C-c | the actions 4px apart | 1 of 10 | 1 of 10 | 1 of 10 |
| Y-a | the years 288px high | 1 of 10 | 1 of 10 | 1 of 10 |
| I | 20px beside the text field | 1 of 10 | 1 of 10 | 1 of 10 |
| DP-5 | a press writes the value | 6 of 16 | 6 of 16 | 6 of 16 |
| DP-7a | a press selects a disabled day | 2 of 5 | 2 of 5 | 2 of 5 |
| DP-14a | target from the scroll position | 4 of 4 | 4 of 4 | 4 of 4 |
| DP-14b | snapping stays on in a button scroll | 4 of 4 | 4 of 4 | 4 of 4 |
| DP-15a | other months not inert | 2 of 2 | 1 of 1 | 1 of 1 |
| DP-15b | a scroll leaves the tab stop | 1 of 2 | 1 of 1 | 1 of 1 |
| DP-22a | the switch clears the selection | 1 of 1 | 1 of 1 | 1 of 1 |
| DP-37 | a turn shows the selected month | 5 of 7 | 5 of 5 | 5 of 5 |

- **DP-37b and DP-37c** show in the rows of the swipe, which need Chromium's touch.
- **DP-37c and DP-37d in Firefox** are proof-14.
- **DP-61b to DP-61d** are mine, for the question above.
- **Read from the implementer's Chromium record alone:** a label 20px below the top, the month button 8px from the start, 4px above the actions, 8px beside and below them, no divider under the years, and four columns of years.

## What else was read

- **The first opening** shows August at once, also with a press on _next_ in the same task, when the picker joins the page and opens in one task, in the input view with a turn before the switch, and in a parent that is drawn later (Chromium).
- **A dialog that closes during a scroll,** with a turn, opens at the right month (Chromium).
- **The page and the class comment** say what properties 3, 5 and 9 now say.

## Not read

- Safari itself, a screen reader, a real phone, and a page in React.
- A finger in Firefox and WebKit.
- The unit's other rows, which the first proof read and these changes don't reach. Their mutations weren't repeated.
- `docs-build` and `docs-smoke`, other than through `verify`'s job `docs`, which passed.
- #1195, which isn't this unit's.
