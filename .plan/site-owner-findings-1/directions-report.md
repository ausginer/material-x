# Unit _Directions_: #853

**Implemented on 2026-12-19 by the implementer, on `repo/site-fab-directions-1`,** from `origin/main` at `ac951dbd1`, on the coordinator's task: `#853 r0`, with decisions at `ac951dbd1`. The [plan](site-owner-findings-plan.md) sets the unit's boundary, as its unit 4. [`RD-191`](../decisions/RD-191.md) properties 2 and 3 are the decision that it implements. Its pull request is #878.

## What changed

- **Property 2.** A content entry may name `rows`, each with a name and labelled instances, and _Variants_ draws them after the attributes' rows. `pages.ts`'s `Variant` is a name, its instances and whether the entry adds it, and the page marks such a row `entry-row`. The extended FAB's entry adds _Directions_: three closed FABs labelled _Compose_, in `<div dir="ltr">`, `<div dir="rtl">` and `<div style="writing-mode: vertical-rl">`, which the page labels _Right_, _Left_ and _Down_.
- **Property 3.** `src/components/unfolding.ts` opens and closes each `mx-fab[extended]` of an entry's row, and the components' entry calls it:
  - a pointer that enters it with no button down hovers, whatever its type, and opens it from `pointerenter` to `pointerleave`;
  - the keyboard's focus opens it, which `focusin` reads as the native button of the FAB's root matching `:focus-visible`. In Chromium the host itself doesn't match it. A press's focus isn't visible, so it opens nothing;
  - a `click` after a `pointerdown` by a pointer that wasn't hovering opens it, and the next one closes it. A touch and a pen that can't hover enter with a button down, as they touch, so they don't hover. A keyboard's `click` has no `pointerdown` and changes nothing;
  - it is open while any of the three holds.
