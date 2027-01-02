# PR #1386, the focus ring of a dialog that fills the window: feature proof

**Files were read at:** `2ac29a436`, the head of `material-x/inside-focus-ring-1` and of PR #1386, against its merge base `6f0d77d17`. Each mutation was reverted.

**Contract:** #1195 r4. The [plan](../../inside-focus-ring-1/inside-focus-ring-plan.md) and the [report](../../inside-focus-ring-1/inside-focus-ring-report.md) were read as claims.

**Verdict: not accepted yet.** The ring works in the three engines, and properties 2, 3 and 4 hold. Two findings block until the architect repairs them or rules on them:

- **proof-1:** a slotted overlay no longer covers the header and the actions. The unit causes this, and no record names it.
- **proof-2:** in one case of property 1, the sheet's own divider covers a pixel of the ring in Firefox.

proof-3 needs a change of the contract's text and no code. proof-4 and proof-5 don't block. proof-6 is a fault of `main`, for a finding of its own.

## Findings

### A slotted overlay no longer covers the header and the actions

**proof-1, tier A. Blocks.**

- **Current behavior:** the content is now in a layer under the rest of the dialog, so nothing slotted in it can be drawn over the header or the actions, whatever its `z-index`. They are drawn over the overlay and take the presses.
- **Evidence:** the element under the pointer, the same in the three engines ([readings](checks/readings.txt), `OVERLAY`):

  | The overlay in the default slot | Place | `6f0d77d17` | `2ac29a436` |
  | --- | --- | --- | --- |
  | `position: absolute; inset: 0` | the side sheet's headline and action | the overlay | the headline, the action |
  | the same | the full-screen search view's header | the overlay | the view |
  | `position: fixed; z-index: 5` | the side sheet's headline and action | the overlay | the headline, the action |
  | the same | the full-screen dialog's headline | the overlay | the headline |
  | the same | the full-screen search view's header | the overlay | the view |

- **Why it is a problem:** a page that covers a side sheet while it saves, with a block in the default slot, now leaves the close button and the actions in view and active. The pages of the three elements say nothing of such an overlay. The plan and the report don't name the change.
- **Required property:** either such an overlay covers what it covered at `6f0d77d17`, or the architect accepts the change and the record names it. Property 1 asks only that no slotted element covers the ring.

### In Firefox, the divider of a standard side sheet covers a pixel of the ring

**proof-2, tier A. Blocks, as property 1 is written.**

- **Current behavior:** with `divider`, a docked standard sheet without a header shows 2 of the 3 pixels of its content's ring along the start edge. The other three edges have 3.
- **Evidence:** the pixels across that edge are `255,255,255 | 0,96,223 | 0,96,223` without the divider and `117,121,108 | 0,96,223 | 0,96,223` with it (`DIVIDER`). The divider has `z-index: 1`, and the `::after` with the ring has none (`src/side-sheet/styles/main.styles.css`, lines 237 and 256). Chromium and WebKit draw no color of the ring in that pixel, and neither does Firefox in forced colors.
- **Why it is a problem:** property 1 asks for the whole width along each edge, for "the scroller of a sheet without a header". No row has a divider. What a person loses is small: the blue line is whole, and its white outer line is gone on one side.
- **Required property:** property 1 holds with `divider`, or the contract leaves this pixel out.

### Property 1 asks more of the date picker than the unit does

**proof-3, tier C, on the contract. Doesn't block the code.**

- **Current behavior:** in a window of 320px by 180px, which the contract names, the dialog scrolls, and its buttons pass over its ring. At the top of the scroll the ring is whole.
- **Evidence:** of the 256 places read along an edge, at most 14 in Firefox and 30 in WebKit have less than 2 pixels of the ring. In forced colors the browser also draws a plate behind the text, and it is up to 127. The elements are the month's name, the previous and next buttons, the switch, _Cancel_ and _OK_ (`OWNER`, `SCROLLED`).
- **Why it is a problem:** the report names this under _Left as it is_, but property 1 has no such exception. An acceptance at r4 would state more than holds.
- **Required property:** the contract says what may stand over this ring while the dialog scrolls.

### Three rules have no row, and a fourth has one in Firefox only

**proof-4, tier C.** Each change below leaves every row green in the engines named. What it does was read in Chromium, and for the date picker in the three engines:

| The change | No row fails in | What it does |
| --- | --- | --- |
| The dialog's rule `:host(:not([layout='full-screen'])) .host::after { content: none }` is removed | the three engines | A basic dialog whose content has the focus gets a second ring, around the dialog. This is property 2's subject |
| `pointer-events: none` is removed from the two drawn rings | the three engines | While the ring shows, a press in the content goes to the dialog and not to the content |
| The full-screen content keeps its own outline | the three engines | Chromium draws a fourth pixel. The row's opaque block hides it |
| `.host:focus-visible .view` is removed from the date picker | Chromium and WebKit | The view covers the dialog's ring there too. In Chromium, 0 of 3 pixels are left at the middle of the lower edge, with the years scrolled by 105px to 133px, and with the months in forced colors at rest. The row opens a calendar without a date and reads only the middle |

**Required property:** each of these rules has a row that fails without it, and the date picker's row fails in each engine that shows the fault.

### Two comments of the new test file say more than is true

**proof-5, tier C.** Both are candidates of the `comments` pass, confirmed here. The file is `tests/dialog-focus-ring.browser.test.ts`.

