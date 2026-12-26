# Interrupted feature proof: `mx-fab-menu` (#883, #1157)

By the reviewer, on the coordinator's task, 2026-12-26.

**Interrupted, with no verdict.** The owner tried the closing and doesn't accept it, and the FAB menu gets one button in place of two. This file keeps the readings that would still apply then. Those on the second button, the motion between the two buttons and their images are left out. The new design needs a proof of its own.

- **Read at** `0c53fe688`. The branch's next commit, `7b0e5277a`, changes only the implementer's report.
- **Contract:** `repo:RD-196` and the [plan](../../fab-menu-1/fab-menu-plan.md), as they were before that change.

## Scope

**The affected files, unmutated,** run locally, pass in each engine. They are the FAB menu's own files, the sweeps that list it, and the menu's, the select's, the search view's and the tooltips' files.

| Engine and Node | Pass | Skipped | Expected to fail |
| --------------- | ---: | ------: | ---------------: |
| Chromium        | 3387 |      10 |                0 |
| Firefox         | 3099 |     287 |               11 |
| WebKit          | 2886 |     511 |                0 |

**`verify`** [51983088127](https://github.com/ausginer/material-x/actions/runs/51983088127), in Chromium on `7b0e5277a`, fails on the nine visual rows alone, which have no baselines.

**Mutations:** 40 ran, in Chromium alone ([output](checks/mutations.txt)). None was repeated in Firefox or WebKit, so that part of the proof is missing. An earlier batch isn't recorded, because two scripts changed the same files at once. Those mutations were run again alone.

**Not covered:** Safari itself, a screen reader, a touch screen, the site's rows, the documentation in a browser, and the size.

## Findings

### reviewer-1: in WebKit, a dialog that opens over the open FAB menu leaves it stuck open

**Tier A,** and the most serious one.

- **Observed:** an item's `click` opens a dialog in its listener, with `showModal()` on an `mx-dialog` or a `<dialog>`, or with `show()`. The items and the close button stay drawn, under a modal dialog and after it closes ([picture](checks/webkit-after-dialog.png)). The host keeps the state `open`, and the FAB stays hidden and `aria-expanded="true"`. After that, neither a press on the close button nor `Escape` closes the FAB menu, and focus goes to an item when the modal dialog closes.
- **Cause:** WebKit closes the popover and fires neither `beforetoggle` nor `toggle` for it. A native popover without the component does the same (case T). `useOpenPart` learns of a close from `beforetoggle` alone.
- **Contract:** `RD-196` property 7, that an item's activation closes the FAB menu, and property 12, that the state `open` is there only while it is open.
- **Why it matters:** an action that opens a dialog is an ordinary use of a FAB menu. The one item press leaves the page with a FAB menu that can't be closed or opened.
- **Evidence:** [`ways-of-closing`](probes/ways-of-closing.browser.test.ts.txt), cases S and T, and [`webkit-layer`](probes/webkit-layer.browser.test.ts.txt) ([output](checks/probes.txt)). Chromium and Firefox fire the events and close it. In WebKit, a dialog that opens 20 ms after the `click` finds the FAB menu closed. The engine is Playwright's WebKit.
- **It applies to one button too,** while the open state follows the popover's `beforetoggle`.
- **Required property:** however the browser closes the open part, the FAB menu is closed, with its FAB drawn and pressable. A row opens a dialog from an item.

### reviewer-2: focus is lost after a modal dialog that an item opened

**Tier A,** for the architect.

- **Observed:** in Chromium and Firefox, a modal dialog that opens in an item's `click` listener leaves focus on `<body>` when it closes, and not on the FAB. It does so after a press and after `Enter`.
- **Contract:** `RD-196` property 7: when the FAB menu closes with focus in it, focus returns to the FAB.
- **It isn't the FAB menu's alone:** an `mx-menu` and a native popover do the same in the three engines (cases Q2 and Q3). A dialog that opens 20 ms later returns focus to the FAB.
- **Evidence:** [`dialog-and-label`](probes/dialog-and-label.browser.test.ts.txt), cases Q1 to Q3 ([output](checks/probes.txt)).
- **Required property:** either focus returns to the FAB here, or the decision and the documentation name the limit. Whether that covers `mx-menu` is the architect's.

### reviewer-3: a long label starts outside the window

**Tier A,** for the architect.

- **Observed:** in a window 320 wide, the item _"Share with everyone in the organization"_ starts 31px outside the window, with its first letters cut. The items don't scroll sideways. An `mx-menu` with a longer label stays in the window. The three engines agree.
- **The source expects something else:** the item's sheet has `max-inline-size: 100%` and an ellipsis on the label. Neither took effect in the cases read.
- **Contract:** `RD-196` property 5 has each item as wide as its content, and Material's page says _"Avoid truncating text or setting fixed widths"_. Neither says what a label wider than the window does.
- **Evidence:** cases P2 and Q4 ([output](checks/probes.txt)).
- **Required property:** the whole label can be read in a narrow window, by a rule that the decision states.

### reviewer-4: with CSS `zoom`, `Tab` leaves an item under the button in Firefox

**Tier A,** and rare.

- **Observed:** with `zoom: 1.5` on an ancestor and six items in a short window, the third item that `Tab` focuses ends 16px under the close button's top edge, and the fifth 2px under it. In Chromium and WebKit both are 12px above it.
- **Contract:** `RD-196` property 6: an item that takes focus from the keyboard is scrolled clear of the button.
- **Likely cause, not tested by a change:** `useRevealedFocus` gives `revealBox` an offset in the element's own pixels, and `revealBox` compares it with a box in the window's pixels.
- **Evidence:** [`edges`](probes/edges.browser.test.ts.txt), case P14 ([output](checks/probes.txt)).
- **Required property:** the focused item is clear of the button at any `zoom`.

### reviewer-5: the documentation doesn't say that the items need room beside the FAB

**Tier B.**

- **Observed:** with the FAB 16px from the window's leading edge, an item wider than the FAB runs out of the window, by 71px for _"Edit the page"_, in the three engines.
- **Contract:** `RD-196` property 5 aligns the items on the trailing edge, so the element does what it says. `fab-menu.mdx` tells the page to leave room above the FAB, and says that the FAB is _usually_ at the trailing corner, without what happens elsewhere.
- **Evidence:** case P3 ([output](checks/probes.txt)).
- **Required property:** the documentation says on which side the items need room.

### reviewer-6: no row holds the order in which the items move

**Tier C.**

- **Observed:** with every item's delay at 0, the rows named for the order pass, on opening and on closing. They accept items with the same opacity. One other row fails, on what is painted during closing.
- **Contract:** `RD-196` property 11: an item starts 30ms after the one before it, and none later than 150ms. The computed delays are right in the three engines (case P6).
- **Evidence:** the mutation `itemsTogether` ([output](checks/mutations.txt)), in Chromium.
- **Required property:** if the new motion keeps an order, a row fails without it.

### reviewer-7: the witnesses of steps 1 and 2 aren't recorded

**Tier C.**

- **Observed:** the implementation report says that the commits of steps 1 and 2 say what they did. `e9541bbb4` and `74f0d9452` have a subject and no body, and `checks/` has the witnesses of step 3 alone.
- **Contract:** the plan gives a witness to each of the rows FM-T1 to FM-T5, FM-T7 and FM-T10 to FM-T15, and to the shared hooks.
- **Required property:** the record has the witness of each row that the new design keeps.

### reviewer-8: a visual row's title claims more than its frame draws

**Tier C.** From the `baselines` pass, and confirmed in the test file.

- **Observed:** _"should match the closed FAB menu in each color, size and tonal style"_ draws `regular` solid and `medium` tonal, in each color. It has no `large`.
- **Required property:** the title says what the frame draws.

## What the implementer reported outside the plan

- **The hover layer** (`0f5b75551`): the reason holds. With the pointer on an item, the host matches `:hover` in Firefox and doesn't in Chromium (case P12). Without the repair, the three hover rows of the close button fail in Chromium. A single button in the top layer would meet the same.
- **The reader of the site's tiles** (`tiles.ts`): sound by reading. It takes the status glyph from the tile's name, where it is, and no longer the first `.glyph` of the tile. I didn't run the site's rows.
- **`first-paint` and FM-D3's rule on `anchor()`:** not repeated, because the proof stopped first. The implementer's reading stands alone: the row passes in WebKit with `anchor()` on the closed popover, because the closed layer around it isn't displayed. If the new design has no such layer, the rule matters again. Whether to keep it is the architect's.

## `mx-menu` through the shared hooks

**No change of behavior was found.** The hooks' conditions are those that `mx-menu` had. The menu's and the select's files pass in the three engines. In Chromium, the menu's rows fail without either hook.

## The baselines proposal #1158

The `baselines` pass read all nine images, recorded at `f1a6a4bae`, and approves them. It read the forced-colors image against no Material 3 page for the colors. The approval is the pass's, and the new design replaces the images. I didn't inspect them myself.
