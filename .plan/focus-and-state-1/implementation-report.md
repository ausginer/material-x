# Focus and state when a dialog opens, and an `<svg>` icon in forced colors — implementation report

By the implementer on 2026-12-28, on the coordinator's task for [#1167](https://github.com/ausginer/material-x/issues/1167) r1, [#1169](https://github.com/ausginer/material-x/issues/1169) r1, [#1170](https://github.com/ausginer/material-x/issues/1170) r7 and [#1171](https://github.com/ausginer/material-x/issues/1171) r0. The base is `main` at `58ebc6642`.

**#1170 left the unit on 2026-12-28,** on the owner's decision, by the [split](split-work-list.md). What this report says of #1170, of the hooks `useFocusAfterDialog`, of the state `returns-focus` and of a new observation at a loss of focus is history: it describes the code at `1dc6813c6`, which the branch `material-x/kept-focus-1` keeps and #1189 doesn't have.

**Status: #1167, #1169 and #1171 are implemented,** by #1189. At `1dc6813c6` the four were. #1170 property 1, `mx-menu`, is [`repo:RD-263`](../decisions/RD-263.md), which the architect decided on a question of this unit. Property 2, `mx-rich-tooltip`, is property 8 of [`repo:RD-155`](../decisions/RD-155.md) as its twenty-fifth amendment has it. A second implementer repaired two faults of this unit at `36f28d90d`: a canceled `mousedown` in the rich tooltip, and an `<svg>` in a button that becomes checked. A third made the menu leave focus in a field inside it, as `RD-263` was amended at `2d1516075`. A fourth answered the two findings of the [feature proof](../reviews/focus-and-state-1/feature-proof-claude.md) by the twenty-second amendment of `RD-155`: a repair for proof-1, and rows and documentation for proof-2. A fifth made the tooltip cancel no other key, by the twenty-third amendment. A sixth answered proof-3 to proof-5 of the [recheck](../reviews/focus-and-state-1/recheck-claude.md) by the [work list](lent-focus-work-list.md): no key acts at an element that has focus only for a `click`, in the tooltip and in the menu. That replaced the code of the fourth and the fifth for the key. It also merged `main` at `994d493ea`, with #1175. A seventh answered proof-6 to proof-9 of the [second recheck](../reviews/focus-and-state-1/recheck-2-claude.md) by the [second work list](kept-focus-work-list.md): it wrote the focus code of the menu and the tooltip anew, and no focus moves at a `click` any more. It merged `main` at `47bb695bf`.

## The split

The [work list](split-work-list.md) says what leaves and what stays. This section describes the code that #1189 has now, and it comes before the rest of the report where the two differ.

- **The removal** is `0b3fcf6a5`. Nothing in `packages/` names #1170, `RD-263`, `returns-focus` or either hook. The files that the work list has as at the base are as at `47bb695bf`, and `useUnreportedClose.ts` is as at `858d49b90`.
- **The merge** is `cdcad3955`, of `main` at `f22b69630`. Only `forced-colors.spec.browser.test.ts` conflicted, because the removal came first, and it has both sides' rows. `menu.ts` differs from `main` only in #1169's JSDoc. `main` changed none of #1171's four sheets, so #1171's witness stands.
- **`RD-196`** has the architect's note, in `f9c6147d4`.
- **#1169 needs no code of #1170.** Its rows pass in the three engines without it.

The [readings](checks/split.txt) are at `f9c6147d4`:

| Rows | Engine | Passed | Expected failures | Skipped |
| --- | --- | --: | --: | --: |
| The suites and the package-wide rows of the work list's step 4 | Chromium | 4965 | 0 | 10 |
| `tooltip.browser.test.ts` and `select.browser.test.ts` | Chromium | 398 | 0 | 3 |
| The same | Firefox | 394 | 0 | 7 |
| The same | WebKit | 390 | 2 | 9 |

**#1169's witnesses in WebKit:** without `useUnreportedClose` in the tooltips, three rows fail, the one with the focus on an action among them. Without it in the select, four fail. The two expected failures are the rows on a removal in the task of `showModal()`.

Format, lint and typecheck pass, and the scan for legacy patterns finds nothing. Safari itself, a screen reader, a Windows contrast theme and the size rows weren't checked. `verify` is pending on the pushed head, and the recheck of the split follows.

## What there is

