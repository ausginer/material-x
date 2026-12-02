# `mx-menu` and the select's menu on it — plan

**Planned 2026-12-02 by the architect, on `material-x/menu-1`,** for #419, requested by the coordinator. Read at `origin/main` `f158bb6ad`, after #406. The decisions are [`repo:RD-90`](../decisions/RD-90.md), the Material 3 Expressive scope rule, and [`repo:RD-91`](../decisions/RD-91.md), `mx-menu`, both recorded on this branch with the owner's rulings of 2026-12-01. [`repo:RD-72`](../decisions/RD-72.md) has a dated note for the two properties that they supersede. The unit is expected to close #414, read at r2: the plan names its properties and restates none. The labels `MN-…` are local to this plan.

## The answer in short

- **One unit, in two stages, on this branch and one pull request.** Stage 1 is `mx-menu` and `mx-menu-item` alone. Stage 2 puts the select's popup on an `mx-menu`, draws `mx-option` with the item's shared styles, and adds the select's `color`, which closes #414.
- **The menu's focus is on its items, and the select keeps `aria-activedescendant`.** The two never meet, because the menu moves focus only to its own items (`RD-91` property 7.2).
- **The select's slot stays its options' scroll container,** inside the menu's own scroll container, which then doesn't scroll. A probe read it in Chromium, Firefox and WebKit, so the select's reveal of the active option doesn't change and nothing reaches into the menu's shadow tree.
- **Two values wait for the owner:** the container's block padding (#414's Q3), and the separation in the first unit (`RD-91`'s Q1), with the space around a divider if it is (a). Everything else is ready for an implementer.

## Inputs

`RD-72`, `RD-73`, `RD-75`, `RD-79`, `RD-81`, `RD-86`, `RD-90`, `RD-91`; #414 r2; #419's comments; `architecture.md` §Components; the select's source and rows at `f158bb6ad`; `@ydinjs/core`'s `ActiveDescendant`, `Typeahead`, `AttributeClaimer` and `useClickActivation`; the token sets `md.comp.menus`, `md.comp.menus.standard` and `md.comp.menus.vibrant`, at the store's release `2026-11-19_06-20-01`.

## Readings

1. **An invoker is the implicit anchor of a custom element's popover host,** for `popovertarget` and for `commandfor` with `command="toggle-popover"`, in Chromium, Firefox and WebKit. The host's shadow styles name no anchor and set `position-area: block-end span-inline-end`, and the menu opens with its top at the button's bottom and its left at the button's left ([probe](probes/menu-surface.browser.test.ts.txt), [reading](checks/menu-surface.txt)).
2. **A composing element's slot, slotted into a menu whose own slot is a flex column scroll container, can be the scroll container itself,** in the three engines. In a menu bounded at 200px, with twenty 40px items, the composing slot's `clientHeight` is 184 and its `scrollHeight` 800, and it scrolls. The menu's slot has `clientHeight` and `scrollHeight` both 184, and its `scrollTop` stays 0. The composing tree's own rule, `flex: 0 1 auto; min-block-size: 0; overflow-y: auto` on its slot, stands over the menu's `::slotted(*) { flex-shrink: 0 }`. Alone, the menu's slot scrolls its own items, and an item keeps its 40px.
3. **The select today** keeps the popover, its placement, its motion and its elevation on a `div.menu` of its own template, and draws the menu with `createMenuPackage`, from the select sets' `menu.*` tokens and four values given by hand (`src/select/styles/utils.ts`). Its options read the menu's custom properties that they inherit from the select's host. Its rows find the menu by `[part=menu]` or `.menu`, and its slot inside it.
4. **The expressive sets** give, for the vertical menu: the container's shape (16), elevation (3) and colour; the item's height (44), leading and trailing space (16), top and bottom space (8), between space (12), shape (4) and the first and last item's shape (12) with an inner corner of 4; the icons' size (20); the label's, the supporting text's and the trailing supporting text's type; the focus indicator; and, in each colour style's set, the colours, the state layers, the disabled opacities and the selected item's colours. They give no block padding for the vertical menu's container: `group.padding` and `gap` are a group's (#414 r2's evidence).

## Design

### MN-D1 — The files

- `src/menu/menu.ts` (`mx-menu`) and `src/menu/menu-item.ts` (`mx-menu-item`), each an entry in `files.json`, `react.ts` and `package.json`'s `files`.
- **The item's shared core and styles** are in `src/menu/`, and `src/select/option.ts` imports them, as the select already imports the menu. The core holds the label's text, which the option's `label` export reads today, and the template's slots. The trait that holds `color` is in a module of its own (`RD-79`), and `mx-select` composes it.
- **The menu's tokens** are a package of `md.comp.menus` and the standard set on `:host`, and the vibrant set under `:host(:state(vibrant))`, rendered on the menu's host. Items, and the select's options, inherit them through the flat tree, as the options inherit the select's today. The select's `createMenuPackage`, `groupSelectMenuTokens`, `selectMenuAllowedTokensSelector` and `createSpecialMenuTokens` go, and its sets keep the field's tokens alone.

