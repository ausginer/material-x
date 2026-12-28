# Focus and state when a dialog opens, and an `<svg>` icon in forced colors — implementation report

By the implementer on 2026-12-28, on the coordinator's task for [#1167](https://github.com/ausginer/material-x/issues/1167) r1, [#1169](https://github.com/ausginer/material-x/issues/1169) r1, [#1170](https://github.com/ausginer/material-x/issues/1170) r6 and [#1171](https://github.com/ausginer/material-x/issues/1171) r0. The base is `main` at `58ebc6642`.

**Status: the four are implemented,** by #1189. #1170 property 1, `mx-menu`, is [`repo:RD-263`](../decisions/RD-263.md), which the architect decided on a question of this unit. Property 2, `mx-rich-tooltip`, is the twenty-first amendment of [`repo:RD-155`](../decisions/RD-155.md). A second implementer repaired two faults of this unit at `36f28d90d`: a canceled `mousedown` in the rich tooltip, and an `<svg>` in a button that becomes checked. A third made the menu leave focus in a field inside it, as `RD-263` was amended at `2d1516075`. A fourth answered the two findings of the [feature proof](../reviews/focus-and-state-1/feature-proof-claude.md) by the twenty-second amendment of `RD-155`: a repair for proof-1, and rows and documentation for proof-2. A fifth made the tooltip cancel no other key, by the twenty-third amendment. A sixth answered proof-3 to proof-5 of the [recheck](../reviews/focus-and-state-1/recheck-claude.md) by the [work list](lent-focus-work-list.md): no key acts at an element that has focus only for a `click`, in the tooltip and in the menu. That replaces the code of the fourth and the fifth for the key. It also merged `main` at `994d493ea`, with #1175.

## What there is

- **#1167:** the row waits for the view's `close` itself, then two frames, and expects one call. The finding recommends a poll. A poll ends after 1 s, and property 1 asks for as long as a test may wait. The cost is that a missing `close` fails the row by the test's own time limit of 15 s.
- **#1169:** `useUnreportedClose`, in `packages/material-x/src/core/utils/`, runs a callback when the browser has closed a popover without `beforetoggle`. The select and both tooltips connect it. `menu.mdx` and the JSDoc of `mx-menu` name the case.
- **#1170 property 1:** `useItemClickFocus`, in `packages/material-x/src/menu/hooks/`, with both changes that `RD-263` asks for. Of the page's element it calls `focus()` and reads `:focus-within`, and nothing else. It moves focus only when an item has it, so a field that a page puts beside the items keeps its focus at an item's `click`. `menu.mdx` and the JSDoc of `mx-menu` say it under _Activation_, and `menu.mdx` names the limit of a button in a page's own component.
- **#1170 property 2:** `useActionClickFocus`, in `packages/material-x/src/tooltip/hooks/`, which only `mx-rich-tooltip` connects. It has the form of the FAB menu's `useItemClickFocus`. It also keeps the `mousedown` event of a press on an action until the `click`, and reads there whether a listener canceled it, because the page's listeners run after the tooltip's. `rich-tooltip.mdx` and the JSDoc say what a page sees.
- **#1170 property 2, the keys:** while the anchor has focus only for the `click` of an action, the same hook cancels and stops each `keydown`, `keypress` and `keyup` that goes to the anchor, except those of `Escape`. One variable holds the anchor for that time. It ends with the two tasks after the `click`, or at a new press once the tooltip has closed. The hook looks at no key at the action, so it doesn't matter how a page's listener clicks the action or what it does with the event. The listeners are on the tooltip's host, in the capture phase.
- **#1170 property 1, the keys:** `useItemClickFocus` returns a function that clicks an item, and `useMenuKeyboard` calls it for `Enter` and `Space`. When the `click()` returns and a listener has canceled or stopped the `click`, the item gets focus back at once. The menu tells a stopped `click` by a listener on its own host that didn't run. It adds no listener outside its host. A focus that goes back at once is given back only once, so a listener's task that focuses the button afterwards keeps it there.
- **The merge with #1175:** `useActionClickFocus` now reads its anchor and its actions as `useTooltipBehavior` does, so it also works for those that a page's own element passes on through a slot. By `RD-155` property 1, they are the tooltip's.
- **#1169 property 4:** `tooltip.mdx`, `rich-tooltip.mdx` and the JSDoc of both elements name the third exception to `close`. The code doesn't change for it. A row for each tooltip is expected to fail in WebKit.
- **#1171:** `forced-color-adjust: auto` on an `<svg>` in the icon slot, under forced colors, in the four sheets that the finding names. In the buttons' sheet, a checked button is left out.

