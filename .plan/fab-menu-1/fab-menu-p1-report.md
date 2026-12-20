# FAB menu, prototype P1 — report

The prototype that [the plan's §P1](fab-menu-plan.md#p1--the-prototype-task) asks for, built on `proto/fab-menu-1` from `6cce59887`, against `repo:RD-196` and the owner's answers of 2026-12-20: one `mx-fab-menu` with `layout="floating" | "menu"`, floating by default, the menu layout opening on a press of the FAB, and an extended FAB in both layouts.

- **Commit:** `334a849c6`, on `proto/fab-menu-1`.
- **Launch:** `cd packages/material-x && aube exec just docs-dev`, then the stories **FAB / Menu → Default** and **FAB / Menu → Web Figure**. The short window of the first story is a resize of the browser window: Storybook's viewport toolbar is absent.
- **Readings:** `MX_TEST_ENGINES=<engine> aube exec vitest run --project "browser*" tests/fab-menu` in `packages/material-x`.

## Source paths

- [`src/fab-menu/fab-menu.ts`](../../packages/material-x/src/fab-menu/fab-menu.ts), [`fab-menu.tpl.html`](../../packages/material-x/src/fab-menu/fab-menu.tpl.html), [`fab-menu-like.ts`](../../packages/material-x/src/fab-menu/fab-menu-like.ts), [`utils.ts`](../../packages/material-x/src/fab-menu/utils.ts)
- [`src/fab-menu/fab-menu-item.ts`](../../packages/material-x/src/fab-menu/fab-menu-item.ts), [`fab-menu-item.tpl.html`](../../packages/material-x/src/fab-menu/fab-menu-item.tpl.html)
- [`src/fab-menu/styles/`](../../packages/material-x/src/fab-menu/styles/): `default/` for the FAB menu, `item/` for the item, `utils.ts` for the token groups
- [`src/fab-menu/fab-menu.stories.tsx`](../../packages/material-x/src/fab-menu/fab-menu.stories.tsx)
- [`tests/fab-menu/fab-menu-readings.browser.test.ts`](../../packages/material-x/tests/fab-menu/fab-menu-readings.browser.test.ts) (A1 to A6, A8, A9) and [`fab-menu-motion-readings.browser.test.ts`](../../packages/material-x/tests/fab-menu/fab-menu-motion-readings.browser.test.ts) (A7). These are probes for the readings, not the rows of _Tests by layer_.
- Changed: [`src/menu/menu.ts`](../../packages/material-x/src/menu/menu.ts) and [`src/menu/utils.ts`](../../packages/material-x/src/menu/utils.ts) (A8), `src/react.ts`, `files.json` and `package.json` (the two entries).

## Variants chosen

Each is a choice the prototype made where the plan and `RD-196` leave the mechanism open. The architect settles them in the amendment.

1. **Children reach the shadow tree by manual slot assignment.** The shadow root has `slotAssignment: 'manual'`. A child with `slot="icon"` or `slot="label"` goes to the FAB's slots. Every other child is an item and goes to the popover's slot in the floating layout or to `mx-menu`'s slot in the menu layout. A `MutationObserver` on `childList` reassigns them.
2. **The FAB menu holds an `mx-fab`** and writes `size`, `color`, `extended` and `tonal` on it. Its `aria-label` is copied to the FAB and the close button.
3. **The floating layout** is a `popover` in the shadow tree, anchored on `.fab::part(impl) { anchor-name: --fab }`, with `position-area: top span-left` (`span-right` right to left) and a negative `margin-block-end` of the close button's height, so the close button covers the FAB. The FAB is `visibility: hidden` while open, so the popover needs `position-visibility: always`: without it Chromium hides the popover with its anchor. The close button is absolutely positioned with `z-index: 1` above the items scroller, which comes after it in the tree, so focus reaches the close button first. The scroller has `tabindex="-1"`, because Firefox otherwise focuses a scroll container.
4. **The menu layout** is an `mx-menu` in the shadow tree with `position-anchor: --fab` and `margin-block: 4px`. The FAB has `aria-haspopup="menu"` and `aria-expanded`.
5. **A8, `mx-menu` takes the items by `RD-196` property 13's first way: a shared item core.** `mx-menu` used to find its items by `instanceof MenuItem`. It now finds every flat-content element that registered a label in the existing `menuItemLabels` map, and `mx-fab-menu-item` registers one. The change to `mx-menu` is 9 lines with no new mechanism.
6. **The item is one native `<button part="impl">` in both layouts.** In the menu layout the FAB menu calls the item's receiver (`fabMenuItemReceivers`), which sets `role="menuitem"` and `tabIndex = -1` on the button and turns on the item's `menu` state. The menu layout's drawing **copies** `mx-menu-item`'s rules under `:host(:state(menu))`. A shared sheet or a shared host would be the production choice, and it is the architect's.
7. **Focus forwarding.** The item uses the `FocusForwarding` trait, because Firefox doesn't delegate `host.focus()` to a `tabindex="-1"` button in a `display: contents` host (`repo:RF-33`).
8. **Closing.** An item's `click` closes the floating layout in a task after the click, unless the click was cancelled. `Tab` out closes it, tested by the shadow root's `activeElement` or an item's `:focus-within`. A press outside closes it through the popover's light dismiss. A change of `layout` hides the open part. A press on the FAB records whether the menu was open, so a second press closes the menu and opens nothing.
9. **The motion candidate** (A7 has the frames).
   - The close button starts at the FAB's size, shape and colour (md.comp.fab's tokens per `size` and `color`, written on the host's size and colour states) and moves to its own with the expressive **default spatial** spring (412 ms). The colour moves with **fast effects** (138 ms).
   - The glyph turns from -90deg and fades in.
   - The items enter with opacity, `scale: 0.6` to 1 and a 16px translate toward the FAB, each 30 ms after the one nearer the FAB, so the item next to the close button enters first.
   - Closing reverses the same transitions.
   - Under reduced motion the build's `--_motion` multiplier is 0, so nothing moves or turns and the opacity cross-fades as before (`RD-148`).

## Readings

The engines are the repository's Playwright Chromium, Firefox and WebKit. Each reading is an observation of the probe at `334a849c6`, with 41 rows in all. Chromium passes all 41. Firefox passes 35, has 3 expected failures and skips 3 Chromium-only rows. WebKit passes 38 and skips the same 3.

| Reading | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| A1, the anchor | holds | holds left to right and with `dir="rtl"` on the page; **fails** with `dir="rtl"` on a wrapper in a left-to-right page | holds |
| A2, focus | holds | holds | holds, the press included |
| A3, scrolling | holds | holds | holds |
| A4, the press outside and the second press | holds | holds | holds |
| A5, the hidden FAB | holds, out of the CDP tree | holds; tree not read | holds; tree not read |
| A6, the layering | holds | holds | holds |
| A7, the motion | frames below | frames below | frames below |
| A8, the menu layout | holds, the CDP tree included | holds; tree not read | holds; tree not read |
| A9, the change of layout | holds, the CDP roles included | holds; roles not read | holds; roles not read |

- **A1.** The close button's top trailing corner is at the FAB's within 0.5 for `regular`, `medium` and `large`, in both directions, and after a resize of the window while open. **Firefox defect:** in a left-to-right page, a `dir="rtl"` wrapper puts the floating popover off-screen at x ≈ -1113 for each size. A page whose `<html>` is right to left places it correctly. A physical `justify-self` didn't change it. The three rows are `it.fails` in Firefox.
- **A2.** A press, `Enter` and `Space` on the FAB focus the close button. `Tab` goes through the items from the top and the last `Tab` leaves and closes. `Shift+Tab` from the close button closes. `Escape`, the close button and an item close and leave focus on the FAB. The FAB menu focuses the FAB itself after the popover's own return of focus, because in WebKit a press doesn't focus the FAB.
- **A3.** With six items in a window 360 high, the items scroll, an item passes under the close button, and `elementFromPoint` at the close button's centre is the close button.
- **A4.** A press outside closes once. A press on the close button closes, and its release opens nothing.
- **A5.** While open, the FAB is absent from Chromium's tree (CDP), `elementFromPoint` at its centre isn't the FAB, and the host's box and a sibling's box don't move.
- **A6.** Inside `overflow: hidden` and under a later `position: fixed; z-index: 10` sibling, `elementFromPoint` at each item's centre and at the close button's is that element.
- **A8.** `mx-menu` takes `mx-fab-menu-item` by way 5 above. `tests/menu` and `tests/select` pass against the change in Chromium (with `tests/fab-menu`: 9 files, 373 passed, 5 skipped). A press, `Enter` and `Space` open the menu with focus on the first item, 4 below the FAB's `impl`, and 4 above it at the window's bottom corner. The arrow keys, `Home`, `End` and typeahead move focus, `Enter` and `Space` on an item fire one `click`, an item closes the menu, `Escape` returns focus to the FAB, and a second press on the FAB closes the menu and opens nothing. Each item's height, padding and icon position match an `mx-menu-item` in the same `mx-menu`. The FAB stays drawn. In Chromium's tree the FAB is a button, expanded while open, with `hasPopup: menu`, and each item is a `menuitem`.
- **A9.** A change of `layout` while open closes it with focus on the FAB. A change while closed opens the new layout's part on the next press. Each item's role (`menuitem` or button), its tab stop (`-1` or `0`) and its drawing are the new layout's.

### A7, frame by frame

From a probe that samples every frame for 700 ms after a press on the FAB, with three items. The close button settles at 56 × 56 with a 28px corner.

- **Regular, Chromium:**
  - At 0 ms: the close button is 56 × 56 with the FAB's 16px corner, the glyph is at -90deg and transparent, and each item is transparent at scale 0.6 and 16px toward the FAB.
  - At 67 ms: the glyph is at -52deg and opacity 0.9. The items, nearest first, are at opacity 0.9, 0.7 and 0.1 and scale 0.77, 0.67 and 0.60.
  - At 200 ms: the glyph is at -1deg, and the items are at scale 0.94 to 1.0 and opaque.
  - At about 270 to 400 ms: a spring overshoot, with the glyph at +1.3deg and the items at scale 1.006.
  - At 467 to 517 ms: settled.
- **Medium and large, Chromium:** the close button shrinks from 80 or 96 to 56. For large: 84.8 at 50 ms, 69.6 at 100 ms, 60.4 at 150 ms, 56.5 at 200 ms, an undershoot to 55.5 at 250 to 300 ms, then 56. The corner goes from 20px to 28px for medium, and stays 28px for large, whose corner is already half the close button's height. The glyph and the items move as in the regular row.
- **Extended, Chromium:** the close button starts at 56 × 56 with a 16px corner, not at the extended FAB's width: the start reads the FAB's size tokens and not an extended FAB's width. The rest is the same as the regular row.
- **Firefox and WebKit:** the same curves within a frame, for example large at about 50 ms: Firefox 84.7, WebKit 87 (at 42 ms). The regular row settles at 517 ms in Firefox and 555 ms in WebKit, within a sampled frame.
- **The colour:** the default tertiary FAB's container and the close button's container read as the same colour, rgb(56, 102, 99), at every frame, so the probe shows no change of colour. A colour whose two roles differ wasn't read.
- **Reduced motion, each engine:** the close button is at its final size and corner and the glyph doesn't turn from the first frame. The glyph fades in within about 100 ms. The items don't scale or translate and only fade in, in order: in Chromium at 50 ms the three are at opacity 0.8, 0.3 and 0 (nearest first), and all are opaque by 150 ms in Chromium and by about 165 ms in Firefox and WebKit.

## Defects and limits

- **Firefox, a right-to-left wrapper in a left-to-right page** puts the floating popover off-screen (A1). A page-level direction is correct.
- **Chromium, `:focus-within` through a slot:** focus in a slotted item matches `:focus-within` on the slot and the popover, and not on the host or its ancestors. The `Tab` close therefore reads the shadow root's `activeElement` and each item's `:focus-within`.
- The close button has no ripple.
- `tonal` and an extended FAB's width aren't read for the close button's starting colour and size.
- `aria-labelledby` on the host isn't forwarded, only `aria-label`.
- The items aren't held with `Holder`/`useChildren`, and a change of a child's `slot` attribute isn't observed, only `childList`.
- The popover's empty area takes no press (`pointer-events: none`, so the page under it stays pressable), and the scroller's bar can't be dragged there.
- The menu layout's item drawing is a copy of `mx-menu-item`'s sheet (variant 6). Whether property 9's native container in both layouts should share `mx-menu-item`'s sheet, or the item should be an `mx-menu-item` in the menu layout, is a question for the architect.
- The stories' short window is a browser resize.

## Size

Not required by §P1. Read with `aube exec just size` (Brotli, size-limit), at `334a849c6` against `6cce59887`:

| Row                      | Before   | After    |
| ------------------------ | -------- | -------- |
| `fab-menu/fab-menu`      | —        | 10.28 kB |
| `fab-menu/fab-menu-item` | —        | 3.85 kB  |
| `menu/menu`              | 4.77 kB  | 4.79 kB  |
| `select/select`          | 9.59 kB  | 9.63 kB  |
| `complete`               | 55.39 kB | 57.47 kB |

Every other row is unchanged. For scale, `fab/fab` is 5.11 kB, which `fab-menu/fab-menu` includes.

## Next

The owner evaluates the prototype. Then the architect amends `RD-196` and the plan: property 4's mechanism, property 11's motion, property 13's way of taking the items, and the rows that a reading changes.
