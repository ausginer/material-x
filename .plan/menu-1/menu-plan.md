# `mx-menu` and the select's menu on it — plan

**Planned 2026-12-02 by the architect, on `material-x/menu-1`,** for #419, requested by the coordinator. Read at `origin/main` `f158bb6ad`, after #406. The decisions are [`repo:RD-90`](../decisions/RD-90.md), the Material 3 Expressive scope rule, and [`repo:RD-91`](../decisions/RD-91.md), `mx-menu`, both recorded on this branch with the owner's rulings of 2026-12-01. [`repo:RD-72`](../decisions/RD-72.md) has a dated note for the two properties that they supersede. The unit is expected to close #414, read at r2: the plan names its properties and restates none. The labels `MN-…` are local to this plan.

## The answer in short

- **One unit, in two stages, on this branch and one pull request.** Stage 1 is `mx-menu` and `mx-menu-item` alone. Stage 2 puts the select's popup on an `mx-menu`, draws `mx-option` with the item's shared styles, and adds the select's `color`, which closes #414.
- **The menu's focus is on its items, and the select keeps `aria-activedescendant`.** The two never meet, because the menu moves focus only to its own items (`RD-91` property 7.2).
- **The select's slot stays its options' scroll container,** inside the menu's own scroll container, which then doesn't scroll. A probe read it in Chromium, Firefox and WebKit, so the select's reveal of the active option doesn't change and nothing reaches into the menu's shadow tree.
- **No value waits for the owner.** The container's block padding is 2, from the expressive redline ([ruling](#ruling-of-2026-12-02-on-the-expressive-redline)), and a divider has 2 above and below and 12 from each inline edge, `RD-91`'s Q2 (b) ([ruling](#ruling-of-2026-12-02-on-rd-91s-q2)).

## Inputs

`RD-72`, `RD-73`, `RD-75`, `RD-79`, `RD-81`, `RD-86`, `RD-90`, `RD-91`; #414 r2; #419's comments; `architecture.md` §Components; the select's source and rows at `f158bb6ad`; `@ydinjs/core`'s `ActiveDescendant`, `Typeahead`, `AttributeClaimer` and `useClickActivation`; the token sets `md.comp.menus`, `md.comp.menus.standard` and `md.comp.menus.vibrant`, at the store's release `2026-11-19_06-20-01`.

## Readings

1. **An invoker is the implicit anchor of a custom element's popover host,** for `popovertarget` and for `commandfor` with `command="toggle-popover"`, in Chromium, Firefox and WebKit. The host's shadow styles name no anchor and set `position-area: block-end span-inline-end`, and the menu opens with its top at the button's bottom and its left at the button's left ([probe](probes/menu-surface.browser.test.ts.txt), [reading](checks/menu-surface.txt)).
2. **A composing element's slot, slotted into a menu whose own slot is a flex column scroll container, can be the scroll container itself,** in the three engines. In a menu bounded at 200px, with twenty 40px items, the composing slot's `clientHeight` is 184 and its `scrollHeight` 800, and it scrolls. The menu's slot has `clientHeight` and `scrollHeight` both 184, and its `scrollTop` stays 0. The menu's `::slotted(*) { flex-shrink: 0 }` doesn't reach the composing slot: in the three engines it matches the elements that the slot assigns, and never the slot ([feature proof's reading](checks/feature-proof-readings.txt), probe "slotted"). So the composing slot keeps the initial `flex-shrink: 1`. It needs a box and `overflow-y: auto`, and as a scroll container its automatic minimum size is 0, so it shrinks to the menu's bounded size. A slotted element that isn't a slot is matched, and shrinks only by a rule of the tree that holds it, which stands over the menu's `::slotted(*)`. Alone, the menu's slot scrolls its own items, and an item keeps its 40px.
3. **The select today** keeps the popover, its placement, its motion and its elevation on a `div.menu` of its own template, and draws the menu with `createMenuPackage`, from the select sets' `menu.*` tokens and four values given by hand (`src/select/styles/utils.ts`). Its options read the menu's custom properties that they inherit from the select's host. Its rows find the menu by `[part=menu]` or `.menu`, and its slot inside it.
4. **The expressive sets** give, for the vertical menu: the container's shape (16), elevation (3) and colour; the item's height (44), leading and trailing space (16), top and bottom space (8), between space (12), shape (4) and the first and last item's shape (12) with an inner corner of 4; the icons' size (20); the label's, the supporting text's and the trailing supporting text's type; the focus indicator; and, in each colour style's set, the colours, the state layers, the disabled opacities and the selected item's colours. They give no block padding for the vertical menu's container: `group.padding` and `gap` are a group's (#414 r2's evidence).

## Design

### MN-D1 — The files