- **#1167:** the row waits for the view's `close` itself, then two frames, and expects one call. The finding recommends a poll. A poll ends after 1 s, and property 1 asks for as long as a test may wait. The cost is that a missing `close` fails the row by the test's own time limit of 15 s.
- **#1169:** `useUnreportedClose`, in `packages/material-x/src/core/utils/`, runs a callback when the browser has closed a popover without `beforetoggle`. The select and both tooltips connect it. `menu.mdx` and the JSDoc of `mx-menu` name the case.
- **#1170 property 1:** `useFocusAfterDialog`, in `packages/material-x/src/menu/hooks/`. The menu has the custom state `returns-focus` from the time that its content takes focus. The state does nothing while the menu is open. A closed menu that still has it keeps a box, unseen and out of reach of a press, so a dialog can give the focus back to an item. The menu then focuses the element that had the focus when it opened. The state goes when the focus leaves the open menu, when a close gives the focus back to that element or leaves it in the menu, and when an open menu is removed. `useMenuKeyboard` is as on `main` again.
- **#1170 property 2:** a hook of the same name in `packages/material-x/src/tooltip/hooks/`, which only `mx-rich-tooltip` connects. It covers each slotted text and action, and focuses the anchor. Its state also goes at `close()`. `useTooltipBehavior` no longer shows a closed tooltip when its content gets the focus, only when the anchor does (`RD-155` property 4).
- **The two hooks aren't one.** The menu keeps an element of the page and compares it with the target of the focus. The tooltip reads its anchor, which it focuses itself while its popover closes, and has two elements to listen on.
- **The state is internal,** and no documentation names it.
- **`useUnreportedClose` also starts a new observation when the popover loses focus.** A closed popover that keeps its box doesn't change its size, so in WebKit the tooltip fired no `close` for a dialog that opened from an action, or fired it only after the dialog. The select's behavior doesn't change.
- **#1169 property 4:** `tooltip.mdx`, `rich-tooltip.mdx` and the JSDoc of both elements name the third exception to `close`. The code doesn't change for it. A row for each tooltip is expected to fail in WebKit.
- **#1171:** `forced-color-adjust: auto` on an `<svg>` in the icon slot, under forced colors, in the four sheets that the finding names. In the buttons' sheet, a checked button is left out.

## What the findings didn't foresee

- **An animation can't report the close in the select.** #1169 names the FAB menu's form, an animation that starts on the closed popover. In WebKit, the select's menu has no box as soon as the dialog has closed it, so no animation starts there. A `ResizeObserver` reports the lost box. It observes only while the popover is open.
- **A popover can close before a frame has shown it open.** An observer that had been there from the connection then reported nothing, and the select stayed open. So each opening starts a new observation, whose first report comes in any case. The select's rows open the dialog at once and after a frame.
- **The tooltip can show again after the dialog.** When a key closes the dialog, the anchor gets a visible focus, which shows a transient tooltip, as `repo:RD-155` property 4 has it.
- **A press can leave an action without focus.** Safari gives a pressed button no focus. That is reasoned and not read: Playwright's WebKit on Linux does focus a pressed action. No focus comes back after a dialog that such a press opens, as on `main`. `RD-155` property 12 names it, and `rich-tooltip.mdx` says it.
- **A checked button needs an exception in #1171.** The forcing keeps a system color, but draws a color in transition as `CanvasText`. With `forced-color-adjust: auto`, the `<svg>` in a button that becomes checked was black on the highlight fill for the 0.3 s of the transition, where an `mx-icon` fades to `HighlightText`. Without this unit's rule, the `<svg>` isn't forced there and isn't black. A chip has no transition of its icon's color.
- **The failure of `verify` at `36f28d90d` had both causes.** The row for a checked `mx-switch-button` read the picture while the `<svg>`'s transition ran, because `force` doesn't finish the transitions of a slotted element, and the element had the wrong color during it. The sheet now leaves a checked button out, the row finishes the transition, and two new rows read the color in the middle of it.
- **The architect's form left three states in which a closed part can take the focus** with no dialog. The code covers each, and a row reads it:
  - The page calls `close()` or `hidePopover()` and then focuses a field, or a listener of the tooltip's `close` does.
  - A menu or a tooltip is removed while it is open, and inserted again. Firefox and WebKit fire no `focusout` for the removal.
  - `Escape` closes a tooltip whose anchor takes no focus. In Chromium, the tooltip's host doesn't match `:focus-within` while the focus is in the open popover, so the hook reads the popover too.
- **A dialog of `show()`, which isn't modal, returns the focus to the anchor too.** `RD-155` property 8 doesn't ask for it, and a row reads it.

## For the architect

- **Two texts for `.agents/docs/accessibility.md`,** from the [second work list](kept-focus-work-list.md). They are on hold with #1170, and the document doesn't take them. #1167 owes none.
  - For the tooltips, after _"Closing with focus on an action returns focus to the anchor."_: _"A modal dialog that opens while an action has focus returns focus to the anchor too (`repo:RD-155` property 8)."_
  - For `mx-menu`, after _"and focus returns to the element that had it."_: _"A modal dialog that opens while an item has focus returns focus there too (`repo:RD-263`)."_
