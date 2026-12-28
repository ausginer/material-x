# Focus and state when a dialog opens, and an `<svg>` icon in forced colors — implementation report

By the implementer on 2026-12-28, on the coordinator's task for [#1167](https://github.com/ausginer/material-x/issues/1167) r1, [#1169](https://github.com/ausginer/material-x/issues/1169) r1, [#1170](https://github.com/ausginer/material-x/issues/1170) r5 and [#1171](https://github.com/ausginer/material-x/issues/1171) r0. The base is `main` at `58ebc6642`.

**Status: the four are implemented,** by #1189. #1170 property 1, `mx-menu`, is [`repo:RD-263`](../decisions/RD-263.md), which the architect decided on a question of this unit. Property 2, `mx-rich-tooltip`, is the nineteenth amendment of [`repo:RD-155`](../decisions/RD-155.md). A second implementer repaired two faults of this unit at `36f28d90d`: a canceled `mousedown` in the rich tooltip, and an `<svg>` in a button that becomes checked. A third made the menu leave focus in a field inside it, as `RD-263` was amended at `2d1516075`. A fourth answered the two findings of the [feature proof](../reviews/focus-and-state-1/feature-proof-claude.md) by the twentieth amendment of `RD-155`: a repair for proof-1, and rows and documentation for proof-2. A fifth made the tooltip cancel no other key, by the twenty-first amendment.

## What there is

- **#1167:** the row waits for the view's `close` itself, then two frames, and expects one call. The finding recommends a poll. A poll ends after 1 s, and property 1 asks for as long as a test may wait. The cost is that a missing `close` fails the row by the test's own time limit of 15 s.
- **#1169:** `useUnreportedClose`, in `packages/material-x/src/core/utils/`, runs a callback when the browser has closed a popover without `beforetoggle`. The select and both tooltips connect it. `menu.mdx` and the JSDoc of `mx-menu` name the case.
- **#1170 property 1:** `useItemClickFocus`, in `packages/material-x/src/menu/hooks/`, with both changes that `RD-263` asks for. Of the page's element it calls `focus()` and reads `:focus-within`, and nothing else. It moves focus only when an item has it, so a field that a page puts beside the items keeps its focus at an item's `click`. `menu.mdx` and the JSDoc of `mx-menu` say it under _Activation_, and `menu.mdx` names the limit of a button in a page's own component.
- **#1170 property 2:** `useActionClickFocus`, in `packages/material-x/src/tooltip/hooks/`, which only `mx-rich-tooltip` connects. It has the form of the FAB menu's `useItemClickFocus`. It also keeps the `mousedown` event of a press on an action until the `click`, and reads there whether a listener canceled it, because the page's listeners run after the tooltip's. `rich-tooltip.mdx` and the JSDoc say what a page sees.
- **#1170 property 2, the key:** the same hook cancels the `keydown` in which the `click` of an action runs, so the anchor gets nothing of the key. It has two conditions, one for each order of the `click` and the tooltip's own `keydown` listener. The second one cancels only while no action has focus, so a key that a person presses right after the first one keeps its effect.
- **#1169 property 4:** `tooltip.mdx`, `rich-tooltip.mdx` and the JSDoc of both elements name the third exception to `close`. The code doesn't change for it. A row for each tooltip is expected to fail in WebKit.
- **#1171:** `forced-color-adjust: auto` on an `<svg>` in the icon slot, under forced colors, in the four sheets that the finding names. In the buttons' sheet, a checked button is left out.

## What the findings didn't foresee

