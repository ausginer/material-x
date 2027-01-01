# The focus ring inside a dialog that fills the window: what was done

The report of [#1195](https://github.com/ausginer/material-x/issues/1195) at revision 4, by the architect that did the whole unit, 2027-01-01. The [plan](inside-focus-ring-plan.md) has the approach and its reasons, and this file has the witnesses.

## The properties

| Property | Where it is done | Its witness |
| --- | --- | --- |
| 1 | The style sheets of `mx-dialog`, `mx-search-view`, `mx-side-sheet` and `mx-modal-date-picker` | `tests/dialog-focus-ring.browser.test.ts`: a row for each element, and the same rows in forced colors. Each compares the colors of the ring's pixels with those of a ring that has room around it |
| 2 | No rule of these elements changes | Their own rows, unchanged |
| 3 | Nothing to repair | `tests/dialog/dialog.spec.browser.test.ts`, _should keep the edge of the basic dialog that a press focused, which has no ring_ |
| 4 | The row's name in `tests/dialog/dialog.browser.test.ts` | The review reads it |

## What was run

- **The rows of property 1** in Chromium, Firefox and WebKit: 32 pass. 16 are skipped: the forced colors in WebKit, the scrollers in WebKit, and the months and the years of the date picker outside Firefox, which alone stops at them.
- **In Chromium:** the rows of the dialog, the search view, the side sheet, the date picker and the bottom sheet, those of the forced colors, the zoom, the private properties, the first paint and the closing place, and the axe checks. All pass. `tests/axe.browser.test.ts` ran with a hook timeout of 180 s, because its start took more than 30 s on a machine with a load of 67.
- **The images,** which only CI compares: with the date picker's layers at all times, three of its images differed in run 53197407031. The layers are there only while a ring shows, and the pictures of all 22 rows are then the same as with the style sheet of `6f0d77d17`, byte for byte, in four rounds on this machine ([readings](checks/readings.txt), part 7).

## Which rows fail without each part

| The change | The rows that fail |
| --- | --- |
| The style sheets of `6f0d77d17` | All 28 that run in Chromium and Firefox |
| No `z-index: -1` in the four sheets | 23 of the 28: each one of the dialog, the search view and the side sheet, and in Firefox the date picker's dialog and, outside forced colors, its years |
| No `.view:focus-visible .track` in the date picker's layers | The years, in Firefox outside forced colors |
| No `.host:focus-visible .view` in them | The date picker's dialog, in Firefox |
| The date picker's track in a layer at all times, and its view in none | 43 rows of the date picker in Chromium: the view gets the presses in place of the days |
| No `Highlight` in forced colors | The content of the dialog and of the side sheet, in Chromium |
| The dialog's `:has()` rule after `:host([layout='full-screen'])` | The content of the dialog, in Firefox |
| `:not(:focus)` in place of `:not(:focus-visible)` on the basic dialog's edge | The row of property 3 |

## Left as it is

- **The results of a full-screen `mx-search-view`** keep their ring around the box. The finding says that it isn't at fault, because its whole width shows along the results' top edge.
- **A button of the date picker** can stand over a part of the dialog's ring in a window so low that the dialog scrolls.
