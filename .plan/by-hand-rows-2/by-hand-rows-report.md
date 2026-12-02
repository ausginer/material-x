# Rows that read a value given by hand through `effective` — implementation report

**Written by the implementer on 2026-12-01,** on the coordinator's tasks for #395, on `repo/by-hand-rows-2` from `92630ddd8`, with `origin/main` `ac06b84c6` (#397) merged at `96b9a022c`. It implements the [plan](by-hand-rows-plan.md)'s 30 reads of `repo:RD-86` property 5:

- the 18 settled ones, in `2ab3da871`;
- OD-1's and OD-3's 11, whose sources the owner confirmed on m3.material.io on 2026-12-01, in `ac4c5a1ca`;
- OD-2's, whose source the owner read in Figma on 2026-12-01, in `2e193c10a`.

The owner withdrew OD-1's confirmation on 2026-12-01, so 22 reads are changed and OD-1's 8 are removed ([plan](by-hand-rows-plan.md#od-1-withdrawn-the-select-menus-reads-are-removed)).

`origin/main` `5b151e932`, with #402 and #392, is merged at `490b39730`. #402 removed the outlined button's hand-given outline width, so that read is now #402's `outline-width.spec` row, which compares with the size's `md.comp.button.<size>.outlined.outline.width`.

## Outcome

The 22 reads that stand compare with expectations that the packages don't produce, and the select menu's 8 have no row. Each row keeps its observation and its normalization.

- **Slider focus ×3** (`slider/slider.spec.browser.test.ts`): `FOCUS_INDICATOR` names `md.sys.state.focus-indicator.{thickness,outer-offset}` and `md.sys.color.secondary`, through `resolveMaterialTokens`.
- **List item handle ×3** (`list/list-item.spec.browser.test.ts`), as the plan's reading 4 corrects it. The offset compares with `md.sys.state.focus-indicator.outer-offset` through `resolveMaterialTokens`. The width and the colour compare with `focus.indicator.{thickness,color}` of `list-item.default` at `default`, the tokens that the list item's package selects, through `resolveTokenContract`. No row reads `focus.default` any more.
- **Motion ×6:** each row imports `@ydinjs/tproc/default/motion-effects.js` and names its entry: `expressive.fast-spatial` for the list item's press, `expressive.fast-effects` for the slider's value indicator, and `expressive.default-effects` for the top app bar's scroll, each with its `.duration`.
- **Elevation ×3** (`core/elevation.spec.browser.test.ts`): `ELEVATION_LAYERS` states the coefficients of the plan's formula once, with its provenance block. `expectedLayers` builds each layer over `--_level` and `--_shadow-color` in a probe, and doesn't call the bridge, so it is synchronous now.
- **Button literals ×3** (`button/button.color.spec.browser.test.ts`):
  - **The outline width** compared with `md.comp.button.small.outlined.outline.width` through `resolveMaterialTokens` in `2ab3da871`. #402 then removed the width from the outlined package. The buttons now draw their size's width, and `button/outline-width.spec.browser.test.ts` compares each size with its Material token. The merge takes #402's row in `button.color.spec`, which reads only the outline colour, and drops `OUTLINE_WIDTH`.
  - **The outlined and the text cases' container colour** compare with `NO_CONTAINER_COLOR`, `transparent`, with the plan's provenance. The other three cases still read `container.color` through `effective`. The label and icon rows now request only their own token, so no row reads either button's `container.color` from the package.
- **OD-1, the select's menu ×8** (`select/select.spec.browser.test.ts`): **removed.** The owner withdrew OD-1's confirmation on 2026-12-01: the block padding, the item's inline padding and the gap came from the baseline menu's specs, and material-x implements Material 3 Expressive. The rows _"should pad the menu in its block axis"_, _"should pad each item in its inline axis"_, _"should separate an item’s parts by its gap"_ and _"should draw a disabled item’s label at its opacity"_ are removed for the filled and the outlined select, with `MENU_PADDING_BLOCK`, `MENU_ITEM_PADDING_INLINE`, `MENU_ITEM_GAP`, `MENU_ITEM_DISABLED_OPACITY` and their provenance blocks. No helper or import was left unused. One comment where the constants were says that these four values have no row until the select's menu draws the expressive menu (#414), whose rows replace them. Before the withdrawal, in `ac4c5a1ca` and `41290c78f`, the three measurements were literals cited to the menus spec page, and the disabled opacity a literal cited to the deprecated `md.comp.menu.list-item.disabled.label-text.opacity`, by the plan's [ruling on `reviewer-1`](by-hand-rows-plan.md#ruling-on-406s-reviewer-1-the-select-menus-sets).
- **OD-3, the field measurements ×3:** the select's container height (56) and the text field's `container.focus.padding.block` (8) are literals in px, cited to the text fields spec page's Measurements table, rows "Default container height 56dp" and "Top/bottom padding 8dp". The text field's row is the `it.fails` row of `repo:RF-97`, and it stays expected-fail.
- **OD-2, the checkbox's icon size** (`core/elements/CheckableCore.spec.browser.test.ts`): the checkbox's row compares with `CHECKBOX_ICON_SIZE`, `24px`. Its source, as the coordinator relayed it: _"Figma, the owner's copy of 'Material 3 Design Kit (Community)', component `check`, 24 × 24, read by the owner, 2026-12-01. The kit's version is unknown; the file was last edited about 8 months before the reading. Node not recorded."_ The store's `md.comp.checkbox.icon.size`, 18dp, is deliberately not used. The radio's row still reads its selected `icon.size` through `effective`, and each row requests only its own token.
- **`createSpecialMenuTokens`'s comment** (`src/select/styles/utils.ts`) cites no source as the requirement of the four values. It says that they are the baseline menu's, which the select's menu draws until it draws the expressive menu (#414). The change is a comment only.
- **No production value changes,** and no `record-baselines`: no drawn value changes.

No m3.material.io page is saved in this record. The rows hold only the quoted text that the coordinator relayed.

## Verification

All in Chromium.

- **Before** ([reading](checks/by-hand.txt)): at `96b9a022c`, the probe finds the plan's 30 reads, and no others. The spec project then had 2 failures in `list/sortable-list.spec.browser.test.ts`, which these changes don't touch. Their cause was this worktree's build of `@ydinjs/drag`, which predated #387. After `aube exec just build` in `packages/drag`, the file passes 41 of 41.
- **Spec project,** at the merge `490b39730`: 1636 passed, 2 expected fail, 1 skipped ([reading](checks/by-hand-after.txt)).
- **Reads:** `by-hand.ts` reports 0, and `by-name.ts` reports 0 ([reading](checks/by-hand-after.txt)).
- **Witness,** with [`probes/witness.ts`](probes/witness.ts) ([reading](checks/witness.txt)), at the merge. The outline width's mutation is gone with the value; #402's report witnesses its rows. Each given value, changed in its production package to another that draws differently, fails the rows that read it, on the drawn value. No output names a bridge throw. Each run restores each file's content. The select menu's four mutations are kept, in the table and the reading, only as a record of what they showed before OD-1's rows were removed. No row reads those values now.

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
  | select menu `menu.container.padding.block` `8px` | `4px` | 2, before the removal | `4`, `8` |
  | select menu `menu.list-item.padding.inline` `12px` | `16px` | 2, before the removal | `16px`, `12px` |
  | select menu `menu.list-item.gap` `12px` | `16px` | 2, before the removal | `16`, `12` |
  | select menu `menu.list-item.disabled.opacity` `0.38` | `0.5` | 2, before the removal | alpha `0.5`, `0.38` |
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

**Superseded** by [OD-1's withdrawal](#od-1s-withdrawal-applied), which removes the rows this section changed.

The architect corrected `RD-86` property 5 with the ruling. This unit's change applies it to the opacity row, the measurements' `reason` and the comment, as listed above. In Chromium, `select/select.spec.browser.test.ts` passes unmutated, 97 rows. The opacity mutation, `0.38` → `0.5`, fails the filled and the outlined select's opacity rows with `expected [ 25, 29, 19, 0.5 ] to deeply equal [ 25, 29, 19, 0.38 ]`, and no bridge throw ([reading](checks/witness.txt)). No drawn value changes.

## OD-1's withdrawal, applied

The architect recorded the owner's withdrawal in the plan and corrected `RD-86` property 5 in `1a4d7c7e1`. This unit's change removes the select menu's 8 rows and rewrites the comment, as listed above. In Chromium, `select/select.spec.browser.test.ts` passes, 89 rows: the 97 before, less the 8. No row's expectation changes and no read is added, so the probe isn't run again. No drawn value changes. The size reading isn't taken again: the source change is a comment, which the build doesn't emit. Format, lint and typecheck pass for both changed files.

## Pending

PR #406's review.
