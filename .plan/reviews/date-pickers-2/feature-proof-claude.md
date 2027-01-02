# PR #1393, `mx-modal-date-range-picker`: feature proof

**Files were read at:** `514b9ad00`, the head of `material-x/date-pickers-2` and of PR #1393. The base is `main` at `6f0d77d17`.

**Governing records:** [`repo:RD-217`](../../decisions/RD-217.md), [`repo:RD-218`](../../decisions/RD-218.md) through its twentieth amendment, unit 3 of the [plan](../../date-pickers-2/date-pickers-2-plan.md), and the findings #1382 r0 and #1383 r0. The [report](../../date-pickers-2/range-dialog-report.md) was read as a claim.

**Verdict: the unit isn't accepted yet.** Two things block it:

- **A row of DP-79 fails at random in WebKit** (proof-1). The merge queue runs it there.
- **The owner's three changes and their images.** He decided them on 2027-01-01, after the inspection of #1394.

One more finding needs the architect's ruling before anyone can say whether it blocks: a held Enter presses the switch again (proof-2). The other findings don't block. The two repairs, #1382 and #1383, hold.

## Findings

### A row of DP-79 fails at random in WebKit

**proof-1, tier B. It blocks.**

- **The row:** _"should give the tab stop and the focus to a day in view once their day isn't drawn, in an upright window"_, in `modal-date-range-picker-calendar.browser.test.ts`. It fails at `expect(isInView(picker, focused)).toBe(true)`.
- **Evidence:** it failed in my one run of the unchanged files in WebKit ([run](checks/runs.txt)). A probe that repeats the row's act had the focused day out of view in 7 of 19 tries in WebKit, and in none of 20 in Firefox and in Chromium ([readings](checks/readings.txt)).
- **The cause:** the row turns the wheel once and expects one jump. Firefox and Chromium send one `scroll` event, at 4954px. WebKit sends two or three. At a position on the way, such as 4772px, the picker gives the tab stop to a day that is in view there, such as October 17. The scroll then ends at 4954px. October is still drawn, so the tab stop stays, and that day is above the view.
- **The picker does what the plan says.** DP-79 asks for a day in view only when _"the month with the tab stop is no longer drawn"_. So the row asks for more than its contract in WebKit.
- **Why it is a problem:** the merge queue runs this row in WebKit, and would stop with nothing wrong in the picker.
- **Required property:** the row passes in the three engines, however many `scroll` events a turn of the wheel sends.

**For the architect, the same behavior outside the row.** A scroll in steps of 120px, as a finger or a touchpad makes, leaves the focused day out of view in 5 of the 6 scrolls that I tried, the same in the three engines. The next arrow key then takes the months back to that day: after a scroll to November 2025, ArrowRight shows October again. The plan's words allow this. If a day in view must have the tab stop whenever the months stop, that is a change of the contract, and the picker doesn't do it.

### A held Enter on the switch goes back to the text fields

**proof-2, tier A. For the architect.**

- **Contract:** `RD-218` property 21: _"A held Enter or Space acts once."_ Its next sentence says what the repeats don't do: they _"select, confirm and submit nothing, and they don't press a control of the picker that got the focus back"_.
- **Current behavior:** in the input view, the user holds Enter on the switch. The calendar shows, and the next repeat presses the switch again, so the text fields are back. The press ends where it began. It is the same in the range dialog and in `mx-modal-date-picker`, in the three engines ([readings](checks/readings.txt)).
- **The same with the month's button** of `mx-modal-date-picker`: a held Enter opens the years, and a repeat closes them again.
- **It isn't new.** The switch's listener on `main` at `6f0d77d17` does the same. I read that in the code and didn't run it there.
- **Why it needs a ruling:** it contradicts the property's first sentence. The second sentence doesn't name it, because the switch keeps the focus and doesn't get it back.
- **Where a held Enter acts once,** in the three engines: in the last text field, on the confirm action without dates, and on a day.
- **Required property:** a held Enter on the switch changes the view once, or property 21 says that it is allowed.

### Two faults that a user would see fail no row

**proof-3, tier B. It doesn't block.**

- **The months' titles.** I changed the picker so that each title keeps the name of the first month that it showed. After a scroll, the titles then name wrong months. All 163 rows in the range's test files pass in Chromium, the images aside ([mutations](checks/mutations.txt), part 3). The two files of behavior pass in Firefox and WebKit too.
- **The scrollbar of the months.** The report says that one that takes room _"moved the columns from under their weekdays"_. Without `scrollbar-width: none`, the same 163 rows pass in Chromium, and the spec rows pass in Firefox and WebKit. The browsers of the tests may draw no scrollbar that takes room. I didn't check that.
- **The picker is right in both.** Only the rows are missing.
- **Required property:** a row fails when a drawn title doesn't name its month. For the scrollbar, a row fails, or the record says that no row can show it.

### The source of the bar's height is wrong

**proof-4, tier C. It doesn't block.**

- **The claim:** the spec row takes the 56px from the prototype, because _"the figure's bar also holds the phone's status bar"_. The report repeats that the bar has no figure.
- **The figure,** `components/date-pickers`, specs-16, draws the status bar apart. It labels 12px above the close button, whose target is 48px.
- **The size itself isn't in question here.** The `baselines` pass named the close button's place, 8px higher than in the figure. I don't hold an image for it, because the accepted prototype has the same bar and the header's token height also differs from the figure.
- **Required property:** the row and the report give the true source of the value.

### Three comments say something that isn't true

**proof-5, tier B for the first and C for the others. It doesn't block.** The `comments` pass found them, and I confirmed each in the code.

