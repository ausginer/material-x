# Unit _Directions_: #853

**Implemented on 2026-12-19 by the implementer, on `repo/site-fab-directions-1`,** from `origin/main` at `ac951dbd1`, on the coordinator's task: `#853 r0`, with decisions at `ac951dbd1`. The [plan](site-owner-findings-plan.md) sets the unit's boundary, as its unit 4. [`RD-191`](../decisions/RD-191.md) properties 2 and 3 are the decision that it implements. Its pull request is #878.

## What changed

- **Property 2.** A content entry may name `rows`, each with a name and labelled instances, and _Variants_ draws them after the attributes' rows. `pages.ts`'s `Variant` is a name, its instances and whether the entry adds it, and the page marks such a row `entry-row`. The extended FAB's entry adds _Directions_: three closed FABs labelled _Compose_, in `<div dir="ltr">`, `<div dir="rtl">` and `<div style="writing-mode: vertical-rl">`, which the page labels _Right_, _Left_ and _Down_.
- **Property 3.** `src/components/unfolding.ts` opens and closes each `mx-fab[extended]` of an entry's row, and the components' entry calls it:
  - a pointer that isn't a touch opens it on `pointerenter`, and `pointerleave` ends that;
  - the keyboard's focus opens it, which `focusin` reads as the native button of the FAB's root matching `:focus-visible`. In Chromium the host itself doesn't match it. A press's focus isn't visible, so it opens nothing;
  - a `click` after a touch's `pointerdown` opens it, and the next one closes it. A keyboard's `click` has no `pointerdown` and changes nothing;
  - it is open while any of the three holds.
- **The room.** In an entry's row, the first element of each instance is 160px long along its own inline axis: wide in left-to-right and right-to-left text, and high in the vertical writing mode. The FAB stands at the element's start and opens into the room, so its row and the rest of the page keep their places. In Chromium each open form is 133.4px long along that axis ([probe](probes/directions-row.ts.txt)'s reading of the three open FABs).

**Choices that the decision leaves to the implementer.**

- The vertical FAB's label is sideways, without `text-orientation: upright`: in the plan's [readings](checks/directions.txt), a sideways label had the same height in the three engines (_Latin sideways_, 116px), and an upright one had 179px, 161px and 116px.
- The direction and the writing mode are on an element around the FAB, the instance's text, and not on `mx-fab`. That element keeps the room, in the direction in which the FAB opens.
- The instances' labels name the side: _Right_, _Left_ and _Down_.

[Screenshots in Chromium](checks/directions-row-closed-chromium.png), [closed and open](checks/directions-row-open-chromium.png), from the [probe](probes/directions-row.ts.txt).

## Rows

`#853`'s describe in `packages/site/tests/rows/components.node.test.ts`:

- the built page has one entry row, _Directions_, with the three labelled instances, each one's direction or writing mode, `extended="closed"` and the label _Compose_;
- by a pointer that hovers, by the keyboard and by touch, one row each: for each FAB in turn, a reading before, at each frame while it opens, open, and after it closes. The box grows by at least 24px to the right, to the left or down, and not across. Its edges on the other sides stay within 0.5px at every frame. The icon moves by at most 0.5px. The label has a width and a height when open. The rows, their instances and labels, the headings and the neighbours' cards stay within 0.5px, open and after. The box closes to its first size. The keyboard's row focuses the element before the FAB, presses Tab to open it, and Tab again to close it. The touch's row taps it twice.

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

- A real touch screen, and a pen. A pen that touches the FAB without hovering first opens it on `pointerenter` and closes it on `pointerleave`.
- Whether the host matches `:focus-visible` in Firefox and WebKit. The script reads the root's focused element, which doesn't depend on it.
- The size of the components' script, which grows by the module of `unfolding.ts`.
