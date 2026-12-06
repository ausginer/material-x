# `mx-navigation-rail` — plan

**Status: decided as [`repo:RD-105`](../decisions/RD-105.md), with no question open. Ready for an implementer.** Written by the architect on 2026-12-04, on the coordinator's task for #521, on `material-x/navigation-rail-1` from `origin/main` at `138bb965a`. It is unit N3 of the [navigation report](../navigation-1/navigation-report.md#units-and-order), and builds on N2's [`navigation-bar-plan.md`](../navigation-1/navigation-bar-plan.md) and [`repo:RD-99`](../decisions/RD-99.md), merged in #515. Where the decision and this plan differ, the decision governs. Size: large. **Amended 2026-12-04** on the feature proof of #525, under [Rulings on the feature proof](#rulings-on-the-feature-proof-2026-12-04): R9, R15, R16, V2, V3 and the documentation pages.

**Not in this unit:** the modal expanded rail, which is N4. Also left out, and each can be added later without changing this surface:

- items centred on the block axis (_Container_: _"aligned as a group to the top or center"_);
- section headers between an expanded rail's items, which only the measurements figure draws;
- an indicator that fills the expanded item (_Active indicator_, and the `item.horizontal.full-width.*` tokens);
- the 80px narrow collapsed rail (`collapsed.narrow.container.width`), which no text of the page describes.

## Readings