## What the findings didn't foresee

- **An animation can't report the close in the select.** #1169 names the FAB menu's form, an animation that starts on the closed popover. In WebKit, the select's menu has no box as soon as the dialog has closed it, so no animation starts there. A `ResizeObserver` reports the lost box. It observes only while the popover is open.
- **A popover can close before a frame has shown it open.** An observer that had been there from the connection then reported nothing, and the select stayed open. So each opening starts a new observation, whose first report comes in any case. The select's rows open the dialog at once and after a frame.
- **The tooltip can show again after the dialog.** When a key closes the dialog, the anchor gets a visible focus, which shows a transient tooltip, as `repo:RD-155` property 4 has it.
- **A press can leave an action without focus.** Safari gives a pressed button no focus. That is reasoned and not read: Playwright's WebKit on Linux does focus a pressed action. The hook moves focus for such a press too, if nobody canceled its `mousedown`, and gives it to the pressed action if the tooltip stays open. The row for it presses a `<span>`, which takes no focus in any engine. A `click()` from a script with focus elsewhere moves no focus.
- **A checked button needs an exception in #1171.** The forcing keeps a system color, but draws a color in transition as `CanvasText`. With `forced-color-adjust: auto`, the `<svg>` in a button that becomes checked was black on the highlight fill for the 0.3 s of the transition, where an `mx-icon` fades to `HighlightText`. Without this unit's rule, the `<svg>` isn't forced there and isn't black. A chip has no transition of its icon's color.
- **The failure of `verify` at `36f28d90d` had both causes.** The row for a checked `mx-switch-button` read the picture while the `<svg>`'s transition ran, because `force` doesn't finish the transitions of a slotted element, and the element had the wrong color during it. The sheet now leaves a checked button out, the row finishes the transition, and two new rows read the color in the middle of it.
- **A `keydown` can't be recognized at the action.** The fourth and the fifth implementer canceled the key that clicks the action. Each repair needed one more condition, and the recheck found three more ways for a key to reach the anchor. The rule at the anchor needs none of the conditions.
- **No row of #1170 r6 sees when that time ends.** With the hook changed so that it never ends, all of them passed, and the anchor then takes no key for as long as the tooltip is open. A row of its own presses `Enter` on the anchor after the action has its focus again.

## For the architect

