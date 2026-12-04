# `mx-navigation-bar` and `mx-navigation-item` — implementation report

**The implementer's report on [`repo:RD-99`](../decisions/RD-99.md) and its [plan](navigation-bar-plan.md),** unit N2, on `material-x/navigation-1` from `54705a5ba`, which had merged `origin/main` at `aa047cd79`. It covers the plan's _Work_ items 1 to 4. **Completed 2026-12-04** on the same branch, after the architect's [rulings](navigation-bar-plan.md#rulings-on-the-implementers-stops-2026-12-04) at `5e6aea26e` and a merge of `origin/main` at `5e8bba8ae` (`0ab32ae0d`), which has N1, the badge (#492), as `ddf100709`: the rows of P11 and P12 that the rulings name, and the badge's rows P7, P8 and V1 to V3.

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
| `tests/navigation/` | `navigation.fixtures.ts` (with `addBadge`), the browser, spec and visual files |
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
- **Tolerances.** P2's equal widths and centred label allow 1/32px, because a share of the bar isn't a whole number of layout units. P3's spans round to 1/60px, and its two end spaces may differ by 1/60px, one layout unit of the coarsest engine, when the free space halves: Firefox's layout unit is 1/60px, and Chromium's and WebKit's are 1/64px. A whole length that is one layout unit off in any engine stays off after the rounding. P12's positions round to 1/100px, below the engine's layout precision, because `transform-origin` is serialized with fewer digits than a `DOMRect`.
- **The visual rows load a font of their own,** as the menu's and the switch's do. The shared test font is the static instance with no fill axis, so a selected icon would render outlined.
- **What the rows read for "no painted indicator"** (P4): the fill's computed `scale` is `0 1`.
- **P12's timing row reads the fill's computed `transition-duration` and `transition-timing-function`,** each compared with tproc's value as a probe computes it, as `switch.spec.browser.test.ts` compares the switch's handle. The fill declares one transition, so each property serializes one value.
- **P7's offsets are measured from the slotted `mx-icon`'s box,** which is the icon's grid area.

## Stopped

Both stops of the first pass are settled by the architect's [rulings](navigation-bar-plan.md#rulings-on-the-implementers-stops-2026-12-04), and their rows are written:

- **P11,** in `navigation-bar.browser.test.ts`: the bar's internals give the `navigation` role, and its host has no `role` attribute, in every engine. Under `describe.runIf(server.browser === 'chromium')`, Chromium's tree, read with `commands.readAccessibilityTree`, has the bar as `navigation`, named `Main` by its `aria-label`. The first pass's [probe](checks/p11-landmark-chromium.txt) is that row's precursor.
- **P12,** in `navigation-item.browser.test.ts`: the midpoint row keeps its assertions, without its comment. At a tenth of the duration, the block scale is 1 and the inline scale is between 0 and 1. The fill's duration and easing are tproc's `expressive.fast-spatial` pair.

## Witnesses

Each mutation was applied to the source, the rows ran in Chromium, and the source was restored. The feature proof repeats P11's and P12's in the three engines, as the rulings ask. Each transcript lists every row with its result.