- **No question is open.** The third text, on a key that clicks an action, went with its rule. A `keydown` listener that closes the tooltip is [#1203](https://github.com/ausginer/material-x/issues/1203).

## The changes that the rows catch

The [readings](checks/witnesses.txt) name each row, and those of #1170 are in [a file of their own](checks/kept-focus-repair.txt). Four earlier files read code that is gone: [the key that clicks](checks/action-key.txt), [the next one](checks/second-key-repair.txt), [the rule at the anchor](checks/lent-focus-repair.txt) and [the canceled `mousedown`](checks/canceled-mousedown.txt).

| Change | Engine | Failing rows |
| --- | --- | --- |
| #1167: the view's `close` 100 ms late | Chromium | none of 5, as property 1 asks |
| #1167: no `close` | Chromium | 5 of 5 |
| #1167: two `close` events | Chromium | 5 of 5 |
| #1169: no hook in the select | WebKit | 4 of 4 |
| #1169: no hook in the tooltips | WebKit | 2 of 2 |
| #1170: the code of `3a736662e` | Chromium, Firefox, WebKit | 11, 16 and 16 of 47, each that #1170 names for `7773e6b64` among them |
| #1170: no hook in the menu, as on `main` | Chromium, Firefox, WebKit | 7, 9 and 9: each with a dialog that the focus returns from. The two more in Firefox and WebKit are those that read the closed menu's box |
| #1170: the menu keeps the element of an earlier opening | Chromium, Firefox, WebKit | 1: the opening with nothing focused |
| #1170: the menu takes an item for the element that opened it | Chromium, Firefox, WebKit | 2: an item focused right after `showPopover()`, and the field in the menu |
| #1170: the menu doesn't look where the focus goes at a close | Chromium, Firefox | 1: `hidePopover()` and a `focus()` of a field |
| #1170: the menu doesn't look at the focus after a close | Chromium, Firefox, WebKit | 2: a disabled opener, and items that a page's own element passes on |
| #1170: the menu does nothing at a removal | Firefox, WebKit | 1: the removal while open |
| #1170: the closed menu, or the closed tooltip, takes presses | Chromium, Firefox, WebKit | 1 each: under a page's popover |
| #1170: no hook in the rich tooltip, as on `main` | Chromium, Firefox, WebKit | 7, 9 and 9, in the same way |
| #1170: the tooltip takes its own focus on the anchor for a person's | Firefox, WebKit | 2 and 1: the dialog of `show()`, and the box under a page's popover |
| #1170: `close()` leaves the state | Chromium, Firefox, WebKit | 1: `close()` and a `focus()` of a field |
| #1170: the tooltip doesn't look at the focus after a close | Chromium, Firefox, WebKit | 2: the `<span>` as the anchor, and the listener of `close` |
| #1170: it looks only at its host | Chromium | 1: the `<span>` as the anchor |
| #1170: it looks after its `close` has fired | Chromium, Firefox, WebKit | 1: the listener of `close` |
| #1170: the tooltip does nothing at a removal | Firefox, WebKit | 1: the removal while open |
| #1170: focus in a closed tooltip shows it | Chromium, Firefox, WebKit | 7: each with a dialog that an action or a link opened |
| #1169: no new observation when the popover loses focus | WebKit | 1: the `close` while the dialog is open |
| #1171: the buttons' rule for a checked one too | Chromium | 2 of 11: `mx-switch-button` and `mx-switch-icon-button` that become checked |
| #1171: no rule in the four sheets | Chromium | 5 of the first 9: `mx-fab`, `mx-icon-button`, `mx-button`, `mx-assist-chip` and `mx-input-chip` |

One change has no result in WebKit: without its look at where the focus goes, a menu that opens again keeps a helper of the rows in a loop there. The [readings](checks/kept-focus-repair.txt) explain it, and the real code doesn't reach it.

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
- **With no focus moved at a `click`, and `main` at `6e7add69e` merged, in Chromium, Firefox and WebKit,** the suites of the tooltips, the menu, the select and the dialog pass: 1332, 1234 and 1232 rows, with 8, 95 and 106 skipped, and 11 expected failures in Firefox and 2 in WebKit.
- **The package-wide rows** on custom states, axe, first paint, reduced motion, forwarded content and the place of a closing part pass in the three engines. In Chromium, so do those on parents and children, private and CSS properties and traits, and the suites of the chips, the snackbar, the side sheet, the split button, the FABs, the search, the toolbars and the core: 4626 rows, 15 skipped.
- **The architect's four probes** have the readings of the form in each engine. After a dialog or a popover, the anchor or the menu's opener has the focus in 216 of 216 cases.
- **The entries above on the keys and on a canceled `mousedown`** read code that is gone.
- **Format, lint and typecheck** pass on the changed files, and the scan for legacy patterns names `click` listeners in the new rows of the menu and the tooltip, which open the dialog and are meant.
- **Not run:** Safari itself, a screen reader, a Windows contrast theme, the size rows, and #1167's row in Firefox, where it was unstable.
- **`verify`** failed at `36f28d90d` on the row above, and passed at `df9133d0c`, whose code the feature proof read, and at `221bfaef2`, which the recheck read. On `3a736662e` its records job failed, because `RD-263.md` wasn't formatted. The file is formatted now, and `verify` is pending on the new head. A new feature proof of #1170 follows.
