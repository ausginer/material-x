# Rows that read a hand-named token through `effective` — implementation report

**Written by the implementer on 2026-12-01,** on the coordinator's task for #389, on `repo/by-name-token-rows-2` from `27b41ad4a`, branched from `main` at `b065504db`. It implements the [plan](by-name-rows-plan.md) and `repo:RD-85` property 5. The pull request is #397.

## Outcome

- **BN-1, the bridge.** `resolveMaterialTokens` takes a composite's sub-token as `<composite>.<sub-token>`, such as `md.comp.app-bar.small.title.font.font-size`, and answers under the requested name. It resolves each requested name together with the name one segment shorter, because `resolveSet` expands a composite into `<composite>.<sub-token>` keys. The response holds only the requested names, and a name that resolves to nothing throws _"Unknown Material token"_, so an unknown composite sub-token does too. The node test builds a package from tproc that appends the app bar's title font, and compares two of its sub-tokens with the bridge's.
- **BN-2, the rows.** The 28 reads compare with the tokens in the plan's table, through `resolveMaterialTokens`. Each binding names its token in the spec file:
  - the button group's pill row derives `md.comp.button-group.connected.<size>.container.shape` from the case's size, and maps `full` to half the button's height, as it maps the package's `var(--_shape-full)`;
  - the FAB's elevation rows and the slider's disabled color rows split their requests: the named tokens through `resolveMaterialTokens`, and the selected ones through `resolveTokenContract`;
  - the text field's edge rows name the active indicator's token for the rest state only, because the other states' reads aren't by-name;
  - the checkbox's icon row names `md.comp.checkbox.selected.icon.color`.
- **No production change.** The rows' drawn values don't change, so no `record-baselines`.

## Verification

- **Spec project,** in Chromium: 1573 passed, 2 expected fail, 1 skipped, the same as the plan's reading. The bridge's node test passes 9 of 9.
- **Reads:** `reads.sh` reports `by-name: 0` ([reading](checks/by-name-after.txt)). It counts `resolveTokenContract` requests only.
- **Witness,** in Chromium, with [`probes/witness.ts`](probes/witness.ts) ([reading](checks/witness.txt)). Each of the 16 named tokens, replaced in its production package by a Material token that draws a different value, fails the rows that read it, on the drawn value. So does the title font's `font-name`, in a 17th mutation. No output names a bridge throw. Each run restores the file.

  | Named token | Replacement | Rows failed | Drawn, expected |
  | --- | --- | --- | --- |
  | `md.comp.button-group.connected.<size>.container.shape` | `….inner-corner.corner-size` | 15: the selected first, last and square-group pills, five sizes | e.g. small `[8, 20, 20, 8]`, `[20, 20, 20, 20]` |
  | `md.comp.checkbox.unselected.outline.width` | `md.comp.checkbox.selected.outline.width` | 1 | `0px`, `2px` |
  | `md.comp.checkbox.unselected.outline.color` | `md.comp.checkbox.unselected.hover.outline.color` | 1 | `rgb(25, 29, 19)`, `rgb(66, 73, 55)` |
  | `md.comp.checkbox.selected.icon.color` | `md.comp.checkbox.selected.container.color` | 1 | `rgb(62, 103, 0)`, `rgb(255, 255, 255)` |
  | `md.comp.fab.tertiary.container.elevation` | `md.comp.fab.tertiary.hovered.container.elevation` | 3 | token values `8`, `6`; the message doesn't print the layers |
  | `md.comp.list.reorder.list-item.shadow-color` | `md.sys.color.primary` | 3 | primary, shadow; the message doesn't print the layers |
  | `md.comp.list.list-item.disabled.label-text.opacity` | `md.sys.state.hover.state-layer-opacity` | 20 | `0.08`, `0.38` |
  | `md.comp.<variant>-select.menu.list-item.label-text.color` | `md.sys.color.primary` | 6 | `[62, 103, 0, a]`, `[25, 29, 19, a]` |
  | `md.sys.state.hover.state-layer-opacity` | `….pressed…` | 2 | `0.1`, `0.08` |
  | `md.sys.state.focus.state-layer-opacity` | `….hover…` | 2 | `0.08`, `0.1` |
  | `md.sys.state.pressed.state-layer-opacity` | `….hover…` | 2 | `0.08`, `0.1` |
  | `md.comp.slider.disabled.inactive.stop-indicator.container.color` | `md.comp.slider.active.stop-indicator.container.color` | 1 | `[255, 255, 255, 0.38]`, `[25, 29, 19, 0.38]` |
  | `md.comp.slider.disabled.handle.opacity` | `md.comp.slider.disabled.inactive.track.opacity` | 1 | `[…, 0.12]`, `[…, 0.38]` |
  | `md.comp.filled-text-field.active-indicator.height` | `….focus.active-indicator.height` | 2 | `2px`, `1px` |
  | `md.comp.app-bar.small.container.height` | `md.comp.app-bar.medium.container.height` | 1 | `112`, `64` |
  | `md.comp.app-bar.small.title.font` | `md.sys.typescale.label-large` | 10 | size `14px`, `22px`; weight `500`, `400`; line height `20px`, `28px`; tracking `0.1px`, `normal` |
  | `md.comp.app-bar.small.title.font`, its `font-name` | `md.sys.typescale.variable.title-large` | 2 | family `"Roboto Flex"`, `Roboto` |

  The button group's square-group pill row and the app bar's two wrap rows aren't by-name reads. They fail because they observe the same drawn corner or line height.

- **`font-name` of `md.comp.app-bar.small.title.font`** has its own mutation, the table's last row. `md.sys.typescale.label-large` draws Roboto like the title font, so the `font-family` rows passed under the title font's first mutation. `md.sys.typescale.variable.title-large` differs from the title font only in `font-name`, which draws `"Roboto Flex"`. Under it, the two `font-family` rows fail on the drawn family, and no other row fails. The [review](reviews/feature-proof-claude.md) found this mutation and repeated it in Firefox and WebKit ([reading](reviews/checks/font-name.txt)).
- **BN-1's witness:** the bridge without the composite's resolution fails the node test's composite row with _"Unknown Material token"_, in the same reading.
- **Format, lint and typecheck** pass for the changed test files. Lint doesn't reach `.plan/`, so the probe is formatted only.
- **CI:** `verify` passed on `662317e93`, in run [46640823940](https://github.com/ausginer/material-x/actions/runs/46640823940).

## Not in this unit

The six reads that #390 and `repo:RD-86` cover, list item `focus.default` ×3 and slider focus ×3, are unchanged, as the plan says.

## Pending

The review of #397.
