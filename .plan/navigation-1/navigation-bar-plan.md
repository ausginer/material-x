# `mx-navigation-bar` and `mx-navigation-item` — plan

**Status: decided as [`repo:RD-99`](../decisions/RD-99.md), with no question open. Ready for an implementer.** Written by the architect on 2026-12-03, on the coordinator's task for #481, on `material-x/navigation-1` from `origin/main` at `67ec4a685`. It is unit N2 of the [navigation report](navigation-report.md#units-and-order). Where the decision and this plan differ, the decision governs. Size: large. **Amended 2026-12-04** on P11 and P12, under [Rulings on the implementer's stops](#rulings-on-the-implementers-stops-2026-12-04).

**N2 is a unit of its own, on this branch, and N1, the badge, is another, on `material-x/badge-1`** ([`badge-plan.md`](https://github.com/ausginer/material-x/blob/material-x/badge-1/.plan/badge-1/badge-plan.md) there, `repo:RD-98`). The badge is its own public element and #420's member. It's small, and is reviewed and merged on its own. N2 needs it only for the badge slot's rows and the visual rows with badges. So the implementer may start N2 before N1 merges, and writes those rows once this branch has merged `origin/main` with N1. N2's pull request is opened after that merge.

## Readings

- **The page** [`components/navigation-bar`](https://m3.material.io/components/navigation-bar/specs), in the spec copy at release `2026-11-19_06-20-01`:
  - _Specs_, _Measurements_, figure `specs-6`:
    - a vertical bar is 6 + 32 + 4 + the label + 6 tall, with a 56×32 indicator;
    - a horizontal bar has a 40px indicator, centred in the 64px bar, which leaves 12px above and below;
    - the 64px is the store's `container.height`, and the 6px is `item.vertical.container.between-space` (`space75`).
  - The second _Measurements_ figure, `specs-8`, draws a 64px-wide vertical indicator and 12/16px padding. It disagrees with `specs-6` and with the store's `item.vertical.active-indicator.width` of 56px. The store and `specs-6` agree, so the rows read the store.
  - _Measurements_, figure `specs-7`:
    - _"Vertical navigation items dynamically change width to equally fit the container. Horizontal navigation items have a fixed width, so extra space is added to the ends of the navigation bar instead."_
    - No token or text gives a horizontal item's width. In the figure, at 1.95 figure pixels to the dp, the horizontal item's box is 140dp around a 92dp indicator: 24dp on each side. That is the plan's literal, and the owner compares it in the visual row.
  - _Guidelines_, _Selection_: _"The icon becomes filled and the active indicator expands from the center of the icon … The active indicator animation should only apply on one axis."_
  - _Accessibility_, _Visual indicators_: _"Use a filled icon with a bold label for selected destinations. For unselected destinations use an outlined icon with a medium label."_ The store's `md.sys.typescale.emphasized.label-medium.weight` is 700, and the label's `label-medium` weight is 500.
  - _Interaction & style_:
    - _"A touch ripple passes through the indicator"_;
    - when hovered, _"the active indicator appears in a reduced state"_;
    - _Text scaling and truncation_: the bar _"should grow vertically to accommodate larger labels"_, and _"It's okay for scaled text to wrap."_
  - _Label text_: _"Don't wrap or truncate text"_. Wrapping is allowed only for scaled text, and truncation never, up to 2x.
  - _Keyboard navigation_: Tab moves, and Space or Enter selects. _Initial focus_: the first item.
  - _Differences from M2_: _"Taller and no drop shadow."_
  - _Badges_: the badge overlaps the icon in both layouts. `components/badges`, _Measurements_:
    - a small badge's bottom leading corner is 6×6dp from the icon's top trailing corner;
    - a large badge's is 14dp below and 12dp in from it.
- **The store's sets** `md.comp.nav-bar` (23 tokens), `.item.vertical` and `.item.horizontal` (5 each), none deprecated. The table under [Tokens](#tokens) is what the bar reads.
- **material-x at `67ec4a685`:**
  - `text-field/TextFieldCore.ts` composes a constructor, takes an element's template fragment and adds `text-field-core.tpl.html`.
  - `button/link-button.ts` transfers `href` and `target` to its anchor.
  - `button-group/button-group-context.ts` passes the size to the members by context.
  - `button/styles/split/tokens.ts` renders a package's declarations onto slotted or inner parts with its own selectors.
  - `mx-icon` inherits `font-variation-settings` and uses Material Symbols Outlined by default.
  - `tests/support/input-commands.node.ts` emulates forced colors.

## The elements

### `mx-navigation-bar`

|  |  |
| --- | --- |
| Tag, entry | `mx-navigation-bar`, `navigation/navigation-bar` in `files.json`, typed in `react.ts` |
| Attribute | `layout`: `'horizontal'`. Omitted, the items are vertical |
| Slot | The default slot, for `mx-navigation-item` elements |
| Role | `navigation`, through `ElementInternals`. A page names it with `aria-label` |
| CSS property | `--md-navigation-bar-container-color` |
| Parts, events, methods | None |

### `mx-navigation-item`

|  |  |
| --- | --- |
| Tag, entry | `mx-navigation-item`, `navigation/navigation-item`, typed in `react.ts` |
| Attributes | `href`, `target`, as `mx-link-button`'s, and `selected` (boolean, reflected) |
| Slots | Default: the label. `icon`: an `mx-icon`. `badge`: an `mx-badge` |
| Part | `impl`, the anchor |
| CSS property | `--md-navigation-item-selected-icon-variation`, default `'FILL' 1` |
| Events, methods | None of its own. The anchor's `click` is the page's |

### The shared code (481-Q1)

- **`src/navigation/NavigationCore.ts`:**
  - `NavigationConstructor`, composed from `ControlledElement` with the traits the containers share;
  - `NavigationCore`, whose constructor takes an element's template fragment, styles and context value, as `TextFieldCore`'s does;
  - the navigation context, which carries the items' layout.
- **`navigation-core.tpl.html`:** the shared template. The bar adds no fragment. N3's rail adds its menu button and FAB slots as its own fragment, which is the text field's pattern for a template that has to differ.
- **`src/navigation/navigation-item.ts` and `navigation-item.tpl.html`:** the one item. Its anchor is the item's grid. Its grid items are:
  - the indicator, with its state layer and ripple;
  - the icon's box, around the `icon` slot;
  - the default slot, the label;
  - the `badge` slot, after the label in document order.
- **The item's sheet** draws both layouts from private custom properties, under its `vertical` or `horizontal` state, which the context gives. It reads every value that differs between containers from a property:
  - the indicator's size and its inline spaces;
  - the icon-to-label space, and the block spaces;
  - the label's type and both weights;
  - the item's inline padding;
  - every colour and state-layer opacity;
  - the badge's offsets.
- **Each container's sheet gives those properties its sets' values** on `::slotted(mx-navigation-item)`. The bar's comes from `md.comp.nav-bar` and its two item sets, and the item set by the bar's `layout`. The rail will give `md.comp.nav-rail.*`'s. The item's sheet and template don't import a container's tokens. N3 may add properties to the item's sheet for what only the rail has, such as an indicator that fills the item, and changes nothing that the bar reads.

The means of rendering the bar's packages onto the slotted items, a renderer as the split button's or rules in the sheet, is the implementer's.

## Tokens

| Set | Read | Not read |
| --- | --- | --- |
| `md.comp.nav-bar` | `container.color`, `container.height`, `container.shape`; `item.active.indicator.color`, `item.active-indicator.shape`; `item.active.*` and `item.inactive.*` icon and label colours; the hovered, focused and pressed state-layer colours and opacities; `item.icon.size`; `item.between-space` | `container.elevation`, `container.shadow-color` (`RD-99` property 9); `item.active-indicator.icon-label-space`, which each item set gives for its layout |
| `.item.vertical` | `label-text.font`, `active-indicator.height`, `.width`, `.icon-label-space`, `container.between-space` | — |
| `.item.horizontal` | `label-text.font`, `active-indicator.height`, `.leading-space`, `.trailing-space`, `.icon-label-space` | — |
| By name | `md.sys.typescale.emphasized.label-medium.weight` (the selected label) | — |

**Literals,** each with `source`, `reviewed` and `reason` in its row:

- a horizontal item's 24px inline padding (`specs-7`);
- the badge offsets (`components/badges`, _Measurements_);
- `'FILL' 1` (_Visual indicators_);
- the selection motion's one axis (_Selection_).

The motion's duration and easing are `expressive.fast-spatial`'s, 350ms and `cubic-bezier(0.42, 1.67, 0.21, 0.9)` (`motion-effects`), as the button's press, the list item's press and the FAB's unfold take them. It overshoots, as a spatial motion does.

## Required properties and their witnesses

Every row compares rendered values with tproc's as the `test-visual-contract` skill says, or with a literal that cites the official page. The rows name no engine.

| # | Property (`RD-99`) | Witness |
| --- | --- | --- |
| P1 | **The bar's box.** At least `container.height` tall with a one-line label in each layout. As wide as its containing block. `container.color`, no `box-shadow`, `container.shape`. | A spec row per layout. It fails if the bar takes `container.elevation`'s shadow, or a fixed height. |
| P2 | **Vertical items.** Equal widths that fill the bar. The indicator is 56×32 and centred on a 24px icon. `container.between-space` above the indicator. The label is `active-indicator.icon-label-space` below it, and is centred. | A spec row with three, four and five items, LTR. It fails with the horizontal set's values, or with items sized to content. |
| P3 | **Horizontal items.** The indicator is `active-indicator.height` tall and centred in the bar's block size. The icon is `leading-space` from the indicator's inline start, the label `icon-label-space` after the icon, and the indicator's end `trailing-space` after the label. The item is 24px wider on each side than its indicator. Widening the bar changes no item's width, and the space at the two ends is equal. | A spec row at two bar widths, LTR and RTL. It fails if items stretch, or if RTL doesn't mirror. |
| P4 | **Selection.** A selected item: indicator colour, `active` icon and label colours, `'FILL' 1` on the icon, and the label at the emphasized weight. An unselected one: no painted indicator, `inactive` colours, the variation and weight of its own type. Setting `--md-navigation-item-selected-icon-variation` changes the selected icon's variation. | A spec row per layout, for a selected and an unselected item. Each value is read from the rendered `mx-icon` and the label. |
| P5 | **States in the indicator's box.** Hovered with real pointer input, focused with Tab and pressed with the pointer commands, selected and unselected: the state layer's colour and opacity are the set's, and its box and radius are the indicator's. The focus indicator follows the indicator's box. | A spec row per state and selection, in the vertical layout, and a hovered and focused row in the horizontal one. It fails if the state layer covers the item's whole box. |
| P6 | **The label wraps.** In a vertical bar 240px wide with a label longer than its item, the label wraps, isn't clipped (`scrollWidth` ≤ `clientWidth`) and has no ellipsis, and the bar grows taller than `container.height`. | A spec row. It fails with `white-space: nowrap` or `text-overflow: ellipsis` on the label. |
| P7 | **The badge.** A small and a large `mx-badge` in the `badge` slot, in each layout, LTR and RTL: the badge's bottom leading corner is at the badges page's offset from the icon's top trailing corner. | A spec row per badge size, layout and direction. It fails if the offset doesn't mirror. Written after N1 merges. |
| P8 | **The link.** The anchor has the item's `href` and `target`, and they follow changes and removal. `selected` gives `aria-current="page"`, and its removal removes it. The item's accessible name is the label, then the badge's text or `label`. | Browser rows: attributes on the inner anchor, and `getByRole('link', { name })`. The badge's name row is written after N1 merges. |
| P9 | **Keyboard.** Tab visits the items in order, one stop each. Enter follows the link, to a fragment URL in the row. Space doesn't follow it, and its default isn't prevented. No item changes its own `selected` on activation. | Browser rows with real key presses. |
| P10 | **Layout by context.** An item in a bar has the `vertical` state. Setting `layout="horizontal"` gives it `horizontal`. Moving the item to another bar takes that bar's layout. | Browser rows. |
| P11 | **The landmark.** The bar's role is `navigation`, and a page's `aria-label` names it. | Two browser rows in `navigation-bar.browser.test.ts`. **The mechanism, in every engine:** the bar's internals' `role` is `navigation`, read with `internals()` from `@ydinjs/core/element.js` as `select-a11y.browser.test.ts` reads the select's, and the bar writes no `role` attribute on its host. **The tree, in Chromium:** under `describe.runIf(server.browser === 'chromium')`, as `list-roles.browser.test.ts` reads the list, `commands.readAccessibilityTree` gives the bar's node the role `navigation` and the name of the page's `aria-label`. Both fail with the internals' role removed. |
| P12 | **The selection motion.** With motion on, setting `selected` starts the indicator's animation, with `expressive.fast-spatial`'s duration and easing. Sought to a tenth of its duration, the indicator's block scale is 1 and its inline scale is strictly between 0 and 1. Sought to its midpoint, its block scale is 1 and its centre is the icon's centre. With reduced motion, the indicator is full at once. | Browser rows that seek the animation through `getAnimations()`, and one that compares its duration and easing with tproc's `expressive.fast-spatial` pair, imported from `@ydinjs/tproc/default/motion-effects.js` and not repeated as a literal. It fails without the animation, with an animation on both axes, or with another pair. |

**Witnesses for the implementer's report, in Chromium:**

- each container's values removed from the bar's sheet: P1 to P5 fail;
- the item's layout state ignored: P3 and P10 fail;
- the state layer drawn on the item's box: P5 fails;
- `aria-current` not written: P8 fails;
- the selection animation on both axes: P12 fails;
- the internals' role not given: P11's two rows fail;
- the item's pair changed to `standard.fast-spatial`: P12's timing row fails.

**Engines.** Tab and focus, hover, the accessibility tree across shadow roots, and animations differ between engines, so the unit asks for a feature proof. **P11's tree row is the one row with an engine condition,** because Chromium's is the only engine tree that a row can read. The gate holds the role's mechanism in every engine. The feature proof reads the landmark in Firefox's and WebKit's own trees with a probe, as the badge's review read B5 with [`b5-engine-names.ts`](../reviews/badge-1/b5-engine-names.ts) on `main`.

## Visual rows

`tests/navigation/navigation-bar.visual.browser.test.ts`, which adds four baselines and changes none. The pull request opens with `record-baselines` once the rows are in.

- **V1:** a vertical bar 400px wide with four items. The second is selected, the third has a small badge, and the fourth a large badge with `3`.
- **V2:** the same in a horizontal bar 720px wide.
- **V3:** V1 with `dir="rtl"`, and a large badge with `999+`.
- **V4:** V1 in forced colors, through the existing emulation command. Selection must stay visible through the filled icon and the weight. No row asserts it, and the owner reads it.

## Rows by layer

| Layer | File | What |
| --- | --- | --- |
| node | `tests/support/visual-contracts.node.ts` and its test | The bar's packages registered from `navigation/styles/bar/tokens.ts`'s exported signals |
| spec | `tests/navigation/navigation-bar.spec.browser.test.ts` | P1 to P7 |
| browser | `tests/navigation/navigation-item.browser.test.ts`, `navigation-bar.browser.test.ts` | P8 to P12 |
| visual | `tests/navigation/navigation-bar.visual.browser.test.ts` | V1 to V4 |
| suites that list elements | `tests/axe.browser.test.ts`, `traits-baseline.browser.test.ts`, `press-target`, `preflight-restore`, `package-entries.node.test.ts`, `manifest-exports.node.test.ts` | The two elements, as each suite lists the others |

The `test-component` and `test-visual-contract` skills govern placement and oracles.

## Documentation pages

- **`src/navigation/navigation-bar.mdx`** and **`navigation-bar.stories.tsx`:**
  - the bar and its items;
  - `layout` and the page's breakpoint: compact is vertical, medium is horizontal, and expanded windows use the rail, which N3 adds;
  - that the page places the bar at the window's bottom and selects the current item;
  - that each item needs `href`, a label and an icon;
  - the badge slot;
  - the selected icon's variation for icon fonts without fill;
  - Enter, and why not Space.
- **The item's JSDoc** carries its surface. It has no page of its own until the rail's page in N3 shares it.

## Work

1. `src/navigation/`:
   - `NavigationCore.ts`, `navigation-core.tpl.html`, the context;
   - `navigation-bar.ts`, `navigation-item.ts`, `navigation-item.tpl.html`;
   - `styles/item/` (structure and states from properties);
   - `styles/bar/` (`tokens.ts`, `main.styles.css`) giving the bar's values to its items.
2. `files.json`, `package.json`'s exports through the usual build, and `react.ts`.
3. The rows above, the visual rows, and the documentation pages.
4. A report in this directory: the witnesses' failing rows, the size reading, and `verify`'s state on the head.
5. `RD-99`'s status sentence once the pull request has its number.

## Size

No limit applies before the first release (`repo:RD-24`). The report gives Brotli for `navigation/navigation-bar`, `navigation/navigation-item` and `complete`, by composition (`CONTRIBUTING.md` §15).

## Stopping boundary

The implementer stops and returns to the architect if any of these happen:

- a row needs an engine condition, other than P11's Chromium tree row;
- slotted grid items can't carry the layouts without a second template;
- a value the item draws can't come from the container without importing its tokens;
- the accessible name doesn't include the slotted label in an engine;
- `layout` can't reach a moved item through context.

## Rulings on the implementer's stops, 2026-12-04

**By the architect, on the coordinator's task, on `material-x/navigation-1` at `cce66dd8f`,** from the [implementation report](navigation-bar-report.md#stopped) and its [P11 probe](checks/p11-landmark-chromium.txt). `RD-99` doesn't change: property 4 states the role and property 6 the inline-only growth, and neither names a motion or a witness.

**P11.** The witness was _"A browser row with `getByRole('navigation', { name })`"_. Vitest's locators compute roles in page script and don't read a role that `ElementInternals` gives, so that row fails in every engine, with or without the defect. Only an engine's own tree shows the landmark, and the gate reads Chromium's alone. The rows follow the rule that the badge's B5 note states, in [`badge-plan.md`](../badge-1/badge-plan.md) on `main`: **the gate holds the mechanism in every engine, and Chromium's own tree where it can read it.** `mx-list`'s internals role is held the same way. The stopping condition _a row needs an engine condition_ doesn't apply to that Chromium row, and the plan's text says so.

**P12.** The plan named the expressive fast spatial motion, and also called it _"the split button's press"_. Those two differed: the split button's menu button presses with `standard.fast-spatial`, the one pair in the package that isn't expressive. **The item takes `expressive.fast-spatial`,** as the implementer built it:

- Material's _Motion physics system_ (`m3-spec/pages/styles/motion/overview.md`, _How it works_): _"All component motion is driven by two tokens: expressive fast spatial and expressive fast effects"_. Expressive _"should be used for most situations"_. Spatial springs are for size, and _"This spring overshoots the final value and bounces into place"_. The indicator's growth is a change of size.
- It is the pair of every other component press and small move in the package: the button's press, the list item's press, the FAB's unfold, the button group's interaction and the text field's focus.
- The motion sentence now names those, and not the split button.

**The midpoint bound.** The row said that, sought to its midpoint, the inline size is _"strictly between 0 and the full one"_. With this pair the curve's output is 1.061 at half the duration: it reaches 1 at 28% and peaks near 1.09 at 40%. The bound was wrong, not the motion. The inline bound moves to a tenth of the duration, where both spatial pairs give about 0.40, so a later change of pair doesn't break it. The midpoint keeps the block scale and the centre. A row now holds the pair itself, which nothing held before.

**Rows the implementer writes next,** with the badge's rows, now that #492 is on `main`:

- `navigation-bar.browser.test.ts`, P11: _the bar's internals give the `navigation` role, and its host has no `role` attribute_, in every engine; and, under `describe.runIf(server.browser === 'chromium')`, _Chromium's tree has the bar as `navigation`, named by its `aria-label`_. Witness: the internals' role removed in `NavigationCore`. Both rows fail in Chromium, and the first in each engine.
- `navigation-item.browser.test.ts`, P12:
  - the existing midpoint row keeps its assertions, and its comment about the unasserted inline scale goes;
  - a row at a tenth of the duration: the block scale is 1, and the inline scale is above 0 and below 1. Its witnesses are the plan's: no transition fails it, and the fill at `scale: 0` fails the block scale;
  - a row that compares the transition's duration and easing with tproc's `expressive.fast-spatial` pair, from `motion-effects.js`, as the engine serializes them. Its witness is `standard.fast-spatial` in `styles/item/tokens.ts`, which keeps 350ms and fails on the easing.
- The report records the three witnesses in Chromium. The feature proof repeats the P11 and P12 witnesses in the three engines, since both mechanisms differ between engines.