- **Answered: two ways in which a key still reached the anchor,** read in the three engines with `Enter` and a submit button ([readings](checks/action-key.txt), [probe](probes/key-other-ways.browser.test.ts.txt)). The first is repaired by the rule at the anchor and has a row, so it is no longer a limit. The second is [#1203](https://github.com/ausginer/material-x/issues/1203), and not part of this unit.
  - A `keydown` listener on the action that is registered as `passive` and calls `click()`. The browser ignores a cancellation inside such a listener. `main` doesn't have the fault.
  - A `keydown` listener that calls the tooltip's `close()` itself, with no `click`. `main` has it too, and property 8 speaks only of a key that clicks an action.
- **A third text for `accessibility.md`,** from the twenty-second amendment, after the text for the tooltips below: _"A key that clicks an action does nothing at the anchor (`repo:RD-155` property 8)."_ It stays as written. It is a little too wide in one case: a key that is still held after its `click` has closed the tooltip acts at the anchor, which property 12 names as a limit.
- **Two texts for `.agents/docs/accessibility.md`,** from #1170. #1167 owes none.
  - For the tooltips, after _"Closing with focus on an action returns focus to the anchor."_: _"A modal dialog that an action's `click` opens returns focus to the anchor too, because the tooltip focuses the anchor before the page's listeners run."_
  - For `mx-menu`, after _"and focus returns to the element that had it."_: _"A modal dialog that an item's `click` opens returns focus there too (`repo:RD-263`)."_

## The changes that the rows catch

The [readings](checks/witnesses.txt) name each row, and those of the keys are in [a file of their own](checks/lent-focus-repair.txt). Two earlier files, for [the key that clicks](checks/action-key.txt) and for [the next one](checks/second-key-repair.txt), read code that the rule at the anchor has replaced.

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
| #1170: the hooks as at `c52e4d715` | Chromium, Firefox, WebKit | 6 of 26 in the rich tooltip: the listener that stops the event, the `passive` one, the repeat, the second `Enter`, the page's own anchor and `Escape` that clicks the action. 3 of 14 in the menu: the two repeats, and the button that a task focuses. 3 of 6 with a page's own element that passes the content on |
| #1170: no hook in the rich tooltip, as on `main` | Chromium, Firefox, WebKit | 10 of 26, four of them for the keys |
| #1170: the rich tooltip keeps no key from its anchor | Chromium, Firefox, WebKit | 9 of 26 |
| #1170: it cancels the key and doesn't stop it | Chromium, Firefox, WebKit | 1: the page's own anchor |
| #1170: it stops the key and doesn't cancel it | Chromium, Firefox, WebKit | 8 |
| #1170: it keeps `Escape` too | Chromium, Firefox, WebKit | 1: `Escape` right after the `Enter` |
| #1170: it keeps a new press from the anchor after a close too | Chromium, Firefox, WebKit | 1: the character for the `<input>` |
| #1170: it lets a new press through while the tooltip is open | Chromium, Firefox, WebKit | 3 |
| #1170: it keeps each key in the tooltip, and not only the anchor's | Chromium, Firefox, WebKit | 1: the character for the field that the `click` focuses |
| #1170: the time never ends | Chromium, Firefox, WebKit | 1: `Enter` on the anchor afterwards |
| #1170: it reads only the anchor, or only the actions, that are assigned to its own slot | Chromium, Firefox, WebKit | 3 of 6 for the anchor, 1 for the actions |
| #1170: the menu gives no focus back when a key's `click()` returns | Chromium, Firefox, WebKit | 3 of 14 |
| #1170: it doesn't see a stopped `click`, or a canceled one | Chromium, Firefox, WebKit | 1 for a stopped one, 2 for a canceled one |
| #1170: it gives focus back at once after each `click` of a key | Chromium, Firefox, WebKit | 1: the dialog that a task opens |
| #1170: its task gives focus back a second time | Chromium, Firefox, WebKit | 1: the button that a task focuses |
| #1171: the buttons' rule for a checked one too | Chromium | 2 of 11: `mx-switch-button` and `mx-switch-icon-button` that become checked |
| #1171: no rule in the four sheets | Chromium | 5 of the first 9: `mx-fab`, `mx-icon-button`, `mx-button`, `mx-assist-chip` and `mx-input-chip` |

The menu's rows were nine at first, 11 with those of a field inside the menu, and 14 with those of the keys.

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
- **After the rule at the anchor, with `main` at `994d493ea` merged, in Chromium, Firefox and WebKit,** the suites of the tooltips and the menu pass: 615, 560 and 558 rows, with 4, 59 and 61 skipped. So do those of the select and the dialog: 709, 677 and 668 rows, with 4, 36 and 45 skipped ([readings](checks/lent-focus-repair.txt)). In Chromium, the rows on content that a wrapper passes on, axe, the FABs, forced colors, the search, the chips, the split button and the toolbars pass: 2132 rows, 3 skipped.
- **In the architect's timed probe,** with an `Enter` that is held for a second or pressed once, the anchor gets no key event in 198 readings, with 11 kinds of anchor. The element that opened the menu gets no `click` in the 48 readings with a canceled `click`.
- **No case outside the list was found to fail.** What is left in the probe are the limits that `RD-155` property 12 and `RD-263` name, and #1203.
- **Format, lint and typecheck** pass on the changed files, and the scan for legacy patterns names two `click` listeners in the new rows of the menu, which open the dialog and are meant.
- **Not run:** Safari itself, a screen reader, a Windows contrast theme, the size rows, and #1167's row in Firefox, where it was unstable.
- **`verify`** failed at `36f28d90d` on the row above, and passed at `df9133d0c`, whose code the feature proof read, and at `221bfaef2`, which the recheck read. It is pending on the head with the rule at the anchor. A recheck of proof-3 to proof-5 follows.
