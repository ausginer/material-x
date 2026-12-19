# A tooltip that closes and is removed at once fires its `close`, and `show()` on an open snackbar never throws

#840 r2, #812 r4 and #845 r0, decisions at `22f66383d`, on `material-x/tooltip-closed-removed-1`, with `main` at `8acce9fd8` merged in. #840's decision is `repo:RD-155` property 6, as its ninth amendment states it. #845's is `repo:RD-152` properties 4 and 10. At `22f66383d`, property 4 has its fourth amendment, Firefox's exception for `moveBefore()`, which owes no code and no documentation, and #845's repair doesn't touch it. #812 names no decision.

**The repairs.**

- **The tooltips (#840):** the `toggle` listener in `packages/material-x/src/tooltip/useTooltipBehavior.ts` no longer checks the host's `isConnected`. It fires `close` at every `toggle` to closed.
- **The snackbar (#845):** `show()` in `packages/material-x/src/snackbar/snackbar.ts` calls `showPopover()` on a closed snackbar only. On an open one, it only starts the timer again. A closed snackbar's `show()` still throws the platform's error.

**The rows,** each read in Chromium, Firefox and WebKit ([readings](checks/witness.txt)):

- _"should fire one close once closed and removed from the document in the same task (#840)"_, in `packages/material-x/tests/tooltip/tooltip.browser.test.ts`. Without the repair it fails in the three engines, and with it, it passes in the three. The row _"should be closed with no close once removed from the document while open"_ passes in both states.
- _"should start the timer again, and throw nothing, on show() of an open snackbar while another popover opens (#845)"_, in `packages/material-x/tests/snackbar/snackbar.browser.test.ts`. Without the repair it fails in Firefox and WebKit and passes in Chromium, and with it, it passes in the three.

**The documentation.**

- The `@event close` of both tooltips and their pages name the two cases without a `close`: a tooltip that is removed from the document while open, and one that shows again before the `close` has fired, in the same task or in a later one. The comment on the popover's `toggle` listener in `useTooltipBehavior.ts` says that the platform merges the two `toggle` events in that case, in the same task or in a later one.
- The JSDoc of `show()` of both tooltips and the snackbar says when a closed one throws an `InvalidStateError`. Their pages say it too, and name the other popover's `toggle` as the moment to call it.
- The pages of both tooltips say that a tooltip that shows while a press outside it is held closes at the release, with a menu that a press on a page button closes as the example.

**After the feature proof.** The first implementation, at `6c276289a`, read #840 r1 and #812 r3 at `4f2ab9624`, and limited the second case without a `close` to one task. The feature proof's `reviewer-1` and its first observation led to #840 r2, #812 r4 and `repo:RD-155`'s ninth amendment, which change only sentences. The sentences above follow them. No code, no row and no size row changes.

**Size,** in Brotli bytes, from `.scripts/size-reading.ts`. _Before_ is the merge of `main`, `aea8da647`:

| Row                    | Before | After |
| ---------------------- | ------ | ----- |
| `snackbar/snackbar`    | 2586   | 2592  |
| `tooltip/rich-tooltip` | 3150   | 3149  |
| `tooltip/tooltip`      | 2441   | 2439  |
| `complete`             | 54912  | 54896 |

The other 64 rows don't change. With the tooltips' repair alone, `complete` was 54920.

**Not read:** Safari.
