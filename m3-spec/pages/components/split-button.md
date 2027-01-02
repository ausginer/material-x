# Split buttons

This is a copy. The official page wins wherever this copy differs. Official pages:

- Overview: <https://m3.material.io/components/split-button/overview>
- Specs: <https://m3.material.io/components/split-button/specs>
- Guidelines: <https://m3.material.io/components/split-button/guidelines>
- Accessibility: <https://m3.material.io/components/split-button/accessibility>

Material Design 3 content by Google LLC, from the official pages above, under CC BY 4.0 (<https://creativecommons.org/licenses/by/4.0/>). Modified: converted to Markdown, without the site's chrome, images and baseline content, and with token values from tproc's store at its release ⟨2026-12-17_12-20-16⟩. This project isn't affiliated with, sponsored by or endorsed by Google. Page release 2026-12-17_12-20-16, pulled on 2026-12-30.

Left out of this copy:

- the M3 column of a variant table, Specs tab, an M3 and an M3 Expressive column — <https://m3.material.io/components/split-button/specs#d654f1f6-a4fa-48af-9245-26c1ac73ad23>
- the M3 column of a variant table, Specs tab, an M3 and an M3 Expressive column — <https://m3.material.io/components/split-button/specs#ee7f316f-8a3f-43c7-a05c-dcf9ec9b9978>

## Overview

- Use to show an action with a menu of related actions
- Same size range as buttons and icon buttons: XS, S, M, L, XL

Video: An extra large split button. It has a label and icon on one part of the button, and a menu icon on the other part. — 1352×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm4ilqvqh-Split-Button-B.mp4?alt=media>

Split buttons are made of a common button and a menu icon button

### Availability & resources

The status of this component on each platform is on the official page: <https://m3.material.io/components/split-button/overview>.

### M3 Expressive update

**May 2025**

The split button has a separate menu button that spins and changes shape when activated. It can be used alongside other buttons of the same size. [More on M3 Expressive](https://m3.material.io/blog/building-with-m3-expressive)

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

New component added to catalog.  
Sizes:

- Extra small
- Small
- Medium
- Large
- Extra large

Color styles:

- Elevated
- Filled
- Tonal
- Outlined

<!-- m3-spec:cell {"share":2} -->

![5 sizes of split buttons.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0dmjd8r-2.png?alt=media>) — 1352×600, `just m3-spec-images components/split-button` → `.m3-spec-cache/images/components/split-button/overview-1.png`

Split buttons have the same five recommended sizes as label and icon buttons

<!-- /m3-spec:row -->

## Specs

### Variants

![1 type of split button.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fma3o4mdr-1-3P.png?alt=media>) — 2048×600, `just m3-spec-images components/split-button` → `.m3-spec-cache/images/components/split-button/specs-1.png`



| Variant | M3 Expressive |
| --- | --- |
| Split button | Available |

### Configurations

![4 colors and 5 sizes of split buttons.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fma3o55u8-2-3P.png?alt=media>) — 2048×1200, `just m3-spec-images components/split-button` → `.m3-spec-cache/images/components/split-button/specs-2.png`

1. Color configurations: Elevated, filled, tonal, outlined
2. Size configurations: XS, S, M, L, XL

| Category | Configuration | M3 Expressive |
| --- | --- | --- |
| Size | XS, S, M, L, XL | Available |
| Color | Elevated, filled, tonal, outlined | Available |

### Tokens & specs

Use the table's menu to select a token set. Split button token sets are organized by size. [Learn about design tokens](../foundations/design-tokens.md#overview)

<!-- m3-spec:tokens {"type":"TOKEN_TABLE","componentId":"624e8f2da4007fc8","sets":["Split button - Size - Xsmall","Split button - Size - Small","Split button - Size - Medium","Split button - Size - Large","Split button - Size - Xlarge"]} -->
Token values from tproc's store at release 2026-12-17_12-20-16, in the rendered context.

**Split button - Size - Xsmall** (`md.comp.split-button.xsmall`)

| Token | Value |
| --- | --- |
| `md.comp.split-button.xsmall.trailing-button.inner-corner.selected.corner-size` | 50% |
| `md.comp.split-button.xsmall.inner-corner.pressed.corner-size` | md.sys.shape.corner-value.small |
| `md.comp.split-button.xsmall.inner-corner.hovered.corner-size` | md.sys.shape.corner-value.small |
| `md.comp.split-button.xsmall.outer-corner.corner-size` | 50% |
| `md.comp.split-button.xsmall.inner-corner.corner-size` | md.sys.shape.corner-value.extra-small |
| `md.comp.split-button.xsmall.leading-button.leading-space` | md.sys.measurement.space150 |
| `md.comp.split-button.xsmall.leading-button.trailing-space` | md.sys.measurement.space125 |
| `md.comp.split-button.xsmall.trailing-button.icon.size` | 22px |
| `md.comp.split-button.xsmall.trailing-button.trailing-space` | 13px |
| `md.comp.split-button.xsmall.trailing-button.leading-space` | 13px |
| `md.comp.split-button.xsmall.container.height` | 32px |
| `md.comp.split-button.xsmall.between-space` | md.sys.measurement.space25 |
| `md.comp.split-button.xsmall.container.shape` | md.sys.shape.corner.full |

**Split button - Size - Small** (`md.comp.split-button.small`)

| Token | Value |
| --- | --- |
| `md.comp.split-button.small.trailing-button.inner-corner.selected.corner-size` | 50% |
| `md.comp.split-button.small.inner-corner.pressed.corner-size` | md.sys.shape.corner-value.medium |
| `md.comp.split-button.small.inner-corner.hovered.corner-size` | md.sys.shape.corner-value.medium |
| `md.comp.split-button.small.inner-corner.corner-size` | md.sys.shape.corner-value.extra-small |
| `md.comp.split-button.small.container.height` | 40px |
| `md.comp.split-button.small.between-space` | md.sys.measurement.space25 |
| `md.comp.split-button.small.container.shape` | md.sys.shape.corner.full |
| `md.comp.split-button.small.leading-button.leading-space` | md.sys.measurement.space200 |
| `md.comp.split-button.small.leading-button.trailing-space` | md.sys.measurement.space150 |
| `md.comp.split-button.small.trailing-button.icon.size` | 22px |
| `md.comp.split-button.small.trailing-button.leading-space` | 13px |
| `md.comp.split-button.small.trailing-button.trailing-space` | 13px |

**Split button - Size - Medium** (`md.comp.split-button.medium`)

| Token | Value |
| --- | --- |
| `md.comp.split-button.medium.trailing-button.inner-corner.selected.corner-size` | 50% |
| `md.comp.split-button.medium.inner-corner.pressed.corner-size` | md.sys.shape.corner-value.medium |
| `md.comp.split-button.medium.inner-corner.hovered.corner-size` | md.sys.shape.corner-value.medium |
| `md.comp.split-button.medium.inner-corner.corner-size` | md.sys.shape.corner-value.extra-small |
| `md.comp.split-button.medium.container.height` | 56px |
| `md.comp.split-button.medium.between-space` | md.sys.measurement.space25 |
| `md.comp.split-button.medium.container.shape` | md.sys.shape.corner.full |
| `md.comp.split-button.medium.leading-button.leading-space` | md.sys.measurement.space300 |
| `md.comp.split-button.medium.leading-button.trailing-space` | md.sys.measurement.space300 |
| `md.comp.split-button.medium.trailing-button.icon.size` | 26px |
| `md.comp.split-button.medium.trailing-button.leading-space` | 15px |
| `md.comp.split-button.medium.trailing-button.trailing-space` | 15px |

**Split button - Size - Large** (`md.comp.split-button.large`)

| Token | Value |
| --- | --- |
| `md.comp.split-button.large.trailing-button.inner-corner.selected.corner-size` | 50% |
| `md.comp.split-button.large.inner-corner.pressed.corner-size` | md.sys.shape.corner-value.large-increased |
| `md.comp.split-button.large.inner-corner.hovered.corner-size` | md.sys.shape.corner-value.large-increased |
| `md.comp.split-button.large.inner-corner.corner-size` | md.sys.shape.corner-value.small |
| `md.comp.split-button.large.container.shape` | md.sys.shape.corner.full |
| `md.comp.split-button.large.between-space` | md.sys.measurement.space25 |
| `md.comp.split-button.large.container.height` | 96px |
| `md.comp.split-button.large.leading-button.leading-space` | md.sys.measurement.space600 |
| `md.comp.split-button.large.leading-button.trailing-space` | md.sys.measurement.space600 |
| `md.comp.split-button.large.trailing-button.icon.size` | 38px |
| `md.comp.split-button.large.trailing-button.leading-space` | 29px |
| `md.comp.split-button.large.trailing-button.trailing-space` | 29px |

**Split button - Size - Xlarge** (`md.comp.split-button.xlarge`)

| Token | Value |
| --- | --- |
| `md.comp.split-button.xlarge.inner-corner.corner-size` | md.sys.shape.corner-value.medium |
| `md.comp.split-button.xlarge.inner-corner.hovered.corner-size` | md.sys.shape.corner-value.large-increased |
| `md.comp.split-button.xlarge.trailing-button.inner-corner.selected.corner-size` | 50% |
| `md.comp.split-button.xlarge.inner-corner.pressed.corner-size` | md.sys.shape.corner-value.large-increased |
| `md.comp.split-button.xlarge.container.height` | 136px |
| `md.comp.split-button.xlarge.between-space` | md.sys.measurement.space25 |
| `md.comp.split-button.xlarge.container.shape` | md.sys.shape.corner.full |
| `md.comp.split-button.xlarge.leading-button.leading-space` | md.sys.measurement.space800 |
| `md.comp.split-button.xlarge.leading-button.trailing-space` | md.sys.measurement.space800 |
| `md.comp.split-button.xlarge.trailing-button.icon.size` | 50px |
| `md.comp.split-button.xlarge.trailing-button.leading-space` | 43px |
| `md.comp.split-button.xlarge.trailing-button.trailing-space` | 43px |
<!-- /m3-spec:tokens -->

### Anatomy

![4 elements of a split button.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fma3o642r-3-3P.png?alt=media>) — 2048×600, `just m3-spec-images components/split-button` → `.m3-spec-cache/images/components/split-button/specs-3.png`

1. Leading button
2. Icon
3. Label text
4. Trailing button

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The leading button in split buttons can have an icon, label text, or both. The trailing button should always have a menu icon.

<!-- m3-spec:cell {"share":2} -->

![3 customizations of the leading button in the split button.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fma3o6fum-4-3P.png?alt=media>) — 1352×600, `just m3-spec-images components/split-button` → `.m3-spec-cache/images/components/split-button/specs-4.png`

1. Label + icon
2. Label
3. Icon

<!-- /m3-spec:row -->

### Color

Color values are implemented through [design tokens](../foundations/design-tokens.md#overview). For designers, this means working with color values that correspond with tokens; in implementation, a color value will be a token that references a value.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Split buttons use the same color schemes as standard [buttons](buttons.md#overview). However, unlike toggle buttons, the split button color doesn’t change when selected—only a state layer is applied.

Split buttons use the same colors and state layers as buttons, shown in the following token module. [Go to buttons](buttons.md#overview) for more details.

<!-- m3-spec:cell {"share":2} -->

![4 color roles of the split button when unselected and selected in light and dark theme.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fma3oa90h-5-3P.png?alt=media>) — 1352×2164, `just m3-spec-images components/split-button` → `.m3-spec-cache/images/components/split-button/specs-5.png`

A: Unselected, B: Selected trailing icon

1. Elevated
2. Filled
3. Tonal
4. Outlined

<!-- /m3-spec:row -->

<!-- m3-spec:tokens {"type":"TOKEN_TABLE","componentId":"624e8f2da4007fc8","sets":["Button - Color - Elevated","Button - Color - Filled","Button - Color - Tonal","Button - Color - Outlined"]} -->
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
<!-- /m3-spec:tokens -->

### States

[States](../foundations/interaction/states.md#overview) are visual representations used to communicate the status of a component or an interactive element.

Split button states use the same colors and state layers as [buttons](buttons.md#specs) and [icon buttons](icon-buttons.md#specs). Go to those specs for details.

#### Leading button shape

The inner corners change shape for hovered, focused, and pressed states.

![5 states of the leading button in the split button.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fma3oaphp-6-3P.png?alt=media>) — 2048×600, `just m3-spec-images components/split-button` → `.m3-spec-cache/images/components/split-button/specs-6.png`

1. Enabled
2. Disabled
3. Hovered
4. Focused
5. Pressed, pressed with focus

#### Trailing button shape

The inner corners change shape for hovered, focused, and pressed states, and the icon becomes centered when selected.

![6 states of the trailing menu button in the split button.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fma3ob3p2-7-3P.png?alt=media>) — 2048×600, `just m3-spec-images components/split-button` → `.m3-spec-cache/images/components/split-button/specs-7.png`

1. Enabled
2. Disabled
3. Hovered
4. Focused
5. Pressed, pressed with focus
6. Selected, selected with focus

### Measurements

Text and icons are optically centered when the buttons are asymmetrical. They’re centered normally when symmetrical.

![Padding and size measurements of the split button.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fma5hz28q-8-3P.png?alt=media>) — 2048×2000, `just m3-spec-images components/split-button` → `.m3-spec-cache/images/components/split-button/specs-8.png`

Menu icon offset when unselected:

1. XS: -1dp from center
2. S: -1dp from center
3. M: -2dp from center
4. L: -3dp from center
5. XL: -6dp from center

The inner corner radius changes depending on button sizing. The space should always be 2dp.

![Inner padding and inner corner measurements of the split button.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fma3ocky0-9-3P.png?alt=media>) — 2048×660, `just m3-spec-images components/split-button` → `.m3-spec-cache/images/components/split-button/specs-9.png`

1. Extra small 4dp
2. Small 4dp
3. Medium 4dp
4. Large 8dp
5. Extra large 12dp

## Guidelines

![Split buttons of many colors and sizes scattered.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm36akp9w-1.png?alt=media>) — 2048×600, `just m3-spec-images components/split-button` → `.m3-spec-cache/images/components/split-button/guidelines-1.png`

Split buttons come in many sizes and colors

### Usage

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Split buttons are used to add a [menu](menus.md#overview) of actions alongside a main action. This reduces visual complexity by hiding extra options. Split buttons work well alone or alongside [common buttons](buttons.md#overview) and [icon buttons](icon-buttons.md#overview).

<!-- m3-spec:cell {"share":2} -->

![A split button applied a filter of “Canada” to a list of activities. Three narrow buttons are next to it to share, favorite, and bookmark.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmaei547w-2-alt.png?alt=media>) — size not given, `just m3-spec-images components/split-button` → `.m3-spec-cache/images/components/split-button/guidelines-2.png`

Split buttons on their own can grab attention

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Split buttons have five recommended sizes. These sizes match the sizes offered on buttons and icon buttons:

- Extra small
- Small (default)
- Medium
- Large
- Extra large

Scale up the split button in large breakpoints, or to create more emphasis in smaller windows.

<!-- m3-spec:cell {"share":2} -->

![A large split button in a compact window draws attention to buying an enamel mug in an online store.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0dosrjf-3.png?alt=media>) — 1352×600, `just m3-spec-images components/split-button` → `.m3-spec-cache/images/components/split-button/guidelines-3.png`

Using large split buttons on small screens can add extra emphasis for hero moments

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Split buttons can be used alongside other buttons and button groups.

<!-- m3-spec:cell {"share":2} -->

![A vibrant split button for starting a car drive is next to 2 muted icon buttons for bookmarking and sharing the trip.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmaehs3k3-4_ALT.png?alt=media>) — size not given, `just m3-spec-images components/split-button` → `.m3-spec-cache/images/components/split-button/guidelines-4.png`

Split buttons work harmoniously with regular buttons

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Split buttons can be of different sizes from other buttons on the page, especially since they take up more space.

<!-- m3-spec:cell {"share":2} -->

![A media player has a split button for changing the speed quickly, or opening a menu of options.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmaehumyk-5-alt.png?alt=media>) — size not given, `just m3-spec-images components/split-button` → `.m3-spec-cache/images/components/split-button/guidelines-5.png`

The most prominent controls can be larger while secondary controls in a split button can be smaller

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The split button typically opens a [menu](menus.md#overview), but can be customized to open other components like [cards](cards.md#overview).

<!-- m3-spec:cell {"share":1} -->

![A split button opens a menu with a vibrant color scheme.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm4il1tni-6-alt.png?alt=media>) — 656×600, `just m3-spec-images components/split-button` → `.m3-spec-cache/images/components/split-button/guidelines-6.png`

**Do**

Open a menu from a split button

<!-- m3-spec:cell {"share":1} -->

![A split button opens a menu with an irregular shape highlighting the selected item.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm4il1xwy-7-alt.png?alt=media>) — 656×600, `just m3-spec-images components/split-button` → `.m3-spec-cache/images/components/split-button/guidelines-7.png`

**Don't**

Avoid modifying the menu in unusual ways

<!-- /m3-spec:row -->

### Anatomy

![4 elements of a split button.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0dp22eb-8.png?alt=media>) — 2048×600, `just m3-spec-images components/split-button` → `.m3-spec-cache/images/components/split-button/guidelines-8.png`

1. Leading button
2. Icon
3. Label text
4. Trailing button

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The leading button should be brief, just one or two words, with an icon that best matches the action.  
The trailing button should always have the expand and collapse icon since it rotates when selected. Avoid modifying the icon.

<!-- m3-spec:cell {"share":2} -->

![A split button for starting driving directions has a label “32 minutes away” and a refresh icon instead of a menu icon.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0dxuxjz-9.png?alt=media>) — 1352×600, `just m3-spec-images components/split-button` → `.m3-spec-cache/images/components/split-button/guidelines-9.png`

**Don't**

Avoid using very long labels or changing the trailing icon

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

In right-to-left languages, the component layout is mirrored.

<!-- m3-spec:cell {"share":2} -->

![The split button elements are reversed in a right-to-left language.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmtsg1tzf-10.png?alt=media>) — 1352×600, `just m3-spec-images components/split-button` → `.m3-spec-cache/images/components/split-button/guidelines-10.png`

Split buttons mirror the order of elements in right-to-left languages

<!-- /m3-spec:row -->

### Behavior

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The split button uses the standard motion scheme (not the expressive motion scheme) when rotating the menu button.

The menu button rotates inwards 180° when opened and closed.

<!-- m3-spec:cell {"share":2} -->

Video: The trailing menu button spins 180° to point up, and applies a 10% state layer when selected. — 1352×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm4ilqjvz-Split-Button-B.mp4?alt=media>

Selecting the menu button rotates the icon inwards and applies shape morph

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Menu placement

When using the split button with a [menu](menus.md#overview), align the menu with the trailing button when possible.

<!-- m3-spec:cell {"share":2} -->

![A split button with an open menu. The leading edge of the menu is aligned to the leading edge of the menu button.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm4il8isz-12.png?alt=media>) — 1352×600, `just m3-spec-images components/split-button` → `.m3-spec-cache/images/components/split-button/guidelines-11.png`

Align the menu with the trailing button

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

If there’s not enough room, align the menu to one of the sides of the button.

<!-- m3-spec:cell {"share":2} -->

![A split button with an open menu. The trailing edge of the menu is aligned to the trailing edge of the menu button.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm4ilatqh-13.png?alt=media>) — 1352×600, `just m3-spec-images components/split-button` → `.m3-spec-cache/images/components/split-button/guidelines-12.png`

If not possible, align the menu to the side of the leading or trailing button

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Depending on breakpoint, scroll position, and other factors, the menu may need to appear elsewhere around the button. Always try to align it with one of the edges of the button.

The menu should be 4dp from the split button.

<!-- m3-spec:cell {"share":2} -->

![6 other ways the menu can align to the split button.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm4iz4b9v-14.png?alt=media>) — 2704×2108, `just m3-spec-images components/split-button` → `.m3-spec-cache/images/components/split-button/guidelines-13.png`

1. Top aligned to trailing button
2. Bottom aligned to trailing button
3. Top right-aligned
4. Top left-aligned
5. Bottom right-aligned
6. Bottom left-aligned

<!-- /m3-spec:row -->

## Accessibility

### Use cases

People should be able to do the following using assistive technology:

- Navigate to each button and interact with them
- Navigate to any element opened by the trailing button
- Understand the current selection state of the button

### Interaction & style

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Each button in the split button needs a minimum target area of 48x48dp. Extra small and small split buttons are shorter than 48dp, so the target areas around them need to be at least 48dp tall.

<!-- m3-spec:cell {"share":2} -->

![Diagram showing extra small and small split buttons with visible 48x48dp target areas.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0dpv69h-1.png?alt=media>) — 1352×600, `just m3-spec-images components/split-button` → `.m3-spec-cache/images/components/split-button/accessibility-1.png`

Target areas should be at least 48x48dp

1. Extra small
2. Small

<!-- /m3-spec:row -->

### Initial focus

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Focus should land on the leading button then move to the trailing button. This can depend on the operating system’s settings.

<!-- m3-spec:cell {"share":2} -->

![Focus on the leading button and trailing button for both LTR and RTL languages.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmtsg0v46-02.png?alt=media>) — 1352×800, `just m3-spec-images components/split-button` → `.m3-spec-cache/images/components/split-button/accessibility-2.png`

1. Left to right
2. Right to left

<!-- /m3-spec:row -->

### Keyboard navigation

| Keys | Actions |
| --- | --- |
| Tab | Navigate between buttons |
| Space or enter | Activate focused button |

### Labeling elements

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The accessibility label for the leading button is the same as buttons.

<!-- m3-spec:cell {"share":2} -->

![“Watch later” is both the button label text and the accessibility label.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0dq2sfs-3.png?alt=media>) — 1352×600, `just m3-spec-images components/split-button` → `.m3-spec-cache/images/components/split-button/accessibility-3.png`

Leading buttons should have the same labels as common buttons

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The trailing icon button should have an extra state or similar label indicating that the menu is expanded or collapsed.  
Label the button to clearly indicate that there are more options. The label of the secondary button should indicate that it provides additional choices related to the action of the main button. For instance, if the main button says "Watch later," the secondary button should be something like "More watch options."  
Label the opened menu according to the [menu accessibility guidance](menus.md#accessibility).

<!-- m3-spec:cell {"share":2} -->

![Collapsed state indicated for the trailing button.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0dq40tg-4.png?alt=media>) — 1352×600, `just m3-spec-images components/split-button` → `.m3-spec-cache/images/components/split-button/accessibility-4.png`

Trailing buttons should communicate the state of the menu and that more options are available

<!-- /m3-spec:row -->
