# The search view's motion: the implementation (#1083)

Written by the implementer on 2026-12-25, on `material-x/search-view-motion-1` from `48ad2b769`. It implements [`repo:RD-246`](../decisions/RD-246.md) by the [plan](search-view-motion-plan.md). The rows are `packages/material-x/tests/search/search-view-motion.browser.test.ts`, and four cases in the reduced-motion sweep.

## For the architect to rule on

Each of these is a case that the decision or the plan doesn't name, or a mechanism that differs from the plan's.

1. **The exit under reduced motion.** A transition that takes no time puts the closing results at their start at once, where they are cut off whole, so their fade can't be seen. Property 7 says that the fades keep their time. So under reduced motion the header and the results of a closing view stay in place, and the results and the scrim fade.
2. **The scrim's entry in Firefox and WebKit is an animation, and in Chromium a transition.** WebKit starts a `::backdrop`'s transition from `@starting-style` again after it ends, so the scrim faded in two or three times. That is why the plan's readings still listed it at 500 ms. An animation runs once. Chromium keeps the transition, because property 9 lets the fades go on when a view closes while it opens. An animation doesn't turn back.
3. **A closing view keeps its box as four lengths that it writes as it closes,** in the dialog's `beforetoggle`. The anchor's lengths alone, which the plan proposes, don't hold property 5 when the window shrinks: the sheet bounds them by the window, so the view would move and lose height. It also covers a view that opened `hidden`, which has read no anchor. It applies to both layouts, so a closing full-screen view doesn't follow a change of the window's size either.
4. **The edge in forced colors has its motion inside the forced-colors rule.** WebKit runs an animation on a `::after` that isn't generated, and that animation never finishes.

## At rest

The resting full-screen view is the same to the pixel as before the unit, in Chromium. The docked one differs by at most 2 of 255 levels, on 29 pixels of its corners, or 51 in forced colors. The visual rows' threshold is above that by calculation, so no baseline should change; CI reads it. The clip of the results lies 1px outside them for this reason: at their edge it changes the corners by up to 31 levels.

## Sizes

Brotli, by `just size`: `search/search-view` from 4.66 to 5.6 kB, and the package from 57.49 to 57.77 kB. The bar's size is the same.

## Witnesses

Each mutation of the source, in Chromium unless it says otherwise, and the rows that fail with it:

| Mutation | Rows that fail |
| --- | --- |
| A docked start of always 12px | the start in the bar's box, in both directions |
| A full-screen start at the view's margins | the full-screen widening, and the full-screen exit |
| No box written at the closing | the four rows of the kept box, in both layouts |
| The place read while the view closes | the header's start at a change of the window's size |
| No `@starting-style` on the scrim | the docked entry |
| No `@starting-style` on the full-screen view | the full-screen entry |
| No transition of `overlay` | both exits, and the kept box in a scrolled page |
| No transition of `display` | both exits, the kept box, the click under the closing view, and the exit under reduced motion |
| The exit's start also under reduced motion | the exit under reduced motion |
| The edge without its entry | both rows in forced colors |
| The edge without its exit | the edge in both directions |
| No unfolding | the docked entry, and its first frame |
| Results that scale | the results' content in place, and the entry under reduced motion |
| A docked view that fades whole | the docked entry, and its first frame |
| The header on the effects spring | both entries |
| The scrim by an animation in Chromium too | the docked entry, and the scrim's fade that turns back |
| The scrim by a transition in WebKit too | the scrim's one fade, in WebKit |

## What ran

- **Chromium:** 18 files of `material-x`, 1052 rows, with the search, dialog, reduced-motion, forced-colors, first-paint and axe files among them.
- **Firefox and WebKit:** the motion file, because it has rows with an engine condition, and the sweep's four cases. The sweep's cases ran there before points 2 and 4 above were written, and the motion file after. WebKit also ran `search-view.browser.test.ts`, because the shared `open()` now waits for the motion's end, and that wait hung there before point 2 and point 4.
- **The site,** against the built package: `search.node.test.ts` and `chrome.node.test.ts`, 90 rows. None needed a change.

## Not read

A released Safari, a slow device, and results that change during the motion.
