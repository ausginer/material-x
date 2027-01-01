# Extended FABs

This is a copy. The official page wins wherever this copy differs. Official pages:

- Overview: <https://m3.material.io/components/extended-fab/overview>
- Specs: <https://m3.material.io/components/extended-fab/specs>
- Guidelines: <https://m3.material.io/components/extended-fab/guidelines>
- Accessibility: <https://m3.material.io/components/extended-fab/accessibility>

Material Design 3 content by Google LLC, from the official pages above, under CC BY 4.0 (<https://creativecommons.org/licenses/by/4.0/>). Modified: converted to Markdown, without the site's chrome, images and baseline content, and with token values from tproc's store at its release ⟨2026-12-01_23-50-07⟩. This project isn't affiliated with, sponsored by or endorsed by Google. Page release 2026-12-17_12-20-16, pulled on 2026-12-30.

Left out of this copy:

- "Baseline variants" and its parts, Specs tab, a heading with the word baseline — <https://m3.material.io/components/extended-fab/specs#985c3aeb-da3c-4efd-99f7-df2774691109>
- "Baseline color styles" and its parts, Specs tab, a heading with the word baseline — <https://m3.material.io/components/extended-fab/specs#473af1bd-e946-47c4-bfab-919c58268472>
- "Baseline extended FAB" and its parts, Specs tab, a heading with the word baseline — <https://m3.material.io/components/extended-fab/specs#01e114e6-8c3d-4d39-9376-65aa5c10e01b>

## Overview

- Use for the most common or important action on a screen
- Three variants: small, medium, and large
- Use instead of FAB when label text is needed to understand action

![3 extended fab sizes.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0df17xu-01.png?alt=media>) — 2048×600, `just m3-spec-images components/extended-fab` → `.m3-spec-cache/images/components/extended-fab/overview-1.png`

1. Small extended FAB
2. Medium extended FAB
3. Large extended FAB

### Availability & resources

The status of this component on each platform is on the official page: <https://m3.material.io/components/extended-fab/overview>.

### M3 Expressive update

**May 2025**

The extended FAB now has three sizes: small, medium, and large, each with updated type styles. These align with the [FAB](floating-action-button.md#overview) sizes for an easier transition between FABs. The baseline extended FAB is no longer recommended and should be replaced with the small extended FAB. Surface and FABs are also no longer recommended. [More on M3 Expressive](https://m3.material.io/blog/building-with-m3-expressive)

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Variants and naming:

- Added new sizes
  - Small: 56dp
  - Medium: 80dp
  - Large: 96dp
- No longer recommended
  - Baseline extended FAB (56dp)
  - Surface extended FAB

Updates:

- Adjusted typography to be larger

<!-- m3-spec:cell {"share":2} -->

![The baseline extended FAB and the small, medium, and large extended FABs from the expressive update.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fml9nentp-02.png?alt=media>) — size not given, `just m3-spec-images components/extended-fab` → `.m3-spec-cache/images/components/extended-fab/overview-2.png`

The baseline extended FAB is replaced with a set of small, medium, and large extended FABs with new typography

<!-- /m3-spec:row -->

### Differences from M2

- Color: New color mappings and compatibility with dynamic color
- Layout: Extended FAB is the same height as the FAB
- Shape: Boxier style with smaller corner radius

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Diagram comparing the M2 FAB and extended FAB.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmae6zhok-04-3P.png?alt=media>) — size not given, `just m3-spec-images components/extended-fab` → `.m3-spec-cache/images/components/extended-fab/overview-3.png`

M2: Extended FABs are pill-shaped and have a different height and elevation

<!-- m3-spec:cell {"share":1} -->

![Diagram comparing the M3 FAB and extended FAB.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0dff6p3-05.png?alt=media>) — 1004×512, `just m3-spec-images components/extended-fab` → `.m3-spec-cache/images/components/extended-fab/overview-4.png`

M3: Extended FABs share the same height, boxier shape, and simpler elevation model as FABs

<!-- /m3-spec:row -->

## Specs

### Variants

![3 variants of extended FABs.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fma3rfc55-01-3P.png?alt=media>) — size not given, `just m3-spec-images components/extended-fab` → `.m3-spec-cache/images/components/extended-fab/specs-1.png`

1. Small extended FAB
2. Medium extended FAB
3. Large extended FAB

### Tokens & specs

Use the table's menu to select a token set. Extended FAB tokens are organized by size and color.

<!-- m3-spec:tokens {"type":"TOKEN_TABLE","componentId":"36500f77b86d20a5","sets":["Extended FAB - Size - Small","Extended FAB - Size - Medium","Extended FAB - Size - Large","Extended FAB - Color - Tonal primary","Extended FAB - Color - Tonal secondary","Extended FAB - Color - Tonal tertiary","Extended FAB - Color - Primary","Extended FAB - Color - Secondary","Extended FAB - Color - Tertiary"]} -->
Token values from tproc's store at release 2026-12-01_23-50-07, in the rendered context.

**Extended FAB - Size - Small** (`md.comp.extended-fab.small`)

| Token | Value |
| --- | --- |
| `md.comp.extended-fab.small.container.height` | 56px |
| `md.comp.extended-fab.small.label-text` | md.sys.typescale.title-medium |
| `md.comp.extended-fab.small.icon.size` | 24px |
| `md.comp.extended-fab.small.container.shape` | md.sys.shape.corner.large |
| `md.comp.extended-fab.small.leading-space` | md.sys.measurement.space200 |
| `md.comp.extended-fab.small.icon-label-space` | md.sys.measurement.space100 |
| `md.comp.extended-fab.small.trailing-space` | md.sys.measurement.space200 |

**Extended FAB - Size - Medium** (`md.comp.extended-fab.medium`)

| Token | Value |
| --- | --- |
| `md.comp.extended-fab.medium.container.height` | 80px |
| `md.comp.extended-fab.medium.label-text` | md.sys.typescale.title-large |
| `md.comp.extended-fab.medium.icon.size` | 28px |
| `md.comp.extended-fab.medium.container.shape` | md.sys.shape.corner.large-increased |
| `md.comp.extended-fab.medium.leading-space` | 26px |
| `md.comp.extended-fab.medium.icon-label-space` | md.sys.measurement.space150 |
| `md.comp.extended-fab.medium.trailing-space` | 26px |

**Extended FAB - Size - Large** (`md.comp.extended-fab.large`)

| Token | Value |
| --- | --- |
| `md.comp.extended-fab.large.container.height` | 96px |
| `md.comp.extended-fab.large.label-text` | md.sys.typescale.headline-small |
| `md.comp.extended-fab.large.icon.size` | 36px |
| `md.comp.extended-fab.large.container.shape` | md.sys.shape.corner.extra-large |
| `md.comp.extended-fab.large.leading-space` | 28px |
| `md.comp.extended-fab.large.icon-label-space` | md.sys.measurement.space200 |
| `md.comp.extended-fab.large.trailing-space` | 28px |

**Extended FAB - Color - Tonal primary** (`md.comp.extended-fab.primary-container`)

| Token | Value |
| --- | --- |
| `md.comp.extended-fab.primary-container.container.color` | md.sys.color.primary-container |
| `md.comp.extended-fab.primary-container.container.shadow-color` | md.sys.color.shadow |
| `md.comp.extended-fab.primary-container.label-text.color` | md.sys.color.on-primary-container |
| `md.comp.extended-fab.primary-container.icon.color` | md.sys.color.on-primary-container |
| `md.comp.extended-fab.primary-container.hovered.state-layer.color` | md.sys.color.on-primary-container |
| `md.comp.extended-fab.primary-container.hovered.label-text.color` | md.sys.color.on-primary-container |
| `md.comp.extended-fab.primary-container.hovered.icon.color` | md.sys.color.on-primary-container |
| `md.comp.extended-fab.primary-container.hovered.state-layer.opacity` | md.sys.state.hover.state-layer-opacity |
| `md.comp.extended-fab.primary-container.hovered.container.elevation` | md.sys.elevation.level4 |
| `md.comp.extended-fab.primary-container.container.elevation` | md.sys.elevation.level3 |
| `md.comp.extended-fab.primary-container.pressed.container.elevation` | md.sys.elevation.level3 |
| `md.comp.extended-fab.primary-container.pressed.state-layer.color` | md.sys.color.on-primary-container |
| `md.comp.extended-fab.primary-container.pressed.state-layer.opacity` | md.sys.state.pressed.state-layer-opacity |
| `md.comp.extended-fab.primary-container.pressed.label-text.color` | md.sys.color.on-primary-container |
| `md.comp.extended-fab.primary-container.pressed.icon.color` | md.sys.color.on-primary-container |
| `md.comp.extended-fab.primary-container.focused.container.elevation` | md.sys.elevation.level3 |
| `md.comp.extended-fab.primary-container.focused.state-layer.color` | md.sys.color.on-primary-container |
| `md.comp.extended-fab.primary-container.focused.state-layer.opacity` | md.sys.state.focus.state-layer-opacity |
| `md.comp.extended-fab.primary-container.focused.label-text.color` | md.sys.color.on-primary-container |
| `md.comp.extended-fab.primary-container.focused.icon.color` | md.sys.color.on-primary-container |

**Extended FAB - Color - Tonal secondary** (`md.comp.extended-fab.secondary-container`)

| Token | Value |
| --- | --- |
| `md.comp.extended-fab.secondary-container.container.color` | md.sys.color.secondary-container |
| `md.comp.extended-fab.secondary-container.container.elevation` | md.sys.elevation.level3 |
| `md.comp.extended-fab.secondary-container.container.shadow-color` | md.sys.color.shadow |
| `md.comp.extended-fab.secondary-container.label-text.color` | md.sys.color.on-secondary-container |
| `md.comp.extended-fab.secondary-container.icon.color` | md.sys.color.on-secondary-container |
| `md.comp.extended-fab.secondary-container.hovered.container.elevation` | md.sys.elevation.level4 |
| `md.comp.extended-fab.secondary-container.hovered.state-layer.color` | md.sys.color.on-secondary-container |
| `md.comp.extended-fab.secondary-container.hovered.state-layer.opacity` | md.sys.state.hover.state-layer-opacity |
| `md.comp.extended-fab.secondary-container.hovered.label-text.color` | md.sys.color.on-secondary-container |
| `md.comp.extended-fab.secondary-container.hovered.icon.color` | md.sys.color.on-secondary-container |
| `md.comp.extended-fab.secondary-container.focused.container.elevation` | md.sys.elevation.level3 |
| `md.comp.extended-fab.secondary-container.focused.state-layer.color` | md.sys.color.on-secondary-container |
| `md.comp.extended-fab.secondary-container.focused.state-layer.opacity` | md.sys.state.focus.state-layer-opacity |
| `md.comp.extended-fab.secondary-container.focused.label-text.color` | md.sys.color.on-secondary-container |
| `md.comp.extended-fab.secondary-container.focused.icon.color` | md.sys.color.on-secondary-container |
| `md.comp.extended-fab.secondary-container.pressed.container.elevation` | md.sys.elevation.level3 |
| `md.comp.extended-fab.secondary-container.pressed.state-layer.color` | md.sys.color.on-secondary-container |
| `md.comp.extended-fab.secondary-container.pressed.state-layer.opacity` | md.sys.state.pressed.state-layer-opacity |
| `md.comp.extended-fab.secondary-container.pressed.label-text.color` | md.sys.color.on-secondary-container |
| `md.comp.extended-fab.secondary-container.pressed.icon.color` | md.sys.color.on-secondary-container |

**Extended FAB - Color - Tonal tertiary** (`md.comp.extended-fab.tertiary-container`)

| Token | Value |
| --- | --- |
| `md.comp.extended-fab.tertiary-container.container.color` | md.sys.color.tertiary-container |
| `md.comp.extended-fab.tertiary-container.container.elevation` | md.sys.elevation.level3 |
| `md.comp.extended-fab.tertiary-container.container.shadow-color` | md.sys.color.shadow |
| `md.comp.extended-fab.tertiary-container.label-text.color` | md.sys.color.on-tertiary-container |
| `md.comp.extended-fab.tertiary-container.icon.color` | md.sys.color.on-tertiary-container |
| `md.comp.extended-fab.tertiary-container.hovered.container.elevation` | md.sys.elevation.level4 |
| `md.comp.extended-fab.tertiary-container.hovered.state-layer.color` | md.sys.color.on-tertiary-container |
| `md.comp.extended-fab.tertiary-container.hovered.state-layer.opacity` | md.sys.state.hover.state-layer-opacity |
| `md.comp.extended-fab.tertiary-container.hovered.label-text.color` | md.sys.color.on-tertiary-container |
| `md.comp.extended-fab.tertiary-container.hovered.icon.color` | md.sys.color.on-tertiary-container |
| `md.comp.extended-fab.tertiary-container.focused.container.elevation` | md.sys.elevation.level3 |
| `md.comp.extended-fab.tertiary-container.focused.state-layer.color` | md.sys.color.on-tertiary-container |
| `md.comp.extended-fab.tertiary-container.focused.state-layer.opacity` | md.sys.state.focus.state-layer-opacity |
| `md.comp.extended-fab.tertiary-container.focused.label-text.color` | md.sys.color.on-tertiary-container |
| `md.comp.extended-fab.tertiary-container.focused.icon.color` | md.sys.color.on-tertiary-container |
| `md.comp.extended-fab.tertiary-container.pressed.container.elevation` | md.sys.elevation.level3 |
| `md.comp.extended-fab.tertiary-container.pressed.state-layer.color` | md.sys.color.on-tertiary-container |
| `md.comp.extended-fab.tertiary-container.pressed.state-layer.opacity` | md.sys.state.pressed.state-layer-opacity |
| `md.comp.extended-fab.tertiary-container.pressed.label-text.color` | md.sys.color.on-tertiary-container |
| `md.comp.extended-fab.tertiary-container.pressed.icon.color` | md.sys.color.on-tertiary-container |

**Extended FAB - Color - Primary** (`md.comp.extended-fab.primary`)

| Token | Value |
| --- | --- |
| `md.comp.extended-fab.primary.container.color` | md.sys.color.primary |
| `md.comp.extended-fab.primary.container.elevation` | md.sys.elevation.level3 |
| `md.comp.extended-fab.primary.container.shadow-color` | md.sys.color.shadow |
| `md.comp.extended-fab.primary.label-text.color` | md.sys.color.on-primary |
| `md.comp.extended-fab.primary.icon.color` | md.sys.color.on-primary |
| `md.comp.extended-fab.primary.hovered.container.elevation` | md.sys.elevation.level4 |
| `md.comp.extended-fab.primary.hovered.state-layer.color` | md.sys.color.on-primary |
| `md.comp.extended-fab.primary.hovered.state-layer.opacity` | md.sys.state.hover.state-layer-opacity |
| `md.comp.extended-fab.primary.hovered.label-text.color` | md.sys.color.on-primary |
| `md.comp.extended-fab.primary.hovered.icon.color` | md.sys.color.on-primary |
| `md.comp.extended-fab.primary.focused.container.elevation` | md.sys.elevation.level3 |
| `md.comp.extended-fab.primary.focused.state-layer.color` | md.sys.color.on-primary |
| `md.comp.extended-fab.primary.focused.state-layer.opacity` | md.sys.state.focus.state-layer-opacity |
| `md.comp.extended-fab.primary.focused.label-text.color` | md.sys.color.on-primary |
| `md.comp.extended-fab.primary.focused.icon.color` | md.sys.color.on-primary |
| `md.comp.extended-fab.primary.pressed.container.elevation` | md.sys.elevation.level3 |
| `md.comp.extended-fab.primary.pressed.state-layer.color` | md.sys.color.on-primary |
| `md.comp.extended-fab.primary.pressed.state-layer.opacity` | md.sys.state.pressed.state-layer-opacity |
| `md.comp.extended-fab.primary.pressed.label-text.color` | md.sys.color.on-primary |
| `md.comp.extended-fab.primary.pressed.icon.color` | md.sys.color.on-primary |

Left out of this table, deprecated: `md.comp.extended-fab.primary.focus.indicator.outline.offset`, `md.comp.extended-fab.primary.focus.indicator.thickness`, `md.comp.extended-fab.primary.focus.indicator.color`, `md.comp.extended-fab.primary.label-text.type`, `md.comp.extended-fab.primary.label-text.font`, `md.comp.extended-fab.primary.label-text.weight`, `md.comp.extended-fab.primary.label-text.size`, `md.comp.extended-fab.primary.label-text.line-height`, `md.comp.extended-fab.primary.label-text.tracking`, `md.comp.extended-fab.primary.lowered.focus.container.elevation`, `md.comp.extended-fab.primary.focus.container.elevation`, `md.comp.extended-fab.primary.focus.label-text.color`, `md.comp.extended-fab.primary.focus.icon.color`, `md.comp.extended-fab.primary.focus.state-layer.opacity`, `md.comp.extended-fab.primary.focus.state-layer.color`, `md.comp.extended-fab.primary.lowered.hover.container.elevation`, `md.comp.extended-fab.primary.hover.label-text.color`, `md.comp.extended-fab.primary.hover.icon.color`, `md.comp.extended-fab.primary.hover.state-layer.opacity`, `md.comp.extended-fab.primary.hover.state-layer.color`, `md.comp.extended-fab.primary.hover.container.elevation`, `md.comp.extended-fab.primary.icon.size`, `md.comp.extended-fab.primary.lowered.container.elevation`, `md.comp.extended-fab.primary.container.height`, `md.comp.extended-fab.primary.container.shape`, `md.comp.extended-fab.primary.lowered.pressed.container.elevation`.

**Extended FAB - Color - Secondary** (`md.comp.extended-fab.secondary`)

| Token | Value |
| --- | --- |
| `md.comp.extended-fab.secondary.container.color` | md.sys.color.secondary |
| `md.comp.extended-fab.secondary.container.elevation` | md.sys.elevation.level3 |
| `md.comp.extended-fab.secondary.container.shadow-color` | md.sys.color.shadow |
| `md.comp.extended-fab.secondary.label-text.color` | md.sys.color.on-secondary |
| `md.comp.extended-fab.secondary.icon.color` | md.sys.color.on-secondary |
| `md.comp.extended-fab.secondary.pressed.container.elevation` | md.sys.elevation.level3 |
| `md.comp.extended-fab.secondary.pressed.state-layer.color` | md.sys.color.on-secondary |
| `md.comp.extended-fab.secondary.pressed.state-layer.opacity` | md.sys.state.pressed.state-layer-opacity |
| `md.comp.extended-fab.secondary.pressed.label-text.color` | md.sys.color.on-secondary |
| `md.comp.extended-fab.secondary.pressed.icon.color` | md.sys.color.on-secondary |
| `md.comp.extended-fab.secondary.hovered.container.elevation` | md.sys.elevation.level4 |
| `md.comp.extended-fab.secondary.hovered.state-layer.color` | md.sys.color.on-secondary |
| `md.comp.extended-fab.secondary.hovered.state-layer.opacity` | md.sys.state.hover.state-layer-opacity |
| `md.comp.extended-fab.secondary.hovered.label-text.color` | md.sys.color.on-secondary |
| `md.comp.extended-fab.secondary.hovered.icon.color` | md.sys.color.on-secondary |
| `md.comp.extended-fab.secondary.focused.container.elevation` | md.sys.elevation.level3 |
| `md.comp.extended-fab.secondary.focused.state-layer.color` | md.sys.color.on-secondary |
| `md.comp.extended-fab.secondary.focused.state-layer.opacity` | md.sys.state.focus.state-layer-opacity |
| `md.comp.extended-fab.secondary.focused.label-text.color` | md.sys.color.on-secondary |
| `md.comp.extended-fab.secondary.focused.icon.color` | md.sys.color.on-secondary |

Left out of this table, deprecated: `md.comp.extended-fab.secondary.lowered.pressed.container.elevation`, `md.comp.extended-fab.secondary.container.shape`, `md.comp.extended-fab.secondary.container.height`, `md.comp.extended-fab.secondary.lowered.container.elevation`, `md.comp.extended-fab.secondary.icon.size`, `md.comp.extended-fab.secondary.label-text.font`, `md.comp.extended-fab.secondary.label-text.line-height`, `md.comp.extended-fab.secondary.label-text.size`, `md.comp.extended-fab.secondary.label-text.weight`, `md.comp.extended-fab.secondary.label-text.tracking`, `md.comp.extended-fab.secondary.hover.container.elevation`, `md.comp.extended-fab.secondary.hover.state-layer.color`, `md.comp.extended-fab.secondary.hover.state-layer.opacity`, `md.comp.extended-fab.secondary.hover.icon.color`, `md.comp.extended-fab.secondary.hover.label-text.color`, `md.comp.extended-fab.secondary.lowered.hover.container.elevation`, `md.comp.extended-fab.secondary.focus.state-layer.color`, `md.comp.extended-fab.secondary.focus.state-layer.opacity`, `md.comp.extended-fab.secondary.focus.icon.color`, `md.comp.extended-fab.secondary.focus.label-text.color`, `md.comp.extended-fab.secondary.focus.container.elevation`, `md.comp.extended-fab.secondary.lowered.focus.container.elevation`, `md.comp.extended-fab.secondary.label-text.type`, `md.comp.extended-fab.secondary.focus.indicator.color`, `md.comp.extended-fab.secondary.focus.indicator.thickness`, `md.comp.extended-fab.secondary.focus.indicator.outline.offset`.

**Extended FAB - Color - Tertiary** (`md.comp.extended-fab.tertiary`)

| Token | Value |
| --- | --- |
| `md.comp.extended-fab.tertiary.container.color` | md.sys.color.tertiary |
| `md.comp.extended-fab.tertiary.container.elevation` | md.sys.elevation.level3 |
| `md.comp.extended-fab.tertiary.container.shadow-color` | md.sys.color.shadow |
| `md.comp.extended-fab.tertiary.label-text.color` | md.sys.color.on-tertiary |
| `md.comp.extended-fab.tertiary.icon.color` | md.sys.color.on-tertiary |
| `md.comp.extended-fab.tertiary.pressed.container.elevation` | md.sys.elevation.level3 |
| `md.comp.extended-fab.tertiary.pressed.state-layer.color` | md.sys.color.on-tertiary |
| `md.comp.extended-fab.tertiary.pressed.state-layer.opacity` | md.sys.state.pressed.state-layer-opacity |
| `md.comp.extended-fab.tertiary.pressed.label-text.color` | md.sys.color.on-tertiary |
| `md.comp.extended-fab.tertiary.pressed.icon.color` | md.sys.color.on-tertiary |
| `md.comp.extended-fab.tertiary.hovered.container.elevation` | md.sys.elevation.level4 |
| `md.comp.extended-fab.tertiary.hovered.state-layer.color` | md.sys.color.on-tertiary |
| `md.comp.extended-fab.tertiary.hovered.state-layer.opacity` | md.sys.state.hover.state-layer-opacity |
| `md.comp.extended-fab.tertiary.hovered.label-text.color` | md.sys.color.on-tertiary |
| `md.comp.extended-fab.tertiary.hovered.icon.color` | md.sys.color.on-tertiary |
| `md.comp.extended-fab.tertiary.focused.container.elevation` | md.sys.elevation.level3 |
| `md.comp.extended-fab.tertiary.focused.state-layer.color` | md.sys.color.on-tertiary |
| `md.comp.extended-fab.tertiary.focused.state-layer.opacity` | md.sys.state.focus.state-layer-opacity |
| `md.comp.extended-fab.tertiary.focused.label-text.color` | md.sys.color.on-tertiary |
| `md.comp.extended-fab.tertiary.focused.icon.color` | md.sys.color.on-tertiary |

Left out of this table, deprecated: `md.comp.extended-fab.tertiary.lowered.container.elevation`, `md.comp.extended-fab.tertiary.container.height`, `md.comp.extended-fab.tertiary.container.shape`, `md.comp.extended-fab.tertiary.label-text.font`, `md.comp.extended-fab.tertiary.label-text.line-height`, `md.comp.extended-fab.tertiary.label-text.size`, `md.comp.extended-fab.tertiary.label-text.tracking`, `md.comp.extended-fab.tertiary.label-text.weight`, `md.comp.extended-fab.tertiary.icon.size`, `md.comp.extended-fab.tertiary.hover.container.elevation`, `md.comp.extended-fab.tertiary.lowered.hover.container.elevation`, `md.comp.extended-fab.tertiary.hover.state-layer.color`, `md.comp.extended-fab.tertiary.hover.state-layer.opacity`, `md.comp.extended-fab.tertiary.hover.label-text.color`, `md.comp.extended-fab.tertiary.hover.icon.color`, `md.comp.extended-fab.tertiary.focus.container.elevation`, `md.comp.extended-fab.tertiary.lowered.focus.container.elevation`, `md.comp.extended-fab.tertiary.focus.state-layer.color`, `md.comp.extended-fab.tertiary.focus.state-layer.opacity`, `md.comp.extended-fab.tertiary.focus.label-text.color`, `md.comp.extended-fab.tertiary.focus.icon.color`, `md.comp.extended-fab.tertiary.label-text.type`, `md.comp.extended-fab.tertiary.lowered.pressed.container.elevation`, `md.comp.extended-fab.tertiary.focus.indicator.color`, `md.comp.extended-fab.tertiary.focus.indicator.thickness`, `md.comp.extended-fab.tertiary.focus.indicator.outline.offset`.
<!-- /m3-spec:tokens -->

### Anatomy

![3 elements of extended FABs.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fma3rgmo9-03-3P.png?alt=media>) — size not given, `just m3-spec-images components/extended-fab` → `.m3-spec-cache/images/components/extended-fab/specs-2.png`

1. Container
2. Label text
3. Icon

### Color

Color values are implemented through design tokens. For design, this means working with color values that correspond with tokens. For implementation, a color value will be a token that references a value. [Learn more about design tokens](../foundations/design-tokens.md#overview)

#### Color styles

Extended FABs can use several combinations of **color** and **on color** styles, such as **primary** and **on primary**. The following color mappings provide the same level of contrast and functionality, so choose a color mapping based on visual preference.

![6 extended FAB color styles.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fma3rha4a-04-3P.png?alt=media>) — size not given, `just m3-spec-images components/extended-fab` → `.m3-spec-cache/images/components/extended-fab/specs-3.png`

Extended FAB color roles used for light and dark schemes:

1. Primary container & on primary container (default)
2. Secondary container & on secondary container
3. Tertiary container & on tertiary container
4. Primary & on primary
5. Secondary & on secondary
6. Tertiary & on tertiary

### States

States are visual representations used to communicate the status of a component or interactive element. [Learn more about interaction states](../foundations/interaction/states.md#overview)

When using a non-default color mapping for extended FABs, make sure the state layer color is the same as the icon color. For example, the state layer color for primary mapping should be `md.sys.color.primary` ⟨store 2026-12-01_23-50-07: md.ref.palette.primary40⟩.

![4 states of extended FABs.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmaljqck5-06-3P.png?alt=media>) — size not given, `just m3-spec-images components/extended-fab` → `.m3-spec-cache/images/components/extended-fab/specs-4.png`

1. Enabled
2. Hovered - elevation 4
3. Focused
4. Pressed

### Measurements

![Extended FAB padding and size measurements.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fma3rj563-07-3P.png?alt=media>) — size not given, `just m3-spec-images components/extended-fab` → `.m3-spec-cache/images/components/extended-fab/specs-5.png`

Size and padding measurements of the small, medium, and large extended FABs

![Extended FAB margin measurements.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fma3rjn8g-08-3P.png?alt=media>) — size not given, `just m3-spec-images components/extended-fab` → `.m3-spec-cache/images/components/extended-fab/specs-6.png`

Extended FABs should have margins of 16dp

## Guidelines

![Vibrant extended FAB on an email screen.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0dfvsl8-01.png?alt=media>) — 2048×820, `just m3-spec-images components/extended-fab` → `.m3-spec-cache/images/components/extended-fab/guidelines-1.png`

Extended FABs are more prominent than regular FABs

### Usage

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Use an extended FAB on screens with long, scrolling views that require persistent access to an action, such as a checkout screen.

Use it when label text helps understand the main action, or to add further emphasis to the button.

<!-- m3-spec:cell {"share":2} -->

![A centered extended FAB is used to check out in a shopping app.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0dfxjts-02.png?alt=media>) — 1352×754, `just m3-spec-images components/extended-fab` → `.m3-spec-cache/images/components/extended-fab/guidelines-2.png`

Extended FABs ensure the main action is visible at all times

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Extended FAB on an article with lots of body content to publish that article.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0dfymif-03.png?alt=media>) — 1004×812, `just m3-spec-images components/extended-fab` → `.m3-spec-cache/images/components/extended-fab/guidelines-3.png`

Use an extended FAB to provide constant access to a primary action above long-scrolling surface content

<!-- m3-spec:cell {"share":1} -->

![Extended FAB on a task list to create a new task.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0dfzjai-04.png?alt=media>) — 1004×812, `just m3-spec-images components/extended-fab` → `.m3-spec-cache/images/components/extended-fab/guidelines-4.png`

Use an extended FAB to emphasize a page’s primary action

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Additional emphasis

The extended FAB can provide more emphasis and clarity to a product’s primary action.

Since it has room for both a text label and icon, the extended FAB can be effective where an icon alone is ambiguous. However, the relationship between an extended FAB's icon and label should be clear.

<!-- m3-spec:cell {"share":2} -->

![Extended FAB labeled “find flights” with an airplane icon, which would be unclear on its own.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0dg2hbe-05.png?alt=media>) — 1352×712, `just m3-spec-images components/extended-fab` → `.m3-spec-cache/images/components/extended-fab/guidelines-5.png`

An extended FAB can be effective where an icon alone is too vague

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Like the regular FAB, only one extended FAB should be used per screen.

Multiple FABs compete for attention.

If additional high-level actions are required, consider adding more buttons elsewhere on the page.

<!-- m3-spec:cell {"share":1} -->

![An extended FAB used on a screen.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0dg63ur-06.png?alt=media>) — 656×796, `just m3-spec-images components/extended-fab` → `.m3-spec-cache/images/components/extended-fab/guidelines-6.png`

**Do**

Only show one prominent action at a time with the extended FAB

<!-- m3-spec:cell {"share":1} -->

![2 extended FABs used on 1 screen.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0dg6za4-07.png?alt=media>) — 656×796, `just m3-spec-images components/extended-fab` → `.m3-spec-cache/images/components/extended-fab/guidelines-7.png`

**Don't**

Don’t use multiple extended FABs in one screen as it disrupts visual hierarchy

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The extended FAB shouldn't be used as an option in a set of actions.

Instead, use filled buttons for a similar level of emphasis.

<!-- m3-spec:cell {"share":1} -->

![Filled button labeled “finish setup” next to a “back” button.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0dg9f6o-08.png?alt=media>) — 656×656, `just m3-spec-images components/extended-fab` → `.m3-spec-cache/images/components/extended-fab/guidelines-8.png`

**Do**

Use a button with appropriate styling to emphasize it in a group of buttons

<!-- m3-spec:cell {"share":1} -->

![Extended FAB labeled “finish setup” next to a “back” button.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0dgacb3-09.png?alt=media>) — 656×656, `just m3-spec-images components/extended-fab` → `.m3-spec-cache/images/components/extended-fab/guidelines-9.png`

**Don't**

Don’t use the extended FAB to convey an option in a set of actions

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Choosing a size

There are three variants of extended FABs: small, medium, and large.

Choose an appropriately-sized extended FAB to add the right amount of emphasis for an action.

In compact windows with one prominent action, the large extended FAB can be appropriate.

In larger breakpoints, use a medium or large extended FAB.

<!-- m3-spec:cell {"share":2} -->

![1 large, 1 medium, and 1 small extended FAB on 3 different screen sizes.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0dhk1cf-10.png?alt=media>) — 1352×724, `just m3-spec-images components/extended-fab` → `.m3-spec-cache/images/components/extended-fab/guidelines-10.png`

There are three sizes of extended FABs

<!-- /m3-spec:row -->

### Anatomy

![3 extended FAB elements.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0dhlqdv-11.png?alt=media>) — 2048×600, `just m3-spec-images components/extended-fab` → `.m3-spec-cache/images/components/extended-fab/guidelines-11.png`

1. Container
2. Label text
3. Icon (optional)

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Container

The extended FAB container is a rounded rectangle that hugs its contents.

The extended FAB grows and shrinks with text length.

<!-- m3-spec:cell {"share":2} -->

![Fixed-width extended FAB, centered, ignoring layout grid.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0dhmym8-12.png?alt=media>) — 1352×854, `just m3-spec-images components/extended-fab` → `.m3-spec-cache/images/components/extended-fab/guidelines-12.png`

The extended FAB container hugs the icon and text

<!-- /m3-spec:row -->

#### Icon (optional)

An extended FAB's icon should intuitively represent its action.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Extended FAB without an icon, labeled “Save draft”.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0dgr1oq-13.png?alt=media>) — 1004×600, `just m3-spec-images components/extended-fab` → `.m3-spec-cache/images/components/extended-fab/guidelines-13.png`

**Do**

Unlike standard FABs, extended FABs don't require an icon

<!-- m3-spec:cell {"share":1} -->

![Extended FAB with icon only, with no label text.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0e6c0j7-14.png?alt=media>) — 1004×600, `just m3-spec-images components/extended-fab` → `.m3-spec-cache/images/components/extended-fab/guidelines-14.png`

**Don't**

An extended FAB can't have an icon without a text label

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Label text

The extended FAB’s label should clearly describe its action.

Use 1–2 words at most. Keep in mind that localization may increase the amount of characters and width of the extended FAB.

<!-- m3-spec:cell {"share":1} -->

![Extended FAB with short text “Save”.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0dhs8b9-15.png?alt=media>) — 656×656, `just m3-spec-images components/extended-fab` → `.m3-spec-cache/images/components/extended-fab/guidelines-15.png`

**Do**

Shorten the text as much as needed. Include an icon for additional context.

<!-- m3-spec:cell {"share":1} -->

![Extended FAB with wrapping text “Save draft in folder”.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0dhtaim-16.png?alt=media>) — 656×656, `just m3-spec-images components/extended-fab` → `.m3-spec-cache/images/components/extended-fab/guidelines-16.png`

**Don't**

Avoid wrapping or truncating text

<!-- /m3-spec:row -->

### Placement

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Extended FAB placed above navigation bar.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0di65x4-17.png?alt=media>) — 1004×600, `just m3-spec-images components/extended-fab` → `.m3-spec-cache/images/components/extended-fab/guidelines-17.png`

**Do**

Place the extended FAB above the rest of the UI, off of elements like app bars

<!-- m3-spec:cell {"share":1} -->

![Extended FAB overlaid on a docked toolbar.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0di94u1-18.png?alt=media>) — 1004×600, `just m3-spec-images components/extended-fab` → `.m3-spec-cache/images/components/extended-fab/guidelines-18.png`

**Don't**

Don’t place the extended FAB on top of toolbars. It disrupts the consistency of the elevation and surface layers.

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Extended FAB below an app bar at the top of a mobile screen.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0dia4hb-19.png?alt=media>) — 1004×600, `just m3-spec-images components/extended-fab` → `.m3-spec-cache/images/components/extended-fab/guidelines-19.png`

