# PR #1178, `mx-modal-date-picker`: fourth feature proof, with the inspection of #1179

**Files were read at:** `d0b64e3ec`, the head of `material-x/date-pickers-1` and of PR #1178, with `main` at `47bb695bf` merged. The proof covers the repair since `841283e43`, which answers proof-15 to proof-18 of the [third proof](feature-proof-3-claude.md).

**Governing records:** [`repo:RD-217`](../../decisions/RD-217.md), [`repo:RD-218`](../../decisions/RD-218.md) through its eleventh amendment, and the [plan](../../date-pickers-1/date-pickers-plan.md#a-picker-that-webkit-moves-at-rest)'s sections _One end for every scroll_ and _A picker that WebKit moves at rest_. The [report](../../date-pickers-1/implementation-report.md#a-picker-that-webkit-moves-at-rest) was read as a claim.

**Verdict: the feature isn't proved, and no head is accepted. The plan's stopping rule applies, so the unit goes to the owner.**

- **A month at rest is lost in three more ways than the known limit's,** with nobody scrolling: the user zooms the page in WebKit (proof-19), the page changes the `display` of an element around the picker in WebKit (proof-20), and the page changes the direction of the text in every engine (proof-21).
- **The months can still stay between two places,** in Chromium, in two ways: with a second finger on the screen (proof-22), and after `content-visibility: hidden` (proof-23).
- **What the repair was made for holds:** proof-15 to proof-18 are repaired, and each witness fails its row.
- **The images of #1179 at `cca349c77` are approved,** all 22.

For the owner's question, proof-19 weighs most: a user of Safari would need no unusual page to meet it.

## Findings

### In WebKit, a page zoom moves an open calendar to another month

**proof-19, tier A. WebKit alone.**

- **Contract:** `RD-218` property 17: _"A new size of the calendar changes no scroll"_ and _"At rest, the month that the header names stays in its place."_ The plan's stopping rule: _"the months leave their place at rest without a scroll of the user's, in another way than the known limit's."_
- **Current behavior:** the calendar stands at August 2025, and the user zooms the page. The calendar then shows September after a larger zoom, and July after a smaller one. The header names that month.
- **Evidence:** 40 of 40 tries, at 0.8, 0.9, 1.1, 1.25 and 1.5, in both directions of the text ([readings](checks/place-4.txt), part 3). The return to 1 brought August back each time. The zoom is the engine's own page zoom, set by its protocol.
- **Without a fault:** a page zoom that was set before the opening. In Chromium, a change of the device's scale factor (0 of 24), which is the nearest reading that I have there.
- **Why it is a problem:** it needs nothing from the page. A user who enlarges the page because the days are too small gets another month. The selected date, the headline and what _OK_ gives are not touched.
- **Not read:** Safari itself, a zoom by a pinch, and a page zoom that changes in an open picker in Chromium and Firefox.
- **Required property:** the month at rest stays when the page zoom changes.

### In WebKit, a page that changes the `display` of an element around the picker moves the calendar

**proof-20, tier A. WebKit alone.**

- **Contract:** as proof-19. The known limit covers only a picker that is hidden and shown _"all in one task"_, with a read of the layout. Here nothing is hidden, and nothing reads the layout.
- **Current behavior:** the picker is in a `<main>` that a media query makes a grid from 600px. The user turns the phone, and the calendar goes from August to July. The user turns it back, and it goes to June.
- **Evidence** ([readings](checks/place-4.txt), parts 1 and 2):

  | The page's change, with the months at rest | WebKit | Chromium | Firefox |
  | --- | --: | --: | --: |
  | A turned phone, with that media query | 10 of 10 | 0 of 12 | 0 of 10 |
  | An ancestor from `block` to `grid` | 4 of 4 | 0 of 6 | 0 of 4 |
  | An ancestor from `block` to `contents` | 4 of 4 | 0 of 6 | 0 of 4 |
  | An ancestor to `flex` and back, two frames apart: June | 4 of 4 | 0 of 6 | 0 of 4 |
  | The host from `contents` to `block` | 4 of 4 | 0 of 6 | 0 of 4 |

- **Without a fault:** a turn alone, the same changes during the scroll of _next_, and the list of years.
- **Not caused by this repair:** the code of `841283e43` gives the same months (part 5). The first three proofs turned the window without such a page, and missed it.
- **The likely cause** is the one that the known limit has: WebKit draws the calendar anew at a position one month before, and its size is the same, so nothing places the month. I infer it from the same result, and didn't trace it.
- **Required property:** the month at rest stays, whatever the page does to the boxes around the picker.

### A change of the text's direction at rest moves the calendar

**proof-21, tier A, small: few pages change it while a dialog is open. In every engine.**

- **Contract:** as proof-19.
- **Current behavior:** `dir` changes on the host or on an ancestor. The calendar goes to July in Chromium and Firefox, and to September in WebKit.
- **Evidence** ([readings](checks/place-4.txt), parts 1 and 2): 20 of 20 tries in Chromium, and 8 of 8 in Firefox and in WebKit. With `dir` on `<html>`, 6 of 6 in Firefox and in WebKit, and 0 of 6 in Chromium.
- **In Chromium this repair brought it:** with `src/date-picker` of `841283e43`, the month stayed in 12 of 12 tries. WebKit had it before.
- **Without a fault:** when the host's `lang` changes in the same task, in either order, and during the scroll of _next_.
- **Required property:** the month at rest stays, or the record names the case as a limit.

### A second finger leaves the calendar between two months

**proof-22, tier A, small. Read in Chromium alone, where the tests can send touch.**

- **Contract:** `RD-218` property 10: months that have stood still for 200ms, with no finger on them and off a month's place, _"go on to a month"_. The stopping rule: a calendar that _"stands still off its month's place for more than a second"_.
- **Current behavior:** the user presses _next_ and holds the months with a finger during the scroll. Another finger comes down on the header. The first one leaves, and then the second. The calendar stays 60 to 65px off its month, with the snapping off.
- **Evidence:** 6 of 6 tries, read 3s after both fingers had left ([readings](checks/place-4.txt), part 2). It stays so too while the second finger rests, when no finger is on the months.
- **Not caused by this repair:** `841283e43` does the same (part 5).
- **Required property:** the rule counts the fingers that are on the months, and ends the scroll when those have left.

### A picker in a part of the page with `content-visibility: hidden` stays between two months

**proof-23, tier A, small. Chromium alone.**

- **Contract:** `RD-218` property 17: _"Each time that it is drawn again, it places the month that the header names"_, also for _"a picker that the page hides"_.
- **Current behavior:** during the scroll of _next_, the page gives an ancestor `content-visibility: hidden` for 300ms. The header names September, and the calendar stands 358px off it, almost at August, with the snapping off. It was still so 5s later. The next press of _next_ ends it.
- **Evidence:** 10 of 10 tries in Chromium. None in Firefox and WebKit, and none at rest ([readings](checks/place-4.txt), parts 1 and 2). `841283e43` does the same (part 5).
- **It is proof-17 by another property:** DP-67 hides the picker by `display: none` alone.
- **Required property:** the scroll ends at its month once the picker is drawn again.

### In WebKit, a page with a CSS `zoom` loses a column of days

**proof-24, tier A. WebKit alone. It isn't about the scroll, so it holds whatever the owner decides.**

- **Contract:** `RD-218` property 17, _"The whole month and the actions are in the window"_, and property 10, which shows one month at a time. `repo:RD-265` says: _"A page with a `zoom` is real."_
- **Current behavior:** under an ancestor with `zoom: 1.25`, a month is drawn 562.5px wide in a calendar of 450px. The Saturdays are outside it, and the Saturdays of July are drawn over the Sundays of August. At `zoom: 0.8`, the month is narrower than its calendar.
- **Evidence:** both directions of the text, one try each. Chromium and Firefox are right ([readings](checks/place-4.txt), part 4). A page zoom by the user is right too, when it is set before the opening.
- **The cause is the engine's:** on a plain page, WebKit makes a child of `100cqi` 562.5px wide in a container of 450px. The linear progress indicator and the carousel use `cqw` and `cqi` too, and I didn't read them.
- **No row covers it:** `tests/zoom.browser.test.ts`, on `main` since #1204, doesn't have the picker.
- **Required property:** under a CSS `zoom`, each day of the month is in the calendar and none covers another.

### The records name less than what happens

**proof-25, tier B, on the plan, `RD-218` and the element's page.**

- **The known limit in WebKit is too narrow.** `RD-218` calls it _"the one case in WebKit where the picker can't tell that it was hidden"_, and the page of the element tells a page's author to avoid one pattern alone. Proof-19 and proof-20 have the same result with nothing hidden, and an author can't avoid the first at all.
- **The plan says that the class is closed** _"in the other ways to hide a picker that were read"_. That is true of what was read, and proof-23 is one that wasn't.
- **DP-67's witness is wrong for one row,** as the author reports. The plan expects that a return which places no month fails the row of a date that the page writes meanwhile, _"in every engine"_. It fails in none. The row isn't empty: it fails in the three engines when a jump also forgets its month.

## The third proof's findings

| Finding | Result | Evidence |
| --- | --- | --- |
| proof-15, a wheel downward leaves the calendar between two months | **Repaired** | DP-65 in the three engines, and its two witnesses |
| proof-16, a date that is shown during a scroll is lost | **Repaired** | DP-66 in the three engines, and its witnesses |
| proof-17, a picker that the page hides stays between two months | **Repaired for `display: none`** | DP-67. Proof-23 is what is left |
| proof-18, a pressed day has no ripple | **Repaired** | DP-68, and the image `day-pressed` |

**DP-69 holds,** in the three engines, and fails under its witness.

**The site's row RM5** is built as its [plan](../../site-roadmap-1/site-roadmap-plan.md#rm5-without-a-component-that-has-no-elements) rules, and its four rows pass. The author's exception is right: with _in progress_ before _available_, the site's build stops at `bottom-sheets`, which then has a content entry and no page. So the change is still caught, and no row runs. The other witnesses of RM5 are read from his record.

## The inspection of #1179

**The proposal is current:** `cca349c77` was recorded from `21c8e353f`, and the commits after that change only records. Against `c28de9612`, which the third proof inspected, three images differ and 19 are the same files. The `baselines` pass inspected the three, and I looked at them and counted their pixels.

| Images | Result |
| --- | --- |
| `day-pressed` | **Approved** by the pass and by me. The ripple fills the circle of the pressed day, over the hover. Nothing outside the circle changed. The page's figure shows the ripple half spread, and this image shows it whole |
| `calendar-forced-colors`, `years-forced-colors` | **Approved** by the pass and by me. The shapes and the places are the same. Material's page has nothing on forced colors, so the approval rests on the row and on `RD-218` |
| The other 19 | **Approved** by the third proof's pass, and unchanged |

- **The smoothing went both ways,** and the report names one. In `calendar-forced-colors`, the arrow and the two chevrons were gray and are in color now. In `years-forced-colors`, the pen was in color and is gray now. In both images, the pen is now gray and the arrow in color.
- **I found no cause either.** It is the browser's smoothing of text, and no fault of the component. The author's three recordings gave the same files, so nothing shows that the rows are unstable.
- **The approval is of the images, and not of the unit.** A change of the source needs a new recording.

## Runs

**Unmutated,** one engine after another. No row failed.

| Files | Chromium | Firefox | WebKit |
| --- | --: | --: | --: |
| The picker's seven behavior and spec files | 310 | 282, 28 skipped | 278, 32 skipped |
| 11 files of the ripple, the input chip, the list items and the shared suites | 1097 | 907, 190 skipped | 903, 194 skipped |

**`verify`** (run 52356620985, on the reviewed head) failed as expected: the job `chromium` has 22 failing rows, all in the picker's visual file, each with _No existing reference screenshot found_. Its other 435 test files pass, and so does every other job that ran, apart from the gate.

**Mutations repeated in the three engines** ([results](checks/mutations-4.txt)). A dash means that no row failed.

| Change | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| Only a scroll that code started is watched | DP-65 | DP-65 | DP-65 |
| 3.6px counts as in place | DP-65 | DP-65 | DP-65 |
| A jump forgets its month | DP-66 | DP-66 | DP-66 |
| The focus stays where the redrawn days put it, or is taken from where the user moved it | DP-66 | DP-66 | DP-66 |
| A return places no month | DP-67 | DP-67 | DP-67 |
| The month at rest holds until a wheel or a finger | DP-69 | DP-69 | DP-69 |
| A place by the calendar's width | DP-37, DP-62, DP-63 | the same | the same |
| The month is placed at each new size | DP-37's swipe | – | – |
| `scrollend` alone ends a scroll | DP-64 to DP-66 | DP-65, DP-66 | DP-66 |
| Every wheel takes the scroll over | DP-64 | – | DP-64 |
| No wheel takes it over | DP-64 | DP-64 | DP-64 |
| No wheel with Shift does | DP-64 | DP-64 | – |
| A resting finger counts as standing still | DP-64 | – | – |
| A calendar that isn't drawn is placed | DP-61 | DP-61 | DP-61 |
| A place by the width, and no placing at a return or a later opening | DP-61 | DP-61 | DP-61 |
| A wave on a disabled day; a wave that the selection removes; a ripple that isn't moved to the pressed item | DP-68 | DP-68 | DP-68 |
| A wave at a touch's `pointerdown` | DP-68 | – | – |

- **The dashes have a reason in the record,** but one: the rows with a finger need Chromium's protocol, and WebKit scrolls nothing by a wheel with Shift. For every wheel in Firefox, no record says why no row fails. A wheel downward probably doesn't stop the scroll there.
- **My first form of the first change removed nothing,** because the timer of the opening ran on. The table has the second form.
- **Read from the [implementer's record](../../date-pickers-1/checks/repair-6-mutations.txt):** 361px in the sheet. The witnesses of the rows that this repair doesn't reach stand as in the first two proofs.

**My probes** are in [`probes/`](probes/), with the ending `-4`. Other sessions used the machine during the runs.

## Not read

- Safari itself, a real phone, a real trackpad, a pen, a screen reader, and a page in React.
- A finger in Firefox and WebKit, so proof-22 in them.
- `docs-build`, `docs-smoke`, the size and the rest of the site's rows, other than in `verify`.
- The unit's other rows beyond their unmutated runs. The first two proofs read them.
