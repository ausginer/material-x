# PR #1178, `mx-modal-date-picker`: feature proof, with the inspection of #1179

**Files were read at:** `cd8c05edf`, the head of `material-x/date-pickers-1` and of PR #1178, against its merge base with `main`, `58ebc6642`. Runs and mutations were made in that worktree, and each mutation was reverted.

**Governing records:** [`repo:RD-217`](../../decisions/RD-217.md), [`repo:RD-218`](../../decisions/RD-218.md) and the first unit of the [plan](../../date-pickers-1/date-pickers-plan.md). The [report](../../date-pickers-1/implementation-report.md) was read as a claim.

**Verdict: the feature isn't proved yet.** The picker does what most of the contract says, in Chromium, Firefox and WebKit. Two things stand in the way:

- **Three rows fail in Firefox or WebKit,** where the pull request's `verify` doesn't run (proof-4 to proof-6). The merge queue runs both engines, so it would reject the unit. In each of the three, the row is wrong and the element isn't.
- **The element breaks the contract in five places** (proof-1 to proof-3, proof-8 and proof-9). The last two are small.

**#1179 isn't ready to merge.** 17 of its 22 images show proof-1. The other five have no defect that I confirm.

## Findings

### A press on the edge of the previous button goes to the next month

**proof-1, tier A. It needs the architect's answer.**

- **Contract:** the plan's table of literals gives _"previous and next 48"_, from Material's measurements figure, which draws two boxes of 48 side by side.
- **Current behavior:** the two boxes of 40 touch, so their targets of 48 overlap. The later one, _next_, takes the presses in the overlap. That includes the last 4px of the previous button's own circle.
- **Evidence:** in the three engines, a press 3px inside the right edge of the previous button goes from August to September. A press 6px inside goes to July ([readings](checks/readings.txt), _targets_).
- **Why it is a problem:** a user who presses the drawn button goes the wrong way. The chevron also stands 4px beside the last column of days.
- **Required property:** each of the two buttons takes the presses in its own 48.
- **The question for the architect:** P2 has the same places, and the owner accepted its look. So either the drawing or the plan's literal changes. The presses are wrong with either.

### A selected day that the page then disables is still confirmed

**proof-2, tier A.**

- **Contract:** `RD-218` property 3: a date outside the bounds, or that the rule disables, _"can't be selected"_.
- **Current behavior:** when the page writes `min`, `max` or `isDateDisabled` in an open dialog, the selected day is drawn as disabled and stays selected. The confirm action stays enabled and makes that day the value, with `change`. Enter on the day does the same.
- **Evidence:** 5 August selected, then `min` set to 10 August: OK gives `2025-08-05`, in the three engines (_min_ and _rule-enter_).
- **Why it is a problem:** the page gets a date that it has just excluded. The input view reads the bounds again at OK, and the calendar doesn't.
- **Required property:** the confirm action gives no new date that can't be selected.

### The calendar doesn't show a typed date before 1900 or after 2100

**proof-3, tier A.**

- **Contract:** `RD-218` property 3: the calendar goes from 1900 to 2100, and _"a value outside them widens them"_. Property 9: _"the user's switch keeps the selection"_.
- **Current behavior:** without `min` and `max`, such a date can be typed and confirmed. After the switch, the calendar stops at its old end and marks no day, while the selection stays and OK is enabled.
- **Evidence:** 15 January 1850 typed, then the switch: the calendar shows January 1900 with no selected day, the headline says _Tue, Jan 15_, and OK gives `1850-01-15`. It is the same in the three engines. In Chromium and Firefox, 20 June 2150 shows December 2100.
- **Why it is a problem:** the headline has no year, so nothing on the screen says which date OK takes.
- **Required property:** after the switch, the calendar shows the selected date.

### The `moveBefore()` row of DP-49 fails in Firefox

**proof-4, tier B. It blocks the merge queue.**

- **Current behavior:** the row reads what the browser keeps from a bare `popover` in the page. Firefox keeps that one, and doesn't keep a popover in a shadow root, which is what the picker has. So the row expects an open dialog, and the picker closes.
- **Evidence:** [the failure](checks/failures.txt), and the first readings of Firefox. The picker is right: `RD-218` property 9 keeps a dialog open only where the browser keeps it shown. The rows of `mx-bottom-sheet` and `useDialogLayer` read an element with a shadow root.
- **Required property:** the row reads the browser with an element of the picker's structure, and passes in the three engines.

