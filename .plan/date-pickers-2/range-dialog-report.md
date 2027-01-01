# Date pickers, unit 3: `mx-modal-date-range-picker` — implementation report

By the implementer, on the coordinator's task for #936, by unit 3 of the [plan](date-pickers-2-plan.md), against [`repo:RD-217`](../decisions/RD-217.md) and [`repo:RD-218`](../decisions/RD-218.md) with its twentieth amendment. The unit also repairs two faults of `mx-modal-date-picker`, #1382 and #1383. The field is unit 2 and isn't here.

**Status: implemented** by #1393. Its images wait for the owner.

## What there is

- **The two repairs,** in commits of their own: `4020e4226` (a held Enter) and `aeeb45f42` (enlarged text). Each has a file of rows, DP-77 and DP-78, which now runs on both dialogs.
- **The element,** in `packages/material-x/src/date-picker/`: `modal-date-range-picker.ts`, its template, its styles, its stories and its page.
- **Parts that both dialogs use now.** `usePickerDialog` has the views, the header, the years and the closing, and `useDateField` is one text field. `useDateDialog` and `useDateInput` keep what is the one-date dialog's own. `dialog.styles.css` is the shared part of its sheet. Nothing changes in how its months scroll, and its public shape in the traits' snapshot is the same.
- **The rows,** in `packages/material-x/tests/date-picker/`, the element's lines in the package's suites and lists, and the site's page _Date pickers_.

## What differs from the prototype

The plan says to take P2's values. These differ, and the first is the owner's to see in the images:

- **The texts of the full-screen header start at 64px,** and P2 had 24px. Material's figure of the range selector's measurements has the close button's 48 and a space of 16 before them. The space under the headline is 16px, and P2 had 8px.
- **The list has eight months and is at most 2184px high.** Eight month elements cover a list of that height wherever it stops. A full-screen dialog in a window higher than about 2360px has empty space under the list. Six elements, as in P2, leave 344px empty in a window of 412 by 2200.
- **The list of years is at most 384px high,** the weekdays and a month, so the same 24 options as in the one-date dialog are enough.
- **The months show no scrollbar,** as in the one-date dialog. One that takes room moved the columns from under their weekdays, and the indicator ended before the dialog's edge.

## Cases that the contract doesn't name

- **A range that the page writes one date after the other.** `start` can be after `end` until the second write. The picker draws what it has, and nothing throws.
- **A disabled day between the two ends** is in the range. `min`, `max` and `isDateDisabled` bound the two ends alone. The documentation says so, and that a page which wants no such range checks it at `change`.
- **The error's text** is one slot for both fields. The browser gives a page's text to one slot of a name alone, so the slot of the other field has another name while it isn't wrong.
- **When both texts are wrong,** the first field shows the error and has the focus.
- **A key that moves to a day in view** moves no month. In a window lower than a month, the day counts and not its month.
- **The tab stop after a long scroll** is the same day of the month at the top, or the same weekday some weeks later when that day is above the view.
- **The confirm action that a write disables while it has the focus** gives the focus to the switch. The one-date dialog gives it to the month's button, which this one doesn't have.
- **A page that changes `layout`** changes an open dialog at once.

## The values and their sources

The spec rows say where each value without a token comes from. Three have no figure and come from P2 alone: the bar of 56px, the row of weekdays of 48px, where the figure draws 44 and a space of 16, and the calendar's 412px in a wide window. The 12px between the two fields are measured in the drawing of the configurations, which states no number.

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

| Row | `main` at `6f0d77d17` | After the two repairs | The unit |
| --- | --- | --- | --- |
| `date-picker/modal-date-range-picker` | — | — | 22,023 B |
| `date-picker/modal-date-picker` | 21,296 B | 21,279 B | 21,700 B |
| `complete` | 80,458 B | 80,375 B | 82,455 B |

P2's range dialog had 19.68 kB. The one-date dialog grows by 404 B, because its parts now also serve the range.

## Known and not repaired

- **With enlarged text, the one-date dialog's header grows** by about 12px at 200%, so the dialog's top edge differs a little between its two views. In the low layout at 200%, a long headline is cut.
- **The one-date dialog's images in a low window** may change by a pixel, because a day's cell now has its height from a length. The proposal shows it.
