# Menus

This is a copy. The official page wins wherever this copy differs. Official pages:

- Overview: <https://m3.material.io/components/menus/overview>
- Specs: <https://m3.material.io/components/menus/specs>
- Guidelines: <https://m3.material.io/components/menus/guidelines>
- Accessibility: <https://m3.material.io/components/menus/accessibility>

Material Design 3 content by Google LLC, from the official pages above, under CC BY 4.0 (<https://creativecommons.org/licenses/by/4.0/>). Modified: converted to Markdown, without the site's chrome, images and baseline content, and with token values from tproc's store at its release ⟨2026-12-01_23-50-07⟩. This project isn't affiliated with, sponsored by or endorsed by Google. Page release 2026-12-17_12-20-16, pulled on 2027-01-01.

Left out of this copy:

- "Baseline variant" and its parts, Specs tab, a heading with the word baseline — <https://m3.material.io/components/menus/specs#8a8d697a-cd74-44c2-b502-f7ce0704d44e>
- "Menu (baseline)" and its parts, Specs tab, a heading with the word baseline — <https://m3.material.io/components/menus/specs#a80df2f9-8610-4ce0-b3a3-b9ee749d5c98>
- the M3 column of a variant table, Specs tab, an M3 and an M3 Expressive column — <https://m3.material.io/components/menus/specs#63bcd48f-fcd5-4e0f-8e36-5a40e5a7b096>

## Overview

- Use a **menu** to show a temporary set of actions. To show actions on screen at all times, use a **[toolbar](toolbars.md#overview)** instead
- Menus can open from many components, including [icon buttons](icon-buttons.md#overview), [split buttons](split-button.md#overview), and [text fields](text-fields.md#overview)
- **Context menus** provide actions for a specific element, like an image or highlighted text, and usually open with a secondary click

![1 vertical menu with vibrant colors opens from a split button, and 1 vertical menu with a submenu.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmhkajj6i-01.png?alt=media>) — size not given, `just m3-spec-images components/menus` → `.m3-spec-cache/images/components/menus/overview-1.png`

Vertical menus can include vibrant colors, gaps, dividers, and submenus to organize a list of choices

### Availability & resources

The status of this component on each platform is on the official page: <https://m3.material.io/components/menus/overview>.

### M3 Expressive update

**November 2025**

**Vertical menus** were introduced with new shapes, color styles, selection states, and refined submenu motion. Gaps can be used for a more flexible layout on Android. [More on M3 Expressive](https://m3.material.io/blog/building-with-m3-expressive)

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Variants:

- Added **vertical menus**, recommended for new designs
- [Baseline](https://m3.material.io/blog/building-with-m3-expressive) **menu** is still available

Color styles:

- Standard
- Vibrant

<!-- m3-spec:cell {"share":2} -->

![A vertical menu using shape and vibrant color to show a selected state.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmhk9jsmw-02.png?alt=media>) — size not given, `just m3-spec-images components/menus` → `.m3-spec-cache/images/components/menus/overview-2.png`

Vibrant colors help selected menu items stand out

<!-- /m3-spec:row -->

### Differences from M2

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

- **Color**: New color mappings and compatibility with [dynamic color](../styles/color/dynamic.md#choosing-a-source)
- **Variants**: Dropdown menu and exposed dropdown menu are now both referred to as menu, since they differ only in the element which opens the menu surface

<!-- m3-spec:cell {"share":1} -->

![Menu with gray color.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmi5n1krh-4.png?alt=media>) — 656×700, `just m3-spec-images components/menus` → `.m3-spec-cache/images/components/menus/overview-3.png`

M2: Former menu colors don’t contrast with the background

<!-- m3-spec:cell {"share":1} -->

![Menu with purple background and outline.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmhlt7xid-04.png?alt=media>) — size not given, `just m3-spec-images components/menus` → `.m3-spec-cache/images/components/menus/overview-4.png`

M3: Menus feature new color mappings and dynamic color

<!-- /m3-spec:row -->

## Specs

### Variants

#### Vertical menus

Use vertical menus for a more expressive look and feel, including rounded corners, standard and vibrant color styles, more selection states, and submenu motion.

![2 vertical menus use shape and color to indicate selected state.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmhp3tuy7-01-3P.png?alt=media>) — size not given, `just m3-spec-images components/menus` → `.m3-spec-cache/images/components/menus/specs-1.png`

1. Vertical menu with gap
2. Vertical menu with divider

### Configurations

#### Vertical menus layout

![2 menus: 1 standard, and 1 with a gap, creating groups.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmhp4bydj-03-3P.png?alt=media>) — size not given, `just m3-spec-images components/menus` → `.m3-spec-cache/images/components/menus/specs-2.png`

1. Standard
2. Grouped

| **Category** | **Configuration** | **M3 Expressive** |
| --- | --- | --- |
| Color | Standard | Available |
| Color | Vibrant | Available |
| Layout | Standard | Available |
| Layout | Grouped | Available |

### Tokens & specs

Browse the component elements, attributes, tokens, and their values. [Learn about design tokens](../foundations/design-tokens.md#overview)

<!-- m3-spec:tokens {"type":"TOKEN_TABLE","componentId":"385a28e5d3bb3dd0","sets":["Menus - Common","Menus - Color - Vibrant","Menus - Color - Standard"]} -->
Token values from tproc's store at release 2026-12-01_23-50-07, in the rendered context.

**Menus - Common** (`md.comp.menus`)

| Token | Value |
| --- | --- |
| `md.comp.menus.active.container.shape` | md.sys.shape.corner.large |
| `md.comp.menus.menu-item.height` | 44px |
| `md.comp.menus.horizontal.menu-item.focused.shape` | md.sys.shape.corner.medium |
| `md.comp.menus.horizontal.container.shape` | md.sys.shape.corner.full |
| `md.comp.menus.horizontal.menu-item.hovered.shape` | md.sys.shape.corner.medium |
| `md.comp.menus.horizontal.menu-item.pressed.shape` | md.sys.shape.corner.medium |
| `md.comp.menus.menu-item.trailing-space` | md.sys.measurement.space200 |
| `md.comp.menus.menu-item.leading-space` | md.sys.measurement.space200 |
| `md.comp.menus.menu-item.trailing-icon.size` | 20px |
| `md.comp.menus.menu-item.top-space` | md.sys.measurement.space100 |
| `md.comp.menus.menu-item.between-space` | md.sys.measurement.space150 |
| `md.comp.menus.container.elevation` | md.sys.elevation.level2 |
| `md.comp.menus.menu-item.bottom-space` | md.sys.measurement.space100 |
| `md.comp.menus.group.padding` | md.sys.measurement.space25 |
| `md.comp.menus.menu-item.leading-icon.size` | 20px |
| `md.comp.menus.gap` | md.sys.measurement.space25 |
| `md.comp.menus.horizontal.icon-only.gap` | md.sys.measurement.space50 |
| `md.comp.menus.menu-item.last-child.inner-corner.corner-size` | md.sys.shape.corner.extra-small |
| `md.comp.menus.menu-item.first-child.shape` | md.sys.shape.corner.medium |
| `md.comp.menus.menu-item.first-child.inner-corner.corner-size` | md.sys.shape.corner.extra-small |
| `md.comp.menus.menu-item.last-child.shape` | md.sys.shape.corner.medium |
| `md.comp.menus.menu-item.shape` | md.sys.shape.corner.extra-small |
| `md.comp.menus.inactive.container.shape` | md.sys.shape.corner.small |
| `md.comp.menus.group.shape` | md.sys.shape.corner.small |
| `md.comp.menus.horizontal.menu-item.leading-space` | md.sys.measurement.space150 |
| `md.comp.menus.menu-item.trailing-supporting-text.weight` | md.sys.typescale.label-large.weight |
| `md.comp.menus.menu-item.trailing-supporting-text.tracking` | md.sys.typescale.label-large.tracking |
| `md.comp.menus.menu-item.trailing-supporting-text.size` | md.sys.typescale.label-large.size |
| `md.comp.menus.menu-item.trailing-supporting-text.line-height` | md.sys.typescale.label-large.line-height |
| `md.comp.menus.menu-item.trailing-supporting-text.font` | md.sys.typescale.label-large.font |
| `md.comp.menus.menu-item.supporting-text.weight` | md.sys.typescale.body-small.weight |
| `md.comp.menus.menu-item.supporting-text.tracking` | md.sys.typescale.body-small.tracking |
| `md.comp.menus.menu-item.supporting-text.line-height` | md.sys.typescale.body-small.line-height |
| `md.comp.menus.menu-item.supporting-text.size` | md.sys.typescale.body-small.size |
| `md.comp.menus.menu-item.supporting-text.font` | md.sys.typescale.body-small.font |
| `md.comp.menus.menu-item.label-text.weight` | md.sys.typescale.label-large.weight |
| `md.comp.menus.menu-item.label-text.tracking` | md.sys.typescale.label-large.tracking |
| `md.comp.menus.menu-item.label-text.size` | md.sys.typescale.label-large.size |
| `md.comp.menus.menu-item.label-text.line-height` | md.sys.typescale.label-large.line-height |
| `md.comp.menus.menu-item.label-text.font` | md.sys.typescale.label-large.font |
| `md.comp.menus.menu-item.focus.indicator.outline.offset` | md.sys.state.focus-indicator.inner-offset |
| `md.comp.menus.menu-item.focus.indicator.thickness` | md.sys.state.focus-indicator.thickness |
| `md.comp.menus.menu-item.focus.indicator.color` | md.sys.color.secondary |
| `md.comp.menus.menu-item.selected.shape` | md.sys.shape.corner.medium |
| `md.comp.menus.horizontal.icon-only.menu-item.bottom-space` | md.sys.measurement.space200 |
| `md.comp.menus.horizontal.icon-only.menu-item.top-space` | md.sys.measurement.space200 |
| `md.comp.menus.horizontal.icon-only.menu-item.trailing-space` | md.sys.measurement.space200 |
| `md.comp.menus.horizontal.icon-only.menu-item.leading-space` | md.sys.measurement.space200 |
| `md.comp.menus.horizontal.menu-item.bottom-space` | md.sys.measurement.space75 |
| `md.comp.menus.horizontal.menu-item.top-space` | md.sys.measurement.space75 |
| `md.comp.menus.horizontal.menu-item.between-space` | md.sys.measurement.space150 |
| `md.comp.menus.horizontal.menu-item.trailing-space` | md.sys.measurement.space150 |
| `md.comp.menus.horizontal.container.bottom-space` | md.sys.measurement.space100 |
| `md.comp.menus.horizontal.container.top-space` | md.sys.measurement.space100 |
| `md.comp.menus.container.shape` | md.sys.shape.corner.large |
| `md.comp.menus.horizontal.menu-item.selected.pressed.shape` | md.sys.shape.corner.full |
| `md.comp.menus.horizontal.menu-item.selected.focused.shape` | md.sys.shape.corner.full |
| `md.comp.menus.horizontal.menu-item.selected.hovered.shape` | md.sys.shape.corner.full |
| `md.comp.menus.horizontal.icon-only.menu-item.selected.shape` | md.sys.shape.corner.full |

**Menus - Color - Vibrant** (`md.comp.menus.vibrant`)

| Token | Value |
| --- | --- |
| `md.comp.menus.vibrant.menu-item.supporting-text.color` | md.sys.color.on-tertiary-container |
| `md.comp.menus.vibrant.section-label-text.color` | md.sys.color.on-tertiary-container |
| `md.comp.menus.vibrant.menu-item.trailing-supporting-text.color` | md.sys.color.on-tertiary-container |
| `md.comp.menus.vibrant.icon-button.icon.color` | md.sys.color.on-tertiary-container |
| `md.comp.menus.vibrant.menu-item.leading-icon.color` | md.sys.color.on-tertiary-container |
| `md.comp.menus.vibrant.menu-item.label-text.color` | md.sys.color.on-tertiary-container |
| `md.comp.menus.vibrant.menu-item.trailing-icon.color` | md.sys.color.on-tertiary-container |
| `md.comp.menus.vibrant.icon-button.container.color` | md.sys.color.tertiary-container |
| `md.comp.menus.vibrant.container.color` | md.sys.color.tertiary-container |
| `md.comp.menus.vibrant.menu-item.color` | md.sys.color.tertiary-container |
| `md.comp.menus.vibrant.menu-item.selected.container.color` | md.sys.color.tertiary |
| `md.comp.menus.vibrant.menu-item.selected.pressed.label-text.color` | md.sys.color.on-tertiary |
| `md.comp.menus.vibrant.menu-item.selected.pressed.state-layer.opacity` | md.sys.state.pressed.state-layer-opacity |
| `md.comp.menus.vibrant.menu-item.selected.pressed.state-layer.color` | md.sys.color.on-tertiary |
| `md.comp.menus.vibrant.menu-item.selected.focused.state-layer.opacity` | md.sys.state.focus.state-layer-opacity |
| `md.comp.menus.vibrant.menu-item.selected.focused.label-text.color` | md.sys.color.on-tertiary |
| `md.comp.menus.vibrant.menu-item.selected.focused.state-layer.color` | md.sys.color.on-tertiary |
| `md.comp.menus.vibrant.menu-item.selected.hovered.state-layer.opacity` | md.sys.state.hover.state-layer-opacity |
| `md.comp.menus.vibrant.menu-item.selected.hovered.label-text.color` | md.sys.color.on-tertiary |
| `md.comp.menus.vibrant.menu-item.selected.hovered.state-layer.color` | md.sys.color.on-tertiary |
| `md.comp.menus.vibrant.menu-item.selected.disabled.label-text.opacity` | 0.38 |
| `md.comp.menus.vibrant.menu-item.selected.disabled.supporting-text.opacity` | 0.38 |
| `md.comp.menus.vibrant.menu-item.selected.disabled.trailing-supporting-text.opacity` | 0.38 |
| `md.comp.menus.vibrant.menu-item.selected.disabled.leading-icon.opacity` | 0.38 |
| `md.comp.menus.vibrant.menu-item.selected.disabled.trailing-icon.opacity` | 0.38 |
| `md.comp.menus.vibrant.icon-button.selected.disabled.icon.color` | md.sys.color.on-tertiary |
| `md.comp.menus.vibrant.icon-button.selected.icon.color` | md.sys.color.on-tertiary |
| `md.comp.menus.vibrant.icon-button.selected.container.color` | md.sys.color.tertiary |
| `md.comp.menus.vibrant.menu-item.selected.trailing-icon.color` | md.sys.color.on-tertiary |
| `md.comp.menus.vibrant.menu-item.selected.leading-icon.color` | md.sys.color.on-tertiary |
| `md.comp.menus.vibrant.menu-item.selected.label-text.color` | md.sys.color.on-tertiary |
| `md.comp.menus.vibrant.menu-item.selected.trailing-supporting-text.color` | md.sys.color.on-tertiary |
| `md.comp.menus.vibrant.menu-item.selected.supporting-text.color` | md.sys.color.on-tertiary |
| `md.comp.menus.vibrant.menu-item.active.state-layer.opacity` | md.sys.state.hover.state-layer-opacity |
| `md.comp.menus.vibrant.menu-item.active.state-layer.color` | md.sys.color.on-tertiary-container |
| `md.comp.menus.vibrant.menu-item.pressed.state-layer.opacity` | md.sys.state.pressed.state-layer-opacity |
| `md.comp.menus.vibrant.icon-button.pressed.state-layer.color` | md.sys.color.on-tertiary-container |
| `md.comp.menus.vibrant.menu-item.pressed.trailing-icon.color` | md.sys.color.tertiary |
| `md.comp.menus.vibrant.menu-item.pressed.leading-icon.color` | md.sys.color.tertiary |
| `md.comp.menus.vibrant.menu-item.pressed.trailing-supporting-text.color` | md.sys.color.on-tertiary-container |
| `md.comp.menus.vibrant.menu-item.pressed.supporting-text.color` | md.sys.color.on-tertiary-container |
| `md.comp.menus.vibrant.menu-item.pressed.label-text.color` | md.sys.color.on-tertiary-container |
| `md.comp.menus.vibrant.menu-item.pressed.state-layer.color` | md.sys.color.on-tertiary-container |
| `md.comp.menus.vibrant.menu-item.focused.state-layer.opacity` | md.sys.state.focus.state-layer-opacity |
| `md.comp.menus.vibrant.menu-item.hovered.state-layer.opacity` | md.sys.state.hover.state-layer-opacity |
| `md.comp.menus.vibrant.icon-button.focused.state-layer.color` | md.sys.color.on-tertiary-container |
| `md.comp.menus.vibrant.menu-item.focused.trailing-icon.color` | md.sys.color.tertiary |
| `md.comp.menus.vibrant.menu-item.focused.leading-icon.color` | md.sys.color.tertiary |
| `md.comp.menus.vibrant.menu-item.focused.trailing-supporting-text.color` | md.sys.color.on-tertiary-container |
| `md.comp.menus.vibrant.menu-item.focused.supporting-text.color` | md.sys.color.on-tertiary-container |
| `md.comp.menus.vibrant.menu-item.focused.label-text.color` | md.sys.color.on-tertiary-container |
| `md.comp.menus.vibrant.menu-item.focused.state-layer.color` | md.sys.color.on-tertiary-container |
| `md.comp.menus.vibrant.icon-button.hovered.state-layer.color` | md.sys.color.on-tertiary-container |
| `md.comp.menus.vibrant.menu-item.hovered.trailing-icon.color` | md.sys.color.tertiary |
| `md.comp.menus.vibrant.menu-item.hovered.leading-icon.color` | md.sys.color.tertiary |
| `md.comp.menus.vibrant.menu-item.hovered.trailing-supporting-text.color` | md.sys.color.on-tertiary-container |
| `md.comp.menus.vibrant.menu-item.hovered.supporting-text.color` | md.sys.color.on-tertiary-container |
| `md.comp.menus.vibrant.menu-item.hovered.label-text.color` | md.sys.color.on-tertiary-container |
| `md.comp.menus.vibrant.menu-item.hovered.state-layer.color` | md.sys.color.on-tertiary-container |
| `md.comp.menus.vibrant.menu-item.disabled.trailing-icon.opacity` | 0.38 |
| `md.comp.menus.vibrant.menu-item.disabled.leading-icon.opacity` | 0.38 |
| `md.comp.menus.vibrant.menu-item.disabled.trailing-supporting-text.opacity` | 0.38 |
| `md.comp.menus.vibrant.menu-item.disabled.supporting-text.opacity` | 0.38 |
| `md.comp.menus.vibrant.menu-item.disabled.label-text.opacity` | 0.38 |
| `md.comp.menus.vibrant.icon-button.disabled.icon.color` | md.sys.color.on-tertiary-container |
| `md.comp.menus.vibrant.menu-item.disabled.trailing-icon.color` | md.sys.color.on-tertiary-container |
| `md.comp.menus.vibrant.menu-item.disabled.leading-icon.color` | md.sys.color.on-tertiary-container |
| `md.comp.menus.vibrant.menu-item.disabled.trailing-supporting-text.color` | md.sys.color.on-tertiary-container |
| `md.comp.menus.vibrant.menu-item.disabled.supporting-text.color` | md.sys.color.on-tertiary-container |
| `md.comp.menus.vibrant.menu-item.disabled.label-text.color` | md.sys.color.on-tertiary-container |

**Menus - Color - Standard** (`md.comp.menus.standard`)

| Token | Value |
| --- | --- |
| `md.comp.menus.standard.menu-item.container.color` | md.sys.color.surface-container-low |
| `md.comp.menus.standard.section-label-text.color` | md.sys.color.on-surface-variant |
| `md.comp.menus.standard.icon-button.selected.pressed.state-layer.color` | md.sys.color.on-tertiary-container |
| `md.comp.menus.standard.menu-item.active.state-layer.opacity` | md.sys.state.hover.state-layer-opacity |
| `md.comp.menus.standard.menu-item.active.state-layer.color` | md.sys.color.on-surface |
| `md.comp.menus.standard.menu-item.focused.leading-icon.color` | md.sys.color.on-surface-variant |
| `md.comp.menus.standard.menu-item.disabled.leading-icon.color` | md.sys.color.on-surface |
| `md.comp.menus.standard.menu-item.selected.focused.state-layer.color` | md.sys.color.on-tertiary-container |
| `md.comp.menus.standard.menu-item.selected.focused.state-layer.opacity` | md.sys.state.focus.state-layer-opacity |
| `md.comp.menus.standard.menu-item.selected.focused.label-text.color` | md.sys.color.on-tertiary-container |
| `md.comp.menus.standard.menu-item.selected.focused.supporting-text.color` | md.sys.color.on-tertiary-container |
| `md.comp.menus.standard.menu-item.selected.focused.trailing-supporting-text.color` | md.sys.color.on-tertiary-container |
| `md.comp.menus.standard.menu-item.selected.focused.leading-icon.color` | md.sys.color.on-tertiary-container |
| `md.comp.menus.standard.menu-item.selected.focused.trailing-icon.color` | md.sys.color.on-tertiary-container |
| `md.comp.menus.standard.menu-item.selected.pressed.state-layer.color` | md.sys.color.on-tertiary-container |
| `md.comp.menus.standard.menu-item.selected.pressed.state-layer.opacity` | md.sys.state.pressed.state-layer-opacity |
| `md.comp.menus.standard.menu-item.selected.pressed.supporting-text.color` | md.sys.color.on-tertiary-container |
| `md.comp.menus.standard.menu-item.selected.pressed.leading-icon.color` | md.sys.color.on-tertiary-container |
| `md.comp.menus.standard.menu-item.selected.pressed.label-text.color` | md.sys.color.on-tertiary-container |
| `md.comp.menus.standard.menu-item.selected.pressed.trailing-supporting-text.color` | md.sys.color.on-tertiary-container |
| `md.comp.menus.standard.menu-item.selected.pressed.trailing-icon.color` | md.sys.color.on-tertiary-container |
| `md.comp.menus.standard.menu-item.selected.hovered.state-layer.color` | md.sys.color.on-tertiary-container |
| `md.comp.menus.standard.menu-item.selected.hovered.state-layer.opacity` | md.sys.state.hover.state-layer-opacity |
| `md.comp.menus.standard.menu-item.selected.hovered.label-text.color` | md.sys.color.on-tertiary-container |
| `md.comp.menus.standard.menu-item.selected.hovered.supporting-text.color` | md.sys.color.on-tertiary-container |
| `md.comp.menus.standard.menu-item.selected.hovered.trailing-supporting-text.color` | md.sys.color.on-tertiary-container |
| `md.comp.menus.standard.menu-item.selected.hovered.leading-icon.color` | md.sys.color.on-tertiary-container |
| `md.comp.menus.standard.menu-item.selected.hovered.trailing-icon.color` | md.sys.color.on-tertiary-container |
| `md.comp.menus.standard.menu-item.selected.disabled.container.color` | md.sys.color.tertiary-container |
| `md.comp.menus.standard.menu-item.selected.disabled.container.opacity` | 0.38 |
| `md.comp.menus.standard.menu-item.selected.disabled.label-text.color` | md.sys.color.on-tertiary-container |
| `md.comp.menus.standard.menu-item.selected.disabled.label-text.opacity` | 0.38 |
| `md.comp.menus.standard.menu-item.selected.disabled.leading-icon.color` | md.sys.color.on-tertiary-container |
| `md.comp.menus.standard.menu-item.selected.disabled.leading-icon.opacity` | 0.38 |
| `md.comp.menus.standard.menu-item.selected.disabled.trailing-icon.opacity` | 0.38 |
| `md.comp.menus.standard.menu-item.selected.disabled.trailing-icon.color` | md.sys.color.on-tertiary-container |
| `md.comp.menus.standard.menu-item.selected.disabled.trailing-supporting-text.color` | md.sys.color.on-tertiary-container |
| `md.comp.menus.standard.menu-item.selected.container.color` | md.sys.color.tertiary-container |
| `md.comp.menus.standard.menu-item.selected.label-text.color` | md.sys.color.on-tertiary-container |
| `md.comp.menus.standard.menu-item.selected.supporting-text.color` | md.sys.color.on-tertiary-container |
| `md.comp.menus.standard.menu-item.selected.leading-icon.color` | md.sys.color.on-tertiary-container |
| `md.comp.menus.standard.menu-item.selected.trailing-icon.color` | md.sys.color.on-tertiary-container |
| `md.comp.menus.standard.menu-item.selected.trailing-supporting-text.color` | md.sys.color.on-tertiary-container |
| `md.comp.menus.standard.menu-item.pressed.state-layer.color` | md.sys.color.on-surface |
| `md.comp.menus.standard.menu-item.pressed.state-layer.opacity` | md.sys.state.pressed.state-layer-opacity |
| `md.comp.menus.standard.menu-item.pressed.label-text.color` | md.sys.color.on-surface |
| `md.comp.menus.standard.menu-item.pressed.leading-icon.color` | md.sys.color.on-surface-variant |
| `md.comp.menus.standard.menu-item.pressed.trailing-icon.color` | md.sys.color.on-surface-variant |
| `md.comp.menus.standard.menu-item.focused.state-layer.color` | md.sys.color.on-surface |
| `md.comp.menus.standard.menu-item.focused.state-layer.opacity` | md.sys.state.focus.state-layer-opacity |
| `md.comp.menus.standard.menu-item.focused.label-text.color` | md.sys.color.on-surface |
| `md.comp.menus.standard.menu-item.focused.trailing-icon.color` | md.sys.color.on-surface-variant |
| `md.comp.menus.standard.menu-item.hovered.state-layer.color` | md.sys.color.on-surface |
| `md.comp.menus.standard.menu-item.hovered.state-layer.opacity` | md.sys.state.hover.state-layer-opacity |
| `md.comp.menus.standard.menu-item.hovered.label-text.color` | md.sys.color.on-surface |
| `md.comp.menus.standard.menu-item.hovered.leading-icon.color` | md.sys.color.on-surface-variant |
| `md.comp.menus.standard.menu-item.hovered.trailing-icon.color` | md.sys.color.on-surface-variant |
| `md.comp.menus.standard.menu-item.disabled.trailing-icon.opacity` | 0.38 |
| `md.comp.menus.standard.menu-item.disabled.trailing-icon.color` | md.sys.color.on-surface |
| `md.comp.menus.standard.menu-item.disabled.leading-icon.opacity` | 0.38 |
| `md.comp.menus.standard.menu-item.disabled.trailing-supporting-text.opacity` | 0.38 |
| `md.comp.menus.standard.menu-item.disabled.supporting-text.color` | md.sys.color.on-surface |
| `md.comp.menus.standard.menu-item.disabled.trailing-supporting-text.color` | md.sys.color.on-surface |
| `md.comp.menus.standard.menu-item.disabled.supporting-text.opacity` | 0.38 |
| `md.comp.menus.standard.menu-item.disabled.label-text.opacity` | 0.38 |
| `md.comp.menus.standard.menu-item.disabled.label-text.color` | md.sys.color.on-surface |
| `md.comp.menus.standard.menu-item.trailing-supporting-text.color` | md.sys.color.on-surface-variant |
| `md.comp.menus.standard.menu-item.trailing-icon.color` | md.sys.color.on-surface-variant |
| `md.comp.menus.standard.menu-item.leading-icon.color` | md.sys.color.on-surface-variant |
| `md.comp.menus.standard.menu-item.supporting-text.color` | md.sys.color.on-surface-variant |
| `md.comp.menus.standard.menu-item.label-text.color` | md.sys.color.on-surface |
| `md.comp.menus.standard.icon-button.selected.focused.state-layer.color` | md.sys.color.on-tertiary-container |
| `md.comp.menus.standard.icon-button.selected.hovered.state-layer.color` | md.sys.color.on-tertiary-container |
| `md.comp.menus.standard.icon-button.disabled.icon.color` | md.sys.color.on-tertiary-container |
| `md.comp.menus.standard.icon-button.selected.icon.color` | md.sys.color.on-tertiary-container |
| `md.comp.menus.standard.icon-button.selected.container.color` | md.sys.color.tertiary-container |
| `md.comp.menus.standard.icon-button.focused.state-layer.color` | md.sys.color.on-surface |
| `md.comp.menus.standard.icon-button.pressed.state-layer.color` | md.sys.color.on-surface |
| `md.comp.menus.standard.icon-button.hovered.state-layer.color` | md.sys.color.on-surface |
| `md.comp.menus.standard.disabled.icon-button.icon.color` | md.sys.color.on-surface |
| `md.comp.menus.standard.icon-button.icon.color` | md.sys.color.on-surface-variant |
| `md.comp.menus.standard.icon-button.container.color` | md.sys.color.surface-container-low |
| `md.comp.menus.standard.container.shadow-color` | md.sys.color.shadow |
| `md.comp.menus.standard.container.color` | md.sys.color.surface-container-low |
<!-- /m3-spec:tokens -->

### Anatomy

#### Vertical menus

![A diagram of a vertical menu.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmhp4i2in-05-3P.png?alt=media>) — size not given, `just m3-spec-images components/menus` → `.m3-spec-cache/images/components/menus/specs-3.png`

1. Menu item
2. Leading icon (optional)
3. Menu item text
4. Trailing icon (optional)
5. Badge (optional)
6. Trailing text (optional)
7. Container
8. Supporting text (optional)
9. Label text (optional)
10. Gap (optional)
11. Divider (optional)

### Color

Color values are implemented through [design tokens](../foundations/design-tokens.md#overview). For designers, this means working with color values that correspond with tokens. In implementation, a color value will be a token that references a value. [Learn more about design tokens](../foundations/design-tokens.md#overview)

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Menus have two color mappings:

- Standard: Surface-based
- Vibrant: Tertiary-based

These mappings provide options for lower or higher visual emphasis. Vibrant menus are more prominent so should be used sparingly.

<!-- m3-spec:cell {"share":2} -->

![2 vertical menus: 1 with lower visual emphasis, and 1 vibrant menu with bold shades.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmhp4jv7k-07-3P.png?alt=media>) — size not given, `just m3-spec-images components/menus` → `.m3-spec-cache/images/components/menus/specs-4.png`

1. Standard color scheme
2. Vibrant color scheme

<!-- /m3-spec:row -->

#### Standard colors

![2 vertical menus with standard color roles mapped to 11 elements.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmhp4r65m-08-3P.png?alt=media>) — size not given, `just m3-spec-images components/menus` → `.m3-spec-cache/images/components/menus/specs-5.png`

Vertical menus color roles used for light and dark themes:

1. On surface variant
2. On surface
3. On surface (state layer)
4. Surface container low
5. On surface variant
6. On surface variant
7. Tertiary container (selected)
8. On tertiary container (selected)
9. On surface variant
10. On surface variant
11. On tertiary container (selected)

#### Vibrant colors

![2 vertical menus with vibrant color roles mapped to 11 elements.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmhp4scno-10-3P.png?alt=media>) — size not given, `just m3-spec-images components/menus` → `.m3-spec-cache/images/components/menus/specs-6.png`

Vertical menus color roles used for light and dark themes:

1. On tertiary container
2. On tertiary container
3. On tertiary container (state layer)
4. Tertiary container
5. On tertiary container
6. On tertiary container
7. Tertiary (selected)
8. On tertiary (selected)
9. On tertiary container
10. On tertiary container
11. On tertiary (selected)

### States

[States](../foundations/interaction/states.md#overview) are visual representations used to communicate the status of a component or an interactive element. [More on interaction states](../foundations/interaction/states.md#overview)  
Shape morphing in vertical menus creates an expressive active state. As focus moves between submenus, the corner shape changes to highlight the active menu. [More on menu focus](menus.md#guidelines)

![6 vertical menu states in light and dark themes.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmhp4upew-14-3P.png?alt=media>) — size not given, `just m3-spec-images components/menus` → `.m3-spec-cache/images/components/menus/specs-7.png`

1. Enabled
2. Disabled
3. Hovered
4. Focused
5. Pressed
6. Active (main menu reveals submenu)

### Measurements

![Vertical menu marked with spacing and padding measurements.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmi5nwcqt-17-3P.png?alt=media>) — 2048×832, `just m3-spec-images components/menus` → `.m3-spec-cache/images/components/menus/specs-8.png`

Vertical menu padding and size measurements

## Guidelines

Video: 2 vertical menus, 1 with vibrant colors, 1 with standard colors and grouped items. — size not given, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmhlk1jwz-GM3_Menus_Guidelines%2001_IA_v01.mp4?alt=media>

A menu in the **vibrant** color style is more expressive, and one with **standard** colors is more utilitarian

### Usage

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Use a menu to show a temporary set of actions. To show actions on screen at all times, use a [toolbar](toolbars.md#overview) instead.

A menu takes up less space than a set of [radio buttons](radio-button.md#overview) or [chips](chips.md#overview).

#### Color options

Menus have two color mappings:

- Standard: Surface-based, lower visual emphasis
- Vibrant: Tertiary-based, higher visual emphasis

Vibrant menus are more prominent, and should be used sparingly.

<!-- m3-spec:cell {"share":2} -->

![Menu shows item “Line spacing” opening a submenu. In the second menu, “Custom 1.2” is selected with vibrant color.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmi5nyyrq-02.png?alt=media>) — 1352×1320, `just m3-spec-images components/menus` → `.m3-spec-cache/images/components/menus/guidelines-1.png`

On web, menus can open submenus

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Opening menus

Menus temporarily appear in front of all other permanent UI elements.

A menu should open when a person:

- Selects an element, such as an icon, [button](buttons.md#overview), or text field
- Performs a specific action to trigger the menu, like right-click or press-and-hold

Use menus in situations that need extra actions, like:

- Overflow menus
- Text field dropdown menus
- Select menus
- Context menus

<!-- m3-spec:cell {"share":2} -->

![A grouped menu with Undo, Redo, Cut, Copy, and Paste options appear over highlighted text in an ebook.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmhlkhju5-04.png?alt=media>) — 1352×790, `just m3-spec-images components/menus` → `.m3-spec-cache/images/components/menus/guidelines-2.png`

Menus appear in front of all other UI elements

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Menu groups

Vertical menu items can be grouped by adding a divider or small gap. Use groups to bundle similar actions together.

[Gaps and dividers guidelines](menus.md#guidelines)

<!-- m3-spec:cell {"share":2} -->

![2 vertical menus: a standard menu with no gap and a grouped menu with 1 gap.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmi5o0xc8-05.png?alt=media>) — 1352×696, `just m3-spec-images components/menus` → `.m3-spec-cache/images/components/menus/guidelines-3.png`

Menu items can be grouped to be more scannable:

1. Standard vertical menu
2. Grouped vertical menu

<!-- /m3-spec:row -->

#### Context menus

Context menus provide a list of additional actions a person can take on an item. A secondary click, like a right-click on a mouse or a two-finger tap on a trackpad, opens a context menu.

![A context menu pops up from a newspaper link. The menu items are: Open in new window, Save link as, Copy address, and Inspect.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmhlkwxab-06.png?alt=media>) — size not given, `just m3-spec-images components/menus` → `.m3-spec-cache/images/components/menus/guidelines-4.png`

A context menu appears when right clicking with a mouse or trackpad. It can reveal key actions related to the associated content.

### Anatomy

![Diagram outlining 11 elements of a menu’s anatomy.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmigxx4lp-07.png?alt=media>) — 2048×998, `just m3-spec-images components/menus` → `.m3-spec-cache/images/components/menus/guidelines-5.png`

1. Menu item
2. Leading icon (optional)
3. Menu item text
4. Trailing icon (optional)
5. Badge (optional)
6. Trailing text (optional)
7. Container
8. Supporting text (optional)
9. Label text (optional)
10. Gap (optional)
11. Divider (optional)

#### Menu items

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Menu items can include label text, leading icons, trailing icons, and keyboard commands.

When a menu item can only be used under specific conditions, it should appear [disabled](../foundations/interaction/states.md#applying-states) rather than be removed.

<!-- m3-spec:cell {"share":2} -->

![Menu shows 1 item that’s disabled, “Redo”. The text color of the disabled item is lighter than the active items.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmhll6qil-08.png?alt=media>) — size not given, `just m3-spec-images components/menus` → `.m3-spec-cache/images/components/menus/guidelines-6.png`

The **Redo** action is disabled when that action isn’t available

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Gaps & dividers (optional)

Gaps and dividers can be used to separate and group menu items.

**Gaps**

Use a gap to visually divide menu items into distinct groups. Gaps are more expressive than dividers and make the relationship between items clear.

- Avoid changing the size of the gap
- Limit the number of gaps in a menu to one or two
- Don’t use gaps in scrollable menus

<!-- m3-spec:cell {"share":2} -->

![2 vertical menus with 5 items. A gap separates items into a group of 3 and group of 2.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmi5o2orv-09.png?alt=media>) — 1352×716, `just m3-spec-images components/menus` → `.m3-spec-cache/images/components/menus/guidelines-7.png`

Gaps separate menu items using expressive shapes

<!-- /m3-spec:row -->

> **Note:** Gaps are not currently available on web

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

**Dividers**

Dividers create a more subtle separation between items. Use a divider for:

- Scrollable menus
- Text fields with a dropdown menu, where a grouped treatment isn’t appropriate

On web, use a divider to separate menu items.

<!-- m3-spec:cell {"share":2} -->

![A menu on a web interface with items separated by a divider line.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmigxyr8q-10.png?alt=media>) — 1352×600, `just m3-spec-images components/menus` → `.m3-spec-cache/images/components/menus/guidelines-8.png`

Dividers separate menu items in baseline menus and on web

<!-- /m3-spec:row -->

### Flexibility & slots

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Menus have custom slots that support more flexible item layouts.

When creating a complicated menu, think of the menu item as a container with a swappable slot.

Slots work best with simple content such as:

- Images
- Progress indicators
- Color swatches

<!-- m3-spec:cell {"share":2} -->

![A menu showing an undefined slot that could be used for a different element, such as an image.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmhllndkg-11.png?alt=media>) — size not given, `just m3-spec-images components/menus` → `.m3-spec-cache/images/components/menus/guidelines-9.png`

Slots can appear anywhere in a menu

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

**Slot accessibility**  
Use caution when adding slots to menus:

- Make sure the menu remains accessible
- Elements must follow the rules and interaction patterns of the menu component
- Keep the same menu item padding
- Targets should be 48x48dp or larger

Don't add buttons, switches, or other direct actions into the menu item. Nested elements should only perform one action. Adding multiple actions can break keyboard navigation and screen reader functionality.

[More on required accessibility guidelines](menus.md#accessibility)

<!-- m3-spec:cell {"share":2} -->

![1 diagram and 1 menu showing icons in each item’s leading slot.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmhllqs3p-12-alt.png?alt=media>) — size not given, `just m3-spec-images components/menus` → `.m3-spec-cache/images/components/menus/guidelines-10.png`

**Caution**

Reserve the use of slots for use cases that maintain the menu’s accessibility and functionality

<!-- /m3-spec:row -->

### Placement

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

A menu is positioned relative to the window edge. It typically appears below, next to, or in front of the element that generates it.

If a menu is in a position to be cut off, it should automatically reposition to appear to the left, right, or above the element that generates it.

<!-- m3-spec:cell {"share":2} -->

![6 abstract shapes showing how a menu can extend from the edge of the screen.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmhllv77j-13.png?alt=media>) — size not given, `just m3-spec-images components/menus` → `.m3-spec-cache/images/components/menus/guidelines-11.png`

Menus can appear around or in front of the element that opened them

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Submenus

Submenus should open next to the parent menu item without overlapping it.

Submenus are best used on large screens where there's space. [See adaptive guidance](menus.md#guidelines) for alternatives on mobile.

<!-- m3-spec:cell {"share":2} -->

![A submenu opens to the right of its parent menu item, and doesn’t cover it. A selected submenu item includes a checkmark and vibrant highlight.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmhlm1f1q-15.png?alt=media>) — size not given, `just m3-spec-images components/menus` → `.m3-spec-cache/images/components/menus/guidelines-12.png`

Position submenus to the side of the parent item

<!-- /m3-spec:row -->

> **Note:** Submenus are not currently available on Jetpack Compose

### Adaptive design

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Compact breakpoints

Consider adapting menus into [bottom sheets](bottom-sheets.md#overview) on small screens. They have more space to display additional items and longer labels.

<!-- m3-spec:cell {"share":2} -->

![A bottom sheet shows longer labels and improved readability on a compact window.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmhlm7yx1-16.png?alt=media>) — 1352×748, `just m3-spec-images components/menus` → `.m3-spec-cache/images/components/menus/guidelines-13.png`

A bottom sheet can replace a menu on smaller screens

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Other breakpoints

On [medium](../foundations/layout/breakpoints.md#medium) and [expanded](../foundations/layout/breakpoints.md#expanded) windows, menus are most effective as they appear in context with the content. On larger screens, menus can also display more items, and can use submenus to organize complex sets of options.

<!-- m3-spec:cell {"share":2} -->

![A menu with vibrant color on a mid-size screen, with the same elements as a bottom sheet.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmhlmbxni-17.png?alt=media>) — 1352×600, `just m3-spec-images components/menus` → `.m3-spec-cache/images/components/menus/guidelines-14.png`

On large screens, a menu is often more appropriate than a bottom sheet

<!-- /m3-spec:row -->

### Behavior

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Appearing

A menu can appear when a person interacts with an element on the page, like a button, text field, filter chip, or highlighted text.

A menu’s position on screen affects where and how it appears. If opened at the top of the screen, it expands downwards to avoid being cropped.

<!-- m3-spec:cell {"share":2} -->

Video: A menu activated at the top of the screen expands downwards, then a menu opened at the bottom of the screen expands upward. — 1352×2044, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmhln3y77-GM3_Menus_Guidelines%2018_IA_v02.mp4?alt=media>

Menus at different positions on a screen open in different directions, adapting to the available space

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Video: A menu expands downward from the top of the screen, appearing below a split button. — size not given, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmhln8qym-GM3_Menus_Guidelines%2019_IA_v01.mp4?alt=media>

A menu can open from a split button

<!-- m3-spec:cell {"share":1} -->

Video: A menu expands both above and below a line of selected text, separated by a gap. — size not given, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmhlna20p-GM3_Menus_Guidelines%2020_IA_v02.mp4?alt=media>

A menu can appear in context, like next to highlighted text or a selected image

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Video: Selecting the “Phone type” text field reveals a menu with multiple options: Business, Mobile (selected), and Home. — size not given, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmhlnd4tn-GM3_Menus_Guidelines%2021_IA_v01.mp4?alt=media>

A menu can open from a text field

<!-- m3-spec:cell {"share":1} -->

Video: A filter chip for “Cycling” in a map UI reveals more menus items: Running, Walking, and Hiking. — size not given, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmhlnelhq-GM3_Menus_Guidelines%2022_IA_v02.mp4?alt=media>

A menu can open from a filter chip

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

**Motion**

Menus use an enter and exit transition. This animation creates a relationship between the menu and the element that generates it.

When a menu expands, the trigger element becomes pressed. When an item is selected, a ripple appears on touch.

<!-- m3-spec:cell {"share":2} -->

Video: An animation for entering a new contact’s address. The state selection menu expands and the state California is selected. — size not given, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmhlnmpgd-GM3_Menus_Guidelines%2024_IA_v02.mp4?alt=media>

A menu expands when opened, and has a ripple when an item is selected

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

In dense products, such as on desktop, menus can open instantly to reduce motion.

<!-- m3-spec:cell {"share":2} -->

Video: A menu for changing a font type opens instantly on a desktop UI. — 1352×1156, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmhlnu8z2-GM3_Menus_Guidelines%2023_IA_v01.mp4?alt=media>

Desktop menus can open instantly

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Searching and filtering

A menu can be paired with a text field to help people choose the right option. This pattern is also known as a combo box or autocomplete.  
As text is entered, the list highlights the nearest matching value, or filters to the items matching the input.  
[More on this pattern at the W3C](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/)

<!-- m3-spec:cell {"share":2} -->

Video: An animation showing a text field being typed into. As text is added, the list of menu items below filters down to show only matching options. — 1352×1000, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmufvcs9i-Baseline%20%20-%20ComboBox%20-%20Guidelines%2013%20-%20IA%20-V01%20(1).mp4?alt=media>

As a person types in the text field, the menu options filter to match the input

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Scrolling

Menus can scroll when all menu items can’t display at once. In this state, menus show a persistent scrollbar.

Don’t use gaps if a menu scrolls; this is currently unsupported.

<!-- m3-spec:cell {"share":2} -->

Video: A font menu on a document shows a scrollbar to access font options not currently visible. — size not given, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmhloe6n0-GM3_Menus_Guidelines%2027_IA_v01.mp4?alt=media>

When content is scrollable, menus display scrollbars

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Selecting

When a menu is opened, the corresponding [button](buttons.md#overview) or [icon button](icon-buttons.md#overview) should remain the same visually, with the addition of a pressed state.

This should happen even when opening from a keyboard shortcut.

<!-- m3-spec:cell {"share":2} -->

![The overflow icon remains the same, even after the menu is opened.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmhlohkz8-28.png?alt=media>) — 1352×820, `just m3-spec-images components/menus` → `.m3-spec-cache/images/components/menus/guidelines-15.png`

Tapping the icon triggers a menu. Choosing a menu option doesn’t change the icon generating the menu.

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Single- and multi-select menus

Menus can allow either single-select or multi-select actions:

- **Single-select** menus can have one item selected at a time. When a new item is selected, the previously selected item is automatically unselected.
- **Multi-select** menus can have many selected items. They stay open until the person dismisses the menu.

[More on selection accessibility requirements](menus.md#accessibility)

<!-- m3-spec:cell {"share":2} -->

![1 menu for dietary options shows a single selection, Vegan. Another menu shows Vegan and Nut-free selections at the same time.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmhkpbo8d-30.png?alt=media>) — size not given, `just m3-spec-images components/menus` → `.m3-spec-cache/images/components/menus/guidelines-16.png`

Menus can be single- or multi-select

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

### Focus

When a menu has multiple submenus, focus follows the current hovered or focused submenu.

**Shape morphing**

As a person moves from one submenu to the next, the corners of the focused submenu become more rounded, while the unfocused submenu becomes less rounded. This adds a dynamic quality to menu interactions.

<!-- m3-spec:cell {"share":2} -->

Video: On a submenu next to a main menu, a selected item’s corner shape expands for added emphasis. — 1352×1212, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmhloky2g-GM3_Menus_Guidelines%2031_IA_v01.mp4?alt=media>

On a custom menu, the corner shape changes to indicate focus as the cursor moves across submenus

<!-- /m3-spec:row -->

### Density

On web only, density levels control the spacing between elements. Increasing density decreases the top and bottom padding. [More on layout density](https://m3.material.io/m3/pages/understanding-layout/density)

![4 menus becoming increasingly dense and compressed.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmhloonkj-32.png?alt=media>) — size not given, `just m3-spec-images components/menus` → `.m3-spec-cache/images/components/menus/guidelines-17.png`

Density of menus from 0 to -3

## Accessibility

### Use cases

People should be able to do the following using assistive technology:

- Navigate to, open, and close a menu
- Navigate between and select menu items

### Interaction & style

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Menu items need certain cues to clearly show when they're selected:

- By default, menu items change shape and color when selected
- The default color contrast is 3:1 between selected and unselected menu items
- It's recommended to include another visual cue, like a checkmark

<!-- m3-spec:cell {"share":2} -->

![A state dropdown menu with the selected item Alaska highlighted in a vibrant color, with a checkmark icon.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmi5oa1gs-01.png?alt=media>) — 1352×750, `just m3-spec-images components/menus` → `.m3-spec-cache/images/components/menus/accessibility-1.png`

Use multiple visual cues like color, shape, and icons to show that an item is selected

<!-- /m3-spec:row -->

### Flexibility & slots

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Use caution when adding slots to menus:

- Make sure the menu remains accessible
- Elements must follow the rules and interaction patterns of the menu component
- Keep the same menu item padding
- Targets should be 48x48dp or larger

Don't add buttons, switches, or other direct actions into the menu item. Nested elements should only perform one action. Adding multiple actions can break keyboard navigation and screen reader functionality.

[More on slots in menus](menus.md#guidelines)

<!-- m3-spec:cell {"share":2} -->

![1 diagram and 1 menu showing icons in each item’s leading slot.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmhkskcq8-02-caution.png?alt=media>) — size not given, `just m3-spec-images components/menus` → `.m3-spec-cache/images/components/menus/accessibility-2.png`

**Caution**

Reserve the use of slots for use cases that maintain the menu’s accessibility and functionality

<!-- /m3-spec:row -->

### Focus

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

**Initial focus**

When a menu opens, focus should be placed on the first menu item. This allows people using a keyboard or other assistive technologies to begin navigating the menu immediately.

**Exiting a menu**

People expect to exit a menu by:

- Selecting an option
- Tapping **Escape** or outside of the menu
- Using the system back [button](buttons.md#overview)

Where focus is placed after closing the menu depends on the app.

<!-- m3-spec:cell {"share":2} -->

![4 common keyboard navigation methods for menus on Android and web.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmhkewf5t-03.png?alt=media>) — size not given, `just m3-spec-images components/menus` → `.m3-spec-cache/images/components/menus/accessibility-3.png`

Keyboard navigation on Android and web:

1. **Tab** to select a menu item
2. **Space** or **Enter** to open a menu
3. **Space** or **Enter** to select a menu item
4. **Escape** to close a menu

<!-- /m3-spec:row -->

### Keyboard navigation

| **Keys** | **Actions** |
| --- | --- |
| **Tab** | Focus lands on menu |
| **Space** or **Enter** | For closed menus: Opens menu or submenu<br>For open menus: Selects a menu item |
| **Up** and **Down** arrows | For closed menus: Opens menu<br>For open menus: Moves focus to the next item |
| **Left** and **Right** arrows | Opens or closes a submenu |
| **Letters** | Focus moves to the next menu item starting with letter |
| **Escape** | Closes menu |

### Interactability

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

[Disabled](../foundations/interaction/states.md#applying-states) menu items can receive focus but aren't selectable.

Dividers and gaps can't receive focus.

<!-- m3-spec:cell {"share":1} -->

![A disabled menu item “Share” is in focus.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmhkkp9r3-05-do.png?alt=media>) — 656×600, `just m3-spec-images components/menus` → `.m3-spec-cache/images/components/menus/accessibility-4.png`

**Do**

Disabled menu items can receive focus

<!-- m3-spec:cell {"share":1} -->

![A divider with focus.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmhkkqmt3-05-don't.png?alt=media>) — 656×600, `just m3-spec-images components/menus` → `.m3-spec-cache/images/components/menus/accessibility-5.png`

**Don't**

A divider or gap can’t receive focus

<!-- /m3-spec:row -->

### Labeling elements

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

[Accessibility](../foundations/overview.md#principles) labels are used with assistive technology devices like screen readers.

The accessibility label should be the same as the menu item text.

The role is [dependent on platform](menus.md#accessibility).

<!-- m3-spec:cell {"share":2} -->

![A “Preview” menu item has an accessibility label of ”preview”.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmhkl2sea-07.png?alt=media>) — 1352×810, `just m3-spec-images components/menus` → `.m3-spec-cache/images/components/menus/accessibility-6.png`

The menu item’s accessibility label aligns with the UI text

<!-- /m3-spec:row -->

| **Element** | **A11y label** | **Role (Web)** | **Role (Android Views)** | **Role (Jetpack Compose)** |
| --- | --- | --- | --- | --- |
| Menu item text | Preview | Menu item | Generic actionable element | Generic actionable element |

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

For menu items with text and an icon, the icon’s accessibility label should be marked as **decorative** to avoid redundant verbalizations.

<!-- m3-spec:cell {"share":2} -->

![A menu item icon of an eye next to the word “preview” has a note of “Decorative.”](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmhkkynea-08.png?alt=media>) — 1352×810, `just m3-spec-images components/menus` → `.m3-spec-cache/images/components/menus/accessibility-7.png`

For menu items with text and an icon, the icon’s accessibility label is **decorative**

<!-- /m3-spec:row -->