### The row for reduced motion fails in Firefox

**proof-5, tier B. It blocks the merge queue.**

- **Current behavior:** _should change the month at once under reduced motion_ compares two positions exactly. In Firefox the month is at 26.033 and its container at 26.
- **Why it is a problem:** the month is in place, and the row says that it isn't. While it fails, it also proves nothing about reduced motion in Firefox.
- **Required property:** the row allows a difference below one pixel, as the fixture `scrolled` does, and still fails when the month moves smoothly.

### The snapshot of the traits fails in WebKit

**proof-6, tier B. It blocks the merge queue.**

- **Current behavior:** `traits-baseline` writes numbers and booleans to `value`, `min` and `max`. The picker throws, and the snapshot keeps the engine's message. WebKit words it in another way: _"date.withCalendar is not a function. (In …)"_.
- **Evidence:** the row passes in Chromium and Firefox and fails in WebKit on these six messages alone. No snapshot on `main` has a `TypeError`.
- **Required property:** the snapshot is the same in the three engines.

### No spec row states most of the plan's literals

**proof-7, tier B.**

- **Contract:** the plan's _Literals from the page's redlines_: _"Each is stated in its row with `repo:RD-86` property 2's provenance."_
- **Current behavior:** the spec file states the day's 48, the opacity of a disabled day and the scrim's. The header's paddings, the month button, the previous and next buttons, the gaps, the years' columns and the sides of the input view have no row.
- **Evidence:** I changed the paddings of the headline, the input view and the actions, the gap between the actions and the height of the month button, all at once. All 165 rows of the picker's three largest files pass in Chromium.
- **Why it is a problem:** proof-1 is a literal that nobody compared. The baselines would catch a later change, and they don't say which value is right.
- **Required property:** each literal of the plan's table that the unit draws has its row.

### The first day of the week ignores the language tag's own

**proof-8, tier A, small.**

- **Contract:** `RD-218` property 5: the first day of the week is the locale's, from `Intl`.
- **Current behavior:** with `lang="en-US-u-fw-mon"` the week starts on Sunday, and with `de-u-fw-sun` on Monday. The picker asks `Intl` with a tag that has already lost that part.
- **Evidence:** `getWeekInfo()` of the two tags gives 1 and 7 in the three engines, and the picker draws 7 and 1 (_fw_ and _lang_; `de-u-fw-sun` was read in the picker in Chromium alone).
- **Required property:** the picker draws the first day that `Intl` gives for the tag of the page.

### A window that turns during the scroll of a button runs through other years

**proof-9, tier A, small.**

- **Contract:** `RD-218` property 17: an open dialog follows its window at once and keeps its month.
- **Current behavior:** after a press on _next_, the window turns from 412 by 780 to 871 by 361 before the scroll has ended. The width of a month changes and the scroll's position doesn't. So the calendar stands in 2034 and scrolls back to September 2025.
- **Evidence:** the right month comes back after about 1.5s in Chromium, 0.8s in Firefox and 0.3 to 0.4s in WebKit (_a turn during a scroll_). Until then the drawn months are inert, so no month is in the accessibility tree. When nothing scrolls, the month stays in place in the three engines.
- **Required property:** the shown month stays in view when the window turns, also during a scroll.

## The inspection of #1179

**The proposal is current.** Its images were recorded from `58b345603`. Since then, only records, the axe rows and the README of the test fonts have changed.

The `baselines` pass inspected all 22 images. It approved one and held 21, for four reasons. I looked at 12 of the images and at Material's figures specs-14, 15 and 20:

| Reason of the pass | My reading |
| --- | --- |
| The previous and next buttons are 40 apart and not 48 | **Confirmed:** proof-1 |
| Disabled month buttons have a gray circle | It is #1185 and not this unit's. The images will change with its repair |
| No gap of 4 above and below the month's row | **Not a defect against the contract.** The figure has the gaps. The heights of `RD-218` property 17, 564 and 452, leave them out |
| The switch icon ends 20 from the edge and not 24 | **Not a defect against the contract.** The plan asks for a target of 48, which it has. P2 draws the same |

By image, each `modal-date-picker-<name>-chromium-linux.png`:

| Images | Result |
| --- | --- |
| `calendar`, `calendar-dark`, `calendar-rtl`, `day-ordinary-hovered`, `day-today-hovered`, `day-selected-hovered`, `day-ordinary-focused`, `day-today-focused`, `day-selected-focused`, `day-disabled-focused`, `day-pressed` | **Hold** for proof-1. They also show #1185 |
| `calendar-forced-colors`, `empty`, `four-weeks`, `six-weeks`, `low-ltr`, `low-rtl` | **Hold** for proof-1 |
| `low-input-stacked` | **Approved** by the pass |
| `years`, `years-forced-colors` | **No confirmed defect.** The pass held them for the last two reasons alone |
| `input`, `input-error` | **No confirmed defect,** as above. The pass didn't read their text field against Material's page. In `input-error`, OK is drawn hovered, because the pointer is still on it |

If the architect keeps the buttons where they are, the 17 images hold for nothing else.

## Runs

**The affected files, unmutated,** one engine at a time: the picker's five behavior and spec files, `axe`, `core/hidden`, `default-keywords`, `reduced-motion` and `traits-baseline`.

| Engine   | Passed |               Failed | Skipped |
| -------- | -----: | -------------------: | ------: |
| Chromium |    842 |                    0 |       0 |
| Firefox  |    668 | 2 (proof-4, proof-5) |     172 |
| WebKit   |    667 |          1 (proof-6) |     174 |

- **`private-properties` and `preflight-restore`,** which read every element: 71 pass in Firefox and in WebKit. Chromium is `verify`'s.
- **The site:** the 17 rows of `components` and `roadmap` that the unit changes pass in Firefox and in WebKit. Chromium is `verify`'s.
- **`verify`** (run 52191912207) has ended on this head. It failed as expected: 22 rows fail, each with _No existing reference screenshot found_, and 16,875 pass. Every other job that ran passed, `docs` and `site-chromium` among them.

**The mutations, each repeated in the three engines** on the rows of its property. The numbers are the failing rows of those that ran. The [changes](probes/mutations.json) and the [rows that failed](checks/mutations.txt) are saved.