- `src/menu/menu.ts` (`mx-menu`) and `src/menu/menu-item.ts` (`mx-menu-item`), each an entry in `files.json`, `react.ts` and `package.json`'s `files`.
- **The item's shared core and styles** are in `src/menu/`, and `src/select/option.ts` imports them, as the select already imports the menu. The core holds the label's text, which the option's `label` export reads today, and the template's slots. The trait that holds `color` is in a module of its own (`RD-79`), and `mx-select` composes it.
- **The menu's tokens** are a package of `md.comp.menus` and the standard set on `:host`, and the vibrant set under `:host(:state(vibrant))`, rendered on the menu's host. Items, and the select's options, inherit them through the flat tree, as the options inherit the select's today. The select's `createMenuPackage`, `groupSelectMenuTokens`, `selectMenuAllowedTokensSelector` and `createSpecialMenuTokens` go, and its sets keep the field's tokens alone.

### MN-D2 — The menu's drawing

- **The host is the surface:** the container's colour, shape and elevation, the block padding, the entry and exit motion of `RD-91` property 11, and the default placement of property 4. The default placement is the select's without its three-item rule: below, spanning toward the inline end, the other sides as fallbacks, and shrunk to the space below when no side fits. _(Superseded 2026-12-15 by [`repo:RD-178`](../decisions/RD-178.md) property 2, from the merge of the pull request that implements it: the menu takes the three-item rule.)_ In RTL, the physical area follows the menu's direction, as the select's does.
- **The scroll container is the menu's slot,** a flex column whose slotted children don't shrink. A composing slot isn't one of them, as reading 2 has it.
- **The item:** its height, spaces and shape, the first and last item's shape, its label and supporting text stacked in one column between the leading and the trailing slot, its icons' size, its type and colours, its state layer for hover, focus and press, its focus indicator on `:focus-visible`, and its disabled opacities. The option draws the same, with its selected colours on `:state(selected)`, and its focus state layer on `:state(active)`, as today. **A selected disabled option** draws as disabled, in each colour style: each part takes the selected item's colour of the colour style's set, at the set's `menu-item.selected.disabled.*` opacity for that part, or its `menu-item.disabled.*` opacity where the set gives no selected one. The standard set's `menu-item.selected.disabled.*` colours equal its selected colours. The vibrant set gives no selected disabled colour and no container opacity, so the vibrant container takes the standard set's `menu-item.selected.disabled.container.opacity`, compared by that token's name as `RD-86` property 2 says ([ruling](#ruling-of-2026-12-02-on-the-feature-proof)).
- **A divider,** if Q1 is (a): an `mx-divider` child, with the space around it given by hand at the spec page's value.

### MN-D3 — The menu's behaviour

The keys, focus and activation are `RD-91` properties 5 and 6, on the host's `keydown` and `click`, and on the popover's `toggle`. The items are the `mx-menu-item` elements in the slot's flattened assigned elements. The close on focus loss listens for `focusout` to a target outside the menu's flat tree, as the select does: focus that moves to slotted content, a composing element's included, keeps the menu open.

_Superseded on 2026-12-07 by [`repo:RD-147`](../decisions/RD-147.md):_ **The close after activation** follows property 6 whatever the `click`'s propagation: the menu closes once the `click`'s dispatch has ended, unless a listener cancelled it, and a listener that stops the `click` without cancelling it, at any target and in either phase, doesn't keep the menu open. So the menu observes the `click` before a page listener can stop it, and decides only after the dispatch: a listener that a later target or phase reaches may still cancel it. A microtask queued from a listener doesn't wait for the dispatch, because the user agent runs microtasks after each listener of a `click` that it dispatches itself. The decision can be later than the dispatch's task, and no listener stays registered after it. A press on a disabled item still fires nothing and leaves the menu open. The mechanism is the implementer's ([ruling](#ruling-of-2026-12-02-on-the-feature-proof)).

`Escape` is the popover's close request, and `hidePopover()` returns focus to the element that had it.

### MN-D4 — The select on the menu

The select's template has `<mx-menu class="menu" part="menu" role="listbox" popover><slot></slot></mx-menu>`. Its sheet keeps the placement rules of `RD-72` property 5 and the three-item minimum on that element, and its slot's scroll rules state everything that makes the slot the options' scroll container, as reading 2 has it: `display: block`, and its rules on `main`, `overflow-y: auto` among them. It has no `flex` declaration, which nothing in the menu's rules calls for. At `d926b5634`, the slot's box comes only from `field.styles.css`'s `slot:has-slotted { display: block }`, a rule for the field's own slots, which the select's sheet also adopts. The elevation, the surface and the motion leave its sheet for the menu's. It writes its `color` on the menu. Nothing else in `select.ts` changes: `#menu`, `#slot`, the `beforetoggle` listener and `ActiveDescendant` keep their elements.

## Stages

1. **`mx-menu` and `mx-menu-item`,** with the shared item core and styles, the menu's tokens, its JSDoc, `menu.mdx` and stories, and its rows. The container's block padding is 2, with its row ([ruling](#ruling-of-2026-12-02-on-the-expressive-redline)).
2. **The select on the menu:** MN-D4, the option on the shared core and styles, the select's `color`, and #414's rows. The select's rows pass unedited, except the menu's spec rows, which #414 replaces, and its visual baselines.

## Waiting on the owner

- Nothing. `RD-91`'s Q2 is answered, (b).

## Stopping boundary

The implementer stops and returns to the architect if:

- **a select row that passes on `main` fails in an engine** because of stage 2, other than the menu's spec rows and the visual baselines. That is `RD-91` property 12's condition, and the fallback is the owner's call;
- **the menu needs a placement script,** or a CSS feature that the select doesn't already use, in an engine of the floor;
- **a property of `RD-91` 7 can't hold** without code in the menu that names the select or a listbox.

## Tests by layer

The rows name no engine, and CI runs each in Chromium, Firefox and WebKit. Each witness removes the mechanism, and its row fails. The menu's composition rows use a minimal composing element in the test file, which slots light content into an `mx-menu` of its shadow tree, so they hold without the select.

- **`menu/menu.browser.test.ts`**
  - **MN-T1, opening:** a `popovertarget` and a `commandfor` button each open the menu, which is placed below the button. **Witness:** without `popover` on the host, neither opens.
  - **MN-T2, focus and keys** (property 5): opening focuses the first item; `ArrowDown` from the last item focuses the first, and `ArrowUp` from the first the last; `Home` and `End`; a typed character focuses the next item whose label starts with it; a disabled item takes focus. **Witness:** without the wrap, the `ArrowDown` row fails.
  - **MN-T3, activation and closing** (properties 5 and 6): `Enter`, `Space` and a press on an enabled item fire one `click` at it and close the menu, and focus returns to the button; a `click` cancelled by a listener on the document leaves it open; a `click` that a listener on the item stops without cancelling it, and one that a capture listener on the document stops, close it; a disabled item fires nothing and stays open; `Escape` closes and returns focus; `Tab` closes it. **Witness:** without the close after `click`, the press row fails.
  - **MN-T4, composition** (property 7): with only foreign content, opening moves no focus and the host takes none (7.2), keys and presses on it do nothing (7.1), focus moving between two pieces of foreign content slotted through the composing element keeps it open (MN-D3), a `role="listbox"` written on the host is its role (7.3), an outer rule's `position-area` places it (7.4), the composing slot, whose rules state no `flex`, scrolls and the menu's slot doesn't (7.5), and `color="vibrant"` reaches the foreign content's inherited custom properties (7.6). **Witness:** a menu that focuses its first slotted element fails 7.2.
  - **MN-T5, `color`:** `:state(vibrant)` follows the attribute, both ways.
- **`menu/menu-a11y.browser.test.ts`:** a `menu` with `menuitem` children, a disabled item `aria-disabled`, and a divider a `separator` for Q1 (a), in Chromium's tree by CDP and in the three engines through the internals, as `select-a11y.browser.test.ts` does.
- **`menu/menu.spec.browser.test.ts`** (`test-visual-contract`): each part of reading 4 compares with its token, in each colour style, through the package's `effective` for a selected token and as `RD-86` property 2 says for a value given by hand.
- **`menu/menu.visual.browser.test.ts`:** a menu with icons, supporting text, a disabled item and the separation, in each colour style. The owner records the baselines (`RD-13`).
- **The select:** #414's rows replace the menu's spec rows in `select.spec.browser.test.ts`, in both colour styles, with a selected disabled option among them (MN-D2); `select.visual.browser.test.ts`'s open menu changes its baselines; every other select row passes unedited (`RD-91` property 13).
- **Node:** `package-entries` with the two entries, and the runtime-shape snapshot of `traits-baseline`.

## Size

No limit applies before the first release (`RD-24`). The implementer reports Brotli for `menu/menu`, `menu/menu-item`, `select/select` before and after, and `complete`, by composition (`CONTRIBUTING.md` §15).

## What the unit delivers

On this branch, one pull request, with `Closes #414` and `Closes #419`:

- `packages/material-x/src/menu/`: the two elements, the shared item core and styles, the trait module, the tokens, their JSDoc, `menu.mdx` and `menu.stories.tsx`;
- `src/select/`: MN-D4, the option on the shared core and styles, the `color` attribute in the select's JSDoc and `select.mdx`, and the removed menu package;
- `files.json`, `react.ts`, `package.json`'s `files`;
- the rows above;
- `RD-91`'s and `RD-72`'s status sentences, and a report in this directory.

The pull request opens with `record-baselines`, because the select's open menu draws differently.

## Out of scope

- Submenus, the horizontal menu, selectable items, and groups unless Q1 says so (`RD-91` property 2).
- #418's select redesign and its filter.
- `architecture.md`'s host boxes, `accessibility.md`'s menu section and the README's list: a documentation unit after the merge, with its own pull request.

## Questions for the owner

- None.

## Record entries

- **[`repo:RD-90`](../decisions/RD-90.md)** — the Material 3 Expressive scope rule, which supersedes `RD-72` property 10.
- **[`repo:RD-91`](../decisions/RD-91.md)** — `mx-menu`, the select's popup on it and `mx-option`'s shared core. It supersedes `RD-72` property 8 for the menu.
- **`repo:RD-72`** — a dated note for both.

Both numbers came from `.scripts/next-id.sh` on 2026-12-02.

## Proposed queue items

For the coordinator, under the epic #420, each in [`work-queue.md`](../../.agents/docs/work-queue.md)'s form, after this unit merges:

1. **A documentation item:** _`architecture.md`, `accessibility.md` and the README don't list `mx-menu` and `mx-menu-item`. When done, each lists them. Size: small._
2. **Menu groups,** if Q1 isn't (b) or (c): _`mx-menu` separates its items by dividers only. When done, a menu groups its items as the expressive menu does. Size: medium._
3. **Submenus, the horizontal menu and selectable items,** each its own item when the owner orders it.

## Ruling of 2026-12-02 on the feature proof

**Ruled by the architect** on the [feature proof](reviews/feature-proof-claude.md) of #429 at `f8a96a9fd`, committed at `d926b5634`, on the coordinator's request.

- _Dated 2026-12-07: [`repo:RD-147`](../decisions/RD-147.md) supersedes this ruling and MN-D3's paragraph *The close after activation*, on the owner's answer to `RD-91`'s Q3. A stopped `click` that doesn't reach the menu's host leaves it open._
- **feature-proof-2: the implementation changes, and `RD-91` property 6 doesn't.** Property 6, the JSDoc of both elements and `menu.mdx` make cancelling the `click` the only way to keep the menu open, as the platform's own activation behaviour does: a link follows its `href` whatever stopped its `click`, unless the `click` was cancelled. A page that stops propagation for its own reasons doesn't mean to keep the menu open, and a stopped `click` that keeps it open has no documented reason. The alternative, a documented exception for a stopped `click`, publishes an accident of the mechanism. No owner's answer is needed, because the published contract stands. MN-D3 states what the repair keeps, and MN-T3 has its rows.
- **feature-proof-6: the record changes, and two declarations go.** Reading 2 said that the composing slot's `flex: 0 1 auto` stands over the menu's `::slotted(*)`, which never matches that slot. Reading 2, MN-D2 and MN-D4 state the mechanism, and `RD-91` property 7.5 is amended to it. The implementer removes `flex: 0 1 auto` from the select's `.menu slot` and from the composing element in `tests/menu/menu.browser.test.ts`, and adds `display: block` to the select's `.menu slot` (MN-D4). The menu's source comment above its slot names a composing slot as one that its rule for slotted children doesn't reach.
- **feature-proof-1: the vibrant set's gap.** The required property is the proof's. The vibrant set gives a selected disabled item's opacities, and no colour and no container opacity. A selected item's colours are the closest that the set gives. The standard set's container opacity is the only token for a selected disabled container, and its 0.38 equals every other selected disabled opacity in both sets (MN-D2).
- **feature-proof-3** follows from property 7.1 and MN-D3, now worded _outside the menu's flat tree_. **feature-proof-4, 5 and 7** need no ruling. The divider's size in a bounded menu, feature-proof-5, doesn't wait on the owner's value for the space around it.

## Ruling of 2026-12-02 on the expressive redline

**Ruled by the architect** at `ae2656afd`, on the coordinator's request, from a screenshot of the expressive menus spec page's redline that the owner supplied, read by the architect. The owner answered (a) to #414's Q3 and to `RD-91`'s Q1, a literal from the spec page for each. The screenshot isn't committed: the values below are its record.

**The redline, in words.** It draws a vertical menu of two groups, in dp:

- **The container:** 2 between its top edge and the first item, and 2 between the last item and its bottom edge. 4 between each inline edge and the items. A corner of 16.
- **The items:** 48 high, with 2 between two items of a group. 12 from an item's inline start to its leading icon or its label, and 12 from its trailing icon or trailing text to its inline end. Icons 20, leading and trailing. 8 between an item's leading icon and its label, and between its label and its trailing text. A highlighted item's corner is 4, and 12 for the last item of the last group.
- **The groups:** two separate surfaces, 2 apart, with no line between them. The corner where the first group meets the gap is 8. The second group starts with a section label 32 high.

**What it gives.**

- **#414's Q3: the container's block padding is 2** at each block edge, a literal whose source is this record (`RD-91` property 10). The store's `group.padding` is also 2, but Q3 (a) chose the literal, so the row reads no token.
- **`RD-91`'s Q1 (a) has no value yet.** The redline separates groups by a gap and draws no divider, so the space around a divider isn't on it. `RD-91`'s Q2 asks for its source. The groups' own values agree with the store: `group.shape` 8, `group.padding` 2, `gap` 2.
- **Where the redline and the tokens differ, the tokens apply** (#414's Q2 (a)): the item is 44 high, `menu-item.height`, and the space between an item's parts is 12, `menu-item.between-space`. The leading and trailing space, 16, is the redline's 4 and 12 together.

**Not ruled:** the redline's 4 between the container's inline edges and the items, and its 2 between two items. No token gives either, the menu draws neither today, and no question asks for them. They would be a finding of their own, if the owner wants them.

**The implementation, for the implementer, on this branch:**

1. `src/menu/styles/default/tokens.ts`: `menu.container.padding.block` is `2px`. Its comment names this record as the value's source, and no longer waits for #414.
2. `src/menu/menu.mdx`: the sentence that says the block padding is 8px until the specification's value is confirmed says that it is 2, from the expressive spec page.
3. **The rows:** a row of the container's block padding in `tests/menu/menu.spec.browser.test.ts`, and one in `tests/select/select.spec.browser.test.ts` in each variant and colour style. Each compares the start and the end padding with a literal of `2px`, with `repo:RD-86` property 2's provenance: the source is `RD-91` property 10 and this ruling, reviewed 2026-12-02, and the reason is that no token of `md.comp.menus` gives the vertical menu's container block padding. The two file comments that say the padding has no row lose that sentence.
4. **The visual baselines** of the menu and of the select's open menu change, because the container is 12 shorter. They're re-recorded in CI, as `test-architecture.md` says.
5. `RD-91`'s second amendment names #429 in its status paragraph.

Witness: with `menu.container.padding.block` at `8px`, both new rows fail, and they pass at `2px`.

## Ruling of 2026-12-02 on `RD-91`'s Q2

**Ruled by the architect** on the owner's answer (b), relayed by the coordinator at `dd9f5cd13`. `RD-91` property 10 states the values and Q2's answer their source, which the architect read in Compose's own source.

**The implementation, for the implementer, on this branch:**

1. **The menu's styles:** an `mx-divider` in the menu's flat-tree content has 2 above and 2 below its line, and 12 between its line and each inline edge of the menu's container. The values are the menu's own, given by hand beside the block padding in `src/menu/styles/default/tokens.ts`, with a comment that names `RD-91` property 10. The divider's own tokens, its thickness and colour, don't change.
2. **The rows,** in `tests/menu/menu.spec.browser.test.ts`, in a menu whose divider is between two items: the space from the item above to the line, and from the line to the item below, is 2 each; the line starts 12 from the container's inline start and ends 12 from its inline end. Each row reads the boxes that the browser lays out, compares with a literal, and states `repo:RD-86` property 2's provenance: the source is `RD-91` property 10 and Q2's answer, which name `MenuDefaults.HorizontalDividerPadding` at androidx `f0a98e9b06ae`, reviewed 2026-12-02, and the reason is that no token of `md.comp.menus` gives a divider's space. One colour style is enough, because neither style's set changes a space.
3. **The visual baselines** of a menu with a divider change, which the menu's stories and visual rows draw. They're re-recorded in CI.
4. `RD-91`'s third amendment names #429 in its status paragraph.

Witness: with the divider's values removed from the menu's styles, the four rows fail, and they pass with them.

## Revisions

- **2026-12-02** — written, with `RD-90` and `RD-91`.
- **2026-12-02, the ruling on the feature proof** ([above](#ruling-of-2026-12-02-on-the-feature-proof)), with `RD-91` property 7.5 amended. Until then:
  - Reading 2 said: _"The composing tree's own rule, `flex: 0 1 auto; min-block-size: 0; overflow-y: auto` on its slot, stands over the menu's `::slotted(*) { flex-shrink: 0 }`."_
  - MN-D2's scroll container ended _"whose slotted children don't shrink, as reading 2 has it."_ Its item bullet had no sentence on a selected disabled option.
  - MN-D3 said: _"The close on focus loss listens for `focusout` to a target outside the menu, as the select does."_ It had no paragraph on the close after activation.
  - MN-D4 said: _"its slot's scroll rules gain `flex: 0 1 auto`."_
  - MN-T3 said _"a cancelled `click` leaves it open"_. MN-T4 had no row of focus between foreign content, and said _"the composing slot scrolls and the menu's slot doesn't (7.5)"_. The select's bullet had no selected disabled option.
- **2026-12-02, the ruling on the expressive redline** ([above](#ruling-of-2026-12-02-on-the-expressive-redline)), with `RD-91` property 10 amended and its Q2 added. Until then:
  - _The answer in short_ said: _"**Two values wait for the owner:** the container's block padding (#414's Q3), and the separation in the first unit (`RD-91`'s Q1), with the space around a divider if it is (a). Everything else is ready for an implementer."_
  - Stage 1 said: _"The block padding stays the select's 8px until #414's Q3 is answered, with no row (*Waiting on the owner*)."_
  - _Waiting on the owner_ had a bullet on #414's Q3: _"The menu draws 8px, the select's value today, until the answer. Then the value and its row follow the answer: a literal row with the spec page as its source for (a), or `md.comp.menus.group.padding` for (b). #414 doesn't close without that row."_ Its bullet on `RD-91`'s Q1 said: _"For (a), stage 1 adds the divider's space and its row, a literal from the spec page. For (b) or (c), the plan gains a group element first, and the architect amends it before stage 1 starts."_
  - _Questions for the owner_ listed `RD-91`'s Q1, recommended (a), and #414's Q3, recommended (a).
- **2026-12-02, `RD-91`'s Q2 restated,** when the owner confirmed that the expressive menu has dividers. Until then, _Waiting on the owner_'s bullet on Q2 said: _"For (a), stage 1 adds the divider's space and its row, a literal from the redline that the owner supplies. For (b), the plan gains a group element first, and the architect amends it before the implementer starts. For (c), nothing changes. Until the answer, the menu draws no space around a divider."_ _Questions for the owner_ recommended _"(a) if the spec page draws a divider, and (b) if it doesn't."_
- **2026-12-02, the ruling on `RD-91`'s Q2** ([above](#ruling-of-2026-12-02-on-rd-91s-q2)), with `RD-91` property 10 amended. Until then, _The answer in short_ said: _"**One value waits for the owner:** the space around a divider, `RD-91`'s Q2, because the expressive redline draws none. The container's block padding is 2, from that redline ([ruling](#ruling-of-2026-12-02-on-the-expressive-redline))."_ _Waiting on the owner_ said: _"**`RD-91`'s Q2, the space around a divider.** For (a) or (b), stage 1 adds the divider's space and its row, a literal with the answer's source. For (c), nothing changes. Until the answer, the menu draws no space around a divider."_ _Questions for the owner_ listed Q2, recommended (a) if a figure of the spec page measures a divider, and (b) if none does.
- **2026-12-02, the acceptance of #429** ([below](#acceptance-of-429-2026-12-02)), with #435 amended to r1, and #438 joining the unit once `main` brings #432. Nothing replaced.
- **2026-12-03, the acceptance of #438** ([below](#acceptance-of-438-2026-12-03)), which ends the open items of the acceptance of #429 for #438. Nothing replaced.

## Acceptance of #429, 2026-12-02

**Accepted by the architect at `3c082209c`,** the head of #429, against each issue that it closes, as its contract reads at that commit, on the coordinator's task, in slot b:

| Issue | Contract | Decisions it names |
| --- | --- | --- |
| #414 | #414 r5 | `repo:RD-86` property 2; `repo:RD-91` property 10, through Q3's answer |
| #419 | None: no `tier:` label, so a work item, judged by its record | `repo:RD-90`; `repo:RD-91` with its three amendments; this plan |
| #435 | #435 r1 | None |

#414 and #435 have an _Accepted for closure at `3c082209c`_ comment, because they have a `tier:` label ([Closing](../../.agents/docs/findings.md#closing)). #419 has none, so [`work-queue.md`](../../.agents/docs/work-queue.md#closing) closes it at the merge. Before posting, the architect read each issue's comments. #414 has Amendments 1 to 5 and two comments by the coordinator: a routing note, and Q3's answer, which the body records. #435 has Amendment 1, which this acceptance posted. #429 says `Closes` for all three. Main's finding tool, at `2f9f4216f`, reads #414 r5 and #435 r1. The branch's tool refuses #414 until `main` is merged in, for the edits that Amendments 4 and 5 record (#446).

**#435 needed its amendment first.** The coordinator relayed #432's recheck note: in WebKit, 5 of 17 failures that it logged fired no event, and r0 named only Banana. The architect's probe at `3c082209c` ([readings](checks/acceptance-435.txt), [probe](checks/acceptance-435-probe.py), [geometry](checks/acceptance-435-geometry.py)), one engine at a time:

- **r0's witness fails in Chromium at this head.** The menu's block padding is 2 px since `RD-91`'s second amendment, so Cherry's centre at the first keyframe, 89.6 px, is 0.4 px inside Banana's 46–90 px, the same in the three engines. Without the wait, the row fires at Banana in Firefox and WebKit and at Cherry in Chromium. An acceptance against r0 would say that a witness holds that doesn't.
- **The no-event outcome is #435's cause.** A copy of the row that presses Date, 9.2 px inside Cherry's final box at the first keyframe, fires at Cherry when the entry finishes before the press, and fires nothing when it finishes between the press and the release, in each engine. With the wait, it fires at Date, and the row at Cherry.

So Amendment 1 moves the witness to Date, adds the release to property 1, and adds the no-event outcome to _What happens_. The repair doesn't change, and nothing in it waits on the owner.

**What it rests on:**

- **`verify` 46969918205 passed at `3c082209c`,** with every job. That head has #434's baselines, merged at `d7532da05` and recorded at `3830b4ae9`, which the owner and the coordinator read: real icons, no focus ring, and one-line items with their label on their icons' axis.
- **#414 r5 property 1, and `RD-91`:** the [feature proof](reviews/feature-proof-claude.md) at `f8a96a9fd` and rechecks [1](reviews/recheck-claude.md) to [6](reviews/recheck-6-claude.md), each in the three engines. The [fifth](reviews/recheck-5-claude.md) reads the block padding and a divider's space against `RD-91`'s second and third amendments. The [sixth](reviews/recheck-6-claude.md) reads #414 r5 at `3830b4ae9`, and finds every one-line item `menu-item.height`, 44, with recheck-6-1 and recheck-6-2, both tier C.
- **`3c082209c` fixes recheck-6-1 and recheck-6-2,** read by the architect. It changes two test files and the report. The select's height row reads Apple, which has both icons, beside Banana, in both variants and both colour styles, and the menu spec's header names the axis row. The implementer's [witness](checks/recheck-6-fix-witness.txt) restores `grid-template-rows: auto auto`: the menu's 2 rows and the select's 4 new rows fail in Chromium, which is recheck-6-1's required property. No review followed. None is owed for rows that widen a witness: `verify` runs them in the three engines, and the implementer's mutation shows that they catch the defect.
- **#435 r1 property 1:** `press` in `select.browser.test.ts` settles the select's shadow-tree animations before it reads an option's point, unchanged since `72b9c236a`, which the [second recheck](reviews/recheck-2-claude.md) read. The witness is the architect's probe above. No review has read r1's witness: the reading is mechanical, and it is committed for any role to repeat.
- **#419:** the plan's stages and _What the unit delivers_ are on the branch, read by the feature proof and the rechecks. `RD-91`'s and `RD-72`'s status sentences name #429. `RD-90` holds without code.
- **No decision is minted, and no status sentence is owed.**

**`main` before the merge: not a `main`-only update.** #432 merges into `main` first, and #423 next. Simulated with `git merge-tree`, with `main` at `2f9f4216f`, and #432 at `ffe9c77bf` and #423 at `5c9a0ab09` each taken as a squash: the merge into this branch conflicts in two files under `packages/material-x/`, which both #432 and this branch change.

- `tests/select/select.spec.browser.test.ts`: #432 adds 118 lines, two `describe` blocks, just above the menu contract that this branch replaces.
- `tests/select/__screenshots__/select.visual.browser.test.ts/select-filled-open-chromium-linux.png`: #433 recorded it for #432's field, and #434 for this branch's menu. Neither image draws both.

#432's plan also gives this branch #438 r0, tier C, when it merges after #432: the select's `input-text.placeholder.color` entry goes, with #438's row (_Not in scope_ there, work list item 8). So the update is an implementer's, on this branch, and not the watcher's:

1. **Merge `main`.** The resolved `select.spec.browser.test.ts` is this branch's file at `3c082209c` with #432's 118 added lines and no other change. The conflicting image is re-recorded in step 3.
2. **#438 r0:** the entry and its comment leave `src/select/styles/default/tokens.ts`, and `select.spec.browser.test.ts` gains #438's row, property 2's witness. #429's description says `Closes #438`.
3. **The baselines:** the select's and the menu's visual rows that fail on the updated head are re-recorded by the `baselines` workflow, which the owner reads. `main` brings #415's comparator, which counts antialiased pixels, so the menu's baselines may fail too.
4. **A review** reads #438 r0 and the merge's resolution, and the architect then accepts #438.

**The acceptance of #414, #419 and #435 holds across that update** when:

- the merge brings only `main`'s commits, and resolves `select.spec.browser.test.ts` as step 1 says;
- after `3c082209c`, the branch's own changes under `packages/material-x/` are step 2's entry, comment and row, and baseline images under `tests/select/__screenshots__/` and `tests/menu/__screenshots__/`;
- the owner reads the re-recorded baselines;
- `verify` passes on the final head.

Otherwise, or after an amendment of #414 or #435, or a change of `RD-86` property 2, `RD-90` or `RD-91`, the acceptance is given again.

**Open, beyond the acceptance:**

- **#438, tier C:** steps 1 to 4. It isn't accepted here.
- **#429's description** still has a _Pending_ section that says the block padding draws 8px with no row and that a divider has no space of its own. Both have their rows since `a30a7f8b2`. It is the coordinator's to correct, with `Closes #438`.
- **The documentation item** in _Proposed queue items_ stays the coordinator's after the merge.
- No new finding.

**Next:** an implementer does steps 1 to 3 once #432 and #423 have merged, then a review does step 4. The owner merges #429 after the architect's acceptance of #438 and `verify` on the final head.

## Acceptance of #438, 2026-12-03

**Accepted by the architect at `779739d8d`,** the head of #429, against #438 r0, on the coordinator's task. The acceptance is on the condition that `verify` passes on #429's final head. Run 47126498182 on `779739d8d` was in progress when this record was written. #438 has a `tier:` label, so its _Accepted for closure_ comment names the head on which `verify` passes, once the coordinator relays it. #438 r0 names `repo:RD-20` for its engines and no other decision. This is step 4 of the [acceptance of #429](#acceptance-of-429-2026-12-02). Read from `origin`.

**The conditions of that acceptance hold at `779739d8d`:**

- **The merge `c52e8cc8a` brings only `main`'s commits.** Its second parent, `e77c28684`, is on `main`. Its tree differs from `git merge-tree`'s automatic merge of `74cac1259` and `e77c28684` only in the two files that conflict. `select.spec.browser.test.ts` is `3c082209c`'s file with 118 lines added and none removed. Those lines equal, in order, the 118 that `main` adds to the file after the merge base `be07abc74`. The conflicting image is `main`'s, re-recorded below.
- **After `3c082209c`, the branch's own changes under `packages/material-x/`** are those of `44223db4c` and `779739d8d`. `44223db4c` removes the entry and its comment from `src/select/styles/default/tokens.ts`, 3 lines, and adds the 21-line _select empty label contract_ block to `select.spec.browser.test.ts`. `779739d8d` changes one image. The other commits change only the record.
- **The owner read the re-recorded baseline.** #457, the `baselines` workflow's proposal, changes only `select-filled-open-chromium-linux.png`, and the owner merged it into the branch as `779739d8d`. The architect viewed it: #432's field, with the label above the value, over this branch's menu, where Banana is selected, Cherry disabled and Date active. Neither earlier image drew both. `verify` 46981066318 on `bc58e14a5` failed only that row, in Chromium.
- **`verify` on the final head:** pending, as stated above.

**#438 r0:**

- **Property 1 holds.** Nothing under `src/select/` names a placeholder colour, and nothing under `src/` reads `--_input-text-placeholder-color`, read with `git grep` at `779739d8d`. The [review](reviews/merge-main-438-claude.md) at `bc58e14a5` renders each exported package of the select's tokens. None declares the property, and the probe sees it when `3c082209c`'s entry is restored.
- **Property 2 holds, and the row is its witness.** The review's [readings](checks/review-438-readings.txt): the row compares an empty select's resting label with each set's `text-field.label-text.color`, resolved by name. It passes in the three engines, and fails in each with the entry removed and the field's label drawn in `--_input-text-placeholder-color` (#438's named failure), and with the label's colour declaration removed. It passes before the repair, in Chromium. `verify` 46981066318 passed the row in Firefox and WebKit.
- **The outlined row's limit,** which the review names: both sets resolve to `md.sys.color.on-surface-variant`, so today the outlined row can't tell the two sets apart. It resolves its token by name, so it fails if they ever differ. That is what the witness asks.

**The acceptance of #414, #419 and #435 holds,** because each of its conditions holds at this head, with `verify` still to pass.

**Across the coming merge of `main`,** after #455, both acceptances hold under the same conditions. The merge brings only `main`'s commits, and today it merges without a conflict. The owner reads any baseline that is re-recorded, and `verify` passes on the final head. #455 changes core's press-target styles, so a visual row of the select or the menu may need re-recording.

**No decision is minted, no status sentence is owed, and no new finding.**

**Next:** once `verify` passes on #429's final head, the architect posts _Accepted for closure at `<that head>`, revision 0_ on #438, on the coordinator's word. Then the owner merges #429.
