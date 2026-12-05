# Chips

This is a copy. The official page wins wherever this copy differs. Official pages:

- Overview: <https://m3.material.io/components/chips/overview>
- Specs: <https://m3.material.io/components/chips/specs>
- Guidelines: <https://m3.material.io/components/chips/guidelines>
- Accessibility: <https://m3.material.io/components/chips/accessibility>

Material Design 3 content by Google LLC, from the official pages above, under CC BY 4.0 (<https://creativecommons.org/licenses/by/4.0/>). Modified: converted to Markdown, without the site's chrome, images and baseline content, and with token values from tproc's store at its release ⟨2026-12-01_23-50-07⟩. This project isn't affiliated with, sponsored by or endorsed by Google. Page release 2026-11-19_06-20-01, pulled on 2026-12-02.

## Overview

- Use chips to show options for a specific context
- Four variants: assist, filter, input, and suggestion
- Chip [elevation](../styles/elevation.md#overview) defaults to 0 but can be elevated if they need more visual separation

![4 chip variants.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flzthj7vk-1.png?alt=media>) — 2048×600, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/overview-1.png`

1. Assist chip
2. Filter chip
3. Input chip
4. Suggestion chip

### Availability & resources

The status of this component on each platform is on the official page: <https://m3.material.io/components/chips/overview>.

### Updates

**Aug 2024**

Updated stroke color from **outline** to **outline variant**.

![A chip with a clear outline is now a chip with a subtle outline.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm8sdpshu-02.png?alt=media>) — size not given, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/overview-2.png`

The stroke color was softened to improve visual hierarchy between chips and buttons

### Differences from M2

- Color: New color mappings and compatibility with [dynamic color](../styles/color/dynamic.md#choosing-a-source)
- Shape: Rounded rectangle
- Variants: Action chips have been separated into assist chips and suggestion chips. Choice chips are now a subset of filter chips

![M2 chip variants.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm8se5ler-05.png?alt=media>) — size not given, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/overview-3.png`

M2: Variants of chips are input, choice, filter, and action chips

![M3 chip variants.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm8se6c0w-06.png?alt=media>) — size not given, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/overview-4.png`

M3: Variants of chips updated to assist, filter, input, and suggestion chips

## Specs

### Tokens & specs

Select a component variant below to see its elements, attributes, tokens, and values.

<!-- m3-spec:tokens {"type":"TOKEN_TABLE","componentId":"484a63be03b01a17","sets":["Chip - Assist","Chip - Filter","Chip - Input","Chip - Suggestion"]} -->
Token values from tproc's store at release 2026-12-01_23-50-07, in the rendered context.

**Chip - Assist** (`md.comp.assist-chip`)

| Token | Value |
| --- | --- |
| `md.comp.assist-chip.elevated.pressed.container.elevation` | md.sys.elevation.level1 |
| `md.comp.assist-chip.elevated.focus.container.elevation` | md.sys.elevation.level1 |
| `md.comp.assist-chip.flat.focus.outline.color` | md.sys.color.on-surface |
| `md.comp.assist-chip.elevated.hover.container.elevation` | md.sys.elevation.level2 |
| `md.comp.assist-chip.elevated.disabled.container.opacity` | 0.12 |
| `md.comp.assist-chip.elevated.disabled.container.color` | md.sys.color.on-surface |
| `md.comp.assist-chip.flat.disabled.outline.opacity` | 0.12 |
| `md.comp.assist-chip.flat.disabled.outline.color` | md.sys.color.on-surface |
| `md.comp.assist-chip.elevated.disabled.container.elevation` | md.sys.elevation.level0 |
| `md.comp.assist-chip.elevated.container.shadow-color` | md.sys.color.shadow |
| `md.comp.assist-chip.elevated.container.color` | md.sys.color.surface-container-low |
| `md.comp.assist-chip.elevated.container.elevation` | md.sys.elevation.level1 |
| `md.comp.assist-chip.flat.outline.width` | 1px |
| `md.comp.assist-chip.flat.container.elevation` | md.sys.elevation.level0 |
| `md.comp.assist-chip.flat.outline.color` | md.sys.color.outline-variant |
| `md.comp.assist-chip.focus.indicator.outline.offset` | md.sys.state.focus-indicator.outer-offset |
| `md.comp.assist-chip.focus.indicator.thickness` | md.sys.state.focus-indicator.thickness |
| `md.comp.assist-chip.focus.indicator.color` | md.sys.color.secondary |
| `md.comp.assist-chip.with-icon.dragged.icon.color` | md.sys.color.primary |
| `md.comp.assist-chip.dragged.label-text.color` | md.sys.color.on-surface |
| `md.comp.assist-chip.dragged.state-layer.opacity` | md.sys.state.dragged.state-layer-opacity |
| `md.comp.assist-chip.dragged.state-layer.color` | md.sys.color.on-surface |
| `md.comp.assist-chip.dragged.container.elevation` | md.sys.elevation.level4 |
| `md.comp.assist-chip.with-icon.pressed.icon.color` | md.sys.color.primary |
| `md.comp.assist-chip.pressed.label-text.color` | md.sys.color.on-surface |
| `md.comp.assist-chip.pressed.state-layer.opacity` | md.sys.state.pressed.state-layer-opacity |
| `md.comp.assist-chip.pressed.state-layer.color` | md.sys.color.on-surface |
| `md.comp.assist-chip.with-icon.focus.icon.color` | md.sys.color.primary |
| `md.comp.assist-chip.focus.label-text.color` | md.sys.color.on-surface |
| `md.comp.assist-chip.focus.state-layer.opacity` | md.sys.state.focus.state-layer-opacity |
| `md.comp.assist-chip.focus.state-layer.color` | md.sys.color.on-surface |
| `md.comp.assist-chip.with-icon.hover.icon.color` | md.sys.color.primary |
| `md.comp.assist-chip.hover.label-text.color` | md.sys.color.on-surface |
| `md.comp.assist-chip.hover.state-layer.opacity` | md.sys.state.hover.state-layer-opacity |
| `md.comp.assist-chip.hover.state-layer.color` | md.sys.color.on-surface |
| `md.comp.assist-chip.with-icon.disabled.icon.opacity` | 0.38 |
| `md.comp.assist-chip.with-icon.disabled.icon.color` | md.sys.color.on-surface |
| `md.comp.assist-chip.disabled.label-text.opacity` | 0.38 |
| `md.comp.assist-chip.disabled.label-text.color` | md.sys.color.on-surface |
| `md.comp.assist-chip.with-icon.icon.color` | md.sys.color.primary |
| `md.comp.assist-chip.with-icon.icon.size` | 18px |
| `md.comp.assist-chip.label-text.color` | md.sys.color.on-surface |
| `md.comp.assist-chip.label-text.type` | font-name: md.comp.assist-chip.label-text.font; font-weight: md.comp.assist-chip.label-text.weight; font-size: md.comp.assist-chip.label-text.size; font-tracking: md.comp.assist-chip.label-text.tracking; line-height: md.comp.assist-chip.label-text.line-height |
| `md.comp.assist-chip.label-text.font` | md.sys.typescale.label-large.font |
| `md.comp.assist-chip.label-text.weight` | md.sys.typescale.label-large.weight |
| `md.comp.assist-chip.label-text.size` | md.sys.typescale.label-large.size |
| `md.comp.assist-chip.label-text.line-height` | md.sys.typescale.label-large.line-height |
| `md.comp.assist-chip.label-text.tracking` | md.sys.typescale.label-large.tracking |
| `md.comp.assist-chip.container.height` | 32px |
| `md.comp.assist-chip.container.shape` | md.sys.shape.corner.small |

Left out of this table, deprecated: `md.comp.assist-chip.container.surface-tint-layer.color`.

**Chip - Filter** (`md.comp.filter-chip`)

| Token | Value |
| --- | --- |
| `md.comp.filter-chip.elevated.hover.container.elevation` | md.sys.elevation.level2 |
| `md.comp.filter-chip.elevated.focus.container.elevation` | md.sys.elevation.level1 |
| `md.comp.filter-chip.with-trailing-icon.disabled.trailing-icon.opacity` | 0.38 |
| `md.comp.filter-chip.with-leading-icon.disabled.leading-icon.opacity` | 0.38 |
| `md.comp.filter-chip.elevated.disabled.container.opacity` | 0.12 |
| `md.comp.filter-chip.elevated.disabled.container.color` | md.sys.color.on-surface |
| `md.comp.filter-chip.elevated.disabled.container.elevation` | md.sys.elevation.level0 |
| `md.comp.filter-chip.with-trailing-icon.selected.trailing-icon.color` | md.sys.color.on-secondary-container |
| `md.comp.filter-chip.with-trailing-icon.unselected.trailing-icon.color` | md.sys.color.on-surface-variant |
| `md.comp.filter-chip.with-leading-icon.unselected.leading-icon.color` | md.sys.color.primary |
| `md.comp.filter-chip.with-leading-icon.selected.leading-icon.color` | md.sys.color.on-secondary-container |
| `md.comp.filter-chip.elevated.selected.container.color` | md.sys.color.secondary-container |
| `md.comp.filter-chip.elevated.unselected.container.color` | md.sys.color.surface-container-low |
| `md.comp.filter-chip.elevated.container.elevation` | md.sys.elevation.level1 |
| `md.comp.filter-chip.elevated.container.shadow-color` | md.sys.color.shadow |
| `md.comp.filter-chip.with-leading-icon.disabled.leading-icon.color` | md.sys.color.on-surface |
| `md.comp.filter-chip.focus.indicator.outline.offset` | md.sys.state.focus-indicator.outer-offset |
| `md.comp.filter-chip.focus.indicator.thickness` | md.sys.state.focus-indicator.thickness |
| `md.comp.filter-chip.focus.indicator.color` | md.sys.color.secondary |
| `md.comp.filter-chip.with-trailing-icon.disabled.trailing-icon.color` | md.sys.color.on-surface |
| `md.comp.filter-chip.with-leading-icon.unselected.dragged.leading-icon.color` | md.sys.color.primary |
| `md.comp.filter-chip.with-trailing-icon.unselected.dragged.trailing-icon.color` | md.sys.color.on-surface-variant |
| `md.comp.filter-chip.with-leading-icon.selected.dragged.leading-icon.color` | md.sys.color.on-secondary-container |
| `md.comp.filter-chip.with-trailing-icon.selected.dragged.trailing-icon.color` | md.sys.color.on-secondary-container |
| `md.comp.filter-chip.with-leading-icon.unselected.pressed.leading-icon.color` | md.sys.color.primary |
| `md.comp.filter-chip.with-trailing-icon.unselected.pressed.trailing-icon.color` | md.sys.color.on-surface-variant |
| `md.comp.filter-chip.with-leading-icon.selected.pressed.leading-icon.color` | md.sys.color.on-secondary-container |
| `md.comp.filter-chip.with-trailing-icon.selected.pressed.trailing-icon.color` | md.sys.color.on-secondary-container |
| `md.comp.filter-chip.with-leading-icon.unselected.focus.leading-icon.color` | md.sys.color.primary |
| `md.comp.filter-chip.with-trailing-icon.unselected.focus.trailing-icon.color` | md.sys.color.on-surface-variant |
| `md.comp.filter-chip.with-leading-icon.selected.focus.leading-icon.color` | md.sys.color.on-secondary-container |
| `md.comp.filter-chip.with-trailing-icon.selected.focus.trailing-icon.color` | md.sys.color.on-secondary-container |
| `md.comp.filter-chip.with-trailing-icon.selected.hover.trailing-icon.color` | md.sys.color.on-secondary-container |
| `md.comp.filter-chip.with-leading-icon.selected.hover.leading-icon.color` | md.sys.color.on-secondary-container |
| `md.comp.filter-chip.with-trailing-icon.unselected.hover.trailing-icon.color` | md.sys.color.on-surface-variant |
| `md.comp.filter-chip.with-leading-icon.unselected.hover.leading-icon.color` | md.sys.color.primary |
| `md.comp.filter-chip.elevated.pressed.container.elevation` | md.sys.elevation.level1 |
| `md.comp.filter-chip.flat.selected.hover.container.elevation` | md.sys.elevation.level1 |
| `md.comp.filter-chip.flat.unselected.hover.container.elevation` | md.sys.elevation.level0 |
| `md.comp.filter-chip.flat.selected.pressed.container.elevation` | md.sys.elevation.level0 |
| `md.comp.filter-chip.flat.unselected.pressed.container.elevation` | md.sys.elevation.level0 |
| `md.comp.filter-chip.unselected.pressed.label-text.color` | md.sys.color.on-surface-variant |
| `md.comp.filter-chip.selected.pressed.label-text.color` | md.sys.color.on-secondary-container |
| `md.comp.filter-chip.unselected.pressed.state-layer.color` | md.sys.color.on-secondary-container |
| `md.comp.filter-chip.unselected.pressed.state-layer.opacity` | md.sys.state.pressed.state-layer-opacity |
| `md.comp.filter-chip.selected.pressed.state-layer.color` | md.sys.color.on-surface-variant |
| `md.comp.filter-chip.selected.pressed.state-layer.opacity` | md.sys.state.pressed.state-layer-opacity |
| `md.comp.filter-chip.container.shape` | md.sys.shape.corner.small |
| `md.comp.filter-chip.container.height` | 32px |
| `md.comp.filter-chip.flat.container.elevation` | md.sys.elevation.level0 |
| `md.comp.filter-chip.flat.unselected.outline.color` | md.sys.color.outline-variant |
| `md.comp.filter-chip.flat.unselected.outline.width` | 1px |
| `md.comp.filter-chip.flat.selected.container.color` | md.sys.color.secondary-container |
| `md.comp.filter-chip.flat.selected.outline.width` | 0px |
| `md.comp.filter-chip.label-text.font` | md.sys.typescale.label-large.font |
| `md.comp.filter-chip.label-text.line-height` | md.sys.typescale.label-large.line-height |
| `md.comp.filter-chip.label-text.size` | md.sys.typescale.label-large.size |
| `md.comp.filter-chip.label-text.weight` | md.sys.typescale.label-large.weight |
| `md.comp.filter-chip.label-text.tracking` | md.sys.typescale.label-large.tracking |
| `md.comp.filter-chip.label-text.type` | font-name: md.comp.filter-chip.label-text.font; font-weight: md.comp.filter-chip.label-text.weight; font-size: md.comp.filter-chip.label-text.size; font-tracking: md.comp.filter-chip.label-text.tracking; line-height: md.comp.filter-chip.label-text.line-height |
| `md.comp.filter-chip.unselected.label-text.color` | md.sys.color.on-surface-variant |
| `md.comp.filter-chip.selected.label-text.color` | md.sys.color.on-secondary-container |
| `md.comp.filter-chip.with-icon.icon.size` | 18px |
| `md.comp.filter-chip.flat.disabled.unselected.outline.color` | md.sys.color.on-surface |
| `md.comp.filter-chip.flat.disabled.unselected.outline.opacity` | 0.12 |
| `md.comp.filter-chip.flat.disabled.selected.container.color` | md.sys.color.on-surface |
| `md.comp.filter-chip.flat.disabled.selected.container.opacity` | 0.12 |
| `md.comp.filter-chip.disabled.label-text.color` | md.sys.color.on-surface |
| `md.comp.filter-chip.disabled.label-text.opacity` | 0.38 |
| `md.comp.filter-chip.flat.unselected.focus.outline.color` | md.sys.color.on-surface-variant |
| `md.comp.filter-chip.flat.selected.focus.container.elevation` | md.sys.elevation.level0 |
| `md.comp.filter-chip.flat.unselected.focus.container.elevation` | md.sys.elevation.level0 |
| `md.comp.filter-chip.unselected.focus.label-text.color` | md.sys.color.on-surface-variant |
| `md.comp.filter-chip.selected.focus.label-text.color` | md.sys.color.on-secondary-container |
| `md.comp.filter-chip.unselected.focus.state-layer.color` | md.sys.color.on-surface-variant |
| `md.comp.filter-chip.unselected.focus.state-layer.opacity` | md.sys.state.focus.state-layer-opacity |
| `md.comp.filter-chip.selected.focus.state-layer.color` | md.sys.color.on-secondary-container |
| `md.comp.filter-chip.selected.focus.state-layer.opacity` | md.sys.state.focus.state-layer-opacity |
| `md.comp.filter-chip.unselected.hover.label-text.color` | md.sys.color.on-surface-variant |
| `md.comp.filter-chip.selected.hover.label-text.color` | md.sys.color.on-secondary-container |
| `md.comp.filter-chip.unselected.hover.state-layer.color` | md.sys.color.on-surface-variant |
| `md.comp.filter-chip.unselected.hover.state-layer.opacity` | md.sys.state.hover.state-layer-opacity |
| `md.comp.filter-chip.selected.hover.state-layer.color` | md.sys.color.on-secondary-container |
| `md.comp.filter-chip.selected.hover.state-layer.opacity` | md.sys.state.hover.state-layer-opacity |
| `md.comp.filter-chip.dragged.container.elevation` | md.sys.elevation.level4 |
| `md.comp.filter-chip.unselected.dragged.label-text.color` | md.sys.color.on-surface-variant |
| `md.comp.filter-chip.selected.dragged.label-text.color` | md.sys.color.on-secondary-container |
| `md.comp.filter-chip.unselected.dragged.state-layer.color` | md.sys.color.on-surface-variant |
| `md.comp.filter-chip.unselected.dragged.state-layer.opacity` | md.sys.state.dragged.state-layer-opacity |
| `md.comp.filter-chip.selected.dragged.state-layer.color` | md.sys.color.on-secondary-container |
| `md.comp.filter-chip.selected.dragged.state-layer.opacity` | md.sys.state.dragged.state-layer-opacity |

Left out of this table, deprecated: `md.comp.filter-chip.with-icon.disabled.icon.color`, `md.comp.filter-chip.with-icon.disabled.icon.opacity`, `md.comp.filter-chip.with-icon.selected.icon.color`, `md.comp.filter-chip.with-icon.unselected.icon.color`, `md.comp.filter-chip.with-trailing-icon.trailing-icon.unselected.color`, `md.comp.filter-chip.with-leading-icon.leading-icon.unselected.color`, `md.comp.filter-chip.container.surface-tint-layer.color`, `md.comp.filter-chip.container.shadow-color`, `md.comp.filter-chip.with-icon.selected.dragged.icon.color`, `md.comp.filter-chip.with-icon.unselected.dragged.icon.color`, `md.comp.filter-chip.with-icon.selected.pressed.icon.color`, `md.comp.filter-chip.with-icon.unselected.pressed.icon.color`, `md.comp.filter-chip.with-icon.selected.focus.icon.color`, `md.comp.filter-chip.with-icon.unselected.focus.icon.color`, `md.comp.filter-chip.with-icon.selected.hover.icon.color`, `md.comp.filter-chip.with-icon.unselected.hover.icon.color`.

**Chip - Input** (`md.comp.input-chip`)

| Token | Value |
| --- | --- |
| `md.comp.input-chip.with-leading-icon.selected.pressed.leading-icon.color` | md.sys.color.primary |
| `md.comp.input-chip.with-leading-icon.unselected.leading-icon.color` | md.sys.color.on-surface-variant |
| `md.comp.input-chip.unselected.focus.state-layer.opacity` | md.sys.state.focus.state-layer-opacity |
| `md.comp.input-chip.selected.focus.state-layer.color` | md.sys.color.on-secondary-container |
| `md.comp.input-chip.with-leading-icon.selected.dragged.leading-icon.color` | md.sys.color.on-secondary-container |
| `md.comp.input-chip.with-leading-icon.unselected.dragged.leading-icon.color` | md.sys.color.on-surface-variant |
| `md.comp.input-chip.with-trailing-icon.selected.dragged.trailing-icon.color` | md.sys.color.primary |
| `md.comp.input-chip.with-trailing-icon.unselected.dragged.trailing-icon.color` | md.sys.color.primary |
| `md.comp.input-chip.selected.dragged.state-layer.opacity` | md.sys.state.dragged.state-layer-opacity |
| `md.comp.input-chip.selected.dragged.state-layer.color` | md.sys.color.on-secondary-container |
| `md.comp.input-chip.unselected.dragged.state-layer.opacity` | md.sys.state.dragged.state-layer-opacity |
| `md.comp.input-chip.unselected.dragged.state-layer.color` | md.sys.color.on-surface-variant |
| `md.comp.input-chip.selected.dragged.label-text.color` | md.sys.color.on-secondary-container |
| `md.comp.input-chip.unselected.dragged.label-text.color` | md.sys.color.on-surface-variant |
| `md.comp.input-chip.with-trailing-icon.selected.pressed.trailing-icon.color` | md.sys.color.on-secondary-container |
| `md.comp.input-chip.with-trailing-icon.unselected.pressed.trailing-icon.color` | md.sys.color.on-surface-variant |
| `md.comp.input-chip.with-leading-icon.unselected.pressed.leading-icon.color` | md.sys.color.primary |
| `md.comp.input-chip.selected.pressed.state-layer.opacity` | md.sys.state.pressed.state-layer-opacity |
| `md.comp.input-chip.selected.pressed.state-layer.color` | md.sys.color.on-secondary-container |
| `md.comp.input-chip.unselected.pressed.state-layer.opacity` | md.sys.state.pressed.state-layer-opacity |
| `md.comp.input-chip.unselected.pressed.state-layer.color` | md.sys.color.on-surface-variant |
| `md.comp.input-chip.selected.pressed.label-text.color` | md.sys.color.on-secondary-container |
| `md.comp.input-chip.unselected.pressed.label-text.color` | md.sys.color.on-surface-variant |
| `md.comp.input-chip.with-trailing-icon.selected.focus.trailing-icon.color` | md.sys.color.on-secondary-container |
| `md.comp.input-chip.with-trailing-icon.unselected.focus.trailing-icon.color` | md.sys.color.on-surface-variant |
| `md.comp.input-chip.with-leading-icon.selected.focus.leading-icon.color` | md.sys.color.primary |
| `md.comp.input-chip.with-leading-icon.unselected.focus.leading-icon.color` | md.sys.color.primary |
| `md.comp.input-chip.selected.focus.state-layer.opacity` | md.sys.state.focus.state-layer-opacity |
| `md.comp.input-chip.unselected.focus.state-layer.color` | md.sys.color.on-surface-variant |
| `md.comp.input-chip.selected.focus.label-text.color` | md.sys.color.on-secondary-container |
| `md.comp.input-chip.unselected.focus.label-text.color` | md.sys.color.on-surface-variant |
| `md.comp.input-chip.unselected.focus.outline.color` | md.sys.color.on-surface-variant |
| `md.comp.input-chip.with-trailing-icon.selected.hover.trailing-icon.color` | md.sys.color.on-secondary-container |
| `md.comp.input-chip.with-trailing-icon.unselected.hover.trailing-icon.color` | md.sys.color.on-surface-variant |
| `md.comp.input-chip.with-leading-icon.selected.hover.leading-icon.color` | md.sys.color.primary |
| `md.comp.input-chip.with-leading-icon.unselected.hover.leading-icon.color` | md.sys.color.primary |
| `md.comp.input-chip.selected.hover.state-layer.opacity` | md.sys.state.hover.state-layer-opacity |
| `md.comp.input-chip.selected.hover.state-layer.color` | md.sys.color.on-secondary-container |
| `md.comp.input-chip.selected.hover.label-text.color` | md.sys.color.on-secondary-container |
| `md.comp.input-chip.unselected.hover.label-text.color` | md.sys.color.on-surface-variant |
| `md.comp.input-chip.with-leading-icon.selected.leading-icon.color` | md.sys.color.primary |
| `md.comp.input-chip.unselected.label-text.color` | md.sys.color.on-surface-variant |
| `md.comp.input-chip.selected.label-text.color` | md.sys.color.on-secondary-container |
| `md.comp.input-chip.selected.outline.width` | 0px |
| `md.comp.input-chip.selected.container.color` | md.sys.color.secondary-container |
| `md.comp.input-chip.unselected.outline.width` | 1px |
| `md.comp.input-chip.unselected.outline.color` | md.sys.color.outline-variant |
| `md.comp.input-chip.with-trailing-icon.selected.trailing-icon.color` | md.sys.color.on-secondary-container |
| `md.comp.input-chip.with-trailing-icon.unselected.trailing-icon.color` | md.sys.color.on-surface-variant |
| `md.comp.input-chip.unselected.hover.state-layer.color` | md.sys.color.on-surface-variant |
| `md.comp.input-chip.unselected.hover.state-layer.opacity` | md.sys.state.hover.state-layer-opacity |
| `md.comp.input-chip.disabled.selected.container.opacity` | 0.12 |
| `md.comp.input-chip.disabled.selected.container.color` | md.sys.color.on-surface |
| `md.comp.input-chip.disabled.unselected.outline.opacity` | 0.12 |
| `md.comp.input-chip.disabled.unselected.outline.color` | md.sys.color.on-surface |
| `md.comp.input-chip.focus.indicator.outline.offset` | md.sys.state.focus-indicator.outer-offset |
| `md.comp.input-chip.focus.indicator.thickness` | md.sys.state.focus-indicator.thickness |
| `md.comp.input-chip.focus.indicator.color` | md.sys.color.secondary |
| `md.comp.input-chip.dragged.container.elevation` | md.sys.elevation.level4 |
| `md.comp.input-chip.disabled.label-text.color` | md.sys.color.on-surface |
| `md.comp.input-chip.disabled.label-text.opacity` | 0.38 |
| `md.comp.input-chip.with-leading-icon.disabled.leading-icon.color` | md.sys.color.on-surface |
| `md.comp.input-chip.with-leading-icon.disabled.leading-icon.opacity` | 0.38 |
| `md.comp.input-chip.with-trailing-icon.disabled.trailing-icon.color` | md.sys.color.on-surface |
| `md.comp.input-chip.with-trailing-icon.disabled.trailing-icon.opacity` | 0.38 |
| `md.comp.input-chip.with-avatar.disabled.avatar.opacity` | 0.38 |
| `md.comp.input-chip.with-avatar.avatar.size` | 24px |
| `md.comp.input-chip.with-avatar.avatar.shape` | md.sys.shape.corner.full |
| `md.comp.input-chip.container.shape` | md.sys.shape.corner.small |
| `md.comp.input-chip.container.height` | 32px |
| `md.comp.input-chip.container.elevation` | md.sys.elevation.level0 |
| `md.comp.input-chip.label-text.font` | md.sys.typescale.label-large.font |
| `md.comp.input-chip.label-text.line-height` | md.sys.typescale.label-large.line-height |
| `md.comp.input-chip.label-text.size` | md.sys.typescale.label-large.size |
| `md.comp.input-chip.label-text.weight` | md.sys.typescale.label-large.weight |
| `md.comp.input-chip.label-text.tracking` | md.sys.typescale.label-large.tracking |
| `md.comp.input-chip.label-text.type` | font-name: md.comp.input-chip.label-text.font; font-weight: md.comp.input-chip.label-text.weight; font-size: md.comp.input-chip.label-text.size; font-tracking: md.comp.input-chip.label-text.tracking; line-height: md.comp.input-chip.label-text.line-height |
| `md.comp.input-chip.with-leading-icon.leading-icon.size` | 18px |
| `md.comp.input-chip.with-trailing-icon.trailing-icon.size` | 18px |

Left out of this table, deprecated: `md.comp.input-chip.with-leading-icon.dragged.leading-icon.color`, `md.comp.input-chip.with-trailing-icon.dragged.trailing-icon.color`, `md.comp.input-chip.dragged.state-layer.color`, `md.comp.input-chip.dragged.state-layer.opacity`, `md.comp.input-chip.dragged.label-text.color`, `md.comp.input-chip.with-trailing-icon.pressed.trailing-icon.color`, `md.comp.input-chip.with-leading-icon.pressed.leading-icon.color`, `md.comp.input-chip.pressed.state-layer.color`, `md.comp.input-chip.pressed.state-layer.opacity`, `md.comp.input-chip.pressed.label-text.color`, `md.comp.input-chip.with-trailing-icon.focus.trailing-icon.color`, `md.comp.input-chip.with-leading-icon.focus.leading-icon.color`, `md.comp.input-chip.focus.state-layer.color`, `md.comp.input-chip.focus.state-layer.opacity`, `md.comp.input-chip.focus.label-text.color`, `md.comp.input-chip.focus.outline.color`, `md.comp.input-chip.with-trailing-icon.hover.trailing-icon.color`, `md.comp.input-chip.with-leading-icon.hover.leading-icon.color`, `md.comp.input-chip.hover.state-layer.opacity`, `md.comp.input-chip.hover.state-layer.color`, `md.comp.input-chip.hover.label-text.color`, `md.comp.input-chip.with-leading-icon.leading-icon.color`, `md.comp.input-chip.label-text.color`, `md.comp.input-chip.outline.color`, `md.comp.input-chip.outline.width`, `md.comp.input-chip.with-trailing-icon.trailing-icon.color`, `md.comp.input-chip.disabled.outline.color`, `md.comp.input-chip.disabled.outline.opacity`.

**Chip - Suggestion** (`md.comp.suggestion-chip`)

| Token | Value |
| --- | --- |
| `md.comp.suggestion-chip.with-leading-icon.dragged.leading-icon.color` | md.sys.color.primary |
| `md.comp.suggestion-chip.pressed.state-layer.opacity` | md.sys.state.pressed.state-layer-opacity |
| `md.comp.suggestion-chip.pressed.state-layer.color` | md.sys.color.on-surface-variant |
| `md.comp.suggestion-chip.pressed.label-text.color` | md.sys.color.on-surface-variant |
| `md.comp.suggestion-chip.elevated.pressed.container.elevation` | md.sys.elevation.level1 |
| `md.comp.suggestion-chip.with-leading-icon.pressed.leading-icon.color` | md.sys.color.primary |
| `md.comp.suggestion-chip.elevated.focus.container.elevation` | md.sys.elevation.level1 |
| `md.comp.suggestion-chip.with-leading-icon.focus.leading-icon.color` | md.sys.color.primary |
| `md.comp.suggestion-chip.hover.state-layer.opacity` | md.sys.state.hover.state-layer-opacity |
| `md.comp.suggestion-chip.hover.state-layer.color` | md.sys.color.on-surface-variant |
| `md.comp.suggestion-chip.hover.label-text.color` | md.sys.color.on-surface-variant |
| `md.comp.suggestion-chip.elevated.hover.container.elevation` | md.sys.elevation.level2 |
| `md.comp.suggestion-chip.with-leading-icon.hover.leading-icon.color` | md.sys.color.primary |
| `md.comp.suggestion-chip.elevated.disabled.container.opacity` | 0.12 |
| `md.comp.suggestion-chip.elevated.disabled.container.color` | md.sys.color.on-surface |
| `md.comp.suggestion-chip.elevated.disabled.container.elevation` | md.sys.elevation.level0 |
| `md.comp.suggestion-chip.with-leading-icon.disabled.leading-icon.opacity` | 0.38 |
| `md.comp.suggestion-chip.with-leading-icon.disabled.leading-icon.color` | md.sys.color.on-surface |
| `md.comp.suggestion-chip.elevated.container.shadow-color` | md.sys.color.shadow |
| `md.comp.suggestion-chip.elevated.container.color` | md.sys.color.surface-container-low |
| `md.comp.suggestion-chip.elevated.container.elevation` | md.sys.elevation.level1 |
| `md.comp.suggestion-chip.flat.outline.color` | md.sys.color.outline-variant |
| `md.comp.suggestion-chip.flat.outline.width` | 1px |
| `md.comp.suggestion-chip.flat.container.elevation` | md.sys.elevation.level0 |
| `md.comp.suggestion-chip.container.height` | 32px |
| `md.comp.suggestion-chip.with-leading-icon.leading-icon.size` | 18px |
| `md.comp.suggestion-chip.with-leading-icon.leading-icon.color` | md.sys.color.primary |
| `md.comp.suggestion-chip.flat.disabled.outline.opacity` | 0.12 |
| `md.comp.suggestion-chip.flat.disabled.outline.color` | md.sys.color.on-surface |
| `md.comp.suggestion-chip.flat.focus.outline.color` | md.sys.color.on-surface-variant |
| `md.comp.suggestion-chip.focus.indicator.outline.offset` | md.sys.state.focus-indicator.outer-offset |
| `md.comp.suggestion-chip.focus.indicator.thickness` | md.sys.state.focus-indicator.thickness |
| `md.comp.suggestion-chip.focus.indicator.color` | md.sys.color.secondary |
| `md.comp.suggestion-chip.container.shape` | md.sys.shape.corner.small |
| `md.comp.suggestion-chip.label-text.font` | md.sys.typescale.label-large.font |
| `md.comp.suggestion-chip.label-text.line-height` | md.sys.typescale.label-large.line-height |
| `md.comp.suggestion-chip.label-text.size` | md.sys.typescale.label-large.size |
| `md.comp.suggestion-chip.label-text.weight` | md.sys.typescale.label-large.weight |
| `md.comp.suggestion-chip.label-text.tracking` | md.sys.typescale.label-large.tracking |
| `md.comp.suggestion-chip.label-text.type` | font-name: md.comp.suggestion-chip.label-text.font; font-weight: md.comp.suggestion-chip.label-text.weight; font-size: md.comp.suggestion-chip.label-text.size; font-tracking: md.comp.suggestion-chip.label-text.tracking; line-height: md.comp.suggestion-chip.label-text.line-height |
| `md.comp.suggestion-chip.label-text.color` | md.sys.color.on-surface-variant |
| `md.comp.suggestion-chip.disabled.label-text.color` | md.sys.color.on-surface |
| `md.comp.suggestion-chip.disabled.label-text.opacity` | 0.38 |
| `md.comp.suggestion-chip.focus.label-text.color` | md.sys.color.on-surface-variant |
| `md.comp.suggestion-chip.focus.state-layer.color` | md.sys.color.on-surface-variant |
| `md.comp.suggestion-chip.focus.state-layer.opacity` | md.sys.state.focus.state-layer-opacity |
| `md.comp.suggestion-chip.dragged.container.elevation` | md.sys.elevation.level4 |
| `md.comp.suggestion-chip.dragged.label-text.color` | md.sys.color.on-surface-variant |
| `md.comp.suggestion-chip.dragged.state-layer.color` | md.sys.color.on-surface-variant |
| `md.comp.suggestion-chip.dragged.state-layer.opacity` | md.sys.state.dragged.state-layer-opacity |

Left out of this table, deprecated: `md.comp.suggestion-chip.container.surface-tint-layer.color`.
<!-- /m3-spec:tokens -->

### Assist chip

![Assist chip diagram numbering 3 elements.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm01dv1nz-1.png?alt=media>) — 2048×600, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/specs-1.png`

1. Container
2. Label text
3. Leading icon

#### Assist chip color

Color values are implemented through [design tokens](../foundations/design-tokens.md#overview). For design, this means working with color values that correspond with tokens. For implementation, a color value will be a token that references a value. [Learn more about design tokens](../foundations/design-tokens.md#overview)

![Assist chip diagram numbering 4 color elements.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm01dv6ou-2.png?alt=media>) — 2048×600, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/specs-2.png`

Assist chip color roles used for light and dark themes:

1. Surface container low (optional)
2. On surface
3. Outline
4. Primary

#### Assist chip states

[States](../foundations/interaction/states.md#overview) are visual representations used to communicate the status of a component or interactive element. [Learn more about interaction states](../foundations/interaction/states.md#overview)

![36 assist chips illustrating combinations of styles, selection and non-selection, and 6 interaction states.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm8sg1d2r-03-3P.png?alt=media>) — size not given, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/specs-3.png`

Selected and unselected assist chip states:

1. Enabled
2. Disabled
3. Hovered
4. Focused
5. Pressed
6. Dragged

#### Assist chip measurements

![3 assist chips with measurements shown for variants with and without a leading icon.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm01dvj22-4.png?alt=media>) — 2048×600, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/specs-4.png`

Assist chip padding and size measurements

| Attribute | Value |
| --- | --- |
| Height | 32dp |
| Shape | 8dp corner radius |
| Icon size | 18dp |
| Vertical label text alignment | Center-aligned |
| Horizontal label text alignment | Start-aligned |
| Left/right padding | 16dp |
| Left/right padding with icon | 8dp |
| Padding between elements | 8dp |

### Filter chip

![Filter chip diagram numbering 4 elements.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm01dvpzm-5.png?alt=media>) — 2048×600, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/specs-5.png`

1. Container
2. Label text
3. Leading icon
4. Trailing icon

#### Filter chip color

Color values are implemented through [design tokens](../foundations/design-tokens.md#overview). For design, this means working with color values that correspond with tokens. For implementation, a color value will be a token that references a value. [Learn more about design tokens](../foundations/design-tokens.md#overview)

![Filter chip diagram numbering 4 color elements.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmmp8q5ab-06-3P.png?alt=media>) — 2048×600, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/specs-6.png`

Filter chip color roles used for light and dark themes:

1. On surface variant
2. On secondary container
3. Secondary container
4. Outline variant
5. Surface container low (optional)

#### Filter chip states

[States](../foundations/interaction/states.md#overview) are visual representations used to communicate the status of a component or interactive element. [Learn more about interaction states](../foundations/interaction/states.md#overview)

![24 filter chips showing combinations of elevated, non-elevated, selected, and non-selected styles, and 6 interaction states.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm8sg2d2t-07-3P.png?alt=media>) — size not given, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/specs-7.png`

Selected and unselected filter chip states:

1. Enabled
2. Disabled
3. Hovered
4. Focused
5. Pressed
6. Dragged

#### Filter chip measurements

![3 filter chips with measurements shown for types with and without a leading icon and trailing icon.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm01dwqif-8.png?alt=media>) — 2048×600, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/specs-8.png`

Filter chip padding and size measurements

| Attribute | Value |
| --- | --- |
| Container height | 32dp |
| Container shape | 8dp corner radius |
| Icon size | 18dp |
| Vertical label text alignment | Center-aligned |
| Horizontal label text alignment | Start-aligned |
| Left/right padding | 16dp |
| Left/right padding with icon | 8dp |
| Padding between elements | 8dp |

### Input chip

![Input chip diagram numbering 4 elements.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm01dwxct-9.png?alt=media>) — 2048×600, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/specs-9.png`

1. Container
2. Label text
3. Trailing icon
4. Leading icon

#### Input chip color

Color values are implemented through [design tokens](../foundations/design-tokens.md#overview). For design, this means working with color values that correspond with tokens. For implementation, a color value will be a token that references a value. [Learn more about design tokens](../foundations/design-tokens.md#overview)

![Input chip diagram numbering 5 color elements.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm02q3wit-10-3p.png?alt=media>) — 2046×1076, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/specs-10.png`

Input chip color roles used for light and dark themes:

1. On surface variant
2. Surface container low (optional)
3. On surface variant
4. On surface variant
5. Outline variant
6. Primary
7. Secondary container
8. On secondary container
9. On secondary container

#### Input chip states

[States](../foundations/interaction/states.md#overview) are visual representations used to communicate the status of a component or interactive element. [Learn more about interaction states](../foundations/interaction/states.md#overview)

![33 input chips illustrating combinations of styles, selection and non-selection, and 6 interaction states.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm8sg4m8e-11-3P.png?alt=media>) — size not given, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/specs-11.png`

Selected and unselected input chip states:

1. Enabled
2. Disabled
3. Hovered
4. Focused
5. Pressed
6. Dragged

#### Input chip measurements

![2 input chips with measurements: 1 with a trailing icon only; 1 with an avatar as a leading icon and a trailing icon.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm34ufke8-12-3p.png?alt=media>) — 2048×600, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/specs-12.png`

Input chip padding and size measurements

| Attribute | Value |
| --- | --- |
| Container height | 32dp |
| Container shape | 8dp corner radius |
| Icon size | 18dp |
| Avatar shape | 12dp corner radius |
| Avatar size | 24dp |
| Vertical label text alignment | Center-aligned |
| Horizontal label text alignment | Start-aligned |
| Left padding for avatar | 4dp |
| Right padding for avatar | 8dp |
| Left/right padding for icon | 8dp |
| Padding between elements | 8dp |
| Target size for close icon | Min 48dp |

### Suggestion chip

![Suggestion chip diagram numbering 2 elements.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm01dxq8p-13.png?alt=media>) — 2048×600, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/specs-13.png`

1. Container
2. Label text

#### Suggestion chip color

Color values are implemented through [design tokens](../foundations/design-tokens.md#overview). For design, this means working with color values that correspond with tokens. For implementation, a color value will be a token that references a value. [Learn more about design tokens](../foundations/design-tokens.md#overview)

![Suggestion chip diagram numbering 3 color elements.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm01dxxwr-14.png?alt=media>) — 2048×600, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/specs-14.png`

Suggestion chip color roles used for light and dark themes:

1. Outline
2. Surface container low (optional)
3. On surface variant

#### Suggestion chip states

[States](../foundations/interaction/states.md#overview) are visual representations used to communicate the status of a component or interactive element. [Learn more about interaction states](../foundations/interaction/states.md#overview)

![24 suggestion chips illustrating combinations of styles across 6 interaction states.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm8sg5r6a-15-3P.png?alt=media>) — size not given, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/specs-15.png`

Selected and unselected suggestion chip states:

1. Enabled
2. Disabled
3. Hovered
4. Focused
5. Pressed
6. Dragged

#### Suggestion chip measurements

![2 suggestion chips with measurements shown for variants with and without a leading icon.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm01dybi0-16.png?alt=media>) — 2048×600, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/specs-16.png`

Suggestion chip padding and size measurements

| Attribute | Value |
| --- | --- |
| Container height | 32dp |
| Container shape | 8dp corner radius |
| Icon size | 18dp |
| Vertical label text alignment | Center-aligned |
| Horizontal label text alignment | Start-aligned |
| Left/right padding without icon | 16dp |
| Left/right padding with icon | 8dp |
| Padding between elements | 8dp |

## Guidelines

![4 chip variants: Assist, filter, input, and suggestion.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm8smcq59-01.png?alt=media>) — 2048×600, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/guidelines-1.png`

There are four variants of chips: Assist, filter, input, and suggestion

### Usage

Chips help people enter information, make selections, filter content, or trigger actions. They're best used to help people accomplish their current task faster and easier.

![3 assist chips in restaurant review app.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm8smdd4g-02.png?alt=media>) — 1352×600, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/guidelines-2.png`

Chips appear as a group of interactive elements

#### Chips aren’t buttons

Chips and [buttons](buttons.md#overview) are similar. They both provide visual cues to prompt people to take actions and make selections.

While buttons appear consistently and with familiar calls to action, chips are dynamic to the situation, and appear as a group of interactive elements.

Use chips to enhance a person's current journey and encourage action. Use buttons to progress them through the product and for significant actions.

![Chips used for “Reserve a table” and “Order delivery” in a restaurant app.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flztjonhj-3-do.png?alt=media>) — 656×720, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/guidelines-3.png`

**Do**

Use chips to present contextual, supplemental options

![Chips used for Save and Cancel actions in a dialog.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flztjp9f8-4-dont.png?alt=media>) — 656×720, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/guidelines-4.png`

**Don't**

Avoid replacing major actions with chips. Actions that progress people to the next or previous step should always be displayed as buttons.

Chips should dynamically offer various actions depending on the current task, whereas a button should be a persistent fixture of a layout.

Chips represent forking paths for a current task, while buttons represent linear steps.

![Button labeled “Save task” in a task management app.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flztjqmoj-5-do.png?alt=media>) — 656×720, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/guidelines-5.png`

**Do**

Use buttons for the final step in a task

![Chip labeled “Save task” in a task management app.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flztjqyzl-6-dont.png?alt=media>) — 656×720, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/guidelines-6.png`

**Don't**

Avoid using chips to finish or progress a task

Multiple chips should appear together in a set, whereas there should be no more than 3 buttons in a single arrangement.

Chip sets can be scrolled horizontally.

![Multiple chips in event reminder.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm8smf6wp-07_do.png?alt=media>) — size not given, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/guidelines-7.png`

**Do**

Chips can be scrolled horizontally

![Single chip in event reminder.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm8smfmgg-08_don't.png?alt=media>) — size not given, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/guidelines-8.png`

**Don't**

Don’t display a single chip by itself. Chips should appear in a set.

#### Variants

Choose the chip variant based on its purpose and author.

Does the chip represent an action (assist chip) or filter results (filter chip)?

Is its content generated by the product (suggestion chip), or by the person using the product (input chip)?

![4 chip variants.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm8smgjsw-09.png?alt=media>) — 1352×600, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/guidelines-9.png`

There are four chip variants:

1. Assist
2. Filter
3. Input
4. Suggestion

| Purpose | Chip variant | Rationale | Example |
| --- | --- | --- | --- |
| Action | [Assist chip](chips.md#guidelines) | Assist chips represent smart or automated actions that can span multiple apps | **Add to calendar** action |
| Filter | [Filter chip](chips.md#guidelines) | Filter chips represent filters for a collection | Platform selector on material.io/components |
| Information, user-authored | [Input chip](chips.md#guidelines) | Input chips represent discrete pieces of information entered by a person | Gmail contact in the **To** field |
| Information, product-authored | [Suggestion chip](chips.md#guidelines) | Suggestion chips help narrow a person’s intent by presenting dynamically-generated suggestions | Suggested chat response |

### Anatomy

![Diagram of 4 elements of a chip.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flztjtuyd-10.png?alt=media>) — 2048×600, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/guidelines-10.png`

1. Container
2. Label text
3. Leading icon or image (optional)
4. Trailing icon (required for input chips, optional for filter chips)

#### Container

All chips are slightly rounded with an 8dp corner.

![Diagram of rounded corner of chip container.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm8wn25i4-12_do.png?alt=media>) — 1352×600, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/guidelines-11.png`

Chips have rounded corners

**Shadows & elevation**

Chip containers can be elevated if placed on top of an image or dynamic background.

![3 elevated assist chips above image of restaurant photograph.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm99ytacz-13.png?alt=media>) — size not given, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/guidelines-12.png`

When on complicated backgrounds, chip containers can be elevated

![3 variants of chips in an outlined style.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm8smkogw-14_do.png?alt=media>) — 1004×600, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/guidelines-13.png`

**Do**

Use an outline to define the edge of the chip's container on regular backgrounds

![3 variants of chips in an elevated style above restaurant photograph.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm8sml3zk-15_do.png?alt=media>) — 1004×600, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/guidelines-14.png`

**Do**

Chips may use elevation when placed on an image

![4 elevated chips above blank background.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm8smnajs-16_don't.png?alt=media>) — 1004×600, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/guidelines-15.png`

**Don't**

Chips shouldn't be elevated when placed directly on the page

![Elevated chip in pressed state.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm9a01xre-17_don't.png?alt=media>) — size not given, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/guidelines-16.png`

**Don't**

Avoid using elevation to indicate a chip's pressed state. Instead, use the visual ripple effect.

#### Label text

Chip label text should be 20 characters or fewer, and have the same typography style as [buttons](buttons.md#overview).

Chip labels should remain brief for the limited space available. Skip conventional grammar rules, such as articles (take "a" walk), to save space.

![Filter chip in maps app labeled “Walking.”](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flztjz5d8-17-do.png?alt=media>) — 656×720, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/guidelines-17.png`

**Do**

Keep chip labels short

![Filter chip in maps app labeled “Walking navigation session."](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flztjzmjd-18-dont.png?alt=media>) — 656×720, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/guidelines-18.png`

**Don't**

Avoid chip labels longer than 20 characters

#### Leading icon or image (optional)

Chips can contain a leading icon, logo, or circular image. Use a system icon to help identify a chip's category.

![2 input chips, 1 with a leading circular avatar and the other with a leading icon.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm8zizvw6-21.png?alt=media>) — size not given, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/guidelines-19.png`

Chips can contain a logo, icon, or circular image

The leading icon color for unselected chips can be customized through theming. While the default [color role](../styles/color/roles.md) is **primary**, the **on surface variant** color role is a good alternative when the icon style requires less emphasis.

![2 screens of a restaurant page with chips labeled "Add photos" and "Add dishes." The leading icons are purple in 1, grey in the other.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flztk48sd-20.png?alt=media>) — 1352×600, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/guidelines-20.png`

**Primary** color (left) and **on surface variant** color (right)

Leading circular images are sized larger than leading icons to provide more space for detail. Icons are designed to be legible at small sizes.

See the [Specs tab](chips.md#specs) for precise measurement values.

![2 input chips, 1 with a 24dp leading avatar and the other with an 18dp leading icon.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm8zj3zjt-24.png?alt=media>) — size not given, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/guidelines-21.png`

Leading images, such as avatars, are sized larger than leading icons or logos

#### Trailing icon (optional, input and filter chips only)

The trailing icon is present for input and filter chips.

On input chips, it's required and must be used to remove the chip. On filter chips, it's optional, and can be used to open a menu or remove the chip.

Secondary actions (such as a trailing icon button for **Remove**) must have a 48x48dp interaction target that doesn’t interfere with the chip's primary action (such as **Edit** or **Drag**). To achieve this, apply a minimum width of 88dp to the chip, or 42dp to the label text.

![A chip with 88dp min width has 2 touch targets of 48x48dp.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm8wnoowx-25.png?alt=media>) — 1352×660, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/guidelines-22.png`

Interaction targets for actions like **Edit** or **Close** have a size of 48x48. This can be achieved by setting the minimum container width to 88dp.

### Assist chips

Assist chips represent smart or automated actions that can span multiple apps, such as opening a calendar event from the home screen. Assist chips function as though the person asked an assistant to complete the action. They should appear dynamically and contextually in a UI.

An alternative to assist chips are [buttons](buttons.md#overview), which should appear persistently and consistently.

![2 assist chips labeled “Add to my itinerary” and “12 mins from hotel” on map screen about Los Cantantes.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm8zjf1m3-24.png?alt=media>) — size not given, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/guidelines-23.png`

The text in most assist chips begins with a short verb, like **Get** or **Add**

![2 assist chips labeled “Event location” and “Chat” on phone lock screen.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm8smwopa-25.png?alt=media>) — 1004×728, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/guidelines-24.png`

An assist chip can surface supplemental information like a calendar event, as well as provide contextual actions

![Assist chip transformed into time picker with radio buttons.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm8smx4qo-26.png?alt=media>) — 1004×728, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/guidelines-25.png`

During an interaction, assist chips can transform into modals, transition into full-screen views of new content, or readjust to display more results inline

Assist chips can trigger an action or show progress and confirmation.

Write assist chips like buttons: start with a verb. Adjust text dynamically if the state changes, like **Save** to **Saved**.

Video: 3 assist chips labeled “Mail,” ”Messenger”, and “Video Chat” on a travel article. — 656×720, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm6bar2g2-GM3-Components-Chips-Guidelines-1.1-3P-v01.mp4?alt=media>

Tapping an assist chip triggers a contextual action

Video: Assist chip showing confirmation upon selection. — 656×720, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm6af1abe-GM3-Components-Chips-Guidelines-1.2-v01.mp4?alt=media>

Assist chips can show progress and confirmation feedback

Assist chips are displayed after primary content, such as below a [card](cards.md#overview) or persistently at the bottom of a screen.

![3 assist chips labeled “Turn on lights”, “Set alarm”, and "Close Blinds" on Welcome Home screen.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm8wo1u2m-30.png?alt=media>) — size not given, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/guidelines-26.png`

Assist chips should be shown underneath primary content

### Filter chips

Filter chips use tags or descriptive words to filter content. They can be a good alternative to [segmented buttons](https://m3.material.io/components/segmented-buttons/overview) or [checkboxes](checkbox.md#overview) when viewing a list or search results.

Tapping on a filter chip activates it and appends a leading checkmark icon to the starting edge of the chip label.

Write filter chips with nouns that describe the category to **include** in the results. Avoid negative phrases like **Exclude images**.

![4 filter chips labeled “Docs” “Slides” “Sheets” and “Images” with “Slides” and “Sheets” selected](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmd8wjrh5-31.png?alt=media>) — size not given, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/guidelines-27.png`

Filter chips rely on tags or descriptive words to filter content

![5 filter chips representing popular electronics categories in a shopping app. The chip “Game consoles” is selected.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm8sn3s8s-32.png?alt=media>) — size not given, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/guidelines-28.png`

Filter chips in a shopping app

![6 filter chips representing apartment amenities in a real estate app. 2 of the chips are selected.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm8sn4ehq-33.png?alt=media>) — size not given, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/guidelines-29.png`

Filter chips in a real estate app

Tap a chip to select it. Multiple chips can be selected or unselected.

![6 filter chips representing apartment amenities in a real estate app. 3 selected chips include checkmarks while 3 don’t.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm9a0g8g2-34.png?alt=media>) — size not given, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/guidelines-30.png`

An icon can be added to indicate when a filter chip is selected

![3 amenities chips are selected, and 2 neighborhoods.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm9a0gd06-35.png?alt=media>) — size not given, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/guidelines-31.png`

Filter chip suggestions can dynamically change as a person starts to select filters

Alternatively, a single chip can be selected. This offers an alternative to [segmented buttons](https://m3.material.io/components/segmented-buttons/overview), [radio buttons](radio-button.md#overview), or single select [menus](menus.md#overview).

However, avoid mixing chip set behaviors. All chip sets on a page should be either single-select or multi-select.

Video: filter chips labeled “Extra soft”, “Soft”, “Medium”, and “Hard” First, the “Extra soft” chip is selected, then it unselects as the “Medium” chip is selected. — size not given, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm8zkgr9j-GM3_Chips_Guideline_36_IA_v01.mp4?alt=media>

Filter chips can be set so that selecting a single chip automatically deselects all other chips in the set

In [medium](../foundations/layout/breakpoints.md#medium) and [expanded breakpoints](../foundations/layout/breakpoints.md#expanded), filter chips may contain a trailing icon to directly remove the chip or open a menu of options.

In [compact windows](../foundations/layout/breakpoints.md#compact), the trailing icon's target area is too small to be accessible on its own. However, if the whole chip can be selected to accomplish the action, the chip is likely still accessible.

![Filter chip with trailing remove icon.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm8wocw84-37.png?alt=media>) — size not given, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/guidelines-32.png`

The remove icon helps users remove the filter

![Filter chip with trailing menu icon.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm8wodig6-38.png?alt=media>) — size not given, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/guidelines-33.png`

Filter chips can open a menu for more filtering options

When combined with a [menu](menus.md#overview), the filter chip opens a list of selectable options.

Video: In a trail selector mobile app, a person selects the whole chip to change the menu selection from Walking to Cycling. — size not given, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm8zkn8ku-GM3_Chips_Guideline_39_IA_v01.mp4?alt=media>

**Caution**

In compact windows, make sure the whole chip opens the menu. Otherwise, the target area is likely too small to be accessible.

Filter chips can be used with other components, such as [search](search.md#overview) fields and [sheets](side-sheets.md#overview).

![4 filter chips below search field](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm8woi0j8-40.png?alt=media>) — size not given, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/guidelines-34.png`

Filter chips can be shown underneath a search field

![Filter chips used as tags in a side sheet on a file application.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm8sni3vn-41.png?alt=media>) — 2048×752, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/guidelines-35.png`

Use a side sheet to organize many filter chips

![6 filter chips wrapping to 2 rows](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flztl3mne-41.png?alt=media>) — 1004×796, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/guidelines-36.png`

Filter chips can wrap to a new row. If there are more than two rows, consider using horizontal scrolling to access them all.

![4 filter chips with right-most chip partly offscreen, indicating the chips are horizontally scrollable](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flztl40h2-42.png?alt=media>) — 1004×796, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/guidelines-37.png`

Filter chips can scroll horizontally to show many options

![Single filter chip option beneath the header “Category”](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flztl535g-43-dont.png?alt=media>) — 2048×760, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/guidelines-38.png`

**Don't**

Filter chips should not present only a single option

### Input chips

Input chips represent discrete pieces of information entered by a person, such as Gmail contacts or filter options within a [search](search.md#overview) field.

They enable user input and verify that input by converting text into chips.

![Contacts transformed into 2 input chips in a draft event invite](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm8zjw6tr-46.png?alt=media>) — size not given, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/guidelines-39.png`

Input chips transform text based on a person's input

Input chips can support editing to change their contents, such as correcting an email address. In edit mode, the chip reverts back to a text string. Editing can be triggered by interacting with the chip, either by selecting it or by a second interaction after selection.

Video: Contact transformed into input chip in the “To” filed of an email draft. — 1352×660, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm6baqmrn-GM3-Components-Chips-Guidelines-4-3P-v01.mp4?alt=media>

Input chips converted from email addresses are editable

Video: Animation showing selection of chip with backspace key. — size not given, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm8spbow8-GM3_Chips_Guideline_49_IA_v01.mp4?alt=media>

Using the backspace key with the cursor before a chip selects the entire chip. The chip can then be deleted when the user taps the backspace key again.

A single field can contain multiple input chips. These chips can be reordered or moved into other fields.

![2 input chips in the “To” field of an email draft](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm8wovhxb-52.png?alt=media>) — size not given, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/guidelines-40.png`

Multiple input chips in one field

![1 input chip moved from the “To” field to the “CC” field of an email draft](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm01e2s34-48-3p.png?alt=media>) — 656×580, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/guidelines-41.png`

Input chips being moved from one field to another

Input chips can expand to show more information or options. A container transform transition pattern is used to reveal additional content.

Video: Contact input chip expands to show multiple email addresses for that contact — 1352×660, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm6baqa1g-GM3-Components-Chips-Guidelines-6-3P-v01.mp4?alt=media>

Input chips can expand

#### Placement

Input chips can be integrated with other components.

They can appear:

- Inline with the cursor in a text field
- In a stacked list
- In a list that can be horizontally scrolled

![4 input chips wrapping to 2 rows.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm6bamolo-50.png?alt=media>) — 656×660, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/guidelines-42.png`

Input chips can wrap to a new row if all chips need to be visible

Video: 3 input chips horizontally scrolling. — size not given, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm8zkwi4x-GM3_Chips_Guideline_58%20-%203P%20-_IA_v01.mp4?alt=media>

Input chips can scroll horizontally

#### Icons & images

The leading icon of input chips can be an icon, logo, or circular image.

![2 input chips, 1 with leading thumbnail, 1 with leading icon.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm8snzt8q-60.png?alt=media>) — 1352×600, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/guidelines-43.png`

Input chips can contain an icon, logo, or circular image

The trailing icon is always aligned to the end side of the container. It’s placed:

- On the right for left-to-right (LTR) languages, such as English
- On the left for right-to-left (RTL) languages, such as Farsi

![2 input chips with trailing icons following the label text.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flztl8hee-55.png?alt=media>) — 656×600, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/guidelines-44.png`

Input chips can be a more flexible way to filter search results, compared to filter chips

![3 input chips with trailing icons following the label text.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm01e408l-56.png?alt=media>) — 656×600, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/guidelines-45.png`

Input chips make it easier to add and remove contacts

Video: Animation of overflowed chips in a text field. — 2036×702, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm8so4v60-GM3_Chips_Guideline_64_IA_v01.mp4?alt=media>

Overflowed chips in a text field should follow the same behavior as regular text. An unfocused text field with overflowed content should display the beginning of the input. Tapping the field snaps the user to the end of the input with the cursor and keyboard active.

### Suggestion chips

Suggestion chips help narrow a user’s intent by presenting dynamically generated suggestions, such as possible responses or search filters.

Write suggestion chips as nouns or short phrases, depending on context. Avoid exceeding 20 characters when possible.

![3 suggestion chips offering ID options in a photo-recognition app.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm99yzvnz-65.png?alt=media>) — size not given, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/guidelines-46.png`

The text labels within suggestion chips are most often nouns or short phrases

![3 suggestion chips with automated reply options in a chat app.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flztlb0cw-60.png?alt=media>) — 1004×598, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/guidelines-47.png`

Suggestion chips can offer quick-reply options in a chat or email app

![2 suggestion chips with search options “What song is this?” and “What are the lyrics?”](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flztlbx06-61.png?alt=media>) — 1004×598, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/guidelines-48.png`

A suggestion chip can help the user start a search

#### Placement

When displaying multiple chips together, place them inline as a row of options, not listed vertically. Overflowing chips should break to the next line.

If the field is only one row high, chip sets can scroll horizontally instead.

Keep an 8dp minimum space between chips. Chips must also have a minimum 48dp target size, regardless of placement or density. If required, the target can extend beyond the visible container of the chip.

Text labels for chips should be concise. Chip labels will truncate when in a wrapped layout, and when they are wider than the full width of the window.

![Diagram of margins between a set of chips.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flztlcsh2-62.png?alt=media>) — 1352×598, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/guidelines-49.png`

1. Margins between chips
2. Margin between each line

## Accessibility

### Use cases

People should be able to do the following with assistive technology:

- Use a chip to perform an action
- Navigate to a chip
- Activate a chip

### Interaction & style

The chip label needs at least 3:1 contrast with the background.

A chip that performs an action should present the same semantics as a [button](buttons.md#overview) to a platform's accessibility API.

![The chip label needs to pass 3:1 contrast.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm99z66s4-01.png?alt=media>) — size not given, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/accessibility-1.png`

High contrast helps differentiate chips clustered together

#### Horizontal overflow

When there are too many chips to fit on one row, provide a way to display them all at once and avoid scrolling.

**Reflow method:** Use a filter chip as a leading element to reflow the horizontal list. This should shift down the content below and make room for all chips to show.

Video: Selecting a leading button pushes chips previously reachable only by scroll below, making them all visible. — 1352×660, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm9a4c1yw-GM3_Chips_Guidelines_07_IA_v01.mp4?alt=media>

The **Show all** filter chip is used to reflow the list, displaying all chips at once and pushing down the content below

**Menu method:** Create a leading button to display all chip options in a menu. Use this option to avoid shifting the position of the content below.

Don’t use the menu method on chips with a second action, like a remove icon.

Video: Selecting a filter button produces a menu with all previously hidden chips visible. — 1352×800, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm9a4cs1u-GM3_Chips_Guidelines_08_IA_v01.mp4?alt=media>

The **Show all** leading button shows a menu of chip options, keeping the place of content below

#### Avoid applying density by default

Don't apply density to chips by default — this lowers their targets below our best practice of 48x48 CSS pixels. Instead, give people a way to choose a higher density, like selecting a denser layout or changing the theme.

To ensure that this density setting can be easily reverted when it's active, keep all the targets to change it at minimum 48x48 CSS pixels each.

### Keyboard navigation

| Keys | Actions |
| --- | --- |
| **Tab** | Moves focus to [enabled](../foundations/interaction/states.md#applying-states) chip or chip group |
| **Space** or **Enter** | Activates, selects, or deselects the focused chip |
| **Backspace** or **Delete** | Removes currently [focused](../foundations/interaction/states.md#applying-states) input chip |
| **Arrows** | Moves focus between chips |

### Labeling elements

| Element | A11y label | Role (Web) | Role (Android Views (MDC-Android)) | Role (Jetpack Compose) |
| --- | --- | --- | --- | --- |
| Image / Icon within chip | Hide image | - | - | - |
| Basic chip (one action) | “{chip content}” | gridcell | button | button |
| Selectable chip | “{chip content}” | gridcell | radio button | checkbox |
| Remove icon (no other action) | “Remove {chip content}” | - | - | - |
| Two actions (e.g., select + remove) | “{chip content}.” Then<br>“Remove {chip content}”. | button or checkbox | button or checkbox | button or checkbox |

The accessibility label for a chip is the chip's label text. Additional actions, like remove, are labeled separately.

![Accessibility tags for a chip.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmderzcwe-02.png?alt=media>) — size not given, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/accessibility-2.png`

Accessibility tags should include both the label and role

#### Multi-select

For multi-select chip sets, **Space** or **Enter** will select the focused chip and allow you to select all of the chips. **Space** or **Enter** will also deselect a focused selected chip.

![Accessibility tags for a multi-select chip.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmderoau5-25.png?alt=media>) — size not given, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/accessibility-3.png`

While multiple chips can be selected, only one can be in focus

#### Drop-down list

The accessibility label should align with each list item’s text label.

For list items with text and an icon, the accessibility label should be marked as decorative to avoid redundant verbalizations.

![Accessibility tags for a drop-down list chip.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmd78nzr3-04.png?alt=media>) — size not given, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/accessibility-4.png`

The accessibility label should be the text label

#### Input chip remove action

Display the remove icon whenever a chip can be removed. On mobile, if remove is the only chip action, the remove icon isn't necessary. Instead the chip can be removed by selecting it and pressing the **Delete** key on the keyboard.

Each chip is a focusable element.

- If a chip only has a remove icon, the entire chip and icon are one focusable element.
- If a chip has a second action, like select, then the chip content and remove icon are two separate focusable elements.

![A focused remove action within a chip.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmdfzbasm-06.png?alt=media>) — size not given, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/accessibility-5.png`

The remove action is focused when the chip can also be selected

#### Showing chip interactivity

Material requires that chips use a secondary indicator to show that they are interactive in context, allowing users with low vision and cognitive disabilities to see them.  
Use one of the following methods:

- Add a label before the chip group suggesting interaction, such as **Select type**

![Label saying “Select type” above a series of chips, with “Extra soft” selected.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmn7orxd0-09.png?alt=media>) — 1352×660, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/accessibility-6.png`

Labels introducing a chip group can indicate that they are selectable

- Provide interactive page context, such as **Filter results**, indicating chips can be selected to narrow results

![Page context saying “Filter results” above chips listing different categories.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmn7p0i6r-10.png?alt=media>) — 1352×660, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/accessibility-7.png`

Page context can indicate how search results will be narrowed by selecting chips

- Use the **outline** color role, instead of **outline variant**, to ensure a minimum 3:1 contrast
- Include an interactive chip label, such as **Turn on lights**, or leading icon

![A selectable chip with more pronounced outline stroke.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmn7ot1xs-11.png?alt=media>) — 656×660, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/accessibility-8.png`

Chips can show they are interactive with a darker outline color stroke

![A chip labeled “Turn on lights” with a leading icon related to lights.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmn7p0649-11%20(1).png?alt=media>) — 656×660, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/accessibility-9.png`

Chips can also use a leading icon or label to show interactivity
