# Icon buttons

This is a copy. The official page wins wherever this copy differs. Official pages:

- Overview: <https://m3.material.io/components/icon-buttons/overview>
- Specs: <https://m3.material.io/components/icon-buttons/specs>
- Guidelines: <https://m3.material.io/components/icon-buttons/guidelines>
- Accessibility: <https://m3.material.io/components/icon-buttons/accessibility>

Material Design 3 content by Google LLC, from the official pages above, under CC BY 4.0 (<https://creativecommons.org/licenses/by/4.0/>). Modified: converted to Markdown, without the site's chrome, images and baseline content, and with token values from tproc's store at its release ⟨2026-12-01_23-50-07⟩. This project isn't affiliated with, sponsored by or endorsed by Google. Page release 2026-12-17_12-20-16, pulled on 2026-12-30.

Left out of this copy:

- "Baseline tokens" and its parts, Specs tab, a heading with the word baseline — <https://m3.material.io/components/icon-buttons/specs#756898d3-b2bc-4bee-b499-34c4606af353>
- the M3 column of a variant table, Specs tab, an M3 and an M3 Expressive column — <https://m3.material.io/components/icon-buttons/specs#63eb28ff-80b9-42c1-aa7e-1dc86c09b07f>
- the M3 column of a variant table, Specs tab, an M3 and an M3 Expressive column — <https://m3.material.io/components/icon-buttons/specs#ab0dc4bf-48e2-4938-b666-c2267f12660d>

## Overview

- Icon buttons must use a system icon with a clear meaning
- Two variants: default and toggle
- Many configurations: Color, size, width, and shape
- On web, display a tooltip describing the action while hovering
- In toggle buttons, use the outlined style of an icon for the unselected state, and the filled style for the selected state

![5 kinds of outline buttons.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0by1ftf-1.png?alt=media>) — 2048×800, `just m3-spec-images components/icon-buttons` → `.m3-spec-cache/images/components/icon-buttons/overview-1.png`

Standard, filled unselected, filled selected, filled tonal, and outlined icon buttons

### Availability & resources

The status of this component on each platform is on the official page: <https://m3.material.io/components/icon-buttons/overview>.

### M3 Expressive update

**May 2025**

Icon buttons now have a wider variety of shapes and sizes, changing shape when selected. When placed in [button groups](button-groups.md#overview), icon buttons interact with each other when pressed. [More on M3 Expressive](https://m3.material.io/blog/building-with-m3-expressive)

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Variants and naming:

- Default and toggle (selection)
- Color styles are now configurations. (filled, tonal, outlined, standard)

Shapes:

- Round and square options
- Shape morphs when pressed
- Shape morphs when selected

Sizes:

- Extra small
- Small (default)
- Medium
- Large
- Extra large

Widths:

- Narrow
- Default
- Wide

<!-- m3-spec:cell {"share":2} -->

![Icon buttons can vary in size, shape, and width.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0by3xdg-2.png?alt=media>) — 1352×778, `just m3-spec-images components/icon-buttons` → `.m3-spec-cache/images/components/icon-buttons/overview-2.png`

1. Five sizes
2. Two shapes
3. Three widths

<!-- /m3-spec:row -->

### Differences from M2

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

- **Color:** New color mappings and compatibility with dynamic color
- **Variants and naming:** Icon buttons were called toggle buttons. There are now two variants of icon buttons: default and toggle.

<!-- m3-spec:cell {"share":2} -->

![Icon buttons were known as toggle buttons in M2.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0by5hfz-3.png?alt=media>) — 1352×600, `just m3-spec-images components/icon-buttons` → `.m3-spec-cache/images/components/icon-buttons/overview-3.png`

1. Default icon buttons
2. Toggle icon buttons

<!-- /m3-spec:row -->

## Specs

### Variants

![Side by side view of default and toggle icon buttons.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmacn9b93-1.png?alt=media>) — size not given, `just m3-spec-images components/icon-buttons` → `.m3-spec-cache/images/components/icon-buttons/specs-1.png`

1. Default icon button
2. Toggle icon button

| Variant | M3 Expressive |
| --- | --- |
| Default | Available |
| Toggle (selection) | Available |

### Configurations

![Side by side view of size, shape, color, and width variations.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmacn9wle-2.png?alt=media>) — 2048×836, `just m3-spec-images components/icon-buttons` → `.m3-spec-cache/images/components/icon-buttons/specs-2.png`

1. Five sizes
2. Two shapes
3. Four color styles
4. Three widths

| Category | Options | M3 Expressive |
| --- | --- | --- |
| Size | Small (default) | Available |
| Size | XS, M, L, XL | Available |
| Shape | Round (default) | Available |
| Shape | Square | Available |
| Color | Filled (default), tonal, outlined, standard | Available |
| Width | Default | Available |
| Width | Narrow, wide | Available |

### Tokens & specs

Icon button token sets are organized by common tokens, color, and size. Select the token set from the table’s menu. [Learn about design tokens](../foundations/design-tokens.md#overview)

<!-- m3-spec:tokens {"type":"TOKEN_TABLE","componentId":"0fe2282006ae098b","sets":["Icon button","Icon button - Color - Filled","Icon button - Color - Tonal","Icon button - Color - Outlined","Icon button - Color - Standard","Icon button - Size - Xsmall","Icon button - Size - Small","Icon button - Size - Medium","Icon button - Size - Large","Icon button - Size - Xlarge"]} -->
Token values from tproc's store at release 2026-12-01_23-50-07, in the rendered context.

Gap: "Icon button", which matches 0 sets of the store.

**Icon button - Color - Filled** (`md.comp.icon-button.filled`)

| Token | Value |
| --- | --- |
| `md.comp.icon-button.filled.container.color` | md.sys.color.primary |
| `md.comp.icon-button.filled.unselected.container.color` | md.sys.color.surface-container |
| `md.comp.icon-button.filled.selected.container.color` | md.sys.color.primary |
| `md.comp.icon-button.filled.icon.color` | md.sys.color.on-primary |
| `md.comp.icon-button.filled.unselected.icon.color` | md.sys.color.on-surface-variant |
| `md.comp.icon-button.filled.selected.icon.color` | md.sys.color.on-primary |
| `md.comp.icon-button.filled.disabled.container.color` | md.sys.color.on-surface |
| `md.comp.icon-button.filled.disabled.container.opacity` | 0.1 |
| `md.comp.icon-button.filled.disabled.icon.color` | md.sys.color.on-surface |
| `md.comp.icon-button.filled.disabled.icon.opacity` | 0.38 |
| `md.comp.icon-button.filled.hovered.state-layer.color` | md.sys.color.on-primary |
| `md.comp.icon-button.filled.unselected.hovered.state-layer.color` | md.sys.color.on-surface-variant |
| `md.comp.icon-button.filled.selected.hovered.state-layer.color` | md.sys.color.on-primary |
| `md.comp.icon-button.filled.hovered.state-layer.opacity` | md.sys.state.hover.state-layer-opacity |
| `md.comp.icon-button.filled.hovered.icon.color` | md.sys.color.on-primary |
| `md.comp.icon-button.filled.unselected.hovered.icon.color` | md.sys.color.on-surface-variant |
| `md.comp.icon-button.filled.selected.hovered.icon.color` | md.sys.color.on-primary |
| `md.comp.icon-button.filled.focused.state-layer.color` | md.sys.color.on-primary |
| `md.comp.icon-button.filled.unselected.focused.state-layer.color` | md.sys.color.on-surface-variant |
| `md.comp.icon-button.filled.selected.focused.state-layer.color` | md.sys.color.on-primary |
| `md.comp.icon-button.filled.focused.state-layer.opacity` | md.sys.state.focus.state-layer-opacity |
| `md.comp.icon-button.filled.focused.icon.color` | md.sys.color.on-primary |
| `md.comp.icon-button.filled.unselected.focused.icon.color` | md.sys.color.on-surface-variant |
| `md.comp.icon-button.filled.selected.focused.icon.color` | md.sys.color.on-primary |
| `md.comp.icon-button.filled.pressed.state-layer.color` | md.sys.color.on-primary |
| `md.comp.icon-button.filled.unselected.pressed.state-layer.color` | md.sys.color.on-surface-variant |
| `md.comp.icon-button.filled.selected.pressed.state-layer.color` | md.sys.color.on-primary |
| `md.comp.icon-button.filled.pressed.state-layer.opacity` | md.sys.state.pressed.state-layer-opacity |
| `md.comp.icon-button.filled.pressed.icon.color` | md.sys.color.on-primary |
| `md.comp.icon-button.filled.unselected.pressed.icon.color` | md.sys.color.on-surface-variant |
| `md.comp.icon-button.filled.selected.pressed.icon.color` | md.sys.color.on-primary |

**Icon button - Color - Tonal** (`md.comp.icon-button.tonal`)

| Token | Value |
| --- | --- |
| `md.comp.icon-button.tonal.pressed.state-layer.opacity` | md.sys.state.pressed.state-layer-opacity |
| `md.comp.icon-button.tonal.pressed.state-layer.color` | md.sys.color.on-secondary-container |
| `md.comp.icon-button.tonal.focused.state-layer.color` | md.sys.color.on-secondary-container |
| `md.comp.icon-button.tonal.hovered.state-layer.color` | md.sys.color.on-secondary-container |
| `md.comp.icon-button.tonal.disabled.icon.opacity` | 0.38 |
| `md.comp.icon-button.tonal.disabled.icon.color` | md.sys.color.on-surface |
| `md.comp.icon-button.tonal.disabled.container.opacity` | 0.1 |
| `md.comp.icon-button.tonal.disabled.container.color` | md.sys.color.on-surface |
| `md.comp.icon-button.tonal.container.color` | md.sys.color.secondary-container |
| `md.comp.icon-button.tonal.pressed.icon.color` | md.sys.color.on-secondary-container |
| `md.comp.icon-button.tonal.focused.state-layer.opacity` | md.sys.state.focus.state-layer-opacity |
| `md.comp.icon-button.tonal.focused.icon.color` | md.sys.color.on-secondary-container |
| `md.comp.icon-button.tonal.hovered.icon.color` | md.sys.color.on-secondary-container |
| `md.comp.icon-button.tonal.hovered.state-layer.opacity` | md.sys.state.hover.state-layer-opacity |
| `md.comp.icon-button.tonal.icon.color` | md.sys.color.on-secondary-container |
| `md.comp.icon-button.tonal.unselected.container.color` | md.sys.color.secondary-container |
| `md.comp.icon-button.tonal.selected.container.color` | md.sys.color.secondary |
| `md.comp.icon-button.tonal.unselected.icon.color` | md.sys.color.on-secondary-container |
| `md.comp.icon-button.tonal.selected.icon.color` | md.sys.color.on-secondary |
| `md.comp.icon-button.tonal.unselected.hovered.state-layer.color` | md.sys.color.on-secondary-container |
| `md.comp.icon-button.tonal.selected.hovered.state-layer.color` | md.sys.color.on-secondary |
| `md.comp.icon-button.tonal.unselected.hovered.icon.color` | md.sys.color.on-secondary-container |
| `md.comp.icon-button.tonal.selected.hovered.icon.color` | md.sys.color.on-secondary |
| `md.comp.icon-button.tonal.unselected.focused.state-layer.color` | md.sys.color.on-secondary-container |
| `md.comp.icon-button.tonal.selected.focused.state-layer.color` | md.sys.color.on-secondary |
| `md.comp.icon-button.tonal.unselected.focused.icon.color` | md.sys.color.on-secondary-container |
| `md.comp.icon-button.tonal.selected.focused.icon.color` | md.sys.color.on-secondary |
| `md.comp.icon-button.tonal.unselected.pressed.state-layer.color` | md.sys.color.on-secondary-container |
| `md.comp.icon-button.tonal.selected.pressed.state-layer.color` | md.sys.color.on-secondary |
| `md.comp.icon-button.tonal.unselected.pressed.icon.color` | md.sys.color.on-secondary-container |
| `md.comp.icon-button.tonal.selected.pressed.icon.color` | md.sys.color.on-secondary |

**Icon button - Color - Outlined** (`md.comp.icon-button.outlined`)

| Token | Value |
| --- | --- |
| `md.comp.icon-button.outlined.selected.container.color` | md.sys.color.inverse-surface |
| `md.comp.icon-button.outlined.hovered.state-layer.color` | md.sys.color.on-surface-variant |
| `md.comp.icon-button.outlined.focused.state-layer.color` | md.sys.color.on-surface-variant |
| `md.comp.icon-button.outlined.icon.color` | md.sys.color.on-surface-variant |
| `md.comp.icon-button.outlined.outline.color` | md.sys.color.outline-variant |
| `md.comp.icon-button.outlined.unselected.icon.color` | md.sys.color.on-surface-variant |
| `md.comp.icon-button.outlined.selected.icon.color` | md.sys.color.inverse-on-surface |
| `md.comp.icon-button.outlined.hovered.icon.color` | md.sys.color.on-surface-variant |
| `md.comp.icon-button.outlined.hovered.state-layer.opacity` | md.sys.state.hover.state-layer-opacity |
| `md.comp.icon-button.outlined.unselected.hovered.state-layer.color` | md.sys.color.on-surface-variant |
| `md.comp.icon-button.outlined.selected.hovered.state-layer.color` | md.sys.color.inverse-on-surface |
| `md.comp.icon-button.outlined.unselected.hovered.icon.color` | md.sys.color.on-surface-variant |
| `md.comp.icon-button.outlined.selected.hovered.icon.color` | md.sys.color.inverse-on-surface |
| `md.comp.icon-button.outlined.focused.state-layer.opacity` | md.sys.state.focus.state-layer-opacity |
| `md.comp.icon-button.outlined.focused.icon.color` | md.sys.color.on-surface-variant |
| `md.comp.icon-button.outlined.unselected.focused.state-layer.color` | md.sys.color.on-surface-variant |
| `md.comp.icon-button.outlined.selected.focused.state-layer.color` | md.sys.color.inverse-on-surface |
| `md.comp.icon-button.outlined.unselected.focused.icon.color` | md.sys.color.on-surface-variant |
| `md.comp.icon-button.outlined.selected.focused.icon.color` | md.sys.color.inverse-on-surface |
| `md.comp.icon-button.outlined.pressed.state-layer.color` | md.sys.color.on-surface-variant |
| `md.comp.icon-button.outlined.pressed.icon.color` | md.sys.color.on-surface-variant |
| `md.comp.icon-button.outlined.pressed.state-layer.opacity` | md.sys.state.pressed.state-layer-opacity |
| `md.comp.icon-button.outlined.unselected.pressed.state-layer.color` | md.sys.color.on-surface-variant |
| `md.comp.icon-button.outlined.selected.pressed.state-layer.color` | md.sys.color.inverse-on-surface |
| `md.comp.icon-button.outlined.unselected.pressed.icon.color` | md.sys.color.on-surface-variant |
| `md.comp.icon-button.outlined.selected.pressed.icon.color` | md.sys.color.inverse-on-surface |
| `md.comp.icon-button.outlined.unselected.outline.color` | md.sys.color.outline-variant |
| `md.comp.icon-button.outlined.disabled.outline.color` | md.sys.color.outline-variant |
| `md.comp.icon-button.outlined.disabled.icon.opacity` | 0.38 |
| `md.comp.icon-button.outlined.disabled.icon.color` | md.sys.color.on-surface |
| `md.comp.icon-button.outlined.unselected.disabled.outline.color` | md.sys.color.outline-variant |
| `md.comp.icon-button.outlined.selected.disabled.container.opacity` | 0.1 |
| `md.comp.icon-button.outlined.selected.disabled.container.color` | md.sys.color.on-surface |

**Icon button - Color - Standard** (`md.comp.icon-button.standard`)

| Token | Value |
| --- | --- |
| `md.comp.icon-button.standard.disabled.icon.color` | md.sys.color.on-surface |
| `md.comp.icon-button.standard.icon.color` | md.sys.color.on-surface-variant |
| `md.comp.icon-button.standard.disabled.icon.opacity` | 0.38 |
| `md.comp.icon-button.standard.hovered.state-layer.color` | md.sys.color.on-surface-variant |
| `md.comp.icon-button.standard.focused.state-layer.color` | md.sys.color.on-surface-variant |
| `md.comp.icon-button.standard.pressed.state-layer.color` | md.sys.color.on-surface-variant |
| `md.comp.icon-button.standard.pressed.state-layer.opacity` | md.sys.state.pressed.state-layer-opacity |
| `md.comp.icon-button.standard.pressed.icon.color` | md.sys.color.on-surface-variant |
| `md.comp.icon-button.standard.focused.icon.color` | md.sys.color.on-surface-variant |
| `md.comp.icon-button.standard.focused.state-layer.opacity` | md.sys.state.focus.state-layer-opacity |
| `md.comp.icon-button.standard.hovered.icon.color` | md.sys.color.on-surface-variant |
| `md.comp.icon-button.standard.hovered.state-layer.opacity` | md.sys.state.hover.state-layer-opacity |
| `md.comp.icon-button.standard.unselected.hovered.state-layer.color` | md.sys.color.on-surface-variant |
| `md.comp.icon-button.standard.selected.hovered.state-layer.color` | md.sys.color.primary |
| `md.comp.icon-button.standard.unselected.hovered.icon.color` | md.sys.color.on-surface-variant |
| `md.comp.icon-button.standard.selected.hovered.icon.color` | md.sys.color.primary |
| `md.comp.icon-button.standard.unselected.focused.state-layer.color` | md.sys.color.on-surface-variant |
| `md.comp.icon-button.standard.selected.focused.state-layer.color` | md.sys.color.primary |
| `md.comp.icon-button.standard.unselected.focused.icon.color` | md.sys.color.on-surface-variant |
| `md.comp.icon-button.standard.selected.focused.icon.color` | md.sys.color.primary |
| `md.comp.icon-button.standard.unselected.pressed.state-layer.color` | md.sys.color.on-surface-variant |
| `md.comp.icon-button.standard.selected.pressed.state-layer.color` | md.sys.color.primary |
| `md.comp.icon-button.standard.unselected.pressed.icon.color` | md.sys.color.on-surface-variant |
| `md.comp.icon-button.standard.selected.pressed.icon.color` | md.sys.color.primary |
| `md.comp.icon-button.standard.selected.icon.color` | md.sys.color.primary |
| `md.comp.icon-button.standard.unselected.icon.color` | md.sys.color.on-surface-variant |

**Icon button - Size - Xsmall** (`md.comp.icon-button.xsmall`)

| Token | Value |
| --- | --- |
| `md.comp.icon-button.xsmall.default.leading-space` | md.sys.measurement.space75 |
| `md.comp.icon-button.xsmall.default.trailing-space` | md.sys.measurement.space75 |
| `md.comp.icon-button.xsmall.container.shape.square` | md.sys.shape.corner.medium |
| `md.comp.icon-button.xsmall.container.shape.round` | md.sys.shape.corner.full |
| `md.comp.icon-button.xsmall.wide.trailing-space` | md.sys.measurement.space125 |
| `md.comp.icon-button.xsmall.wide.leading-space` | md.sys.measurement.space125 |
| `md.comp.icon-button.xsmall.narrow.trailing-space` | md.sys.measurement.space50 |
| `md.comp.icon-button.xsmall.narrow.leading-space` | md.sys.measurement.space50 |
| `md.comp.icon-button.xsmall.container.height` | 32px |
| `md.comp.icon-button.xsmall.icon.size` | 20px |
| `md.comp.icon-button.xsmall.outlined.outline.width` | 1px |
| `md.comp.icon-button.xsmall.pressed.container.shape` | md.sys.shape.corner.small |
| `md.comp.icon-button.xsmall.selected.container.shape.square` | md.sys.shape.corner.full |
| `md.comp.icon-button.xsmall.selected.container.shape.round` | md.sys.shape.corner.medium |
| `md.comp.icon-button.xsmall.pressed.container.corner-size.motion.spring.stiffness` | md.sys.motion.spring.fast.spatial.stiffness |
| `md.comp.icon-button.xsmall.pressed.container.corner-size.motion.spring.damping` | md.sys.motion.spring.fast.spatial.damping |

**Icon button - Size - Small** (`md.comp.icon-button.small`)

| Token | Value |
| --- | --- |
| `md.comp.icon-button.small.default.trailing-space` | md.sys.measurement.space100 |
| `md.comp.icon-button.small.default.leading-space` | md.sys.measurement.space100 |
| `md.comp.icon-button.small.container.height` | 40px |
| `md.comp.icon-button.small.icon.size` | 24px |
| `md.comp.icon-button.small.narrow.leading-space` | md.sys.measurement.space50 |
| `md.comp.icon-button.small.narrow.trailing-space` | md.sys.measurement.space50 |
| `md.comp.icon-button.small.wide.leading-space` | md.sys.measurement.space175 |
| `md.comp.icon-button.small.wide.trailing-space` | md.sys.measurement.space175 |
| `md.comp.icon-button.small.container.shape.round` | md.sys.shape.corner.full |
| `md.comp.icon-button.small.container.shape.square` | md.sys.shape.corner.medium |
| `md.comp.icon-button.small.outlined.outline.width` | 1px |
| `md.comp.icon-button.small.pressed.container.shape` | md.sys.shape.corner.small |
| `md.comp.icon-button.small.selected.container.shape.square` | md.sys.shape.corner.full |
| `md.comp.icon-button.small.selected.container.shape.round` | md.sys.shape.corner.medium |
| `md.comp.icon-button.small.pressed.container.corner-size.motion.spring.stiffness` | md.sys.motion.spring.fast.spatial.stiffness |
| `md.comp.icon-button.small.pressed.container.corner-size.motion.spring.damping` | md.sys.motion.spring.fast.spatial.damping |

**Icon button - Size - Medium** (`md.comp.icon-button.medium`)

| Token | Value |
| --- | --- |
| `md.comp.icon-button.medium.default.trailing-space` | md.sys.measurement.space200 |
| `md.comp.icon-button.medium.default.leading-space` | md.sys.measurement.space200 |
| `md.comp.icon-button.medium.container.height` | 56px |
| `md.comp.icon-button.medium.icon.size` | 24px |
| `md.comp.icon-button.medium.narrow.trailing-space` | md.sys.measurement.space150 |
| `md.comp.icon-button.medium.narrow.leading-space` | md.sys.measurement.space150 |
| `md.comp.icon-button.medium.wide.leading-space` | md.sys.measurement.space300 |
| `md.comp.icon-button.medium.wide.trailing-space` | md.sys.measurement.space300 |
| `md.comp.icon-button.medium.container.shape.round` | md.sys.shape.corner.full |
| `md.comp.icon-button.medium.container.shape.square` | md.sys.shape.corner.large |
| `md.comp.icon-button.medium.outlined.outline.width` | 1px |
| `md.comp.icon-button.medium.pressed.container.shape` | md.sys.shape.corner.medium |
| `md.comp.icon-button.medium.selected.container.shape.square` | md.sys.shape.corner.full |
| `md.comp.icon-button.medium.selected.container.shape.round` | md.sys.shape.corner.large |
| `md.comp.icon-button.medium.pressed.container.corner-size.motion.spring.stiffness` | md.sys.motion.spring.fast.spatial.stiffness |
| `md.comp.icon-button.medium.pressed.container.corner-size.motion.spring.damping` | md.sys.motion.spring.fast.spatial.damping |

**Icon button - Size - Large** (`md.comp.icon-button.large`)

| Token | Value |
| --- | --- |
| `md.comp.icon-button.large.default.trailing-space` | md.sys.measurement.space400 |
| `md.comp.icon-button.large.default.leading-space` | md.sys.measurement.space400 |
| `md.comp.icon-button.large.container.height` | 96px |
| `md.comp.icon-button.large.icon.size` | 32px |
| `md.comp.icon-button.large.narrow.leading-space` | md.sys.measurement.space200 |
| `md.comp.icon-button.large.narrow.trailing-space` | md.sys.measurement.space200 |
| `md.comp.icon-button.large.wide.leading-space` | md.sys.measurement.space600 |
| `md.comp.icon-button.large.wide.trailing-space` | md.sys.measurement.space600 |
| `md.comp.icon-button.large.container.shape.round` | md.sys.shape.corner.full |
| `md.comp.icon-button.large.container.shape.square` | md.sys.shape.corner.extra-large |
| `md.comp.icon-button.large.outlined.outline.width` | 2px |
| `md.comp.icon-button.large.pressed.container.shape` | md.sys.shape.corner.large |
| `md.comp.icon-button.large.selected.container.shape.square` | md.sys.shape.corner.full |
| `md.comp.icon-button.large.selected.container.shape.round` | md.sys.shape.corner.extra-large |
| `md.comp.icon-button.large.pressed.container.corner-size.motion.spring.stiffness` | md.sys.motion.spring.fast.spatial.stiffness |
| `md.comp.icon-button.large.pressed.container.corner-size.motion.spring.damping` | md.sys.motion.spring.fast.spatial.damping |

**Icon button - Size - Xlarge** (`md.comp.icon-button.xlarge`)

| Token | Value |
| --- | --- |
| `md.comp.icon-button.xlarge.default.trailing-space` | md.sys.measurement.space600 |
| `md.comp.icon-button.xlarge.default.leading-space` | md.sys.measurement.space600 |
| `md.comp.icon-button.xlarge.container.height` | 136px |
| `md.comp.icon-button.xlarge.icon.size` | 40px |
| `md.comp.icon-button.xlarge.narrow.leading-space` | md.sys.measurement.space400 |
| `md.comp.icon-button.xlarge.narrow.trailing-space` | md.sys.measurement.space400 |
| `md.comp.icon-button.xlarge.wide.leading-space` | md.sys.measurement.space900 |
| `md.comp.icon-button.xlarge.wide.trailing-space` | md.sys.measurement.space900 |
| `md.comp.icon-button.xlarge.container.shape.round` | md.sys.shape.corner.full |
| `md.comp.icon-button.xlarge.container.shape.square` | md.sys.shape.corner.extra-large |
| `md.comp.icon-button.xlarge.outlined.outline.width` | 3px |
| `md.comp.icon-button.xlarge.pressed.container.shape` | md.sys.shape.corner.large |
| `md.comp.icon-button.xlarge.selected.container.shape.square` | md.sys.shape.corner.full |
| `md.comp.icon-button.xlarge.selected.container.shape.round` | md.sys.shape.corner.extra-large |
| `md.comp.icon-button.xlarge.pressed.container.corner-size.motion.spring.stiffness` | md.sys.motion.spring.fast.spatial.stiffness |
| `md.comp.icon-button.xlarge.pressed.container.corner-size.motion.spring.damping` | md.sys.motion.spring.fast.spatial.damping |
<!-- /m3-spec:tokens -->

### Anatomy

![Diagram indicating anatomy of filled icon button.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmacngrp0-3.png?alt=media>) — 2048×600, `just m3-spec-images components/icon-buttons` → `.m3-spec-cache/images/components/icon-buttons/specs-3.png`

1. Icon
2. Container

### Color

Color values are implemented through [design tokens](../foundations/design-tokens.md#overview). For designers, this means working with color values that correspond with tokens; in implementation, a color value will be a token that references a value.

There are four built-in color styles: filled, tonal, outlined, and standard. Default and toggle buttons use different color roles per style.

> **Note:** These color roles were chosen to create design coherence and familiarity. Other color roles can be used as long as the container and text have a 3:1 contrast ratio. For example, tertiary and on tertiary.

![Color roles of default and toggle buttons in 4 visual styles.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmacnmn5n-4.png?alt=media>) — size not given, `just m3-spec-images components/icon-buttons` → `.m3-spec-cache/images/components/icon-buttons/specs-4.png`

A: Filled, B: Tonal, C: Outlined, D: Standard

1. Default
2. Toggle, unselected
3. Toggle, selected

|   | 1. Default | 2. Toggle, unselected | 3. Toggle, selected |
| --- | --- | --- | --- |
| Filled container<br>Filled icon | Primary<br>On primary | Surface container<br>On surface variant | Primary<br>On primary |
| Tonal container<br>Tonal icon | Secondary container<br>On secondary container | Secondary container<br>On secondary container | Secondary<br>On secondary |
| Outlined container<br>Outlined icon | Outline variant (outline)<br>On surface variant | Outline variant (outline)<br>On surface variant | Inverse surface<br>Inverse on surface |
| Standard icon | On surface variant | On surface variant | Primary |

### States

[States](../foundations/interaction/states.md#overview) are visual representations used to communicate the status of a component or interactive element. State layers slightly change button color. Disabled states have different base colors. [View tokens for details](../foundations/design-tokens.md#overview)

#### Filled button states

##### Default

![5 states of filled icon button.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmacny1bg-7.png?alt=media>) — size not given, `just m3-spec-images components/icon-buttons` → `.m3-spec-cache/images/components/icon-buttons/specs-5.png`

1. Enabled
2. Disabled (10% state layer)
3. Hovered (8% state layer)
4. Focused (10% state layer)
5. Pressed (10% state layer)

##### Toggle

![5 states of filled toggle icon button.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmacnyuzs-8.png?alt=media>) — size not given, `just m3-spec-images components/icon-buttons` → `.m3-spec-cache/images/components/icon-buttons/specs-6.png`

A: Unselected. B: Selected

1. Enabled
2. Disabled (10% state layer)
3. Hovered (8% state layer)
4. Focused (10% state layer)
5. Pressed (10% state layer)

#### Tonal button states

##### Default

![5 states of tonal icon button.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmaco0ivh-9.png?alt=media>) — size not given, `just m3-spec-images components/icon-buttons` → `.m3-spec-cache/images/components/icon-buttons/specs-7.png`

1. Enabled
2. Disabled (10% state layer)
3. Hovered (8% state layer)
4. Focused (10% state layer)
5. Pressed (10% state layer)

##### Toggle

![5 states of tonal toggle icon button.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmaco1xul-10.png?alt=media>) — size not given, `just m3-spec-images components/icon-buttons` → `.m3-spec-cache/images/components/icon-buttons/specs-8.png`

A: Unselected. B: Selected

1. Enabled
2. Disabled (10% state layer)
3. Hovered (8% state layer)
4. Focused (10% state layer)
5. Pressed (10% state layer)

#### Outlined button states

##### Default

![5 states of outlined icon button.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmaco30ip-11.png?alt=media>) — size not given, `just m3-spec-images components/icon-buttons` → `.m3-spec-cache/images/components/icon-buttons/specs-9.png`

1. Enabled
2. Disabled (10% state layer)
3. Hovered (8% state layer)
4. Focused (10% state layer)
5. Pressed (10% state layer)

##### Toggle

![5 states of outlined toggle icon button.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmaco3sgl-12.png?alt=media>) — size not given, `just m3-spec-images components/icon-buttons` → `.m3-spec-cache/images/components/icon-buttons/specs-10.png`

A: Unselected. B: Selected

1. Enabled
2. Disabled (10% state layer)
3. Hovered (8% state layer)
4. Focused (10% state layer)
5. Pressed (10% state layer)

#### Standard icon button states

The standard icon button’s container is invisible at rest, but visible when the state layer is applied.

##### Default

![5 states of standard icon button.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmaco50jx-13.png?alt=media>) — size not given, `just m3-spec-images components/icon-buttons` → `.m3-spec-cache/images/components/icon-buttons/specs-11.png`

1. Enabled
2. Disabled (10% state layer)
3. Hovered (8% state layer)
4. Focused (10% state layer)
5. Pressed (10% state layer)

##### Toggle

![5 states of standard toggle icon button.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmaco5p31-14.png?alt=media>) — size not given, `just m3-spec-images components/icon-buttons` → `.m3-spec-cache/images/components/icon-buttons/specs-12.png`

A: Unselected. B: Selected

1. Enabled
2. Disabled (10% state layer)
3. Hovered (8% state layer)
4. Focused (10% state layer)
5. Pressed (10% state layer)

### Shape morph

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Pressed state

While pressed, icon buttons can morph to become more square.

Both round and square icon buttons should have the same pressed shape radius.  
The corner radius value differs for each button size. [See full icon button corner measurements](icon-buttons.md#specs)

<!-- m3-spec:cell {"share":2} -->

![Shape changes for round and square icon buttons in 3 states.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmal45bxj-15.png?alt=media>) — size not given, `just m3-spec-images components/icon-buttons` → `.m3-spec-cache/images/components/icon-buttons/specs-13.png`

A. Round, B. Square

1. Enabled
2. Hovered
3. Pressed

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### When selected

In addition to changing shape when pressed, toggle icon buttons also change the resting shape from round (unselected) to square (selected) by default.  
If the resting shape is square, the selected shape should be round.

<!-- m3-spec:cell {"share":2} -->

![Shape changes for round and square toggle icon buttons in 3 states.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmafeboyy-16.png?alt=media>) — size not given, `just m3-spec-images components/icon-buttons` → `.m3-spec-cache/images/components/icon-buttons/specs-14.png`

A. Round, B. Square

1. Enabled
2. Hovered
3. Pressed
4. Selected

<!-- /m3-spec:row -->

### Measurements

![Diagram of 5 sizes of icon buttons in 4 widths.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmacoq4wo-17.png?alt=media>) — 2048×1884, `just m3-spec-images components/icon-buttons` → `.m3-spec-cache/images/components/icon-buttons/specs-15.png`

A. Extra small B. Small C. Medium D. Large E. Extra large

1. Icon size
2. Default width size
3. Narrow width size
4. Wide width size

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Target sizes

Extra small and small icon buttons must have a target size of 48x48dp or larger to be accessible.

<!-- m3-spec:cell {"share":2} -->

![Diagram of target sizes.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmacosw5f-18.png?alt=media>) — size not given, `just m3-spec-images components/icon-buttons` → `.m3-spec-cache/images/components/icon-buttons/specs-16.png`

A. Extra small icon button size B. Small icon button size

1. Narrow width
2. Default width
3. Wide width

<!-- /m3-spec:row -->

#### Button corner radius

![Diagram of icon button corner radius.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmafelwts-19.png?alt=media>) — size not given, `just m3-spec-images components/icon-buttons` → `.m3-spec-cache/images/components/icon-buttons/specs-17.png`



|   | XS | S | M | L | XL |
| --- | --- | --- | --- | --- | --- |
| A. Round button | Full | Full | Full | Full | Full |
| B. Square button | 12dp | 12dp | 16dp | 28dp | 28dp |
| C. Pressed state | 8dp | 8dp | 12dp | 16dp | 16dp |

## Guidelines

Video: Illustrative example of icon buttons in a variety of sizes and shapes. — 2048×880, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm34mdbc5-icon-buttons-A_2.mp4?alt=media>

Icon buttons can be a wide variety of sizes, shapes, and colors. When placed in a button group, adjacent icon buttons respond to one another when pressed.

### Usage

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Use icon buttons to display common actions. There are two variants: **default** and **toggle**.

- Default icon buttons can open other elements, such as a [menu](menus.md#overview) or [search](search.md#overview).
- Toggle icon buttons can represent binary actions that can be toggled on and off, such as **favorite** or **bookmark**.

Icon buttons can be placed directly on the background or in most container components, such as [cards](cards.md#overview), [app bars](app-bars.md#overview), and [toolbars](toolbars.md#overview).

Multiple icon buttons can be placed in a standard button group to add interaction and motion between the buttons when pressed. [More about standard button groups](button-groups.md#overview)

<!-- m3-spec:cell {"share":2} -->

![Icon buttons in a toolbar.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0c0dz7i-2.png?alt=media>) — 1352×600, `just m3-spec-images components/icon-buttons` → `.m3-spec-cache/images/components/icon-buttons/guidelines-1.png`

Icon buttons can be used within other components, such as in a toolbar or card

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Color

There are four icon button color styles, in order of emphasis:

1. Filled
2. Tonal
3. Outlined
4. Standard

For the highest emphasis, use the filled style. For the lowest emphasis, use standard.

<!-- m3-spec:cell {"share":2} -->

![Diagram of default and toggle icon buttons in 4 color styles.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmal4e7zr-3.png?alt=media>) — size not given, `just m3-spec-images components/icon-buttons` → `.m3-spec-cache/images/components/icon-buttons/guidelines-2.png`

The default (left) and toggle (right) icon buttons are available in all four color styles

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Use a filled, tonal, or outlined icon button when the button needs more visual separation from the background.  
Choose the right style and emphasis for the situation.

<!-- m3-spec:cell {"share":1} -->

![‘Heart” icon on a background about a cooking show.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0c0hfou-4.png?alt=media>) — 656×600, `just m3-spec-images components/icon-buttons` → `.m3-spec-cache/images/components/icon-buttons/guidelines-3.png`

**Do**

Use icons with a background to make them easy to see on any surface

<!-- m3-spec:cell {"share":1} -->

![Text button and icon button in an app together.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0c0ir4x-5.png?alt=media>) — 656×600, `just m3-spec-images components/icon-buttons` → `.m3-spec-cache/images/components/icon-buttons/guidelines-4.png`

**Do**

When mixing button variants, use color styles to make the primary action clear

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Use the **filled** style for visual impact and key actions that require high emphasis.  
Avoid overusing the filled style on a screen. Use them sparingly.

<!-- m3-spec:cell {"share":2} -->

Video: Cards that swipe to reveal buttons with actions. — 1352×850, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm34mf3vo-icon-buttons-B_1.mp4?alt=media>

Use filled icon buttons for high emphasis actions, such as downloading or deleting

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Use the **tonal** style as a middle ground between filled and outlined icon buttons. It’s useful for secondary actions paired with a high emphasis action.  
For example, use the tonal style for actions like **Raise hand** in a video meeting. When selected, its visual emphasis is greater than the outlined menu button, but less than the filled **End call** button.

<!-- m3-spec:cell {"share":2} -->

![Icons found on the bottom of a telephone screen, including a “hang up” icon with a bright red tone.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0c0lz0p-7.png?alt=media>) — 1352×600, `just m3-spec-images components/icon-buttons` → `.m3-spec-cache/images/components/icon-buttons/guidelines-5.png`

Leverage the different color styles to establish emphasis and direct people to important actions

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Use the **outlined** style for medium-emphasis buttons. It’s useful when the button isn’t the main focus of the interaction, such as browsing through sets of cards.  
Use the **standard** style for low-emphasis buttons, or when placing buttons on a colorful surface.

<!-- m3-spec:cell {"share":2} -->

![Left and right arrow outlined icon buttons indicating that more cards are available to browse.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm5xjqza2-8.png?alt=media>) — 1352×600, `just m3-spec-images components/icon-buttons` → `.m3-spec-cache/images/components/icon-buttons/guidelines-6.png`

Outlined buttons indicate that more content is available without grabbing attention

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Size & width

Icon buttons are available in five different sizes:

- Extra small - 32dp
- Small - 40dp (default)
- Medium - 56dp
- Large - 96dp
- Extra large - 136dp

And three widths:

- Default
- Narrow
- Wide

Use size and width to provide emphasis and visual hierarchy in a page with multiple buttons. The main action should be the most visually prominent, whether through color or size, like starting and stopping a timer or playing and pausing a song.

<!-- m3-spec:cell {"share":2} -->

![Variety of buttons in a timer app.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm5xk0kj1-10.png?alt=media>) — 1352×800, `just m3-spec-images components/icon-buttons` → `.m3-spec-cache/images/components/icon-buttons/guidelines-7.png`

Use different button colors and sizes to provide visual hierarchy and emphasize primary actions

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Not all icon buttons will need to emphasize a primary and secondary action.

When buttons have a similar importance, they should be the same size.

<!-- m3-spec:cell {"share":2} -->

![Uniform button sizes in a calculator app.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmacq65s8-11.png?alt=media>) — 1352×800, `just m3-spec-images components/icon-buttons` → `.m3-spec-cache/images/components/icon-buttons/guidelines-8.png`

When everything should have the same emphasis, use icon buttons that are the same size

<!-- /m3-spec:row -->

### Anatomy

![Diagram of anatomy of outlined, standard, and filled icon buttons.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0dw9g2n-11.png?alt=media>) — 2048×800, `just m3-spec-images components/icon-buttons` → `.m3-spec-cache/images/components/icon-buttons/guidelines-9.png`

1. Icon
2. Container

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Icon

Icons visually communicate the button’s action. Their meaning should be clear and unambiguous. [Browse popular icons](https://fonts.google.com/icons)  
Default icon buttons should use filled icons.

Toggle buttons should use an outlined icon when unselected, and a filled version of the icon when selected.

<!-- m3-spec:cell {"share":2} -->

![“Heart” icon in a restaurant app.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0c0tpl2-12.png?alt=media>) — 1352×800, `just m3-spec-images components/icon-buttons` → `.m3-spec-cache/images/components/icon-buttons/guidelines-10.png`

Ensure the meaning of the icon is clear, such as a heart indicating Favorite

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

##### Icon accessibility requirements

For selected toggle buttons, if a filled version of an icon doesn’t exist, increase the icon weight to semibold. If semibold doesn’t provide enough visual change, use bold.

This is to ensure that selection is communicated through at least two properties, rather than just color. This requirement doesn't apply to default non-toggle buttons.

<!-- m3-spec:cell {"share":2} -->

![Selected, semi-bold icon in a text editing app.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmal4l31k-14.png?alt=media>) — size not given, `just m3-spec-images components/icon-buttons` → `.m3-spec-cache/images/components/icon-buttons/guidelines-11.png`

Icons without a fill should be semibolded when selected

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Container

The container provides increased contrast and hierarchy in places that need more visual separation from the background or other elements.

<!-- m3-spec:cell {"share":2} -->

![Container separating a video call preview with actions you can take.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0c0wdzg-13.png?alt=media>) — 1352×600, `just m3-spec-images components/icon-buttons` → `.m3-spec-cache/images/components/icon-buttons/guidelines-12.png`

The container provides visual separation from the background image

<!-- /m3-spec:row -->

### Placement

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Icon buttons are commonly used in other components, such as [app bars](app-bars.md#overview) and [cards](cards.md#overview).

These buttons should be used for common, easily understandable actions.

Only use a few icon buttons at once.

<!-- m3-spec:cell {"share":2} -->

![App bar with icon buttons.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0c0xugp-14.png?alt=media>) — 1352×800, `just m3-spec-images components/icon-buttons` → `.m3-spec-cache/images/components/icon-buttons/guidelines-13.png`

App bars often contain icon buttons

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

In dense layouts, group popular actions by placing many icon buttons next to each other in components like a [toolbar](toolbars.md#overview) or [button group](button-groups.md#overview).

These components draw attention or add interaction between buttons.

<!-- m3-spec:cell {"share":2} -->

![Toolbar with icon buttons and FAB.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0c0z5xa-15.png?alt=media>) — 1352×800, `just m3-spec-images components/icon-buttons` → `.m3-spec-cache/images/components/icon-buttons/guidelines-14.png`

A toolbar is a collection of icon buttons and other components

<!-- /m3-spec:row -->

### Behavior

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Hover

On hover, the icon button displays a tooltip describing its action, rather than the name of the icon itself.

<!-- m3-spec:cell {"share":2} -->

Video: The text Add to favorites appears as a tooltip when the curser is placed on a heart shaped icon. — size not given, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm8q92iv1-Gm3_Expressive_Icon_buttons_guidelines_18_IA_v02.mp4?alt=media>

The tooltip label text should be clear and concise

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Selection

Toggle icon buttons allow a single choice to be selected or deselected, such as adding or removing something from favorites.  
When placed in a [button group](button-groups.md#overview), icon buttons change shape to help the selected button stand out.  
[More on button groups](button-groups.md#overview)

<!-- m3-spec:cell {"share":1} -->

Video: A star-shaped toggle icon button to add or remove a song from favorites. — 656×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm34mfwtu-icon-buttons-D-2.mp4?alt=media>

**Do**

Use toggle icon buttons when the icon can be selected

<!-- m3-spec:cell {"share":1} -->

Video: A toggle icon button to open an overflow menu. — 656×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm34mg1cq-icon-buttons-E-2.mp4?alt=media>

**Don't**

Don’t use toggle icon buttons for actions that don’t have a selected state, such as an icon button for an overflow menu

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The icon should become filled to represent selection.

If a filled version of the icon doesn't exist, use semibold weight instead.

<!-- m3-spec:cell {"share":2} -->

Video: An outlined-style bookmark icon in an unselected state changing to a filled-style selected state. — 1352×800, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0dz2qbs-icon-button-F.mp4?alt=media>

When making a selection, such as bookmarking or saving a video, the icon transitions from outlined (unselected) to filled (selected)

<!-- /m3-spec:row -->

## Accessibility

### Use cases

People should be able to do the following using assistive technology:

- Understand meaning of the icon
- Navigate to and activate an icon button
- When applicable, a tooltip should be available to help describe the icon button's purpose

### Interaction & style

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Ensure the icon has contrast of at least 3:1 with the surface or background.

<!-- m3-spec:cell {"share":1} -->

![Icon button with correct contrast ratio.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmal4w7e9-1_Do.png?alt=media>) — size not given, `just m3-spec-images components/icon-buttons` → `.m3-spec-cache/images/components/icon-buttons/accessibility-1.png`

**Do**

Icon buttons should have a 3:1 contrast ratio with the surface or background

<!-- m3-spec:cell {"share":1} -->

![Icon button with insufficient contrast ratio.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmal4w3mg-2_Don't.png?alt=media>) — size not given, `just m3-spec-images components/icon-buttons` → `.m3-spec-cache/images/components/icon-buttons/accessibility-2.png`

**Don't**

Avoid using colors with contrast below 3:1

<!-- /m3-spec:row -->

### Keyboard navigation

| **Keys** | **Actions** |
| --- | --- |
| Tab | Focus lands on (non-disabled) icon button |
| Space or Enter | Activates the (non-disabled) icon button |

### Labeling elements

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The accessibility label for icon buttons describes the action the button is executing, such as **Add to favorites**, **Bookmark**, or **Send message**.

<!-- m3-spec:cell {"share":2} -->

![Icon button label and role.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmal4xuoj-3.png?alt=media>) — size not given, `just m3-spec-images components/icon-buttons` → `.m3-spec-cache/images/components/icon-buttons/accessibility-3.png`

The icon button label describes the action, such as Add to favorites for the heart icon

<!-- /m3-spec:row -->

### Layout & density

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Groups of similar components can be nested together inside a component, or they can stand alone.  
The target size of each icon button should be at least 48dp, even when nested.

<!-- m3-spec:cell {"share":2} -->

![Icon buttons with 48dp target sizes.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0c1h7ba-4.png?alt=media>) — 1352×600, `just m3-spec-images components/icon-buttons` → `.m3-spec-cache/images/components/icon-buttons/accessibility-4.png`

Icon buttons can be used within other components, such as an app bar

<!-- /m3-spec:row -->

#### Avoid applying density by default

Don't apply density to icon buttons by default. This lowers their targets below the required 48x48 CSS pixels minimum size.

Provide density options that allow people to choose a higher density, such as selecting a denser layout or changing the theme. Controls for adjusting density must maintain a target size of at least 48x48 CSS pixels.

### Hover

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

On web, icon buttons should display a tooltip with an accessibility label.

<!-- m3-spec:cell {"share":2} -->

![“Heart” icon with "Add to favorites" tooltip on hover.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0c1j2b9-5.png?alt=media>) — 1352×600, `just m3-spec-images components/icon-buttons` → `.m3-spec-cache/images/components/icon-buttons/accessibility-5.png`

The tooltip label text should be clear and concise

<!-- /m3-spec:row -->
