# Carousel prototype P2 — report

**Built 2026-12-22 by the implementer, on `proto/carousel-1`,** from `e74837c7e`, for the [plan](carousel-plan.md#prototype-p2) and [`repo:RD-222`](../decisions/RD-222.md). It is provisional code for the owner's evaluation, and nothing here is accepted. **It returns to the architect first:** the shake is gone, but in Firefox an item is sometimes blank for a moment, which is a wrong frame and P2's stop condition ([below](#the-stop-condition-is-met-in-firefox)).

**The source:** `packages/material-x/src/carousel/`. **To run it,** from `packages/material-x`:

```sh
aube exec just docs-prepare
aube exec storybook dev --config-dir ../../.storybook -h 0.0.0.0 -p 6007 --ci
```

The stories are under _Carousel (prototype P2)_. **_Two Drawings_ has both drawings side by side,** with the switch that keeps the main thread busy. In _Playground_, the control `drawing` changes between `P2` and `P1`. Every other story has P2's drawing.

## The stop condition is met in Firefox

> **Corrected 2026-12-22 by the architect:** it isn't met. The blank item is in the headless recording alone, with P1's drawing too, and Firefox doesn't present it ([plan, readings 19 and 20](carousel-plan.md#readings-of-the-probes)). The table's zero for P1 is the probe's, which passes over a frame without any item.

[`p1-frames.mjs`](probes/p1-frames.mjs) records the frames of a scroll of 900px at 412px, as for P1 ([reading](checks/p2-frames.txt)). The engines are Playwright's headless Chromium 158, Firefox 159 and WebKit 27.2.

| Engine, wheel | Drawing | Runs | Frames with an item off its place by more than 3px | An end moves back | Runs with an item missing |
| --- | --- | --- | --- | --- | --- |
| Chromium | P2 | 2 | 0 of 147 | never | 0 |
| Firefox | P1 | 12 | 417 of 1426 | in each run, 3 to 41 times | 0 |
| Firefox | P2 | 12 | 2 of 1359 | never | **6, in 8 frames** |
| WebKit | P2 | 2 | 0 of 271 | never | 0 |

Half of the runs in each row have a busy main thread. Chromium's two runs with touch have no wrong frame either.

- **The shake is gone.** Without the two kinds of frame below, P2's greatest error in Firefox is 2.2px.
- **An item is missing or half painted for a frame or two** ([image](checks/p2-firefox-blank-item.png)). In the frames that were looked at, it is the item that the pointer has just come over.
- **It needs no scroll.** With the pointer going from item to item and nothing scrolling, an item was missing in 4 of 6 runs of P2, and in none of 6 of P1.
- **With no item under the pointer, no item was missing** in 16 runs of P2's scroll.
- **So it goes with P2's drawing and a change of the hovered item,** which changes the item's shadow and its state layer. Why Firefox paints it so isn't read. Whether a person sees it, and whether Firefox with a display and a GPU has it, isn't known either.
- **The stand-in couldn't show it:** `pinned.js` has no hover look.
- **A second kind of wrong frame is in both drawings:** a straight-edged piece is missing across several items, also before a scroll starts ([image, of P1](checks/p2-firefox-torn-p1.png)). It may be a picture taken in the middle of a paint. A [control](probes/torn-frames.mjs) without a carousel has none in 813 frames, so this isn't settled. It accounts for the P2 frame that is 52px off with no item hovered.

One more pair of runs isn't in the reading: two recordings ran at the same time by mistake, so they don't compare the drawings.

## Other readings

[`p1.mjs`](probes/p1.mjs) and [`p2.mjs`](probes/p2.mjs), in the three engines ([reading](checks/p2-elements.txt)). **Every reading that P1 passed, P2 passes:** the geometry, the stops, the keys, the pointer, items added and removed, the resize, reduced motion and the labels.

- **An item that isn't shown:** `focus()` makes it large. The browser's own `focus()`, without the carousel's part, brings it into view, and mostly closer than P1's drawing does. `scrollIntoView()` with `nearest` is the same in both drawings.
- **A box whose animation is held** doesn't move over a scroll of 300px. P1's moves by 300px.
- **Reduced motion:** each box is on its cell over the whole scroll, within 0.02px, in the three arranged layouts.
- **`largemaxwidth`** works as an attribute and as a property, set, changed and removed.
- **The focus indicator is whole at each edge,** in both directions. It reaches 5px, and has 5px there. **The shadow of a hovered item** is cut 5px outside the box at the carousel's edge. In Firefox and WebKit both are the same as P1's to the pixel. In Chromium about 1 to 2% of the pixels differ, by up to 37 of 255, and none was seen by eye in the pair that was looked at.
- **The pressed variant in Firefox:** the box isn't drawn again while a transition of the host changes the custom property that the box's keyframes read. Without the transition it is drawn, and with it, a scroll of 1px draws it. The variant is unchanged.

**Size, Brotli bytes.** The third column has neither the pressed variant nor P1's drawing, and is a build made for this reading alone.

| Entry | P1 | P2 as it is | P2 without the prototype's parts |
| --- | --- | --- | --- |
| `carousel` | 4727 | 4753 | 4440 |
| `carousel-item` | 1894 | 2007 | 1934 |
| `carousel-button-item` | 4326 | 4416 | 4327 |
| `carousel-link-item` | 4572 | 4660 | 4575 |

## For the architect

1. **The blank item in Firefox,** above.
2. **An item reads `--_carousel-padding` by inheritance,** a private property that the carousel declares, because the box has to stay at the carousel's inline padding, whose width follows reduced motion. `tests/private-properties.browser.test.ts` has a row for it.
3. **The items' shadow root begins with `.track` and `.pin`,** and `.host` is inside them.

## Known defects and missing parts

- The blank item in Firefox, and the pressed variant there.
- `tests/private-properties.browser.test.ts` fails for `mx-carousel`, which reads `--_cell-width` and `--_end-space` without declaring them on its host. The two are in P1's sheet too. It also fails for `mx-floating-toolbar`, which this branch doesn't change. `tests/reduced-motion.node.test.ts` passes.
- Q1's (b) is still drawn by the story, and its buttons stay after a press.
- There are no component tests and no `.mdx` page, the other suites that list every element weren't run, and forced colors weren't looked at.
- No real device, touch in Firefox or WebKit, screen reader, real Safari, or Firefox with a display was read.
