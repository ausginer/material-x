# Buttons

This is a copy. The official page wins wherever this copy differs. Official pages:

- Overview: <https://m3.material.io/components/buttons/overview>
- Specs: <https://m3.material.io/components/buttons/specs>
- Guidelines: <https://m3.material.io/components/buttons/guidelines>
- Accessibility: <https://m3.material.io/components/buttons/accessibility>

Material Design 3 content by Google LLC, from the official pages above, under CC BY 4.0 (<https://creativecommons.org/licenses/by/4.0/>). Modified: converted to Markdown, without the site's chrome, images and baseline content, and with token values from tproc's store at its release ⟨2026-12-17_12-20-16⟩. This project isn't affiliated with, sponsored by or endorsed by Google. Page release 2026-12-17_12-20-16, pulled on 2026-12-30.

Left out of this copy:

- "Baseline tokens" and its parts, Specs tab, a heading with the word baseline — <https://m3.material.io/components/buttons/specs#c305d304-a6c0-466a-a48c-8d0718a29ae2>
- the M3 column of a variant table, Specs tab, an M3 and an M3 Expressive column — <https://m3.material.io/components/buttons/specs#158928e0-6eb7-4f11-8a2f-45a2ee70fa0b>
- the M3 column of a variant table, and the 1 row marked Not recommended, Specs tab, an M3 and an M3 Expressive column — <https://m3.material.io/components/buttons/specs#fef7de1c-2286-4d46-a1c1-45a9cc467ae0>

## Overview

- Two variants: default and toggle
- Can contain an optional leading icon
- Five color options: elevated, filled, tonal, outlined, and text
- Five size recommendations: extra small, small, medium, large, and extra large
- Two shape options: round and square
- Keep labels concise and use sentence case

![5 variants of buttons.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmwmjsb1r-01.png?alt=media>) — 2048×600, `just m3-spec-images components/buttons` → `.m3-spec-cache/images/components/buttons/overview-1.png`

1. Elevated button
2. Filled button
3. Tonal button
4. Outlined button
5. Text button

### Availability & resources

The status of this component on each platform is on the official page: <https://m3.material.io/components/buttons/overview>.

### M3 Expressive update

**May 2025**

Buttons now have a wider variety of shapes and sizes, toggle functionality, and can change shape when selected. [More on M3 Expressive](https://m3.material.io/blog/building-with-m3-expressive)

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Variants and naming:

- Default and toggle (selection)
- Color styles are now configurations (elevated, filled, tonal, outlined, text)

Shapes:

- Round and square
- Shape morphs when pressed
- Shape morphs when selected

Sizes:

- Extra small
- Small (existing, default)
- Medium
- Large
- Extra large

New padding for **small** buttons:

- 16dp (recommended to match padding of new sizes)
- 24dp (no longer recommended)

<!-- m3-spec:cell {"share":2} -->

![4 button changes in the expressive update.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmmm1tos0-03.png?alt=media>) — 1352×1444, `just m3-spec-images components/buttons` → `.m3-spec-cache/images/components/buttons/overview-2.png`

1. Five sizes
2. Toggle (selection)
3. Two shapes
4. Two small padding widths

<!-- /m3-spec:row -->

### Differences from M2

- Color: New color mappings and compatibility with dynamic color. Icons and labels now share the same color. Neutral text button is no longer recommended.
- Icons: Standard size for leading and trailing icons is now 20dp
- Shape: Fully-rounded corner radius and additional height options

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Rectangular M2 buttons.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmmm1vatd-04.png?alt=media>) — 1004×600, `just m3-spec-images components/buttons` → `.m3-spec-cache/images/components/buttons/overview-3.png`

M2: Buttons have a height of 36dp and slightly rounded corner radius

<!-- m3-spec:cell {"share":1} -->

![Round-cornered M3 buttons.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmmm1vtk3-05.png?alt=media>) — 1004×600, `just m3-spec-images components/buttons` → `.m3-spec-cache/images/components/buttons/overview-4.png`

M3: Default buttons are taller at 40dp and have fully rounded corners

<!-- /m3-spec:row -->

## Specs

### Variants

![Diagram comparing buttons with toggle buttons.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmnhhn4lk-01-3P.png?alt=media>) — 2048×600, `just m3-spec-images components/buttons` → `.m3-spec-cache/images/components/buttons/specs-1.png`

1. Default button
2. Toggle button

| Variant | M3 Expressive |
| --- | --- |
| Default | Available |
| Toggle (selection) | Available |

### Configurations

![Diagram showing configurations of buttons.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmmneq41m-02-3P.png?alt=media>) — 2048×1216, `just m3-spec-images components/buttons` → `.m3-spec-cache/images/components/buttons/specs-2.png`

1. Size
2. Shape
3. Color
4. Small button padding

| Category | Configuration | M3 Expressive |
| --- | --- | --- |
| Size | Small (default) | Available |
| Size | XS, M, L, XL | Available |
| Shape | Round (default) | Available |
| Shape | Square | Available |
| Color | Elevated, filled (default), tonal, outlined, text | Available |
| Small button padding | 16dp | Available |

### Tokens & specs

Use the table's menu to select a token set. Button token sets are separated into common tokens, color, and size. [View baseline tokens](buttons.md#specs)

<!-- m3-spec:tokens {"type":"TOKEN_TABLE","componentId":"1c4257f8804f9478","sets":["Button - Color - Elevated","Button - Color - Filled","Button - Color - Tonal","Button - Color - Outlined","Button - Color - Text","Button - Size - Xsmall","Button - Size - Small","Button - Size - Medium","Button - Size - Large","Button - Size - Xlarge"]} -->
Token values from tproc's store at release 2026-12-17_12-20-16, in the rendered context.

**Button - Color - Elevated** (`md.comp.button.elevated`)

| Token | Value |
| --- | --- |
| `md.comp.button.elevated.selected.label-text.color` | md.sys.color.on-primary |
| `md.comp.button.elevated.unselected.label-text.color` | md.sys.color.primary |
| `md.comp.button.elevated.container.shadow-color` | md.sys.color.shadow |
| `md.comp.button.elevated.container.color` | md.sys.color.surface-container-low |
| `md.comp.button.elevated.unselected.container.color` | md.sys.color.surface-container-low |
| `md.comp.button.elevated.selected.container.color` | md.sys.color.primary |
| `md.comp.button.elevated.container.elevation` | md.sys.elevation.level1 |
| `md.comp.button.elevated.label-text.color` | md.sys.color.primary |
| `md.comp.button.elevated.icon.color` | md.sys.color.primary |
| `md.comp.button.elevated.unselected.icon.color` | md.sys.color.primary |
| `md.comp.button.elevated.selected.icon.color` | md.sys.color.on-primary |
| `md.comp.button.elevated.disabled.container.color` | md.sys.color.on-surface |
| `md.comp.button.elevated.disabled.container.opacity` | 0.1 |
| `md.comp.button.elevated.disabled.container.elevation` | md.sys.elevation.level0 |
| `md.comp.button.elevated.disabled.label-text.color` | md.sys.color.on-surface |
| `md.comp.button.elevated.disabled.label-text.opacity` | 0.38 |
| `md.comp.button.elevated.disabled.icon.color` | md.sys.color.on-surface |
| `md.comp.button.elevated.disabled.icon.opacity` | 0.38 |
| `md.comp.button.elevated.hovered.state-layer.color` | md.sys.color.primary |
| `md.comp.button.elevated.unselected.hovered.state-layer.color` | md.sys.color.primary |
| `md.comp.button.elevated.selected.hovered.state-layer.color` | md.sys.color.on-primary |
| `md.comp.button.elevated.hovered.state-layer.opacity` | md.sys.state.hover.state-layer-opacity |
| `md.comp.button.elevated.hovered.label-text.color` | md.sys.color.primary |
| `md.comp.button.elevated.unselected.hovered.label-text.color` | md.sys.color.primary |
| `md.comp.button.elevated.selected.hovered.label-text.color` | md.sys.color.on-primary |
| `md.comp.button.elevated.hovered.icon.color` | md.sys.color.primary |
| `md.comp.button.elevated.unselected.hovered.icon.color` | md.sys.color.primary |
| `md.comp.button.elevated.selected.hovered.icon.color` | md.sys.color.on-primary |
| `md.comp.button.elevated.pressed.state-layer.color` | md.sys.color.primary |
| `md.comp.button.elevated.unselected.pressed.state-layer.color` | md.sys.color.primary |
| `md.comp.button.elevated.selected.pressed.state-layer.color` | md.sys.color.on-primary |
| `md.comp.button.elevated.pressed.state-layer.opacity` | md.sys.state.pressed.state-layer-opacity |
| `md.comp.button.elevated.pressed.container.elevation` | md.sys.elevation.level1 |
| `md.comp.button.elevated.pressed.label-text.color` | md.sys.color.primary |
| `md.comp.button.elevated.unselected.pressed.label-text.color` | md.sys.color.primary |
| `md.comp.button.elevated.selected.pressed.label-text.color` | md.sys.color.on-primary |
| `md.comp.button.elevated.pressed.icon.color` | md.sys.color.primary |
| `md.comp.button.elevated.unselected.pressed.icon.color` | md.sys.color.primary |
| `md.comp.button.elevated.selected.pressed.icon.color` | md.sys.color.on-primary |
| `md.comp.button.elevated.focused.state-layer.color` | md.sys.color.primary |
| `md.comp.button.elevated.unselected.focused.state-layer.color` | md.sys.color.primary |
| `md.comp.button.elevated.selected.focused.state-layer.color` | md.sys.color.on-primary |
| `md.comp.button.elevated.focused.state-layer.opacity` | md.sys.state.focus.state-layer-opacity |
| `md.comp.button.elevated.focused.container.elevation` | md.sys.elevation.level1 |
| `md.comp.button.elevated.focused.label-text.color` | md.sys.color.primary |
| `md.comp.button.elevated.unselected.focused.label-text.color` | md.sys.color.primary |
| `md.comp.button.elevated.selected.focused.label-text.color` | md.sys.color.on-primary |
| `md.comp.button.elevated.focused.icon.color` | md.sys.color.primary |
| `md.comp.button.elevated.unselected.focused.icon.color` | md.sys.color.primary |
| `md.comp.button.elevated.selected.focused.icon.color` | md.sys.color.on-primary |

Left out of this table, deprecated: `md.comp.button.elevated.hovered.container.elevation`.

**Button - Color - Filled** (`md.comp.button.filled`)

| Token | Value |
| --- | --- |
| `md.comp.button.filled.selected.label-text.color` | md.sys.color.on-primary |
| `md.comp.button.filled.unselected.label-text.color` | md.sys.color.on-surface-variant |
| `md.comp.button.filled.container.color` | md.sys.color.primary |
| `md.comp.button.filled.unselected.container.color` | md.sys.color.surface-container |
| `md.comp.button.filled.selected.container.color` | md.sys.color.primary |
| `md.comp.button.filled.container.shadow-color` | md.sys.color.shadow |
| `md.comp.button.filled.container.elevation` | md.sys.elevation.level0 |
| `md.comp.button.filled.label-text.color` | md.sys.color.on-primary |
| `md.comp.button.filled.icon.color` | md.sys.color.on-primary |
| `md.comp.button.filled.unselected.icon.color` | md.sys.color.on-surface-variant |
| `md.comp.button.filled.selected.icon.color` | md.sys.color.on-primary |
| `md.comp.button.filled.disabled.container.color` | md.sys.color.on-surface |
| `md.comp.button.filled.disabled.container.opacity` | 0.1 |
| `md.comp.button.filled.disabled.container.elevation` | md.sys.elevation.level0 |
| `md.comp.button.filled.disabled.label-text.color` | md.sys.color.on-surface |
| `md.comp.button.filled.disabled.label-text.opacity` | 0.38 |
| `md.comp.button.filled.disabled.icon.color` | md.sys.color.on-surface |
| `md.comp.button.filled.disabled.icon.opacity` | 0.38 |
| `md.comp.button.filled.hovered.state-layer.color` | md.sys.color.on-primary |
| `md.comp.button.filled.unselected.hovered.state-layer.color` | md.sys.color.on-surface-variant |
| `md.comp.button.filled.selected.hovered.state-layer.color` | md.sys.color.on-primary |
| `md.comp.button.filled.hovered.state-layer.opacity` | md.sys.state.hover.state-layer-opacity |
| `md.comp.button.filled.hovered.label-text.color` | md.sys.color.on-primary |
| `md.comp.button.filled.unselected.hovered.label-text.color` | md.sys.color.on-surface-variant |
| `md.comp.button.filled.selected.hovered.label-text.color` | md.sys.color.on-primary |
| `md.comp.button.filled.hovered.icon.color` | md.sys.color.on-primary |
| `md.comp.button.filled.unselected.hovered.icon.color` | md.sys.color.on-surface-variant |
| `md.comp.button.filled.selected.hovered.icon.color` | md.sys.color.on-primary |
| `md.comp.button.filled.focused.state-layer.color` | md.sys.color.on-primary |
| `md.comp.button.filled.unselected.focused.state-layer.color` | md.sys.color.on-surface-variant |
| `md.comp.button.filled.selected.focused.state-layer.color` | md.sys.color.on-primary |
| `md.comp.button.filled.focused.state-layer.opacity` | md.sys.state.focus.state-layer-opacity |
| `md.comp.button.filled.focused.container.elevation` | md.sys.elevation.level0 |
| `md.comp.button.filled.focused.label-text.color` | md.sys.color.on-primary |
| `md.comp.button.filled.unselected.focused.label-text.color` | md.sys.color.on-surface-variant |
| `md.comp.button.filled.selected.focused.label-text.color` | md.sys.color.on-primary |
| `md.comp.button.filled.focused.icon.color` | md.sys.color.on-primary |
| `md.comp.button.filled.unselected.focused.icon.color` | md.sys.color.on-surface-variant |
| `md.comp.button.filled.selected.focused.icon.color` | md.sys.color.on-primary |
| `md.comp.button.filled.pressed.state-layer.color` | md.sys.color.on-primary |
| `md.comp.button.filled.unselected.pressed.state-layer.color` | md.sys.color.on-surface-variant |
| `md.comp.button.filled.selected.pressed.state-layer.color` | md.sys.color.on-primary |
| `md.comp.button.filled.pressed.state-layer.opacity` | md.sys.state.pressed.state-layer-opacity |
| `md.comp.button.filled.pressed.container.elevation` | md.sys.elevation.level0 |
| `md.comp.button.filled.pressed.label-text.color` | md.sys.color.on-primary |
| `md.comp.button.filled.unselected.pressed.label-text.color` | md.sys.color.on-surface-variant |
| `md.comp.button.filled.selected.pressed.label-text.color` | md.sys.color.on-primary |
| `md.comp.button.filled.pressed.icon.color` | md.sys.color.on-primary |
| `md.comp.button.filled.unselected.pressed.icon.color` | md.sys.color.on-surface-variant |
| `md.comp.button.filled.selected.pressed.icon.color` | md.sys.color.on-primary |

Left out of this table, deprecated: `md.comp.button.filled.hovered.container.elevation`.

**Button - Color - Tonal** (`md.comp.button.tonal`)

| Token | Value |
| --- | --- |
| `md.comp.button.tonal.container.color` | md.sys.color.secondary-container |
| `md.comp.button.tonal.unselected.container.color` | md.sys.color.secondary-container |
| `md.comp.button.tonal.selected.container.color` | md.sys.color.secondary |
| `md.comp.button.tonal.container.shadow-color` | md.sys.color.shadow |
| `md.comp.button.tonal.container.elevation` | md.sys.elevation.level0 |
| `md.comp.button.tonal.label-text.color` | md.sys.color.on-secondary-container |
| `md.comp.button.tonal.unselected.label-text.color` | md.sys.color.on-secondary-container |
| `md.comp.button.tonal.selected.label-text.color` | md.sys.color.on-secondary |
| `md.comp.button.tonal.icon.color` | md.sys.color.on-secondary-container |
| `md.comp.button.tonal.unselected.icon.color` | md.sys.color.on-secondary-container |
| `md.comp.button.tonal.selected.icon.color` | md.sys.color.on-secondary |
| `md.comp.button.tonal.disabled.container.color` | md.sys.color.on-surface |
| `md.comp.button.tonal.disabled.container.opacity` | 0.1 |
| `md.comp.button.tonal.disabled.container.elevation` | md.sys.elevation.level0 |
| `md.comp.button.tonal.disabled.label-text.color` | md.sys.color.on-surface |
| `md.comp.button.tonal.disabled.icon.color` | md.sys.color.on-surface |
| `md.comp.button.tonal.disabled.icon.opacity` | 0.38 |
| `md.comp.button.tonal.disabled.label-text.opacity` | 0.38 |
| `md.comp.button.tonal.hovered.state-layer.color` | md.sys.color.on-secondary-container |
| `md.comp.button.tonal.unselected.hovered.state-layer.color` | md.sys.color.on-secondary-container |
| `md.comp.button.tonal.selected.hovered.state-layer.color` | md.sys.color.on-secondary |
| `md.comp.button.tonal.hovered.state-layer.opacity` | md.sys.state.hover.state-layer-opacity |
| `md.comp.button.tonal.hovered.label-text.color` | md.sys.color.on-secondary-container |
| `md.comp.button.tonal.unselected.hovered.label-text.color` | md.sys.color.on-secondary-container |
| `md.comp.button.tonal.selected.hovered.label-text.color` | md.sys.color.on-secondary |
| `md.comp.button.tonal.hovered.icon.color` | md.sys.color.on-secondary-container |
| `md.comp.button.tonal.unselected.hovered.icon.color` | md.sys.color.on-secondary-container |
| `md.comp.button.tonal.selected.hovered.icon.color` | md.sys.color.on-secondary |
| `md.comp.button.tonal.focused.state-layer.color` | md.sys.color.on-secondary-container |
| `md.comp.button.tonal.unselected.focused.state-layer.color` | md.sys.color.on-secondary-container |
| `md.comp.button.tonal.selected.focused.state-layer.color` | md.sys.color.on-secondary |
| `md.comp.button.tonal.focused.state-layer.opacity` | md.sys.state.focus.state-layer-opacity |
| `md.comp.button.tonal.focused.container.elevation` | md.sys.elevation.level0 |
| `md.comp.button.tonal.focused.label-text.color` | md.sys.color.on-secondary-container |
| `md.comp.button.tonal.unselected.focused.label-text.color` | md.sys.color.on-secondary-container |
| `md.comp.button.tonal.selected.focused.label-text.color` | md.sys.color.on-secondary |
| `md.comp.button.tonal.focused.icon.color` | md.sys.color.on-secondary-container |
| `md.comp.button.tonal.unselected.focused.icon.color` | md.sys.color.on-secondary-container |
| `md.comp.button.tonal.selected.focused.icon.color` | md.sys.color.on-secondary |
| `md.comp.button.tonal.pressed.state-layer.color` | md.sys.color.on-secondary-container |
| `md.comp.button.tonal.unselected.pressed.state-layer.color` | md.sys.color.on-secondary-container |
| `md.comp.button.tonal.selected.pressed.state-layer.color` | md.sys.color.on-secondary |
| `md.comp.button.tonal.pressed.state-layer.opacity` | md.sys.state.pressed.state-layer-opacity |
| `md.comp.button.tonal.pressed.container.elevation` | md.sys.elevation.level0 |
| `md.comp.button.tonal.pressed.label-text.color` | md.sys.color.on-secondary-container |
| `md.comp.button.tonal.unselected.pressed.label-text.color` | md.sys.color.on-secondary-container |
| `md.comp.button.tonal.selected.pressed.label-text.color` | md.sys.color.on-secondary |
| `md.comp.button.tonal.pressed.icon.color` | md.sys.color.on-secondary-container |
| `md.comp.button.tonal.unselected.pressed.icon.color` | md.sys.color.on-secondary-container |
| `md.comp.button.tonal.selected.pressed.icon.color` | md.sys.color.on-secondary |

Left out of this table, deprecated: `md.comp.button.tonal.hovered.container.elevation`.

**Button - Color - Outlined** (`md.comp.button.outlined`)

| Token | Value |
| --- | --- |
| `md.comp.button.outlined.outline.color` | md.sys.color.outline-variant |
| `md.comp.button.outlined.selected.container.color` | md.sys.color.inverse-surface |
| `md.comp.button.outlined.label-text.color` | md.sys.color.on-surface-variant |
| `md.comp.button.outlined.unselected.label-text.color` | md.sys.color.on-surface-variant |
| `md.comp.button.outlined.selected.label-text.color` | md.sys.color.inverse-on-surface |
| `md.comp.button.outlined.icon.color` | md.sys.color.on-surface-variant |
| `md.comp.button.outlined.unselected.icon.color` | md.sys.color.on-surface-variant |
| `md.comp.button.outlined.selected.icon.color` | md.sys.color.inverse-on-surface |
| `md.comp.button.outlined.disabled.outline.color` | md.sys.color.outline-variant |
| `md.comp.button.outlined.hovered.state-layer.color` | md.sys.color.on-surface-variant |
| `md.comp.button.outlined.unselected.hovered.state-layer.color` | md.sys.color.on-surface-variant |
| `md.comp.button.outlined.selected.hovered.state-layer.color` | md.sys.color.inverse-on-surface |
| `md.comp.button.outlined.hovered.state-layer.opacity` | md.sys.state.hover.state-layer-opacity |
| `md.comp.button.outlined.hovered.outline.color` | md.sys.color.outline-variant |
| `md.comp.button.outlined.unselected.hovered.outline.color` | md.sys.color.outline-variant |
| `md.comp.button.outlined.hovered.label-text.color` | md.sys.color.on-surface-variant |
| `md.comp.button.outlined.unselected.hovered.label-text.color` | md.sys.color.on-surface-variant |
| `md.comp.button.outlined.selected.hovered.label-text.color` | md.sys.color.inverse-on-surface |
| `md.comp.button.outlined.hovered.icon.color` | md.sys.color.on-surface-variant |
| `md.comp.button.outlined.unselected.hovered.icon.color` | md.sys.color.on-surface-variant |
| `md.comp.button.outlined.selected.hovered.icon.color` | md.sys.color.inverse-on-surface |
| `md.comp.button.outlined.focused.state-layer.color` | md.sys.color.on-surface-variant |
| `md.comp.button.outlined.unselected.focused.state-layer.color` | md.sys.color.on-surface-variant |
| `md.comp.button.outlined.selected.focused.state-layer.color` | md.sys.color.inverse-on-surface |
| `md.comp.button.outlined.focused.state-layer.opacity` | md.sys.state.focus.state-layer-opacity |
| `md.comp.button.outlined.focused.outline.color` | md.sys.color.outline-variant |
| `md.comp.button.outlined.unselected.focused.outline.color` | md.sys.color.outline-variant |
| `md.comp.button.outlined.focused.label-text.color` | md.sys.color.on-surface-variant |
| `md.comp.button.outlined.unselected.focused.label-text.color` | md.sys.color.on-surface-variant |
| `md.comp.button.outlined.selected.focused.label-text.color` | md.sys.color.inverse-on-surface |
| `md.comp.button.outlined.focused.icon.color` | md.sys.color.on-surface-variant |
| `md.comp.button.outlined.unselected.focused.icon.color` | md.sys.color.on-surface-variant |
| `md.comp.button.outlined.selected.focused.icon.color` | md.sys.color.inverse-on-surface |
| `md.comp.button.outlined.pressed.state-layer.color` | md.sys.color.on-surface-variant |
| `md.comp.button.outlined.unselected.pressed.state-layer.color` | md.sys.color.on-surface-variant |
| `md.comp.button.outlined.selected.pressed.state-layer.color` | md.sys.color.inverse-on-surface |
| `md.comp.button.outlined.pressed.state-layer.opacity` | md.sys.state.pressed.state-layer-opacity |
| `md.comp.button.outlined.pressed.outline.color` | md.sys.color.outline-variant |
| `md.comp.button.outlined.unselected.pressed.outline.color` | md.sys.color.outline-variant |
| `md.comp.button.outlined.pressed.label-text.color` | md.sys.color.on-surface-variant |
| `md.comp.button.outlined.unselected.pressed.label-text.color` | md.sys.color.on-surface-variant |
| `md.comp.button.outlined.selected.pressed.label-text.color` | md.sys.color.inverse-on-surface |
| `md.comp.button.outlined.pressed.icon.color` | md.sys.color.on-surface-variant |
| `md.comp.button.outlined.unselected.pressed.icon.color` | md.sys.color.on-surface-variant |
| `md.comp.button.outlined.selected.pressed.icon.color` | md.sys.color.inverse-on-surface |
| `md.comp.button.outlined.disabled.icon.opacity` | 0.38 |
| `md.comp.button.outlined.disabled.container.opacity` | 0.1 |
| `md.comp.button.outlined.disabled.label-text.opacity` | 0.38 |
| `md.comp.button.outlined.disabled.icon.color` | md.sys.color.on-surface |
| `md.comp.button.outlined.disabled.label-text.color` | md.sys.color.on-surface |
| `md.comp.button.outlined.unselected.disabled.outline.color` | md.sys.color.outline-variant |
| `md.comp.button.outlined.selected.disabled.container.color` | md.sys.color.on-surface |

**Button - Color - Text** (`md.comp.button.text`)

| Token | Value |
| --- | --- |
| `md.comp.button.text.label-text.color` | md.sys.color.primary |
| `md.comp.button.text.icon.color` | md.sys.color.primary |
| `md.comp.button.text.hovered.state-layer.color` | md.sys.color.primary |
| `md.comp.button.text.hovered.state-layer.opacity` | md.sys.state.hover.state-layer-opacity |
| `md.comp.button.text.hovered.label-text.color` | md.sys.color.primary |
| `md.comp.button.text.hovered.icon.color` | md.sys.color.primary |
| `md.comp.button.text.focused.state-layer.color` | md.sys.color.primary |
| `md.comp.button.text.focused.state-layer.opacity` | md.sys.state.focus.state-layer-opacity |
| `md.comp.button.text.focused.label-text.color` | md.sys.color.primary |
| `md.comp.button.text.focused.icon.color` | md.sys.color.primary |
| `md.comp.button.text.pressed.state-layer.color` | md.sys.color.primary |
| `md.comp.button.text.pressed.state-layer.opacity` | md.sys.state.pressed.state-layer-opacity |
| `md.comp.button.text.pressed.label-text.color` | md.sys.color.primary |
| `md.comp.button.text.pressed.icon.color` | md.sys.color.primary |
| `md.comp.button.text.disabled.label-text.color` | md.sys.color.on-surface |
| `md.comp.button.text.disabled.label-text.opacity` | 0.38 |
| `md.comp.button.text.disabled.icon.color` | md.sys.color.on-surface |
| `md.comp.button.text.disabled.icon.opacity` | 0.38 |
| `md.comp.button.text.disabled.container.color` | md.sys.color.on-surface |
| `md.comp.button.text.disabled.container.opacity` | 0.1 |

**Button - Size - Xsmall** (`md.comp.button.xsmall`)

| Token | Value |
| --- | --- |
| `md.comp.button.xsmall.container.height` | 32px |
| `md.comp.button.xsmall.outlined.outline.width` | 1px |
| `md.comp.button.xsmall.icon.size` | 20px |
| `md.comp.button.xsmall.label-text` | md.sys.typescale.label-large |
| `md.comp.button.xsmall.container.shape.round` | md.sys.shape.corner.full |
| `md.comp.button.xsmall.leading-space` | 12px |
| `md.comp.button.xsmall.icon-label-space` | md.sys.measurement.space50 |
| `md.comp.button.xsmall.trailing-space` | 12px |
| `md.comp.button.xsmall.container.shape.square` | md.sys.shape.corner.medium |
| `md.comp.button.xsmall.pressed.container.shape` | md.sys.shape.corner.small |
| `md.comp.button.xsmall.pressed.container.corner-size.motion.spring.damping` | md.sys.motion.spring.fast.spatial.damping |
| `md.comp.button.xsmall.selected.container.shape.square` | md.sys.shape.corner.full |
| `md.comp.button.xsmall.selected.container.shape.round` | md.sys.shape.corner.medium |
| `md.comp.button.xsmall.pressed.container.corner-size.motion.spring.stiffness` | md.sys.motion.spring.fast.spatial.stiffness |

**Button - Size - Small** (`md.comp.button.small`)

| Token | Value |
| --- | --- |
| `md.comp.button.small.container.height` | 40px |
| `md.comp.button.small.outlined.outline.width` | 1px |
| `md.comp.button.small.label-text` | md.sys.typescale.label-large |
| `md.comp.button.small.icon.size` | 20px |
| `md.comp.button.small.container.shape.round` | md.sys.shape.corner.full |
| `md.comp.button.small.leading-space` | md.sys.measurement.space200 |
| `md.comp.button.small.icon-label-space` | md.sys.measurement.space100 |
| `md.comp.button.small.trailing-space` | md.sys.measurement.space200 |
| `md.comp.button.small.container.shape.square` | md.sys.shape.corner.medium |
| `md.comp.button.small.pressed.container.shape` | md.sys.shape.corner.small |
| `md.comp.button.small.pressed.container.corner-size.motion.spring.damping` | md.sys.motion.spring.fast.spatial.damping |
| `md.comp.button.small.pressed.container.corner-size.motion.spring.stiffness` | md.sys.motion.spring.fast.spatial.stiffness |
| `md.comp.button.small.selected.container.shape.round` | md.sys.shape.corner.medium |
| `md.comp.button.small.selected.container.shape.square` | md.sys.shape.corner.full |

**Button - Size - Medium** (`md.comp.button.medium`)

| Token | Value |
| --- | --- |
| `md.comp.button.medium.container.height` | 56px |
| `md.comp.button.medium.outlined.outline.width` | 1px |
| `md.comp.button.medium.label-text` | md.sys.typescale.title-medium |
| `md.comp.button.medium.icon.size` | 24px |
| `md.comp.button.medium.container.shape.round` | md.sys.shape.corner.full |
| `md.comp.button.medium.leading-space` | md.sys.measurement.space300 |
| `md.comp.button.medium.icon-label-space` | md.sys.measurement.space100 |
| `md.comp.button.medium.trailing-space` | md.sys.measurement.space300 |
| `md.comp.button.medium.container.shape.square` | md.sys.shape.corner.large |
| `md.comp.button.medium.pressed.container.shape` | md.sys.shape.corner.medium |
| `md.comp.button.medium.pressed.container.corner-size.motion.spring.damping` | md.sys.motion.spring.fast.spatial.damping |
| `md.comp.button.medium.pressed.container.corner-size.motion.spring.stiffness` | md.sys.motion.spring.fast.spatial.stiffness |
| `md.comp.button.medium.selected.container.shape.round` | md.sys.shape.corner.large |
| `md.comp.button.medium.selected.container.shape.square` | md.sys.shape.corner.full |

**Button - Size - Large** (`md.comp.button.large`)

| Token | Value |
| --- | --- |
| `md.comp.button.large.container.height` | 96px |
| `md.comp.button.large.outlined.outline.width` | 2px |
| `md.comp.button.large.label-text` | md.sys.typescale.headline-small |
| `md.comp.button.large.icon.size` | 32px |
| `md.comp.button.large.container.shape.round` | md.sys.shape.corner.full |
| `md.comp.button.large.leading-space` | md.sys.measurement.space600 |
| `md.comp.button.large.icon-label-space` | md.sys.measurement.space150 |
| `md.comp.button.large.trailing-space` | md.sys.measurement.space600 |
| `md.comp.button.large.container.shape.square` | md.sys.shape.corner.extra-large |
| `md.comp.button.large.pressed.container.shape` | md.sys.shape.corner.large |
| `md.comp.button.large.pressed.container.corner-size.motion.spring.damping` | md.sys.motion.spring.fast.spatial.damping |
| `md.comp.button.large.pressed.container.corner-size.motion.spring.stiffness` | md.sys.motion.spring.fast.spatial.stiffness |
| `md.comp.button.large.selected.container.shape.round` | md.sys.shape.corner.extra-large |
| `md.comp.button.large.selected.container.shape.square` | md.sys.shape.corner.full |

**Button - Size - Xlarge** (`md.comp.button.xlarge`)

| Token | Value |
| --- | --- |
| `md.comp.button.xlarge.container.height` | 136px |
| `md.comp.button.xlarge.outlined.outline.width` | 3px |
| `md.comp.button.xlarge.label-text` | md.sys.typescale.headline-large |
| `md.comp.button.xlarge.icon.size` | 40px |
| `md.comp.button.xlarge.container.shape.round` | md.sys.shape.corner.full |
| `md.comp.button.xlarge.leading-space` | md.sys.measurement.space800 |
| `md.comp.button.xlarge.icon-label-space` | md.sys.measurement.space200 |
| `md.comp.button.xlarge.trailing-space` | md.sys.measurement.space800 |
| `md.comp.button.xlarge.container.shape.square` | md.sys.shape.corner.extra-large |
| `md.comp.button.xlarge.pressed.container.shape` | md.sys.shape.corner.large |
| `md.comp.button.xlarge.pressed.container.corner-size.motion.spring.damping` | md.sys.motion.spring.fast.spatial.damping |
| `md.comp.button.xlarge.pressed.container.corner-size.motion.spring.stiffness` | md.sys.motion.spring.fast.spatial.stiffness |
| `md.comp.button.xlarge.selected.container.shape.round` | md.sys.shape.corner.extra-large |
| `md.comp.button.xlarge.selected.container.shape.square` | md.sys.shape.corner.full |
<!-- /m3-spec:tokens -->

### Anatomy

![Diagram labeling 3 parts of a button.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmmneqix9-03-3P.png?alt=media>) — 2048×600, `just m3-spec-images components/buttons` → `.m3-spec-cache/images/components/buttons/specs-3.png`

1. Container
2. Label text
3. Icon (optional)

### Color

Color values are implemented through [design tokens](../foundations/design-tokens.md#overview). For designers, this means working with color values that correspond with tokens. In implementation, a color value will be a token that references a value.

- There are five built-in button color styles: elevated, filled, tonal, outlined, and text
- The default and toggle buttons use different colors
- Toggle buttons don’t use the text style

> **Note:** These color roles were chosen to create design coherence and familiarity. Other color roles can be used as long as the container and text have a 3:1 contrast ratio. For example, tertiary and on tertiary.

![Diagram shows dark and light color schemes for buttons.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmmner6e7-04-3P.png?alt=media>) — 2048×2094, `just m3-spec-images components/buttons` → `.m3-spec-cache/images/components/buttons/specs-4.png`

A. Elevated, B. Filled, C. Tonal, D. Outlined, E. Text

1. Default
2. Toggle: unselected
3. Toggle: selected

|   | 1. Default | 2. Toggle unselected | 3. Toggle selected |
| --- | --- | --- | --- |
| Elevated container<br>Elevated icon & label | Surface container low<br>Primary | Surface container low<br>Primary | Primary<br>On primary |
| Filled container<br>Filled icon & label | Primary<br>On primary | Surface container<br>On surface variant | Primary<br>On primary |
| Tonal container<br>Tonal icon & label | Secondary container<br>On secondary container | Secondary container<br>On secondary container | Secondary<br>On secondary |
| Outlined container<br>Outlined icon & label | Outline variant (outline)<br>On surface variant | Outline variant (outline)<br>On surface variant | Inverse surface<br>Inverse on surface |
| Text icon & label | Primary | -- | -- |

### States

[States](../foundations/interaction/states.md#overview) are visual representations used to communicate the status of a component or interactive element.

#### Elevated button states

The elevated button style has an elevation of 1 by default and 0 when disabled.

##### Default

![Elevated button states.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmmnesmjm-06-3P.png?alt=media>) — 2048×1200, `just m3-spec-images components/buttons` → `.m3-spec-cache/images/components/buttons/specs-5.png`

1. Enabled
2. Disabled
3. Hovered
4. Focused
5. Pressed

##### Toggle

![Toggle elevated button states.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmmnet1qn-07-3P.png?alt=media>) — 2048×1200, `just m3-spec-images components/buttons` → `.m3-spec-cache/images/components/buttons/specs-6.png`

A. Unselected, B. Selected

1. Enabled
2. Disabled
3. Hovered
4. Focused
5. Pressed

#### Filled button states

##### Default

![Filled button states.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmmneu2zl-08-3P.png?alt=media>) — 2048×1200, `just m3-spec-images components/buttons` → `.m3-spec-cache/images/components/buttons/specs-7.png`

1. Enabled
2. Disabled
3. Hovered
4. Focused
5. Pressed

##### Toggle

![Toggle filled button states.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmnhkhbya-09-3P.png?alt=media>) — 2048×1200, `just m3-spec-images components/buttons` → `.m3-spec-cache/images/components/buttons/specs-8.png`

A. Unselected, B. Selected

1. Enabled
2. Disabled
3. Hovered
4. Focused
5. Pressed

#### Tonal button states

##### Default

![Tonal button states.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmmneuv7c-10-3P.png?alt=media>) — 2048×1200, `just m3-spec-images components/buttons` → `.m3-spec-cache/images/components/buttons/specs-9.png`

1. Enabled
2. Disabled
3. Hovered
4. Focused
5. Pressed

##### Toggle

![Toggle tonal button states.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmmnevsol-11-3P.png?alt=media>) — 2048×1200, `just m3-spec-images components/buttons` → `.m3-spec-cache/images/components/buttons/specs-10.png`

A. Unselected, B. Selected

1. Enabled
2. Disabled
3. Hovered
4. Focused
5. Pressed

#### Outlined button states

The outlined button’s container fill is invisible at rest, but the opacity and state layers behave the same as other button styles when disabled, hovered, focused, or pressed.

##### Default

![Outlined button states.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmmnewg2s-12-3P.png?alt=media>) — 2048×1200, `just m3-spec-images components/buttons` → `.m3-spec-cache/images/components/buttons/specs-11.png`

1. Enabled
2. Disabled
3. Hovered
4. Focused
5. Pressed

##### Toggle

![Outlined button states.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmmnexggd-13-3P.png?alt=media>) — 2048×1200, `just m3-spec-images components/buttons` → `.m3-spec-cache/images/components/buttons/specs-12.png`

1. Enabled
2. Disabled
3. Hovered
4. Focused
5. Pressed

#### Text button style states

The text button’s container is invisible at rest, but the opacity and state layers behave the same as other button styles when disabled, hovered, focused, or pressed. There is no toggle text button.

![Default text button style states.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmmneyf25-14-3P.png?alt=media>) — 2048×1200, `just m3-spec-images components/buttons` → `.m3-spec-cache/images/components/buttons/specs-13.png`

1. Enabled
2. Disabled
3. Hovered
4. Focused
5. Pressed

### Shape morph

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Pressed state

When pressed, buttons can morph to become more square. Both round and square buttons should have the same pressed shape.

The corner radius value differs for each button size. [See full button corner measurements](buttons.md#specs)

<!-- m3-spec:cell {"share":2} -->

![Shape changes of a button.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmmneyrwe-15-3P.png?alt=media>) — 1352×600, `just m3-spec-images components/buttons` → `.m3-spec-cache/images/components/buttons/specs-14.png`

A. Round button, B. Square button

1. Enabled
2. Hovered
3. Pressed

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### When selected

In addition to changing shape when pressed, toggle buttons also change the resting shape from round (unselected) to square (selected).

If the resting unselected shape is square, the selected shape should be round.

<!-- m3-spec:cell {"share":2} -->

![Shape changes of a toggle button.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmmnezbyl-16-3P.png?alt=media>) — 1352×600, `just m3-spec-images components/buttons` → `.m3-spec-cache/images/components/buttons/specs-15.png`

A. Round button, B. Square button

1. Enabled
2. Hovered
3. Pressed
4. Selected

<!-- /m3-spec:row -->

### Measurements

![Diagram of measurements of all button sizes.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmmnf0bsj-17-3P.png?alt=media>) — 2048×1800, `just m3-spec-images components/buttons` → `.m3-spec-cache/images/components/buttons/specs-16.png`

Padding and size measurements of each button size

1. Extra small
2. Small
3. Medium
4. Large
5. Extra large

#### Target areas

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Extra small and small icon buttons must have a target size of 48x48dp or larger to be accessible.

<!-- m3-spec:cell {"share":2} -->

![Diagram of small button target areas.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmmnf0o8e-18-3P.png?alt=media>) — 1352×600, `just m3-spec-images components/buttons` → `.m3-spec-cache/images/components/buttons/specs-17.png`

A. Extra small B. Small

1. Round button
2. Button with icon
3. Square button

<!-- /m3-spec:row -->

#### Corner sizes

![Diagram of corner radii of buttons.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmmnf14u5-19-3P.png?alt=media>) — 2050×1560, `just m3-spec-images components/buttons` → `.m3-spec-cache/images/components/buttons/specs-18.png`



|   | XS | S | M | L | XL |
| --- | --- | --- | --- | --- | --- |
| A. Round button | Full | Full | Full | Full | Full |
| B. Square button | 12dp | 12dp | 16dp | 28dp | 28dp |
| C. Pressed state | 8dp | 8dp | 12dp | 16dp | 16dp |

## Guidelines

![Buttons in various shapes and sizes.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmmlqkp7g-01.png?alt=media>) — 2048×600, `just m3-spec-images components/buttons` → `.m3-spec-cache/images/components/buttons/guidelines-1.png`

Buttons and icon buttons come in many shapes, styles, and sizes

### Usage

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Buttons communicate actions that people can take. They are typically placed throughout the UI, in places like:

- [Dialogs](dialogs.md#overview)
- Modal windows
- Forms
- [Cards](cards.md#overview)
- [Toolbars](toolbars.md#overview)

They can also be placed within [standard button groups](button-groups.md#overview).

<!-- m3-spec:cell {"share":2} -->

Video: Video call app with prominent filled button to join and end a call. — 1352×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmmlqnl0b-GM3%20-%20Commom%20Buttons%20-%20Guidelines%2002%20-%20v01.mp4?alt=media>

Use visually-prominent filled buttons for the most important actions

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Buttons are just one option for representing actions in a product and shouldn’t be overused. Too many buttons on a screen can disrupt the visual hierarchy.  
Consider placing additional actions in a [navigation rail](navigation-rail.md#overview), set of [chips](chips.md#overview), text links, or [icon buttons](icon-buttons.md#overview).

<!-- m3-spec:cell {"share":1} -->

![1 button placed on bottom right of screen.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmmlqpj6e-03-do.png?alt=media>) — 1352×840, `just m3-spec-images components/buttons` → `.m3-spec-cache/images/components/buttons/guidelines-2.png`

**Do**

Use buttons for discrete actions

<!-- m3-spec:cell {"share":1} -->

![3 buttons side by side on bottom of screen.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmmlqpykn-04-don't.png?alt=media>) — 1352×840, `just m3-spec-images components/buttons` → `.m3-spec-cache/images/components/buttons/guidelines-3.png`

**Don't**

Don’t clutter your UI with too many buttons. Consider presenting low-priority actions in overflow menus or as icon buttons.

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Filled button on menu screen.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmmlqs2ix-05-do.png?alt=media>) — 656×600, `just m3-spec-images components/buttons` → `.m3-spec-cache/images/components/buttons/guidelines-4.png`

**Do**

A button container’s width is dynamically set to fit its label text

<!-- m3-spec:cell {"share":1} -->

![Filled button as wide as layout grid.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmmlqslcx-06-do.png?alt=media>) — 656×600, `just m3-spec-images components/buttons` → `.m3-spec-cache/images/components/buttons/guidelines-5.png`

**Do**

Button container width can be responsive, which allows it to stretch horizontally

<!-- m3-spec:cell {"share":1} -->

![Filled button with label text overflowing the container.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmmlqt8jf-07-don't.png?alt=media>) — 656×600, `just m3-spec-images components/buttons` → `.m3-spec-cache/images/components/buttons/guidelines-6.png`

**Don't**

A button container’s width shouldn’t be narrower than its label text

<!-- /m3-spec:row -->

![Diagram of button styles and toggle behaviors.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmmlquaj1-08.png?alt=media>) — 2048×800, `just m3-spec-images components/buttons` → `.m3-spec-cache/images/components/buttons/guidelines-7.png`

A: Default button; B: Toggle (unselected); C: Toggle (selected) for five button styles, in order of emphasis:

1. Elevated button
2. Filled button
3. Tonal button
4. Outlined button
5. Text button

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

A [button group](button-groups.md#overview) is a collection of buttons that relate to each other and can respond to one another. Both buttons and icon buttons can be used inside a button group.  
In some cases, there are primary and secondary actions within a button group. Buttons with primary actions should have a higher visual emphasis through size, color, or shape.

[More on button groups](button-groups.md#overview)

<!-- m3-spec:cell {"share":2} -->

![Audio app with play, next, and back buttons.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm3t81e1q-9.png?alt=media>) — 1352×600, `just m3-spec-images components/buttons` → `.m3-spec-cache/images/components/buttons/guidelines-8.png`

Different sized buttons in a button group help emphasize the main action from secondary actions

<!-- /m3-spec:row -->

### Toggle buttons

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Toggle buttons should be used for binary selections, such as **Save** or **Favorite**. When toggle buttons are pressed, they can change color, shape, and labels.

Toggle buttons should use an outlined icon when unselected, and a filled version of the icon when selected. If a filled version doesn’t exist, increase the weight instead.

By default, toggle buttons change from round to square when selected.

<!-- m3-spec:cell {"share":2} -->

Video: Toggle “stop” button in timer app. — 1352×840, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmmlt2zdp-GM3%20-%20Commom%20Buttons%20-%20Guidelines%2010%20-%20v01.mp4?alt=media>

Use toggle buttons for binary actions

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

If the label changes on selected or unselected states, be mindful of the character count. Changing the label significantly is disruptive to the user and the page layout.

<!-- m3-spec:cell {"share":1} -->

![Toggleable “start” and “reset” buttons.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmmlt4ivd-11-do.png?alt=media>) — 656×600, `just m3-spec-images components/buttons` → `.m3-spec-cache/images/components/buttons/guidelines-9.png`

**Do**

When using toggleable buttons, keep the label character count a similar length for both states

<!-- m3-spec:cell {"share":1} -->

![Toggleable “start” and “reset back to beginning” buttons.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmmlt52gk-12-dont.png?alt=media>) — 656×600, `just m3-spec-images components/buttons` → `.m3-spec-cache/images/components/buttons/guidelines-10.png`

**Don't**

The label length shouldn’t change dramatically to be longer or shorter

<!-- /m3-spec:row -->

### Anatomy

![3 parts of a button.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmmlt6b63-13.png?alt=media>) — 2048×600, `just m3-spec-images components/buttons` → `.m3-spec-cache/images/components/buttons/guidelines-11.png`

1. Label text
2. Container
3. Icon (optional)

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Label text

Label text is the most important element of a button. It describes the action that will occur if someone taps a button. It should be very brief, ideally 1–3 words.

Use sentence case, which only capitalizes the first word and proper nouns. This allows the text to distinguish proper nouns, for example: **Book with Flights**, not **BOOK WITH FLIGHTS**.

Don’t truncate or wrap label text. It should always be fully visible on a single line.

<!-- m3-spec:cell {"share":1} -->

![Button with label text “See all recipes.”](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmmlt7k3u-14-do.png?alt=media>) — 656×600, `just m3-spec-images components/buttons` → `.m3-spec-cache/images/components/buttons/guidelines-12.png`

**Do**

Use sentence case for button label text, capitalizing the first word and proper nouns

<!-- m3-spec:cell {"share":1} -->

![Button with wrapped label.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmmlt7yj0-15-dont.png?alt=media>) — 656×600, `just m3-spec-images components/buttons` → `.m3-spec-cache/images/components/buttons/guidelines-13.png`

**Don't**

Don’t wrap text. For maximum legibility, label text should remain on a single line.

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Buttons with the **outlined** and **text** color style depend on the colors to be recognizable from other text and elements. Use caution when putting these buttons next to visually similar elements, such as chips or large text.

<!-- m3-spec:cell {"share":2} -->

![Chips next to an outlined button, highlighting their similarities.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmmlt97u1-16-%20caution.png?alt=media>) — 1352×600, `just m3-spec-images components/buttons` → `.m3-spec-cache/images/components/buttons/guidelines-14.png`

**Caution**

The outlined button style is very similar to chips. Consider using a filled or tonal button instead.

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Container

Button containers hold the label text and optional icon. Buttons with the **text** color style have a visible container only when hovered, focused, or pressed.

Buttons with a round shape have containers with fully rounded corners.

<!-- m3-spec:cell {"share":2} -->

![Round button.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmmltabq2-17.png?alt=media>) — 1352×600, `just m3-spec-images components/buttons` → `.m3-spec-cache/images/components/buttons/guidelines-15.png`

Round buttons have containers with fully rounded corners

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Buttons with a square shape have containers with more subtle rounding that changes based on button size.

<!-- m3-spec:cell {"share":2} -->

![Square buttons with different radii.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmmltba1r-18.png?alt=media>) — 1352×600, `just m3-spec-images components/buttons` → `.m3-spec-cache/images/components/buttons/guidelines-16.png`

Square buttons have square containers and change radius as the button size changes

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Button with the label text “Edit playlist” within the container.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmmltc6hg-19-do.png?alt=media>) — 1004×600, `just m3-spec-images components/buttons` → `.m3-spec-cache/images/components/buttons/guidelines-17.png`

**Do**

A button’s width dynamically adjusts to the label text

<!-- m3-spec:cell {"share":1} -->

![Button with text larger than its container.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmmltdu8d-20-dont.png?alt=media>) — 1004×600, `just m3-spec-images components/buttons` → `.m3-spec-cache/images/components/buttons/guidelines-18.png`

**Don't**

Avoid setting a fixed width smaller than the label text

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Icon (optional)

Icons visually communicate the button’s action and help draw attention. They should be placed on the leading side of the button, before the label text.

<!-- m3-spec:cell {"share":1} -->

![Filled button with the icon to the left of the label in a left-to-right language.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmmltfge9-21-do.png?alt=media>) — 656×600, `just m3-spec-images components/buttons` → `.m3-spec-cache/images/components/buttons/guidelines-19.png`

**Do**

Place the icon to the left of the label in buttons with text in left-to-right languages

<!-- m3-spec:cell {"share":1} -->

![Filled button with the icon to the right of the label in a right-to-left language.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmmltfyz4-22-do.png?alt=media>) — 656×600, `just m3-spec-images components/buttons` → `.m3-spec-cache/images/components/buttons/guidelines-20.png`

**Do**

Place the icon to the right of the label in buttons with text in right-to-left languages

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Button with shopping cart icon and text label “Add to cart”.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmmlthjj7-23-do.png?alt=media>) — 656×656, `just m3-spec-images components/buttons` → `.m3-spec-cache/images/components/buttons/guidelines-21.png`

**Do**

Use icons that clearly communicate their meaning

<!-- m3-spec:cell {"share":1} -->

![Button with Plus icon vertically above the text label “Add to watch list”.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmmltnhb2-24-dont.png?alt=media>) — 656×656, `just m3-spec-images components/buttons` → `.m3-spec-cache/images/components/buttons/guidelines-22.png`

**Don't**

Don’t vertically align an icon and text in the center of a button

<!-- m3-spec:cell {"share":1} -->

![Button with two icons.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmmltof7i-25-dont.png?alt=media>) — 656×656, `just m3-spec-images components/buttons` → `.m3-spec-cache/images/components/buttons/guidelines-23.png`

**Don't**

Don’t use two icons in the same button

<!-- /m3-spec:row -->

### Color styles

#### Elevated style

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The **elevated** button style is the same as the tonal button, but with a shadow.

To avoid overusing shadows, use the elevated style only when absolutely necessary, such as when the button requires visual separation from a visually prominent background.

<!-- m3-spec:cell {"share":2} -->

![Elevated button on a scrim background.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmmltpyn5-26.png?alt=media>) — 1352×600, `just m3-spec-images components/buttons` → `.m3-spec-cache/images/components/buttons/guidelines-24.png`

Elevated buttons provide separation from a visually prominent background

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Buttons at higher elevations typically have more emphasis in a design, and should be used sparingly. For high emphasis, consider the filled style instead.

<!-- m3-spec:cell {"share":2} -->

![Elevated button in a shopping experience.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmmltrnw9-27-caution.png?alt=media>) — 1352×800, `just m3-spec-images components/buttons` → `.m3-spec-cache/images/components/buttons/guidelines-25.png`

**Caution**

Higher elevation increases the emphasis of a button

<!-- /m3-spec:row -->

#### Filled style

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The **filled** button style has the most visual impact after the [FAB](floating-action-button.md#overview), and should be used for important, final actions that complete a flow, like **Save**, **Join now**, or **Confirm**.

<!-- m3-spec:cell {"share":2} -->

![Filled button reading “Make payment.”](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmmlz52ml-28.png?alt=media>) — 1352×600, `just m3-spec-images components/buttons` → `.m3-spec-cache/images/components/buttons/guidelines-26.png`

Filled buttons have high visual impact when used for important actions

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Since they have such strong emphasis, the filled style should be used sparingly, ideally for only one action on a page.

In some cases, filled buttons can use tertiary colors.

<!-- m3-spec:cell {"share":2} -->

![Filled “pause” button in a music app.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmmlz6rew-29.png?alt=media>) — 1352×840, `just m3-spec-images components/buttons` → `.m3-spec-cache/images/components/buttons/guidelines-27.png`

Filled buttons can be responsive to the layout grid and help emphasize main actions

<!-- /m3-spec:row -->

#### Tonal style

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The **tonal** button style is useful in contexts where a lower-priority button requires slightly more emphasis than an outline would give, such as **Next** in an onboarding flow. Tonal buttons use the secondary color mapping.

<!-- m3-spec:cell {"share":2} -->

![Shopping app with 2 tonal buttons.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmmm0gmxc-30.png?alt=media>) — 1352×600, `just m3-spec-images components/buttons` → `.m3-spec-cache/images/components/buttons/guidelines-28.png`

The tonal style has less emphasis than filled or emphasis

<!-- /m3-spec:row -->

#### Outlined style

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The **outlined** style is ideal for medium-emphasis buttons which contain actions that are important, but aren’t the primary action in a product.

Outlined buttons pair well with filled buttons to indicate alternative, secondary actions.

<!-- m3-spec:cell {"share":2} -->

![Outlined buttons for less important actions, including a back button and a button that reads “Next movie.”](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmmm0loal-31.png?alt=media>) — 1352×800, `just m3-spec-images components/buttons` → `.m3-spec-cache/images/components/buttons/guidelines-29.png`

Outlined buttons contain less important supporting actions

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Outlined buttons display a stroke around the button container, and have no fill by default.  
They should be placed on simple backgrounds, not visually prominent backgrounds such as images or videos.

<!-- m3-spec:cell {"share":2} -->

![Outlined button for “add to cart” in shopping app.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmmm0mtua-32.png?alt=media>) — 1352×600, `just m3-spec-images components/buttons` → `.m3-spec-cache/images/components/buttons/guidelines-30.png`

Outlined buttons display a stroke around the button container

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Outlined button labeled Add to calendar on a pink/purple background.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmmm0nymp-33-do.png?alt=media>) — 1004×720, `just m3-spec-images components/buttons` → `.m3-spec-cache/images/components/buttons/guidelines-31.png`

**Do**

Outlined buttons can be used on backgrounds with a color gradient

<!-- m3-spec:cell {"share":1} -->

![2 photos, each with an outlined button with a custom fill.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmmm0oqjx-34-caution.png?alt=media>) — 1004×720, `just m3-spec-images components/buttons` → `.m3-spec-cache/images/components/buttons/guidelines-32.png`

**Caution**

Use caution when placing outlined buttons on top of images. Customizing the button to have a contrasting container fill can help ensure legibility of label text. Or, use a filled button instead.

<!-- /m3-spec:row -->

#### Text style

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The text button style should be used for the lowest priority actions, especially when presenting multiple options.

They should be placed on simple backgrounds, not visually prominent backgrounds such as images or videos. The container isn’t visible until someone interacts with the button.

Don’t underline the text button. Use hyperlinked body text instead to emphasize links. [More on hyperlinks](../styles/typography.md#applying-type)

<!-- m3-spec:cell {"share":2} -->

![Example calendar screen with 2 text buttons and 1 split button.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmmm0q822-35.png?alt=media>) — 1352×600, `just m3-spec-images components/buttons` → `.m3-spec-cache/images/components/buttons/guidelines-33.png`

Use text buttons for the lowest priority actions

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Text buttons are often placed within components such as [cards](cards.md#overview), [dialogs](dialogs.md#overview), and [snackbars](snackbar.md#overview). Since text buttons don’t have a visible container in their default [state](../foundations/interaction/states.md#overview), they don’t distract from nearby content.

However, since there’s no container, the label text color must always be recognizable from non-button text and elements.

<!-- m3-spec:cell {"share":1} -->

![Text button labeled “Retry” in a snackbar.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmmm0rpw4-36.png?alt=media>) — 656×656, `just m3-spec-images components/buttons` → `.m3-spec-cache/images/components/buttons/guidelines-34.png`

Text button in a snackbar

<!-- m3-spec:cell {"share":1} -->

![Text button labeled “View album” on an album cover background.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmmm0s6c1-37.png?alt=media>) — 656×656, `just m3-spec-images components/buttons` → `.m3-spec-cache/images/components/buttons/guidelines-35.png`

Text button against an image background

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

In cards, text buttons help maintain an emphasis on card content.

<!-- m3-spec:cell {"share":2} -->

![Text button labeled “Learn more” in an information card about sourdough bread.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmmm0tlmd-38.png?alt=media>) — 1352×600, `just m3-spec-images components/buttons` → `.m3-spec-cache/images/components/buttons/guidelines-36.png`

Text button in a card

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Dialogs use text buttons because the absence of a container helps unify the action with the dialog text.

Align text buttons to the trailing edge of dialogs, on the right for left-to-right languages and on the left for right-to-left languages.

<!-- m3-spec:cell {"share":2} -->

![Modal dialog with the title “Subscribe to our newsletter?” and trailing buttons “Cancel” and “Subscribe”.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmmm0v0go-39.png?alt=media>) — 1352×600, `just m3-spec-images components/buttons` → `.m3-spec-cache/images/components/buttons/guidelines-37.png`

Text buttons in a dialog

<!-- /m3-spec:row -->

### Adaptive design

#### Resizing

When scaling layouts for large screen devices, buttons can adapt their visual presentation, size, alignment, and arrangement to fit different contexts and user needs.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Choose the best button position based on screen size.

<!-- m3-spec:cell {"share":2} -->

![Flights app in compact screen with buttons below flight information.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmmm0vwgx-41.png?alt=media>) — 1352×600, `just m3-spec-images components/buttons` → `.m3-spec-cache/images/components/buttons/guidelines-38.png`

Filled buttons are end-aligned below flight information in a compact window

<!-- /m3-spec:row -->

![Flights app in large screen with buttons to the left of flight information.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmmm0wuqe-40.png?alt=media>) — 2048×1200, `just m3-spec-images components/buttons` → `.m3-spec-cache/images/components/buttons/guidelines-39.png`

Filled buttons are start-aligned beside flight information in a large window

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The icon and label text in a button stay centered and grouped as the button's width changes.

<!-- m3-spec:cell {"share":1} -->

![2 buttons with horizontally centered text labels.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmmm0y1g6-42-do.png?alt=media>) — 656×600, `just m3-spec-images components/buttons` → `.m3-spec-cache/images/components/buttons/guidelines-40.png`

**Do**

Keep the icon and label text grouped and centered

<!-- m3-spec:cell {"share":1} -->

![1 button with centered text label, 1 button with icon and label aligned to opposite edges.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmmm0yith-43-dont.png?alt=media>) — 656×600, `just m3-spec-images components/buttons` → `.m3-spec-cache/images/components/buttons/guidelines-41.png`

**Don't**

Don't ungroup the icon and label text or let them anchor to opposite sides of the button

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Buttons can be customized to change size and scaling behavior across different [breakpoints](../foundations/layout/breakpoints.md).

To avoid creating very long buttons in large windows, constrain button width or place buttons beside other elements.

<!-- m3-spec:cell {"share":2} -->

![Button width is over-stretched with screen width.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmmm0zsof-44-dont.png?alt=media>) — 2704×1600, `just m3-spec-images components/buttons` → `.m3-spec-cache/images/components/buttons/guidelines-42.png`

**Don't**

Don’t allow the button to stretch in a way that creates long, flat buttons with very little content inside

<!-- /m3-spec:row -->

#### Presentation

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The size and placement of buttons can change as parent containers, such as cards, adapt for larger screens.

Keep items, including buttons, in the same order between large and small screens to provide a consistent experience for screen readers and keyboard navigation.

<!-- m3-spec:cell {"share":2} -->

![2 buttons scaling to accommodate different device sizes.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmmm11hfb-45.png?alt=media>) — 1352×1572, `just m3-spec-images components/buttons` → `.m3-spec-cache/images/components/buttons/guidelines-43.png`

Buttons can move in the layout, but elements should remain in the same order

<!-- /m3-spec:row -->

## Accessibility

### Use cases

People should be able to do the following with assistive technology:

- Use a button to perform an action
- Navigate to and activate a button

### Interaction & style

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Color contrast

Enabled buttons need a 3:1 contrast ratio with the background to meet accessibility best practices.

This is measured from the container for elevated, filled, and tonal button styles, and the label text for outlined and text button styles.

<!-- m3-spec:cell {"share":2} -->

![Diagram of color contrast ratios for buttons.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmmm13hkn-01.png?alt=media>) — 1352×600, `just m3-spec-images components/buttons` → `.m3-spec-cache/images/components/buttons/accessibility-1.png`

Higher contrast helps differentiate elements

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### 200% text size

Avoid excessive text wrapping or truncation by choosing concise strings.

On Android, button labels should be kept concise enough to fit within two lines after the text size is increased to 200%. If a button label exceeds this limit and gets truncated, provide an alternative way to access the full content in a single tap.

<!-- m3-spec:cell {"share":2} -->

![200% text size on a mobile screen. The overly long button text wraps to a second line: “Download playlist for offline access”.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmmm14hok-02-caution.png?alt=media>) — 1352×600, `just m3-spec-images components/buttons` → `.m3-spec-cache/images/components/buttons/accessibility-2.png`

**Caution**

Avoid excessive text wrapping or truncation by choosing concise strings

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Rapid clicks

On the web, you can use a modified motion curve to avoid resonant effects from overlapping animations. This provides a smoother experience for interactions where you anticipate multiple clicks or taps in succession.

<!-- m3-spec:cell {"share":2} -->

Video: A media player where the “next track” button is clicked rapidly, and is transformed with a smooth motion effect. — 1352×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmmm15x7t-GM3_Buttons_Accesibility%2004%20-%20v02.mp4?alt=media>

Use the modified motion curve if rapid click or pointer interactions are expected

<!-- /m3-spec:row -->

### Keyboard navigation

| Keys | Actions |
| --- | --- |
| Tab | Navigate to a button |
| Space or Enter | Activate a button |

### Labeling elements

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The accessibility label for a button should match the visible label text on the button such as **Done**, **Send**, or **Reply**.

It can contain extra contextual information if necessary.

<!-- m3-spec:cell {"share":2} -->

![Accessibility tags for a text-only button.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmmm17kt7-03.png?alt=media>) — 1352×600, `just m3-spec-images components/buttons` → `.m3-spec-cache/images/components/buttons/accessibility-3.png`

<!-- /m3-spec:row -->
