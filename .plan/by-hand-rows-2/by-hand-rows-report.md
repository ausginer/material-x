# Rows that read a value given by hand through `effective` — implementation report

**Written by the implementer on 2026-12-01,** on the coordinator's tasks for #395, on `repo/by-hand-rows-2` from `92630ddd8`, with `origin/main` `ac06b84c6` (#397) merged at `96b9a022c`. It implements the [plan](by-hand-rows-plan.md)'s 30 reads of `repo:RD-86` property 5:

- the 18 settled ones, in `2ab3da871`;
- OD-1's and OD-3's 11, whose sources the owner confirmed on m3.material.io on 2026-12-01, in `ac4c5a1ca`;
- OD-2's, whose source the owner read in Figma on 2026-12-01, in `2e193c10a`.

`origin/main` `5b151e932`, with #402 and #392, is merged at `490b39730`. #402 removed the outlined button's hand-given outline width, so that read is now #402's `outline-width.spec` row, which compares with the size's `md.comp.button.<size>.outlined.outline.width`.

## Outcome

The 30 reads compare with expectations that the packages don't produce. Each row keeps its observation and its normalization.

- **Slider focus ×3** (`slider/slider.spec.browser.test.ts`): `FOCUS_INDICATOR` names `md.sys.state.focus-indicator.{thickness,outer-offset}` and `md.sys.color.secondary`, through `resolveMaterialTokens`.
- **List item handle ×3** (`list/list-item.spec.browser.test.ts`), as the plan's reading 4 corrects it. The offset compares with `md.sys.state.focus-indicator.outer-offset` through `resolveMaterialTokens`. The width and the colour compare with `focus.indicator.{thickness,color}` of `list-item.default` at `default`, the tokens that the list item's package selects, through `resolveTokenContract`. No row reads `focus.default` any more.
- **Motion ×6:** each row imports `@ydinjs/tproc/default/motion-effects.js` and names its entry: `expressive.fast-spatial` for the list item's press, `expressive.fast-effects` for the slider's value indicator, and `expressive.default-effects` for the top app bar's scroll, each with its `.duration`.
- **Elevation ×3** (`core/elevation.spec.browser.test.ts`): `ELEVATION_LAYERS` states the coefficients of the plan's formula once, with its provenance block. `expectedLayers` builds each layer over `--_level` and `--_shadow-color` in a probe, and doesn't call the bridge, so it is synchronous now.
- **Button literals ×3** (`button/button.color.spec.browser.test.ts`):
  - **The outline width** compared with `md.comp.button.small.outlined.outline.width` through `resolveMaterialTokens` in `2ab3da871`. #402 then removed the width from the outlined package. The buttons now draw their size's width, and `button/outline-width.spec.browser.test.ts` compares each size with its Material token. The merge takes #402's row in `button.color.spec`, which reads only the outline colour, and drops `OUTLINE_WIDTH`.
  - **The outlined and the text cases' container colour** compare with `NO_CONTAINER_COLOR`, `transparent`, with the plan's provenance. The other three cases still read `container.color` through `effective`. The label and icon rows now request only their own token, so no row reads either button's `container.color` from the package.