- **The page** [`components/navigation-rail`](https://m3.material.io/components/navigation-rail/specs), in the spec copy at release `2026-11-19_06-20-01`, with its figures read from the cache. The figures draw 2 pixels to the dp.
  - _Specs_, _Measurements_, figure `specs-7`:
    - the collapsed rail is 96 wide. Its items are 4 apart, with 6 above the indicator and below the label;
    - the expanded rail is 220–360 wide. Its items are 56 apart, each as tall as its indicator. An icon starts 36 from the rail's inline start, which is 16 of `leading-space` after an indicator that starts 20 from it. 20 is `(96 − 56) / 2`, the inset of a collapsed item's indicator, so the icons share one inline centre in both rails;
    - the FAB's bottom is 40 above the first item, which is `item.header-space-minimum`.
  - _Common layouts_, figures `specs-8` (collapsed) and `specs-9` (expanded), measured:
    - no header: the first item's top at 44 (`top-space`);
    - a FAB only: the FAB's top at 44, the first item's at 140;
    - a menu only: the menu's icon centred at 72, the first item's top at 140;
    - a menu and a FAB: the FAB's top at 104, the first item's at 200. So the menu takes a 56-high row from 44 to 100, and the FAB starts 4 below it. The menu's centre and the FAB's start are at 48 and at 20 from the inline start, in both rails. No token gives the row or the 4.
  - _Anatomy_, `specs-3`, _Color_, `specs-4`, and _Badges_, `guidelines-23`: in both rails the badge overlaps the icon's top trailing corner. _Badges_' text says that in an expanded rail it _"should be placed next to the label text"_. The text wins, with the badges page's _Do_ and _Don't_ (`RD-105` property 7, amended 2026-12-04). Until then, the figures won.
  - _Color_: the legend gives an expanded selected label _"On secondary container (horizontal)"_. The store has one `item.active.label-text.color`, `secondary`, and the figures `specs-6` and `specs-7` draw the expanded selected label lighter than the unselected one, which is `secondary` and not `on-secondary-container`. The rows read the store. The legend's container colour, _"Surface container (optional)"_, is the store's `surface` too.
  - _States_ and figure `specs-6`: the target spans the rail's width, and the hovered and pressed layers are drawn in the hugging indicator while the pointer is beside it.
  - _Guidelines_: _Menu_, _"When the navigation rail is expanded, the menu icon should change"_; _FAB_, _"the FAB's resting elevation should be level 0"_; _Presentation_, the FAB _"should transition into an extended FAB"_, and the page's content adjusts; _Label text_, no truncation, and wrap if needed; _Resizing_, never the rail and the bar at once.
  - _Accessibility_: _Initial focus_ is the menu, the FAB or the first item; the keyboard table lists _"Tab / Arrows"_ and _"Space / Enter"_; _Text scaling_: items grow vertically.
  - _Behavior_, _Selection_: the bar's (`RD-99` property 6).
- **`styles/motion/overview`**, _Spring tokens_, _Speed_: _"Most motion should use the default speed, while smaller elements may use fast and larger elements may use slow."_ The rail's width takes `expressive.default-spatial`, 500ms and `cubic-bezier(0.38, 1.21, 0.22, 1)`, as `mx-list`'s sortable layout animation does.
- **The store's sets** `md.comp.nav-rail` (14 tokens), `.collapsed` (7), `.expanded` (9 and 2 deprecated), `.item` (10), `.item.vertical` (6) and `.item.horizontal` (5). The table under [Tokens](#tokens) is what the rail reads.
- **material-x at `138bb965a`:**
  - `navigation/NavigationCore.ts` composes `NavigationLike`, whose `layout` attribute it emits on the navigation context. `core/utils/useContext.ts` delivers a provider's attribute by name, so an item in a provider without `layout` connects vertical.
  - `navigation/styles/bar/tokens.ts` renders the bar's values onto `::slotted(mx-navigation-item)`, and `styles/item/main.styles.css` reads them.
  - `fab/fab.ts`: `extended="open"` or `"closed"`, the unfold, and `--md-fab-level`.
  - `button/icon-button.ts`: 40px by default, with `aria-*` mirrored to its button.

## The element

|  |  |
| --- | --- |
| Tag, entry | `mx-navigation-rail`, `navigation/navigation-rail` in `files.json`, typed in `react.ts` |
| Attribute | `expanded` (boolean, reflected) |
| Slots | Default: `mx-navigation-item` elements. `menu`: an `mx-icon-button`. `fab`: an `mx-fab` |
| Role | `navigation`, through `ElementInternals`. A page names it with `aria-label` |
| CSS property | `--md-navigation-rail-container-color` |
| Parts, events, methods | None |

**The shadow tree** is the rail's own fragment, the menu slot and the FAB slot in that order, before `NavigationCore`'s default slot. So Tab visits them in that order.

**The shared code.**

- **`NavigationCore` loses `layout`,** which moves to the bar. The core still composes the class, gives the role and provides the context. The context gives each item its layout as a value that the container computes: the bar from `layout`, the rail from `expanded`. The item reads the value at connection and on each change. `NAVIGATION_ELEMENTS` adds `mx-navigation-rail`.
- **The item's sheet** gains private properties for what only the rail sets, read with the bar's present values as their fallbacks:
  - a vertical item's inline padding (the bar's is 0);
  - a horizontal item whose box spans its container, with the indicator at its inline start, and the item's inline padding on each side (the bar's item is as wide as its indicator plus 24px on each side, and centred by the bar);
  - a vertical item's minimum block size;
  - the selected label's weight for the layout.
- **Values that are the same in every container,** the badge offsets and the selected icon's variation, may move from the bar's package to the item's own. The bar's rows don't change either way.
- **The item's JSDoc** names both containers.

## Tokens

