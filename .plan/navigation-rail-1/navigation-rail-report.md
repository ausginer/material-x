# `mx-navigation-rail` — implementation report

**The implementer's report on [`repo:RD-105`](../decisions/RD-105.md) and its [plan](navigation-rail-plan.md),** unit N3 of #521, on `material-x/navigation-rail-1` from `01d6720f0`. It covers the plan's _Work_ items 1 to 4. The implementation is `5f30f2bae`, in pull request #525. N4, the modal rail, isn't in this unit.

## What landed

| Path, under `packages/material-x/` | What |
| --- | --- |
| `src/navigation/navigation-context.ts` | `NAVIGATION_CTX`, whose value is a subscription to the container's computed layout, and `NAVIGATION_ELEMENTS` with the rail |
| `src/navigation/NavigationCore.ts` | `NavigationCore` extends `ControlledElement` and takes a layout source: the attribute's name and a function from its value to horizontal. It gives the role, the shared template and the context |
| `src/navigation/navigation-bar-like.ts`, `navigation-bar.ts` | `NavigationBarLike`, the trait of `layout`, which moved from the core to the bar. The bar composes it over `NavigationCore` |
| `src/navigation/navigation-rail-like.ts`, `navigation-rail.ts`, `navigation-rail.tpl.html` | `NavigationRailLike`, the trait of `expanded`, and `mx-navigation-rail`, whose fragment is the `menu` slot and the `fab` slot |
| `src/navigation/navigation-item.ts` | The item subscribes to the context's layout, and its JSDoc names both containers |
| `src/navigation/styles/item/` | The private properties that only the rail sets, and the badge offsets, which moved from the bar's package to the item's |
| `src/navigation/styles/rail/` | `navigationRailTokens`, `collapsedRailTokens`, `expandedRailTokens`, `railItemTokens`, `verticalItemTokens`, `horizontalItemTokens`, and the rail's sheet |
| `src/navigation/navigation-rail.mdx`, `navigation-rail.stories.tsx`, `navigation-bar.mdx` | The rail's page and stories, and the bar's link to the rail |
| `files.json`, `package.json` (the export), `src/react.ts`, `preflight-restore.css` | The rail's entry, its JSX and CSS-property types, and the restore file's three lists |
| `tests/navigation/` | `createRail`, `widthTransition` and `setExpanded` in the fixtures; the rail's spec, browser, reduced-motion and visual files; R11's moved-item row in `navigation-item.browser.test.ts` |
| `tests/support/visual-contracts.node.ts` and its test | The rail's six packages as contracts, with six node rows |
| `tests/axe.browser.test.ts`, `tests/traits-baseline.browser.test.ts` and its snapshot | Two axe rows, and the two traits |
| `tests/support/fonts/rail-icons.ttf`, its `README.md` | `edit`, `menu` and `menu_open`, for the visual rows' menu button and FAB |

**The context.** The provider's value is one function per container: it calls the item's callback with the current layout, and again on each change, until the returned function is called. The core keeps the layout in a closure, set from the attribute that its layout source names: the bar's `layout`, through `value === 'horizontal'`, and the rail's `expanded`, through `value !== null`. An attribute present at upgrade reaches `attrChanged` before the container connects, so an item that connects reads the current layout, as R11's parsed-attribute row checks. An item that no container answers is vertical, as before. `material-x`'s `useContext` wrapper, which reads the provider's attributes by name, isn't used by the item any more. The bar and the button group still share it.

**The rail's values.** Its packages render on three selectors. Its own values go on `:host`, the expanded set's on `:host([expanded])`. The item values go on `::slotted(mx-navigation-item)`, under `:host(:not([expanded]))` for the vertical set and `:host([expanded])` for the horizontal one. The groupers give the item's sheet its existing names: `item.container.vertical-space` is `container.between-space`, each item set's `icon-label-space` is `active-indicator.icon-label-space`, and the state layers' opacities are renamed as the bar's. The selected label's weight is appended per layout: `label-medium`'s emphasized weight collapsed, `label-large`'s expanded. `md.comp.nav-rail.item.vertical.active-indicator.width` is appended to the collapsed package, so that the host can compute the inset. The rendered CSS is `aube exec just debug src/navigation/styles/rail/main.css.ts`.

**The item's new properties,** each read with the value of a container that doesn't set it:

| Property | Fallback, the bar's | The rail's |
| --- | --- | --- |
| `--_item-container-height`, a vertical item's minimum block size | `auto` | `item.container.height` |
| `--_leading-space`, `--_trailing-space`, a vertical item's inline padding | `0` | the vertical set's |
| `--_indicator-end-track`, a sixth column after a horizontal indicator | `0px` | `minmax(0, 1fr)` |
| `--_indicator-align`, a horizontal indicator's block alignment | `center` | `stretch` |

A horizontal indicator spans columns 1 to 6 and has `min-block-size` in place of `block-size`. Centred, with no content, it is as tall as before. Stretched, it is as tall as the item, which a wrapped label makes taller than the indicator's own height. The `auto` label track takes its max-content before the `fr` track takes the rest, so the indicator hugs the icon and the label at the item's inline start. The expanded item's inline padding is the inset, through the bar's existing `--_padding-inline`.

**The rail's layout.** The host is a block box with `overflow-x: hidden` and `overflow-y: auto`, `top-space` above its content, and an `inline-size` transition. The menu's and the FAB's slots are boxes only while they hold an element, through `:has-slotted` and the package's polyfill, as the top app bar's are. The menu's slot is a grid with one column as wide as the collapsed rail and one 56px row. The FAB's slot starts at the inset. Each takes `header-space-minimum` after it, and the menu takes 4px instead when the FAB follows it. The default slot is a flex column with `collapsed.item.vertical-space` between items, and none while expanded. `::slotted(mx-fab)` sets `--md-fab-level` to level 0, which a page's own value on the FAB overrides.

## Deviations from the plan

- **`NavigationCore` composes no trait.** The plan says that the core still composes the class. `layout` is the bar's alone (`RD-105` property 1), so the bar's and the rail's traits are composed by each element over `NavigationCore`. The flattener composes over a class base, and `traits-baseline.json` shows `layout` and `observedAttributes` moved from the core's prototype to the bar's.
- **The trait `NavigationLike` is renamed `NavigationBarLike`,** and its module is `navigation-bar-like.ts`. It holds only the bar's attribute now. The public type `NavigationLayout` is exported from the bar as before, and `NavigationBarProperties` is the trait's props.
- **The selected label's weight needs no new property of the item.** The item already reads `--_item-active-label-text-weight`, and each of the rail's layout packages appends its own.
- **The badge offsets moved to the item's package,** `--_badge-offset-*`, as the plan allows. The bar's package no longer appends them. `'FILL' 1` stays the item sheet's fallback.
- **R10's rows read the FAB's shadow by its lengths.** At level 0 the FAB still declares a `box-shadow`, with transparent layers and zero offsets, blur and spread. The rows check that every length is 0, and not that the value is `none`.
- **R16 has no row on the document's scroll.** The test page is taller than the window for reasons outside the rail. The rows check the plan's witness: the rail keeps its 400px block size, its `scrollHeight` exceeds its `clientHeight`, and setting `scrollTop` moves the items.
- **R7's and the click row's pointer is 2px from the rail's inline end,** on the item's block centre. A point between the indicator's end and the item's end stays inside an item that is only as wide as its content and its padding, and the third witness didn't fail R7 with it.
- **R14's arrow rows** press each of the four arrow keys on a focused item and check that focus stays on it.
- **The width's transition is named `width` in Chromium's `CSSTransition.transitionProperty`.** `widthTransition()` accepts `inline-size` and `width`.
- **No press-target row,** as for the bar: the rail is a container, and `press-target.fixtures.ts` lists controls.
- **The visual rows load a second font,** `rail-icons.ttf`, for the menu button and the FAB. `navigation-icons.woff2` doesn't have their glyphs, and regenerating it can change the bar's baselines.

## Witnesses

Each mutation was applied to the source, the rail's three row files ran in Chromium (144 rows), and the source was restored, by [`witness-run.py`](checks/witness-run.py) at `5f30f2bae`. Each transcript lists the failing rows.

