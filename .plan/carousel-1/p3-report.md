# Carousel prototype P3 — report

**Built 2026-12-22 by the implementer, on `proto/carousel-1`,** from `4f1648ee6`, for the [plan](carousel-plan.md#prototype-p3) and [`repo:RD-222`](../decisions/RD-222.md) properties 6 and 14 to 16. It is provisional code for the owner's evaluation, and nothing here is accepted. **It returns to the architect too:** two of the plan's bounds aren't kept while the carousel scrolls ([below](#the-stop-condition-is-met-during-a-scroll)). At rest, and with a press, every bound is kept.

**The source:** `packages/material-x/src/carousel/`. **To run it,** from `packages/material-x`:

```sh
aube exec just docs-prepare
aube exec storybook dev --config-dir ../../.storybook -h 0.0.0.0 -p 6012 --exact-port --ci
```

The stories are under _Carousel (prototype P3)_.

## What the owner tries and judges

| Story | What to do | What to judge |
| --- | --- | --- |
| _Changing Items_ | Add after the first shown, remove the first and the second shown, hide and show Place 2, also during a scroll | How a new item opens, and the jump of a removed one, whose place is empty at first and then closes |
| _Few Changing Items_ | The same with two and three items | The same, where nothing scrolls |
| _Changing Width_ | The button between 412 and 600, and the draggable corner | The motion's speed and bounce, and whether the number of large items may change while he drags |
| _Changing Layout_ | `layout` and `largemaxwidth` | The same motion. A change to or from `uncontained` and `full-screen` has none |
| _Pressed Item_ | Press items in his own Firefox, with 10, 3 and 2 items | The press, and that no light strip is beside the picture |

**An item added before the first one shows nothing,** because the browser keeps the item that it snapped to, and the new one is out of view before it. _Add at the start_ shows that.

## The stop condition is met during a scroll

**1. The browser can jump by one item after a change during a scroll.** When the items change, the browser scrolls to keep the item that it snapped to, and P3 allows for that. But it can scroll a second time, later and at once, in one frame. Every gap stays 8, and all items jump together.

- **Chromium:** a change that comes while a wheel scroll settles at a stop. In 16 such changes the window presents a jump of 129 to 194px in 12. A change while the wheel still turns has none.
- **Firefox:** a change during a smooth scroll, which is also what an arrow key starts. The scroll ends at its old target, and the jump follows. The window presents 194px in most additions and removals, and up to 290px with a change of `layout`.
- **It isn't the component's.** A plain scroll container with snapping, without material-x, does the same: in Chromium in all of 10 wheel scrolls with each kind of change, and in Firefox in 6 or 7 of 10 smooth scrolls, once something lays the container out after the scroll ([reading](checks/p3-late-snap.txt), [probe](probes/late-snap.mjs)). In the carousel the motion itself lays it out.
- **WebKit** shows no such jump in the plain container.

P3 doesn't correct it. A correction would have the component scroll, or change the snapping during a scroll, and `RD-222` leaves both to the browser.

**2. In WebKit a gap is off by up to 8px while a scroll ends,** when the carousel gets wider during a smooth scroll: in 13 of 84 runs. Some items are drawn at the last scroll position but one, and the next frames are right. The table's single run of each case has it in two cases, by 6.02 and 7.06px. A scroll without a change has none in 20 runs. The boxes were read in headless WebKit, so whether it is ever presented isn't known. Its cause isn't known either.

## The readings of a rearrangement

[`p3.mjs`](probes/p3.mjs) runs 28 cases, two of them without a change, at rest, during a scroll by the wheel and during a smooth scroll: items added, removed, hidden and shown, 412 to 600 and back, `layout`, `largemaxwidth`, two to four items, right to left, and four changes during another one. In Chromium and Firefox it reads each frame that a window presents on Xvfb, and in all three the boxes in each frame ([reading](checks/p3-frames.txt)). The engines are Playwright's Chromium 158, Firefox 159 and WebKit 27.2.

| Engine | Read from | Greatest error of a gap, at rest | With the wheel | With a smooth scroll |
| --- | --- | --- | --- | --- |
| Chromium | the window | 1px | 1px | 1px |
| Firefox | the window | 1px | 1px | 1px |
| WebKit | the boxes | 0.03px | 0.05px | 7.06px (2, above) |

- **The gap beside a new item** opens from 0 to 8 with it. The place of a removed or hidden item is empty at first, by its width, and closes.
- **At rest no end jumps.** The motion starts at the places that were drawn. The greatest step in a frame that a window presents is 27px in Chromium and 32px in Firefox, which is the spring's speed. In WebKit it is up to 79px in the one run of each case, and 121px in one of 30 repeated runs. The frames of those runs that were looked at start from the old places, and the machine was busy, so a frame took longer.
- **During a scroll** the scroll's own step is added: 24px with the wheel here, and up to 89px with the smooth scroll. In Chromium the greatest presented step is 72px with the wheel and 171px with the smooth scroll, both with `largemaxwidth` from 200 to 120. In WebKit the greatest step of the boxes is 146px and 235px, where a smooth scroll without a change has 134. Those steps weren't followed further.
- **One more jump is the browser's:** in Firefox, 412 to 600 from the last item with the wheel, 228px. The scroll becomes shorter, and Firefox holds the scroll position and then jumps. A plain container does it too, by up to 460px. That probe isn't committed.
- **Two faults were found and repaired on the way,** and both would come back with other code. Chromium sometimes starts an animation just after the frame that draws it first, and `Spring` in `@ydinjs/core` has no backwards fill, so the items were at their new places for one frame. P3 sets the fill on its two springs, and then 80 runs, and 30 more on the final source, had no such frame. In WebKit a new animation of a scroll timeline has no effect in its first frame, and an inline style on the same element wins over an animation while a second animation runs there. So an item has one animation, whose styles stay for that frame alone.

## The press

| Reading | Chromium, window | Firefox, window | WebKit, boxes |
| --- | --- | --- | --- |
| At rest, on each of three shown items | 186, 122, 56 become 182, 130, 52 with the second pressed, and return | the same | the same |
| With two and with three items | 186, 186 become 194, 182 with the first pressed, and return | the same | the same |
| By `Space` | as with the pointer | the same | the same |
| During a scroll, a resize, an addition and a removal | wider by 8px, and it returns | the same | the same |
| Greatest error of a gap | 1px | 1px | 0.03px |
| Bare beside the picture | 0px | 0px | 0px |

Each press gave one click. The presses are in [the same reading](checks/p3-frames.txt).

## P1's and P2's readings again

[`p1.mjs`](probes/p1.mjs), [`p2.mjs`](probes/p2.mjs) and [`p3-more.mjs`](probes/p3-more.mjs) in the three engines, and [`presented-scroll.mjs`](probes/presented-scroll.mjs) and [`presented-hover.mjs`](probes/presented-hover.mjs) in Firefox ([reading](checks/p3-elements.txt)). **Every reading that P2 passed, P3 passes.**

- **P2 and P3 are the same to the pixel,** with a focused and with a hovered item at each edge, in the three engines. P2's source ran beside P3's for that.
- **A scroll in Firefox's window:** none of 316 frames is more than 3px off, no end moves back, and nothing is missing. No item is blank in 100 changes of the hovered item, and the control finds the frames that a page hides.
- **Focus on an item that is removed or hidden** goes to the page's `body`, in the three engines, and the arrow keys do nothing then. The carousel stays where it is, and `Tab` from before it enters it again: at its first item in Chromium and WebKit, and at the carousel itself in Firefox.
- **Reduced motion:** after a change, each box is on its cell from the first frame on. A press is at its full width in its first frame.

## Cost and size

**A frame with 100 items while they move, in Chromium** ([`p3-more.mjs`](probes/p3-more.mjs)) ([reading](checks/p3-cost.txt)):

| Script, style and layout | First frame of the change | Each next frame | Each next frame, with a scroll | A scroll alone |
| --- | --- | --- | --- | --- |
| 100 items | 50ms | 6.5ms | 10.6ms | 5.8ms |
| 100 items, processor 4x slower | 205ms | 16ms, 24ms apart | 30ms, 28ms apart | 16ms |
| 10 items | 14ms | 4.2ms | 5.0ms | 3.4ms |
| 10 items, processor 4x slower | 36ms | 8.6ms | 15.8ms | 5.0ms |

**These are from a quiet machine, and from before the last change of the source,** which put an item's two animations into one. The final source was read only while other work loaded the machine. There the first frame with 100 items took 79 to 339ms, and each next one 14 to 36ms. Those four runs differ too much from each other to say whether the last change costs anything.

**Size, Brotli bytes.** The third column is a build made for this reading alone, before the last changes of the source, so the difference is approximate. The items' growth over P2 is the press with `Spring`.

| Entry                  | P2 as it is | P3 without the rearrangement | P3   |
| ---------------------- | ----------- | ---------------------------- | ---- |
| `carousel`             | 4753        | 4638                         | 6881 |
| `carousel-item`        | 2007        | 3085                         | 3186 |
| `carousel-button-item` | 4416        | 5843                         | 5950 |
| `carousel-link-item`   | 4660        | 6080                         | 6176 |

The rearrangement costs about 2240 bytes in the carousel, and about 100 in an item.

## How it is built, for the architect

1. **The motion runs without script in a frame.** Two springs on the carousel's slot move two registered numbers that the items inherit. An item's keyframes hold how far it is from its new place, and how fast it moved, at each stop. A damped spring is linear, so the visible box is at the first times one number plus the second times the other. That keeps the gaps, follows the scroll, and lets a change during a motion go on from the same place with the same speed.
2. **A `scroll` listener is back.** It places nothing. It keeps the position that was drawn last, from which a change computes the old places. Property 14 rules out only one that places an item.
3. **An item inherits `--_rearrange` and `--_rearrange-speed`,** two more private properties of the carousel. `tests/private-properties.browser.test.ts` has a row for them.
4. **Equally wide items are placed by an animation too,** on the document's timeline, so that the press and the motion work without a scroll.
5. **`Spring`'s missing backwards fill** can show the end value for a frame in Chromium in every component that uses it. This branch doesn't change `@ydinjs/core`.
6. **What P3 chose where the decision is silent:** a new order of the same items has no motion, and neither has a change that replaces all of them.

## Known defects and missing parts

- The two under the stop condition, and Firefox's jump at the last item when the carousel gets wider.
- **The picture and the label don't move.** The picture's size, and the widths at which the label fades, are the new arrangement's at once. It shows most between `multi-browse` and `hero`, whose large items are 186 and 316 wide.
- The first frame of a change with 100 items is long, above.
- `tests/private-properties.browser.test.ts` fails for `mx-carousel`, by `--_cell-width` and `--_end-space`, and for `mx-floating-toolbar`, as with P2. `tests/reduced-motion.node.test.ts` passes.
- As with P2, there are no component tests and no `.mdx` page, and forced colors weren't looked at.
- No real device, touch, screen reader, real Safari or Firefox with a GPU was read.

## The follow-up: fewer forced styles

**Built 2026-12-23,** from `44ce719a8`, for the [plan](carousel-plan.md#p3s-follow-up) and `RD-222` property 17. The sections above are of P3 before it. `spring.ts` and `press.ts` are those of `2ceb32232`, the branch of #1030's unit. The carousel starts its two springs in one `startTogether`, waits for their `animation`, and sets no fill. A change of `layout` or `largemaxwidth` arranges the items, and chooses no tab stop and tells no neighbour.

**To run it,** from `packages/material-x`: `aube exec just docs-dev`, on port 6006. Storybook serves `@ydinjs/core` from its built files, which git ignores. In a new checkout, or after another branch was built there, run `aube exec just build` in `packages/core` first.

**What the owner tries:** _Carousel (prototype P3)_, _Changing Layout_, in his Firefox. He presses the buttons for the layouts and for `largemaxwidth`, and judges the freeze after the click. _Changing Items_ and _Changing Width_ have the same motion. If the freeze is still there, he records one click with Firefox's profiler, and the profile goes to the architect.

| Forced styles in Chromium                                  | Before | After |
| ---------------------------------------------------------- | ------ | ----- |
| `layout` between two arranged layouts, and `largemaxwidth` | 5      | 1     |
| `layout` to and from `uncontained`                         | 1      | 0     |
| An item removed or hidden                                  | 5      | 2     |
| An item moved to the start                                 | 2      | 2     |
| `pointerdown`, with the ripple's two                       | 5      | 3     |
| `pointerup`                                                | 3      | 1     |
| `click`, the ripple's                                      | 1      | 1     |

- **The motion is the same.** With the springs held at set times, no drawn box differs between the two sources, in the three engines ([reading](checks/p3-fewer-styles.txt), [probe](probes/drawn-boxes.mjs)).
- **`p1.mjs` and `p2.mjs` read what they read before,** in the three engines, but for one width of 129.4 in place of 129.5px in WebKit. The greatest step in a frame, which `p1.mjs` prints too, wasn't compared.
- **`p3.mjs` ran on a busy machine,** at a load average of about 60 on 12 threads, so its frames are further apart and its steps greater than in P3's reading: up to 68px at rest in Chromium, 191px in Firefox and 131px in WebKit ([reading](checks/p3-fewer-styles-frames.txt)). The presses are the same, but for WebKit's during an addition: there the press met the new item, and not the one after it, and the new item got wider by 8px as it should. That the pointer came at another moment of the motion is inferred. The source before and after, run in turns under that load, differ in no clear way. In Firefox the greatest presented step was 89px before and 128px after, with medians of 51 and 54px in the same case. A presented gap that is off by 6px was read once with each source.
- **WebKit's gap during a smooth scroll** (2, above) is off by up to 8.16px with both, in 7 of 57 runs before and 12 of 57 after. That is too few to say whether it became more frequent.
- **One change forces style three times, and property 17 allows two:** an item is removed while the item beside it is held pressed ([probe](probes/pressed-change.mjs)). Which call adds it wasn't followed. It isn't in the plan's list of readings, and nothing was changed for it.
- **The rows of the press** in the button, the group, the list and the switch pass in Chromium, and so do the rows of `Spring` from #1030's branch, which aren't copied here.
- **Whether the freeze is gone isn't known.** Only the owner's Firefox shows it.