### MN-D2 — The menu's drawing

- **The host is the surface:** the container's colour, shape and elevation, the block padding, the entry and exit motion of `RD-91` property 11, and the default placement of property 4. The default placement is the select's without its three-item rule: below, spanning toward the inline end, the other sides as fallbacks, and shrunk to the space below when no side fits. In RTL, the physical area follows the menu's direction, as the select's does.
- **The scroll container is the menu's slot,** a flex column whose slotted children don't shrink, as reading 2 has it.
- **The item:** its height, spaces and shape, the first and last item's shape, its label and supporting text stacked in one column between the leading and the trailing slot, its icons' size, its type and colours, its state layer for hover, focus and press, its focus indicator on `:focus-visible`, and its disabled opacities. The option draws the same, with its selected colours on `:state(selected)`, and its focus state layer on `:state(active)`, as today.
- **A divider,** if Q1 is (a): an `mx-divider` child, with the space around it given by hand at the spec page's value.

### MN-D3 — The menu's behaviour

The keys, focus and activation are `RD-91` properties 5 and 6, on the host's `keydown` and `click`, and on the popover's `toggle`. The items are the `mx-menu-item` elements in the slot's flattened assigned elements. The close on focus loss listens for `focusout` to a target outside the menu, as the select does. `Escape` is the popover's close request, and `hidePopover()` returns focus to the element that had it.

### MN-D4 — The select on the menu

The select's template has `<mx-menu class="menu" part="menu" role="listbox" popover><slot></slot></mx-menu>`. Its sheet keeps the placement rules of `RD-72` property 5 and the three-item minimum on that element, and its slot's scroll rules gain `flex: 0 1 auto`. The elevation, the surface and the motion leave its sheet for the menu's. It writes its `color` on the menu. Nothing else in `select.ts` changes: `#menu`, `#slot`, the `beforetoggle` listener and `ActiveDescendant` keep their elements.

## Stages

1. **`mx-menu` and `mx-menu-item`,** with the shared item core and styles, the menu's tokens, its JSDoc, `menu.mdx` and stories, and its rows. The block padding stays the select's 8px until #414's Q3 is answered, with no row (_Waiting on the owner_).
2. **The select on the menu:** MN-D4, the option on the shared core and styles, the select's `color`, and #414's rows. The select's rows pass unedited, except the menu's spec rows, which #414 replaces, and its visual baselines.

## Waiting on the owner

- **#414's Q3, the container's block padding.** The menu draws 8px, the select's value today, until the answer. Then the value and its row follow the answer: a literal row with the spec page as its source for (a), or `md.comp.menus.group.padding` for (b). #414 doesn't close without that row.
- **`RD-91`'s Q1, the separation.** For (a), stage 1 adds the divider's space and its row, a literal from the spec page. For (b) or (c), the plan gains a group element first, and the architect amends it before stage 1 starts.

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
  - **MN-T3, activation and closing** (properties 5 and 6): `Enter`, `Space` and a press on an enabled item fire one `click` at it and close the menu, and focus returns to the button; a cancelled `click` leaves it open; a disabled item fires nothing and stays open; `Escape` closes and returns focus; `Tab` closes it. **Witness:** without the close after `click`, the press row fails.
  - **MN-T4, composition** (property 7): with only foreign content, opening moves no focus and the host takes none (7.2), keys and presses on it do nothing (7.1), a `role="listbox"` written on the host is its role (7.3), an outer rule's `position-area` places it (7.4), the composing slot scrolls and the menu's slot doesn't (7.5), and `color="vibrant"` reaches the foreign content's inherited custom properties (7.6). **Witness:** a menu that focuses its first slotted element fails 7.2.
  - **MN-T5, `color`:** `:state(vibrant)` follows the attribute, both ways.
- **`menu/menu-a11y.browser.test.ts`:** a `menu` with `menuitem` children, a disabled item `aria-disabled`, and a divider a `separator` for Q1 (a), in Chromium's tree by CDP and in the three engines through the internals, as `select-a11y.browser.test.ts` does.
- **`menu/menu.spec.browser.test.ts`** (`test-visual-contract`): each part of reading 4 compares with its token, in each colour style, through the package's `effective` for a selected token and as `RD-86` property 2 says for a value given by hand.
- **`menu/menu.visual.browser.test.ts`:** a menu with icons, supporting text, a disabled item and the separation, in each colour style. The owner records the baselines (`RD-13`).
- **The select:** #414's rows replace the menu's spec rows in `select.spec.browser.test.ts`, in both colour styles; `select.visual.browser.test.ts`'s open menu changes its baselines; every other select row passes unedited (`RD-91` property 13).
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

- **`repo:RD-91`, [Q1: which separation does the first unit have?](../decisions/RD-91.md#q1--which-separation-does-the-first-unit-have)** Recommended: (a), dividers.
- **#414's Q3, the container's block padding,** asked in #414 r2. Recommended: (a), a literal from the spec page.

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

## Revisions

- **2026-12-02** — written, with `RD-90` and `RD-91`.