**Don't**

Don’t place the extended FAB in the upper half of a mobile screen, as it disrupts the reading of the UI

<!-- m3-spec:cell {"share":1} -->

![An extended FAB labeled "Confirm" on a dialog to "Confirm your location".](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0dib69h-20.png?alt=media>) — 1004×600, `just m3-spec-images components/extended-fab` → `.m3-spec-cache/images/components/extended-fab/guidelines-20.png`

**Don't**

Don’t place extended FABs on cards or inside other containers

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Avoid putting other floating components, like the [floating toolbar](toolbars.md#overview), on screen with the extended FAB.

<!-- m3-spec:cell {"share":2} -->

![The extended FAB is next to a floating toolbar.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0dif190-21.png?alt=media>) — 1352×810, `just m3-spec-images components/extended-fab` → `.m3-spec-cache/images/components/extended-fab/guidelines-21.png`

**Don't**

Floating toolbars can be paired with FABs, but not extended FABs

<!-- /m3-spec:row -->

### Responsive layout

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The FAB and extended FAB can transform into each other depending on available space and layout.

In a [collapsed navigation rail](navigation-rail.md#overview), a FAB would be used. When the rail is expanded, the FAB can transform into an extended FAB.

<!-- m3-spec:cell {"share":2} -->

![Example of extended FAB transforming into standard FAB.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0djhpqm-23.png?alt=media>) — 1352×1224, `just m3-spec-images components/extended-fab` → `.m3-spec-cache/images/components/extended-fab/guidelines-22.png`

When space is limited, an extended FAB can transform into a FAB

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Right-to-left languages

Extended FABs should mirror their elements in right-to-left (RTL) languages.

<!-- m3-spec:cell {"share":1} -->

![Extended FAB in a left-to-right language placed at the bottom right of a screen. The icon is to the left of the text.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0djk489-24.png?alt=media>) — 656×656, `just m3-spec-images components/extended-fab` → `.m3-spec-cache/images/components/extended-fab/guidelines-23.png`

Icons should be placed to the left of labels for left-to-right (LTR) languages

<!-- m3-spec:cell {"share":1} -->

![Extended FAB in a right-to-left language placed at the bottom left of a screen. The icon is to the right of the text.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0djl493-25.png?alt=media>) — 656×656, `just m3-spec-images components/extended-fab` → `.m3-spec-cache/images/components/extended-fab/guidelines-24.png`

Icons should be placed to the right of labels for RTL languages

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Breakpoints

In [compact](../foundations/layout/breakpoints.md#compact) and [medium breakpoints](../foundations/layout/breakpoints.md#medium), the extended FAB should be placed at the bottom of the screen, either center-aligned or aligned to the trailing edge of the window.

<!-- m3-spec:cell {"share":1} -->

![Extended FAB center-aligned on a mobile screen.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0djn9nf-26.png?alt=media>) — 656×656, `just m3-spec-images components/extended-fab` → `.m3-spec-cache/images/components/extended-fab/guidelines-25.png`

The extended FAB can be center-aligned

<!-- m3-spec:cell {"share":1} -->

![Extended FAB right-aligned on a mobile screen.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0djo3i8-27.png?alt=media>) — 656×656, `just m3-spec-images components/extended-fab` → `.m3-spec-cache/images/components/extended-fab/guidelines-26.png`

The extended FAB can be aligned to the trailing edge of the window

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

In [expanded](../foundations/layout/breakpoints.md#expanded) and larger breakpoints, the extended FAB should appear either:

- At the bottom right edge of the window, in both LTR and RTL languages
- Within the navigation rail

<!-- m3-spec:cell {"share":1} -->

![Extended FAB at bottom right of screen.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0djp9q0-28.png?alt=media>) — 656×800, `just m3-spec-images components/extended-fab` → `.m3-spec-cache/images/components/extended-fab/guidelines-27.png`

The extended FAB can be right-aligned in both LTR and RTL languages

<!-- m3-spec:cell {"share":1} -->

![Extended FAB in navigation drawer.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0djqcsu-29.png?alt=media>) — 656×800, `just m3-spec-images components/extended-fab` → `.m3-spec-cache/images/components/extended-fab/guidelines-28.png`

The extended FAB can be at the top of the expanded navigation rail

<!-- /m3-spec:row -->

### Behavior

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Appearing

The extended FAB surface expands when appearing on screen using an [enter and exit](https://m3.material.io/styles/motion/transitions/transition-patterns#e1c2a650-d7a4-4a6d-9025-e6b7845291ed) transition pattern.

<!-- m3-spec:cell {"share":2} -->

Video: Extended FAB appearing on screen. — 1352×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm23g68f9-EFAB-A_1.mp4?alt=media>

An extended FAB expands when appearing on screen

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Expanding

The extended FAB can expand and adapt to any shape using a [container transform](https://m3.material.io/styles/motion/transitions/transition-patterns) transition pattern.

This includes a surface that is part of the app structure, or a surface that spans the entire screen.

<!-- m3-spec:cell {"share":2} -->

Video: Extended FAB adapting to various shapes. — 1352×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0e6w6vv-EFAB-B_1.mp4?alt=media>

An extended FAB can expand and adapt to any shape

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Transforming

The extended FAB can transform into a FAB on scroll to temporarily take up less space on screen.

<!-- m3-spec:cell {"share":2} -->

Video: Extended FAB transforming into a FAB when the page is scrolled. — 1352×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0e6wsqu-EFAB-C.mp4?alt=media>

An extended FAB can transform into a FAB

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Scrolling

The extended FAB can transform into a FAB when scrolling down, and back to an extended FAB when scrolling up.

<!-- m3-spec:cell {"share":2} -->

Video: Extended FAB transforming while scrolling. — 1352×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0e6x271-EFAB-D.mp4?alt=media>

An extended FAB collapses and expands when scrolling

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

When the FAB switches to an extended FAB, the following transitions occur:

- The FAB shape changes
- FAB icon moves to the left
- FAB text label fades in

<!-- m3-spec:cell {"share":2} -->

Video: FAB transforming into extended FAB. — 1352×1352, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm23g6lbk-EFAB-E_1.mp4?alt=media>

FAB switches to an extended FAB

<!-- /m3-spec:row -->

## Accessibility

### Use cases

People should be able to do the following using assistive technology:

- Navigate to and activate the extended FAB

### Interaction & style

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

To make it easier for users of screen readers to reach a primary action such as an extended FAB, consider placing the action in the upper left region of large web screens, like in an [expanded navigation rail](navigation-rail.md#overview).

In smaller windows, the best place for the extended FAB is the lower right corner of a screen.

<!-- m3-spec:cell {"share":2} -->

![On a large screen, the Compose FAB is placed on the upper left region in an email app with the expanded window on the right.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0e5baky-01.png?alt=media>) — 1352×600, `just m3-spec-images components/extended-fab` → `.m3-spec-cache/images/components/extended-fab/accessibility-1.png`

Extended FABs can be placed in the expanded navigation rail

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

<!-- m3-spec:cell {"share":1} -->

![In a compact window, the Compose FAB is placed on the lower right region in an email app.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0dmgu83-02.png?alt=media>) — 656×600, `just m3-spec-images components/extended-fab` → `.m3-spec-cache/images/components/extended-fab/accessibility-2.png`

**Do**

Place extended FABs in an easy-to-reach place that doesn’t obstruct other actions

<!-- m3-spec:cell {"share":1} -->

![In a compact window, the Compose FAB is overlapping other buttons in an email app.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0dmhng1-03.png?alt=media>) — 656×600, `just m3-spec-images components/extended-fab` → `.m3-spec-cache/images/components/extended-fab/accessibility-3.png`

**Don't**

Don’t place extended FABs over another actionable element

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

### Initial focus

Ensure the extended FAB is prioritized in the overall focus order to create an efficient experience for people who navigate UIs with assistive tech.

On mobile, the focus order may start with the [app bar](app-bars.md#overview), move to the [navigation bar](navigation-bar.md#overview), and then skip past any other content on the page to land on the extended FAB.

When using an extended FAB, both the visible label and icon should be treated as one focusable element. The extended FAB doesn’t need a tooltip because it already has a visible label.

<!-- m3-spec:cell {"share":1} -->

![A focused extended FAB in the lower right region of a mobile screen.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0dmis8z-04.png?alt=media>) — 656×600, `just m3-spec-images components/extended-fab` → `.m3-spec-cache/images/components/extended-fab/accessibility-4.png`

**Do**

Ensure extended FABs get focus when navigating with assistive technology

<!-- m3-spec:cell {"share":1} -->

![A focused extended FAB with a tooltip matching the text label.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0dmjod6-05.png?alt=media>) — 656×600, `just m3-spec-images components/extended-fab` → `.m3-spec-cache/images/components/extended-fab/accessibility-5.png`

**Don't**

Tooltips aren’t required since the extended FAB has label text

<!-- /m3-spec:row -->

### Keyboard navigation

| Keys | Actions |
| --- | --- |
| **Tab** | Moves focus to the extended FAB |
| **Space** or **Enter** | Activates the extended FAB |

### Labeling elements

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

To ensure the action is clear, use consistent icons and text labels, such as a **Compose** icon with a **Compose** text label.

The icon and text label combination should have one distinct purpose.

The accessibility label must include the same first word as the visible label. For example, if the visible button is **Create**, then the accessibility label might say **Create a new invite**.

<!-- m3-spec:cell {"share":2} -->

![Accessibility labels of an extended FAB.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0dmmjzu-06.png?alt=media>) — 1352×600, `just m3-spec-images components/extended-fab` → `.m3-spec-cache/images/components/extended-fab/accessibility-6.png`

The accessibility label reads **Compose** to match the extended FAB's displayed label

<!-- /m3-spec:row -->