| Mutation | Rows that fail | Transcript |
| --- | --- | --- |
| Each container's values removed from the bar's sheet: `main.css.ts` renders no package | P1: the height in each layout, the container colour. P2: the indicator's size and centre, and its and the label's block places, at 3, 4 and 5 items. P3: all twelve rows. P4: all ten rows. P5: the colour of every state layer, and the box of the vertical ones. 47 of 71 | [witness-bar-values-removed.txt](checks/witness-bar-values-removed.txt) |
| The item's layout state ignored: the item is always vertical | P10: four rows. P3: all twelve rows | [witness-layout-state-ignored.txt](checks/witness-layout-state-ignored.txt) |
| The state layer drawn on the item's box: the ripple in the anchor | P5: all twenty state-layer rows | [witness-state-layer-on-item-box.txt](checks/witness-state-layer-on-item-box.txt) |
| `aria-current` not written | P8: _should give a selected item's anchor aria-current="page"_ | [witness-aria-current-not-written.txt](checks/witness-aria-current-not-written.txt) |
| The selection animation on both axes: the fill at `scale: 0` | P12: the midpoint row and the tenth row | [witness-animation-both-axes.txt](checks/witness-animation-both-axes.txt) |
| No transition: `transition: none` in the selected rule | P12: the midpoint row, the tenth row, the timing row and the two horizontal rows | [witness-no-transition.txt](checks/witness-no-transition.txt) |
| The item's pair changed to `standard.fast-spatial` in `styles/item/tokens.ts` | P12: the timing row, on the easing. The duration is 350ms in both | [witness-standard-fast-spatial.txt](checks/witness-standard-fast-spatial.txt) |
| The internals' role not given: `useCore` without `role` in `NavigationCore` | P11: both rows | [witness-internals-role-removed.txt](checks/witness-internals-role-removed.txt) |
| The badge offset on `left`, not `inset-inline-start` | P7: the four RTL rows | [witness-badge-offset-not-mirrored.txt](checks/witness-badge-offset-not-mirrored.txt) |
| `white-space: nowrap` on the label | P6 | [witness-label-nowrap.txt](checks/witness-label-nowrap.txt) |
| `text-overflow: ellipsis` on the label | P6 | [witness-label-ellipsis.txt](checks/witness-label-ellipsis.txt) |

P1's corners pass with the values removed: the bar's shape is `corner.none`, and an unset radius is also `0px`. P1's no-shadow row is held by what the bar doesn't declare.

## Size

Brotli bytes, `aube exec just size` and then `size-limit --json`, by composition (`CONTRIBUTING.md` §15). No limit applies before the first release (`repo:RD-24`). [Transcript](checks/size.txt).

| Row | Bytes, first pass | Bytes, after the badge's merge |
| --- | --- | --- |
| `navigation/navigation-bar` | 1459 | 1459 |
| `navigation/navigation-item` | 3814 | 3824 |
| `complete` | 40448 | 40775 |
| `complete` without the two entries | 39330 | 39770 |

`complete` grows by 1005 bytes after the merge, and by 1118 before it. The bar's entry doesn't import the item's, so each row holds its own element only. The navigation source didn't change between the readings, so the item's 10 bytes come from what `main` changed in the code it shares.

## The badge

Written after the merge of N1:

- **P7,** in `navigation-bar.spec.browser.test.ts`: a row per badge size, layout and direction. The badge's bottom leading corner is 6px in and 6px down from the icon's top trailing corner for a small badge, and 12px in and 14px down for a large one with `3`. The two offsets are `LITERALS` with `source`, `reviewed` and `reason`. `::slotted(:state(large))` is checked by the large rows.
- **P8,** in `navigation-item.browser.test.ts`: the link is named `Search 3` with a badge whose text is `3`, and `Search 3 unread` with its `label`.
- **V1 to V3:** a small badge on the third item and a large one with `3` on the fourth, and `999+` in V3. V4 is V1 in forced colors, so it has the badges too.
- **The documentation:** the `Badges` story, a small badge with `label="New notification"` and a large one with `label="3 unread"`, shown in the page's badge section.

## Verification

