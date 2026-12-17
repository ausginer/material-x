# A tooltip that closes and is removed at once fires its `close`

#840 r1 and #812 r2, decisions at `117b1d5cc`, on `material-x/tooltip-closed-removed-1`, with `main` at `8acce9fd8` merged in. The decision is `repo:RD-155` property 6, as its eighth amendment states it. #812 names no decision.

**The repair.** The `toggle` listener in `packages/material-x/src/tooltip/useTooltipBehavior.ts` no longer checks the host's `isConnected`. It fires `close` at every `toggle` to closed.

**The row** is in `packages/material-x/tests/tooltip/tooltip.browser.test.ts`: _"should fire one close once closed and removed from the document in the same task (#840)"_. It fails with the check and passes without it, in Chromium, Firefox and WebKit ([readings](checks/witness.txt)). The row _"should be closed with no close once removed from the document while open"_ passes in both states.

**The documentation.**

- The `@event close` of both tooltips and their pages name the two cases without a `close`.
- The JSDoc of `show()` of both tooltips and the snackbar says when it throws an `InvalidStateError`. Their pages say it too, and name the other popover's `toggle` as the moment to call it.

**Size,** in Brotli bytes, from `.scripts/size-reading.ts`:

| Row                    | Before | After |
| ---------------------- | ------ | ----- |
| `tooltip/rich-tooltip` | 3150   | 3149  |
| `tooltip/tooltip`      | 2441   | 2439  |
| `complete`             | 54912  | 54920 |

The other 65 rows don't change, `snackbar/snackbar` included.

**Observation, for the architect.** `show()` of a snackbar that is already open, in another popover's `beforetoggle` listener, throws in Firefox and WebKit and not in Chromium ([readings](checks/witness.txt)). #812 read a closed one. The documentation's sentence covers it without naming the difference. An open tooltip's `show()` does nothing in the three engines.

**Not read:** Safari.
