# `mx-carousel` and its items — plan

**Status: planned 2026-12-22 by the architect, on `material-x/carousel-1`,** for #938, a member of epic #420, from `origin/main` at `a016182f9`. The decision is [`repo:RD-222`](../decisions/RD-222.md). This plan restates none of its properties, and the decision governs where the two differ. Size: large.

**Revised 2026-12-22 by the architect,** on [P1's report](p1-report.md), read at `04871cee4`. P1 met its stop condition in Firefox, and `RD-222` is amended for it. What changed here is the design's cells and places, reading 11, the readings from 15 on, [prototype P2](#prototype-p2), and rows C7, C8 and C11 to C13.

**Revised again 2026-12-22 by the architect,** on [P2's report](p2-report.md), read at `3d7c76132`. Its blank item in Firefox is in the recordings alone, so P2 didn't meet its stop condition, its drawing stands, and there is no third prototype. What changed here is reading 15, readings 19 to 22, [P2's result](#prototype-p2), and the production unit's notes and row C14.

**Revised a third time 2026-12-22 by the architect,** on the owner's trial of P2, relayed by the coordinator. He likes it as a whole, and `RD-222` has his answers to Q1 and Q2. What changed here is readings 23 to 26, the design's last two items, [prototype P3](#prototype-p3), and the production unit's rows C15 to C17 with what follows them.

**Revised a fourth time 2026-12-22 by the architect,** on the owner's answer (c) to `RD-222`'s Q3. [Prototype P3](#prototype-p3) is no longer conditional, and it builds `RD-222` property 16. Reading 27 is new, and it corrects reading 21's conclusion: a spring alone doesn't make Firefox draw the press, so the design has two boxes now.

**Revised a fifth time 2026-12-23 by the architect,** on [P3's report](p3-report.md), read at `98550de0a`. Two of P3's bounds aren't kept during a scroll. Both are the browsers' doing, `RD-222` accepts them, and P3 stands. What changed here is readings 28 to 31, the design's last item, [P3's result](#prototype-p3), and the production unit's row C14, sizes, dependencies and documentation.

**Revised a sixth time 2026-12-23 by the architect,** on the owner's acceptance of P3, relayed by the coordinator, and on the freeze that he feels in Firefox after a press on a button that changes the carousel. `RD-222` has his answers, and its property 17 is new. What changed here is readings 32 and 33, the design's last item, [P3's result and its follow-up](#prototype-p3), and the production unit's rows C18 to C20 and its dependencies.

**Revised a seventh time 2026-12-24 by the architect,** on the owner's trial of [P3's follow-up](#p3s-follow-up), relayed by the coordinator, and on the three points that its report left. What changed here is readings 34 and 35, the follow-up's result, and in the [production unit](#production) its branch, its dependencies, row C20, rows C21 to C23 and one reading of the frames.

**Revised an eighth time 2026-12-26 by the architect,** on the coordinator's task to check the plan against `main` at `a07c4ddc2`, which is merged into this branch. What changed here is reading 36, the design's cells, tab stop and place, and in the [production unit](#production) its start, its branch, what differs from P3, rows C7, C20 and C24 to C28, the engines, the suites, [the site's page](#the-sites-page) and [what `main` changed](#what-main-changed-by-2026-12-26). [`repo:RD-256`](../decisions/RD-256.md) is new.

**Revised a ninth time 2026-12-26 by the architect,** on two questions of the implementer, relayed by the coordinator. The site's build opens its pages in print media, by [`repo:RD-257`](../decisions/RD-257.md), which is new, and [PL-4 reads the frame after its resize observers](#the-ruling-on-pl-4). Row C27 gained a witness, and row C29 is new. On the coordinator's next task of that day, `RD-222` gained property 18, on [a scroll before the upgrade](#a-scroll-before-the-upgrade), and row C30 is new.

**Revised a tenth time 2026-12-26 by the architect,** on the implementer's question about WebKit's gap in a change of `layout`, and on the coordinator's task to register what the ninth revision proposed. **The unit has a repair to make:** [the items stand still in WebKit during a rearrangement](#the-items-stand-still-in-webkit). Row C31 is new, `RD-222`'s cost of the gap has a new place and limit, the [reading of the frames](#production) is owed once more after the repair, and [the other elements that scroll](#a-scroll-before-the-upgrade) are #1173 and #1174.

**Revised an eleventh time 2026-12-28 by the architect,** on the four findings of the [feature proof](../reviews/carousel-1/feature-proof-claude.md), read at `a9e32a744` and relayed by the coordinator. What changed here is row C20, the sentences on C4's witness and on the visual rows, and one sentence of the documentation. Rows C32 to C35 are new, and so are [the answers and what the implementer owes](#the-feature-proofs-findings). No decision changes.

**Revised a twelfth time 2026-12-28 by the architect,** on recheck-2 of the [recheck](../reviews/carousel-1/feature-proof-recheck-claude.md), read at `cde55960d`, and on the coordinator's task to number the rows that have no number. Rows C36 to C39 are new, and so is [the ruling on a second key](#a-second-key-soon-after-the-first). `RD-222` doesn't change. [`repo:RD-267`](../decisions/RD-267.md) is new, on the one case that the repair of recheck-1 leaves, read at `8eba8d30e`.

**Revised a thirteenth time 2026-12-28 by the architect,** on the three findings of the [second recheck](../reviews/carousel-1/feature-proof-recheck-2-claude.md), read at `63d351c36` and relayed by the coordinator. Row C40 is new, and so are [the answers and what the implementer owes](#the-second-rechecks-findings). No decision changes.

**Revised a fourteenth time 2026-12-28 by the architect,** on the two findings of the [third recheck](../reviews/carousel-1/feature-proof-recheck-3-claude.md), read at `2c51e7859` and relayed by the coordinator. Row C41 is new, and so are [the answers and what the implementer owes](#the-third-rechecks-findings). `RD-222` property 4 is amended.

**Revised a fifteenth time 2026-12-28 by the architect,** on recheck-8 of the [fourth recheck](../reviews/carousel-1/feature-proof-recheck-4-claude.md), read at `4cceff039` and relayed by the coordinator. [The answer and what the implementer owes](#the-fourth-rechecks-finding) are new, and `RD-222` property 4 is amended in its words alone. No row changes.

**What comes next:** the merge of #1181. [The closure](#the-closure-of-the-units-findings) is accepted, and says what is owed afterwards. No question of the owner's is open.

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
11. **Firefox makes the scroll container a tab stop** before its items. `tabindex="-1"` on it removes that, but takes the items out of the tab order too, in the three engines: the [check](checks/container-query.txt) says `first Tab: body`. This plan first read it as a remedy, and it isn't one. With `tabindex="0"` and no focusable item the arrow keys scroll it, in the three engines ([behaviour](checks/behaviour.txt), [container query](checks/container-query.txt)).
12. **A resize** from 412 to 600, 1000 and back keeps the first large item, in the three engines ([reading](checks/behaviour.txt)).
13. **A page's `@container` rule** on slotted text follows the item's width at rest and between stops, in the three engines ([reading](checks/container-query.txt)).
14. **Reduced motion** needs no script: the places are multiplied by a custom property that the media query sets to 0, and a change of the preference applies at once ([reading](checks/reduced-motion.txt)).
15. **The shake in Firefox** comes from the box that the scroll moves. [`pinned.js`](probes/pinned.js) draws the box in its cell, as P1 does, and held still against the scroll. In Firefox the first has the shake that P1 has, and the second has none, with the main thread idle and busy ([reading](checks/pinned.txt)). Reading 20 has the same on the elements.
16. **An item that is far out of view** has to stand on its cell. In the stand-in's first form, which isn't committed, all of them stood at the carousel's edge, and `focus()` on the seventh item stopped at the second. On its cell, `focus()` alone brings an item at least as near as P1's drawing does.
17. **Reduced motion shortens the scroll,** because the end space has no width then. A box that is held still has to add the part of that space that has passed, or the last item stops before the end. With it, each box is on its cell over the whole scroll, within 0.02px, in the three engines.
18. **While the main thread is busy, Chromium's recording sometimes shows an earlier position again,** with either drawing, in about half of the scrolls. Each frame is right in itself. The cause wasn't read, and it may be the recording's.
19. **A recording of headless Firefox shows frames that Firefox doesn't present.** While the pointer goes from item to item, the content of a scroll container is missing from some frames: one or two items with P2's drawing, all of them with P1's, and all three buttons of a plain page without material-x. Without the hover's shadow, or without its state layer, it is still there. A plain page that doesn't scroll has none, and neither have Chromium and WebKit ([reading](checks/recorded-frames.txt)). With a window on Xvfb, whose framebuffer has only what is presented, neither drawing has one ([reading](checks/presented-frames.txt)). So a headless recording of Firefox is no evidence that something is missing. The torn pieces in P2's report are of the same kind, by their look.
20. **The shake is real, and P2 hasn't got it.** In that framebuffer, 1251 of P1's 2191 frames of a scroll are more than 3px off, and none of P2's 1334 ([reading](checks/presented-frames.txt)). With the wheel sent without waiting for a busy page, P1 is up to 65px off and parts of items are missing, and P2 is at most 1px off.
21. **Firefox draws a pressed item's width when script moves the value,** and not when a CSS transition does, whether the transition is on the host or on the box ([reading](checks/presented-frames.txt)). The box's own measures don't change either, so it isn't only the painting.
22. **The cut takes nothing of a hovered item's shadow.** Its widest layer has a blur of 2px and no offset along the carousel's axis, and the cut leaves 5px.
23. **The light strip beside a pressed item's picture** is the item's background. The picture is 186px wide in a box of 194, so 4px are bare at each side, in the three engines. Only a large item shows it, because the picture is wider than every other box. With the picture at least as wide as the box, nothing is bare, and at rest nothing changes ([reading](checks/p2-owner.txt), [image](checks/p2-pressed-strip.png)).
24. **Material's video of a tap** makes the tapped item 10dp wider at its peak, 5 at each side. Both neighbours give way by as much, the gaps stay 8, and the row's outer ends stay ([reading](checks/touch-video.txt)). It shows a tap of the middle item only.
25. **A busy page:** the frames that an arranged carousel, an uncontained one and a plain scroll container draw during a scroll are about the same in number, in Chromium and in Firefox ([reading](checks/p2-owner.txt)). `RD-222`'s first cost has the numbers.
26. **A rearrangement that script moves** from the old places to the new ones works on P2's keyframes at rest, in the three engines. During a scroll a gap opens by up to 17px, because the probe takes the difference of the two places once, and it isn't the same at another scroll position ([reading](checks/p2-owner.txt)). A place read from the element straight after the arrangement is wrong, because the new animation has no effect before its first frame. Both places can be computed from the two arrangements and the scroll position.
27. **Keyframes that read a custom property don't follow it in Firefox** while a CSS transition or a Web Animation moves it, whichever element it moves on. WebKit has the same when it moves on the box that the keyframes place. Script that writes the value in each frame is followed, which is why reading 21 looked settled. A box inside the placed one, whose sheet reads the value, is right in the three engines, at rest and during a scroll ([reading](checks/spring-value.txt)).
28. **The late jump is the browser's.** After a change of the items during a scroll, the browser scrolls a second time, at once, to the item that it kept. A plain scroll container has the same jump ([reading](checks/p3-late-snap.txt)), and P3's report has its sizes. The scroll ends at the right item.
29. **WebKit's gap of 8px comes with a change of the hovered item.** In the wrong frame the scroll has ended. The two items whose hover changes have a new opacity transition and stand at the scroll's last position, and the others stand at the one before, though each animation already gives the last position's progress. The next frame is right. With the pointer over the carousel, 3 of 24 runs have it, and with the pointer outside it none of 24 ([reading](checks/p3-webkit-gap.txt), [probe](probes/webkit-gap.mjs)). That WebKit restyles the other items a frame late is inferred from this.
30. **`Spring` shows its end for a frame in Chromium** when its animation starts later than the frame that is drawn. In P3 without its fill, 4 of 30 rearrangements during a scroll have it, and none with the fill or at rest ([reading](checks/p3-spring-fill.txt), [probe](probes/spring-fill.mjs)). `Spring` alone has it too, when something scrolls and an opacity transition starts with it, as a press does (#1008).
31. **A rearrangement needs no script in a frame.** A damped spring is linear, so two registered numbers, moved by two springs, give every item's way from its old place and its old speed. P3's report has the design.
32. **A change of the layout forces style five times in P3** (`RD-222`, _Forced styles_), and a press's springs three times. With the changes of the follow-up it is once each, and no drawn box differs, in the three engines ([reading](checks/p3-forced-styles.txt), [probe](probes/carousel-styles.mjs), with its [stand-in](probes/springs-together.mjs) for `startTogether`). The change of the layout to and from `uncontained` goes from one to none.
33. **The owner's trace of Brave** has the same five, in a task of 27.9ms ([reading](checks/p3-layout-time.txt)). It is of the development build, where React adds its own time.

34. **`useRovingTabindex` chooses the tab stop once more than the carousel asks,** because it reads the slot and the items' attributes itself. In the follow-up's source, a removal beside a pressed item forces style three times, an addition three times and five with a press, and the removal of the pressed item four times ([reading](checks/forced-style-callers.txt), [probe](probes/forced-style-callers.mjs)). With one choice after the change, and the neighbours' springs started with the rearrangement's, every removal, hiding and showing takes two. The removal of the pressed item, which has focus, still takes four: its press ends and the focus moves. An addition after the second item takes three, two of them in the one read of the scroll position, for a reason that wasn't followed. The planned source was emulated in Chromium by changing the served files, and its drawn boxes weren't compared.
35. **WebKit's gap in the follow-up's runs** came where it did before: the carousel gets wider during a smooth scroll, with the pointer over it. All 57 runs with each source are of that kind. 12 have the gap with the follow-up's source and 7 with the one before, and none of the 12 runs that also add an item has it with either. The two sources don't differ clearly (p = 0.31, Fisher's exact test).
36. **An animation on a scroll timeline never comes to rest.** Its `playState` is `running` at the start of the scroll, in the three engines, and the site's rest check in Chromium waits out its bound for it. `finish()`, which the tests' `settleAnimations()` calls, takes the box to its last stop, and the box no longer follows the scroll. A place that the box also has in its inline style, or in custom properties that its sheet reads, changes nothing that the animation draws ([reading](checks/rest.txt), [probe](probes/rest.mjs)).

**Not read:** the site's build with a carousel on a page, and the site's tile with `zoom` around one; whether a frame is lost in the owner's Firefox at a change, and that the forced styles are why; the carousel in a build without React's development mode; how often Firefox and WebKit compute the style; the forced styles of a change of the carousel's width; Firefox drawing with a GPU, or any build of it but Playwright's; a real device, real Safari, touch in Firefox or WebKit, a screen reader, whether Safari presents reading 29's frame, and a rearrangement or a press while the main thread is busy.

## Design

- **The files:** `src/carousel/` with the four entries, their templates, `hooks/`, `styles/`, `carousel.mdx` and `carousel.stories.tsx`, and the entries' lines in `files.json` and `react.ts`.
- **The cells.** The carousel lays its slot out as a grid whose columns are the large width, so an item's host is a cell that never moves within the content, and is the snap area. The carousel writes no attribute or style on an item: what it tells one goes through the `ChildContext`.
- **The box is held still against the scroll,** in the three arranged layouts. The host has no `position`, so an absolutely positioned track in its shadow tree spans the carousel's whole slot, which has one. In the track, a sticky element without a width stays at the inline padding, and the item's native element, or the plain item's box, is placed in it. The host and the track take no pointer. In `uncontained` and `full-screen` the box fills its cell, and the scroll moves it.
- **The end padding** is the room less the large places, so that the last stop is where the last item is large.
- **The places** are keyframes on one `ScrollTimeline` of the host, one for each stop near the item. They animate layout properties only. A transform beside them can run on another thread than the width, and the gaps would open. Outside the stops near the item, the places are the cell's own (reading 16), and the multiplier's 0 gives the cell's place at every stop (reading 17). The item's own tree also has its present place, with the same multiplier, which each arrangement writes again and the animation covers (`RD-222` property 14, reading 36).
- **The arrangement** runs again when the host's size, `layout`, `largemaxwidth` or the items change. The cells and the padding have a size before the first one (reading 9).
- **`useRovingTabindex`** serves property 9. It takes its items from the carousel (`repo:RD-230`).
- **The content's width** is the greater of the large width and the box's (reading 23), in the sheet alone.
- **The press** adds to the place and the width that the keyframes give, as P2's variant does, through a value that the item's own `Spring` moves. The keyframes don't read it: they place a box around the visible one, and the sheet insets the visible box in it (reading 27). When all items are equally wide, P2 gives them no keyframes, so its variant does nothing there, and production has to widen them too.
- **The rearrangement** is P3's: two `Spring`s on the slot of the carousel, which has a box, move two registered numbers that the items inherit. Each item's keyframes hold its distance from the new place, and its speed, at each stop, and the sheet insets the visible box by them. Both start in one `startTogether` (`repo:RD-233`), and their `animation` says when the motion ends. A `scroll` listener keeps the position that was drawn last. Equally wide items are placed by an animation of the document's timeline, so that the press and the motion work without a scroll.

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

**It stops and returns to the architect** if a real browser shows the gaps opening or the items shaking during a scroll. **It did,** in Firefox.

## Prototype P2

**Name: _Carousel prototype P2_. Recipient: an implementer,** in slot `f`, on `proto/carousel-1`. It is P1 with the box held still against the scroll, committed and pushed, and then a stop, as P1 was.

**It changes in P1:**

- the drawing, as the [design](#design) has it. [`pinned.js`](probes/pinned.js) is a stand-in to read, not code to copy;
- `largemaxwidth`, an attribute with its property, in place of `large-max-width`;
- the carousel's sheet in the list of `tests/reduced-motion.node.test.ts`;
- the mask goes, with its switch. The switch now compares P2's drawing with P1's, so that the owner sees both on one page. Only P2 has it, and production doesn't.

**Its report reads,** one engine at a time:

- `p1-frames.mjs` on the elements, with both drawings, in the three engines. **P2's drawing has no frame more than 3px off, and no end moves back in Firefox and WebKit.** In Chromium, reading 18 applies;
- `p1.mjs` again, with every reading that P1's drawing passed, and a browser's `focus()` and `scrollIntoView()` for an item that isn't shown;
- the focus indicator and the shadow of an item at each edge, which the cut and the track can clip;
- the four entries' size without the mask and the pressed variant;
- why the pressed variant draws nothing in Firefox, if the cause is quick to find. The variant stays a variant.

**What the owner judges** is P1's list, with the shake first: in his own Firefox, and on a phone if he can.

**It stops and returns to the architect** on a wrong frame of P2's drawing, or on a reading that P1 passed and P2 doesn't.

**Result:** built at `3d7c76132` ([report](p2-report.md)). It returned for a blank item in Firefox, which Firefox doesn't present (reading 19). It has no wrong frame (reading 20), and passes every reading that P1 passed. **It is ready for the owner as it is.** The pressed variant is judged in Chromium or Safari (reading 21). If he sees an item vanish, flash or shake in his own Firefox, the drawing returns to the architect, with the _Compositing_ line of his `about:support`.

**The owner tried it on 2026-12-22** and likes it as a whole. His four findings are readings 23, 25 and 26 and `RD-222`'s Q3.

## Prototype P3

**Name: _Carousel prototype P3_. Recipient: an implementer,** in slot `f`, on `proto/carousel-1`. It starts from the branch's head, and reads `RD-222` properties 6, 15 and 16. It is P2 with moving items, committed and pushed, and then a stop, as P2 was.

**It changes in P2:**

- **the rearrangement moves,** as `RD-222` property 16 has it, by `Spring` of `@ydinjs/core/utils/spring.js`. The difference between an item's old place and its new one is taken at the present scroll position in each frame, and both places are computed and not read from the element (reading 26). The visible box takes it inside the placed one (reading 27). The parent and child mechanism stays P1's, without `ChildContext`;
- **the two boxes,** as property 14 has them. The keyframes read no value of the press or of the rearrangement;
- **the press,** as property 15 has it, by `usePress` of `src/core/animations/press/`, on for every story, also with two and three items;
- **the content's width,** as property 6 has it;
- P1's drawing goes, with its switch and the _Two Drawings_ story.

**Its stories** keep _Changing Items_, with an item added and removed before, in and after the shown ones, and one that is hidden. A new one has a button that changes the carousel's width between 412 and 600, beside the corner that the owner drags, and one that changes `layout` and `largemaxwidth`.

**Its report reads,** one engine at a time, in what a window presents for Firefox and Chromium (reading 19):

- a change at rest, during a scroll, and during another change: **no gap between two shown items is off 8 by more than 1px, but for the one beside a new item, and no end jumps;**
- a press and its release in Firefox, at rest and during a scroll and a rearrangement;
- `p1.mjs` and `p2.mjs` again, with every reading that P2 passed, and focus on an item that is removed. Both name P2's stories, and `p2.mjs` compares pixels with P1's drawing, which goes: P3 compares with P2's readings and images in place of it;
- a frame's cost with 100 items while they move, and the four entries' size with and without the rearrangement.

**What the owner judges:** the motion's speed and its bounce, the opening of a new item, the jump of a removed one, whether the number of large items may change while he drags, and the press in his own Firefox.

**It stops and returns to the architect** on a gap or a jump that it can't keep within those bounds, or on a reading that P2 passed and P3 doesn't.

**Result:** built at `98550de0a` ([report](p3-report.md)). It returned for two bounds during a scroll:

- **The jump** (reading 28). The bound _no end jumps_ holds for the component's own motion, at rest and during a scroll. A second scroll of the browser is outside it, by `RD-222` property 16.
- **WebKit's gap** (reading 29). It is accepted, by `RD-222`'s costs.

**It is ready for the owner as it is,** and there is no P4. To his list above, P3's report adds one thing to judge: the picture and the label take their new size at once while the box still moves, which shows most between `multi-browse` and `hero`. If it disturbs him, the content's width takes the motion too, for more layout in each frame.

**The owner accepted it on 2026-12-23,** at `a419ce23f`. `RD-222` property 16 has his answers. The picture and the label keep taking their new size at once, so the content's width takes no motion.

### P3's follow-up

**Name: _Carousel prototype P3, fewer forced styles_. Recipient: an implementer,** in slot `f`, on `proto/carousel-1`, once the branch of #1030's unit is pushed. It lets the owner see whether the freeze goes away in his Firefox, which alone can show it. Nothing else about the prototype changes.

**It changes in P3,** for `RD-222` property 17:

- `spring.ts` and `press.ts` are taken as they are on the branch of #1030's unit, which also has #1008's repair. The branch isn't merged with `main`, whose parent and child mechanism is another one;
- `useRearrangement` starts its two springs in one `startTogether`, takes their `animation` in place of `getAnimations()`, and sets no fill;
- a change of `layout` or `largemaxwidth` arranges the items, and chooses no tab stop and tells no neighbour.

**Its report reads,** in Chromium, [`carousel-styles.mjs`](probes/carousel-styles.mjs) with `as-is` on the changed source: one forced style in each change of the layout and of `largemaxwidth`, at most two in a change of the items, one in a release's `pointerup`, and one more than the ripple's two in a press's `pointerdown`. And `p1.mjs`, `p2.mjs` and `p3.mjs` again, with every reading that P3 passed.

**What the owner judges:** the freeze after a click, in his Firefox. If it is still there, he records it with Firefox's profiler, and the profile goes to the architect. Property 17 stands either way.

**Result:** built at `f9e226a34` ([report](p3-report.md#the-follow-up-fewer-forced-styles)). **The owner tried it on 2026-12-24** in his Firefox: the freeze is gone. The prototype is finished, and nothing of it is built further.

## Production

**Name: _Carousel_. Recipient: an implementer.** It implements `RD-222` properties 1 to 17, from P3's source, without the parts that only the prototype has. It sets no fill on a `Spring`'s animation, because core's has it (#1016).

**It can start now.** What it waited for is on `main`, and it doesn't wait for #883 ([the open pull requests](#the-open-pull-requests)).

**Its branch is `material-x/carousel-1`,** which has P3's source and `main` at `a07c4ddc2`. The only conflict was `spring.ts`, and the branch has `main`'s `spring.ts` and `press.ts`. `proto/carousel-1` stays as it is.

**The branch doesn't typecheck, and that is expected.** P3's source is written against what `main` has since replaced, and the typecheck of `packages/material-x` reports about 28 errors in `src/carousel/`. The merge repaired none of them, because each is the unit's work:

| P3 uses | `main` has |
| --- | --- |
| `@ydinjs/core/parts.js` with `@withParts`, and `$ripple` | the include of `core/animations/ripple/ripple.tpl.html` in the item's template (`repo:RD-208`) |
| `Holder`, `useConnectionAnnouncement` and the `carouselItems` parts | `ChildContext` and `useChildContext` (`repo:RD-204`) |
| `useChildren` as a function that returns the items, with its joins in `carousel.ts` | `useChildren`, which returns an object. The array that its `get()` gives is the hook's own, so code that keeps it copies it |
| `useRovingTabindex` with `isItem` | the function that gives the items, as its second argument (`repo:RD-230`) |
| a `MutationObserver` on the items' `hidden` and `disabled` | the items' reports (`repo:RD-207`) |

The names are examples of what to look for. `mx-list` and `mx-tabs` are the closest components that are written the new way. In a slot whose built packages are old, the typecheck also reports errors outside the carousel, such as in `src/bottom-sheet/`: build core and drag first.

**What differs from P3's source,** besides the prototype's own parts:

- the children are a `ChildContext` (`repo:RD-204`), and P3's `carouselItems` parts go;
- an item reports `hidden` and `disabled` through its link, and the carousel observes no attribute of an item (`repo:RD-207`, `repo:RD-230` property 6). The reports of one task make one arrangement;
- `useRovingTabindex` takes the carousel's own items, so the check that an item is joined goes;
- the neighbours' springs start in the `startTogether` of the rearrangement, between the read of the scroll position and the first write of a place. The carousel's `animation` is read after it returns;
- the default `tabindex` of the host tells the page's own from the component's by who wrote it, and not by its value (`RD-222` property 10). `AttributeClaimer` of `@ydinjs/core` does that, and `useDefaultAttributes` alone doesn't, because it writes only at the connection and this default comes and goes with the items;
- an arranged item keeps its present place in its own tree. P3 has it there only until the animation has started, for WebKit. It goes when the carousel stops placing the item;
- the button and link items document `focus-visible` with `@cssstate`, as `mx-button-card` does;
- `settleAnimations()` in `packages/material-x/tests/browser.ts` leaves an animation on a scroll timeline alone (reading 36). Otherwise a test that calls it on a carousel reads the last stop, and the items no longer follow the scroll. `tests/settle-animations.browser.test.ts` gets a row for it;
- new text is in American English (`repo:RD-243`), and P3's words _neighbour_ and _centred_ go with it, in names, comments and stories. The check of #1146 reads `carousel.mdx`, the stories, the elements' JSDoc through the manifest, and the whole of `packages/site`, and it fails `lint` once #1146 is on `main`;
- `CONTRIBUTING.md`'s rules on hooks, names and observers, which are newer than P3, hold for the whole source.

| Row | What it reads | Fails when |
| --- | --- | --- |
| C1 | Each stop's places and widths, for each arranged layout, at two widths, in both directions | the end keeps the first arrangement |
| C2 | A quarter, half and three quarters between two stops: linear places, gaps of 8 | the width and the place use different timelines |
| C3 | Two and three items; one that is added, removed or hidden | the arrangement counts places without items |
| C4 | The first item is large after the first arrangement | the cells and the padding have no size before it |
| C5 | A resize keeps the first large item | the scroll position is kept in pixels |
| C6 | One tab stop, arrows, `Home`, `End`, `Tab` out; the focused item is large; a press scrolls nothing | `focus()` alone brings the item into view |
| C7 | The host's `tabindex` with interactive items, with plain items, and with the page's own, also when the page writes `0` over the component's `0` and an interactive item comes after it; `Tab` reaches an item | the host has `-1`, or `0` beside interactive items; the component knows its own value by comparing it |
| C8 | Reduced motion: equal widths, the last item in view at the end, each box on its cell along the scroll, and a change of the preference | the animation ignores the preference, or the places leave out the end space |
| C9 | The `list`, the `listitem` and the names, with a label that has faded | the label leaves the tree when it fades |
| C10 | The set's tokens in each state, and the focus indicator uncut at the first and the last item | the cut has no room for the indicator |
| C11 | In the arranged layouts, an item's box doesn't move when the carousel scrolls and its animation is held | the box is placed inside its cell |
| C12 | An item that isn't shown comes into view by `scrollIntoView()` and by the browser's own `focus()` | far items stand at the carousel's edge |
| C13 | `largemaxwidth` as an attribute and as a property, set, changed and removed | the arrangement doesn't run at its change |
| C14 | `tests/private-properties.browser.test.ts` for the four elements | the carousel reads a private property that its host doesn't declare |
| C15 | A pressed item's and its neighbours' places and widths, held and released: a button item by a pointer and by `Space`, a link item by a pointer; the first item, one between two others, and with all items equally wide. A plain and a disabled item change nothing | the keyframes read the press value, or items without keyframes don't widen |
| C16 | A pressed large item's content is at least as wide as its box, and as wide as the large width at rest | the content keeps the large width |
| C17 | Under reduced motion, a press changes the width at once | the press value ignores the preference |
| C18 | An item added, removed, hidden and shown, and a change of `layout`, of `largemaxwidth` and of the width that changes the numbers. With the springs held at 0, 60 and 160ms: at 0 each item is where it was drawn, a new one has no width, the gaps between the others are 8, and the stops are the new ones. A second change at 60ms starts where the items are. At the end each item is in its place | the motion starts at the new places or from rest, or the cells move with the drawing |
| C19 | Nothing moves at the first arrangement, under reduced motion, to and from `uncontained` and `full-screen`, for a new order of the same items, and when every item is replaced. A change of the width that keeps the numbers moves the items at once | every arrangement starts the springs |
| C20 | Chromium's count of style updates: at most one in the task that sets `layout` or `largemaxwidth`; at most two when an item is removed, hidden or shown, and when several are hidden in one task, each with no press and with the item beside it held pressed; at most two when an item that is itself held pressed is shown again; at most three when one is added between two others; at most four when the pressed and focused item is removed; and one in the `pointerup` of a pressed item between two others. The page has no other script that reads the style. No row reads a time | the springs start one after another, a neighbour's spring starts apart from the rearrangement's, `getAnimations()` is read, the tab stop is chosen twice, or a change of the layout chooses it. The witness of the tab stop needs a second call of the update that `useRovingTabindex` returns, in a later task, because it chooses once for each task |
| C21 | A scroll that ends between two stops comes to rest at a stop in the arranged layouts and in `full-screen`, and stays where it is in `uncontained`, until the page sets `scroll-snap-type` | the host has no snapping, or the page's own doesn't replace it |
| C22 | `full-screen` and `uncontained`: the paddings, the gaps, the page's own widths, and the arrow keys of the block axis in `full-screen` | the arrangement's cells or its axis stay after a change of `layout` |
| C23 | The label is opaque at the medium width and transparent at the small one, and no part of an item shows beyond the cut at a stop | the label's widths or the cut don't follow the arrangement |
| C24 | An arranged item whose animation is cancelled has the same place and width as before, at the start and after an arrangement at another stop, also under reduced motion. An item that the carousel no longer places has none of it | the place goes when the animation starts, or keeps the first arrangement |
| C25 | `:state(focus-visible)` of a button item and a link item, in the suite of `useFocusVisible` | the item doesn't connect the hook |
| C26 | The site's rest check on a page with an animation on a scroll timeline, made by a script and by a sheet, reports rest before its bound. A transition beside it is still waited for | the check counts every running animation, or leaves out every animation of a script |
| C27 | `/components/` and `/components/carousel/` draw the same with scripts off and before the upgrade as after it, at 599 and 1280, in the row that compares `/components/` and the Buttons page | an item has no place without its animation, an instance's width follows the window, or the build opens the page on screen (`RD-257`) |
| C28 | The tile's carousel is whole in its area at each width that the row reads | the instance is wider than the narrowest tile |
| C29 | PL-4 of the site's snapshot on `/components/` at 800 and 1280: no item's cell and no box that an item draws differs from before the upgrade in the first frame, once its resize observers have run, with the carousel or its items defined first | the carousel arranges its items one frame after its observer's delivery |
| C30 | A prerendered carousel that is scrolled to a stop, or in `uncontained` to any position, before its definition has the same scroll position in the first frame after it, once that frame's resize observers have run, and 30 frames later. The items' visible boxes are then where they are after a scroll to that position on an upgraded page. In each of the five layouts, with the carousel or its items defined first | the position isn't read before the root is replaced, or is set before the first arrangement |
| C31 | A change of `layout` and one of the width that changes the numbers, with the springs held at 60ms, and then a scroll by a half and by one item. At each position the gaps between the items shown are 8, and each item is between its old place and its new one for that position | the keyframes of the placed box have a custom property, or the items' part in the motion doesn't follow the scroll |
| C32 | A button item, the only item that takes focus, is held by a pointer, hidden, and shown again before the release. While it is held, the items have C15's places for an item held between two others, and the host has no `tabindex`. After the release they have their places at rest | the return of a held item is taken for a press alone, so the carousel neither arranges its items nor chooses the tab stop |
| C33 | `scrollBy()` by three items from the first one comes to rest one item on in `hero`, `center-aligned-hero` and `full-screen`, and three items on in `multi-browse` | the items have no `scroll-snap-stop` |
| C34 | At the carousel's end, a wheel along its axis doesn't move the scroller around it, in `multi-browse` and in `full-screen`, by an engine condition not in Firefox. In every engine, the computed `overscroll-behavior` of each one's axis is `contain` | either `overscroll-behavior` is removed, each a mutation of its own |
| C35 | Under reduced motion, `End` from the first item has the carousel at its last stop in the next frame | the scroll to a focused item is smooth under reduced motion |
| C36 | Under a CSS `zoom` of 0.75, 1.5 and 2, a rearrangement starts each item where it does without the `zoom` | the numbers that move an item are registered as lengths (`repo:RD-265`) |
| C37 | At the same three zooms, a second rearrangement, 60ms into the first, moves the items on as it does without the `zoom` | as C36 |
| C38 | A key moves the focus on, and a second key moves it back before the page has seen the carousel scroll. The carousel comes to rest at the stop of the focused item, in both directions, by an arrow key and by `Home` | the scroll to a focused item is smooth also when the page reads the carousel at that item's stop |
| C39 | In forced colors, the label of a disabled item is painted in `GrayText`, in a button item and in a link item, disabled before and after it is drawn. The row reads the pixels, and the page gives the label no color (`repo:RD-267`) | the forced color is on the item's edge alone, on a button item's text alone, or on a link item's text alone, each a mutation of its own |
| C40 | In forced colors, the label at the medium width is opaque, at the default widths and with `largemaxwidth="70"`, and the label's place in the item is the same as without forced colors. The item's edge is painted over a picture that fills the item, in `CanvasText`, or in `GrayText` when it is disabled, in an arranged layout and in `full-screen`. The row reads the edge from the pixels | the edge is a border of the item's box, or an outline inside it, each a mutation of its own |
| C41 | With `largemaxwidth="70"`, in `multi-browse`, `hero` and `center-aligned-hero`, at each width of the carousel from 400 to 440: each large item is wider than each shown item that isn't large, its label is opaque at rest, and the number of large items doesn't fall from one width to the next. At 412px the three layouts have the same places without the attribute as before | the number of large items comes from the limit alone; the number comes from a comparison of the rounded widths |

**Engines** (`repo:RD-248`). The implementer runs the rows and the witnesses in Chromium, and the pull request's `verify` does too. Two witnesses run in Firefox instead, that file only: C15's by the keyframes, which Chromium doesn't show, and C4's, whose own row Chromium passes. C30's run in WebKit, that file only: Chromium finds its position again by snapping, and Firefox loses it in the arranged layouts alone. C31's by the keyframes also runs in WebKit, that file only, which alone shows it. C36's, C37's and C38's run in Firefox, that file only, which alone shows them. **The unit asks for a feature proof,** which runs the affected files in the three engines and repeats there the mutations of what engines do differently: scrolling and snapping (C1, C5, C6, C12, C21, C33 to C35, C38), the animation (C2, C11, C15, C18, C24, C31, C36, C37), the pointer (C32), forced colors (C39, C40), `Tab` and focus (C6, C7, C25) and the accessibility tree (C9). C20 reads Chromium's own count, so it has an engine condition.

C4's own row fails with its mutation in Firefox alone, so its witness runs there. In Chromium and WebKit the same mutation fails one row of C21 and two of C22, all of `uncontained`. C11 reads the cause of the shake in any engine, so no row records frames. For C14, the carousel's sheet declares `--_cell-width` and `--_end-space` as `initial` on its host, in the layer that the other sheets have for this, and the slot keeps the values that script writes. An item inherits three private properties of the carousel, `--_carousel-padding`, `--_rearrange` and `--_rearrange-speed` (`RD-222` property 14), and P3's entries for them in that suite's list stay. C15's failure by the keyframes shows in Firefox, and in WebKit when the value moves on the box itself, and its other one in every engine. The four entries' size is read against P3's: 6881, 3186, 5950 and 6176 bytes. The carousel's grows by `AttributeClaimer`, which P3 doesn't have. The [suites and lists](#the-lists-that-take-the-elements) that name every element take the four. The visual rows are each of the five layouts at the start, which is a stop, and between two stops; `multi-browse` from right to left between two stops; and a focused and a disabled item at the start, also in forced colors. That is 13 images. **Each image shows its carousel at the position that its row sets,** drawn by the running animation: every row of the file takes its screenshot with Playwright's animations allowed ([why](#the-feature-proofs-findings)). The pull request opens with `record-baselines`.

**One reading of the frames, by the implementer, on the final source:** [`p3.mjs`](probes/p3.mjs) on the production stories, one engine at a time, committed with the machine's load beside it. It needs no quiet machine, because it asks where a gap opens and not how often. **It returns to the architect** when a gap between two shown items is off 8 by more than 1px in two of ten runs of one case. Outside that is WebKit's accepted gap, whose place and limit are in `RD-222`'s costs. _(Amended 2026-12-26: this said that it is at most 8.5px, for one frame, in a change of the width during a smooth scroll with the pointer over the carousel.)_ **The committed reading is from before [the repair](#the-items-stand-still-in-webkit), so WebKit is read once more after it,** with the changes of `layout`. This is a probe's reading and no row, so CI doesn't run it.

**The documentation** shows `aria-label` on the carousel, _Show all_, the buttons of Q1's answer, a label that adapts, `uncontained` with snapping, the block size that the page gives, how a page reads the first large item, that a page styles an item's content and not its `position` or `transform`, that the items stand still while the page blocks its main thread, that a page changes the items after `scrollend` when it can, because the browser can jump by an item otherwise, and that it moves the focus before it removes the focused item. It also says that `scrollBy()` moves `hero`, `center-aligned-hero` and `full-screen` by at most one item, and that `scrollTo()` and `scrollIntoView()` go any distance.

### The feature proof's findings

**Answered 2026-12-28 by the architect,** on the [feature proof](../reviews/carousel-1/feature-proof-claude.md) of `2e3ce025a`. The four findings are accepted. The facts that the answers rest on were read again, in the three engines but for the counts of styles, which only Chromium has ([output](checks/feature-proof-answers.txt), [probe](probes/feature-proof-answers.browser.test.ts.txt)). The screenshots are read from the review.

- **proof-1: repaired, with row C32.** `RD-222` needs no new property: 4, 10, 15 and 16 already ask for it, because an item that is shown is arranged and the tab stop is chosen, whether the item is held or not. While it is held it is wider, as any pressed item. Property 17 bounds the repair, so C20 has the case: a repair that tells the neighbors of the press at once, and then arranges the items, forces style three times. One that forces it twice was tried, and every behavior row of the carousel passes with it in Chromium. How it is made is the implementer's.
- **proof-2: the images are recorded again, from the running animation.** By default Playwright cancels an animation without a finite end before a screenshot, and one on a scroll timeline counts as one. The items then stand where they were arranged last, which is right for the component (`RD-222` property 14) and wrong for the image.
  - **All the file's rows allow animations,** and not the four alone. The images at the start are right today only because the carousel was arranged there, and so none of them would show a fault of the animation. A row that has springs brings them to rest first, as the states' rows do.
  - **Rejected: arranging the carousel again at the position,** so that the fallback is right there. The image would still not read the animation. **Rejected: animations allowed for the whole visual project.** That changes how the rows of every other component are taken, and three of them already have the option for themselves.
  - **`full-screen` owes an image at a stop.** It is what a visitor sees at rest: one item over the whole carousel, with square corners and nothing beside it. The image between two items doesn't show that.
- **proof-3: each of the three sentences owes a row,** C33, C34 and C35. A visitor notices each loss, and each can be read by what the carousel does.
  - **C33 reads the flick by `scrollBy()`.** No engine's driver makes a flick, but `scrollBy()` has a direction as a flick has, and the three engines stop it at the next item in the same way. So a page's own `scrollBy()` does that too, and the documentation says it.
  - **C34 has two reads,** as the rows of `mx-dialog` have, because Playwright's wheel in Firefox passes the end of any scroller (`repo:RD-12` property 5).
- **proof-4: the sentence was wrong,** and says now what each engine shows. It said _"C4's witness runs in Firefox, which alone shows it"_, and the paragraph _Engines_ said of C4 that Chromium doesn't show it.

#### What the implementer owes

1. **The repair of proof-1,** and nothing else in the component's source.
2. **Rows C32 to C35, and the new case of C20.** Each fails with its mutation, which joins [`witnesses.mjs`](probes/witnesses.mjs) and its [output](checks/production-witnesses.txt). C32's mutation is the source as it was. C20's new case fails when the neighbors are told of the press apart from the arrangement. C34 has two. All of them run in Chromium.
3. **The visual rows,** as [_Production_](#production) has them now: animations allowed in every row of `carousel.visual.browser.test.ts`, and the new row of `full-screen` at the start.
4. **The sentence on `scrollBy()`** in `carousel.mdx`, in the section _Scrolling_.
5. **The [report](implementation-report.md),** with these changes, and the checks of a unit's end.
6. **The label `record-baselines` on #1181, once everything is pushed,** after the check that [`test-architecture.md`](../../.agents/docs/test-architecture.md#what-screenshots-prove--and-dont) asks for. The workflow then updates #1182. Until its images are merged, `verify` fails on the 13 visual rows, and on nothing else.

**#1182 isn't merged before that.** Its recording at `f18869971` has the four wrong images.

**The recheck** reads the change in the three engines, with the mutations of C32 to C35, and inspects all 13 images, because each is recorded anew. It holds each against the position that its row sets, and no two of them are the same file.

**It returns to the architect** when an image still doesn't show its row's position with animations allowed, or when the repair can't keep C20's limit.

### A second key soon after the first

**Ruled 2026-12-28 by the architect,** on recheck-2 of the [recheck](../reviews/carousel-1/feature-proof-recheck-claude.md). **The finding is accepted, and this unit repairs it,** because one condition does it. `RD-222` properties 7 and 9 already ask for it, so no decision changes, and Firefox gets no named limit.

- **The property:** when the page reads the carousel at the stop of the item to bring into view, the scroll to that stop is made at once, and not smoothly. At rest it moves nothing. While an earlier scroll runs that the page hasn't seen yet, it ends that scroll at the stop. Every other scroll to a focused item stays as it is.
- **The reading** ([output](checks/second-key.txt)): in Firefox, 10 of 40 runs stop between two stops as the source is, and none of 40 with the condition ([probe](probes/second-key.browser.test.ts.txt)). With twelve carousels at once it is 60 of 240, and none of 240 with the condition made in the source ([probe](probes/second-key-row.browser.test.ts.txt)). There Chromium and WebKit have none of 240 each. The rows of `tests/carousel/` pass with it in the three engines, without the visual ones.
- **What a visitor sees of it:** the items go back at once by the way that the first scroll has made, instead of smoothly. In the runs that stopped off the stop, that way was 1 to 72px, and the longer ones came on a busy page.

**Rejected:**

- **A named limit in Firefox.** The focused item stays cut until the next scroll, and the repair is shorter than the sentence that would explain it. A text for Mozilla isn't needed for this unit either. The fault stays in any other scroller, and the review's reading has it.
- **A scroll to the read position at once before every smooth one.** It repairs the case too, but it would also stop a scroll that the page follows, and start the next one from rest.
- **One pixel aside and then a smooth scroll.** It works, and is a trick that needs its explanation.
- **The scroll one frame later.** It had no failure in 40 runs, but it depends on the page having seen the scroll by then, which nothing promises on a busy page.
- **A listener for `scrollend` that scrolls again.** It would repair the place after the visitor has seen it, with more code.

**The row on the focus indicator beside the first and the last item (C10)** focuses the second item and presses the key at once. **It waits until the carousel is at rest at the second item's stop, and presses the key then.** It reads the indicator, and C38 reads the second key, so C10 owes this also with the repair. No other row of `tests/carousel/` presses a key while a scroll to an item may be starting and then reads a position.

**C38's form.** One pair of keys shows the fault in about a quarter of the runs, so the row has twelve carousels at once, with the second key 8 to 41ms after the first. With the source as it was, 18 of 20 such runs have at least one carousel off its stop. **The row can't fail by the time alone:** a second key that comes late finds a scroll that the page has seen, which every engine turns back. So it waits for the places at rest, by a poll, and names no engine. Its mutation can pass by chance, in about one run of ten: run it up to three times, and record how many runs it took. Another form is welcome if it shows the mutation at least as often.

#### What the implementer owes after the recheck

1. **The repair,** in `useItemFocus.ts`, with a comment that says why. Nothing else in the source changes for it.
2. **Row C38,** and its mutation in [`witnesses.mjs`](probes/witnesses.mjs) with its output, in Firefox.
3. **The wait in C10's two rows,** as above.
4. **The numbers.** C36 and C37 are the six rows under a `zoom`, and C39 is the four rows on the label in forced colors, which are on the branch since `91b9289eb`. The rows' titles name them, as the others do. In `witnesses.mjs` the mutation `RD-265` becomes `C36`, which serves C37 too, and `GrayText-a` to `GrayText-c` become `C39a` to `C39c`. An output that is already committed keeps the old names, with one line that says which is which.
5. **The [report](implementation-report.md):** the repair, the reason why the row on the indicator failed once, the sentences that say that rows have no number, and `repo:RD-267` at the case that stays in forced colors. That case owes no code and no row.

He runs `tests/carousel/` in Chromium. **The recheck** reads C38 with its mutation, C10's two rows and `tests/carousel/` in the three engines.

**It returns to the architect** when C38 fails in an engine with the repair.

### The second recheck's findings

**Answered 2026-12-28 by the architect,** on the [second recheck](../reviews/carousel-1/feature-proof-recheck-2-claude.md) of `bb0fe1bcf`. The three findings are accepted, and this unit repairs all three.

- **recheck-3: repaired, with row C40, and no limit.** `repo:RD-123` properties 2 and 3 already ask for it: the label is opaque, and an item's content stays in its place. One change of the edge gives both.
  - **The cause is the border.** The item's box is the size container that the label fades by, and a border makes it 2px narrower. It also moves the label by 1px, and a page's own `@container` rules read the narrower width.
  - **The required property:** the edge changes neither the box's size nor its content's place, and is painted over the item's content.
  - **An edge drawn by a pseudo-element after the content does this,** in Chromium and Firefox ([output](checks/forced-edge.txt), [probe](probes/forced-edge.spec.browser.test.ts.txt)). Another form is welcome if C40 passes with it.
  - **Rejected: an outline inside the box,** which `mx-card` and `mx-fab` have. The item's visual is positioned, so a picture that fills the item hides the whole outline.
  - **Rejected: 2px more in the label's fade, in forced colors alone.** The label is then opaque, but its place and the page's `@container` rules stay wrong.
  - **Rejected: a named limit.** At the default widths nobody would see the loss, but `largemaxwidth` is the page's to set, and with a small one the text has half its contrast for a user who asked for more. The repair is about as long as the rule that it replaces.
- **recheck-4: repaired here, by the implementer,** because this unit adds the carousel to that row. **The row holds its sequences in the document in groups, and not all at once.** Each sequence still runs in one task and is read as before, and the limit stays at 60 seconds.
  - **The reading** ([output](checks/sequences-in-groups.txt)): in WebKit the row takes 56 to 58 seconds as it is, and 15 in groups of 60, at a load of about 20. The [row's plan](../parent-child-1/parent-child-plan.md#rows) allows it: it says that a row _may_ build every sequence in one document.
  - **Rejected: a limit of 120 seconds.** It would pass, but the queue would wait for about a minute that the row doesn't need, and its time would still follow the number of components that the document holds at once.
  - **No run of `verify` by hand is owed for it.** The recheck's estimate for GitHub's runner was 25 to 64 seconds, and the groups take about a quarter of the time.
- **recheck-5: both rows are written.** Each reads what a visitor would see, the review's [probe](../reviews/carousel-1/probes/recheck-2-rows.browser.test.ts.txt) has both cases, and a later change of `getShown` or of the pressed neighbors could otherwise lose either one.

**The limit that the recheck read beside them stands:** items in a slot that a style alone hides keep their places, as an item does that a style alone hides. It owes nothing.

#### What the implementer owes after the second recheck

1. **The edge of recheck-3,** in `styles/item/main.styles.css`. Nothing else in the component's source changes.
2. **Row C40, with its two mutations,** `C40a` for the border and `C40b` for the outline, in [`witnesses.mjs`](probes/witnesses.mjs) with their output. It takes the place of the row _should keep an edge on …_, which reads the border's computed style, and keeps its three kinds of item. The edits of C9 and C39a to C39c follow the new sheet, and C39's run again.
3. **The groups in `parent-child-sequences.browser.test.ts`,** for every link. One mutation of the [row's plan](../parent-child-1/parent-child-plan.md#rows), in the form that today's `useChildren` or `useChildContext` allows, still fails the row. The report names it, and has the time of the carousel's row in WebKit, that file only.
4. **The two rows of recheck-5** in `forwarded-children.browser.test.ts`: two wrappers of which the inner one hides its slot, and a held item beside a hidden slot. The recheck's R2 and R3 join `witnesses.mjs` as `W5` and `W6`, and each fails its row.
5. **The [report](implementation-report.md),** the pull request's description, and the checks of a unit's end. He runs `tests/carousel/`, `forwarded-children` and `parent-child-sequences` in Chromium.
6. **The label `record-baselines` on #1181, once everything is pushed,** as after the feature proof. `carousel-forced-colors` changes, and the other 12 images don't: he compares all 13 before and after, as he did for C39.

**#1182 isn't merged before that.** Its `carousel-forced-colors` has the transparent label.

**The recheck** reads C40 with its mutations in Chromium and Firefox, W5 and W6 and the two changed files in the three engines, and `tests/carousel/` in the three engines. It inspects the new `carousel-forced-colors` and confirms that the other 12 are the same files.

**It returns to the architect** when no form of the edge passes C40 in both engines, when another image changes, or when the carousel's row still takes more than 30 seconds in WebKit at a load of about 20.

### The third recheck's findings

**Answered 2026-12-28 by the architect,** on the [third recheck](../reviews/carousel-1/feature-proof-recheck-3-claude.md) of `5848d465d`. Both findings are accepted. This unit repairs recheck-6, and recheck-7 is an issue.

- **recheck-6: repaired here, with row C41.** `RD-222` property 4 is amended, because the source does what it said.
  - **Why here and not in an issue:** no version with `largemaxwidth` is on `main`. After the merge, a repair would change the widths of pages that already set it. It is a few lines in one function, and the branch owes a merge of `main` and a run of `verify` in any case.
  - **The fault is wider than the review read.** It named 90 and 96 as limits from which the order holds. They hold up to the widths that it read, and in a wider carousel neither does ([output](checks/large-count.txt), [probe](probes/large-count.mjs)). So no smallest value can be documented.
  - **A rule that does it:** the number of large items that the limit gives, and then fewer, until the large width before its rounding is wider than the next item with all that the rounding can leave. In the probe, _steady_, the order then holds at each width from 173 to 4000, the number never falls, and nothing changes at the default limits. Another rule is welcome if it keeps property 4.
- **recheck-7: not this unit's.** The line is on `main` in a file that this unit doesn't change. #1218 has it, and the reading in Firefox and WebKit is [here](checks/release-update.txt).

#### What the implementer owes after the third recheck

1. **The rule of property 4,** in `Arrangement.ts`. Nothing else in the component's behavior changes.
2. **Row C41, with its two mutations,** `C41a` for the limit alone, which is the source as it was, and `C41b` for the comparison of the rounded widths, in [`witnesses.mjs`](probes/witnesses.mjs) with their output. Both run in Chromium, and each fails the row in the three layouts.
3. **C40's case with `largemaxwidth="70"`** follows the new arrangement: by the probe, the medium item is the fourth, at 67px. `C40a` runs again and still fails it.
4. **One sentence in the documentation,** in the JSDoc of `largemaxwidth` and in `carousel.mdx` where it names the attribute: a large item is wider than the limit where it would otherwise not be wider than the items beside it. The generated files follow.
5. **The merge of `main`.** At `d9f161b2d` it conflicts in `tests/axe.browser.test.ts`, in `tests/support/visual-contracts.node.ts` and in the site's `roadmap.node.test.ts`.
6. **The [report](implementation-report.md),** the pull request's description with the size, `RD-222`'s status sentence, and the checks of a unit's end. He runs `tests/carousel/` in Chromium.

**The images don't change:** no visual row sets `largemaxwidth`. He compares the 13 before and after, and sets no label when they are the same files. #1182 doesn't wait for this repair.

**The recheck** reads only what changed after `5848d465d`: C41 with its two mutations and C40 in Chromium, `tests/carousel/` in the three engines, and the review's own [probe](../reviews/carousel-1/probes/recheck-3-narrow-large.spec.browser.test.ts.txt) again in Chromium, in which no large label is hidden or partly transparent at any of its widths and limits. It also reads how the conflicts with `main` were resolved.

**It returns to the architect** when no rule keeps the order and the number that never falls together, when a width changes at a default limit, or when an image changes.

### The fourth recheck's finding

**Answered 2026-12-28 by the architect,** on the [fourth recheck](../reviews/carousel-1/feature-proof-recheck-4-claude.md) of `f7e7c6bc5`. **recheck-8 is accepted, and this unit repairs it, in words alone.** The sentence that I gave the implementer was too narrow. The behavior stays.

- **The gap is wider than the review read.** With too few items for the carousel's width, all items share it equally and are wider than the limit, also at the default one: in `multi-browse` at 1300px, three items are 417px wide and six are 205px, with a limit of 200 ([output](checks/over-limit.txt), [probe](probes/over-limit.mjs)). So a page that never sets `largemaxwidth` finds the documentation wrong too.
- **Why here and not in an issue:** the page and the attribute's description are published for the first time by this pull request, and would be wrong from the start. An issue would need a pull request, a review and a run of `verify` of its own for two sentences. Here they take one commit, a recheck of those sentences and one run.

**The implementer owes:**

1. **The sentence on the limit,** in `carousel.mdx` and in the JSDoc of `largemaxwidth` in `carousel.ts`. Each says that the items can be wider than the limit, and names both cases: too few items for the carousel's width, where all are equally wide, and a small limit, where the large items stay wider than the items beside them. Neither says or implies that these large items exceed a small limit only where they must. For example: _"The items always fill the carousel, so they can be wider than that. With too few items for its width, all of them are equally wide. With a small limit, the large items stay wider than the items beside them."_
2. **The [report](implementation-report.md),** in a line, and the checks of a unit's end for the two files. No test, mutation or image is owed, because no behavior changes.

**The recheck** reads the two texts against `RD-222` property 4 and confirms that the diff since `f7e7c6bc5` has nothing else outside `.plan/`. It runs no engine. `verify` passes on the new head before the merge.

### The closure of the unit's findings

**Accepted 2026-12-28 at `b79b99bda`,** the last commit that changes more than records, on the coordinator's task, by an architect who answered none of the unit's reviews. The head was then `a8bcdb264`, which adds the fifth recheck. The contract is `RD-222` with its amendments up to the second of 2026-12-28, [`repo:RD-256`](../decisions/RD-256.md), [`repo:RD-257`](../decisions/RD-257.md) and this plan, as they are at that commit. #938 has no `tier:` label, so no _Accepted for closure_ comment is due on it ([findings.md](../../.agents/docs/findings.md#closing)), and #1181's `Closes #938` closes it.

| Finding | Tier | Closed, by the review that read it |
| --- | --- | --- |
| `proof-1` | A | The [recheck](../reviews/carousel-1/feature-proof-recheck-claude.md) |
| `proof-2`, `proof-3` | B | The same |
| `proof-4` | C | The same |
| `recheck-1`, `recheck-2` | A | The [second recheck](../reviews/carousel-1/feature-proof-recheck-2-claude.md). [`repo:RD-267`](../decisions/RD-267.md) has the one case that stays |
| `recheck-3` | A | The [third recheck](../reviews/carousel-1/feature-proof-recheck-3-claude.md) |
| `recheck-4` | B | The same |
| `recheck-5` | C | The same |
| `recheck-6` | A | The [fourth recheck](../reviews/carousel-1/feature-proof-recheck-4-claude.md) |
| `recheck-7` | C | Not this unit's: the code is on `main`, and #1218 has it |
| `recheck-8` | B | The [fifth recheck](../reviews/carousel-1/feature-proof-recheck-5-claude.md) |

**What it rests on:**

- **The reviews.** The fifth recheck has no finding. The feature proof read each property of `RD-222`, and the rechecks read what changed after it.
- **`verify`.** Run [52323531804](https://github.com/ausginer/material-x/actions/runs/52323531804) passes on `b79b99bda`, with the 13 images of #1182. Its browser is Chromium alone. Firefox and WebKit rest on the reviewers' own runs, the last of them on `f7e7c6bc5`, and only two texts changed after it.
- **The architect's own reading,** with no browser. `measure()` of `Arrangement.ts`, computed at each half pixel from 173 to 1300 with 13 limits and 10 numbers of items, keeps property 4: the large items are the widest, the room is filled, and the number of large items never falls. A large item over a limit of 64 or more is at most 93 wide. The numbers of reading 2 and the examples of property 4 come out the same. The two texts on `largemaxwidth` agree with property 4, and each property that the carousel registers is a `<number>`, as `repo:RD-265` asks.
- **`main` at `1e7e0e20a`,** which is newer than the branch's last merge. Git merges the two without a conflict.

**Not covered,** as the reviews say: a screen reader, Safari itself, touch on a real device, and a real contrast theme of Windows. The merge queue is the first to run Firefox and WebKit with `main`'s changes after `d9f161b2d`, #1204 among them.

**Owed after the merge,** and no reason to hold it:

- **The [texts for the project's documents](#texts-for-the-projects-documents),** in a unit of their own. `RD-267` property 2 says that the documentation names the page's way out, and that holds only with them.
- **The links** in #1173, #1174 and #1218 to this unit's files on `material-x/carousel-1`. The architect amends those of each finding that is still open to `main` ([findings.md](../../.agents/docs/findings.md#links)). A link breaks if the branch is deleted first.

Before the acceptance, _What comes next_ said: _"the implementer corrects two texts. It waits for nothing, and no question of the owner's is open for it."_

### The lists that take the elements

P3 has the lines in `files.json`, `package.json`, `react.ts`, `tests/private-properties.browser.test.ts` and `tests/reduced-motion.node.test.ts`. These are missing, by what the bottom sheets' unit (#1097) and #1157 touch:

- **the package:** the _Components_ list in `README.md`, and each `:where()` list of `preflight-restore.css`. Without the latter, a page with Tailwind's preflight loses the carousel's border, which is its cut;
- **every element:** `tests/axe.browser.test.ts`, `tests/traits-baseline.browser.test.ts` with its snapshot for `CarouselLike`, `tests/core/hidden.browser.test.ts`, `tests/aria-own-value.browser.test.ts`, `tests/slotted-content.browser.test.ts`, the default keywords' suite for `layout`, and the token packages in `tests/support/visual-contracts.node.ts`;
- **the button and link items:** `tests/focusable.fixtures.ts`, `tests/fieldset-disabled.browser.test.ts` for the button item, and the suites of the ripple's wiring, focus forwarding, `useARIAReferences` and `useFocusVisible`;
- **the rest,** where the component has what the suite reads: the parent and child suites, the roving children, elevation, the hover layer, reduced motion and forced colors.

Each suite's own list says whether the element belongs there, so this one can be incomplete.

### The site's page

The site's build and its rows ask the unit that gives a component its first element for its page ([`repo:RD-172`](../decisions/RD-172.md) property 12). The plan missed it before.

- **The entry:** `src/components/elements.ts` gives `components/carousel` its four elements, `components-entry.ts` imports them, and `content/carousel.ts` has the summary, the tile's preview, the playground with the subject `mx-carousel`, the default `multi-browse` of `layout`, the token set `md.comp.carousel-item`, and notes on the roles, the keyboard and the name. The icon and the roadmap's entry are there already. `largemaxwidth` gets no control, because only keywords and booleans have one.
- **The snapshot:** `checkRest` in `src/snapshot/page.ts`, `readAnimations` in `tests/support/snapshot.ts` and any other reading of running animations in the site's tests follow [`repo:RD-256`](../decisions/RD-256.md) property 1. Without it the site's build fails, because it never sees rest.
- **The build opens each page in print media,** by [`repo:RD-257`](../decisions/RD-257.md), set before the page loads. On screen, the carousels under _Variants_ have no width while the build reads the page, so nothing arranges them.
- **The instances' items are button items,** so that the component writes no `tabindex` on the host. The build fails when a script leaves an attribute on an element of the page. An instance with plain items alone has `tabindex="0"` in its markup, which `RD-172` property 12 allows.
- **Each instance has one inline size at every window's width,** from the site's sheet, as a slider has. The build arranges the items in a window of 800px, and an instance that follows the window would jump at the upgrade in any other. The playground and the variants scroll an instance that is wider than their area. The tile doesn't, so its carousel fits the narrowest tile, by a small size or by the `zoom` that the rail has there. If `zoom` misplaces an item in an engine, the size it is.
- **The block size is in the copied markup,** because every page has to give one.
- **The items load nothing from the network.** The snapshot refuses such a request, so an image would be missing in what it writes.
- **The tile's row, C28, takes a carousel by its host's box,** as it takes an icon. It refuses an element that cuts its content and one that is outside the area, and a carousel does both by design.
- **Rows that name the carousel as a component without a page** take another one, of those that have none when the unit merges, such as the time pickers: the status with no link and the entry without a page in `tests/rows/components.node.test.ts`, with `tests/fixture/content-fail/carousel.ts`; Home's failing build, in `tests/fixture/home-components-fail.ts` and `tests/rows/home.node.test.ts`; and the statuses in `tests/rows/roadmap.node.test.ts`. The count of the components with a page, 29 on `main`, grows by one.

**It returns to the architect** when C27 fails for a reason other than its three, such as a frame between the prerendered items and the arranged ones.

#### The ruling on PL-4

**Ruled 2026-12-26 by the architect,** on the implementer's question. PL-4 is the row on the upgrade in the [snapshot's plan](../prerender-links-1/prerender-links-plan.md), which has the new text. Its two reads change:

- **The read of the frame comes after the frame's resize observers,** for every element. `repo:RD-143` property 4 is about what a frame draws, and a frame draws after its observers have run. The old read, in the animation callbacks, saw a layout that no frame shows.
- **The read after the microtasks leaves out the carousel's items, by name, and nothing else.** It is there for a state written in a later task, which can come before or after the first frame ([ruling on P2](../prerender-links-1/p2-ruling.md)). A resize observer's first delivery has no such race: each frame makes it before it draws. Any other element that differs there still fails the row, so no exception is added for one without a ruling.
- **For a carousel's item, the read of the frame also takes the box that it draws.** The host is a cell of the scroll (`RD-222` property 6), so a read of hosts alone doesn't say where the item is.

**The reading** ([output](checks/site-upgrade.txt), [probe](probes/site-upgrade.mjs)): in Chromium, Firefox and WebKit, in both orders, every item that is displayed in an arranged layout differs after the microtasks and in the animation callbacks, and none does after the observers of the same frame, by its cell or by its drawn box. With the observers' callbacks put off by a frame, every one of them still differs there, so the new read finds a carousel that arranges too late.

**Rejected: a carousel that arranges its items as it connects.** It would force a layout for each carousel on every page that uses one, in the middle of the upgrade, and no frame would look different. `RD-143` property 5 has the serialization cost the client modules nothing of that kind.

**Read beside it, and not ruled:** when the visitor scrolls the carousel before it upgrades, it is back at its start after the upgrade in Firefox and WebKit, and keeps its scroll position in Chromium, in one run of each. The cause wasn't traced. _(Ruled later that day: [a scroll before the upgrade](#a-scroll-before-the-upgrade).)_

#### A scroll before the upgrade

**Ruled 2026-12-26 by the architect,** on the coordinator's task. **This unit repairs it:** the fault is the carousel's own, no version with it is on `main`, and `RD-222` property 18 and row C30 say what is required. How the position is kept is the implementer's.

**The cause** is in `RD-222`'s _Why_: the cells have no width of their own between the replacement of the root and the first arrangement.

**How often a visitor meets it** ([output](checks/scroll-upgrade.txt), [probe](probes/scroll-upgrade.mjs)):

- **Only on a page that holds the declarative root,** which the site's build alone writes, and there on `/components/carousel/`. The tile on `/components/` is inert, and a wheel over it scrolls nothing.
- **Only between the first frame with the carousel and its definition.** In Chromium that was 0.4 to 0.6 seconds without a limit and at 9 Mbit/s, about 1 second at 1.6 Mbit/s, and 3.3 to 3.5 seconds at 400 kbit/s. The machine was loaded and the page's remote fonts were refused, so the times are rough.
- **Not through the history.** Back and a reload that load the page anew start the carousel at 0 in the three engines, with scripts off too. A page that the browser kept whole comes back upgraded. A session that the browser restores wasn't read.
- **Not through the address of an item,** whose position every engine keeps.
- **Not when the scripts fail,** because nothing upgrades.

So it is rare. The repair is small, and without it a visitor on a slow connection swipes, sees nothing move in an arranged layout, and has to swipe again.

**Other elements that scroll.** These are on `main` and not this unit's. The first two are #1173, and the third is #1174. Each issue has what is required, and the two readings that were missing here are made ([output](checks/tabs-load.txt), [probe](probes/tabs-load.mjs)):

- **`mx-link-tabs` with `layout="scrollable"` loses its position in every engine,** because the node that scrolls is in the root that the upgrade replaces. `mx-tabs` scrolls the same node of its own root, and loses it too. On the site it is the section bar of every component page, in a window less than about 430px wide. At 320px, a visitor who scrolls it and presses _Accessibility_ before the upgrade has 107 of that tab's 113px out of view after it.
- **`mx-navigation-rail` moves by 40px in Chromium,** by its scroll anchoring: with `overflow-anchor: none` it stays. The site's rail scrolls only in a window less than about 470px high. Firefox and WebKit keep the position.
- **Beside them, and not from the upgrade:** a scrollable tab bar whose selected tab is out of view when the page loads doesn't bring it into view. At 320px, the address `#accessibility` shows that section with 107 of its tab's 113px cut off, before the upgrade and after it. A page without the declarative roots has the same, and so has `mx-tabs`.

The page's other scrolling areas are plain elements, which nothing replaces.

#### The items stand still in WebKit

**Ruled 2026-12-26 by the architect,** on the implementer's question. **This unit repairs it,** before its merge. `RD-222` properties 14 and 16 and row C31 say what is required, and how the numbers reach the visible box is the implementer's.

- **What a visitor sees:** a carousel changes its layout or its width while they scroll it in Safari. The items stop for about 0.4 seconds, while the scroll goes on, and then jump to where they should be.
- **The cause:** `createPlacement` puts a rearrangement's numbers, which are custom properties, among the keyframes of `.place`. In WebKit the box then doesn't follow the scroll ([output](checks/layout-cause.txt), [probe](probes/layout-cause.mjs)).
- **The way that was tried,** in the page and not in the source: the numbers are animated on the visible box, by an animation of the same scroll timeline, and `.place` keeps the places alone. The items then follow the scroll in the three engines ([output](checks/layout-frozen.txt), [probe](probes/layout-frozen.mjs)). A second animation on `.place` doesn't help.
- **What wasn't read of it:** the press, the focus, an interrupted motion and the first frame of the new animation, in which WebKit shows the element's own style. Rows C15, C18, C19 and C24 have to stay green.
- **C31 fails in WebKit alone before the repair,** and holds the springs, so it doesn't depend on the machine's speed.

**It returns to the architect** when no such way keeps the rows green, or when a gap in WebKit is outside the accepted cost after the repair.

### What `main` changed by 2026-12-26

Each property, difference and row was read against `main` at `a07c4ddc2`.

| What merged | For the carousel |
| --- | --- |
| Units 1 to 8 of #900: `RD-203` to `RD-209` and `RD-230` | The table of P3's source above. `RD-222` properties 10, 11 and 17 |
| #1016 and #1034, `Spring` (`RD-232`, `RD-233`) | Nothing more: the plan already had both |
| The bottom sheets (#1097) | No shared file but the lists. Their unit shows which lists there are |
| [`RD-226`](../decisions/RD-226.md), the kinds of component | Nothing: it names the four elements, with the kinds of `RD-222` property 1 |
| [`RD-228`](../decisions/RD-228.md), who owns a state | Nothing: the scroll position is the browser's, as `RD-222` property 2 has it, and no attribute holds it |
| [`RD-248`](../decisions/RD-248.md), the engines | The paragraph _Engines_ |
| The site's component pages (`RD-172`, `RD-143`, `RD-175`) | [The site's page](#the-sites-page), `RD-256` and `RD-222` property 14 |
| American spelling (#1085) | What the unit writes. The older text of this plan and of `RD-222` stays |
| Material's page and the token set | Nothing: neither changed since the plan |

#### The open pull requests

| Pull request | For this unit |
| --- | --- |
| #1157, `mx-fab-menu` (#883) | **No wait.** The carousel uses nothing of it. It also changes `core/styles/elevation/tokens.ts`, whose existing export stays as it is for the items. Both units add to the same lists |
| The side sheets (#937), in production on `material-x/side-sheets-1` | No wait, and no shared file but the same lists and the site's count |
| #1146, the spelling check | No wait. Whichever merges second is read by the check |
| #1138 and #1150 | No wait. Neither repairs anything that the carousel's source uses: it marks no slot as filled, and opens no dialog |

Whichever of these merges second merges `main` and adds its lines.

#### Texts for the project's documents

A documentation unit of its own brings these to `main` after this unit's merge:

- **`architecture.md` §Components:** `mx-carousel` and `mx-carousel-item` in the list of host boxes, `mx-carousel-button-item` and `mx-carousel-link-item` in the list of native containers and among those whose host is a box because it is a `listitem`, and _"carousels"_ in what the package contains.
- **`accessibility.md`,** a section _Carousel_. _Fulfilled:_ the `list` and the `listitem`s with their names, also when a label has faded; one tab stop with the arrow keys, `Home` and `End`; the focused item is brought into view at the large width; the keyboard scrolls a carousel in which nothing takes focus; reduced motion and forced colors. _Missing, `[Docs]`:_ the page names the carousel, gives buttons for a visitor who can't scroll it, and moves the focus before it removes the focused item. In Firefox the carousel is a tab stop before its items. A page that colors a link item's label does it inside `@media (forced-colors: none)`, because Chromium otherwise draws the label of a disabled one as plain text (`repo:RD-267`). The same holds for `mx-link-button`, in its own section. _(The last two sentences were added 2026-12-28.)_
- **The skill `test-component`, §Determinism:** a visual row whose drawing follows a scroll timeline takes its screenshot with `screenshotOptions: { animations: 'allow' }`, because Playwright cancels such an animation by default and the image then shows the element without it. _(Added 2026-12-28, by the [feature proof](#the-feature-proofs-findings).)_

**What the plan said before 2026-12-26.** The unit started _"after #1009, unit 8 of #900, #682, #883 and #1034 have merged"_, and the implementer made the two merges. The feature proof was one sentence, without the engines. Rows C24 to C28, the lists, the site's page and this section didn't exist, C7 didn't have a page's `0` over the component's, and C20 didn't say how to show a second choice of the tab stop.

## Not built

Pagination dots, autoplay, an endless loop, a drag with the mouse, centred layouts other than the hero, the outlined item, and a label that is abbreviated on a small item.
