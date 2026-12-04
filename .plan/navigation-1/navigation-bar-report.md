# `mx-navigation-bar` and `mx-navigation-item` — implementation report

**The implementer's report on [`repo:RD-99`](../decisions/RD-99.md) and its [plan](navigation-bar-plan.md),** unit N2, on `material-x/navigation-1` from `54705a5ba`, which had merged `origin/main` at `aa047cd79`. It covers the plan's _Work_ items 1 to 3, except what needs `mx-badge`: N1 isn't on this branch yet. `verify`'s state and RD-99's status sentence are the coordinator's, once the pull request opens.

## What landed

| Path, under `packages/material-x/` | What |
| --- | --- |
| `src/navigation/navigation-context.ts` | `NavigationLike`, the trait of `layout`, and `NAVIGATION_CTX` with the elements that provide it |
| `src/navigation/NavigationCore.ts`, `navigation-core.tpl.html` | `NavigationConstructor`, `NavigationCore` (the `navigation` role through the internals, the shared template, the provider of `layout`) |
| `src/navigation/navigation-bar.ts` | `mx-navigation-bar`, which adds no fragment |
| `src/navigation/navigation-item.ts`, `navigation-item.tpl.html` | `mx-navigation-item`: the anchor with `useLinkable`, `selected` to the `selected` state and `aria-current="page"`, the ripple in the indicator, and the layout state from the context |
| `src/navigation/styles/item/` | The item's sheet, drawn from the container's private properties, and its own package: the selection motion and the focus tokens |
| `src/navigation/styles/bar/` | `navigationBarTokens`, `verticalItemTokens`, `horizontalItemTokens`, and the bar's sheet |
| `src/navigation/navigation-bar.mdx`, `navigation-bar.stories.tsx` | The documentation page and its stories |
| `files.json`, `package.json` (`files` and the two exports), `src/react.ts`, `preflight-restore.css` | The two entries, their JSX and CSS-property types, and the restore file's three lists |
| `tests/navigation/` | `navigation.fixtures.ts`, the browser, spec and visual files |
| `tests/support/visual-contracts.node.ts` and its test | The contracts `navigation-bar`, `navigation-bar.item.vertical` and `navigation-bar.item.horizontal` |
| `tests/axe.browser.test.ts`, `tests/traits-baseline.browser.test.ts` and its snapshot | Four axe rows, and `NavigationLike` |
| `tests/support/fonts/navigation-icons.woff2`, its `README.md` | Four Material Symbols glyphs with a `FILL` axis, for the visual rows |

**How the container gives its values.** The bar's three packages render on two selectors. `md.comp.nav-bar`'s container tokens and `item.between-space` go on `:host`. Its item tokens go on `::slotted(mx-navigation-item)`, and so does the item set that the bar's `layout` selects: `:host(:not([layout='horizontal'])) ::slotted(mx-navigation-item)` for the vertical set, and `:host([layout='horizontal']) ::slotted(mx-navigation-item)` for the horizontal one. The item's sheet names those properties and imports no container's tokens. The rendered CSS is `aube exec just debug src/navigation/styles/bar/main.css.ts`.

**How the item is laid out.** The anchor is a grid, and the host is `display: contents`, so the anchor is the bar's grid item. The bar's columns are `minmax(0, 1fr)` for vertical items and `auto` with `justify-content: center` for horizontal ones. The icon has a grid area of its own, `icon`, as large as the icon, in both layouts. The badge's slot is absolutely positioned in that area, so its containing block is the icon's box, and the slotted badge's `inset-inline-start` and `inset-block-end` put its bottom leading corner at the offsets. The vertical tracks have fixed sizes, so an item keeps its content at the top when another item's label makes the bar taller.

**The indicator and the states.** The indicator is one element. Its `::before` is the fill, at `scale: 0 1` unless selected. The ripple is in the indicator, so its hover layer, its press wave and the focus layer have the indicator's box and radius, selected or not. The focus outline is on the indicator. The transition is in the selected rule only, so the fill grows when the item is selected and disappears at once when it isn't. A horizontal fill grows from the icon's centre: `transform-origin` is the leading space plus half the icon, from the end in RTL.