| Row | Change | Chromium | Firefox | WebKit |
| --- | --- | --: | --: | --: |
| DP-1 | press gives the drawn calendar | 3 of 3 | 3 of 3 | 3 of 3 |
| DP-3 | an invalid text throws | 3 of 9 | 3 of 9 | 3 of 9 |
| DP-4 | module body reads Temporal | 1 of 1 | 1 of 1 | 1 of 1 |
| DP-5 | a press writes the value | 3 of 7 | 3 of 7 | 3 of 7 |
| DP-7a | a press selects a disabled day | 2 of 5 | 2 of 5 | 2 of 5 |
| DP-7b | a key selects a disabled day | 1 of 5 | 1 of 5 | 1 of 5 |
| DP-9a | own lang alone | 1 of 2 | 1 of 2 | 1 of 2 |
| DP-9b | no follow of own lang | 2 of 2 | 2 of 2 | 2 of 2 |
| DP-10 | ISO month in the grid | 2 of 4 | 2 of 4 | 2 of 4 |
| DP-11 | fixed first day | 2 of 3 | 2 of 3 | 2 of 3 |
| DP-12a | one order | 7 of 23 | 7 of 23 | 7 of 23 |
| DP-12b | ASCII digits alone | 3 of 23 | 3 of 23 | 3 of 23 |
| DP-14a | target from the scroll position | 4 of 4 | 4 of 4 | 4 of 4 |
| DP-14b | snapping stays on in a button scroll | 4 of 4 | 4 of 4 | 4 of 4 |
| DP-15a | other months not inert | 2 of 2 | 1 of 1 | 1 of 1 |
| DP-15b | a scroll leaves the tab stop | 1 of 2 | 1 of 1 | 1 of 1 |
| DP-16a | keys ignore the direction | 2 of 25 | 2 of 25 | 2 of 25 |
| DP-16b | PageDown is 30 days | 5 of 25 | 5 of 25 | 5 of 25 |
| DP-17a | no aria-current | 1 of 3 | 1 of 2 | 1 of 2 |
| DP-17b | no name of a day | 1 of 3 | 1 of 2 | 1 of 2 |
| DP-20 | cancel action closes without cancel | 2 of 12 | 2 of 12 | 2 of 12 |
| DP-21a | a wrong date closes | 1 of 1 | 1 of 1 | 1 of 1 |
| DP-21b | no focus of the wrong field | 1 of 1 | 1 of 1 | 1 of 1 |
| DP-22a | the switch clears the selection | 1 of 1 | 1 of 1 | 1 of 1 |
| DP-22b | the opening keeps the last view | 1 of 1 | 1 of 1 | 1 of 1 |
| DP-25 | today read once | 1 of 1 | 1 of 1 | 1 of 1 |
| DP-31a | one height of the days | 5 of 8 | 5 of 8 | 5 of 8 |
| DP-31b | the header always above | 5 of 8 | 5 of 8 | 5 of 8 |
| DP-32 | mixed from currentColor | 2 of 2 | 2 of 2 | 2 of 2 |
| DP-35 | the input view in the middle | 2 of 2 | 2 of 2 | 2 of 2 |
| DP-36a | actions in one row | 1 of 2 | 1 of 2 | 1 of 2 |
| DP-36b | the cancel action above | 1 of 2 | 1 of 2 | 1 of 2 |
| DP-37 | a turn shows the selected month | 1 of 1 | 1 of 1 | 1 of 1 |
| DP-38 | an equal write redraws | 3 of 3 | 3 of 3 | 3 of 3 |
| DP-39 | a write is compared with the last write | 1 of 2 | 1 of 2 | 1 of 2 |
| DP-40 | a text is set as it is | 3 of 4 | 3 of 4 | 3 of 4 |
| DP-41 | keydown and key alone | 1 of 1 | 1 of 1 | 1 of 1 |
| DP-46a | Enter keeps its default in the text field | 0 of 4 | 0 of 4 | 2 of 4 |
| DP-46b | Enter keeps its default on a day | 2 of 4 | 2 of 4 | 2 of 4 |
| DP-47 | no hint for the Enter key | 1 of 1 | 1 of 1 | 1 of 1 |
| DP-48a | the closing ends at once | 5 of 5 | 5 of 5 | 5 of 5 |
| DP-48b | a transition of display and overlay alone | 5 of 5 | 5 of 5 | 5 of 5 |
| DP-49 | no reaction to a disconnection | 2 of 3 | 3 of 3 | 2 of 2 |
| DP-50a | state drawn before the layer shows | 1 of 2 | 1 of 2 | 1 of 2 |
| DP-50b | another scrim color | 1 of 1 | 1 of 1 | 1 of 1 |
| DP-51 | an @media in the shadow tree | 0 of 2 | 2 of 2 | 2 of 2 |
| DP-56a | no other calendar | 2 of 2 | 0 of 2 | 0 of 2 |
| DP-56b | the grid alone has the other calendar | 2 of 2 | 0 of 2 | 0 of 2 |
| Property 10, reduced motion | a smooth step under reduced motion | 1 of 1 | 1 of 1 | 1 of 1 |

- **The zeros are the plan's.** DP-56 shows in Chromium alone, DP-51 not in Chromium, and DP-46 in the text field in WebKit alone, as the report says.
- **In Firefox, two numbers count a row that fails without a change too:** one of DP-49's three, and the only one for reduced motion. So nothing shows reduced motion there (proof-5).
- **DP-48's transition alone fails in Chromium here,** and the report says that it doesn't. The report doesn't give the text of its change, so I can't say where the two differ. The rows catch mine in the three engines.
- **Read from the implementer's record alone:** the witness of DP-2, a wider type. The report counts its other changes and doesn't list them, so I can't name those that I didn't repeat.

## What else was read

- **Enter and Space on OK and Cancel, and Enter on the selected day,** don't press the page's button again after the focus has returned. In Firefox and WebKit, only Enter was read, on OK and on the day.
- **No `input` or `change` of the text field** reaches the page.
- **The format's hint and the text** are read back as the same date in ten languages in Chromium, and in Japanese in the other two.
- **The page, the class comment and the site's page** were read against `RD-217` properties 8 to 10. The floors, the two React forms, the server render and the conversion from a `Date` are there.

## The plan

- **_"Years: 288 high"_ in the table of literals is wrong.** `RD-218` property 17 gives the years the calendar's height, and the unit draws that, 336.
- **_"previous and next 48"_** and the accepted prototype disagree (proof-1).

## Not read

- Safari itself, a screen reader, a real phone with its keyboard, and a page in React.
- A swipe by a finger. The rows scroll by the wheel, the buttons and the keys.
- The visual rows in Firefox and WebKit, which have none.
- The tests of `packages/core`, because the change there is in types alone. `verify` ran them in Chromium.