| Set | Read | Not read |
| --- | --- | --- |
| `md.comp.nav-rail` | every token: the indicator colour, the `active` and `inactive` icon and label colours, the state layers' colours and opacities | — |
| `.collapsed` | `container.color`, `container.width`, `container.shape`, `top-space`, `item.vertical-space` | `container.elevation` (level 0); `narrow.container.width` |
| `.expanded` | `container.color`, `container.shape`, `container.width.minimum`, `.maximum`, `top-space` | `container.elevation` (level 0); `modal.*` (N4); the two deprecated tokens |
| `.item` | `icon.size`, `active-indicator.shape`, `.leading-space`, `.trailing-space`, `container.height`, `container.vertical-space`, `header-space-minimum` | `active-indicator.icon-label-space`, which each item set gives for its layout; `container.shape`, since the item draws no container; `short.container.height`, which equals the horizontal indicator's height that the rows read |
| `.item.vertical` | every token | — |
| `.item.horizontal` | `label-text.font`, `active-indicator.height`, `icon-label-space` | `full-width.*` |
| By name | `md.sys.typescale.emphasized.label-medium.weight` and `.label-large.weight` (the selected labels); `md.sys.elevation.level0` (the FAB's resting level) | — |

The expanded item's indicator inset is computed from tokens: `(collapsed.container.width − item.vertical.active-indicator.width) / 2`. The expanded item's trailing padding is the same inset.

**Literals,** each with `source`, `reviewed` and `reason` in its row:

- the menu's 56px row and the FAB's 4px below it (_Common layouts_, `specs-8` and `specs-9`);
- the badge offsets and `'FILL' 1`, as the bar's (`RD-99`).

## Required properties and their witnesses

Every row compares rendered values with tproc's as the `test-visual-contract` skill says, or with a literal that cites the official page. Each geometry row runs LTR and RTL unless it says otherwise.

| # | Property (`RD-105`) | Witness |
| --- | --- | --- |
| R1 | **The collapsed box.** `collapsed.container.width` wide, `collapsed.container.color`, no `box-shadow`, `collapsed.container.shape`. Setting `--md-navigation-rail-container-color` changes the colour. | A spec row. It fails with the expanded width, or with a shadow. |
| R2 | **The expanded box.** `expanded.container.width.minimum` wide, with the expanded colour and shape. A page's `inline-size: 300px` gives 300px, and `480px` gives `.maximum`. | A spec row at the three widths, after the transition has finished. It fails with a width by content. |
| R3 | **The header.** With a menu and a FAB: the menu's row starts at `top-space`, the menu's centre is half the collapsed width from the inline start and in the 56px row's centre, the FAB starts 4px after the row and at the computed inset from the inline start, and the first item starts `header-space-minimum` after the FAB. With a menu only, the FAB only and neither: the first item starts `header-space-minimum` after the header, or at `top-space`. In each rail. | A spec row per layout and per rail. It fails if the FAB is centred in the expanded rail, or with no space after the header. |
| R4 | **Collapsed items.** Each item is vertical, as wide as the collapsed rail and at least `item.container.height` tall. `item.container.vertical-space` is above its 56×32 indicator, which is centred on the icon. The label is `item.vertical.icon-label-space` below the indicator, in `label-medium`, inside the vertical set's leading and trailing spaces. Items are `collapsed.item.vertical-space` apart. | A spec row with three and seven items. It fails with the bar's values, or with no inline padding. |
| R5 | **Expanded items.** Each item is horizontal, spans the rail's inline size, and is `item.horizontal.active-indicator.height` tall, with no space between items. Its indicator starts at the computed inset, the icon `item.active-indicator.leading-space` after it, the label `item.horizontal.icon-label-space` after the icon in `label-large`, and the indicator ends `item.active-indicator.trailing-space` after the label. **Each icon's centre is at the same inline position as in the collapsed rail.** | A spec row at 220px and 360px. It fails if the indicator spans the item, if the item is only as wide as its indicator, or if the icons' centres differ between the rails. |
| R6 | **Selection.** In each rail, a selected item has the indicator colour, the `active` icon and label colours, `'FILL' 1`, and its own type's emphasized weight. An unselected one has no painted indicator and the `inactive` colours. | A spec row per rail, for a selected and an unselected item. It fails with the bar's colours, or with `label-medium`'s weight in the expanded rail. |
| R7 | **States in the indicator's box.** Hovered with real pointer input, focused with Tab and pressed with the pointer commands, selected and unselected, in each rail: the state layer's colour and opacity are the set's, and its box and radius are the indicator's. In the expanded rail, a pointer over the item's box past its indicator's end hovers it, and the state layer is still the indicator's box. A click there follows the link. | Spec rows per state and rail, and a browser row for the click. It fails if the item's box ends with its indicator, or if the state layer covers the item. |
| R8 | **Labels wrap.** A collapsed label longer than the item's content box wraps, isn't clipped and has no ellipsis, and the item grows taller than `item.container.height`. An expanded label longer than a 220px rail allows wraps inside the indicator, and the item grows. | A spec row per rail. It fails with `nowrap` or `text-overflow: ellipsis`. |
| R9 | **The badge** _(amended 2026-12-04)_. A small and a large `mx-badge`, the large one with `3` and with `999+`. Collapsed: the badge's bottom leading corner is at the badges page's offset from the icon's top trailing corner. Expanded: the badge's inline start is `item.horizontal.icon-label-space` after the label's inline end, its block centre is the label's, and the indicator ends `item.active-indicator.trailing-space` after the badge. The badge's box doesn't intersect the label's. | A spec row per badge size and rail. It fails if the expanded badge stays on the icon, or if the indicator ends at the label. |
| R10 | **The FAB rests at level 0.** A slotted `mx-fab` has no shadow at rest. A page's `--md-fab-level` on the FAB wins. | A spec row. It fails without the rail's value. |
| R11 | **Layout by context.** An item in a collapsed rail has `vertical`. Setting `expanded` gives it `horizontal`, and removing it gives `vertical` again. An item appended to an expanded rail is `horizontal` at once. An item moved from a horizontal bar to a collapsed rail is `vertical`. The rail has no `layout` attribute or property, and the bar's P10 rows still pass. | Browser rows. It fails if an item connects vertical in an expanded rail. |
| R12 | **The page owns the state.** Clicking the menu button and activating the FAB leave `expanded` as it was. Changing `expanded` changes no attribute of the menu button, the FAB or any item. | Browser rows that compare each slotted element's attributes before and after. |
| R13 | **The landmark.** The rail's internals give the role `navigation`, and its host has no `role` attribute. In Chromium's own tree, the rail's node is `navigation`, named by its `aria-label`. | Two browser rows in `navigation-rail.browser.test.ts`, as the bar's P11, the tree row under `describe.runIf(server.browser === 'chromium')`. Both fail with the internals' role removed. |
| R14 | **Keyboard.** Tab visits the menu, the FAB, then each item, one stop each, in each rail. No arrow key moves focus. | Browser rows with real key presses. |
| R15 | **The width's transition.** With motion on, setting `expanded` starts a transition of the rail's inline size with `expressive.default-spatial`'s duration and easing. Sought to a tenth of its duration, the width is strictly between the collapsed and the expanded width, and the items are already horizontal. Removing `expanded` runs it back. While it runs, in either direction, the rail is never wider than `.maximum`, also from a page's inline size of 480px _(amended 2026-12-04)_. The rail clips its content on the inline axis. With reduced motion, the width is the new one at once. | Browser rows that seek the transition through `getAnimations()`, and one that compares its duration and easing with tproc's pair, imported from `@ydinjs/tproc/default/motion-effects.js`. A reduced-motion file, as the item's. Each row toggles a rail whose style has been computed, as a page's rail is when its user activates the menu _(amended 2026-12-04)_. A row samples the width on each frame of a collapse from a page's 480px. It fails without the transition, or with another pair. The reduced-motion row fails without the reduced-motion rule, in each engine. |
| R16 | **Overflow on the block axis.** A rail 400px tall with seven items, a menu and a FAB scrolls its content, and the document doesn't scroll. | A browser row: the rail's `scrollHeight` exceeds its `clientHeight`, and user input on the rail, such as the wheel over it or a key that scrolls, moves the items _(amended 2026-12-04)_. It fails with `overflow-y: hidden`. |
| R17 | **The bar is unchanged.** Every row of the bar's plan passes, and its four baselines don't change. | The bar's existing files, and the `record-baselines` run, which must add the rail's baselines and change none of the bar's. |

**Witnesses for the implementer's report, in Chromium:**

- the rail's values removed from its sheet: R1 to R6 fail;
- the context delivering the provider's attribute again: R11's appended-item row fails;
- the expanded item's box ending with its indicator: R5 and R7 fail;
- the computed inset replaced by 16px: R5's icon-centre row fails;
- the transition removed: R15 fails;
- the pair changed to `expressive.fast-spatial`: R15's timing row fails;
- the internals' role not given: R13's two rows fail;
- the FAB's level not set by the rail: R10 fails.

**Engines.** Tab order across slots, hover, the accessibility tree and transitions differ between engines, so the unit asks for a feature proof. **R13's tree row is the one row with an engine condition,** as the bar's P11 is, by the same rule. The feature proof reads the landmark in Firefox's and WebKit's own trees with a probe, as the bar's did with [`p11-engine-trees.ts`](../reviews/navigation-1/p11-engine-trees.ts).

## Visual rows

`tests/navigation/navigation-rail.visual.browser.test.ts`, which adds four baselines and changes none. The pull request opens with `record-baselines` once the rows are in.

- **V1:** a collapsed rail 600px tall with a menu, a FAB and four items. The second is selected, the third has a small badge, and the fourth a large badge with `3`.
- **V2:** V1 expanded, after the transition, with the FAB `extended="open"` and a label.
- **V3:** V2 with `dir="rtl"`, and a large badge with `999+`. The menu's `menu_open` icon is mirrored, as the documentation's handler mirrors it _(amended 2026-12-04)_.
- **V4:** V1 in forced colors, through the existing emulation command. No row asserts it, and the owner reads it.

## Rows by layer

| Layer | File | What |
| --- | --- | --- |
| node | `tests/support/visual-contracts.node.ts` and its test | The rail's packages registered from `navigation/styles/rail/tokens.ts`'s exported signals |
| spec | `tests/navigation/navigation-rail.spec.browser.test.ts` | R1 to R10 |
| browser | `tests/navigation/navigation-rail.browser.test.ts`, `navigation-rail-reduced-motion.browser.test.ts`, and R11's moved-item row in `navigation-item.browser.test.ts` | R7's click, R11 to R16 |
| visual | `tests/navigation/navigation-rail.visual.browser.test.ts` | V1 to V4 |
| suites that list elements | `tests/axe.browser.test.ts`, `traits-baseline.browser.test.ts`, `press-target`, `preflight-restore`, `package-entries.node.test.ts`, `manifest-exports.node.test.ts` | The rail, as each suite lists the others |

`navigation.fixtures.ts` takes a rail beside the bar. The `test-component` and `test-visual-contract` skills govern placement and oracles.

## Documentation pages

- **`src/navigation/navigation-rail.mdx`** and **`navigation-rail.stories.tsx`:**
  - the collapsed and the expanded rail, with a menu, a FAB and both;
  - the page's handler on the menu button, which sets `expanded`, the button's `aria-expanded` and its icon (`menu` and `menu_open`), and the FAB's `extended`. In a right-to-left page the page mirrors `menu_open` _(amended 2026-12-04)_;
  - placing the rail on the leading edge, full height and fixed while the page scrolls, and a divider as a border on its inline end. The page's content beside it follows the rail's actual width, while the width transitions and at a wider expanded width _(amended 2026-12-04)_;
  - showing the rail from medium windows and the bar below them, never both, by the page's own query;
  - an expanded rail's extra destinations, which the page adds while it is expanded;
  - a wider expanded rail through `inline-size` on `mx-navigation-rail[expanded]`, up to 360px;
  - the items as on the bar's page, and a link to it.
- **`navigation-bar.mdx`** links the rail where it names it.

## Work

1. `src/navigation/`:
   - `NavigationCore.ts` and the context: `layout` moves to the bar, and the context carries the computed layout;
   - `navigation-rail.ts` and its template fragment;
   - `styles/item/`: the properties above;
   - `styles/rail/` (`tokens.ts`, `main.styles.css`), giving the rail's values to its items, its header and its FAB.
2. `files.json`, `package.json`'s exports through the usual build, and `react.ts`.
3. The rows above, the visual rows, and the documentation pages.
4. A report in this directory: the witnesses' failing rows, the size reading, and `verify`'s state on the head.
5. `RD-105`'s status sentence once the pull request has its number.

## Size

No limit applies before the first release (`repo:RD-24`). The report gives Brotli for `navigation/navigation-rail`, `navigation/navigation-item`, `navigation/navigation-bar` and `complete`, by composition (`CONTRIBUTING.md` §15), with the bar's and the item's change from `138bb965a`.

## Stopping boundary

The implementer stops and returns to the architect if any of these happen:

- a row needs an engine condition, other than R13's Chromium tree row;
- a change to the shared item or core changes a bar row or baseline;
- the context can't give an item its layout at connection without a `layout` attribute on the rail;
- the width's transition needs a feature that isn't Baseline, or script;
- Tab doesn't visit the menu, the FAB and the items in that order in an engine;
- the FAB's resting level can't be set from the rail without changing `mx-fab`.

## Rulings on the feature proof, 2026-12-04

**By the architect, on the coordinator's task, on `material-x/navigation-rail-1` at `55169643e`,** from the [feature proof](../reviews/navigation-rail-1/feature-proof-claude.md), read at `7dfd4fb90`, and `verify` [47432223718](https://github.com/ausginer/material-x/actions/runs/47432223718) on that commit. `RD-105` is amended for reviewer-3 and reviewer-5. The rows and the documentation above now say what holds, each marked _amended 2026-12-04_.

| Finding | Ruling | To |
| --- | --- | --- |
| reviewer-1 (B) | Confirmed. The element transitions in the three engines, and the rows toggle a rail that Firefox hasn't styled yet. R15's rows toggle a rail whose style has been computed, which is the state of a page's rail when its user activates the menu. | Implementer |
| reviewer-2 (B) | Confirmed, with reviewer-1's cause. The reduced-motion row fails without the reduced-motion rule, in each engine. | Implementer |
| reviewer-3 (A) | Confirmed, a defect of the element. `RD-105` property 5 now says that the width never passes `.maximum` while it changes, and R15 has a row for it. | Implementer |
| reviewer-4 (B) | Confirmed. R16's row scrolls the rail by user input, and fails with `overflow-y: hidden`. | Implementer |
| reviewer-5 (A) | Decided: in the expanded rail the badge follows the label (`RD-105` property 7, amended). R9 says where. The bar's badge stays on the icon in both its layouts, because the bar's page draws its horizontal badge there, so the bar's rows and baselines don't change (R17). | Implementer |
| reviewer-6 (B) | Confirmed. V3's baseline shows that the package's icon font doesn't mirror `menu_open` in a right-to-left page. `foundations/layout/bidirectionality-rtl` mirrors directional icons, and `specs-3` draws the arrow towards the rail's inline start, the way it collapses. `RD-105` property 3 gives the icon to the page, so the page mirrors it: the documentation's handler, the stories and V3's fixture do, with the page's own CSS on its icon. `mx-icon` doesn't change in this unit. | Implementer |
| reviewer-7 (B) | Confirmed. The documented placement keeps the page's content beside the rail's actual width, while the width transitions, and at `widerSnippet`'s width. | Implementer |
| reviewer-8 (C) | Confirmed. The line wraps at 80, as the comment's others do. | Implementer |

**The FAB in forced colors** (the coordinator's additional observation, from #526's V4): not a finding of this unit. [#240](https://github.com/ausginer/material-x/issues/240), `repo:RF-133`, already lists the FAB with no container and no outline in forced colors, with the filled buttons. V4 records the rail's FAB as it is, and the owner reads V4 knowing #240.

**The baselines.** The badge's place changes V2 and V3, and the mirrored icon changes V3. So #526's V2 and V3 no longer hold, and #526 isn't merged. After the repair, the `baselines` run proposes the rail's four baselines again. V1 and V4 shouldn't change from #526's.

**Witnesses for the implementer's report, in Chromium,** beside the plan's:

- the expanded badge left on the icon's corner: R9's expanded rows fail;
- the expanded badge's placement applied to the bar's horizontal items: the bar's badge rows fail (R17);
- `max-inline-size` under `[expanded]` only, as at `7dfd4fb90`: R15's collapse row from 480px fails;
- the reduced-motion rule removed: the reduced-motion row fails;
- `overflow-y: hidden` on the rail: R16's row fails.

The feature proof's recheck repeats the reduced-motion and `overflow-y: hidden` mutations in Firefox, and reads V2 and V3 as proposed again.

**The stopping boundary adds one case:** the expanded badge can't follow the label without a second template, or without a change to a bar row.

## RD-142, 2026-12-06

**Ruled by the architect, on `repo/site-1`,** on a defect that the owner saw in the site's collapsed rail: [`repo:RD-142`](../decisions/RD-142.md) supersedes the reading of the vertical set's `leading-space` and `.trailing-space` as a collapsed item's inline padding, which R4 and its witness made. They are the icon's spaces inside the indicator. A material-x unit implements it on its own branch, from these rows. The rows below replace R4 and R8. The other rows don't change.

| # | Property (`RD-105`, `RD-142`) | Witness |
| --- | --- | --- |
| R4 | **Collapsed items.** Each item is vertical, as wide as the collapsed rail and at least `item.container.height` tall. `item.container.vertical-space` is above its 56×32 indicator, which is centred on the icon. The label is `item.vertical.icon-label-space` below the indicator, in `label-medium`, and its box is as wide as the item. Items are `collapsed.item.vertical-space` apart. | A spec row with three and seven items, and a row whose label is one word wider than 64px and narrower than the item, such as _Components_, which is on one line. It fails with the bar's values, or with the vertical set's leading and trailing spaces as the item's inline padding. |
| R8 | **Labels wrap.** A collapsed label longer than the item's width wraps, isn't clipped and has no ellipsis, and the item grows taller than `item.container.height`. An expanded label longer than a 220px rail allows wraps inside the indicator, and the item grows. A label of several words breaks between words. A word wider than the label's box, in a page whose language the engine hyphenates, breaks with a hyphen at the end of the line; where the engine doesn't hyphenate it, the word still breaks inside the item. | A spec row per rail, and a row with a word wider than the collapsed item. It fails with `nowrap` or `text-overflow: ellipsis`, and, in an engine that hyphenates the page's language, without hyphenation. The unit's report says which engines hyphenate. |

**What R4 and R8 said before.** R4: _"The label is `item.vertical.icon-label-space` below the indicator, in `label-medium`, inside the vertical set's leading and trailing spaces."_ Its witness ended _"or with no inline padding"_. R8: _"A collapsed label longer than the item's content box wraps, isn't clipped and has no ellipsis, and the item grows taller than `item.container.height`. An expanded label longer than a 220px rail allows wraps inside the indicator, and the item grows."_ Its witness: _"A spec row per rail. It fails with `nowrap` or `text-overflow: ellipsis`."_

**The unit also owes:**

- `RD-142` property 3: if #569 has merged first, the site's box for an undefined collapsed item, in `packages/site`, follows the item's, so that the site plan's G5 holds;
- the rail's and the bar's documentation pages, where each says that a long label wraps: a long word is hyphenated where the browser hyphenates the page's language;
- `RD-142`'s status sentence once the pull request has its number;
- the `record-baselines` label, if a visual row draws a collapsed label wider than 64px.
