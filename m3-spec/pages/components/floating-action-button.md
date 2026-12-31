# FABs

This is a copy. The official page wins wherever this copy differs. Official pages:

- Overview: <https://m3.material.io/components/floating-action-button/overview>
- Specs: <https://m3.material.io/components/floating-action-button/specs>
- Guidelines: <https://m3.material.io/components/floating-action-button/guidelines>
- Accessibility: <https://m3.material.io/components/floating-action-button/accessibility>

Material Design 3 content by Google LLC, from the official pages above, under CC BY 4.0 (<https://creativecommons.org/licenses/by/4.0/>). Modified: converted to Markdown, without the site's chrome, images and baseline content, and with token values from tproc's store at its release ⟨2026-12-01_23-50-07⟩. This project isn't affiliated with, sponsored by or endorsed by Google. Page release 2026-12-17_12-20-16, pulled on 2026-12-30.

Left out of this copy:

- "Baseline variants" and its parts, Specs tab, a heading with the word baseline — <https://m3.material.io/components/floating-action-button/specs#ea6fec2c-66e6-4bef-b996-a1c432bf1f55>
- "Baseline color styles" and its parts, Specs tab, a heading with the word baseline — <https://m3.material.io/components/floating-action-button/specs#aef48692-f01b-4e07-b9b8-843d6aa7a31a>
- "Baseline tokens & specs" and its parts, Specs tab, a heading with the word baseline — <https://m3.material.io/components/floating-action-button/specs#cd336045-e97d-4a6d-ac23-f778fa695e3c>
- the M3 column of a variant table, Specs tab, an M3 and an M3 Expressive column — <https://m3.material.io/components/floating-action-button/specs#c8cf2fcb-ca17-44c8-8fa6-fca30e8d26a1>

## Overview

- Use a FAB for the most common or important action on a screen
- Make sure the icon in a FAB is clear and understandable
- FABs persist on the screen when content is scrolling
- Three variants: FAB, medium FAB, large FAB

![The 3 sizes of floating action buttons.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmkap9gay-01.png?alt=media>) — 2048×600, `just m3-spec-images components/floating-action-button` → `.m3-spec-cache/images/components/floating-action-button/overview-1.png`

1. FAB
2. Medium FAB
3. Large FAB

### Availability & resources

The status of this component on each platform is on the official page: <https://m3.material.io/components/floating-action-button/overview>.

### M3 Expressive update

**May 2025**

The FAB has new sizes to match the extended FAB and more color options. The small FAB is no longer recommended. [More on M3 Expressive](https://m3.material.io/blog/building-with-m3-expressive)

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Variants and naming:

- Added **medium** FAB size
- **Small** FAB size is no longer recommended
- FAB and large FAB sizes are unchanged
- FAB variants are based on size, not color

Color:

- Added tone color styles:
  - Primary
  - Secondary
  - Tertiary
- Renamed existing tonal color styles to match their token names:
  - **Primary** to **Primary container**
  - **Secondary** to **Secondary container**
  - **Tertiary** to **Tertiary container**
  - The values haven't changed
- Surface color FABs are no longer recommended

<!-- m3-spec:cell {"share":2} -->

![4 FABs showing the colors available after the expressive update.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmkc68z96-02.png?alt=media>) — 1352×600, `just m3-spec-images components/floating-action-button` → `.m3-spec-cache/images/components/floating-action-button/overview-2.png`

FABs have updated colors and sizes

<!-- /m3-spec:row -->

### Differences from M2

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![M2 circular FAB with a plus icon.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmkc69mae-03-3P.png?alt=media>) — 1004×600, `just m3-spec-images components/floating-action-button` → `.m3-spec-cache/images/components/floating-action-button/overview-3.png`

M2: FABs are circles and always have a drop shadow

<!-- m3-spec:cell {"share":1} -->

![M3 rounded corner square FAB with an artist’s palette icon.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmkc6a5yd-04.png?alt=media>) — 1004×600, `just m3-spec-images components/floating-action-button` → `.m3-spec-cache/images/components/floating-action-button/overview-4.png`

M3: FABs have a boxier shape, can use dynamic color, and include a new large FAB variation

<!-- /m3-spec:row -->

## Specs

### Variants

![An icon on the container of a FAB, medium FAB, and large FAB.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmkc6atia-01-3P.png?alt=media>) — 2048×840, `just m3-spec-images components/floating-action-button` → `.m3-spec-cache/images/components/floating-action-button/specs-1.png`

1. FAB
2. Medium FAB
3. Large FAB

### Configurations

In the expressive update, the **primary**, **secondary**, and **tertiary** set colors were renamed to **primary container**, **secondary container**, and **tertiary container** to match the actual color roles used. New primary, secondary, and tertiary color styles were created to match the corresponding color roles. [View details in the color styles section](floating-action-button.md#specs)

| Category | Configuration | M3 Expressive |
| --- | --- | --- |
| Color | Primary container, secondary container, tertiary container | Available |
| Color | Primary. secondary, tertiary | Available |

### Tokens & specs

Use the table's menu to select a token set. FAB tokens are organized by size and color. [Learn more about design tokens](../foundations/design-tokens.md#overview)

<!-- m3-spec:tokens {"type":"TOKEN_TABLE","componentId":"41587918e51cca98","sets":["FAB - Size - Regular","FAB - Size - Medium","FAB - Size - Large","FAB - Color - Tonal primary","FAB - Color - Tonal secondary","FAB - Color - Tonal tertiary","FAB - Color - Primary","FAB - Color - Secondary","FAB - Color - Tertiary"]} -->
Token values from tproc's store at release 2026-12-01_23-50-07, in the rendered context.

**FAB - Size - Regular** (`md.comp.fab`)

| Token | Value |
| --- | --- |
| `md.comp.fab.container.height` | 56px |
| `md.comp.fab.container.width` | 56px |
| `md.comp.fab.icon.size` | 24px |
| `md.comp.fab.container.shape` | md.sys.shape.corner.large |

**FAB - Size - Medium** (`md.comp.fab.medium`)

| Token | Value |
| --- | --- |
| `md.comp.fab.medium.container.height` | 80px |
| `md.comp.fab.medium.container.width` | 80px |
| `md.comp.fab.medium.container.shape` | md.sys.shape.corner.large-increased |
| `md.comp.fab.medium.icon.size` | 28px |

**FAB - Size - Large** (`md.comp.fab.large`)

| Token | Value |
| --- | --- |
| `md.comp.fab.large.container.height` | 96px |
| `md.comp.fab.large.container.width` | 96px |
| `md.comp.fab.large.container.shape` | md.sys.shape.corner.extra-large |
| `md.comp.fab.large.icon.size` | 36px |

**FAB - Color - Tonal primary** (`md.comp.fab.primary-container`)

| Token | Value |
| --- | --- |
| `md.comp.fab.primary-container.container.color` | md.sys.color.primary-container |
| `md.comp.fab.primary-container.container.shadow-color` | md.sys.color.shadow |
| `md.comp.fab.primary-container.icon.color` | md.sys.color.on-primary-container |
| `md.comp.fab.primary-container.container.elevation` | md.sys.elevation.level3 |
| `md.comp.fab.primary-container.hovered.state-layer.color` | md.sys.color.on-primary-container |
| `md.comp.fab.primary-container.hovered.state-layer.opacity` | md.sys.state.hover.state-layer-opacity |
| `md.comp.fab.primary-container.hovered.icon.color` | md.sys.color.on-primary-container |
| `md.comp.fab.primary-container.focused.state-layer.color` | md.sys.color.on-primary-container |
| `md.comp.fab.primary-container.focused.state-layer.opacity` | md.sys.state.focus.state-layer-opacity |
| `md.comp.fab.primary-container.focused.icon.color` | md.sys.color.on-primary-container |
| `md.comp.fab.primary-container.pressed.state-layer.color` | md.sys.color.on-primary-container |
| `md.comp.fab.primary-container.pressed.state-layer.opacity` | md.sys.state.pressed.state-layer-opacity |
| `md.comp.fab.primary-container.pressed.icon.color` | md.sys.color.on-primary-container |
| `md.comp.fab.primary-container.hovered.container.elevation` | md.sys.elevation.level4 |
| `md.comp.fab.primary-container.focused.container.elevation` | md.sys.elevation.level3 |
| `md.comp.fab.primary-container.pressed.container.elevation` | md.sys.elevation.level3 |

**FAB - Color - Tonal secondary** (`md.comp.fab.secondary-container`)

| Token | Value |
| --- | --- |
| `md.comp.fab.secondary-container.container.color` | md.sys.color.secondary-container |
| `md.comp.fab.secondary-container.container.shadow-color` | md.sys.color.shadow |
| `md.comp.fab.secondary-container.container.elevation` | md.sys.elevation.level3 |
| `md.comp.fab.secondary-container.icon.color` | md.sys.color.on-secondary-container |
| `md.comp.fab.secondary-container.hovered.container.elevation` | md.sys.elevation.level4 |
| `md.comp.fab.secondary-container.hovered.state-layer.color` | md.sys.color.on-secondary-container |
| `md.comp.fab.secondary-container.hovered.state-layer.opacity` | md.sys.state.hover.state-layer-opacity |
| `md.comp.fab.secondary-container.hovered.icon.color` | md.sys.color.on-secondary-container |
| `md.comp.fab.secondary-container.focused.container.elevation` | md.sys.elevation.level3 |
| `md.comp.fab.secondary-container.focused.state-layer.color` | md.sys.color.on-secondary-container |
| `md.comp.fab.secondary-container.focused.state-layer.opacity` | md.sys.state.focus.state-layer-opacity |
| `md.comp.fab.secondary-container.focused.icon.color` | md.sys.color.on-secondary-container |
| `md.comp.fab.secondary-container.pressed.container.elevation` | md.sys.elevation.level3 |
| `md.comp.fab.secondary-container.pressed.state-layer.color` | md.sys.color.on-secondary-container |
| `md.comp.fab.secondary-container.pressed.state-layer.opacity` | md.sys.state.pressed.state-layer-opacity |
| `md.comp.fab.secondary-container.pressed.icon.color` | md.sys.color.on-secondary-container |

**FAB - Color - Tonal tertiary** (`md.comp.fab.tertiary-container`)

| Token | Value |
| --- | --- |
| `md.comp.fab.tertiary-container.container.color` | md.sys.color.tertiary-container |
| `md.comp.fab.tertiary-container.container.shadow-color` | md.sys.color.shadow |
| `md.comp.fab.tertiary-container.container.elevation` | md.sys.elevation.level3 |
| `md.comp.fab.tertiary-container.icon.color` | md.sys.color.on-tertiary-container |
| `md.comp.fab.tertiary-container.hovered.container.elevation` | md.sys.elevation.level4 |
| `md.comp.fab.tertiary-container.hovered.state-layer.color` | md.sys.color.on-tertiary-container |
| `md.comp.fab.tertiary-container.hovered.state-layer.opacity` | md.sys.state.hover.state-layer-opacity |
| `md.comp.fab.tertiary-container.hovered.icon.color` | md.sys.color.on-tertiary-container |
| `md.comp.fab.tertiary-container.focused.container.elevation` | md.sys.elevation.level3 |
| `md.comp.fab.tertiary-container.focused.state-layer.color` | md.sys.color.on-tertiary-container |
| `md.comp.fab.tertiary-container.focused.state-layer.opacity` | md.sys.state.focus.state-layer-opacity |
| `md.comp.fab.tertiary-container.focused.icon.color` | md.sys.color.on-tertiary-container |
| `md.comp.fab.tertiary-container.pressed.container.elevation` | md.sys.elevation.level3 |
| `md.comp.fab.tertiary-container.pressed.state-layer.color` | md.sys.color.on-tertiary-container |
| `md.comp.fab.tertiary-container.pressed.state-layer.opacity` | md.sys.state.pressed.state-layer-opacity |
| `md.comp.fab.tertiary-container.pressed.icon.color` | md.sys.color.on-tertiary-container |

**FAB - Color - Primary** (`md.comp.fab.primary`)

| Token | Value |
| --- | --- |
| `md.comp.fab.primary.container.color` | md.sys.color.primary |
| `md.comp.fab.primary.container.shadow-color` | md.sys.color.shadow |
| `md.comp.fab.primary.container.elevation` | md.sys.elevation.level3 |
| `md.comp.fab.primary.icon.color` | md.sys.color.on-primary |
| `md.comp.fab.primary.pressed.container.elevation` | md.sys.elevation.level3 |
| `md.comp.fab.primary.pressed.state-layer.color` | md.sys.color.on-primary |
| `md.comp.fab.primary.pressed.state-layer.opacity` | md.sys.state.pressed.state-layer-opacity |
| `md.comp.fab.primary.pressed.icon.color` | md.sys.color.on-primary |
| `md.comp.fab.primary.hovered.container.elevation` | md.sys.elevation.level4 |
| `md.comp.fab.primary.hovered.state-layer.color` | md.sys.color.on-primary |
| `md.comp.fab.primary.hovered.state-layer.opacity` | md.sys.state.hover.state-layer-opacity |
| `md.comp.fab.primary.hovered.icon.color` | md.sys.color.on-primary |
| `md.comp.fab.primary.focused.container.elevation` | md.sys.elevation.level3 |
| `md.comp.fab.primary.focused.state-layer.color` | md.sys.color.on-primary |
| `md.comp.fab.primary.focused.state-layer.opacity` | md.sys.state.focus.state-layer-opacity |
| `md.comp.fab.primary.focused.icon.color` | md.sys.color.on-primary |

Left out of this table, deprecated: `md.comp.fab.primary.lowered.pressed.container.elevation`, `md.comp.fab.primary.container.shape`, `md.comp.fab.primary.container.width`, `md.comp.fab.primary.container.height`, `md.comp.fab.primary.lowered.container.elevation`, `md.comp.fab.primary.icon.size`, `md.comp.fab.primary.hover.container.elevation`, `md.comp.fab.primary.hover.state-layer.color`, `md.comp.fab.primary.hover.state-layer.opacity`, `md.comp.fab.primary.hover.icon.color`, `md.comp.fab.primary.lowered.hover.container.elevation`, `md.comp.fab.primary.focus.state-layer.color`, `md.comp.fab.primary.focus.state-layer.opacity`, `md.comp.fab.primary.focus.icon.color`, `md.comp.fab.primary.focus.container.elevation`, `md.comp.fab.primary.lowered.focus.container.elevation`, `md.comp.fab.primary.focus.indicator.color`, `md.comp.fab.primary.focus.indicator.thickness`, `md.comp.fab.primary.focus.indicator.outline.offset`.

**FAB - Color - Secondary** (`md.comp.fab.secondary`)

| Token | Value |
| --- | --- |
| `md.comp.fab.secondary.pressed.icon.color` | md.sys.color.on-secondary |
| `md.comp.fab.secondary.pressed.state-layer.opacity` | md.sys.state.pressed.state-layer-opacity |
| `md.comp.fab.secondary.pressed.container.elevation` | md.sys.elevation.level3 |
| `md.comp.fab.secondary.focused.icon.color` | md.sys.color.on-secondary |
| `md.comp.fab.secondary.focused.state-layer.opacity` | md.sys.state.focus.state-layer-opacity |
| `md.comp.fab.secondary.focused.state-layer.color` | md.sys.color.on-secondary |
| `md.comp.fab.secondary.focused.container.elevation` | md.sys.elevation.level3 |
| `md.comp.fab.secondary.hovered.icon.color` | md.sys.color.on-secondary |
| `md.comp.fab.secondary.hovered.state-layer.opacity` | md.sys.state.hover.state-layer-opacity |
| `md.comp.fab.secondary.hovered.state-layer.color` | md.sys.color.on-secondary |
| `md.comp.fab.secondary.hovered.container.elevation` | md.sys.elevation.level4 |
| `md.comp.fab.secondary.container.color` | md.sys.color.secondary |
| `md.comp.fab.secondary.container.shadow-color` | md.sys.color.shadow |
| `md.comp.fab.secondary.container.elevation` | md.sys.elevation.level3 |
| `md.comp.fab.secondary.icon.color` | md.sys.color.on-secondary |
| `md.comp.fab.secondary.pressed.state-layer.color` | md.sys.color.on-secondary |

Left out of this table, deprecated: `md.comp.fab.secondary.lowered.pressed.container.elevation`, `md.comp.fab.secondary.container.shape`, `md.comp.fab.secondary.container.width`, `md.comp.fab.secondary.container.height`, `md.comp.fab.secondary.lowered.container.elevation`, `md.comp.fab.secondary.icon.size`, `md.comp.fab.secondary.hover.container.elevation`, `md.comp.fab.secondary.hover.state-layer.color`, `md.comp.fab.secondary.hover.state-layer.opacity`, `md.comp.fab.secondary.hover.icon.color`, `md.comp.fab.secondary.lowered.hover.container.elevation`, `md.comp.fab.secondary.focus.state-layer.color`, `md.comp.fab.secondary.focus.state-layer.opacity`, `md.comp.fab.secondary.focus.icon.color`, `md.comp.fab.secondary.focus.container.elevation`, `md.comp.fab.secondary.lowered.focus.container.elevation`, `md.comp.fab.secondary.focus.indicator.color`, `md.comp.fab.secondary.focus.indicator.thickness`, `md.comp.fab.secondary.focus.indicator.outline.offset`.

**FAB - Color - Tertiary** (`md.comp.fab.tertiary`)

| Token | Value |
| --- | --- |
| `md.comp.fab.tertiary.hovered.state-layer.color` | md.sys.color.on-tertiary |
| `md.comp.fab.tertiary.container.color` | md.sys.color.tertiary |
| `md.comp.fab.tertiary.container.shadow-color` | md.sys.color.shadow |
| `md.comp.fab.tertiary.container.elevation` | md.sys.elevation.level3 |
| `md.comp.fab.tertiary.icon.color` | md.sys.color.on-tertiary |
| `md.comp.fab.tertiary.pressed.container.elevation` | md.sys.elevation.level3 |
| `md.comp.fab.tertiary.pressed.state-layer.color` | md.sys.color.on-tertiary |
| `md.comp.fab.tertiary.pressed.state-layer.opacity` | md.sys.state.pressed.state-layer-opacity |
| `md.comp.fab.tertiary.pressed.icon.color` | md.sys.color.on-tertiary |
| `md.comp.fab.tertiary.hovered.container.elevation` | md.sys.elevation.level4 |
| `md.comp.fab.tertiary.hovered.state-layer.opacity` | md.sys.state.hover.state-layer-opacity |
| `md.comp.fab.tertiary.hovered.icon.color` | md.sys.color.on-tertiary |
| `md.comp.fab.tertiary.focused.container.elevation` | md.sys.elevation.level3 |
| `md.comp.fab.tertiary.focused.state-layer.color` | md.sys.color.on-tertiary |
| `md.comp.fab.tertiary.focused.state-layer.opacity` | md.sys.state.focus.state-layer-opacity |
| `md.comp.fab.tertiary.focused.icon.color` | md.sys.color.on-tertiary |

Left out of this table, deprecated: `md.comp.fab.tertiary.lowered.pressed.container.elevation`, `md.comp.fab.tertiary.lowered.container.elevation`, `md.comp.fab.tertiary.container.height`, `md.comp.fab.tertiary.container.shape`, `md.comp.fab.tertiary.container.width`, `md.comp.fab.tertiary.icon.size`, `md.comp.fab.tertiary.hover.container.elevation`, `md.comp.fab.tertiary.lowered.hover.container.elevation`, `md.comp.fab.tertiary.hover.state-layer.color`, `md.comp.fab.tertiary.hover.state-layer.opacity`, `md.comp.fab.tertiary.hover.icon.color`, `md.comp.fab.tertiary.focus.container.elevation`, `md.comp.fab.tertiary.lowered.focus.container.elevation`, `md.comp.fab.tertiary.focus.state-layer.color`, `md.comp.fab.tertiary.focus.state-layer.opacity`, `md.comp.fab.tertiary.focus.icon.color`, `md.comp.fab.tertiary.focus.indicator.color`, `md.comp.fab.tertiary.focus.indicator.thickness`, `md.comp.fab.tertiary.focus.indicator.outline.offset`.
<!-- /m3-spec:tokens -->

### Anatomy

![2 elements of the FAB.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmkc6cml8-03-3P.png?alt=media>) — 2048×600, `just m3-spec-images components/floating-action-button` → `.m3-spec-cache/images/components/floating-action-button/specs-2.png`

1. Container

2. Icon

### Color

Color values are implemented through design tokens. For design, this means working with color values that correspond with tokens. In implementation, a color value will be a token that references a value. [Learn more about design tokens](../foundations/design-tokens.md)

#### Color styles

FABs can use several combinations of **color** and **on-color** styles, such as **primary** and **on-primary**. The following color mappings provide the same legibility and functionality, so the color mapping you use depends on style alone.

![6 FAB color styles in light and dark themes. Each style has 2 color roles, 1 for the container and icon.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmkc6diiz-04-3P.png?alt=media>) — 2048×1201, `just m3-spec-images components/floating-action-button` → `.m3-spec-cache/images/components/floating-action-button/specs-3.png`

1. Primary container & On primary container (default)
2. Secondary container & On secondary container
3. Tertiary container & On tertiary container
4. Primary & On primary
5. Secondary & On secondary
6. Tertiary & On tertiary

### States

States are visual representations used to communicate the status of a component or interactive element.  
When using a non-default color mapping for FABs, make sure the state layer color is the same as the icon color. For example, the state layer color for the **primary** color style should be `md.sys.color.primary` ⟨store 2026-12-01_23-50-07: md.ref.palette.primary40⟩.

![4 states of a FAB shown in light and dark themes.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmkc6fdu1-06-3P.png?alt=media>) — 2048×1200, `just m3-spec-images components/floating-action-button` → `.m3-spec-cache/images/components/floating-action-button/specs-4.png`

1. Enabled
2. Hovered (8% state layer) - elevation 4
3. Focused (10% state layer)
4. Pressed (10% state layer)

### Measurements

#### FAB

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![FAB size measurements.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmkc6fz4n-07-3P.png?alt=media>) — 1004×600, `just m3-spec-images components/floating-action-button` → `.m3-spec-cache/images/components/floating-action-button/specs-5.png`

FAB size measurements

<!-- m3-spec:cell {"share":1} -->

![FAB padding measurements.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmkc6gdhg-08-3P.png?alt=media>) — 1004×600, `just m3-spec-images components/floating-action-button` → `.m3-spec-cache/images/components/floating-action-button/specs-6.png`

FAB padding measurements

<!-- /m3-spec:row -->

#### Medium FAB

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Medium FAB size measurements.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmkc6gu0p-09-3P.png?alt=media>) — 1004×600, `just m3-spec-images components/floating-action-button` → `.m3-spec-cache/images/components/floating-action-button/specs-7.png`

Medium FAB size measurements

<!-- m3-spec:cell {"share":1} -->

![Medium FAB padding measurements.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmkc6ha1z-10-3P.png?alt=media>) — 1004×600, `just m3-spec-images components/floating-action-button` → `.m3-spec-cache/images/components/floating-action-button/specs-8.png`

Medium FAB padding measurements

<!-- /m3-spec:row -->

#### Large FAB

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Large FAB size measurements.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmkc6hrgc-11-3P.png?alt=media>) — 1004×600, `just m3-spec-images components/floating-action-button` → `.m3-spec-cache/images/components/floating-action-button/specs-9.png`

Large FAB size measurements

<!-- m3-spec:cell {"share":1} -->

![Large FAB padding measurements.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmkc6i508-12-3P.png?alt=media>) — 1004×600, `just m3-spec-images components/floating-action-button` → `.m3-spec-cache/images/components/floating-action-button/specs-10.png`

Large FAB padding measurements

<!-- /m3-spec:row -->

## Guidelines

![3 screens with various FAB sizes.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmx6oa0a3-01.png?alt=media>) — 2048×600, `just m3-spec-images components/floating-action-button` → `.m3-spec-cache/images/components/floating-action-button/guidelines-1.png`

FABs have multiple sizes that scale with the breakpoint

### Usage

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Use a FAB for the most important action on a screen; it appears in front of all other content.  
The FAB can be aligned left, center, or right. It can be positioned above the navigation bar, or nested within it.

<!-- m3-spec:cell {"share":2} -->

![A Compose FAB is positioned above a nav bar on a mobile email inbox.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmx6oa5x4-02.png?alt=media>) — 1352×600, `just m3-spec-images components/floating-action-button` → `.m3-spec-cache/images/components/floating-action-button/guidelines-2.png`

FABs can use dynamic color

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

There are three FAB sizes:

1. FAB
2. Medium FAB (most recommended)
3. Large FAB

Choose the FAB size based on the visual hierarchy of your layout.  
Note: The small FAB is no longer recommended.

<!-- m3-spec:cell {"share":2} -->

![3 FAB sizes.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmkappjdx-03.png?alt=media>) — 1352×600, `just m3-spec-images components/floating-action-button` → `.m3-spec-cache/images/components/floating-action-button/guidelines-3.png`

1. FAB
2. Medium FAB
3. Large FAB

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The FAB is the smallest size, and is best used in [compact windows](../foundations/layout/breakpoints.md#compact) where other actions may be present on screen.  
The medium FAB is recommended for most situations, and works best in compact and [medium windows](../foundations/layout/breakpoints.md#medium). Use it for important actions without taking up too much space.  
A large FAB is useful in any breakpoint when the layout calls for a clear and prominent primary action, but is best suited for [expanded](../foundations/layout/breakpoints.md#expanded) and larger breakpoints, where its size helps draw attention.

<!-- m3-spec:cell {"share":1} -->

![A medium FAB over an email app UI.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmkapq84r-04.png?alt=media>) — 656×600, `just m3-spec-images components/floating-action-button` → `.m3-spec-cache/images/components/floating-action-button/guidelines-4.png`

Use a medium FAB in most breakpoints

<!-- m3-spec:cell {"share":1} -->

![A large FAB over an email app UI.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmkapqn1b-05.png?alt=media>) — 656×600, `just m3-spec-images components/floating-action-button` → `.m3-spec-cache/images/components/floating-action-button/guidelines-5.png`

Use a large FAB when the primary action needs to be prominent

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![A photo feed with no FAB.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmkapr8x3-06-do.png?alt=media>) — 1004×1988, `just m3-spec-images components/floating-action-button` → `.m3-spec-cache/images/components/floating-action-button/guidelines-6.png`

**Do**

FABs are not needed on every screen, such as when images represent primary actions

<!-- m3-spec:cell {"share":1} -->

![A screen with 3 FABs makes it hard to tell what the primary action should be.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmkaps2z9-07-don't.png?alt=media>) — 1004×1988, `just m3-spec-images components/floating-action-button` → `.m3-spec-cache/images/components/floating-action-button/guidelines-7.png`

**Don't**

Don't display multiple FABs on a single screen

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

A FAB can transform into an [extended FAB](extended-fab.md#overview) on larger screens, or it can transition into a FAB menu when selected. Use a FAB menu when there are many kinds of actions relevant to the FAB.

[More on FAB menus](fab-menu.md)

<!-- m3-spec:cell {"share":1} -->

![A extended FAB saying “Share” with a less popular share icon.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmkc6tcz8-08.png?alt=media>) — 656×656, `just m3-spec-images components/floating-action-button` → `.m3-spec-cache/images/components/floating-action-button/guidelines-8.png`

Use the extended FAB when label text is necessary

<!-- m3-spec:cell {"share":1} -->

![A FAB menu showing 3 actions related to sharing.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmkc6uyqo-09.png?alt=media>) — 656×656, `just m3-spec-images components/floating-action-button` → `.m3-spec-cache/images/components/floating-action-button/guidelines-9.png`

Use the FAB menu when there are many kinds of actions relevant to the FAB

<!-- /m3-spec:row -->

### Actions

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

A FAB can trigger an action on the current screen, or it can perform an action that creates a new screen.  
A FAB promotes an important, constructive action such as:

- Create
- Favorite
- Share
- Start a process

<!-- m3-spec:cell {"share":2} -->

![FABS for 12 common actions including, create, edit, and navigate.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmkaptzjv-10.png?alt=media>) — 1352×600, `just m3-spec-images components/floating-action-button` → `.m3-spec-cache/images/components/floating-action-button/guidelines-10.png`

**Do**

Use FABs for primary, positive actions

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Avoid using a FAB for minor or destructive actions, such as:

- Archive or trash
- Alerts or errors
- Limited tasks like cutting text
- Controls better suited to a toolbar, like to adjust volume or font color

<!-- m3-spec:cell {"share":2} -->

![FABs for 18 minor or destructive actions, such as cut, trash, and volume.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmkapug9u-11.png?alt=media>) — 1352×680, `just m3-spec-images components/floating-action-button` → `.m3-spec-cache/images/components/floating-action-button/guidelines-11.png`

**Don't**

Don’t use FABs for minor, overflow, unclear, or destructive actions

<!-- /m3-spec:row -->

### Anatomy

![2 elements of a FAB.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmkapv2og-12.png?alt=media>) — 2048×600, `just m3-spec-images components/floating-action-button` → `.m3-spec-cache/images/components/floating-action-button/guidelines-12.png`

1. Container
2. Icon

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Container

The FAB is typically displayed in a square container. The container shouldn’t be covered by other elements, such as badges.  
The container must have sufficient color contrast with the surface it’s placed on.

<!-- m3-spec:cell {"share":2} -->

![A bright colored FAB has high contrast with the background.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmkaq0msf-13.png?alt=media>) — 1352×600, `just m3-spec-images components/floating-action-button` → `.m3-spec-cache/images/components/floating-action-button/guidelines-13.png`

A FAB container color needs to stand out from its background

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Icon

An icon in a FAB should be clear and understandable. When hovering over a FAB on web products, FABs should display a tooltip with an accompanying icon text label. Use a filled icon instead of an outlined icon.  
A FAB shouldn't contain notifications or actions found elsewhere on a screen.

<!-- m3-spec:cell {"share":1} -->

![4 FABs each with a simple icon.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmkaq1779-14.png?alt=media>) — 656×656, `just m3-spec-images components/floating-action-button` → `.m3-spec-cache/images/components/floating-action-button/guidelines-14.png`

**Do**

Use clear and simple icons such as add, message, or edit

<!-- m3-spec:cell {"share":1} -->

![4 FABs each with an ambiguous icon.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmkaq1wxv-15.png?alt=media>) — 656×656, `just m3-spec-images components/floating-action-button` → `.m3-spec-cache/images/components/floating-action-button/guidelines-15.png`

**Don't**

Don’t use confusing or open-ended icons to symbolize less common actions

<!-- /m3-spec:row -->

### Adaptive design

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

In [compact](../foundations/layout/breakpoints.md#compact) and [medium breakpoints](../foundations/layout/breakpoints.md#medium), the best place for the FAB is typically the lower right corner of a screen, since it’s easy to reach and is less likely to cover important content.  
In [expanded breakpoints](../foundations/layout/breakpoints.md#expanded), consider placing the FAB in the upper left corner, like in the [navigation rail](navigation-rail.md#overview). This positions it as one of the first interactive elements people see when they land on the page.  
Adjust the size of the FAB based on the context. Use a medium FAB for mobile layouts, and large FAB for tablets and large screens.

<!-- m3-spec:cell {"share":2} -->

![Large screen layout showing FAB in upper left region of the screen, below navigation rail icon.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmkaq2b6m-16.png?alt=media>) — 1352×872, `just m3-spec-images components/floating-action-button` → `.m3-spec-cache/images/components/floating-action-button/guidelines-16.png`

For large screens, place the FAB in the upper left corner

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![A screen layout with several interactive elements. A single FAB is in the navigation rail.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmkaq2qmb-17.png?alt=media>) — 1004×872, `just m3-spec-images components/floating-action-button` → `.m3-spec-cache/images/components/floating-action-button/guidelines-17.png`

**Do**

A FAB can be used within a navigation component, such as a navigation rail

<!-- m3-spec:cell {"share":1} -->

![A busy screen layout with 8 cards, each with their own FAB.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmkaq35yc-18.png?alt=media>) — 1004×872, `just m3-spec-images components/floating-action-button` → `.m3-spec-cache/images/components/floating-action-button/guidelines-18.png`

**Don't**

Individual components, such as cards, shouldn’t have their own FAB

<!-- /m3-spec:row -->

### Behaviors

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Appearing

When a FAB animates on screen, it expands outward from a central point. The icon within it can be animated as well.  
While FABs should be relevant to screen content, they aren't attached to the surface on which content appears. FABs move separately from other UI elements because of their relative importance.  
**Screen transitions**  
FABs can morph to launch related actions. When a screen changes its layout, the FAB should disappear and reappear during the transition.  
**Reappearance**  
The FAB should only reappear if it's relevant to the new screen. It should reappear in the same position, if possible.

<!-- m3-spec:cell {"share":2} -->

Video: FAB appearing from the bottom of the screen, moving to a position above the navigation bar. — 1352×714, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmx6p42wm-GM3%20-%20Button%20FAB%20-%20Guidelines-%2019%20-%20V02.mp4?alt=media>

FAB animating on screen

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Expanding

The FAB can expand and adapt to any shape using a container transform transition pattern. This includes a surface that's part of the app structure, or a surface that spans the entire screen.  
The FAB can also transition into a FAB menu.  
[More on FAB menus](fab-menu.md)

<!-- m3-spec:cell {"share":2} -->

Video: Compose FAB expands to container size, opening a draft email screen. — 1352×1338, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmx6pifj3-GM3%20-%20Button%20FAB%20-%20Guidelines-%2020%20-%20V02.mp4?alt=media>

FABs can expand and adapt to any shape

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Scrolling

FABs remain in place on scroll.  
Extended FABs can collapse into a FAB on scroll and expand on reaching the bottom of the view.

<!-- m3-spec:cell {"share":2} -->

Video: Extended FAB collapsed into a FAB when scrolling on the page. — 1352×820, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmx6p5bok-GM3%20-%20Button%20FAB%20-%20Guidelines-%2021%20-%20V02.mp4?alt=media>

FABs stay in place above a scrolling background

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Moving across tabs

When tabs are present, the FAB should briefly disappear, then reappear when the new content moves into place. This shows that the FAB is not connected to any particular tab.

<!-- m3-spec:cell {"share":2} -->

Video: FAB blinks away and reappears with new screen content. — 1352×656, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmx6p5ui9-GM3%20-%20Button%20FAB%20-%20Guidelines-%2022%20-%20V02.mp4?alt=media>

**Do**

The FAB should disappear and reappear when switching pages

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Don't animate the FAB with body content.

<!-- m3-spec:cell {"share":2} -->

Video: FAB moves horizontally when scrolling between tabs. — 1352×656, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmx6p6ltp-GM3%20-%20Button%20FAB%20-%20Guidelines-%2023%20-%20V02.mp4?alt=media>

**Don't**

Don’t keep the FAB on screen when switching pages

<!-- /m3-spec:row -->

## Accessibility

### Use cases

People should be able to do the following using assistive technology:

- Navigate to and activate the FAB
- Perform an action with the FAB
- Expand and minimize an [extended FAB](extended-fab.md#overview)

### Interaction & style

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Don't disable the FAB. If the action represented in the FAB is unavailable, the FAB shouldn't appear.

Ensure the icon has a minimum 3:1 contrast ratio with the container.

<!-- m3-spec:cell {"share":1} -->

![FAB with highly contrasting bright container and dark icon.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmalo050e-1.png?alt=media>) — 656×600, `just m3-spec-images components/floating-action-button` → `.m3-spec-cache/images/components/floating-action-button/accessibility-1.png`

**Do**

FAB icons are above the 3:1 contrast ratio

<!-- m3-spec:cell {"share":1} -->

![FAB with low-contrasting dark container and dark icon.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmalo08ew-2.png?alt=media>) — 656×600, `just m3-spec-images components/floating-action-button` → `.m3-spec-cache/images/components/floating-action-button/accessibility-2.png`

**Don't**

Avoid using colors with a contrast below 3:1

<!-- /m3-spec:row -->

### Focus

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Ensure the FAB is prioritized in the overall focus order to create an efficient experience for people who navigate UIs with assistive tech.  
On mobile, the focus order may start with the [app bar](app-bars.md#overview), move to the [navigation bar](navigation-bar.md#overview), and then skip past any other content on the page to land on the FAB.  
Consider displaying a tooltip when the FAB is focused. This is supported on web.

<!-- m3-spec:cell {"share":2} -->

![A focused FAB with a tooltip saying “Compose” appearing below it.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmkaqbeez-03.png?alt=media>) — 1352×600, `just m3-spec-images components/floating-action-button` → `.m3-spec-cache/images/components/floating-action-button/accessibility-3.png`

Tooltips surface the FAB’s label when focused

<!-- /m3-spec:row -->

### Layout & position

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

To make it easier for users of screen readers to reach a primary action such as a FAB on [expanded breakpoints](../foundations/layout/breakpoints.md#expanded), consider placing the FAB in the upper left region.  
However, it’s critical to test placement options with users to see if the upper left region is the best position in all browser windows. For [compact](../foundations/layout/breakpoints.md#compact) and [medium breakpoints](../foundations/layout/breakpoints.md#medium), the best place for the FAB is the lower right corner of a screen.

<!-- m3-spec:cell {"share":1} -->

![FAB in the lower right region of a small screen.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmkaqbxv8-04.png?alt=media>) — 656×600, `just m3-spec-images components/floating-action-button` → `.m3-spec-cache/images/components/floating-action-button/accessibility-4.png`

In compact windows, place the FAB in the bottom trailing edge

<!-- m3-spec:cell {"share":1} -->

![FAB in the upper left region of a large screen.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmkaqcdup-05.png?alt=media>) — 656×600, `just m3-spec-images components/floating-action-button` → `.m3-spec-cache/images/components/floating-action-button/accessibility-5.png`

In expanded windows, place the FAB in the navigation rail

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

To ensure accessibility for keyboard users on the web, avoid positioning the FAB in a way that completely obscures the focus indicator of an actionable element.  
It’s okay to partially cover the desired element, as long as the focus indicators are still visible.

<!-- m3-spec:cell {"share":1} -->

![FAB in the lower right region doesn’t obscure the focus indicator of an actionable icon.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmkaqcwm1-06.png?alt=media>) — 1312×1200, `just m3-spec-images components/floating-action-button` → `.m3-spec-cache/images/components/floating-action-button/accessibility-6.png`

**Do**

The FAB can partially cover an actionable element, as long as the focus indicator is still clearly visible

<!-- m3-spec:cell {"share":1} -->

![FAB in the lower right region obscures an actionable icon and its focus indicator.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmkbecw5o-07.png?alt=media>) — 1312×1200, `just m3-spec-images components/floating-action-button` → `.m3-spec-cache/images/components/floating-action-button/accessibility-7.png`

**Don't**

Don’t completely obscure an actionable element and its focus indicator

<!-- /m3-spec:row -->

### Keyboard navigation

| **Keys** | **Actions** |
| --- | --- |
| **Tab** | Focus lands on the FAB |
| **Space** or **Enter** | Perform the default action on an item |

### Labeling elements

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The accessibility label should describe the action that the button is performing, such as **Compose a new message**.

<!-- m3-spec:cell {"share":2} -->

![Accessibility label and accessibility role of a FAB.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmkaqdy3m-08.png?alt=media>) — 1352×600, `just m3-spec-images components/floating-action-button` → `.m3-spec-cache/images/components/floating-action-button/accessibility-8.png`

The accessibility label of the FAB with a pencil icon describes the action of composing a new message

<!-- /m3-spec:row -->
