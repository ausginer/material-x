# PR #1393, `mx-modal-date-range-picker`: recheck of the feature proof

**Files were read at:** `9b96e26a1`, the head of `material-x/date-pickers-2` and of PR #1393, on 2027-01-02. The repair is `820e8c8f4`, over the merge of `main` at `08576d11b`. The images were read at `eb064ff83` (#1394), which is recorded from this head.

**Subject:** the findings of the [feature proof](feature-proof-claude.md) against the [repair](../../date-pickers-2/range-dialog-report.md#the-repair-after-the-feature-proof), [`repo:RD-218`](../../decisions/RD-218.md) with its twenty-first amendment, and #1415 r0.

**Verdict:**

- **The unit is accepted at `9b96e26a1`. No finding blocks.** Each finding of the proof is repaired or ruled on. `verify` still has to pass once the images are merged.
- **The images of #1394 are accepted,** all twelve.
- **Two new findings, and neither blocks.** recheck-1 is a fault that a user can see, and it is for the architect. The repair didn't cause it, and the first proof missed it.

## Findings

### Two quick opposite keys leave the focused day out of view

**recheck-1, tier A. It doesn't block. For the architect.**

- **Current behavior:** in the range dialog, the user presses PageDown and quickly PageUp. The focus is back on August 17, and the months go on to September and stop there. The focused day isn't in view. It is the same with PageUp and PageDown, and with ArrowDown and ArrowUp over the end of a month.
- **How quick,** from one key to the next, in the presses that I tried ([readings](checks/recheck-quick-keys.txt)):

  | Window | Chromium | Firefox | WebKit |
  | --- | --- | --- | --- |
  | 412 by 780, both layouts | 29 to 42ms | 40ms, in `full-screen` alone | Not seen, from 53ms |
  | 412 by 400, `full-screen` | 34 to 122ms | 58 to 225ms | 57ms, once |

- **The cause:** `show()` of `useDateRangeDialog` asks whether the day is in view at the present scroll position. The smooth scroll of the first key has hardly begun then, so the day counts as in view, and nothing stops that scroll.
- **Why it is a problem:** a keyboard user doesn't see where the focus is. The next key brings the months back. Without one, Enter selects a day that isn't in view.
- **What it contradicts:** the rows of DP-16 say that a key moves the focus _"into view"_. No property of `RD-218` says it in words.
- **Why it doesn't block:** it needs two opposite keys within a short time, and the next key repairs it. Nine quick presses of one key end in view in the three engines. `mx-modal-date-picker` ends at the right month in each case.
- **It isn't the repair's:** `show()` is the same at `514b9ad00`.
- **Required property:** after any keys, once the months stand still, the focused day is in view.

### A comment of the shared sheet isn't true of the header beside the calendar

**recheck-2, tier C. It doesn't block.** The `comments` pass found it, and I confirmed it in the sheets.

- **The comment,** in `dialog.styles.css`: in a low window _"no part lies over another. So the rows of the header are as high as their texts at least"_.
- **The code:** in `.low` of `main.styles.css`, the headline's row is `minmax(0, auto)`, and the headline has `min-block-size: 0`. The headline then runs under the switch, which is #1428.
- **Required property:** the comment is true of each layout that the sheet serves. The repair of #1428 can make it so.

## The findings of the proof

| Finding | Now |
| --- | --- |
| proof-1, the row of DP-79 | **Repaired.** The rows read each `scroll` event, and pass in the three engines |
| proof-2, a held Enter | **Repaired in both dialogs,** in the three engines. See below |
| proof-3, two faults that failed no row | **Repaired.** DP-96 fails in the three engines when a title is drawn once. DP-97 fails in WebKit without `scrollbar-width: none`. It passes in the other two, as its comment says |
| proof-4, the source of the bar's height | **Repaired** in the row and the report. The figure's bar is 60px, a space of 12 over the button's 48 |
| proof-5, three comments | **Repaired,** in the JSDoc, the sheet, the page and the pull request's description |
| proof-6, property 9 | **Ruled on.** The property names the switch for the range dialog |
| The owner's four answers | **Done.** The header's texts start at 64px and the months' titles at 36px. The full-screen years go down to the window's end, and `basic` has the line over its actions |
| #1415 | **Repaired.** Its rows pass in the three engines, and the two dialogs' rows with enlarged text in Chromium, the only engine that enlarges it |

**The held key,** in both dialogs and the three engines ([readings](checks/recheck-keys.txt)):

- Enter that is held on the switch changes the view once, from the calendar and from the text fields. The next press changes it back. No event fires, also where the focus has moved to a text field and gets the repeats there.
- Space that is held changes it once, at its release.
- Enter that is held on a year shows the calendar, with the focus on a day, and selects nothing.
- A held Tab passes the switch.

## The tab stop after a long scroll

**The new rule is right by the keyboard.** I tried 54 combinations: three windows, `full-screen` from left to right and `basic` from right to left, three languages, one of them with the Persian calendar, and the three engines. Each had five long scrolls, to the top of a month, to its middle and to its last rows.

- The focused day was in view whenever a whole day was, and it had the one tab stop.
- Shift+Tab and Tab came back to it. The arrow keys went on from it and brought the next day into view. There are three exceptions, one in each engine: ArrowLeft and then ArrowDown without a pause, which is recheck-1.
- With the focus on the switch, a long scroll left the focus there. Tab then reached a day in view, and Enter selected it.

**The one-date dialog** has a rule of its own, which the repair doesn't change. In three windows and both directions, after 1, 3, 14 and 20 months by the buttons and after a wheel, the tab stop was in the shown month, and the arrow keys went on from it.

**One case that the words of property 10 leave out,** and no finding: in a low window, a list that ends at `max` or starts at `min` can show disabled days alone. The focus is then on the last or the first date that can be chosen, out of view. The next arrow key shows it.

## The images of #1394

- **The `baselines` pass approved all twelve,** against the date pickers' page and its figures. It found no Material figure for the two low images of `mx-modal-date-picker`. It read those against property 17 and the old images, and the years of the range dialog against the page without a figure of them.
- **I viewed the twelve and the two old ones,** and the figures specs-13, 16, 17, 20 and 21. I hold none. The three reasons for which the first proof held images are gone. The fourth, the close button's place, is proof-4.
- **The two low images** differ from the old ones by 1px in the numbers of two weeks, as the report says, because a day's cell has its height from a length now.
- **For the owner, not a defect:** the modal input has no line over its actions. Material's specs-20 draws a faint one and specs-21 none, and property 13 says none.

## What ran

- **The 21 affected files,** unchanged, one engine at a time: Chromium 1540 passed. Firefox 1281 passed, 259 skipped. WebKit 1274 passed, 266 skipped. Nothing failed ([runs](checks/recheck-runs.txt)).
- **`verify` on this head** ([run 53247371234](https://github.com/ausginer/material-x/actions/runs/53247371234)) fails on the 12 rows of the images that #1394 records, and on nothing else. It runs in Chromium alone.
- **Mutations repeated in the three engines:** the two of DP-92, four of DP-79, DP-93 to DP-97, and #1415's minimum. Each fails its rows, DP-97 in WebKit alone.
- **Read from the implementer's record:** the others of [`repair-witnesses.txt`](../../date-pickers-2/checks/repair-witnesses.txt), such as the months that snap, the 24 options, the line's thickness in the dialog's height, and the old header with enlarged text. So are the 20 runs of DP-79 in WebKit.

## The comments

**The `comments` agent read** `08576d11b`...`9b96e26a1`. Whole or nearly so: `addViewButtonListeners.ts`; the hooks `useDateDialog`, `useDateInput`, `useDateRangeInput`, `useMonthGrid`, `useLowLayout` and `usePickerDialog`; the styles `dialog`, `main`, `range` and `tokens.ts`. In part: `useDateRangeDialog.ts`, `useYearList.ts`, `useDateField.ts`, `useScrollPool.ts`, `modal-date-range-picker.ts`, the templates and the changed tests.

**Its growth report,** in lines. None had grown on `main` before.

| JSDoc                           | Before | After |
| ------------------------------- | -----: | ----: |
| `DateInputOptions.select`       |     14 |    46 |
| `PickerDialogElements.calendar` |      5 |    26 |
| `ModalDateRangePicker`          |   1113 |  1113 |

**Conditions for the caller:** none is lost. The one that the first proof missed in `PickerDialogElements.calendar` is back.

I don't adopt its other finding, on the last clause of `DateInputOptions.select`. The clause says what a `null` end means. Without it, a reader would take every `null` for a text that gives no date.

## Scope

- **Not this unit's, by the task:** #1428 and #1399.
- **Not covered:** the site's tests in Firefox and WebKit, a screen reader, a page in React, a phone and Safari.
