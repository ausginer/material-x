# Date pickers, unit 3: `mx-modal-date-range-picker` — implementation report

By the implementer, on the coordinator's task for #936, by unit 3 of the [plan](date-pickers-2-plan.md), against [`repo:RD-217`](../decisions/RD-217.md) and [`repo:RD-218`](../decisions/RD-218.md) with its twentieth and twenty-first amendments. The unit also repairs three faults of `mx-modal-date-picker`: #1382, #1383 and #1415. The field is unit 2 and isn't here.

**Status: implemented** by #1393. The [repair after the feature proof](#the-repair-after-the-feature-proof) is done, and its recheck and its images are open.

## What there is

- **The two repairs,** in commits of their own: `4020e4226` (a held Enter) and `aeeb45f42` (enlarged text). Each has a file of rows, DP-77 and DP-78, which now runs on both dialogs.
- **The element,** in `packages/material-x/src/date-picker/`: `modal-date-range-picker.ts`, its template, its styles, its stories and its page.
- **Parts that both dialogs use now.** `usePickerDialog` has the views, the header, the years and the closing, and `useDateField` is one text field. `useDateDialog` and `useDateInput` keep what is the one-date dialog's own. `dialog.styles.css` is the shared part of its sheet. Nothing changes in how its months scroll, and its public shape in the traits' snapshot is the same.
- **The rows,** in `packages/material-x/tests/date-picker/`, the element's lines in the package's suites and lists, and the site's page _Date pickers_.

## What differs from the prototype

The plan says to take P2's values. These differ, and the first is the owner's to see in the images:

- **The texts of the full-screen header start at 64px,** and P2 had 24px. Material's figure of the range selector's measurements has the close button's 48 and a space of 16 before them. The space under the headline is 16px, and P2 had 8px.
- **The list has eight months and is at most 2184px high.** Eight month elements cover a list of that height wherever it stops. A full-screen dialog in a window higher than about 2360px has empty space under the list. Six elements, as in P2, leave 344px empty in a window of 412 by 2200.
- **The list of years** is 384px high in `basic`, the weekdays and a month. Full-screen it goes down to the window's end, as far as the months do. The template has 48 rows of years, and 45 is the least that reaches there wherever the list stops.
- **A month's title starts at 36px,** as the figure draws it, and P2 had 24px.
- **A line stands over the actions of the `basic` dialog,** which P2 had under the years alone.
- **The months show no scrollbar,** as in the one-date dialog. One that takes room moved the columns from under their weekdays, and the indicator ended before the dialog's edge.

## Cases that the contract doesn't name

- **A range that the page writes one date after the other.** `start` can be after `end` until the second write. The picker draws what it has, and nothing throws.
- **A disabled day between the two ends** is in the range. `min`, `max` and `isDateDisabled` bound the two ends alone. The documentation says so, and that a page which wants no such range checks it at `change`.
- **The error's text** is one slot for both fields. The browser gives a page's text to one slot of a name alone, so the slot of the other field has another name while it isn't wrong.
- **When both texts are wrong,** the first field shows the error and has the focus.
- **A key that moves to a day in view** moves no month. In a window lower than a month, the day counts and not its month.
- **The tab stop after a long scroll** is the same day of the month at the top, or the first day in view when that day isn't in view. A low window can show no whole day, as between a month of four weeks and the next one. The day is then the next one below the edge, which can be cut.
- **The confirm action that a write disables while it has the focus** gives the focus to the switch. The one-date dialog gives it to the month's button, which this one doesn't have.
- **A page that changes `layout`** changes an open dialog at once.

## The values and their sources

The spec rows say where each value without a token comes from. Two have no figure and come from P2 alone: the row of weekdays of 48px, where the figure draws 44 and a space of 16, and the calendar's 412px in a wide window. The bar's 56px are the token's 128 for the header without the 72 that the figure has under the bar. The figure's own bar is 60px and its header 132, so the close button's target is 4px under the edge here, and 12px in the figure. The 12px between the two fields are measured in the drawing of the configurations, which states no number.

## The witnesses

Each change was made alone and restored, and the row that it names failed. In Chromium.

| Rows | Changes |
| --- | --- |
| DP-16 | Enter on the selected day confirms |
| DP-23 | the ends of a backward press are swapped |
| DP-24 | the indicator isn't cut at the first day |
| DP-67 | the months go back to the first ones |
| DP-77 | the dialogs confirm at each `keypress`: all four rows, on both dialogs |
| DP-78 | the line of a number grows its row: both dialogs, at 130% and at 200% |
| DP-79 | the months snap; each month but one is inert; the tab stop stays on a day that isn't drawn |
| DP-80 | six months |
| DP-81 | each field is read alone; the two are swapped |
| DP-82 | the cancel action is drawn full-screen; the close button closes without `cancel` |
| DP-83 | a first date alone is a range; a change counts only when both dates changed |