- **OD-1, the select's menu ×8** (`select/select.spec.browser.test.ts`), for the filled and the outlined select, which draw the same baseline menu:
  - the block padding (8), the item's inline padding (12) and the gap (12) are literals in px, cited to the menus spec page's Measurements section: the "Menu (baseline)" redline for the padding, and the table "Baseline menu padding and size measurements" for the other two, each with its quoted row and "read by the owner, 2026-12-01";
  - the three measurements' `reason` names the sets consulted: neither the select's sets, `md.comp.{filled,outlined}-select`, nor the baseline menu's, `md.comp.menu`, give them, and `md.comp.menus` is the expressive menus' set;
  - the disabled opacity is a literal, `0.38`, that the row states. Its `source` is `md.comp.menu.list-item.disabled.label-text.opacity`, set "Menu (baseline)", store release 2026-11-19_06-20-01, cited and not read; its `reason` is that this token is deprecated, that the select's own sets give no disabled opacity for the menu's item, and that `md.comp.menus.standard` is the expressive menu's set. The row doesn't call `resolveMaterialTokens`. This is the plan's [ruling on #406's `reviewer-1`](by-hand-rows-plan.md#ruling-on-406s-reviewer-1-the-select-menus-sets). Before it, in `ac4c5a1ca`, the row compared with `md.comp.menus.standard.menu-item.disabled.label-text.opacity`, on the coordinator's direction, which took the expressive menus' set for the baseline menu's.
- **OD-3, the field measurements ×3:** the select's container height (56) and the text field's `container.focus.padding.block` (8) are literals in px, cited to the text fields spec page's Measurements table, rows "Default container height 56dp" and "Top/bottom padding 8dp". The text field's row is the `it.fails` row of `repo:RF-97`, and it stays expected-fail.
- **OD-2, the checkbox's icon size** (`core/elements/CheckableCore.spec.browser.test.ts`): the checkbox's row compares with `CHECKBOX_ICON_SIZE`, `24px`. Its source, as the coordinator relayed it: _"Figma, the owner's copy of 'Material 3 Design Kit (Community)', component `check`, 24 × 24, read by the owner, 2026-12-01. The kit's version is unknown; the file was last edited about 8 months before the reading. Node not recorded."_ The store's `md.comp.checkbox.icon.size`, 18dp, is deliberately not used. The radio's row still reads its selected `icon.size` through `effective`, and each row requests only its own token.
- **`createSpecialMenuTokens`'s comment** (`src/select/styles/utils.ts`) names no `md.comp.menus` token. It says that the three measurements are from the baseline menu's specs, and that no current token of the select's or the baseline menu's sets gives them. It says that a disabled item's opacity is the baseline menu's, which `md.comp.menu.list-item.disabled.label-text.opacity` gave before its deprecation. The change is a comment only: the size reading (`node .scripts/size-reading.ts`) is byte-identical before and after it, in all 40 rows.
- **No production value changes,** and no `record-baselines`: no drawn value changes.

No m3.material.io page is saved in this record. The rows hold only the quoted text that the coordinator relayed.

## Verification

All in Chromium.

- **Before** ([reading](checks/by-hand.txt)): at `96b9a022c`, the probe finds the plan's 30 reads, and no others. The spec project then had 2 failures in `list/sortable-list.spec.browser.test.ts`, which these changes don't touch. Their cause was this worktree's build of `@ydinjs/drag`, which predated #387. After `aube exec just build` in `packages/drag`, the file passes 41 of 41.
- **Spec project,** at the merge `490b39730`: 1636 passed, 2 expected fail, 1 skipped ([reading](checks/by-hand-after.txt)).
- **Reads:** `by-hand.ts` reports 0, and `by-name.ts` reports 0 ([reading](checks/by-hand-after.txt)).
- **Witness,** with [`probes/witness.ts`](probes/witness.ts) ([reading](checks/witness.txt)), at the merge. The outline width's mutation is gone with the value; #402's report witnesses its rows. Each given value, changed in its production package to another that draws differently, fails the rows that read it, on the drawn value. No output names a bridge throw. Each run restores each file's content.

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
  | outlined button `container.color` `transparent` | `red` | 1 | `rgb(255, 0, 0)`, `rgba(0, 0, 0, 0)` |
  | text button `container.color` `transparent` | `red` | 1 | `rgb(255, 0, 0)`, `rgba(0, 0, 0, 0)` |
  | select menu `menu.container.padding.block` `8px` | `4px` | 2 | `4`, `8` |
  | select menu `menu.list-item.padding.inline` `12px` | `16px` | 2 | `16px`, `12px` |
  | select menu `menu.list-item.gap` `12px` | `16px` | 2 | `16`, `12` |
  | select menu `menu.list-item.disabled.opacity` `0.38` | `0.5` | 2 | alpha `0.5`, `0.38` |
  | select `container.height` `56px` | `48px` | 2 | filled `52`, outlined `48`; `56` |
  | text field `container.focus.padding.block` `8px` | `12px` | 2, and 2 others below | `19`, `16` |
  | checkbox `icon.size` `24px` | `18px` | 1 | `18px`, `24px` |
  - **The handle's 36 rows pass under the three focus-package mutations,** because they no longer read that package.
  - **The focus package's offset mutation also fails 9 list item rows:** _"whole focus indicator of mx-icon-button in …"_, which compare the icon button's painted indicator in the trail slot with the lead slot. The icon button draws the focus package. An inner offset puts its indicator inside the button, where the rows find no paint. They aren't by-hand reads.
  - **Each elevation mutation fails the 10 rows** that draw elevation layers: the button's 2, the FAB's 3, the card's 2 and the list item's 3.
  - **The text field's `it.fails` row,** as the plan says, runs as `it` in the working tree in two sections. Unmutated, it fails with `expected 15 to be 16`: RF-97's 1 px. With the block padding at 12px, it fails with `expected 19 to be 16`. The drawn centre moves by the padding's 4 px, and the expected value doesn't. The mutation also fails the two filled fields' container height rows, `64` for `56`, which read a token that the package selects.

- **Format, lint and typecheck** pass for the seven changed spec files and `src/select/styles/utils.ts`. Lint doesn't reach `.plan/`, so the probe is formatted only.
- **Format, lint and typecheck** pass for `CheckableCore.spec.browser.test.ts` too.
- **CI:** `verify` run [46656390191](https://github.com/ausginer/material-x/actions/runs/46656390191) on `2ab3da871`, dispatched by hand because the branch had no pull request, passed.

## The ruling on `reviewer-1`, applied

The architect corrected `RD-86` property 5 with the ruling. This unit's change applies it to the opacity row, the measurements' `reason` and the comment, as listed above. In Chromium, `select/select.spec.browser.test.ts` passes unmutated, 97 rows. The opacity mutation, `0.38` → `0.5`, fails the filled and the outlined select's opacity rows with `expected [ 25, 29, 19, 0.5 ] to deeply equal [ 25, 29, 19, 0.38 ]`, and no bridge throw ([reading](checks/witness.txt)). No drawn value changes.

## Pending

PR #406's review.