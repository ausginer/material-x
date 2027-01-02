# The focus ring inside a dialog that fills the window: what was done

The report of [#1195](https://github.com/ausginer/material-x/issues/1195) at revision 5, by the architect that did the whole unit, 2027-01-01, and after the [feature proof](../reviews/inside-focus-ring-1/feature-proof-claude.md), 2027-01-02. The [plan](inside-focus-ring-plan.md) has the approach and its reasons, and this file has the witnesses.

## The answers to the feature proof

| Finding | The answer |
| --- | --- |
| proof-1 | Repaired. The old behavior stays: an overlay in the content covers what it covered at `6f0d77d17`, with and without the ring. The content has no layer now, and the dialog draws its own ring above everything in it. It is property 5 of the finding. The first form of the repair gave the dialog the ring's box only with the focus, and Tab then lost its place in Firefox. The box is always there now |
| proof-2 | Repaired by the same change: the ring is above the divider too. Two rows have a standard sheet with `divider` |
| proof-3 | The contract changes: property 1 says that the date picker's own texts and buttons can cover a part of its dialog's ring while the dialog scrolls |
| proof-4 | Each of the four rules has a row that fails without it, as the table below says |
| proof-5 | Repaired. The file's first comment names the lists of the cases in place of every scroller, and the second one names the months and the years alone |
| proof-6 | Not of this unit: [#1415](https://github.com/ausginer/material-x/issues/1415) has it |

**Two rows of the forced colors read another place.** The one of the full-screen dialog in `tests/dialog/dialog.spec.browser.test.ts` and the one of the keyboard's focus in `tests/side-sheet/side-sheet.spec.browser.test.ts` read the computed outline of the dialog, which has none now. They read its `::after`.

**One more edge has the ring.** The header of the full-screen `mx-dialog` covered the ring along the top edge, and property 1 allowed it. The ring is above the header now, so property 1 has no exception for a header.

## The properties

| Property | Where it is done | Its witness |
| --- | --- | --- |
| 1 | The style sheets of `mx-dialog`, `mx-search-view`, `mx-side-sheet` and `mx-modal-date-picker` | `tests/dialog-focus-ring.browser.test.ts`, _should be whole inside the window_: a row for each element, and the same rows in forced colors. Each compares the colors of the ring's pixels with those of a ring that has room around it. _should be the only ring_ reads the same without an opaque block |
| 2 | The box of the drawn ring is in the rule of the full-screen layout alone | Their own rows, unchanged, and _should not be around a basic mx-dialog whose content has the focus_ |
| 3 | Nothing to repair | `tests/dialog/dialog.spec.browser.test.ts`, _should keep the edge of the basic dialog that a press focused, which has no ring_ |
| 4 | The row's name in `tests/dialog/dialog.browser.test.ts` | The review reads it |
| 5 | The same three style sheets, without the date picker's | In the same file: _should not keep an overlay in the content from covering the header and the actions_, for each element, _should let a press through to the content_, _should not change the order of a standard mx-side-sheet and the page without it_, and _should be under an element of the page that covers a standard mx-side-sheet_ |

## What was run

- **The rows of `tests/dialog-focus-ring.browser.test.ts`:** 33 pass in Chromium, 37 in Firefox and 16 in WebKit. The others are skipped: the forced colors in WebKit, the scrollers in WebKit, and the months and the years of the date picker outside Firefox, which alone stops at them.
- **The affected files in the three engines:** [the output](checks/affected.txt), on `fa3d43701`, one engine after another. 2386 rows pass in Chromium, 2134 in Firefox and 2072 in WebKit. One row of `mx-bottom-sheet`'s drag failed in WebKit in the whole run and passes alone. This unit changes nothing of that element, and the row passed in the whole run before it.
- **The images,** which only CI compares: with the date picker's layers at all times, three of its images differed in run 53197407031. The layers are there only while a ring shows, and the pictures of all 22 rows are then the same as with the style sheet of `6f0d77d17`, byte for byte, in four rounds on this machine ([readings](checks/readings.txt), part 7). The repair of proof-1 leaves the date picker as it was. In the other three elements, the box of the ring draws nothing without one, and each other new rule applies only while a ring shows.

## Which rows fail without each part

The counts are of failing rows, and [the output](checks/mutations.txt) names each one. The [probe](probes/mutations.mjs.txt) makes the changes. A dash is an engine in which the change wasn't run.

| The change | Chromium | Firefox | WebKit |
| --- | --: | --: | --: |
| The four style sheets of `6f0d77d17`. The rows of the overlay pass, and all rows of property 1 fail | 25 | 29 | 10 |
| The three style sheets of `547affea6`, with the content in a layer. All rows of the overlay fail | 8 | 12 | 7 |
| No `z-index` on the drawn rings | 15 | 17 | 5 |
| No `pointer-events: none` on them | 5 | 5 | 4 |
| The content keeps its own outline | 7 | 0 | — |
| The dialogs keep their own outline | 10 | 3 | 2 |
| The basic dialog has the box of the ring too | 1 | 1 | — |
| The side sheet has that box only while the ring shows. The rows are those of `tests/side-sheet/side-sheet-change.browser.test.ts` | 0 | 2 | 0 |
| The side sheet has `isolation` at all times | 1 | 1 | 1 |
| The side sheet never has it | 1 | 1 | 1 |
| No `.host:focus-visible .view` in the date picker | 2 | 4 | 1 |
| No `.view:focus-visible .track` in it | — | 1 | — |
| No `Highlight` in forced colors | 7 | — | — |
| Each `:has()` of the dialog and the side sheet after a `:host()` | — | 9 | — |

- **Only Firefox loses the place of Tab** when the box comes with the focus.
- **Firefox draws the content's own outline outside its box,** where the dialog clips it, so no row can fail there without the rule.
- **The date picker's track in a layer at all times, and its view in none,** fails 43 rows of the date picker in Chromium, because the view gets the presses in place of the days. This was read at `a5b3aaf4e`, and its style sheet hasn't changed since.
- **`:not(:focus)` in place of `:not(:focus-visible)` on the basic dialog's edge** fails the row of property 3. This was read at `a5b3aaf4e` too, and the rule is the same.

## Left as it is

- **The results of a full-screen `mx-search-view`** keep their ring around the box. The finding says that it isn't at fault, because its whole width shows along the results' top edge.
- **The texts and the buttons of the date picker** can stand over a part of the dialog's ring in a window so low that the dialog scrolls, as property 1 says.
- **A standard side sheet while a ring shows** has one place in the page's order, as property 5 says. An overlay in it with a `z-index` then covers the sheet, but not a positioned element that comes after the sheet in the page.
