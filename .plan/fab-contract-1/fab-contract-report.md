# The FAB's visual contract — implementer's report

**Written by the implementer,** on the coordinator's task for #137, `repo:RF-83` at revision 0 (the entry's text on `main`; the issue has no `tier:` label and no comments), on `material-x/fab-contract-1` from `origin/main` at `525ab4306`, merged with `origin/main` at `09f936a2e` once #696 (#687) merged. It follows the [coverage map](../visual-contract-coverage-1/coverage-map.md#mx-fab-defaultprimarysecondary--tonal--defaultmediumlarge--extended)'s task 2 and `RD-34`. The entry left no contract question open. No visual row needs images.

## What changed

- **The registry** (`packages/material-x/tests/support/visual-contracts.node.ts`) registers the FAB's size, colour, tonal and extended packages, each the production signal: `fab.size.default`, `.medium` and `.large`; `fab.color.primary` and `.secondary` beside `fab.color.default`; `fab.tonal.tertiary`, `.primary` and `.secondary`; and `fab.extended.tertiary`, `.primary`, `.secondary`, `.tonal.tertiary`, `.tonal.primary` and `.tonal.secondary` beside the extended sizes. The comment above the registry gives each array's order.
- **`expectedLayers` and `renderedLayers`** move from `tests/core/elevation.spec.browser.test.ts` to `tests/support/elevation-layers.ts`, with the elevation model's coefficients and their provenance, because the FAB's spec is their second reader (`RD-34`). The elevation rows read them from there, unchanged.
- **The rows** are in `tests/fab/fab.spec.browser.test.ts`, with their bindings in `tests/fab/fab.spec.fixtures.ts`.

## Rows

Each FAB has a slotted icon one `em` square, so the icon's box is the icon size, and `--md-fab-unfold-duration: 0s`, so a row reads the final geometry and level. For each colour (default, primary, secondary) and its tonal form:

| Row | Observation | Expectation |
| --- | --- | --- |
| container colour | the `.host`'s computed `background-color` | the colour package's `container.color` |
| icon colour | the slotted icon's computed `color` | `icon.color` |
| hovered level | the three layers that the hovered `.host` draws | `expectedLayers` of the set's `hovered.container.elevation`, a Material token, in the package's `container.shadow-color` |
| extended colours | the extended `.host`'s background, the label's and the icon's colour | the extended colour package's `container.color`, `label-text.color` and `icon.color` |
| extended hovered level | as the hovered level | the extended set's `hovered.container.elevation` |
| extended line height | the label's computed `line-height` | `fab.extended.small`'s, the row of #618 that this file had |

For each size (default, medium, large):

| Row | Observation | Expectation |
| --- | --- | --- |
| container size | the `.host`'s `DOMRect` | the size package's `container.width` and `container.height` |
| container shape | the four computed corner radii | `container.shape` |
| icon size | the icon's `DOMRect` | `icon.size` |
| extended height, shape and icon size | as above, extended | the extended size package's |
| extended typography | the label's computed family, weight, size, line height and tracking, with the host set to other values | the extended size package's `label-text` |
| icon-to-label space | the label's left minus the icon's right | `icon-label-space` |
| extended width | the `.host`'s `DOMRect` width | the formula _container height + icon-to-label space + the label's width_ |

**Where the hovered level comes from.** No FAB package selects an elevation. The default colour's package names `md.comp.fab.tertiary.container.elevation` and `….hovered.container.elevation` by hand, and every other colour, tonal and extended FAB inherits them. So each row compares with its own set's Material token, resolved by `resolveMaterialTokens`, as the skill says for a named value. Every one of the twelve sets gives 8, so they all pass. The size sets have no elevation token, so the hovered rows are per colour.

**The extended width.** The tertiary extended package gives `container.width` as a reference to `container.height`, so the width row is the formula over the rendered inputs. The reference changes nothing that renders today: every size package gives the same width and height, and they apply to the extended FAB too, so removing the reference leaves every row passing. The mutation of the width rows fixes the inline padding instead.

The file's earlier tracking row is in the typography row, and its per-colour line-height row is kept in the colour rows.

## Mutations

[`probes/mutate.py`](probes/mutate.py), run at `aac06e8b0`; output: [`checks/mutations.txt`](checks/mutations.txt). Every mutation fails its rows:

| Mutation | Fails |
| --- | --- |
| the container colour fixed to tertiary | 12: every colour's container, at rest and extended |
| the icon colour inherited | 6 icon colours |
| the hovered level read from the resting level | 12 hovered levels |
| the shape fixed at 16px | 4: medium's and large's shapes, at rest and extended |
| the icon size fixed at 24px | 8: medium's and large's sizes, icons and spaces |
| the label colour unread | 6 extended colours |
| the label's font size unread | 3 typography rows |
| the icon-to-label space fixed at 8px | 4: medium's and large's spaces and widths |
| the inline padding fixed to a 56px width | 4: medium's and large's sizes and widths |
| `fab.color.primary` registered as the default colour | the primary container colour; its icon colour is white either way |

## Verification

In slot b, Chromium only, on 2026-12-10, at `aac06e8b0`:

- `tests/fab`, `tests/core/elevation.spec.browser.test.ts`, `tests/core/hover-layer.spec.browser.test.ts` and `tests/support/visual-contracts.node.test.ts`: 262 passed in 8 files. The FAB spec has 57 rows.
- The changed files passed `fmt`, `lint-fix`, `fmt`, `lint` and the package's `typecheck`.

**Limits.** The rows read each dimension on its own: a size in the default colour, and a colour in the default size. They don't read the layers' colour, which is `RF-77`'s.