## Deviations from the plan

- **The context is in `navigation-context.ts`, not `NavigationCore.ts`.** The item imports the context and the trait's converters. From `NavigationCore.ts` it would import the container's class too.
- **`NavigationCore`'s constructor takes the styles and an optional fragment, and no context value.** The value is the button group's shape, `{ emitter, provider }`, which the constructor builds from the host. So `layout` is in `NavigationLike`, which `NavigationConstructor` composes. N3's rail gets `layout` with it. If the rail's items take their layout from another attribute, N3 changes the trait or the value.
- **The state layers' opacities.** `md.comp.nav-bar` gives them for an active item only: `item.active.{hovered,focused,pressed}.state-layer.opacity`. The bar's grouper renames them `item.{state}.state-layer.opacity`, and the item draws them selected or not. The rows read the renamed tokens from the package's `effective`.
- **`'FILL' 1` is the item sheet's fallback** of `--md-navigation-item-selected-icon-variation`, and isn't a container's value: it is the same in every container.
- **No press-target row.** `press-target.fixtures.ts` lists the controls drawn under 48px in an axis. An item is the bar's height, 64px, and a vertical item in a 240px bar of five is 48px wide.
- **Tolerances.** P2's equal widths and centred label allow 1/32px, because a share of the bar isn't a whole number of layout units. P3's two end spaces may differ by 1/64px, one layout unit, when the free space halves. P12's positions round to 1/100px, below the engine's layout precision, because `transform-origin` is serialized with fewer digits than a `DOMRect`.
- **The visual rows load a font of their own,** as the menu's and the switch's do. The shared test font is the static instance with no fill axis, so a selected icon would render outlined.
- **What the rows read for "no painted indicator"** (P4): the fill's computed `scale` is `0 1`.

## Stopped

- **P11's browser row isn't written.** The plan's witness is `getByRole('navigation', { name })`. Vitest's locators compute roles in page script, and don't read a role that `ElementInternals` gives, so the row fails in every engine: the locator's ARIA tree lists the four links and no landmark. Only an engine's own tree shows the role. Chromium's, read through CDP, is `navigation` named `Main` ([probe transcript](checks/p11-landmark-chromium.txt)), but a row that reads it runs in Chromium only, which is the plan's first stopping condition, _a row needs an engine condition_. `list-roles.browser.test.ts` has such a row for `mx-list`'s internals role, with `describe.runIf(server.browser === 'chromium')`. Whether P11 takes that form, or another, is the architect's.
- **P12's bound on the inline size at the midpoint isn't asserted.** The plan takes the expressive fast spatial motion, `cubic-bezier(0.42, 1.67, 0.21, 0.9)` over 350ms, which overshoots: at half the duration its output is 1.061, so the fill's inline scale is above 1, not strictly between 0 and 1. The plan says the motion is the one _"the split button's press takes"_, and the split button takes `standard.fast-spatial`, `cubic-bezier(0.27, 1.06, 0.18, 1)`, whose output at half the duration is 0.989. The item takes the expressive motion, as the plan names it. The row asserts the rest of P12: the transition starts, the block scale is 1 at the midpoint, and the fill's centre is the icon's. Which motion, or which point of it, is the architect's.

## Witnesses

Each mutation was applied to the source, the rows ran in Chromium, and the source was restored. Each transcript lists every row with its result.

