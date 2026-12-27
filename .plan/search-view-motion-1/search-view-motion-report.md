# The search view's motion: the implementation (#1083)

Written by the implementer on 2026-12-25, on `material-x/search-view-motion-1` from `48ad2b769`. It implements [`repo:RD-246`](../decisions/RD-246.md) by the [plan](search-view-motion-plan.md). The rows are `packages/material-x/tests/search/search-view-motion.browser.test.ts`, and four cases in the reduced-motion sweep. Its closing, its rest and what follows from them were brought up to date after the [second rulings](search-view-motion-plan.md#the-rulings-on-the-feature-proof), on the feature proof of `74a9e7ac1`.

## For the architect to rule on

Each of these is a case that the decision or the plan doesn't name, or a mechanism that differs from the plan's.

1. **The exit under reduced motion.** A transition that takes no time puts the closing results at their start at once, where they are cut off whole, so their fade can't be seen. Property 7 says that the fades keep their time. So under reduced motion the header and the results of a closing view stay in place, and the results and the scrim fade. The mechanism is that of the closing itself: keyframe animations with no fill, to which the build gives no time under reduced motion. The view's sheet has no style query for it.
2. **The scrim's entry in Firefox and WebKit is an animation, and in Chromium a transition.** WebKit starts a `::backdrop`'s transition from `@starting-style` again after it ends, so the scrim faded in two or three times. That is why the plan's readings still listed it at 500 ms. An animation runs once. Chromium keeps the transition, because property 9 lets the fades go on when a view closes while it opens. An animation doesn't turn back.
3. **A closing view keeps its box as four lengths that it writes as it closes,** in the dialog's `beforetoggle`. The anchor's lengths alone, which the plan proposes, don't hold property 5 when the window shrinks: the sheet bounds them by the window, so the view would move and lose height. It also covers a view that opened `hidden`, which has read no anchor. It applies to both layouts, so a closing full-screen view doesn't follow a change of the window's size either.
4. **The edge in forced colors has its motion inside the forced-colors rule.** WebKit runs an animation on a `::after` that isn't generated, and that animation never finishes.

## At rest

Nothing of the motion is left (property 10). The header and the results close by keyframe animations, which need no clip to start from, so the open view has none, and neither has its edge in forced colors.

- **The images:** with the text settings of GitHub's runner, the two docked rows and the full-screen row pass on their committed images, so no baseline changes. The three rows of the bar fail in this container, on the source of `8bbc48fc7` too. With the container's own fonts, five of the six rows fail on both sources. CI reads all six.
- **The focus ring:** in Firefox, the ring of docked results that scroll is as wide as that of a scrolling element of the page.
- **The closing's frames:** the architect's [probe](probes/exit-animations.browser.test.ts.txt), run in Chromium on this implementation, writes the same lines as for the candidate in [`exit-animations.txt`](checks/exit-animations.txt), to the byte.

While the motion runs, the clip of whole results lies 1px outside them, because at their edge it changes the corners by up to 31 levels.

## Sizes

Brotli, by `just size`: `search/search-view` from 4.66 to 5.59 kB, and the package from 57.49 to 57.76 kB. The bar's size is the same.

## Witnesses

Each mutation of the source, in Chromium unless it says otherwise, and the rows that fail with it. The rows marked \* were run on the closing by keyframe animations. The other three are of the first implementation: two of the script, which hasn't changed since, and one of the scrim in WebKit.

| Mutation | Rows that fail |
| --- | --- |
| A docked start of always 12px \* | the start in the bar's box, in both directions |
| A full-screen start at the view's margins \* | the full-screen widening |
| No box written at the closing | the four rows of the kept box, in both layouts |
| The place read while the view closes | the header's start at a change of the window's size |
| No `@starting-style` on the scrim \* | the docked entry, the scrim's one fade, and the scrim's fade that turns back |
| No `@starting-style` on the full-screen view \* | the full-screen entry |
| No transition of `overlay` \* | both exits, the scrim's fade that turns back, and the kept box in a scrolled page |
| No transition of `display` \* | both exits, the exit's half-cut results, the scrim's fade that turns back, the kept box, the click under the closing view, the exit under reduced motion, and the edge in both directions |
| A clip on the results at rest \* | the focus ring, in Firefox |
| A header that doesn't narrow \* | both exits, and the sweep's two rows of a closed view |
| Results that don't fold \* | the docked exit, its half-cut results, and the edge in both directions |
| The results' folding without its first keyframe \* | the exit's half-cut results |
| The results' unfolding without its last keyframe \* | the entry's half-cut results |
| An exit that keeps its end, by `forwards` \* | the exit under reduced motion |
| The edge without its entry \* | both rows in forced colors |
| The edge without its exit \* | the edge in both directions |
| No unfolding \* | the docked entry, its first frame, the entry's half-cut results, and the edge in both directions |
| Results that scale \* | the results' content in place, the docked entry's first frame, and the entry's half-cut results |
| A docked view that fades whole \* | the docked entry, its first frame, the scrim's one fade, the entry under reduced motion, and the edge in both directions |
| The header on the effects spring \* | both entries |
| The scrim by an animation in Chromium too \* | the docked entry, and the scrim's fade that turns back |
| The scrim by a transition in WebKit too | the scrim's one fade, in WebKit |

## What ran

After the second rulings, on this implementation:

- **Chromium, Firefox and WebKit, one after another:** `tests/search/` and the reduced-motion files, 9 files, with `reduced-motion.node.test.ts` among them on the built package. All pass. The motion file ran once more in each engine after its two rows of half-cut results were added.
- **The place rows,** `search-view-window.browser.test.ts`: 60 of 60, five times in each of the three engines. They end the motion before they read the header.
- **Chromium:** the package's node rows, and the private-properties, custom-states and first-paint files.
- **The visual rows** in Chromium, as _At rest_ says.

Before them, on the first implementation:

- **Chromium:** 18 files of `material-x`, 1052 rows, with the search, dialog, reduced-motion, forced-colors, first-paint and axe files among them.
- **Firefox and WebKit:** the motion file, because it has rows with an engine condition, and the sweep's four cases. The sweep's cases ran there before points 2 and 4 above were written, and the motion file after. WebKit also ran `search-view.browser.test.ts`, because the shared `open()` now waits for the motion's end, and that wait hung there before point 2 and point 4.
- **The site,** against the built package: `search.node.test.ts` and `chrome.node.test.ts`, 90 rows. None needed a change.

## Not read

A released Safari, a slow device, and results that change during the motion.
