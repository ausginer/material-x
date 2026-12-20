# `mx-fab-menu` and `mx-fab-menu-item` — plan

**Planned 2026-12-20 by the architect, on `material-x/fab-menu-1`,** for #883, a member of epic #420, requested by the coordinator. Read at `origin/main` `5890ad549`. The decision is [`repo:RD-196`](../decisions/RD-196.md), proposed on this branch, and this plan restates none of its properties. The labels `FM-…` are local to this plan. The implementation waits for the site's units, and nothing here depends on when it starts, except #872 (_Dependencies_).

## The answer in short

- **The page has two forms, and the owner chooses the element's** ([Q1](#q1--which-form-is-the-element)). The expressive FAB menu has a close button and pill items, with its own token sets. The web form, on a large window, is a FAB that opens the menu component. The plan's design is the expressive form, Q1 (a), with the web form as `mx-fab` and `mx-menu` together, which the package already allows.
- **`mx-fab-menu` holds its own `mx-fab`,** writes its `size`, `color` and `tonal` on it, and opens a popover of its shadow tree in which a close button takes the FAB's place above the items (`RD-196` properties 2 to 5).
- **Focus and keys are the page's own:** focus moves to the close button, and `Tab` goes through the items from the top. The items are buttons (`RD-196` properties 6 to 9).
- **A prototype comes first** ([why](#the-prototype-checkpoint)), if the owner approves it ([Q2](#q2--does-a-prototype-come-first)). The open part's mechanism and the motion are new to the package, and the owner judges them by using them.

## Inputs

`repo:RD-13`, `RD-20`, `RD-24`, `RD-79`, `RD-81`, `RD-86`, `RD-90`, `RD-91`, `RD-125`, `RD-147`, `RD-148`, `RD-171`, `RD-179`, `RD-194`, `RD-195`; #883 and #420; #872's plan, `.plan/default-keywords-1/default-keywords-plan.md` on `material-x/default-keywords-1` at `806110930`; `architecture.md` §Components; `src/fab/` and `src/menu/` at `5890ad549`; the spec copy's `components/fab-menu` page at its release `2026-11-19_06-20-01`, with its images; the token sets `md.comp.fab-menu` and its six colour sets at the store's release `2026-12-01_23-50-07`.

## Readings

All in the spec copy and its images, unless a reading names another place.

1. **The anatomy is a close button and the items** (Specs, _Anatomy_; Guidelines, _Anatomy_). The FAB isn't part of it: the FAB menu _"opens from a FAB"_ (Overview), and _"The FAB should transform into the close button"_ (Guidelines, _Behavior_, _Appearing_).
2. **The measurements** (Specs, _Measurements_, the size redline): the close button 56 by 56, round, its icon 20; an item 56 high, 24 at each inline end, an icon of 24, 8 between icon and label, the label in _Title Medium_; 4 between items and 8 between the last item and the close button. The items are as wide as their content and aligned on the close button's trailing edge, which the redline, the anatomy figure and the focus-order figure draw. Each value is a token of `md.comp.fab-menu` (the page's token table).
3. **The colours** are six sets: a close button set and a list item set for each of primary, secondary and tertiary. The close button draws the colour (`primary`), and the items its container (`primary-container`). Each state has its elevation: the close button 3 at rest, 4 hovered and 3 focused and pressed; an item 0 at rest by the common set's `menu-item.container.elevation`, 4 hovered and 3 focused and pressed. No set gives a disabled state. _"Use the primary FAB menu color set with the primary or primary container FAB color styles"_, and the same for secondary and tertiary (Guidelines, _Color sets_).
4. **The placement:** the close button and the FAB _"share the top trailing corner as an anchor"_, and a larger FAB places the FAB menu higher, its close button aligned with the FAB's top (Specs, _Measurements_). The FAB menu is aligned to the window's trailing edge, mirrored in a right-to-left language (Guidelines, _Usage_). The 16 and 24 margins are the FAB's place in the window (Specs, _Measurements_; Guidelines, _Adaptive layout_).
5. **Scrolling:** where the window is short, the items scroll, and _"The items should scroll behind the close button"_ (Guidelines, _Behavior_, _Scrolling_). _"The close button should always be easy to access and unobstructed"_ (Accessibility, _Interaction & style_, with a _Do_ and a _Don't_).
6. **Focus and keys** (Accessibility): _"initial focus remains on the close button, which takes the place of the original FAB"_, and then the items from the top, which the focus-order figure numbers 1 to 4 from the close button. The keyboard table has `Tab` to the next interactive element and `Space` or `Enter` to activate. The Android labels make the close button a toggle button with an expanded state and each item a button.
7. **The web form.** _"On web, the FAB menu opens from the FAB, and inherits its states and specs from the baseline menu component. The gap between the FAB and menu can vary, but 4dp is recommended"_ (Specs, _Measurements_), with a figure of an extended FAB over a menu. _"On web, the FAB menu uses a menu component for an experience that's consistent with other desktop apps"_, under _Adaptive layout_, with a figure of a large window beside an Android compact window. The Accessibility tab's _Web_ section: _"a FAB menu is a combination of a FAB and a menu component. The FAB opens the menu."_ The Guidelines' _Usage_ says not to open a FAB menu from an extended FAB, which the web figure does.
8. **Motion:** the FAB transforms into the close button, and the items appear with the enter and exit transition, from the FAB's top trailing corner (Guidelines, _Behavior_, _Appearing_). The page states no duration, easing or order of the items, and the store has no motion token in the FAB menu's sets.
9. **`mx-fab`** at `5890ad549`: its host is `display: contents`, and its native `<button>` is the part `impl`. Its `size`, `color` and `tonal` write custom states. It has no invoker API, by `RD-125` property 3. #872 gives `size` and `color` the keywords `regular` and `tertiary` for their defaults.
10. **The close glyph:** `mx-input-chip`'s remove button draws an inline `<svg>` close glyph (`src/chip/input-chip.tpl.html`). No other element of the package draws a close glyph of its own: `mx-snackbar` takes one in its `close` slot.

## Design

### FM-D1 — The files

- `src/fab-menu/fab-menu.ts` (`mx-fab-menu`) and `src/fab-menu/fab-menu-item.ts` (`mx-fab-menu-item`), each an entry in `files.json`, `react.ts` and `package.json`'s `files`, with their templates, their styles under `src/fab-menu/styles/`, `fab-menu.mdx` and `fab-menu.stories.tsx`.
- **The traits.** `size`, `color` and `tonal` are a trait of their own module (`RD-79`), whose types are `mx-fab`'s `FABSize` and `FABColor`. `FABLike` isn't reused, because it has `extended`.
- **The tokens** are one package of `md.comp.fab-menu`, and one for each colour, scoped by `color`'s custom state, with `tertiary`'s on `:host` as `RD-194` property 2 has a default. The items inherit them through the flat tree, as `mx-menu`'s items inherit the menu's.

### FM-D2 — What each part draws

- **The host** is a host box (`RD-196` property 2), as large as its FAB, and draws nothing of its own. A page positions it, and FM-T5's rows do.
- **The FAB** is the shadow tree's `mx-fab`, as `mx-fab` draws it.
- **The close button** is a native `<button>` of the open part, with the close glyph of reading 10, the tokens of `RD-196` property 10, a state layer, a ripple and the focus indicator, as `mx-fab`'s button has them.
- **An item** is a native `<button>` in the item's shadow tree, with the `icon` slot and the label's slot in one row, the tokens of `RD-196` property 10, a state layer, a ripple and the focus indicator.

### FM-D3 — What the element does

`RD-196` properties 4 to 8 and 12, on the FAB's `click`, the close button's `click`, an item's `click` at the host, the popover's `toggle` and the host's `focusout`. The FAB's `aria-expanded` and the close button's are written in the shadow tree. The FAB menu's own sheet may anchor the open part to its FAB's part `impl`, which is the shadow tree's own element and the part `mx-fab` exports (`RD-171` property 1, for a tree that holds the FAB).

## The prototype checkpoint

**A prototype comes before the production design, if the owner approves it** ([Q2](#q2--does-a-prototype-come-first)), as [Architecture prototypes](../../.agents/docs/agent-workflow.md#architecture-prototypes) says. Three things are new to the package, and the owner judges them by using them:

- **The open part:** a popover in which a second button takes the place of a FAB that stays in the page's layout. No element does that today.
- **The motion:** a transformation from one element to another, across the top layer's boundary, for three FAB sizes. The page states no timing (reading 8).
- **The interaction:** focus that moves to the close button, an order of focus that differs from what the eye reads (the close button is first and lowest), and `Tab` through items that close the FAB menu when focus leaves it.

If any of the assumptions below fails, `RD-196` properties 4 to 7 change, and with them the rows. The rows of _Tests by layer_ are written for the design as proposed, and the amendment after the owner's evaluation states the rows that change.

### P1 — the prototype task

**For an implementer,** in an isolated worktree that the coordinator assigns, on a branch of its own, `proto/fab-menu-1` if the owner shelves it.

- **Build** `mx-fab-menu` and `mx-fab-menu-item` at the source paths of FM-D1, from the store's sets, with a Storybook story that has a page with a scrolling text, the FAB menu fixed at the window's bottom trailing corner with 16 margins, three items, controls for `size`, `color`, `tonal` and the direction, and a short window. The launch command is the package's Storybook recipe.
- **Read each assumption** in Chromium, Firefox and WebKit, and report each reading as an observation with its engine, or as not read:
  - **A1, the anchor:** the close button's top trailing corner is at the FAB's, within 0.5, for `regular`, `medium` and `large`, left to right and right to left, and after the window's size changes while the FAB menu is open.
  - **A2, focus:** a press on the FAB, `Enter` and `Space` move focus to the close button, the press included in WebKit, where a press doesn't focus a button. `Tab` goes through the items from the top and leaves after the last. `Escape`, the close button and an item each close the FAB menu and leave focus on the FAB.
  - **A3, scrolling:** with six items in a window 360 high, the items scroll, an item passes behind the close button, and `document.elementFromPoint` at the close button's centre is the close button while an item is under it.
  - **A4, the press outside and the second press:** a press outside closes the FAB menu once. A press on the close button closes it, and the release opens nothing.
  - **A5, the hidden FAB:** while the FAB menu is open, the FAB isn't in the accessibility tree (Chromium's tree by CDP), takes no press, and the host's box and the page's layout don't move.
  - **A6, the layering:** with the FAB menu in an ancestor that has `overflow: hidden` and below a later sibling with `position: fixed` and a `z-index`, the open part is drawn whole and on top.
  - **A7, the motion:** a candidate for `RD-196` property 11, with the springs and the items' order of entry that it uses, and under `prefers-reduced-motion: reduce` by `RD-148`. Each engine is either recorded on video or described frame by frame.
- **Not required:** the spec, visual and accessibility rows, a mutation suite, the documentation, the site's files and the size reading.
- **Stop** after the prototype is pushed, with its commit, its source paths, the launch command and the readings in a report in this directory. Then the owner evaluates it, and the architect amends `RD-196` and this plan.

## Stages

1. **P1,** if Q2 is (a), then the owner's evaluation and the architect's amendment.
2. **The production unit** on this branch: the elements, their JSDoc, `fab-menu.mdx` with the web form of `RD-196` property 13, the stories, the rows below, the entries of FM-D1, and the site's files: `components/fab-menu` in `packages/site/src/components/elements.ts`, and the content entry and icon that the site's `checkContent` then requires, with the keywords of `repo:RD-195` property 2.

## Tests by layer

The rows name no engine, and CI runs each in Chromium, Firefox and WebKit. Each witness removes the mechanism, and its row fails. A row's page places the FAB menu at a corner of the window, with `position: fixed`, unless the row says otherwise.

- **`fab-menu/fab-menu.browser.test.ts`**
  - **FM-T1, opening** (properties 4 and 6): a press, `Enter` and `Space` on the FAB each open the FAB menu, with focus on the close button. While it is open, the FAB takes no press, and the host's box is the same as when it is closed. **Witness:** without the focus move, the press row fails.
  - **FM-T2, the order of focus** (property 6): `Tab` from the close button focuses the items from the top, and `Tab` from the last item leaves the FAB menu and closes it. `Shift+Tab` from the close button closes it. An arrow key moves no focus. **Witness:** with the close button after the slot in the shadow tree, the order row fails.
  - **FM-T3, closing** (property 7): a press on the close button, `Escape` and an item's press each close it and leave focus on the FAB. A press outside closes it. An item's `click` cancelled by a listener on the document leaves it open, and one stopped on the item before it reaches the host leaves it open. A press on the close button opens nothing on its release. **Witness:** without the close on an item's `click`, the item row fails.
  - **FM-T4, the attributes** (properties 2 and 3): `size`, `color` and `tonal` on the host are the inner FAB's, both ways, and `color` sets the close button's container colour and an item's. **Witness:** with `color` not written on the FAB, the colour row fails.
  - **FM-T5, placement** (property 5): the close button's top trailing corner is the FAB's for each size, left to right and right to left. The last item's bottom is the close button's top less `close-button.between-space`, and the items are `menu-item.between-space` apart, each as wide as its content, aligned on the close button's trailing edge. **Witness:** without the anchor, the `large` row fails.
  - **FM-T6, scrolling** (property 5): with six items in a window too short for them, the items scroll, the first can be scrolled into view, and at the close button's centre the element at that point is the close button while an item is under it. **Witness:** with the items' scroll container ending above the close button, the row that finds an item under the close button fails.
  - **FM-T7, the layering** (property 4): inside an ancestor with `overflow: hidden` and below a later `position: fixed` sibling with a `z-index`, the element at each item's centre is that item. **Witness:** without `popover` on the open part, the row fails.
- **`fab-menu/fab-menu-a11y.browser.test.ts`:** property 8, in Chromium's tree by CDP and in the three engines through the elements' roles and states, as `menu-a11y.browser.test.ts` does: the FAB a button named by the host's `aria-label`, collapsed; open, the close button a button with the same name, expanded, and the FAB not in the tree; each item a button named by its label.
- **`fab-menu/fab-menu.spec.browser.test.ts`** (`test-visual-contract`): each token of `RD-196` property 10 compares with the drawn value, in each colour set, the states' elevations and state layers included, through the package's `effective` for a selected token. The close glyph's size is the token's.
- **`fab-menu/fab-menu.visual.browser.test.ts`:** closed, and open with three items, for each colour, in both directions. The owner records the baselines (`RD-13`).
- **The motion,** as P1's amendment states it, with `RD-148`'s row under `reduce`.
- **Node:** `package-entries` with the two entries, the runtime-shape snapshot of `traits-baseline`, and the site's rows for the new component.

## Size

No limit applies before the first release (`RD-24`). The implementer reports Brotli for `fab-menu/fab-menu`, `fab-menu/fab-menu-item` and `complete`, by composition (`CONTRIBUTING.md` §15).

## What the unit delivers

On this branch, one pull request, with `Closes #883`, opened with `record-baselines`:

- `packages/material-x/src/fab-menu/`: the two elements, their styles and tokens, the trait module, their JSDoc, `fab-menu.mdx` and `fab-menu.stories.tsx`;
- `files.json`, `react.ts`, `package.json`'s `files`;
- the site's files of stage 2;
- the rows above;
- `RD-196`'s status sentence, and a report in this directory.

## Out of scope

- An item that is a link, and an item that expands into another surface by a container transform (Guidelines, _Behavior_, _Expanding_), which is the page's own motion.
- Any change to `mx-fab` or `mx-menu`.
- `architecture.md`'s host boxes, `accessibility.md` and the README's list: a documentation unit after the merge, with its own pull request.

## Dependencies

- **#872 merges first.** `RD-196` property 2 takes `mx-fab`'s types and keywords, and `RD-194` property 3 has every `@attr` line name them. Starting after #872 keeps one source of the keywords.
- **The site's units,** by the owner's order. Nothing in this plan depends on them.

## Questions for the owner

### Q1 — Which form is the element?

The page has the expressive FAB menu and a web form (readings 1 and 7), and the epic has the owner confirm a component in the web spec before its implementation.

- **(a) The expressive FAB menu as `mx-fab-menu`,** and the web form as `mx-fab` with `mx-menu`, which the FAB menu's page shows. **Recommended:** it is the form that the page specifies, with its anatomy, its measurements and its six token sets, and the one that `repo:RD-90` property 2 makes an element. The web form needs no element: the package already opens an `mx-menu` from a button (`RD-171`, `RD-179`), and the page gives it only a gap of 4.
- **(b) The web form alone:** no new element, and `fab-menu.mdx` with a story of `mx-fab` and `mx-menu`. Nothing draws the FAB menu's token sets, and the epic's item closes with no element, an exception to `RD-90` property 2 that `RD-90` property 4 makes the owner's.
- **(c) One element that draws both forms,** the web form on a large window. Its role, its keys and its focus would change with the window's width, and the page draws the web form from an extended FAB, which its own guidelines rule out.

### Q2 — Does a prototype come first?

- **(a) P1, then the owner's evaluation, then the production unit.** **Recommended,** for [the three reasons above](#the-prototype-checkpoint).
- **(b) The production unit at once,** with P1's readings as the implementer's own checks, and a stop if an assumption fails.

## Record entries

- **[`repo:RD-196`](../decisions/RD-196.md)** — proposed. `.scripts/next-id.sh` handed out the number on 2026-12-20.

## Proposed queue items

For the coordinator, in [`work-queue.md`](../../.agents/docs/work-queue.md)'s form:

1. **#883 is blocked by #872.**
2. **After the merge, a documentation item:** _`architecture.md`, `accessibility.md` and the README don't list `mx-fab-menu` and `mx-fab-menu-item`. When done, each lists them. Size: small._

## Revisions

- **2026-12-20** — written.
