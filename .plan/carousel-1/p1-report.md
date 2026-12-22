# Carousel prototype P1 — report

**Built 2026-12-22 by the implementer, on `proto/carousel-1`,** from `8c873cb00`, for the [plan](carousel-plan.md#prototype-p1) and [`repo:RD-222`](../decisions/RD-222.md). It is provisional code for the owner's evaluation, and nothing here is accepted. **It returns to the architect first:** the items shake in Firefox, which is the plan's stop condition ([below](#the-stop-condition-is-met-in-firefox)).

**The source:** `packages/material-x/src/carousel/`, with the four entries in `files.json`, `package.json` and `src/react.ts`. **To run it,** from `packages/material-x`:

```sh
aube exec just docs-prepare
aube exec storybook dev --config-dir ../../.storybook -h 0.0.0.0 -p 6007 --ci
```

The stories are under _Carousel (prototype P1)_.

## The stop condition is met in Firefox

[`p1-frames.mjs`](probes/p1-frames.mjs) records the frames that each engine paints during a scroll, and checks each item's width against its place ([reading](checks/p1-frames.txt)). The scroll is 900px in about 1.5s, in `multi-browse` at 412px. The engines are Playwright's headless Chromium 158, Firefox 159 and WebKit 27.2.

| Engine | Main thread | Items off their place by more than 3px | Greatest error | An end moves back against the scroll |
| --- | --- | --- | --- | --- |
| Chromium, wheel and touch | idle, busy | no frame | 0.7px | never |
| Firefox, wheel | idle | 34 of 78 frames | 7.3px | 14 times, by up to 7px |
| Firefox, wheel | busy | 47 of 154 frames | 7.3px | 52 times, by up to 8px |
| WebKit, wheel | idle, busy | no frame | 2.2px | once, by 2px |

- **What it is:** in the wrong Firefox frames, the items have moved as one piece, with the widths of an earlier position. That fits a compositor that scrolls ahead of the main thread, which computes the widths. The cause is inferred from the frames, not read in Firefox's source.
- **The gaps stay 8,** within the recording's 2px. What shakes is an item's end and its width.
- **The mask isn't a remedy.** In Firefox its items are off by up to 4.6px, and its gaps go from 7 to 14px. Its ends move back only while the main thread is busy.
- **While the main thread is busy,** Chromium paints fewer frames with a wheel, 40 in place of 104, and each is right.
- **Not read:** Firefox with a display and a GPU, Firefox on Android, and Safari. Playwright's WebKit on Linux doesn't scroll as Safari does, so its row says little about Safari.

## Other readings

[`p1.mjs`](probes/p1.mjs) reads the elements in the stories, and the three engines agree unless a line says otherwise ([reading](checks/p1-elements.txt)).

- **Geometry:** the greatest gap error at each quarter between two stops is 0.03px, in the three arranged layouts, in both directions, and at 1000px. Each starts at its first item, and each stop rests.
- **Items added and removed** on both sides of the first large one, and a resize to 600, 1000 and 412.5: the first large item stays. No code does it. The browser's snapping does.
- **Keys:** the arrows, `Home` and `End` bring the focused item to a large place, smoothly, and a press scrolls nothing.
- **Pointer:** the item under the pointer is the one that is drawn there, at every stop.
- **Touch, Chromium only, not committed as a check:** a swipe of 150px moves one item in each of the three layouts. A drag of 330px, more than one item's width, moves two in both hero layouts and three in `multi-browse`. So `scroll-snap-stop` doesn't hold a long drag to one item.
- **Size, Brotli:** `carousel` 4727 B, `carousel-item` 1894 B, `carousel-button-item` 4326 B, `carousel-link-item` 4572 B. The mask and the pressed variant are in these figures.

## For the architect

1. **`tabindex="-1"` on the carousel takes its items out of the tab order,** in the three engines, because they are slotted into its shadow tree. The plan's reading 11 and row C7 take it as the remedy for Firefox's extra tab stop. Its own [check](checks/container-query.txt) shows this as `first Tab: body`, with eight buttons in the carousel. P1 writes no `tabindex` while an item takes focus, and `0` otherwise. **So in Firefox the carousel is a tab stop before its items,** against `RD-222` property 10. `-moz-user-focus` doesn't remove it.
2. **`large-max-width` is an attribute without a property.** `vite-traits-plugin` refuses an accessor whose name has a hyphen, and no material-x element has an attribute of two words yet.
3. **The probe's hidden items stood 16 away,** so the gap at an edge grew during a scroll. P1 puts them 8 away, as property 6 asks, and they are still outside the cut.
4. **`tests/reduced-motion.node.test.ts` fails:** `repo:RD-153`'s row lists the sheets that may name the motion multiplier, and the carousel's sheet now does. The row isn't changed.
5. **The page's API for the position:** an item's own box is its cell and not what is drawn, so `getBoundingClientRect()` doesn't say which item is large. The Q1 story divides `scrollLeft` by the distance of two items.

## Choices that RD-222 leaves open

- The cut is a transparent inline border of the host, 11px wide, because a scroll container clips at its padding box. A page's own `border` replaces it.
- An `uncontained` item without a page's width is square. A page sets `inline-size` or `aspect-ratio` on the item.
- In the hero layouts, which have no medium item, the label starts to fade halfway between the large and the small width.
- In the hero layouts, the small items share the pixels that the whole large width leaves.
- The label has 16px of padding, and its color and font are the page's.

## Known defects and missing parts

- The pressed variant draws nothing in Firefox.
- Q1's (b) is drawn by the story, not by the carousel. Its buttons also stay after a press, because the page can't match visible focus inside the carousel's shadow trees.
- There are no component tests and no `.mdx` page. The browser suites that list every element don't have the four, and weren't run. Forced colors were written and not looked at.
- No real device, screen reader or real Safari was read.