| Mutation | Rows that fail | Transcript |
| --- | --- | --- |
| Each container's values removed from the bar's sheet: `main.css.ts` renders no package | P1: the height in each layout, the container colour. P2: the indicator's size and centre, and its and the label's block places, at 3, 4 and 5 items. P3: all twelve rows. P4: all ten rows. P5: the colour of every state layer, and the box of the vertical ones. 47 of 71 | [witness-bar-values-removed.txt](checks/witness-bar-values-removed.txt) |
| The item's layout state ignored: the item is always vertical | P10: four rows. P3: all twelve rows | [witness-layout-state-ignored.txt](checks/witness-layout-state-ignored.txt) |
| The state layer drawn on the item's box: the ripple in the anchor | P5: all twenty state-layer rows | [witness-state-layer-on-item-box.txt](checks/witness-state-layer-on-item-box.txt) |
| `aria-current` not written | P8: _should give a selected item's anchor aria-current="page"_ | [witness-aria-current-not-written.txt](checks/witness-aria-current-not-written.txt) |
| The selection animation on both axes: the fill at `scale: 0` | P12: _should grow the indicator on the inline axis only, from the icon's centre_ | [witness-animation-both-axes.txt](checks/witness-animation-both-axes.txt) |
| `white-space: nowrap` on the label | P6 | [witness-label-nowrap.txt](checks/witness-label-nowrap.txt) |
| `text-overflow: ellipsis` on the label | P6 | [witness-label-ellipsis.txt](checks/witness-label-ellipsis.txt) |

P1's corners pass with the values removed: the bar's shape is `corner.none`, and an unset radius is also `0px`. P1's no-shadow row is held by what the bar doesn't declare.

## Size

Brotli bytes, `aube exec just size` and then `size-limit --json`, by composition (`CONTRIBUTING.md` §15). No limit applies before the first release (`repo:RD-24`). [Transcript](checks/size.txt).

| Row                                | Bytes |
| ---------------------------------- | ----- |
| `navigation/navigation-bar`        | 1459  |
| `navigation/navigation-item`       | 3814  |
| `complete`                         | 40448 |
| `complete` without the two entries | 39330 |

`complete` grows by 1118 bytes. The bar's entry doesn't import the item's, so each row holds its own element only.

## What remains for the badge

Written once this branch merges `origin/main` with N1 (#492):

- **P7,** in `navigation-bar.spec.browser.test.ts`: a small and a large `mx-badge` in the `badge` slot, in each layout, LTR and RTL, with the badge's bottom leading corner at the badges page's offsets from the icon's top trailing corner: 6px and 6px for a small badge, 12px in and 14px down for a large one. The literals take `source`, `reviewed` and `reason` there.
- **P8's badge row,** in `navigation-item.browser.test.ts`: the link's name is the label, then the badge's text or its `label`.
- **The badges of V1 to V3:** a small badge on the third item and a large one with `3` on the fourth, and `999+` in V3. The four baselines are recorded after that, with `record-baselines`.
- **The documentation:** a story with badges. The page's badge section and snippet are written.
- **What is already in place:** the `badge` slot, after the label in the template; its box, the icon's grid area; `::slotted(*)` with the small offsets and `::slotted(:state(large))` with the large ones; and the four offsets, which the bar gives as `--_item-badge-offset-inline`, `-block`, `--_item-badge-large-offset-inline` and `-block`. `::slotted(:state(large))` matches no element on this branch, so P7 is its first check.

## Verification

In Chromium, on the final tree, in `packages/material-x`:

| Command | Result |
| --- | --- |
| `aube exec just test-behavior tests/navigation tests/axe.browser.test.ts tests/traits-baseline.browser.test.ts tests/preflight-restore.browser.test.ts` | 5 files, 130 passed |
| `aube exec just test-spec tests/navigation` | 1 file, 71 passed |
| `aube exec just test --project node tests/support/visual-contracts.node.test.ts tests/package-entries.node.test.ts tests/manifest-exports.node.test.ts tests/preflight-restore.node.test.ts` | 4 files, 85 passed |
| `aube exec just test --project browser --project spec --project node` | 90 files, 4951 passed, 4 skipped |
| `aube exec just build`, `aube exec just typecheck` | Pass |
| `fmt`, `lint-fix`, `fmt`, `lint` on every changed file | No error. `lint` names the `.css` and `.tpl.html` files as ignored |

The visual rows weren't run: they run in CI only, and their baselines are recorded there. `traits-baseline.json` was updated with `-u`, and its diff only adds the two elements and `NavigationLike: false` to the others.

## Next

The architect: P11's row and P12's midpoint bound, above. Then the badge rows, once N1 merges.
