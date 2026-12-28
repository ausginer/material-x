# The key that closes a rich tooltip, and the menu's text on fullscreen

The unit repairs #1203 at revision 2 and #1239 at revision 1, on `material-x/tooltip-closing-key-1` from `main` at `57a768c18`.

## #1203

**The repair** is in `packages/material-x/src/tooltip/hooks/useTooltipBehavior.ts`. A capture listener on the host keeps the last `keydown`. When the tooltip closes with focus in one of its slotted elements and focuses the anchor, it also calls `preventDefault()` on that `keydown`. The browser then runs no default action for the key at the anchor.

- **Only the `keydown` that closes the tooltip is canceled.** Once a `keydown`'s listeners have all run, `preventDefault()` on it has no effect, so the hook needs no state that says whether a key is in progress. A second key and the repeats of a held key are events of their own.
- **The listener is in the capture phase,** so it has the event before a listener on the action closes the tooltip, and also when that listener stops the event.
- **It isn't limited to `Enter` and `Space`.** Any key whose `keydown` listener closes the tooltip with focus on an action is canceled, `Tab` included, and focus stays on the anchor. Property 1 says "that `keydown` does nothing at the anchor".
- **A page can see the cancellation:** `defaultPrevented` is true for the listeners that run after the close. `rich-tooltip.mdx` and the JSDoc of `mx-rich-tooltip` say that the tooltip cancels the `keydown`.

**The witnesses** are the four rows of _"mx-rich-tooltip that a key closes from an action (#1203)"_ in `packages/material-x/tests/tooltip/rich-tooltip.browser.test.ts`: `Enter` for each of the two ways, `Space` with an `<input>`, and a second `Enter`. With the hook of `57a768c18`, all four fail in Chromium, Firefox and WebKit ([readings](checks/witnesses.txt)). With the repair, all four pass in the three engines.

**The architect's evidence** on `57a768c18` is the [probe](probes/closing-key.browser.test.ts.txt) and its [readings](checks/closing-key.txt), copied unchanged. The implementer didn't run the probe.

## #1239

`menu.mdx`, _Opening and placement_, says _"three exceptions"_ and names fullscreen in WebKit beside the dialog, and its advice to read `menu.matches(':popover-open')` covers both. The JSDoc of `mx-menu` and of its `beforetoggle` and `toggle` events names it too. The text has no row, as the finding says.

## Runs

`tests/tooltip` and the 14 behavior and contract files outside it that mention a tooltip, one engine at a time, with `MX_TEST_ENGINES=<engine> aube exec just test`:

| Engine   | Passed | Expected failures | Skipped | Failed |
| -------- | ------ | ----------------- | ------- | ------ |
| Chromium | 2110   | 0                 | 2       | 0      |
| Firefox  | 1838   | 11                | 263     | 0      |
| WebKit   | 1845   | 2                 | 265     | 0      |

The visual rows run only in CI. Safari itself wasn't read.
