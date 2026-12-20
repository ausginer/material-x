# `mx-fab-menu` and `mx-fab-menu-item` — plan

**Planned 2026-12-20 by the architect, on `material-x/fab-menu-1`,** for #883, a member of epic #420, requested by the coordinator. Read at `origin/main` `5890ad549`. The decision is [`repo:RD-196`](../decisions/RD-196.md), proposed on this branch, and this plan restates none of its properties. The labels `FM-…` are local to this plan. The implementation waits for the site's units, and nothing here depends on when it starts, except #872, which has merged (_Dependencies_). **Revised 2026-12-20** on the owner's answers to Q1 and Q2 ([_The owner's answers_](#the-owners-answers)), and `RD-196` with it, and **again on 2026-12-20** on his answer to Q3 and his acceptance of `floating` as the default and of an extended FAB in both layouts, which change none of `RD-196`'s properties.

## The answer in short

- **One element draws both of the page's forms, and its `layout` chooses which** (the owner's answer to Q1, `RD-196` properties 1 and 14). `floating`, the default, is the expressive FAB menu: a close button in the FAB's place, above pill items, with its own token sets. `menu` is the web form: the FAB opens an `mx-menu`, and nothing transforms. No window width chooses the layout: the page does, as it chooses `mx-dialog`'s.
- **`mx-fab-menu` holds its own `mx-fab`** in both layouts, and writes its `size`, `color`, `extended` and `tonal` on it (`RD-196` properties 2 and 3).
- **The floating layout** opens a popover of its shadow tree in which a close button takes the FAB's place above the items, with the page's own focus and keys: focus moves to the close button, `Tab` goes through the items from the top, and the items are buttons (`RD-196` properties 4 to 11).
- **The menu layout** opens an `mx-menu` of its shadow tree, 4 from the FAB, with the menu's keys, focus, role, drawing and motion for the FAB menu's items (`RD-196` property 13). How `mx-menu` takes those items is the prototype's to find.
- **The prototype comes first** (the owner's answer to Q2), and builds both layouts.
- **In the menu layout, a press on the FAB opens the menu** (the owner's answer to [Q3](#q3--does-the-menu-layout-open-on-a-press), `RD-196` property 13).

## The owner's answers

On 2026-12-20, relayed by the coordinator:

- **Q2 (a):** the prototype comes first.
- **Q1 (c), with a change of the owner's:** one element draws both forms, and the form isn't chosen by the window's width but by an attribute, so that a developer who wants to depart from the spec can choose either form.
- **The owner's reading of the page,** given with the answer for the architect to test: _web_ means the desktop form and the expressive form the mobile one, the page leaning towards Android, and the desktop form is the menu simply unfolded by default, with nothing dynamic about it. Readings 7, 11 and 12 test it: the first two parts hold, with the page drawing the expressive form on desktop windows as well, and the third holds for _nothing dynamic_ and not for _unfolded by default_, if that means open without a press, which Q3 asked.

Later on 2026-12-20, relayed by the coordinator:

- **Q3 (a):** the menu layout opens on a press of the FAB, as the page says, and nothing transforms. `RD-196` property 13 stands as written.
- **The owner accepts** `floating` as the default layout (`RD-196` property 14 and its _Why_) and an extended FAB in both layouts (`RD-196` property 2 and its _Why_).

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
7. **The web form.** _"On web, the FAB menu opens from the FAB, and inherits its states and specs from the baseline menu component. The gap between the FAB and menu can vary, but 4dp is recommended"_ (Specs, _Measurements_), with a figure of an extended FAB over a menu. _"On web, the FAB menu uses a menu component for an experience that's consistent with other desktop apps"_, under _Adaptive layout_, with a figure of a large window beside an Android compact window. The Accessibility tab's _Web_ section: _"a FAB menu is a combination of a FAB and a menu component. The FAB opens the menu."_ The Guidelines' _Usage_ says not to open a FAB menu from an extended FAB, which the web figure does. **The figures** (Specs, `specs-15`; Guidelines, `guidelines-18`): the FAB is an extended FAB at the top, the window's top leading corner in the second, and the menu is below it, 4 from it, its leading edge on the FAB's. The menu is the menu component's: a column of text items, one with a trailing arrow, in the states _Enabled_, _Hovered_ and _Selected_, which are the menu's own. The FAB stays drawn above the open menu, and no close button replaces it. The page gives the web form no motion of its own, and no token set.
8. **Motion:** the FAB transforms into the close button, and the items appear with the enter and exit transition, from the FAB's top trailing corner (Guidelines, _Behavior_, _Appearing_). The page states no duration, easing or order of the items, and the store has no motion token in the FAB menu's sets.
9. **`mx-fab`** at `5890ad549`: its host is `display: contents`, and its native `<button>` is the part `impl`. Its `size`, `color` and `tonal` write custom states. It has no invoker API, by `RD-125` property 3. #872 gives `size` and `color` the keywords `regular` and `tertiary` for their defaults.
10. **The close glyph:** `mx-input-chip`'s remove button draws an inline `<svg>` close glyph (`src/chip/input-chip.tpl.html`). No other element of the package draws a close glyph of its own: `mx-snackbar` takes one in its `close` slot.
11. **The owner's reading, tested against the page.**
    - **_Web_ is the desktop form: holds.** The page names the web form by its platform, _"On web"_ (Specs, _Measurements_; Guidelines, _Adaptive layout_; Accessibility, _Web_), says that it is _"consistent with other desktop apps"_, and draws it in _"large window (left)"_ beside _"an Android compact window (right)"_ (`guidelines-18`).
    - **The page leans towards Android: holds.** The anatomy, the measurements, the six token sets, the behaviour, the motion and the accessibility labels, Android's under their own heading, are the expressive form's. The web form has three sentences and two figures, and inherits the rest from the menu component.
    - **The desktop form has nothing dynamic: holds, as _nothing transforms_.** The FAB stays as it is, no close button takes its place, and the menu is the menu component's, with no motion or state that the FAB menu's page gives it (reading 7).
    - **The desktop form is unfolded by default: doesn't hold, if it means open without a press.** _"On web, the FAB menu opens from the FAB"_ (Specs) and _"The FAB opens the menu"_ (Accessibility, _Web_); the Guidelines' _Usage_ conceals the actions _"when they're not needed"_. The plan reads _unfolded_ as the menu that drops from the FAB when it is pressed, with no transformation, and the owner answered [Q3](#q3--does-the-menu-layout-open-on-a-press) (a).
12. **The expressive form isn't the compact window's alone.** _"The FAB menu works in any window size"_, and _"In large and extra large windows, the FAB and FAB menu margins should increase from 16dp to 24dp"_, with a figure of the expressive form in a large window with 24 margins, captioned _"On desktop, use larger FABs and margins"_ (Guidelines, _Adaptive layout_, `guidelines-17`). So the page's choice of form follows neither the window's width alone nor the platform alone, which the owner's attribute leaves to the page.
13. **`mx-menu`** at `5890ad549`: its keys, focus, typeahead and activation apply to the `mx-menu-item` elements of its flat content alone, which it finds with `instanceof MenuItem` (`menu.ts`, `RD-91` property 7.1). Its place is `position-area: bottom span-right` with fallbacks, and its margin is 0, so a gap is the composing tree's rule (`RD-91` property 7.4). `mx-select` holds one over its slot (`RD-91` property 8). `mx-menu-item` has the slots `lead`, the default and `trail`, and `support`.
14. **`mx-fab`'s `FABLike`** (`src/fab/fab-like.ts`) is the four attributes `size`, `color`, `extended` and `tonal`, which the FAB menu writes on its FAB (`RD-196` property 2). #872 gives `extended` the keyword `none` for its default.

## Design

### FM-D1 — The files

- `src/fab-menu/fab-menu.ts` (`mx-fab-menu`) and `src/fab-menu/fab-menu-item.ts` (`mx-fab-menu-item`), each an entry in `files.json`, `react.ts` and `package.json`'s `files`, with their templates, their styles under `src/fab-menu/styles/`, `fab-menu.mdx` and `fab-menu.stories.tsx`.
- **The traits.** `size`, `color`, `extended` and `tonal` are `mx-fab`'s `FABLike`, reused, because it is those four attributes and their types (reading 14). `layout` is a trait of its own module (`RD-79`), with the type `FABMenuLayout`, `'floating' | 'menu'`.
- **The tokens** are one package of `md.comp.fab-menu`, and one for each colour, scoped by `color`'s custom state, with `tertiary`'s on `:host` as `RD-194` property 2 has a default. The items inherit them through the flat tree, as `mx-menu`'s items inherit the menu's. They apply in the floating layout. The menu layout's tokens are `mx-menu`'s and `mx-menu-item`'s, and its one literal is the gap of 4.

### FM-D2 — What each part draws

- **The host** is a host box (`RD-196` property 2), as large as its FAB, and draws nothing of its own. A page positions it, and FM-T5's rows do.
- **The FAB** is the shadow tree's `mx-fab`, as `mx-fab` draws it, with the `icon` slot and the `label` slot in its own.
- **The close button** is a native `<button>` of the open part, with the close glyph of reading 10, the tokens of `RD-196` property 10, a state layer, a ripple and the focus indicator, as `mx-fab`'s button has them.
- **An item in the floating layout** is a native `<button>` in the item's shadow tree, with the `icon` slot and the label's slot in one row, the tokens of `RD-196` property 10, a state layer, a ripple and the focus indicator.
- **The menu layout's open part** is the shadow tree's `mx-menu`, as it draws, over the FAB menu's slot of items, and **an item in it** draws as an `mx-menu-item` with its icon in the leading place. Which of `RD-196` property 13's two ways gives the item that drawing is P1's reading A8.

### FM-D3 — What the element does

In the floating layout, `RD-196` properties 4 to 8 and 12, on the FAB's `click`, the close button's `click`, an item's `click` at the host, the popover's `toggle` and the host's `focusout`. In the menu layout, property 13, on the FAB's `click` with the second-press guard of `RD-179`, and the menu's own listeners for the rest. A change of `layout` (property 14) closes the open part, and each item's role and drawing follow it: the FAB menu writes them on its slotted items, which are the elements that `RD-125` lets it take account of. The FAB's `aria-expanded` and the close button's are written in the shadow tree. The FAB menu's own sheet may anchor the open part to its FAB's part `impl`, which is the shadow tree's own element and the part `mx-fab` exports (`RD-171` property 1, for a tree that holds the FAB).

## The prototype checkpoint

**A prototype comes before the production design,** as the owner answered [Q2](#q2--does-a-prototype-come-first), and as [Architecture prototypes](../../.agents/docs/agent-workflow.md#architecture-prototypes) says. Four things are new to the package, and the owner judges them by using them:

- **The open part:** a popover in which a second button takes the place of a FAB that stays in the page's layout. No element does that today.
- **The motion:** a transformation from one element to another, across the top layer's boundary, for three FAB sizes. The page states no timing (reading 8).
- **The interaction:** focus that moves to the close button, an order of focus that differs from what the eye reads (the close button is first and lowest), and `Tab` through items that close the FAB menu when focus leaves it.
- **One item element in two layouts:** items that are buttons in the floating layout and `mx-menu`'s items in the menu layout, which `mx-menu` drives today only for `mx-menu-item` (reading 13), and an element whose role, drawing and open part change with an attribute.

If any of the assumptions below fails, `RD-196` properties 4 to 7, 13 or 14 change, and with them the rows. The rows of _Tests by layer_ are written for the design as proposed, and the amendment after the owner's evaluation states the rows that change.

### P1 — the prototype task

**For an implementer,** in an isolated worktree that the coordinator assigns, on a branch of its own, `proto/fab-menu-1` if the owner shelves it. It starts from this branch, which has `origin/main` merged in after #872's merge as `a6e4a4d18`, so that `mx-fab`'s keywords and this plan are both there.

- **Build** `mx-fab-menu` and `mx-fab-menu-item` at the source paths of FM-D1, both layouts, from the store's sets, with two Storybook stories. The first has a page with a scrolling text, the FAB menu fixed at the window's bottom trailing corner with 16 margins, three items with icons, controls for `layout`, `size`, `color`, `extended` with a label, `tonal` and the direction, and a short window. The second is the page's web figure: an extended FAB at the window's top leading corner with `layout="menu"` and four items. The launch command is the package's Storybook recipe.
- **Read each assumption** in Chromium, Firefox and WebKit, and report each reading as an observation with its engine, or as not read:
  - **A1, the anchor:** the close button's top trailing corner is at the FAB's, within 0.5, for `regular`, `medium` and `large`, left to right and right to left, and after the window's size changes while the FAB menu is open.
  - **A2, focus:** a press on the FAB, `Enter` and `Space` move focus to the close button, the press included in WebKit, where a press doesn't focus a button. `Tab` goes through the items from the top and leaves after the last. `Escape`, the close button and an item each close the FAB menu and leave focus on the FAB.
  - **A3, scrolling:** with six items in a window 360 high, the items scroll, an item passes behind the close button, and `document.elementFromPoint` at the close button's centre is the close button while an item is under it.
  - **A4, the press outside and the second press:** a press outside closes the FAB menu once. A press on the close button closes it, and the release opens nothing.
  - **A5, the hidden FAB:** while the FAB menu is open, the FAB isn't in the accessibility tree (Chromium's tree by CDP), takes no press, and the host's box and the page's layout don't move.
  - **A6, the layering:** with the FAB menu in an ancestor that has `overflow: hidden` and below a later sibling with `position: fixed` and a `z-index`, the open part is drawn whole and on top.
  - **A7, the motion:** a candidate for `RD-196` property 11, with the springs and the items' order of entry that it uses, from a regular, a medium, a large and an extended FAB, and under `prefers-reduced-motion: reduce` by `RD-148`. Each engine is either recorded on video or described frame by frame.
  - **A8, the menu layout:** how `mx-menu` takes `mx-fab-menu-item` as its item, by one of `RD-196` property 13's two ways, with the change to `mx-menu` that it needs, if any, and the select's rows (`mx-select`'s files under `tests/`) run against that change. Then, with it: a press on the FAB, `Enter` and `Space` open the menu with focus on the first item, 4 from the FAB's part `impl`, below it or, at the window's bottom corner, on the side that has room. The arrow keys, `Home`, `End` and typeahead move focus through the items, an item's press closes the menu, `Escape` returns focus to the FAB, and a second press on the FAB closes the menu and opens nothing. Each item draws as an `mx-menu-item` with its icon leading. The FAB stays drawn, and in Chromium's tree by CDP it is a button, expanded while the menu is open, with a popup of type `menu`, and each item is a `menuitem`.
  - **A9, the change of layout:** `layout` changed while the FAB menu is open closes it, with focus on the FAB if it was inside. Changed while it is closed, the next press opens the new layout's part, and each item's role in Chromium's tree by CDP, its tab stop and its drawing are the new layout's.
- **Not required:** the spec, visual and accessibility rows, a mutation suite, the documentation, the site's files and the size reading.
- **Stop** after the prototype is pushed, with its commit, its source paths, the launch command and the readings in a report in this directory. Then the owner evaluates it, and the architect amends `RD-196` and this plan: property 4's mechanism, property 11's motion, property 13's way of taking the items, and each row of _Tests by layer_ that a reading changes.

## Stages

1. **P1,** as the owner answered Q2, then the owner's evaluation and the architect's amendment.
2. **The production unit** on this branch: the elements, their JSDoc, `fab-menu.mdx` with both layouts and the guidance of `RD-196` properties 2 and 14, the stories, the rows below, the entries of FM-D1, and the site's files: `components/fab-menu` in `packages/site/src/components/elements.ts`, and the content entry and icon that the site's `checkContent` then requires, with the keywords of `repo:RD-195` property 2.

## Tests by layer

The rows name no engine, and CI runs each in Chromium, Firefox and WebKit. Each witness removes the mechanism, and its row fails. A row's page places the FAB menu at a corner of the window, with `position: fixed`, unless the row says otherwise. FM-T1 to FM-T7 are the floating layout's, with no `layout` on the host.

- **`fab-menu/fab-menu.browser.test.ts`**
  - **FM-T1, opening** (properties 4 and 6): a press, `Enter` and `Space` on the FAB each open the FAB menu, with focus on the close button. While it is open, the FAB takes no press, and the host's box is the same as when it is closed. **Witness:** without the focus move, the press row fails.
  - **FM-T2, the order of focus** (property 6): `Tab` from the close button focuses the items from the top, and `Tab` from the last item leaves the FAB menu and closes it. `Shift+Tab` from the close button closes it. An arrow key moves no focus. **Witness:** with the close button after the slot in the shadow tree, the order row fails.
  - **FM-T3, closing** (property 7): a press on the close button, `Escape` and an item's press each close it and leave focus on the FAB. A press outside closes it. An item's `click` cancelled by a listener on the document leaves it open, and one stopped on the item before it reaches the host leaves it open. A press on the close button opens nothing on its release. **Witness:** without the close on an item's `click`, the item row fails.
  - **FM-T4, the attributes** (properties 2 and 3): `size`, `color`, `extended` and `tonal` on the host are the inner FAB's, both ways, the `label` slot's text is the extended FAB's label, and `color` sets the close button's container colour and an item's. **Witness:** with `color` not written on the FAB, the colour row fails.
  - **FM-T5, placement** (property 5): the close button's top trailing corner is the FAB's for each size, left to right and right to left. The last item's bottom is the close button's top less `close-button.between-space`, and the items are `menu-item.between-space` apart, each as wide as its content, aligned on the close button's trailing edge. **Witness:** without the anchor, the `large` row fails.
  - **FM-T6, scrolling** (property 5): with six items in a window too short for them, the items scroll, the first can be scrolled into view, and at the close button's centre the element at that point is the close button while an item is under it. **Witness:** with the items' scroll container ending above the close button, the row that finds an item under the close button fails.
  - **FM-T7, the layering** (property 4): inside an ancestor with `overflow: hidden` and below a later `position: fixed` sibling with a `z-index`, the element at each item's centre is that item. **Witness:** without `popover` on the open part, the row fails.
  - **FM-T8, the menu layout** (properties 9 and 13), with `layout="menu"`: a press, `Enter` and `Space` on the FAB open the menu with focus on the first item, and the FAB stays drawn and takes the second press, which closes the menu. `ArrowDown` moves focus to the next item, an item's press closes the menu, and `Escape` returns focus to the FAB. The menu's top is 4 below the FAB's bottom, and at the window's bottom corner its bottom is 4 above the FAB's top. Each item's box is as `mx-menu-item`'s rows read it, its icon leading. **Witness:** without the composition of A8's answer, the `ArrowDown` row fails.
  - **FM-T9, the change of layout** (property 14): `layout` changed from `floating` to `menu` while the FAB menu is open closes it, with focus on the FAB, and the next press opens the menu with no close button. Changed back, the next press opens the close button. An item has a tab stop in the floating layout and none in the menu layout. **Witness:** without the close on the change, the first row fails.
- **`fab-menu/fab-menu-a11y.browser.test.ts`:** properties 8 and 13, in Chromium's tree by CDP and in the three engines through the elements' roles and states, as `menu-a11y.browser.test.ts` does. Floating: the FAB a button named by the host's `aria-label`, collapsed; open, the close button a button with the same name, expanded, and the FAB not in the tree; each item a button named by its label. Menu: the FAB a button with a popup of type `menu`, collapsed and then expanded, and in the tree while the menu is open; the menu a `menu`; each item a `menuitem` named by its label. An item's role follows a change of `layout`.
- **`fab-menu/fab-menu.spec.browser.test.ts`** (`test-visual-contract`): each token of `RD-196` property 10 compares with the drawn value, in each colour set, the states' elevations and state layers included, through the package's `effective` for a selected token. The close glyph's size is the token's. In the menu layout, the gap of 4 is a literal with `RD-86` property 2's provenance, citing the page's Specs tab, _Measurements_, _"4dp is recommended"_.
- **`fab-menu/fab-menu.visual.browser.test.ts`:** closed, and open with three items, for each colour, in both directions, in the floating layout; and the menu layout open from an extended FAB, as the page's web figure draws it, in both directions. The owner records the baselines (`RD-13`).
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
- Any change to `mx-fab`. A change to `mx-menu` only as P1's amendment states it, under `RD-91`, with the select's rows.
- A selected item in the menu layout, which the page's web figure draws and `mx-menu` doesn't have yet (`RD-91` property 2).
- A layout chosen by the element from the window's size (`RD-196` property 14).
- `architecture.md`'s host boxes, `accessibility.md` and the README's list: a documentation unit after the merge, with its own pull request.

## Dependencies

- **#872 merges first** (pull request #889). It merged on 2026-12-20 as `a6e4a4d18`, and this branch has `origin/main` merged in since. `RD-196` properties 2 and 14 take `mx-fab`'s types and keywords and add `layout`'s, and `RD-194` property 3 has every `@attr` line name them. Starting P1 after #872 keeps one source of the keywords.
- **The site's units,** by the owner's order. Nothing in this plan depends on them.

## Questions for the owner

### Q1 — Which form is the element?

The page has the expressive FAB menu and a web form (readings 1 and 7), and the epic has the owner confirm a component in the web spec before its implementation.

**Answered 2026-12-20: (c), with the owner's change** that an attribute chooses the form, not the window's width ([_The owner's answers_](#the-owners-answers)). `RD-196` properties 1, 13 and 14 apply it. The options as they were put:

- **(a) The expressive FAB menu as `mx-fab-menu`,** and the web form as `mx-fab` with `mx-menu`, which the FAB menu's page shows. **Recommended:** it is the form that the page specifies, with its anatomy, its measurements and its six token sets, and the one that `repo:RD-90` property 2 makes an element. The web form needs no element: the package already opens an `mx-menu` from a button (`RD-171`, `RD-179`), and the page gives it only a gap of 4.
- **(b) The web form alone:** no new element, and `fab-menu.mdx` with a story of `mx-fab` and `mx-menu`. Nothing draws the FAB menu's token sets, and the epic's item closes with no element, an exception to `RD-90` property 2 that `RD-90` property 4 makes the owner's.
- **(c) One element that draws both forms,** the web form on a large window. Its role, its keys and its focus would change with the window's width, and the page draws the web form from an extended FAB, which its own guidelines rule out.

### Q2 — Does a prototype come first?

**Answered 2026-12-20: (a).** The options as they were put:

- **(a) P1, then the owner's evaluation, then the production unit.** **Recommended,** for [the three reasons above](#the-prototype-checkpoint).
- **(b) The production unit at once,** with P1's readings as the implementer's own checks, and a stop if an assumption fails.

### Q3 — Does the menu layout open on a press?

The owner's reading has the desktop form _"the menu simply unfolded by default, with nothing dynamic about it"_. The page has the FAB open the menu (reading 11), and `RD-196` property 13 follows the page.

**Answered 2026-12-20: (a).** `RD-196` property 13 stands. The options as they were put:

- **(a) The FAB opens the menu on a press, and nothing transforms.** **Recommended:** the page says so twice, its guidelines conceal the actions until they're needed, and it is `mx-menu` from a button, which the package and its users already know. _Nothing dynamic_ holds: the FAB stays, and the menu has only its own entry and exit.
- **(b) The menu is drawn open while the FAB menu is in the page,** with no press, as a list below the FAB. The FAB then opens nothing, a menu that is always open has no closing and no `Escape`, and a page that wants that draws a list or buttons. `RD-196` property 13 would be rewritten, and A8 and FM-T8 with it.

## Record entries

- **[`repo:RD-196`](../decisions/RD-196.md)** — proposed, and revised on the owner's answers to Q1 and Q2. `.scripts/next-id.sh` handed out the number on 2026-12-20.

## Proposed queue items

For the coordinator, in [`work-queue.md`](../../.agents/docs/work-queue.md)'s form:

1. **#883 is blocked by #872.** Resolved: #872 merged as `a6e4a4d18`.
2. **After the merge, a documentation item:** _`architecture.md`, `accessibility.md` and the README don't list `mx-fab-menu` and `mx-fab-menu-item`. When done, each lists them. Size: small._

## Revisions

- **2026-12-20** — written.
- **2026-12-20** — revised on the owner's answers to Q1, (c) with the form chosen by an attribute, and Q2, (a), with `RD-196`: _The answer in short_, _The owner's answers_, readings 7 and 11 to 14, FM-D1 to FM-D3, the prototype checkpoint and P1's build and readings A7 to A9, the stages, FM-T4, FM-T8, FM-T9 and the accessibility, spec and visual rows, _Out of scope_, _Dependencies_, the answers under Q1 and Q2, and Q3.
- **2026-12-20** — on the owner's answer to Q3, (a), and his acceptance of `floating` as the default and of an extended FAB in both layouts: the header, _The answer in short_, _The owner's answers_, reading 11, P1's starting point, _Dependencies_, the proposed queue items and the answer under Q3. `RD-196` gained a paragraph, and none of its properties changed.
