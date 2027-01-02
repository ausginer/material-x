# PR #1386, the focus ring of a dialog that fills the window: feature proof

**Verdict at `b698db05e`, after the [recheck](#recheck-at-b698db05e): accepted at #1195 r5. No finding blocks.** What follows, up to the recheck, is the review at `2ac29a436`.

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

## Recheck at `b698db05e`

**Accepted. No finding blocks.** The contract is #1195 r5. Properties 1 to 5 hold in the three engines. proof-1 to proof-5 are answered, and four new findings of tier C don't block. `verify` passes on this head, with its tests in Chromium. Firefox and WebKit are from my runs. The readings are in [`recheck-readings.txt`](checks/recheck-readings.txt) and the mutations in [`recheck-mutations.txt`](checks/recheck-mutations.txt).

### The earlier findings

| Finding | Result |
| --- | --- |
| proof-1 | Repaired. An overlay in the content covers the headline, the actions and the close button, and takes a real press there, with the ring on the dialog, with it on the content and without one. I read it in the full-screen dialog and search view and in the modal and the standard sheet, docked and detached. Each line is the same as with the sheets of `6f0d77d17`, in the three engines. An overlay with the ring's own `z-index` does the same. An `absolute` one without a `z-index` stays under the full-screen dialog's header, as it did before |
| proof-2 | Repaired. The two rows with `divider` pass in Firefox, and fail without the ring's `z-index` |
| proof-3 | Answered by r5: property 1 allows the picker's own texts and buttons there |
| proof-4 | Repaired. Each of the four rules has a row that fails without it, and the date picker's fails in the three engines |
| proof-5 | Repaired. Both comments are true |
| proof-6 | #1415 |

### The box that is always there

I compared this head with the sheets of `6f0d77d17`, in the full-screen dialog and search view and in the modal and the standard sheet, in the three engines. All 64 lines of each engine are the same:

- **Presses:** a press on the text, a button, a link, the headline and the action reaches it, with the ring and without it.
- **Selection of text:** a double click, a triple click, and a drag within the content, past its end and up to the headline select the same text, with the ring and without it.
- **Tab and Shift+Tab:** the same stops from the opening, from the dialog itself, and after a press on the text or the headline, with controls in the content and with text alone. In Firefox no button is skipped.
- **Without a ring,** the picture of the window is the same.

### What a person sees of the limit in property 5

The limit shows only when something in a standard sheet reaches out of it, which means a `position: fixed` element, because the sheet clips everything else. I read a half-transparent cover over the whole page, _Saving_, with `z-index: 5`, in the sheet's default slot:

- **While the ring shows, a button of the page comes out from under the cover:** it is drawn at full brightness, and a press reaches it. That holds for a positioned element after the sheet, and for one before it that has a `z-index` of 1. An element before the sheet without a `z-index` stays covered, and one with `z-index: 6` was above the cover already.
- **It goes back under the cover with the next Tab,** when the focus moves on to a control. Nothing stays changed.
- **When it happens:** while the keyboard's focus is on the sheet itself, where Tab stops in Firefox and WebKit. In Chromium Tab didn't stop there, so the sheet needs the focus another way, such as at its opening. By the same rule it also happens while the scrolling content has the focus, which I didn't read with this cover. A person who uses only the pointer doesn't see it.
- **The header and the actions of the sheet stay covered** in that state too.

### New findings

#### The row of the full-screen dialog doesn't read the action

**proof-7, tier C. Doesn't block.**

- **Current behavior:** the action in that row is an `mx-button`, whose host is `display: contents`, so its box is 0 by 0 at the window's corner. `topmostAt()` in `tests/dialog-focus-ring.browser.test.ts` reads the corner.
- **Evidence:** with `position: relative; z-index: 9` on the actions of the full-screen dialog, a press goes to _Save_ and not to the overlay, and every row passes in the three engines.
- **Why it is a problem:** property 5 asks for a row that reads a press on an action in each element. The behavior is right, as my probe reads it. The sheet's actions are native buttons, and its row reads them.
- **Required property:** the row fails when an action of the full-screen dialog is above the overlay.

#### Two rules have no row

**proof-8, tier C. Doesn't block.** Each change leaves every row green in the three engines:

| The change | What it does |
| --- | --- |
| The full-screen search view has the ring's box only while the ring shows | In Firefox, Tab from the dialog skips the _Back_ button. It is the fault that the plan names, and only the side sheet has rows for it |
| `isolation: isolate` only for the ring of the sheet itself, and not for its content's | The content's ring is drawn over an element of the page that covers the sheet: 3384 pixels in Chromium and 3392 in Firefox |

**Required property:** each has a row that fails without it. In the full-screen dialog, the box that comes with the ring changed no stop of Tab in Firefox in my probe, so the rule there is a precaution.

#### A JSDoc of the test file isn't true of two cases

**proof-9, tier C. Doesn't block.** `RingCase.focus` in `tests/dialog-focus-ring.browser.test.ts`, line 56, says _"Opens the element in a window that it fills"_. The two cases of the standard sheet open one that is 256px wide in a window of 1000px. The `comments` pass found it, and I confirmed it.

#### The report and the pull request give the limit too narrowly

**proof-10, tier C. Doesn't block.** Both say that an overlay in the sheet then doesn't cover a positioned element that comes _after_ the sheet. An element _before_ it with a `z-index` of 1, such as a sticky bar, comes out too. Property 5's own words, _"one place in the page's order"_, are right.

### Runs

**The affected files, unmutated, one engine after another:** 34 files. 2391 rows pass in Chromium, 2139 in Firefox and 2078 in WebKit, with 7, 259 and 320 skipped. None fails, and the row of `mx-bottom-sheet`'s drag that failed for the architect in WebKit passes.

**The mutations, each in the three engines.** The report's counts are right in every engine that it gives. The counts are of failing rows.

| Change | Chromium | Firefox | WebKit |
| --- | --: | --: | --: |
| The four sheets of `6f0d77d17` | 25 | 29 | 10 |
| The three sheets of `547affea6` | 8 | 12 | 7 |
| No `z-index` on the drawn rings | 15 | 17 | 5 |
| No `pointer-events: none` on them | 5 | 5 | 4 |
| The content keeps its own outline | 7 | 0 | 0 |
| The dialogs keep their own outline | 10 | 3 | 2 |
| The basic dialog has the box too | 1 | 1 | 0 |
| The side sheet has the box only with the ring | 0 | 2 | 0 |
| The side sheet has `isolation` at all times | 1 | 1 | 1 |
| The side sheet never has it | 1 | 1 | 1 |
| No `.host:focus-visible .view` | 2 | 4 | 1 |
| No `.view:focus-visible .track` | 0 | 1 | 0 |
| No `Highlight` | 7 | 0 | 0 |
| Each `:has()` after a `:host()` | 0 | 9 | 0 |
| mine: the full-screen dialog has the box only with its own ring | 3 | 3 | 0 |
| mine: the full-screen search view has the box only with the ring | 0 | 0 | 0 |
| mine: the content's ring is around the dialog | 4 | 4 | 0 |
| mine: `isolation` only for the sheet's own ring | 0 | 0 | 0 |
| mine: the full-screen dialog's actions are above an overlay | 0 | 0 | 0 |

- The rows that fail for _the full-screen dialog has the box only with its own ring_ are those of the content's ring, which the change also removes. None reads Tab.
- **Read from the report alone:** the date picker's track in a layer at all times, and `:not(:focus)` on the basic dialog's edge. Both are of `a5b3aaf4e`, and their rules haven't changed.

**The `comments` pass** read the three changed style sheets and `tests/dialog-focus-ring.browser.test.ts` whole, and parts of the two spec files, two fixtures and the date picker's sheet. Its growth report: _"No JSDoc of an exported declaration or its member changed."_ One of its two candidates is proof-9. The other isn't a finding: the dialog's sheet no longer says why its `:has()` has no `:host` in front of it, but `CONTRIBUTING.md` §CSS says so for every sheet, and 9 rows fail in Firefox without it.

**Baselines:** the unit has no proposal and needs none.

### Seen beside the unit

In Firefox, Shift+Tab in the full-screen search view goes from the page's start back to the view's field, and not to its last result, so the results and the trailing button aren't reached that way. The sheets of `6f0d77d17` give the same stops ([readings](checks/recheck-readings.txt), part 1). I didn't look for the cause, and the test page is in a frame, which can have a part in it.

### Not read

- Safari itself, a Windows contrast theme, a phone, a dark scheme and another device pixel ratio.
- A screen reader over the box that is always there.