- **An animation can't report the close in the select.** #1169 names the FAB menu's form, an animation that starts on the closed popover. In WebKit, the select's menu has no box as soon as the dialog has closed it, so no animation starts there. A `ResizeObserver` reports the lost box. It observes only while the popover is open.
- **A popover can close before a frame has shown it open.** An observer that had been there from the connection then reported nothing, and the select stayed open. So each opening starts a new observation, whose first report comes in any case. The select's rows open the dialog at once and after a frame.
- **The tooltip can show again after the dialog.** When a key closes the dialog, the anchor gets a visible focus, which shows a transient tooltip, as `repo:RD-155` property 4 has it.
- **A press can leave an action without focus.** Safari gives a pressed button no focus. That is reasoned and not read: Playwright's WebKit on Linux does focus a pressed action. The hook moves focus for such a press too, if nobody canceled its `mousedown`, and gives it to the pressed action if the tooltip stays open. The row for it presses a `<span>`, which takes no focus in any engine. A `click()` from a script with focus elsewhere moves no focus.
- **A checked button needs an exception in #1171.** The forcing keeps a system color, but draws a color in transition as `CanvasText`. With `forced-color-adjust: auto`, the `<svg>` in a button that becomes checked was black on the highlight fill for the 0.3 s of the transition, where an `mx-icon` fades to `HighlightText`. Without this unit's rule, the `<svg>` isn't forced there and isn't black. A chip has no transition of its icon's color.
- **The failure of `verify` at `36f28d90d` had both causes.** The row for a checked `mx-switch-button` read the picture while the `<svg>`'s transition ran, because `force` doesn't finish the transitions of a slotted element, and the element had the wrong color during it. The sheet now leaves a checked button out, the row finishes the transition, and two new rows read the color in the middle of it.
- **One condition on the key isn't enough.** The amendment expects one listener and one condition: at the `click`, cancel a `keydown` that is being dispatched. A capture listener on the document that clicks the action runs before the tooltip has seen the `keydown`, so the anchor was still clicked, in the three engines, and isn't on `main`. Property 8 covers the case as it is written. The `keydown` listener now also cancels a key that reaches an action after a `click` has moved focus and while no action has it. It costs one flag, and has a row of its own.
- **The flag alone canceled too much.** It stays on for two tasks after the `click`. At `c0cf9ff5e`, a field in the `action` slot that the `click` focused lost a character typed in that time, in the three engines. The listener now looks at where focus is. The row for it fakes the page's timers, so the character always comes before the two tasks.

## For the architect