- **Lines 2 and 3** say that the ring of each dialog "and of its scrollers" is drawn whole inside the window. The results of a full-screen `mx-search-view` are such a scroller. Their ring is cut at three edges, no row reads it, and the report leaves it as it is.
- **Lines 330 and 331** say that Chromium and WebKit "don't stop at a scroller with an element in it that takes the focus". The date picker's dialog is one, and both stop at it in the window of 320px by 180px: the file's own row needs that.

### On `main`, the date picker's actions lie over its days in a low, narrow window

**proof-6, tier A, not of this unit.** It needs a finding of its own.

- **Current behavior:** in a window of 320px by 400px, or 360px by 400px, _Cancel_ and _OK_ lie over the last week, and the dialog doesn't scroll. A press on the 29th or the 30th of August 2024 hits _Cancel_, and one on the 31st hits _OK_. In 320px by 180px they lie over the 1st, the 2nd and the 3rd.
- **Evidence:** the same in the three engines with the sheets of `6f0d77d17` (`ACTIONS`). The view's row is `minmax(0, 1fr)`, so it gets lower than the month in it. At 412px by 460px nothing overlaps.
- **Why it is a problem:** a person who picks one of these days cancels the dialog or confirms another date. `repo:RD-218` property 17 says that the dialog scrolls in a window lower than 452px.
- **Required property:** in such a window the dialog scrolls, and no action lies over a day.

## The properties

| Property | State | How |
| --- | --- | --- |
| 1: the whole ring inside the window | Holds for the 8 elements in the cases of the rows, but for proof-2 and proof-3 | The rows in the three engines, and a probe that reads the whole length of each edge and not only its middle |
| 2: the basic dialog, the docked search view and the bottom sheet | Holds | For the dialog and its scroller, with and without the focus, a hash of the window's pixels is the same as with the base's sheets, in the three engines, and in forced colors in Chromium and Firefox |
| 3: the basic dialog's edge after a press | Holds | The row passes, and fails with `:not(:focus)`, in Chromium and Firefox |
| 4: the row's name | Holds | Read: _should describe an alert dialog by its content_ |

**Real keys in Firefox:** the ring of the full-screen dialog's content, the side sheet's content, the months and the years comes with Tab, goes with the next Tab without a pixel left, and comes back with Shift+Tab as the same picture. With `:host` in front of the `:has()`, no ring is drawn, in the dialog and in the side sheet alike. The sheets follow [`repo:RD-298`](https://github.com/ausginer/material-x/blob/main/.plan/decisions/RD-298.md), which merged after this head.

**The date picker's layers take no press:** in Firefox with the ring on the months or on the dialog, and in WebKit with it on the dialog, a click on a day selects it.

**The detached side sheet** keeps its picture with plain text. With an opaque block as wide as the sheet, Chromium shows one more pixel of the dialog's ring, which the block covered before.

**The two looks that change on purpose** are as the plan says. In forced colors, the docked modal sheet's ring has no line at the window's edge beside it, as the plan says too.

## Runs

**The affected files, unmutated** ([list](checks/rows.txt)):

| Engine   | 34 files               | Failed |
| -------- | ---------------------- | -----: |
| Chromium | 2370 pass, 7 skipped   |      0 |
| Firefox  | 2118 pass, 259 skipped |      0 |
| WebKit   | 2066 pass, 311 skipped |      0 |

**The mutations repeated in the three engines** ([rows](checks/mutations.txt)). The counts are of failing rows.

| Change | Chromium | Firefox | WebKit |
| --- | --: | --: | --: |
| the sheets of `6f0d77d17` | 12 | 16 | 4 |
| no `z-index: -1` in the four sheets | 10 | 13 | 3 |
| no `.view:focus-visible .track` | 0 | 1 | 0 |
| no `.host:focus-visible .view` | 0 | 2 | 0 |
| no `Highlight` | 2 | 0 | 0 |
| the dialog's `:has()` after `:host()` | 0 | 2 | 0 |
| `:not(:focus)` on the basic edge | 1 | 1 | skipped |
| mine: the side sheet's `:has()` after `:host()` | 0 | 2 | 0 |
| mine: no `outline-offset` on the elements | 8 | 12 | 4 |
| mine: no drawn ring | 4 | 4 | 0 |
| mine: the content keeps its own outline | 2 | 0 | 0 |
| mine: no `isolation` in the side sheet | 2 | 1 | 3 |
| mine: no `content: none` for the basic dialog | 0 | 0 | 0 |
| mine: no `pointer-events: none` | 0 | 0 | 0 |

- **The report's counts are right.** 28 rows fail on the base's sheets in Chromium and Firefox, and 23 without the layers.
- **WebKit** stops at no scroller, and its rows in forced colors are skipped, so it can't show the drawn rings. Only Firefox stops at the months and the years. Only in Chromium does the ring of forced colors have another color than `-webkit-focus-ring-color`.
- **Read from the report's Chromium record alone:** the date picker's track in a layer at all times and its view in none, 43 rows.

**The `comments` pass** read the four style sheets, `tests/dialog-focus-ring.browser.test.ts`, `tests/scroller.fixtures.ts` and the four templates whole, and the diffs of the two dialog test files. The growth report says: _No JSDoc of an exported declaration or its member changed._ Its third candidate isn't reported as a finding: the side sheet's comment says that a docked sheet is at the window's edges, and a page can place a standard one elsewhere.

**Baselines:** the unit has no proposal and needs none. `verify` passed on `2ac29a436`, in Chromium, against unchanged images.

## Not read

- Safari itself, a Windows contrast theme, a phone, a dark scheme, and a device pixel ratio other than 1.
- WebKit in forced colors, which the test's command doesn't emulate there.
- The date picker's ring in WebKit with the years while the dialog scrolls: the probe ran out of time.