- **The element's JSDoc says that `basic` draws a dialog _"as large as the one of `mx-modal-date-picker`"_.** The width is the same, but the height is 572px and not 564px, and the range has no low layout. `range.styles.css` and the description of #1393 say the same.
- **`DateInputOptions.select`** says _"the text gives this date, or no date to select"_. The range uses the same type and passes two dates.
- **`PickerDialogElements.calendar`** says only _"The view with the months"_. The base's text said that it is the scroll container of the months. That condition still holds for the one-date dialog, where `useDateDialog.ts` gives it to `useScrollPool`, and no text says it now.

### Property 9 names a button that the range dialog doesn't have

**proof-6, tier B, a finding on the contract. It doesn't block.**

- **The contract:** when the confirm action becomes disabled while it has the focus, _"the focus goes to the button with the month's name"_.
- **The range dialog has no such button.** Its focus goes to the switch, and the report says so among the cases that the contract doesn't name. Rows pin it.
- **Required property:** property 9 says where the focus goes in the range dialog.

## The images of #1394

The proposal was read at `cf449d625`, recorded from `6893da545`. Later commits change records and one cast in a test.

- **The `baselines` pass approved four:** the two low images of `mx-modal-date-picker`, against the old images only and not against Material's pages, and the range's basic input view and its error.
- **It held eight,** for four reasons. I viewed those images and confirmed three: the month titles start at 24px where the figure has about 36px, the full-screen years leave empty space under them, and the basic dialog has no line over its actions. The fourth is the close button's place, in proof-4.
- **The owner has decided the three.** So the images change, and #1394 can't be merged as it is. I read nothing more at these three places.
- **The header's texts stay at 64px,** by his answer. In a window of 360px, a range over two years is cut with an ellipsis there, such as _Dec 28, 2025 – Jan 3, 2026_.
- I saw no wrong state, mirroring or collision in the range's images. Of the old images of the one-date dialog, I didn't view the right-to-left one.

## What ran

**The 21 affected files,** unchanged, one engine at a time ([runs](checks/runs.txt)):

| Engine   | Passed | Skipped |     Failed |
| -------- | -----: | ------: | ---------: |
| Chromium |   1499 |       0 |          0 |
| Firefox  |   1254 |     245 |          0 |
| WebKit   |   1246 |     252 | 1, proof-1 |

**`verify` on this head** (run 53206500624): `chromium` fails on the 12 rows of the images that #1394 proposes, and on nothing else. The other jobs that ran pass. Firefox and WebKit don't run there.

**Mutations that I repeated** ([list](checks/mutations.txt), [edits](probes/mutations.json)). Each of these fails a row that names its property:

- **In the three engines:** DP-16 (Enter confirms), DP-23, DP-24, DP-35, DP-38, DP-58, DP-67, DP-77, DP-79 (four), DP-80, DP-81 (two), DP-82 (two), DP-83 (two). Two more without a property's number also fail a row: a disabled last date that is accepted, and a key that scrolls a month in view.
- **In Chromium alone:** DP-78, because its rows enlarge the text through Chromium's protocol.
- **Two failed nothing,** in proof-3.

**Read from the implementer's record:** DP-81 with the two dates swapped, in Chromium.

**Other readings in the three engines:** a change of `layout` in an open dialog keeps the months, the scroll and the selection. In windows of 320 by 180, 568 by 320 and 280 by 653, each part of the full-screen dialog can be reached and nothing overflows sideways. In Chromium alone, no texts of the header, buttons, titles or fields collide with text enlarged to 200%. The code is [kept](probes/review-layout.browser.test.ts.txt), and its output isn't.

## The comments

**The `comments` agent read,** whole at the head: `CalendarState.ts`, `date-picker-like.ts`, `getDateLocale.ts`, `modal-date-range-picker.ts` and its template; the hooks `useDate`, `useDateDialog`, `useDateField`, `useDateInput`, `useDateRangeDialog`, `useDateRangeInput`, `useMonthGrid` and `usePickerDialog`; the styles `dialog`, `main`, `month`, `range`, `main.css.ts`, `range.css.ts` and `tokens.ts`; and `modal-date-range-picker.fixtures.ts`. At the base: `useDateDialog.ts`, `useDateInput.ts` and `main.styles.css`. In part: `useScrollPool.ts`, `modal-date-picker.ts`, the stories and the other changed tests.

**Its growth report,** `6f0d77d17` to `514b9ad00`, in lines. None had grown on `main` before.

| JSDoc                       | Before | After |
| --------------------------- | -----: | ----: |
| `MonthGridOptions.confirm`  |     12 |    21 |
| `DateDialogElements.months` |      0 |     8 |
| `getReach`                  |     28 |    30 |
| `DateInputOptions.select`   |     13 |    14 |
| `useDate`                   |     33 |    33 |
| `useDateInput`              |      8 |     6 |
| `DatePickerLike`            |     28 |    25 |
| `useDateDialog`             |     19 |    13 |

**Conditions for the caller:** I listed those of the base's JSDoc after I had read the agent's reply, and not before it. One is lost, in proof-5.

I don't adopt one of its findings, on the comment _"A held key can also arrive from the page's button"_ in `useDateField.ts`. It tells an editor why the guard can't depend on the first `keydown`.

## Scope

- **Read:** the unit's source, styles, template, stories, documentation page and tests, and its changes to the site, the README and the packages.
- **Not findings, by the task:** the scroll limits that the owner accepted on 2026-12-30 (#1293), and the row DP-63 in WebKit.
- **Not covered:** the site's tests in Firefox and WebKit, a screen reader, a page in React, a phone and Safari.

**A recheck reads** proof-1's row in WebKit, the owner's three changes, the changed images, and what the architect rules on proof-2.