- **Answered: two ways in which a key still reaches the anchor,** read in the three engines with `Enter` and a submit button ([readings](checks/action-key.txt), [probe](probes/key-other-ways.browser.test.ts.txt)). Neither is repaired: the first is a limit in property 12 of `RD-155`, by its twenty-first amendment, and the second is [#1203](https://github.com/ausginer/material-x/issues/1203).
  - A `keydown` listener on the action that is registered as `passive` and calls `click()`. The browser ignores a cancellation inside such a listener. The unit causes it: `main` doesn't have it.
  - A `keydown` listener that calls the tooltip's `close()` itself, with no `click`. `main` has it too, and property 8 speaks only of a key that clicks an action.
- **A third text for `accessibility.md`,** from the twentieth amendment, after the text for the tooltips below: _"A key that clicks an action does nothing at the anchor (`repo:RD-155` property 8)."_
- **Two texts for `.agents/docs/accessibility.md`,** from #1170. #1167 owes none.
  - For the tooltips, after _"Closing with focus on an action returns focus to the anchor."_: _"A modal dialog that an action's `click` opens returns focus to the anchor too, because the tooltip focuses the anchor before the page's listeners run."_
  - For `mx-menu`, after _"and focus returns to the element that had it."_: _"A modal dialog that an item's `click` opens returns focus there too (`repo:RD-263`)."_

## The changes that the rows catch

The [readings](checks/witnesses.txt) name each row, and those of the key are in two files of their own, for [the key that clicks](checks/action-key.txt) and for [the next one](checks/second-key-repair.txt).

| Change | Engine | Failing rows |
| --- | --- | --- |
| #1167: the view's `close` 100 ms late | Chromium | none of 5, as property 1 asks |
| #1167: no `close` | Chromium | 5 of 5 |
| #1167: two `close` events | Chromium | 5 of 5 |
| #1169: no hook in the select | WebKit | 4 of 4 |
| #1169: no hook in the tooltips | WebKit | 2 of 2 |
| #1170: no hook in the rich tooltip | Chromium | 4 of 6: the three with a dialog, and the return to the action |
| #1170: no hook in the menu | Chromium | 6 of 9: the four with a dialog that the button's focus returns from, and the canceled and the stopped `click` |
| #1170: the menu keeps the element of the last `focusin`, an item included | Chromium | 1: the page focuses an item right after `showPopover()` |
| #1170: the menu gives no focus back to the item | Chromium | 2: the canceled and the stopped `click` |
| #1170: it gives focus back without a look at where it is | Chromium | 1: the field that a listener focused |
| #1170: it acts whatever has focus | Chromium | 1: a script's `click()` |
| #1170: it keeps the element of an earlier opening | Chromium | 1: the opening with nothing focused |
| #1170: it acts when anything in the menu has focus, as at `16e9a14ae` | Chromium, Firefox, WebKit | 2 of 11: the field inside the menu, at a script's `click()` and at a press with a canceled `mousedown` |
| #1170: the rich tooltip acts at each press, a canceled one too | Chromium | 3 of 12: the field, the text field as the anchor, and the press with a canceled `pointerdown` |
| #1170: the rich tooltip has no rule for a press | Chromium | 1: the action that takes no focus |
| #1170: the rich tooltip doesn't read `event.detail` | Chromium | 1: a script's `click()` after a press that ended outside |
| #1170: the rich tooltip keeps an earlier `mousedown` | Chromium | 1: the press with a canceled `pointerdown` |
| #1170: the rich tooltip gives focus back to the slotted element alone | Chromium | 1: the button inside an element |
| #1170: the rich tooltip doesn't cancel a `keydown` that is being dispatched | Chromium, Firefox, WebKit | 3 of 4: the submit button, the `<input>` and the action that closes the tooltip |
| #1170: it doesn't cancel a `keydown` that arrives after the `click` | Chromium, Firefox, WebKit | 1 of 4: the capture listener on the document |
| #1170: it cancels a `keydown` that reaches a focused action too, as at `c0cf9ff5e` | Chromium, Firefox, WebKit | 1 of 5: the character typed into a field that the `click` focuses |
| #1170: no hook in the rich tooltip, as on `main`, for the key | Chromium, Firefox, WebKit | 1 of the first 3: the action that closes the tooltip |
| #1171: the buttons' rule for a checked one too | Chromium | 2 of 11: `mx-switch-button` and `mx-switch-icon-button` that become checked |
| #1171: no rule in the four sheets | Chromium | 5 of the first 9: `mx-fab`, `mx-icon-button`, `mx-button`, `mx-assist-chip` and `mx-input-chip` |

The menu's rows were nine until the last of its changes in the table, which has two rows of its own.

The four other rows of #1171's first nine are of disabled and checked elements, which the finding says were right before. They read the color painted at the center of the icon.

## Checks

- **In Chromium,** the suites of the select, the tooltips, the search, the menu, forced colors, the buttons, the button groups, the FABs, the chips, the snackbar and the toolbars, and the package-wide rows on parents and children, private and CSS properties, first paint, custom states, axe, traits and reduced motion pass: 4550 rows, 11 skipped.
- **After #1170 property 1, in Chromium,** the suites of the menu, the select, the tooltips, the chips and the split button, and the package-wide rows on axe, traits, parents and children, private properties, roving focus and first paint pass: 2124 rows, 7 skipped. The menu's rows ran in Firefox and WebKit after the amendment of `RD-263`, below.
- **Before it, in WebKit,** `select.browser.test.ts`, `tooltip.browser.test.ts` and `rich-tooltip.browser.test.ts` pass whole: 471 rows, 17 skipped.
- **After the two repairs, in Chromium, Firefox and WebKit,** `rich-tooltip.browser.test.ts` passes whole: 104, 96 and 96 rows, 8 skipped in the last two. Its 12 rows of #1170 passed three times in each. The architect's probe has the results of `main` in its cases 4 and 5 for a canceled `mousedown`, in the three engines ([readings](checks/canceled-mousedown.txt)).
- **After them, the rows of forced colors** pass in Chromium and Firefox, 226 rows each, and those of `tests/button` in the `spec` project in Chromium. The nine rows of the painted color passed 16 times in a row. WebKit has no emulation of forced colors.
- **After the amendment of `RD-263`, in Chromium, Firefox and WebKit,** the suites of the menu, the select, the tooltips, the chips and the split button pass: 1787, 1687 and 1676 rows, with 7, 96 and 118 skipped, and 11 expected failures in Firefox.
- **After the repair of proof-1, with `main` at `ae82d5ac2` merged, in Chromium, Firefox and WebKit,** the suites of the tooltips and the menu pass: 426, 382 and 380 rows, with 4, 48 and 48 skipped, and in WebKit 2 expected failures, the rows of proof-2 ([readings](checks/action-key.txt)). In the architect's probe, no key reaches the anchor in parts A and B.
- **After the repair for the next key, in Chromium, Firefox and WebKit,** `tests/tooltip` passes: 307, 267 and 265 rows, with 2, 42 and 42 skipped, and in WebKit the 2 expected failures of proof-2 ([readings](checks/second-key-repair.txt)). The row of the capture listener on the document still fails without its condition.
- **Format, lint and typecheck** pass on the changed files, and the scan for legacy patterns names two `click` listeners in the new rows of the menu, which open the dialog and are meant.
- **Not run:** Safari itself, a screen reader, a Windows contrast theme, the size rows, and #1167's row in Firefox, where it was unstable.
- **`verify`** failed at `36f28d90d` on the row above, and passed at `df9133d0c`, whose code the feature proof read. It is pending on the head with the repair for the next key. A recheck of that repair, of proof-1 and of proof-2 follows.