| Mutation | Rows that fail | Transcript |
| --- | --- | --- |
| The rail's values removed: `main.css.ts` renders no package | 109 of 144. R1: the widths and colours. R2: the minimum and the maximum. R3: all 16 header rows. R4: 21 rows. R5: 13 rows. R6: all 10 selection rows. Also R7's 28 state-layer rows, R8's two rows and R9's 8 rows | [witness-rail-values-removed.txt](checks/witness-rail-values-removed.txt) |
| The context delivers the provider's `layout` attribute again | 16. R11: the expanded rail, the appended item and the parsed attribute. R5: 12 rows. R8's expanded row | [witness-context-delivers-attribute.txt](checks/witness-context-delivers-attribute.txt) |
| The expanded item's box ends with its indicator: `align-items: start` on the expanded default slot | 10. R5: the item's width, at both widths and directions. R7: the hovered and pressed rows past the indicator, and the click past it, in each direction | [witness-expanded-box-ends-with-indicator.txt](checks/witness-expanded-box-ends-with-indicator.txt) |
| The computed inset replaced by 16px | 16. R5's icon-centre row and its inset row, at both widths and directions. R3: the eight rows with a FAB | [witness-inset-16px.txt](checks/witness-inset-16px.txt) |
| The transition removed | 3. R15: the timing row, the tenth row and the row back | [witness-transition-removed.txt](checks/witness-transition-removed.txt) |
| The pair changed to `expressive.fast-spatial` | 1. R15's timing row | [witness-pair-fast-spatial.txt](checks/witness-pair-fast-spatial.txt) |
| The internals' role not given: `useCore` without `role` in `NavigationCore` | 2. R13's two rows | [witness-role-not-given.txt](checks/witness-role-not-given.txt) |
| The FAB's level not set by the rail | 1. R10's level-0 row | [witness-fab-level-not-set.txt](checks/witness-fab-level-not-set.txt) |

Of R1 and R2, the corners, the no-shadow rows, the container colour property and the page's 300px pass with the values removed: both rails' shape is `corner.none`, an unset radius is also `0px`, the rail declares no shadow, and the other two are the page's own values. In one earlier run of the third mutation, before R7's point moved, R15's tenth row and row back also failed. Two later runs of the mutation, three runs of the rail's files and five of its browser file, unmutated, didn't reproduce it.

## Size

Brotli bytes, `aube exec just size` and then `aube exec size-limit --json`, by composition (`CONTRIBUTING.md` §15). No limit applies before the first release (`repo:RD-24`). The base is `138bb965a`'s `src`, `files.json`, `package.json` and restore file in the same tree. [Transcript](checks/size.txt).

| Row                          | `138bb965a` | `5f30f2bae` | Change |
| ---------------------------- | ----------- | ----------- | ------ |
| `navigation/navigation-bar`  | 1459        | 1458        | −1     |
| `navigation/navigation-item` | 3824        | 3806        | −18    |
| `navigation/navigation-rail` | —           | 1959        | new    |
| `complete`                   | 40775       | 41183       | +408   |

The bar's entry doesn't import the item's, and neither does the rail's, so each row holds its own element. The item's module no longer imports material-x's `useContext` wrapper or the trait's converters, and it gains the badge offsets. The reading gives their sum, not each part. The rail's entry carries `NavigationCore`, its own six packages and the has-slotted polyfill.

## Verification

In Chromium, in `packages/material-x`, at `5f30f2bae`.

| Command | Result |
| --- | --- |
| `aube exec just test --project browser --project spec --project node` | 96 files: 5188 passed, 4 skipped |
| `aube exec just test tests/navigation/` | 7 files, 251 passed, before the axe rows and the R7 change |
| The rail's spec, browser and reduced-motion files, three runs | 144 passed each |
| `aube exec just typecheck`, `aube exec just size` (the build) | Pass |
| `fmt`, `lint-fix`, `fmt`, `lint` on every changed file | No error. `lint` names the `.css` and `.tpl.html` files as ignored |

- **Visual rows** weren't run: they run in CI only, and the runner records their four baselines. A scratch render of the four fixtures in Chromium matched the page's figures: the header at 44, 104 and 200, the icons at the 48px column in both rails, and the expanded item's indicator hugging its content.
- **`traits-baseline.json`** was updated with `-u`. Its diff adds the rail, adds `NavigationBarLike` and `NavigationRailLike` and drops `NavigationLike` in every element, and moves `layout` and `observedAttributes` from `NavigationCore` to the bar.
- **The bar's rows** pass unchanged in the full run, and its visual files are unchanged.
- **Engines.** R13's tree row is the one row with an engine condition. The feature proof reads the landmark in Firefox's and WebKit's trees with a probe, and runs the plan's other engine-sensitive mutations there. `verify` runs every row in the three engines.

## Next

`verify` on the pushed head, and the four rail baselines, which the `record-baselines` run proposes and the owner merges into this branch. Then a feature proof of the unit.
