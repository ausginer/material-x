# A tooltip doesn't show over what a press on its button has opened — report

**Implemented 2026-12-25 on `material-x/tooltip-press-1`,** from `8bbc48fc7`, for #1014 r3 and #1021 r3, by [`repo:RD-155`](../decisions/RD-155.md) properties 4, 11 and 18.

## What changes

- **A press on the anchor ends the hover.** The `pointerdown` clears the timer of the hover. The tooltip still counts the pointer as over the anchor, so the 250 ms start again only once the pointer has left and come back. Focus isn't affected.
- **Hover, focus and a long press read the anchor's state `open` when the tooltip would show,** and show nothing while it has it. This includes the focus that waits for a task because another popover was opening or closing. `show()` doesn't read the state.
- **A touch over an open surface isn't a long press,** so the tooltip leaves its `touchend` as it is, and the option is chosen.
- **`mx-fab` and `mx-link-fab` have the state `expanded` for `extended="open"`,** in place of `open`. No document named the old one.
- **`mx-select` and `mx-split-button` document `open` with `@cssstate`.** The select's line was a `@state`, which the manifest doesn't read.
- **The two tooltip pages and the elements' JSDoc** say all of this, and `rich-tooltip.mdx` says that `persistent` isn't for an anchor whose press opens a list of its own.

## Rows

33 rows are new, in `tests/tooltip/tooltip-press.browser.test.ts` (#1021) and `tests/tooltip/tooltip-open-anchor.browser.test.ts` (#1014). 23 fail with the hook of `8bbc48fc7`, and the other 10 guard the repair. Each of the 14 [mutations](checks/mutations.txt) fails at least one row.

Three of the 33 answer feature-2 of the [feature proof](../reviews/tooltip-press-1/feature-proof-claude.md): a page's own element that gets the state `open` during the 500 ms of a touch, and, for each of the two tooltips, a pointer that moves to another element of the anchor after the press. For feature-1, the page's own element has no `autofocus` in its markup, so no document focuses it on insertion. The row of the focus that a popover gives sets the property once the element is in the closed popover.

Three rows go beyond the findings' witnesses: a page's own element with the state `open`, on a hover, on a focus, and on a focus that a popover gives it. The select can't show that the focus reads the state, because it keeps focus while its list is open.

#1014's rows are for `mx-tooltip` alone, as the finding names them. `mx-rich-tooltip` has the same hook.

In Chromium, the behavior rows of the tooltips, the selects, the FABs, the split button, the navigation and the toolbars, with the axe rows and the default keywords, pass: 1208, and 5 are skipped. So do 923 visual-contract rows of the same components, the elevation and the hover layer.

## Size

Each tooltip grows by 32 or 33 B of Brotli, `mx-fab` shrinks by 11 B and `mx-link-fab` grows by 2 B. `complete` goes from 57,488 B to 57,440 B ([readings](checks/size.txt)).

## Limits

- In Firefox and WebKit, only the tooltips' files were run here, after the feature proof. The rest is CI's. The pen and the real touch are read in Chromium alone, which holds them in the tests.
- The row of a tooltip around `mx-fab-menu`, FM-T17, is #883's, because that component isn't on `main`.