- **The room.** In an entry's row, the first element of each instance is 160px long along its own inline axis: wide in left-to-right and right-to-left text, and high in the vertical writing mode. Its `text-align` is `start`, so the FAB stands at the element's start and opens into the room, so its row and the rest of the page keep their places. In Chromium each open form is 133.4px long along that axis ([probe](probes/directions-row.ts.txt)'s reading of the three open FABs).

**Choices that the decision leaves to the implementer.**

- The vertical FAB's label is sideways, without `text-orientation: upright`: in the plan's [readings](checks/directions.txt), a sideways label had the same height in the three engines (_Latin sideways_, 116px), and an upright one had 179px, 161px and 116px.
- The direction and the writing mode are on an element around the FAB, the instance's text, and not on `mx-fab`. That element keeps the room, in the direction in which the FAB opens.
- The instances' labels name the side: _Right_, _Left_ and _Down_.

[Screenshots in Chromium](checks/directions-row-closed-chromium.png), [closed and open](checks/directions-row-open-chromium.png), from the [probe](probes/directions-row.ts.txt).

## Rows

`#853`'s describe in `packages/site/tests/rows/components.node.test.ts`:

- the built page has one entry row, _Directions_, with the three labelled instances, each one's direction or writing mode, `extended="closed"` and the label _Compose_;
- by a pointer that hovers, by the keyboard and by touch, one row each, and in Chromium by a pen that hovers and by a pen that can't hover: for each FAB in turn, a reading before, at each frame while it opens, open, and after it closes. The box grows by at least 24px to the right, to the left or down, and not across. Its edges on the other sides stay within 0.5px at every frame. The icon moves by at most 0.5px. The label has a width and a height when open. The rows, their instances and labels, the headings and the neighbours' cards stay within 0.5px, open and after. The box closes to its first size. The keyboard's row focuses the element before the FAB, presses Tab to open it, and Tab again to close it. The touch's row taps it twice. The pen that hovers moves over the FAB and then to the window's corner. The pen that can't hover touches the FAB, lifts and moves to the corner, twice, and the FAB is read open after the first move.

**Discrimination** ([transcript](checks/directions-mutations.txt), [config](probes/directions-mutations.config.ts.txt)). Each of six mutations fails the rows, in Chromium:

1. no room: the three rows, with the other elements moving;
2. no call of the script: the three rows, with nothing growing;
3. the host read for the keyboard's focus: the keyboard's row;
4. no toggle by touch: the touch's row;
5. the left FAB in left-to-right text: the four rows;
6. the downward FAB without its writing mode: the four rows.

## Verification

- The site's whole suite in Chromium: 648 of 649 rows passed. SR2 of Home at 1280px, held, failed once with `mx-connected-button-group #0` among its images, and `home.node.test.ts` then passed whole, 64 of 64. This unit changes nothing on Home. `components.node.test.ts` passed whole before formatting, 124 of 124, and in the suite after it.
- `just fmt`, `just lint-fix`, `just fmt` and `just lint` on the 8 changed source and test files: no error. ESLint ignores the `.astro` and `.css` files.
- `just typecheck` in `packages/site`: 0 errors.
- Firefox and WebKit are CI's.

## Not read

- A real touch screen, and a real pen.
- Whether the host matches `:focus-visible` in Firefox and WebKit. The script reads the root's focused element, which doesn't depend on it.
- The size of the components' script, which grows by the module of `unfolding.ts`.

## Remediation of the feature proof

**On 2026-12-19, by the implementer, on the coordinator's task,** from `5587e0c9e`: `#853 r1`, with decisions at `5587e0c9e`, and `RD-191` unchanged. The [proof](../reviews/site-owner-findings-1/directions-feature-proof-claude.md) at `09d02709d` and the architect's ruling in the [plan](site-owner-findings-plan.md)'s _The directions' proof_ set the boundary: `reviewer-1` as the proof's required property states it, and property 3 for a pen that can't hover, with #853 r1's row of the pens.

- **`reviewer-1`.** In Firefox and WebKit, the list item around an instance computes `text-align` as `left`, the start of the left-to-right row, and Chromium computes it as `start`. The right-to-left element inherited `left` and placed the FAB at its left edge, so the FAB grew to the right. The rule of an entry's row now gives the instance's first element `text-align: start`, which each engine resolves against that element's own direction. In Firefox and WebKit the _Left_ FAB now stands at the inline start, opens to the left, and its icon moves by at most 0.5px: #853's three interaction rows pass in each engine.
- **A pen that can't hover.** `unfolding.ts` reads whether the pointer hovers from the `buttons` of its `pointerenter`, and not from its `pointerType`. In the architect's [readings](checks/pen.txt), a touch and a pen that touches without a hover first enter with `buttons` 1, and a pen that hovers with 0. A `pointerdown` by a pointer that isn't hovering makes the next `click` toggle the FAB. The press decides, and not the `click`, because a touch leaves before its `click`, and in WebKit that `click`'s `pointerType` is `mouse`.
- **The pens' rows,** in Chromium only, through `Input.dispatchMouseEvent` with `pointerType` `pen`, as above under _Rows_. In Firefox and WebKit they are skipped.

**Discrimination** ([transcript](checks/directions-remediation.txt), [config](probes/directions-engine.config.ts.txt)), each with a fresh build:

| Mutation | Engines | Rows that fail | Fields |
| --- | --- | --- | --- |
| P1: only a touch read as a pointer that can't hover, `unfolding.ts` as at `1c7e351c6` | Chromium | the pen that can't hover | `grows`, `labelDrawn` for the three FABs |
| P2: every pen read as a pointer that can't hover | Chromium | the pen that hovers | `grows`, `labelDrawn` for the three FABs |
| R1: no `text-align: start`, `reviewer-1`'s repair removed | Firefox, WebKit | the pointer that hovers, the keyboard, touch | `iconDrift`, `staysAtItsEdges` for _Left_ |
| M4: a press toggles nothing | Chromium | touch, the pen that can't hover | `grows`, `labelDrawn` for the three FABs |
| M4 | Firefox, WebKit | touch | the same |

**Verification.**

- `components.node.test.ts` whole in Chromium, through `just test` with a fresh build: 126 of 126 rows passed, before formatting.
- #853's rows after formatting, on a fresh build: Chromium 6 of 6, Firefox 4 of 4 and WebKit 4 of 4, the pens' two rows skipped in the last two.
- `just fmt`, `just lint-fix`, `just fmt` and `just lint` on the three changed files: no error. ESLint ignores the `.css` file.
- `just typecheck` in `packages/site`: 0 errors.
- CI's `verify` on the new head is the recheck's to read.

**Not read:** a real pen, and a mouse that enters a FAB with a button held. Such a mouse doesn't hover by this reading, so the FAB stays closed until the mouse enters again with no button held, or presses it.

## Repair of the recheck

**On 2026-12-20, by the implementer, on the coordinator's task,** from `d23a7fccd`: `#853 r2`, with decisions at `d23a7fccd`, and `RD-191` unchanged. The [recheck](../reviews/site-owner-findings-1/directions-feature-proof-recheck-claude.md) at `9d7a707c3` and the architect's ruling in the [plan](site-owner-findings-plan.md)'s _The directions' recheck_ set the boundary: `recheck-1`, as `RD-191` property 3 states it for a mouse, with #853 r2's row of a mouse whose button is held.

- **`recheck-1`.** `unfolding.ts` keeps the pointer that pressed the FAB, by its `pointerId`, from its `pointerdown` to the next `pointerup`. A `pointerup` by any other pointer reads that pointer as one that hovers, so a mouse that entered with its button held for a press that began outside the FAB opens it on the release and closes it when it leaves. Its press on the FAB after that doesn't toggle it, because the mouse hovers. A touch and a pen that can't hover lift after their own press on the FAB, and nothing changes for them. Before the release, the FAB is closed, which the ruling leaves open.
- **Why the pressing pointer and not a flag.** The repair's first form cleared the press at each `pointerenter` and read a `pointerup` with no press since then as a pointer that hovers. Chromium's automation follows its pen with a mouse pointer that enters the FAB as the pen lifts ([readings](checks/directions-recheck-repair.txt), last section, with their [probe](probes/directions-pen-mouse.ts.txt)), so whether a press survived depended on when that mouse entered. With P2 on the first form, the pen that can't hover failed its row for _Right_ and _Down_ as well as the pen that hovers. A `pointerId` is the pointer's own, so another pointer's entry can't end a press, and a press whose `pointerup` was outside the FAB doesn't hold one back.
- **The row of a mouse whose button is held,** in the three engines, in #853's describe: for each FAB, the mouse presses 12px above its box, which the row reads isn't the FAB, moves onto it with the button held and releases it there. It then clicks, moves to the window's corner, moves over the FAB, clicks, and moves to the corner again. After the release the box has grown to its side by at least 24px and not across, its other edges and the icon have stayed within 0.5px at each frame from before the release, and the label has a width and a height. After each click it is open as after the release, and after each move away it is closed as before. The rows, instances, labels, headings and neighbours stay within 0.5px of where they were before, at each reading. The row doesn't read the FAB between the press and the release.

**Discrimination** ([transcript](checks/directions-recheck-repair.txt), [config](probes/directions-engine.config.ts.txt)), each with a fresh build:

| Mutation | Engines | Rows that fail | Fields |
| --- | --- | --- | --- |
| N1: `unfolding.ts` as at `9d7a707c3`, `recheck-1` unrepaired | Chromium, Firefox, WebKit | the mouse whose button is held | `openAfterRelease`, `grows`, `openAfterClick`, `closedAfterLeaving`, `openAfterHoverAndClick`, `closedAfterLeavingAgain` for the three FABs |
| P1: only a touch read as a pointer that can't hover, `unfolding.ts` as at `1c7e351c6` | Chromium | the pen that can't hover | `grows`, `labelDrawn` |
| P2: every pen read as a pointer that can't hover | Chromium | the pen that hovers | `grows`, `labelDrawn` |
| M4: a press toggles nothing | Chromium | touch, the pen that can't hover | `grows`, `labelDrawn` |
| M4 | Firefox, WebKit | touch | the same |

**Verification.**

- #853's rows on the repair's build: Chromium 7 of 7, Firefox 5 of 5 and WebKit 5 of 5, the pens' two rows skipped in the last two.
- `components.node.test.ts` whole in Chromium, through `just test` with a fresh build, after formatting: 127 of 127 rows passed.
- `just fmt`, `just lint-fix`, `just fmt` and `just lint` on the two changed files: no error.
- `just typecheck` in `packages/site`: 0 errors.
- CI's `verify` on the new head is the recheck's to read.

**Not read:** a real pen and a real mouse, and a pen that can't hover pressing beside a FAB and sliding onto it, which this repair reads as a pointer that hovers once it lifts there, and which then leaves.

## Second repair of the recheck

**On 2026-12-20, by the implementer, on the coordinator's task,** from `ad69f7f7e`: `#853 r3`, with decisions at `ad69f7f7e`, and `RD-191` unchanged. The [second recheck](../reviews/site-owner-findings-1/directions-feature-proof-recheck-2-claude.md) at `6852e3ae5` and the architect's ruling in the [plan](site-owner-findings-plan.md)'s _The directions' second recheck_ set the boundary: `recheck-1`, with property 3 read from a pointer's state over the FAB, #853 r3's row of a mouse released over a button, and the merge of `main`.

- **`recheck-1`.** `unfolding.ts` keeps no record of a press. Every `pointerup` over the FAB reads its pointer as one that hovers, until its `pointerleave`, as a `pointerenter` with no button held does. A press toggles the FAB when its pointer doesn't hover as it presses, which its `pointerdown` reads, as before. A touch and a pen that can't hover enter with a button held, so their press toggles the FAB, and they leave as they lift. The `pointerId` of the first repair is gone: no press is held, so another pointer's entry, such as the mouse that follows Chromium's pen, has nothing to end.
- **The row of a mouse released over a button** replaces the row of a mouse whose button is held. For each FAB, the mouse comes to a release over it in the three ways of `RELEASES`, in order: `beside`, a press 12px above the FAB's box, which the row reads isn't the FAB, and a move onto it; `slip`, a press on the FAB, a move to that point and back; and `outside`, a press on the FAB released at that point, then a press there and a move onto the FAB, with no other `pointerup` on the FAB between. Each way waits 800ms with the button held, unread, then releases, clicks, moves to the window's corner, moves over the FAB, clicks and moves to the corner again. The readings are the first repair's, for each way: grown to its side from before the first way, edges and icon still at each frame from before the release, open as after the release after each click, and closed as before after each move away.
- **The merge.** `origin/main` at `687fd89a5` is merged at `68291d87b`. Both conflicts were additions at the same place: in `components.node.test.ts`, #853's describe and #879's describe of #851 are both kept. In the plan, the directions' sections and _Unit 2's ruling_ are both kept, and the status names unit 4, unit 1 and unit 2, each as its branch said.

**Discrimination** ([transcript](checks/directions-recheck-2-repair.txt), [config](probes/directions-engine.config.ts.txt) with vitest's diff expanded), each with a fresh build:

| Mutation | Engines | Rows that fail | Ways whose fields fail, for the three FABs |
| --- | --- | --- | --- |
| S6: `unfolding.ts` as at `6852e3ae5` | Chromium, Firefox, WebKit | the mouse released over a button | `slip`: `openAfterRelease`, `grows`, `openAfterClick`, `closedAfterLeaving`, `openAfterHoverAndClick`, `closedAfterLeavingAgain`. `outside`: `openAfterClick`, which the FAB left open by `slip` carries |
| S6, with `slip` removed from `RELEASES` | Chromium, Firefox, WebKit | the mouse released over a button | `outside`: the six fields above |
| N1: `unfolding.ts` as at `9d7a707c3` | Chromium, Firefox, WebKit | the mouse released over a button | `beside` and `outside`: the six fields above. `slip`: `openAfterClick`, carried from `beside` |
| P1: `unfolding.ts` as at `1c7e351c6` | Chromium | the pen that can't hover | `grows`, `labelDrawn` |
| P2: every pen read as a pointer that can't hover | Chromium | the pen that hovers | `grows`, `labelDrawn` |
| M4: a press toggles nothing | Chromium | touch, the pen that can't hover | `grows`, `labelDrawn` |
| M4 | Firefox, WebKit | touch | the same |

**Verification.**

- #853's rows on the repair's build: Chromium 7 of 7, Firefox 5 of 5 and WebKit 5 of 5, the pens' two rows skipped in the last two.
- `components.node.test.ts` whole in Chromium, through `just test` with a fresh build of the merged tree, after formatting: 139 of 139 rows passed.
- `just fmt`, `just lint-fix`, `just fmt` and `just lint` on the two changed files: no error.
- `just typecheck` in `packages/site`: 0 errors.
- CI's `verify` on the new head is the recheck's to read.

**Not read:** a real mouse, pen or touch screen, and a pen or touch that presses on a FAB, slides off and comes back.