**The other rows that the range owes again** pass, and have no witness of their own here. They read the shared parts, whose witnesses are in [unit 1's report](../date-pickers-1/implementation-report.md#the-witnesses).

## Size

Brotli, by the package's size rows:

| Row | `main` at `6f0d77d17` | After the two repairs | The unit | After the repair |
| --- | --- | --- | --- | --- |
| `date-picker/modal-date-range-picker` | — | — | 22,023 B | 22,164 B |
| `date-picker/modal-date-picker` | 21,296 B | 21,279 B | 21,700 B | 21,791 B |
| `complete` | 80,458 B | 80,375 B | 82,455 B | 82,851 B |

P2's range dialog had 19.68 kB. The one-date dialog grows by 404 B, because its parts now also serve the range. The last column was read after `main` was merged at `08576d11b`, so `complete` has `main`'s other changes too.

## The repair after the feature proof

On the plan's [work list](date-pickers-2-plan.md#the-repair-after-the-feature-proof), with #1415 and the range dialog's own header.

- **A held Enter on a button that changes the view** (proof-2, DP-92) changes it once, on the switch of both dialogs and on the button with the month's name. `addViewButtonListeners` takes the default from the repeats of Enter alone, so a held Tab still passes the button. The list of years ignores repeats too: the button moves the focus there, and a repeat chose a year.
- **The row of DP-79** (proof-1) reads the picker at each `scroll` event, so it doesn't depend on how many there are. **It found a fault of the picker, which is repaired:** in a low window, the day that took the tab stop could be out of view while others were in view. The picker went on from the same day of the month by whole weeks, which can lead past the last days of a month, and took a 31st below the view as it was. It now takes the first day in view. A second row stops the list where its edge cuts each row of a month by 1px and by half, so Chromium finds such a fault too. How the months scroll doesn't change.
- **The owner's three changes** (DP-93 to DP-95): the title's place, the years down to the window's end, and the line. The line is drawn over the last pixel of the list, so the list keeps the height of a whole month, by which the keys scroll. The three lines take `md.comp.divider.thickness`.
- **Two rows that were missing** (proof-3): DP-96, and DP-97, which shows the scrollbar in WebKit.
- **The texts** of proof-4 and proof-5.
- **The actions below the days** (#1415). The row of the view in the one-date dialog is as high as the month at least, so the dialog scrolls in a low window.
- **The headers of both dialogs** keep the height of their texts. Their rows were `minmax(36px, auto)`, which gives a text's extra height back when the dialog is higher than its window. They are as high as their contents now, and the label and the headline have the usual height as their minimum. An existing row of the one-date dialog read the label's box, which fills its row now. It reads the lines of the texts, with the same values.

**The witnesses** are in [`checks/repair-witnesses.txt`](checks/repair-witnesses.txt), and the header's lines at 100%, 130% and 200% in [`checks/repair-header.txt`](checks/repair-header.txt).

**In the three engines,** one after another:

| Files | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| The dialogs' 14 files, before the last change of the range's tab stop | 570 passed | 503 passed, 67 skipped | 494 passed, 74 skipped, 2 failed |
| The range dialog's 5 files, after it | 162 passed | 161 passed, 1 skipped | 158 passed, 4 skipped |

- One of WebKit's two failures is a row of DP-79 and led to that change: the picker took a week that the view cut by 1px for out of view.
- The other is a row of the one-date dialog's scroll, _from rtl to ltr, a wheel's scroll of most of a month, 40ms later_ (DP-72). It read the months in their place while the picker still held its scroll. It reads through `expectRest`, which #1399 names, so that is the probable cause, and not a shown one. Its file passed when it ran again.
- **DP-79 in WebKit: 20 of 20 runs passed** with the rows and the picker as they are.
- The other affected suites passed in Chromium: 1666 rows with the dialogs' files, before the row of DP-79 got fewer stops.

## Known and not repaired

- **With enlarged text, the one-date dialog's header grows** by about 12px at 200%, so the dialog's top edge differs a little between its two views, and in a window of 452 to 575px the dialog scrolls by up to 12px.
- **With the header beside the calendar, an enlarged headline runs under the switch.** At 200% it wraps to several lines and ends at 285px, and the switch stands over it in windows of 871 by 361, 560 by 280 and 568 by 160. At 130% it does at 568 by 232, and at the usual size at 568 by 160. It was the same before this repair ([reading](checks/repair-header.txt)). #1415 is about the actions over the days and doesn't name it. **It is proposed as a finding.**
- **The one-date dialog's images in a low window** may change by a pixel, because a day's cell now has its height from a length. The proposal shows it.
