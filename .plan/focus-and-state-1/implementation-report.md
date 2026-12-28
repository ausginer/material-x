# Focus and state when a dialog opens, and an `<svg>` icon in forced colors — implementation report

By the implementer on 2026-12-28, on the coordinator's task for [#1167](https://github.com/ausginer/material-x/issues/1167) r1, [#1169](https://github.com/ausginer/material-x/issues/1169) r0, [#1170](https://github.com/ausginer/material-x/issues/1170) r1 and [#1171](https://github.com/ausginer/material-x/issues/1171) r0. The base is `main` at `58ebc6642`.

**Status: the four are implemented,** by #1189. #1170 property 1, `mx-menu`, is [`repo:RD-263`](../decisions/RD-263.md), which the architect decided on a question of this unit.

## What there is

- **#1167:** the row waits for the view's `close` itself, then two frames, and expects one call. The finding recommends a poll. A poll ends after 1 s, and property 1 asks for as long as a test may wait. The cost is that a missing `close` fails the row by the test's own time limit of 15 s.
- **#1169:** `useUnreportedClose`, in `packages/material-x/src/core/utils/`, runs a callback when the browser has closed a popover without `beforetoggle`. The select and both tooltips connect it. `menu.mdx` and the JSDoc of `mx-menu` name the case.
- **#1170 property 1:** `useItemClickFocus`, in `packages/material-x/src/menu/hooks/`, with both changes that `RD-263` asks for. Of the page's element it calls `focus()` and reads `:focus-within`, and nothing else. `menu.mdx` and the JSDoc of `mx-menu` say it under _Activation_, and `menu.mdx` names the limit of a button in a page's own component.
- **#1170 property 2:** `useActionClickFocus`, in `packages/material-x/src/tooltip/hooks/`, which only `mx-rich-tooltip` connects. It has the form of the FAB menu's `useItemClickFocus`. `rich-tooltip.mdx` and the JSDoc say what a page sees.
- **#1171:** `forced-color-adjust: auto` on an `<svg>` in the icon slot, under forced colors, in the four sheets that the finding names.

## What the findings didn't foresee

- **An animation can't report the close in the select.** #1169 names the FAB menu's form, an animation that starts on the closed popover. In WebKit, the select's menu has no box as soon as the dialog has closed it, so no animation starts there. A `ResizeObserver` reports the lost box. It observes only while the popover is open.
- **A popover can close before a frame has shown it open.** An observer that had been there from the connection then reported nothing, and the select stayed open. So each opening starts a new observation, whose first report comes in any case. The select's rows open the dialog at once and after a frame.
- **The tooltip can show again after the dialog.** When a key closes the dialog, the anchor gets a visible focus, which shows a transient tooltip, as `repo:RD-155` property 4 has it.
- **A press on an action in WebKit gives it no focus.** The hook then moves focus for a press too, and gives it to the pressed action if the tooltip stays open. A `click()` from a script with focus elsewhere moves no focus.
- **A checked button needs no exception in #1171.** The forcing keeps a system color, so its icon stays `HighlightText`.

## For the architect

- **`repo:RD-155` property 8** says when the tooltip focuses its anchor, and doesn't name the `click` of an action.
- **Two texts for `.agents/docs/accessibility.md`,** from #1170. #1167 owes none.
  - For the tooltips, after _"Closing with focus on an action returns focus to the anchor."_: _"A modal dialog that an action's `click` opens returns focus to the anchor too, because the tooltip focuses the anchor before the page's listeners run."_
  - For `mx-menu`, after _"and focus returns to the element that had it."_: _"A modal dialog that an item's `click` opens returns focus there too (`repo:RD-263`)."_

## The changes that the rows catch

The [readings](checks/witnesses.txt) name each row.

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
| #1171: no rule in the four sheets | Chromium | 5 of 9: `mx-fab`, `mx-icon-button`, `mx-button`, `mx-assist-chip` and `mx-input-chip` |

The four other rows of #1171 are of disabled and checked elements, which the finding says were right before. They read the color painted at the center of the icon.

## Checks

- **In Chromium,** the suites of the select, the tooltips, the search, the menu, forced colors, the buttons, the button groups, the FABs, the chips, the snackbar and the toolbars, and the package-wide rows on parents and children, private and CSS properties, first paint, custom states, axe, traits and reduced motion pass: 4550 rows, 11 skipped.
- **After #1170 property 1, in Chromium,** the suites of the menu, the select, the tooltips, the chips and the split button, and the package-wide rows on axe, traits, parents and children, private properties, roving focus and first paint pass: 2124 rows, 7 skipped. The menu's nine new rows weren't run in Firefox or WebKit, which are the feature proof's.
- **Before it, in WebKit,** `select.browser.test.ts`, `tooltip.browser.test.ts` and `rich-tooltip.browser.test.ts` pass whole: 471 rows, 17 skipped.
- **In Firefox,** the six rows of the rich tooltip pass.
- **Format, lint and typecheck** pass on the changed files, and the scan for legacy patterns names one `click` listener in the new rows of the menu, which opens the dialog and is meant.
- **Not run:** Safari itself, a screen reader, a Windows contrast theme, the size rows, and #1167's row in Firefox, where it was unstable.
- **`verify`** is pending on the pull request's head. #1169 asks for a feature proof.