In Chromium, in `packages/material-x`, on the tree that was committed as `a2f5bcd62`. `verify` run 47363505244 on `a2f5bcd62` was cancelled by the next push. Run 47363562250 on `ef27944a6`, which added only `RD-99`'s status sentence, failed: in Firefox on 9 rows and in WebKit on 1, which the feature proof's reviewer-1, reviewer-2 and reviewer-4 name, and in Chromium on V1 to V4, which had no reference. [Remediation of the feature proof](#remediation-of-the-feature-proof) gives the head after the fixes and its run.

| Command | Result |
| --- | --- |
| `aube exec just test-behavior tests/navigation tests/axe.browser.test.ts tests/traits-baseline.browser.test.ts tests/preflight-restore.browser.test.ts` | 5 files, 130 passed |
| `aube exec just test-spec tests/navigation` | 1 file, 71 passed |
| `aube exec just test --project node tests/support/visual-contracts.node.test.ts tests/package-entries.node.test.ts tests/manifest-exports.node.test.ts tests/preflight-restore.node.test.ts` | 4 files, 85 passed |
| `aube exec just test --project browser --project spec --project node`, first pass | 90 files, 4951 passed, 4 skipped |
| The same, after the badge's merge and the new rows | 92 files: 5023 passed, 4 skipped, and `traits-baseline` failed on the merge's three entries, below. Rerun after `-u`: 1 passed |
| `aube exec just test-behavior tests/navigation`, `test-spec tests/navigation`, after the new rows | 27 passed, 79 passed |
| `aube exec just build`, `aube exec just typecheck` | Pass |
| `fmt`, `lint-fix`, `fmt`, `lint` on every changed file | No error. `lint` names the `.css` and `.tpl.html` files as ignored |

The visual rows weren't run: they run in CI only, and their baselines are recorded there. `traits-baseline.json` was updated with `-u`, and its diff only adds the two elements and `NavigationLike: false` to the others. After the merge, each side lacked the other's trait: `-u` adds `NavigationLike: false` to the badge and `BadgeLike: false` to the two navigation elements, and nothing else.

## Remediation of the feature proof

The [feature proof](../reviews/navigation-1/feature-proof-claude.md) at `29e4eb847` named reviewer-1 to reviewer-7. The fixes are in `299c43eaf`. None changes the plan, a contract or the elements' source: the source change is the page's snippets.

| Finding | Fix |
| --- | --- |
| reviewer-1, reviewer-3: P12's rows depend on whether the fill has a computed style | `selectFromComputedStyle()` in `navigation.fixtures.ts` reads the fill's style, then sets `selected`. Every motion row and the reduced-motion row select through it, so the change has a before-change style in each engine and in any order. `fillTransition()` and `fillScale()` moved to the fixtures, and the spec file uses the same `fillScale()` |
| reviewer-2: WebKit keeps the transition after the file's other motion rows | The reduced-motion row is in `navigation-item-reduced-motion.browser.test.ts`, of its own, as `select-motion.browser.test.ts` keeps the select's |
| reviewer-4: P3 fails on Firefox's 1/60px layout unit | The placement row rounds its spans to 1/60px, and the centring row allows one 1/60px unit. _Deviations_, _Tolerances_, says why a unit off still fails |
| reviewer-5: P5 reads the state layer mid-transition | `enterState()` finishes the item's CSS transitions after the frame, so each colour row reads the state layer at the end of its fade |
| reviewer-6: no head or `verify` state | _Verification_ names `a2f5bcd62` and the runs. Below are this head's. The merge's parent is corrected to `5e8bba8ae` |
| reviewer-7: the page's snippets on one line | A blank line in `layoutSnippet` ended the MDX module block, so the formatter reflowed the rest as a paragraph. The snippets have no blank line now, and keep their lines after `fmt` |

**Unmutated, three runs per engine** ([transcript](checks/remediation/unmutated.txt)): `tests/navigation` passes in Chromium (106), and in Firefox and WebKit 105 with the Chromium tree row skipped, on each of the three runs.

**Mutations in the three engines** ([transcript](checks/remediation/mutations.txt), with the review's runner, [`mutate.py`](checks/remediation/mutate.py)). Each engine fails the same rows:

| Mutation | Rows that fail, in each engine |
| --- | --- |
| M1: the bar renders no package | 55 of 79, P3's 12 placement rows among them |
| M2: the item's layout state always vertical | 16: P10's 4 and P3's 12 |
| M5: the fill at `scale: 0` | 2: the midpoint and the tenth rows |
| M6: `transition: none` | 5: the midpoint, tenth, timing and two horizontal rows |
| M11: the reduced-motion rule removed | 1: the reduced-motion row |

P5's colour rows passed in each of the three runs in Firefox and WebKit. A flake that is rarer than that isn't excluded by three runs.

## Next

`verify` on the pushed head. PR #516's four baselines, which the owner merges into this branch, before the `chromium` job passes.
