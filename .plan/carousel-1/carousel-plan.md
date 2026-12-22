# `mx-carousel` and its items — plan

**Status: planned 2026-12-22 by the architect, on `material-x/carousel-1`,** for #938, a member of epic #420, from `origin/main` at `a016182f9`. The decision is [`repo:RD-222`](../decisions/RD-222.md). This plan restates none of its properties, and the decision governs where the two differ. Size: large.

**What comes next:** the implementer builds [prototype P1](#prototype-p1), and the owner tries it. P1 doesn't wait for #900. The production unit does, for its units 1 to 7, and for #682 and #883.

## Inputs

`repo:RD-20`, `RD-78`, `RD-81`, `RD-120`, `RD-125`, `RD-126`, `RD-194` and `RD-210`; `RD-203` to `RD-209` on `material-x/owner-review-1` at `ece26da81`; `src/card/`, `src/list/`, `src/tabs/` and `useRovingTabindex` at `a016182f9`; the spec copy's `components/carousel` (release `2026-12-01_23-50-07`) with its images and ten of its videos, and `foundations/desktop` with its carousel video; the token set `md.comp.carousel-item`.

## Readings

1. **The tokens** are one set for the item: container, state layers, elevation, focus indicator, disabled and an outline. None gives a width, a padding or a gap. Those are the page's measurement tables.
2. **The compact redlines:** in a room of 380, multi-browse is 188, 120 and 56 wide, hero 316 and 56, and center-aligned hero 56, 252 and 56. `RD-222` property 4 gives 186, 122 and 56, and the other two exactly.
3. **The page names no default for a large item's greatest width,** only that it is customizable. 200 and 560 are the architect's, from the compact redlines, for the owner to judge in P1.
4. **The videos show what the text doesn't.** At the end of the scroll a multi-browse carousel goes from large, medium, small to small, medium, large (_Reduced motion_, the first video, at 1.5s). A leaving item is cut straight at the container's padding (_Scrolling_ and _Multi-browse_). A label fades as its item narrows (_Scrolling_, at 2.4s and 2.8s). A pressed item gets a few pixels wider, and its neighbours give way (_Touch_, at 2.25s).
5. **The page contradicts itself twice:** on previous and next buttons, which is `RD-222`'s Q1, and on `Tab`, which its property 9 settles.
6. **The page asks for a _Show all_ button** near a carousel on a page that scrolls vertically. It belongs to the page, and the documentation shows it.

## Readings of the probes

Made 2026-12-22 with Playwright's Chromium 158, Firefox 159 and WebKit 27.2, headless, one at a time. [`carousel.js`](probes/carousel.js) is a stand-in for the design with no material-x code.

7. **Support:** scroll-driven animations and `ScrollTimeline` are in the three engines ([reading](checks/supports.txt)). `scrollsnapchange` is in Chromium only, so nothing here uses it.
8. **Geometry:** seven cases, with 2 to 12 items, 412 and 1000 wide, one of them right to left. Every stop snaps, and the greatest error is 0.02px ([reading](checks/geometry.txt)).
9. **The start:** Firefox starts at the third item when neither the cells' size nor the padding has a value before the first arrangement. It keeps the item that it snapped to then. A value for either one repairs it, and the other two engines start at the first item in each case ([reading](checks/start.txt)).
10. **Focus:** `focus()` alone leaves an item medium or small in the three engines, because the browser brings only its cell into view. `focus({ preventScroll: true })` with a scroll to the item's own stop makes it large in each ([reading](checks/behaviour.txt)).
11. **Firefox makes the scroll container a tab stop** before its items. `tabindex="-1"` on it removes that, and with `tabindex="0"` and no focusable item the arrow keys scroll it, in the three engines ([behaviour](checks/behaviour.txt), [container query](checks/container-query.txt)).
12. **A resize** from 412 to 600, 1000 and back keeps the first large item, in the three engines ([reading](checks/behaviour.txt)).
13. **A page's `@container` rule** on slotted text follows the item's width at rest and between stops, in the three engines ([reading](checks/container-query.txt)).
14. **Reduced motion** needs no script: the places are multiplied by a custom property that the media query sets to 0, and a change of the preference applies at once ([reading](checks/reduced-motion.txt)).

**Not read:** a real device, real Safari, touch, a frame drawn while the main thread is blocked, a screen reader, and items added or removed while the carousel is scrolled.

## Design

- **The files:** `src/carousel/` with the four entries, their templates, `hooks/`, `styles/`, `carousel.mdx` and `carousel.stories.tsx`, and the entries' lines in `files.json` and `react.ts`.
- **The cells.** The carousel lays its slot out as a grid whose columns are the large width, so an item's host is a cell that never moves within the content, and is the snap area. The item's native element, or the plain item's box, is placed inside the cell. The carousel writes nothing on an item.
- **The end padding** is the room less the large places, so that the last stop is where the last item is large.
- **The places** are keyframes on one `ScrollTimeline` of the host, one for each stop near the item. They animate layout properties only. A transform beside them can run on another thread than the width, and the gaps would open.
- **The arrangement** runs again when the host's size, `layout`, `large-max-width` or the items change. The cells and the padding have a size before the first one (reading 9).
- **`useRovingTabindex`** serves property 9. If unit 8 of #900 has merged, it takes its items from the carousel.

## Prototype P1

**Name: _Carousel prototype P1_. Recipient: an implementer.** It is an [architecture prototype](../../.agents/docs/agent-workflow.md#architecture-prototypes): provisional source at its normal paths, committed and pushed in the worktree that the coordinator assigns, suggested as `proto/carousel-1` from this branch, and then a stop. It is needed because the motion is the component, only the page's videos specify it, and no headless run shows whether it is smooth.

**It builds** `RD-222` properties 1 to 14 on `main`'s present parent and child mechanism, without `ChildContext`.

**Its stories:**

- each layout with ten items, in a container that the owner can resize, and right to left;
- `uncontained` with items of 16:9, 9:16, 1:1 and 3:4;
- two, three and a hundred items;
- a title and a second line that a page's `@container` rule changes;
- items as links, as buttons, one disabled, and plain;
- a hero with a page's buttons below it (Q1 (a)) beside one with buttons over it (Q1 (b));
- a switch that keeps the main thread busy for 200ms at a time;
- a switch between the real width and the mask, which only P1 has.

**Its report reads,** in the three engines where the question is about engines: the frames of a scroll while the main thread is busy, items added and removed before and after the first large one, the four entries' size, and each choice that `RD-222` leaves open.

**What the owner judges:** whether the scroll is smooth in his browsers and on a phone; the default widths; the cut at the padding; the fading label; whether a page needs more than the platform's API for the position; and whether a pressed item should widen (reading 4), which P1 shows as a variant and `RD-222` doesn't require yet.

**It stops and returns to the architect** if a real browser shows the gaps opening or the items shaking during a scroll.

## Production

Its rows are completed after P1. These follow from `RD-222` whatever P1 changes in the look:

| Row | What it reads | Fails when |
| --- | --- | --- |
| C1 | Each stop's places and widths, for each arranged layout, at two widths, in both directions | the end keeps the first arrangement |
| C2 | A quarter, half and three quarters between two stops: linear places, gaps of 8 | the width and the place use different timelines |
| C3 | Two and three items; one that is added, removed or hidden | the arrangement counts places without items |
| C4 | The first item is large after the first arrangement | the cells and the padding have no size before it |
| C5 | A resize keeps the first large item | the scroll position is kept in pixels |
| C6 | One tab stop, arrows, `Home`, `End`, `Tab` out; the focused item is large; a press scrolls nothing | `focus()` alone brings the item into view |
| C7 | The host's `tabindex` with interactive items, with plain items, and with the page's own | the default is always `-1` |
| C8 | Reduced motion: equal widths, the last item in view, and a change of the preference | the animation ignores the preference |
| C9 | The `list`, the `listitem` and the names, with a label that has faded | the label leaves the tree when it fades |
| C10 | The set's tokens in each state, and the focus indicator uncut at the first and the last item | the cut has no room for the indicator |

C4's witness runs in Firefox, which alone shows it. The suites that list every element take the four. The visual rows are each layout at a stop and between two, right to left, and in forced colors, and the pull request opens with `record-baselines`. The unit asks for a feature proof.

**The documentation** shows `aria-label` on the carousel, _Show all_, the buttons of Q1's answer, a label that adapts, `uncontained` with snapping, and the block size that the page gives.

## Not built

Pagination dots, autoplay, an endless loop, a drag with the mouse, centred layouts other than the hero, the outlined item, and a label that is abbreviated on a small item.
