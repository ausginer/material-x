# A tooltip that closes and is removed at once fires its `close`, and `show()` on an open snackbar never throws

#840 r1, #812 r3 and #845 r0, decisions at `4f2ab9624`, on `material-x/tooltip-closed-removed-1`, with `main` at `8acce9fd8` merged in. #840's decision is `repo:RD-155` property 6, as its eighth amendment states it. #845's is `repo:RD-152` properties 4 and 10, which don't change. #812 names no decision.

**The repairs.**

- **The tooltips (#840):** the `toggle` listener in `packages/material-x/src/tooltip/useTooltipBehavior.ts` no longer checks the host's `isConnected`. It fires `close` at every `toggle` to closed.
- **The snackbar (#845):** `show()` in `packages/material-x/src/snackbar/snackbar.ts` calls `showPopover()` on a closed snackbar only. On an open one, it only starts the timer again. A closed snackbar's `show()` still throws the platform's error.

**The rows,** each read in Chromium, Firefox and WebKit ([readings](checks/witness.txt)):

- _"should fire one close once closed and removed from the document in the same task (#840)"_, in `packages/material-x/tests/tooltip/tooltip.browser.test.ts`. Without the repair it fails in the three engines, and with it, it passes in the three. The row _"should be closed with no close once removed from the document while open"_ passes in both states.
- _"should start the timer again, and throw nothing, on show() of an open snackbar while another popover opens (#845)"_, in `packages/material-x/tests/snackbar/snackbar.browser.test.ts`. Without the repair it fails in Firefox and WebKit and passes in Chromium, and with it, it passes in the three.

**The documentation.**

- The `@event close` of both tooltips and their pages name the two cases without a `close`.
- The JSDoc of `show()` of both tooltips and the snackbar says when a closed one throws an `InvalidStateError`. Their pages say it too, and name the other popover's `toggle` as the moment to call it.

**Size,** in Brotli bytes, from `.scripts/size-reading.ts`. _Before_ is the merge of `main`, `aea8da647`:

| Row                    | Before | After |
| ---------------------- | ------ | ----- |
| `snackbar/snackbar`    | 2586   | 2592  |
| `tooltip/rich-tooltip` | 3150   | 3149  |
| `tooltip/tooltip`      | 2441   | 2439  |
| `complete`             | 54912  | 54896 |

The other 64 rows don't change. With the tooltips' repair alone, `complete` was 54920.

**Not read:** Safari.
