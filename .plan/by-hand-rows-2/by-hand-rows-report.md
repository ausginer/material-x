# Rows that read a value given by hand through `effective` — implementation report

**Written by the implementer on 2026-12-01,** on the coordinator's task for #395, on `repo/by-hand-rows-2` from `92630ddd8`, with `origin/main` `ac06b84c6` (#397) merged at `96b9a022c`. It implements the [plan](by-hand-rows-plan.md)'s 18 settled reads of `repo:RD-86` property 5. The 12 reads of OD-1 to OD-3 aren't in it yet: the owner chose option (a) for all three, and their sources haven't been confirmed. No pull request is open yet. The plan opens it with all 30 reads.

## Outcome

The 18 reads compare with expectations that the packages don't produce. Each row keeps its observation and its normalization.

- **Slider focus ×3** (`slider/slider.spec.browser.test.ts`): `FOCUS_INDICATOR` names `md.sys.state.focus-indicator.{thickness,outer-offset}` and `md.sys.color.secondary`, through `resolveMaterialTokens`.
- **List item handle ×3** (`list/list-item.spec.browser.test.ts`), as the plan's reading 4 corrects it. The offset compares with `md.sys.state.focus-indicator.outer-offset` through `resolveMaterialTokens`. The width and the colour compare with `focus.indicator.{thickness,color}` of `list-item.default` at `default`, the tokens that the list item's package selects, through `resolveTokenContract`. No row reads `focus.default` any more.
- **Motion ×6:** each row imports `@ydinjs/tproc/default/motion-effects.js` and names its entry: `expressive.fast-spatial` for the list item's press, `expressive.fast-effects` for the slider's value indicator, and `expressive.default-effects` for the top app bar's scroll, each with its `.duration`.
- **Elevation ×3** (`core/elevation.spec.browser.test.ts`): `ELEVATION_LAYERS` states the coefficients of the plan's formula once, with its provenance block. `expectedLayers` builds each layer over `--_level` and `--_shadow-color` in a probe, and doesn't call the bridge, so it is synchronous now.
- **Button literals ×3** (`button/button.color.spec.browser.test.ts`): the outline width compares with `md.comp.button.small.outlined.outline.width` through `resolveMaterialTokens`. The outlined and the text cases' container colour compare with `NO_CONTAINER_COLOR`, `transparent`, with the plan's provenance. The other three cases still read `container.color` through `effective`. The label and icon rows now request only their own token, so no row reads either button's `container.color` from the package.
- **No production change,** and no `record-baselines`: no drawn value changes.

## Verification

All in Chromium.

- **Before** ([reading](checks/by-hand.txt)): at `96b9a022c`, the probe finds the plan's 30 reads, and no others. The spec project then had 2 failures in `list/sortable-list.spec.browser.test.ts`, which these changes don't touch. Their cause was this worktree's build of `@ydinjs/drag`, which predated #387. After `aube exec just build` in `packages/drag`, the file passes 41 of 41.
- **Spec project,** after the change: 1573 passed, 2 expected fail, 1 skipped ([reading](checks/by-hand-after.txt)).
- **Reads:** `by-hand.ts` reports the 12 literal reads of OD-1 to OD-3, and no other. `by-name.ts` reports 0 ([reading](checks/by-hand-after.txt)).
- **Witness,** with [`probes/witness.ts`](probes/witness.ts) ([reading](checks/witness.txt)). Each given value, changed in its production package to another that draws differently, fails the rows that read it, on the drawn value. No output names a bridge throw. Each run restores the file.

  | Mutation | Replacement | Rows failed | Drawn, expected |
  | --- | --- | --- | --- |
  | focus package `focus.indicator.color` | `md.sys.color.tertiary` | 1 (slider) | `[0, 105, 78, 1]`, `[75, 102, 42, 1]` |
  | focus package `focus.indicator.thickness` | `…focus-indicator.outer-offset` | 1 (slider) | `2px`, `3px` |
  | focus package `focus.indicator.outline.offset` | `…focus-indicator.inner-offset` | 1 (slider), and 9 others below | `-3px`, `2px` |
  | list item `handle.focus.indicator.outline.offset` | `…focus-indicator.inner-offset` | 12 | `-3px`, `2px` |
  | the handle's rule, `--_focus-indicator-thickness` | `1px` | 12 | `1px`, `3px` |
  | the handle's rule, `--_focus-indicator-color` | `red` | 12 | `rgb(255, 0, 0)`, `rgb(75, 102, 42)` |
  | list item `expressive.fast-spatial` | `expressive.default-spatial` | 2 | duration and easing |
  | slider `expressive.fast-effects` | `expressive.default-effects` | 1 | `0.2s`, `0.15s` |
  | top app bar `expressive.default-effects` | `expressive.fast-effects` | 1 | `150`, `200` ms |
  | elevation umbra offset 0.5 | 0.6 | 10 | the three layers |
  | elevation penumbra blur 0.75 | 0.9 | 10 | the three layers |
  | elevation ambient colour 12 | 16 | 10 | the three layers |
  | outlined button `outline.width` `1px` | `2px` | 1 | `2px`, `1px` |
  | outlined button `container.color` `transparent` | `red` | 1 | `rgb(255, 0, 0)`, `rgba(0, 0, 0, 0)` |
  | text button `container.color` `transparent` | `red` | 1 | `rgb(255, 0, 0)`, `rgba(0, 0, 0, 0)` |
  - **The handle's 36 rows pass under the three focus-package mutations,** because they no longer read that package.
  - **The focus package's offset mutation also fails 9 list item rows:** _"whole focus indicator of mx-icon-button in …"_, which compare the icon button's painted indicator in the trail slot with the lead slot. The icon button draws the focus package. An inner offset puts its indicator inside the button, where the rows find no paint. They aren't by-hand reads.
  - **Each elevation mutation fails the 10 rows** that draw elevation layers: the button's 2, the FAB's 3, the card's 2 and the list item's 3.

- **Format, lint and typecheck** pass for the five changed spec files. Lint doesn't reach `.plan/`, so the probe is formatted only.

## Not in this unit yet

- **OD-1 to OD-3, 12 reads:** the select's menu (8), the checkbox's icon size (1), and the field measurements (3). The owner chose option (a) for each. Each row needs a confirmed source: the page URL, the section heading, the value as the page states it, and the date, or the design file and node for OD-2. Until then those rows are as they are on `main`.
- **The text field's `it.fails` row's witness** belongs to OD-3, and runs with it.
- **RD-86's status sentence** waits for the pull request, as `documentation.md` §6 says.

## Pending

The coordinator's sources for OD-1 to OD-3, then those 12 reads, the pull request with `Closes #395`, and its review.