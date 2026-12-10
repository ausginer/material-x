# #702's feature proof: the FAB's visual contract

The reviewer's feature proof of pull request #702 (#137, `repo:RF-83`). **Files read at `353c56780`**, the head of `material-x/fab-contract-1`, which merged `main` at `09f936a2e`. Read from `origin`, in slot d with a detached head, after `aube exec nx run-many -t build`. Written by Mx Reviewer B on 2026-12-10, on the coordinator's task.

**Governing records:**

- `repo:RF-83` at revision 0, read with `.scripts/entry.sh repo:RF-83`. Issue #137 has no `tier:` label.
- The [coverage map](../../visual-contract-coverage-1/coverage-map.md)'s task 2, and `RD-34`.
- The `test-visual-contract` skill's rules for what a contract row observes.
- The implementer's [report](../../fab-contract-1/fab-contract-report.md), with [`checks/mutations.txt`](../../fab-contract-1/checks/mutations.txt).

**Verdict: not accepted at `353c56780`.** One finding, `reviewer-1`, blocks, and is routed to the architect.

- **`reviewer-1`:** the extended width rows state the FAB's own derivation, not Material's leading and trailing space. The large extended FAB draws 30 px where Material says 28 px. The row passes it, and fails a FAB drawn at Material's spaces.
- **Everything else holds.** Each of RF-83's other rows is present, reads a token its own set gives, and observes the browser's own rendering. Each mutation that the review repeated fails its rows in the three engines.
- **`verify`** [48590786477](https://github.com/ausginer/material-x/actions/runs/48590786477) passed on `353c56780`, every job.

## Scope

- **Read:**
  - the diff from `09f936a2e` to `353c56780`: the registry, `tests/fab/fab.spec.browser.test.ts` and its fixtures, `tests/support/elevation-layers.ts`, and `tests/core/elevation.spec.browser.test.ts`;
  - the FAB's token packages (`src/fab/styles/*/tokens.ts`, `utils.ts`) and the two sheets that draw the box and the extended form;
  - `m3-spec/pages/components/extended-fab.md`'s token table.
- **Ran,** in slot d at `353c56780`, one engine at a time, with no other vitest running ([readings](checks/feature-proof.txt)):
  - unmutated, in Chromium: the FAB spec, the elevation spec, the hover-layer spec and `support/visual-contracts.node`. 189 rows pass in 4 files;
  - five mutations in the three engines ([script](probes/mutations.py)). Four are the implementer's, and one is the review's;
  - a probe of the extended FAB's inline padding in each size, against Material's `leading-space` and `trailing-space`, in the three engines ([probe](probes/extended-padding-probe.browser.test.ts.txt));
  - the store's FAB sets ([probe](probes/store-sets.ts.txt)). For each token a row reads, a node script compared the contract's package's `state('default')` with its `effective('default')`.
- **From CI:** `verify` 48590786477, `pull_request`, on `353c56780`. In each engine's job, the FAB spec passes 57 of 57, the elevation spec 26 of 26 and the hover-layer spec 70 of 70. `support/visual-contracts.node` passes 36 of 36 in the `chromium` job.
- **Baselines:** no proposal, and none is needed. #702 has no `record-baselines` label, and changes no source or visual row.
- **Not read:** RF-77's layer colours, as RF-83 excludes them.

## The rows

**The registry.** Each new ID names the production signal, and the indices name the packages that the comment says. The probe read each package's own values: the extended array's `[1]` gives `tertiary-container`'s colours, `[2]` tertiary's label colour, `[3]` to `[6]` primary, secondary, `primary-container` and `secondary-container`, and `at(-1)` and `at(-2)` the medium and large sizes.

**What each row's expectation reads.** Each token that a row reads through `resolveTokenContract` is one that its package's set gives:

- the size sets give `container.width`, `container.height`, `container.shape` and `icon.size`;
- the colour and tonal sets give `container.color`, `icon.color` and `container.shadow-color`;
- the extended colour sets give `container.color`, `label-text.color` and `icon.color`;
- the extended size sets give `container.height`, `container.shape`, `icon.size`, `label-text` and `icon-label-space`.

Where `state('default')` omits one, the set's value equals the one the package extends, so `effective` gives the set's own. No FAB package selects an elevation, and the default colour's package names its set's two levels by hand. So the hovered rows compare with each set's `hovered.container.elevation` through `resolveMaterialTokens`, as the skill requires for a named value. Every one of the twelve sets gives 8.

**Observations.**

- Sizes, the icon's size and the space are `DOMRect` readings.
- Colours, corner radii and typography are computed styles. The typography row sets other values on the host, so a label that inherits fails.
- The hovered rows read the three layers that the hovered `.host` draws.

**The moved helpers.** `ELEVATION_LAYERS`, `expectedLayers` and `renderedLayers` in `tests/support/elevation-layers.ts` are main's text, with `export` added. The elevation spec passes from them.

**Mutations** ([readings](checks/feature-proof.txt)). The rows that fail:

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| the hovered level read from the resting level | 12 hovered rows | 12 | 12 |
| the inline padding read from a 56 px width | medium's and large's sizes and extended widths, 4 | 4 | 4 |
| the icon-to-label space fixed at 8 px | medium's and large's spaces and extended widths, 4 | 4 | 4 |
| the label's font size unread | 3 typography rows | 3 | 3 |
| **the large extended FAB's inline padding at Material's 28 px** | large's extended width, 1 | 1 | 1 |

- **Repeated in the three engines:** the implementer's mutations whose mechanism engines implement differently: hover, layout rounding in the `toBeCloseTo` rows, and font metrics.
- **Read from the implementer's Chromium record:** the container colour, the icon colour, the shape, the icon size, the label colour, and the primary colour registered as the default.

The review's own mutation is in bold. It is `reviewer-1`'s evidence: the row fails a FAB drawn as Material says.

## Findings

### reviewer-1: the extended width rows state the FAB's derivation, not Material's spaces

- **Tier B, blocks, routed to the architect.** The repository relies on this row as RF-83's witness of the extended width, and the row passes a width that Material doesn't give. The rendering it passes is a tier A defect that predates the unit. Below, that defect is proposed as a new finding.
- **Current behaviour.**
  - The row _"should derive the extended width from the container height and the label"_ expects _container height + icon-to-label space + label width_, from the extended size package's `container.height` and `icon-label-space`.
  - That formula is the FAB's own mechanism: the box's inline padding is `(container width − icon size) / 2`, and the extended tertiary package sets `container.width` to `container.height`.
  - Material's extended FAB sets give the padding as tokens: `md.comp.extended-fab.{small,medium,large}.leading-space` and `.trailing-space` are 16, 26 and 28 px. `m3-spec/pages/components/extended-fab.md` states the same values. No FAB package selects them.
  - `(height − icon) / 2` gives 16 px for small and 26 px for medium, Material's values. For large it gives `(96 − 36) / 2 = 30` px, where Material gives 28.
  - The probe reads the large extended FAB's padding as `30px 30px`, with the icon 30 px from the box's start and the label 30 px from its end, in Chromium, Firefox and WebKit. Small and medium match Material.
  - So the large extended FAB is 4 px wider than Material's, and the row passes. The review's mutation sets the large extended FAB's inline padding to 28 px, Material's spaces, and the row fails in each engine.
- **Why it is a problem.**
  - RF-83 asks for rows of _"the extended width"_. A contract row compares the rendering with what Material requires. The skill states a formula over a requirement's inputs, and the inputs here are tokens of the sets the FAB reads.
  - A row that restates the implementation's derivation proves only that the FAB draws what it computes. The FAB computes a large extended FAB that a consumer sees 4 px wider than Material's.
  - The implementer's observation, that the `container.width` reference changes nothing rendered, is part of the same mechanism. Neither the reference nor the size packages give Material's leading and trailing space.
- **Evidence.** [`checks/feature-proof.txt`](checks/feature-proof.txt): the store's extended sets, the probe's diff for large in each engine, and `material-padding-large`'s rows in the three engines.
- **Required property.** In each size, the extended width row compares the box's width with Material's leading space + icon size + icon-to-label space + label width + trailing space, each from the extended size's set. In each engine, it fails when the padding beside the icon or after the label isn't the set's leading or trailing space.
- **What the architect rules.** With that row, large fails today. Two calls are the architect's:
  - whether #702 repairs the large extended FAB's padding, a source change in a unit that RF-83 scopes to rows;
  - whether a new finding owns the repair, and how the row stands until then.
- **Proposed to the architect, a new finding, tier A, pre-existing.** `mx-fab size="large" extended="open"` draws 30 px of inline padding where `md.comp.extended-fab.large.leading-space` and `trailing-space` give 28 px.

## Next

- `reviewer-1`: the architect's ruling, then the implementer's change. A recheck reads the width rows, the review's padding mutation in the three engines, and `verify` on the new head.
