# FAB menu

This is a copy. The official page wins wherever this copy differs. Official pages:

- Overview: <https://m3.material.io/components/fab-menu/overview>
- Specs: <https://m3.material.io/components/fab-menu/specs>
- Guidelines: <https://m3.material.io/components/fab-menu/guidelines>
- Accessibility: <https://m3.material.io/components/fab-menu/accessibility>

Material Design 3 content by Google LLC, from the official pages above, under CC BY 4.0 (<https://creativecommons.org/licenses/by/4.0/>). Modified: converted to Markdown, without the site's chrome, images and baseline content, and with token values from tproc's store at its release ⟨2026-12-17_12-20-16⟩. This project isn't affiliated with, sponsored by or endorsed by Google. Page release 2026-12-17_12-20-16, pulled on 2026-12-30.

Left out of this copy:

- the M3 column of a variant table, Specs tab, an M3 and an M3 Expressive column — <https://m3.material.io/components/fab-menu/specs#5ef475a0-52bc-4903-90a9-19a3ef2c6316>
- the M3 column of a variant table, Specs tab, an M3 and an M3 Expressive column — <https://m3.material.io/components/fab-menu/specs#5f319394-f8e0-4d01-b589-2478a8e024c9>

## Overview

- Opens from a [FAB](floating-action-button.md#overview) to show 2–6 related actions floating on screen
- One FAB menu size for all sizes of FABs
- Not used with [extended FABs](extended-fab.md#overview)
- Available in primary, secondary, and tertiary color sets

![3 FAB menus in different color schemes.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0aj37mw-01.png?alt=media>) — 2048×600, `just m3-spec-images components/fab-menu` → `.m3-spec-cache/images/components/fab-menu/overview-1.png`

The FAB menu comes in three color sets: primary, secondary, tertiary

### Availability & resources

The status of this component on each platform is on the official page: <https://m3.material.io/components/fab-menu/overview>.

### M3 Expressive update

**May 2025**

The FAB menu adds more options to the FAB. It should replace the speed dial and any usage of stacked small FABs. [More on M3 Expressive](https://m3.material.io/blog/building-with-m3-expressive)

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

New component added to catalog:

- One menu size that pairs with any FAB
- Replaces any usage of stacked small FABs

Color:

- Contrasting close button and item colors
- Supports dynamic color
- Compatible with any FAB color style

<!-- m3-spec:cell {"share":2} -->

![4 screens. The FAB menu is on the first, and 3 FABs of different sizes are on the others.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0aj3ip6-02.png?alt=media>) — 1352×622, `just m3-spec-images components/fab-menu` → `.m3-spec-cache/images/components/fab-menu/overview-2.png`

The FAB menu uses contrasting color and large items to focus attention. It can open from any size FAB.

<!-- /m3-spec:row -->

### Differences from M2

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![M2 speed dial.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0aj3w24-Diff%20GM2.png?alt=media>) — 1004×600, `just m3-spec-images components/fab-menu` → `.m3-spec-cache/images/components/fab-menu/overview-3.png`

M2: The speed dial used small round FABs

<!-- m3-spec:cell {"share":1} -->

![GM3 FAB menu.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0aj42vs-Diff%20GM3%20Expressive.png?alt=media>) — 1004×600, `just m3-spec-images components/fab-menu` → `.m3-spec-cache/images/components/fab-menu/overview-4.png`

M3: The FAB menu uses dynamic color and a larger item size

<!-- /m3-spec:row -->

## Specs

### Variants

![The FAB menu in its single variant.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fma3q0apv-01-3p.png?alt=media>) — 2048×600, `just m3-spec-images components/fab-menu` → `.m3-spec-cache/images/components/fab-menu/specs-1.png`

There’s one variant of FAB menu

| Variant | M3 Expressive |
| --- | --- |
| FAB menu | Available |

### Configurations

![3 color configurations of FAB menus.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fma3q1bvc-02-3p.png?alt=media>) — 2048×788, `just m3-spec-images components/fab-menu` → `.m3-spec-cache/images/components/fab-menu/specs-2.png`

Three color sets:

1. Primary
2. Secondary
3. Tertiary

| Category | Configuration | M3 Expressive |
| --- | --- | --- |
| Color | Primary set, secondary set, tertiary set | Available |

### Tokens & specs

Use the table's menu to switch token sets. The FAB menu has a common token set and six color sets, three for each element (close button and menu item). [Learn about design tokens](../foundations/design-tokens.md#overview)

<!-- m3-spec:tokens {"type":"TOKEN_TABLE","componentId":"1a076cec8bc202c2","sets":["FAB menu - Common","FAB menu close button - Color - Primary","FAB menu close button - Color - Secondary","FAB menu close button - Color - Tertiary","FAB menu list items - Color - Primary","FAB menu list items - Color - Secondary","FAB menu list items - Color - Tertiary"]} -->
Token values from tproc's store at release 2026-12-17_12-20-16, in the rendered context.

**FAB menu - Common** (`md.comp.fab-menu`)

| Token | Value |
| --- | --- |
| `md.comp.fab-menu.menu-item.trailing-space` | md.sys.measurement.space300 |
| `md.comp.fab-menu.menu-item.between-space` | md.sys.measurement.space50 |
| `md.comp.fab-menu.menu-item.icon-label-space` | md.sys.measurement.space100 |
| `md.comp.fab-menu.menu-item.leading-space` | md.sys.measurement.space300 |
| `md.comp.fab-menu.menu-item.container.shape` | md.sys.shape.corner.full |
| `md.comp.fab-menu.menu-item.container.elevation` | md.sys.elevation.level0 |
| `md.comp.fab-menu.menu-item.icon.size` | 24px |
| `md.comp.fab-menu.menu-item.label-text` | md.sys.typescale.title-medium |
| `md.comp.fab-menu.menu-item.container.height` | 56px |
| `md.comp.fab-menu.close-button.container.height` | 56px |
| `md.comp.fab-menu.close-button.container.width` | 56px |
| `md.comp.fab-menu.close-button.icon.size` | 20px |
| `md.comp.fab-menu.close-button.between-space` | md.sys.measurement.space100 |
| `md.comp.fab-menu.close-button.container.shape` | md.sys.shape.corner.full |
| `md.comp.fab-menu.close-button.container.elevation` | md.sys.elevation.level3 |

**FAB menu close button - Color - Primary** (`md.comp.fab-menu.primary.close-button`)

| Token | Value |
| --- | --- |
| `md.comp.fab-menu.primary.close-button.container.color` | md.sys.color.primary |
| `md.comp.fab-menu.primary.close-button.container.shadow-color` | md.sys.color.shadow |
| `md.comp.fab-menu.primary.close-button.icon.color` | md.sys.color.on-primary |
| `md.comp.fab-menu.primary.close-button.hovered.container.elevation` | md.sys.elevation.level4 |
| `md.comp.fab-menu.primary.close-button.hovered.state-layer.color` | md.sys.color.on-primary |
| `md.comp.fab-menu.primary.close-button.hovered.state-layer.opacity` | md.sys.state.hover.state-layer-opacity |
| `md.comp.fab-menu.primary.close-button.hovered.icon.color` | md.sys.color.on-primary |
| `md.comp.fab-menu.primary.close-button.focused.container.elevation` | md.sys.elevation.level3 |
| `md.comp.fab-menu.primary.close-button.focused.state-layer.color` | md.sys.color.on-primary |
| `md.comp.fab-menu.primary.close-button.focused.state-layer.opacity` | md.sys.state.focus.state-layer-opacity |
| `md.comp.fab-menu.primary.close-button.focused.icon.color` | md.sys.color.on-primary |
| `md.comp.fab-menu.primary.close-button.pressed.container.elevation` | md.sys.elevation.level3 |
| `md.comp.fab-menu.primary.close-button.pressed.state-layer.color` | md.sys.color.on-primary |
| `md.comp.fab-menu.primary.close-button.pressed.state-layer.opacity` | md.sys.state.pressed.state-layer-opacity |
| `md.comp.fab-menu.primary.close-button.pressed.icon.color` | md.sys.color.on-primary |

**FAB menu close button - Color - Secondary** (`md.comp.fab-menu.secondary.close-button`)

| Token | Value |
| --- | --- |
| `md.comp.fab-menu.secondary.close-button.container.color` | md.sys.color.secondary |
| `md.comp.fab-menu.secondary.close-button.container.shadow-color` | md.sys.color.shadow |
| `md.comp.fab-menu.secondary.close-button.icon.color` | md.sys.color.on-secondary |
| `md.comp.fab-menu.secondary.close-button.hovered.container.elevation` | md.sys.elevation.level4 |
| `md.comp.fab-menu.secondary.close-button.hovered.state-layer.color` | md.sys.color.on-secondary |
| `md.comp.fab-menu.secondary.close-button.hovered.state-layer.opacity` | md.sys.state.hover.state-layer-opacity |
| `md.comp.fab-menu.secondary.close-button.hovered.icon.color` | md.sys.color.on-secondary |
| `md.comp.fab-menu.secondary.close-button.focused.container.elevation` | md.sys.elevation.level3 |
| `md.comp.fab-menu.secondary.close-button.focused.state-layer.color` | md.sys.color.on-secondary |
| `md.comp.fab-menu.secondary.close-button.focused.state-layer.opacity` | md.sys.state.focus.state-layer-opacity |
| `md.comp.fab-menu.secondary.close-button.focused.icon.color` | md.sys.color.on-secondary |
| `md.comp.fab-menu.secondary.close-button.pressed.container.elevation` | md.sys.elevation.level3 |
| `md.comp.fab-menu.secondary.close-button.pressed.state-layer.color` | md.sys.color.on-secondary |
| `md.comp.fab-menu.secondary.close-button.pressed.state-layer.opacity` | md.sys.state.pressed.state-layer-opacity |
| `md.comp.fab-menu.secondary.close-button.pressed.icon.color` | md.sys.color.on-secondary |

**FAB menu close button - Color - Tertiary** (`md.comp.fab-menu.tertiary.close-button`)

| Token | Value |
| --- | --- |
| `md.comp.fab-menu.tertiary.close-button.icon.color` | md.sys.color.on-tertiary |
| `md.comp.fab-menu.tertiary.close-button.hovered.container.elevation` | md.sys.elevation.level4 |
| `md.comp.fab-menu.tertiary.close-button.hovered.state-layer.color` | md.sys.color.on-tertiary |
| `md.comp.fab-menu.tertiary.close-button.hovered.state-layer.opacity` | md.sys.state.hover.state-layer-opacity |
| `md.comp.fab-menu.tertiary.close-button.hovered.icon.color` | md.sys.color.on-tertiary |
| `md.comp.fab-menu.tertiary.close-button.focused.container.elevation` | md.sys.elevation.level3 |
| `md.comp.fab-menu.tertiary.close-button.focused.state-layer.color` | md.sys.color.on-tertiary |
| `md.comp.fab-menu.tertiary.close-button.focused.state-layer.opacity` | md.sys.state.focus.state-layer-opacity |
| `md.comp.fab-menu.tertiary.close-button.focused.icon.color` | md.sys.color.on-tertiary |
| `md.comp.fab-menu.tertiary.close-button.pressed.container.elevation` | md.sys.elevation.level3 |
| `md.comp.fab-menu.tertiary.close-button.pressed.state-layer.color` | md.sys.color.on-tertiary |
| `md.comp.fab-menu.tertiary.close-button.pressed.state-layer.opacity` | md.sys.state.pressed.state-layer-opacity |
| `md.comp.fab-menu.tertiary.close-button.pressed.icon.color` | md.sys.color.on-tertiary |
| `md.comp.fab-menu.tertiary.close-button.container.color` | md.sys.color.tertiary |
| `md.comp.fab-menu.tertiary.close-button.container.shadow-color` | md.sys.color.shadow |

**FAB menu list items - Color - Primary** (`md.comp.fab-menu.primary-container`)

| Token | Value |
| --- | --- |
| `md.comp.fab-menu.primary-container.list-item.container.color` | md.sys.color.primary-container |
| `md.comp.fab-menu.primary-container.list-item.container.shadow-color` | md.sys.color.shadow |
| `md.comp.fab-menu.primary-container.list-item.icon.color` | md.sys.color.on-primary-container |
| `md.comp.fab-menu.primary-container.list-item.label-text.color` | md.sys.color.on-primary-container |
| `md.comp.fab-menu.primary-container.list-item.hovered.container.elevation` | md.sys.elevation.level4 |
| `md.comp.fab-menu.primary-container.list-item.hovered.state-layer.color` | md.sys.color.on-primary-container |
| `md.comp.fab-menu.primary-container.list-item.hovered.state-layer.opacity` | md.sys.state.hover.state-layer-opacity |
| `md.comp.fab-menu.primary-container.list-item.hovered.icon.color` | md.sys.color.on-primary-container |
| `md.comp.fab-menu.primary-container.list-item.hovered.label-text.color` | md.sys.color.on-primary-container |
| `md.comp.fab-menu.primary-container.list-item.focused.container.elevation` | md.sys.elevation.level3 |
| `md.comp.fab-menu.primary-container.list-item.focused.state-layer.color` | md.sys.color.on-primary-container |
| `md.comp.fab-menu.primary-container.list-item.focused.state-layer.opacity` | md.sys.state.focus.state-layer-opacity |
| `md.comp.fab-menu.primary-container.list-item.focused.icon.color` | md.sys.color.on-primary-container |
| `md.comp.fab-menu.primary-container.list-item.focused.label-text.color` | md.sys.color.on-primary-container |
| `md.comp.fab-menu.primary-container.list-item.pressed.container.elevation` | md.sys.elevation.level3 |
| `md.comp.fab-menu.primary-container.list-item.pressed.state-layer.color` | md.sys.color.on-primary-container |
| `md.comp.fab-menu.primary-container.list-item.pressed.state-layer.opacity` | md.sys.state.pressed.state-layer-opacity |
| `md.comp.fab-menu.primary-container.list-item.pressed.icon.color` | md.sys.color.on-primary-container |
| `md.comp.fab-menu.primary-container.list-item.pressed.label-text.color` | md.sys.color.on-primary-container |

**FAB menu list items - Color - Secondary** (`md.comp.fab-menu.secondary-container`)

| Token | Value |
| --- | --- |
| `md.comp.fab-menu.secondary-container.list-item.container.color` | md.sys.color.secondary-container |
| `md.comp.fab-menu.secondary-container.list-item.container.shadow-color` | md.sys.color.shadow |
| `md.comp.fab-menu.secondary-container.list-item.icon.color` | md.sys.color.on-secondary-container |
| `md.comp.fab-menu.secondary-container.list-item.label-text.color` | md.sys.color.on-secondary-container |
| `md.comp.fab-menu.secondary-container.list-item.hovered.container.elevation` | md.sys.elevation.level4 |
| `md.comp.fab-menu.secondary-container.list-item.hovered.state-layer.color` | md.sys.color.on-secondary-container |
| `md.comp.fab-menu.secondary-container.list-item.hovered.state-layer.opacity` | md.sys.state.hover.state-layer-opacity |
| `md.comp.fab-menu.secondary-container.list-item.hovered.icon.color` | md.sys.color.on-secondary-container |
| `md.comp.fab-menu.secondary-container.list-item.hovered.label-text.color` | md.sys.color.on-secondary-container |
| `md.comp.fab-menu.secondary-container.list-item.focused.container.elevation` | md.sys.elevation.level3 |
| `md.comp.fab-menu.secondary-container.list-item.focused.state-layer.color` | md.sys.color.on-secondary-container |
| `md.comp.fab-menu.secondary-container.list-item.focused.state-layer.opacity` | md.sys.state.focus.state-layer-opacity |
| `md.comp.fab-menu.secondary-container.list-item.focused.icon.color` | md.sys.color.on-secondary-container |
| `md.comp.fab-menu.secondary-container.list-item.focused.label-text.color` | md.sys.color.on-secondary-container |
| `md.comp.fab-menu.secondary-container.list-item.pressed.container.elevation` | md.sys.elevation.level3 |
| `md.comp.fab-menu.secondary-container.list-item.pressed.state-layer.color` | md.sys.color.on-secondary-container |
| `md.comp.fab-menu.secondary-container.list-item.pressed.state-layer.opacity` | md.sys.state.pressed.state-layer-opacity |
| `md.comp.fab-menu.secondary-container.list-item.pressed.icon.color` | md.sys.color.on-secondary-container |
| `md.comp.fab-menu.secondary-container.list-item.pressed.label-text.color` | md.sys.color.on-secondary-container |

**FAB menu list items - Color - Tertiary** (`md.comp.fab-menu.tertiary-container`)

| Token | Value |
| --- | --- |
| `md.comp.fab-menu.tertiary-container.list-item.focused.state-layer.color` | md.sys.color.on-tertiary-container |
| `md.comp.fab-menu.tertiary-container.list-item.focused.state-layer.opacity` | md.sys.state.focus.state-layer-opacity |
| `md.comp.fab-menu.tertiary-container.list-item.focused.icon.color` | md.sys.color.on-tertiary-container |
| `md.comp.fab-menu.tertiary-container.list-item.focused.label-text.color` | md.sys.color.on-tertiary-container |
| `md.comp.fab-menu.tertiary-container.list-item.pressed.container.elevation` | md.sys.elevation.level3 |
| `md.comp.fab-menu.tertiary-container.list-item.pressed.state-layer.color` | md.sys.color.on-tertiary-container |
| `md.comp.fab-menu.tertiary-container.list-item.pressed.state-layer.opacity` | md.sys.state.pressed.state-layer-opacity |
| `md.comp.fab-menu.tertiary-container.list-item.pressed.icon.color` | md.sys.color.on-tertiary-container |
| `md.comp.fab-menu.tertiary-container.list-item.pressed.label-text.color` | md.sys.color.on-tertiary-container |
| `md.comp.fab-menu.tertiary-container.list-item.container.color` | md.sys.color.tertiary-container |
| `md.comp.fab-menu.tertiary-container.list-item.container.shadow-color` | md.sys.color.shadow |
| `md.comp.fab-menu.tertiary-container.list-item.icon.color` | md.sys.color.on-tertiary-container |
| `md.comp.fab-menu.tertiary-container.list-item.label-text.color` | md.sys.color.on-tertiary-container |
| `md.comp.fab-menu.tertiary-container.list-item.hovered.container.elevation` | md.sys.elevation.level4 |
| `md.comp.fab-menu.tertiary-container.list-item.hovered.state-layer.color` | md.sys.color.on-tertiary-container |
| `md.comp.fab-menu.tertiary-container.list-item.hovered.state-layer.opacity` | md.sys.state.hover.state-layer-opacity |
| `md.comp.fab-menu.tertiary-container.list-item.hovered.icon.color` | md.sys.color.on-tertiary-container |
| `md.comp.fab-menu.tertiary-container.list-item.hovered.label-text.color` | md.sys.color.on-tertiary-container |
| `md.comp.fab-menu.tertiary-container.list-item.focused.container.elevation` | md.sys.elevation.level3 |
<!-- /m3-spec:tokens -->

### Anatomy

![2 elements of a FAB menu.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fma3q41o4-03-3p.png?alt=media>) — 2048×600, `just m3-spec-images components/fab-menu` → `.m3-spec-cache/images/components/fab-menu/specs-3.png`

1. Close button
2. Menu item

![5 FAB menus showing the range of 2–6 items.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fma3q4pvy-04-3p.png?alt=media>) — 2048×1200, `just m3-spec-images components/fab-menu` → `.m3-spec-cache/images/components/fab-menu/specs-4.png`

The FAB menu can have up to six items

### Color

Color values are implemented through design tokens. For designers, this means working with color values that correspond with tokens. In implementation, a color value will be a token that references a value. [Learn more about design tokens](../foundations/design-tokens.md#overview)

![12 colors of the FAB menu.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fma3q6ipd-05-3p.png?alt=media>) — 2048×800, `just m3-spec-images components/fab-menu` → `.m3-spec-cache/images/components/fab-menu/specs-5.png`

1. On primary container
2. Primary container
3. On primary
4. Primary
5. On secondary container
6. Secondary container
7. On secondary
8. Secondary
9. On tertiary container
10. Tertiary container
11. On tertiary
12. Tertiary

### States

States are visual representations used to communicate the status of a component or interactive element. [Learn more about interaction states](../foundations/interaction/states.md)

#### Close button

![4 states of the FAB menu close button.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fma3q7h0v-06-3p.png?alt=media>) — 2048×1200, `just m3-spec-images components/fab-menu` → `.m3-spec-cache/images/components/fab-menu/specs-6.png`

Close button states in light and dark themes:

1. Enabled
2. Hovered
3. Focused
4. Pressed

#### Menu item

![4 states of the FAB menu items.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fma3q8bqk-07-3p.png?alt=media>) — 2048×1200, `just m3-spec-images components/fab-menu` → `.m3-spec-cache/images/components/fab-menu/specs-7.png`

Menu item states in light and dark themes:

1. Enabled
2. Hovered
3. Focused
4. Pressed

### Measurements

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

FAB menu items share the same measurements as the medium [button](buttons.md#overview) specs.

The close button should always be 56dp.

<!-- m3-spec:cell {"share":2} -->

![FAB menu size measurements.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fma3qcpur-08-3p.png?alt=media>) — 1352×600, `just m3-spec-images components/fab-menu` → `.m3-spec-cache/images/components/fab-menu/specs-8.png`

FAB menu size measurements

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The FAB menu animates from the top trailing edge of the FAB to ensure a smooth animation.

<!-- m3-spec:cell {"share":1} -->

![FAB on a mobile screen with 16dp margins annotated.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fma3qf9rm-08-3p.png?alt=media>) — 656×600, `just m3-spec-images components/fab-menu` → `.m3-spec-cache/images/components/fab-menu/specs-9.png`

The FAB should always have 16dp margins

<!-- m3-spec:cell {"share":1} -->

![FAB menu opened from a FAB has matching margins of 16dp.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fma3qfqs9-10-3p.png?alt=media>) — 656×600, `just m3-spec-images components/fab-menu` → `.m3-spec-cache/images/components/fab-menu/specs-10.png`

The close button and FAB share the top trailing corner as an anchor and appear in the same place

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Larger FABs will place the FAB menu slightly higher, with larger margins underneath.

<!-- m3-spec:cell {"share":1} -->

![Medium FAB on a mobile screen with 16dp margins annotated.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fma3qhher-11-3p.png?alt=media>) — 656×600, `just m3-spec-images components/fab-menu` → `.m3-spec-cache/images/components/fab-menu/specs-11.png`

The medium FAB placement has 16dp margins

<!-- m3-spec:cell {"share":1} -->

![FAB menu opened from the medium FAB has a 40dp margin from bottom of screen.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fma3qhtwe-12-3p.png?alt=media>) — 656×600, `just m3-spec-images components/fab-menu` → `.m3-spec-cache/images/components/fab-menu/specs-12.png`

The close button is placed higher to align with the top of the medium FAB

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

<!-- m3-spec:cell {"share":1} -->

![Large FAB on a mobile screen with 16dp margins annotated.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fma3qj0c0-13-3p.png?alt=media>) — 656×600, `just m3-spec-images components/fab-menu` → `.m3-spec-cache/images/components/fab-menu/specs-13.png`

The large FAB placement has 16dp margins

<!-- m3-spec:cell {"share":1} -->

![FAB menu opened from the large FAB has a 56dp margin from bottom of screen.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fma3qjff7-14-3p.png?alt=media>) — 656×600, `just m3-spec-images components/fab-menu` → `.m3-spec-cache/images/components/fab-menu/specs-14.png`

The close button is placed higher to align with the top of the large FAB

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

On web, the FAB menu opens from the FAB, and inherits its states and specs from the baseline [menu](menus.md#overview) component.

The gap between the FAB and menu can vary, but 4dp is recommended.

<!-- m3-spec:cell {"share":2} -->

![FAB menu on web states and specifications.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmn7ox1xs-04-3P.png?alt=media>) — 2048×1928, `just m3-spec-images components/fab-menu` → `.m3-spec-cache/images/components/fab-menu/specs-15.png`

Spacing and interaction on FAB menu for web:

1. Enabled
2. Hovered
3. Selected

<!-- /m3-spec:row -->

## Guidelines

![On a page of music albums, a FAB menu shows options to make a new playlist, collection, or station.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0al2scq-01.png?alt=media>) — 2048×720, `just m3-spec-images components/fab-menu` → `.m3-spec-cache/images/components/fab-menu/guidelines-1.png`

Use the FAB menu to show multiple related actions in a prominent, expressive style

### Usage

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

A FAB menu opens from a FAB to show multiple related actions. It should always appear in the same place as the FAB that opened it.

This makes actions immediately accessible, and keeps the UI clean by concealing actions when they’re not needed.

Don’t open a FAB menu from an [extended FAB](extended-fab.md#overview) or any other component.

<!-- m3-spec:cell {"share":2} -->

![1 mobile screen with a FAB, 1 with a FAB menu. Both are right aligned.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0al39xa-02.png?alt=media>) — 1352×724, `just m3-spec-images components/fab-menu` → `.m3-spec-cache/images/components/fab-menu/guidelines-2.png`

The FAB menu should always open from a FAB

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The FAB menu should be aligned to the trailing edge of the window.

In right-to-left (RTL) languages, this means the FAB and FAB menu should be aligned to the left edge, and the layout of elements should be mirrored.

<!-- m3-spec:cell {"share":2} -->

![1 mobile screen with a FAB, 1 with a FAB menu. Both are left aligned and mirrored for a right-to-left language.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0al3tfx-03.png?alt=media>) — 1352×724, `just m3-spec-images components/fab-menu` → `.m3-spec-cache/images/components/fab-menu/guidelines-3.png`

In RTL languages, the FAB menu should be left-aligned with the icon and text placement mirrored

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

FAB menus can contain 2–6 items. These should be closely related under a single action, like **Share**.

Avoid grouping unrelated actions in the same FAB menu.

<!-- m3-spec:cell {"share":1} -->

![A FAB menu with 5 options on a photo gallery UI.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0al46l0-04.png?alt=media>) — 656×984, `just m3-spec-images components/fab-menu` → `.m3-spec-cache/images/components/fab-menu/guidelines-4.png`

**Do**

FAB menus can have 2-6 items

<!-- m3-spec:cell {"share":1} -->

![A FAB menu with 1 option on a photo gallery UI.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0al4jux-05.png?alt=media>) — 656×984, `just m3-spec-images components/fab-menu` → `.m3-spec-cache/images/components/fab-menu/guidelines-5.png`

**Don't**

Don’t use a FAB menu with one item

<!-- /m3-spec:row -->

When a FAB is paired with other components, like the [floating toolbar](toolbars.md#overview) or [navigation rail](navigation-rail.md#overview), don’t use the FAB menu. This prevents cognitive overload and interface clutter.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![A toolbar with a FAB directly next to it.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0al73q3-06.png?alt=media>) — 1004×600, `just m3-spec-images components/fab-menu` → `.m3-spec-cache/images/components/fab-menu/guidelines-6.png`

**Do**

FABs can be placed next to toolbars and other components

<!-- m3-spec:cell {"share":1} -->

![A toolbar with a FAB menu next to it.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0al7run-07.png?alt=media>) — 1004×600, `just m3-spec-images components/fab-menu` → `.m3-spec-cache/images/components/fab-menu/guidelines-7.png`

**Don't**

Don't use a FAB menu with a toolbar or navigation rail

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Color sets

FAB menus have three color sets: primary, secondary, and tertiary. Use the color set that best matches the FAB color style.

Use the primary FAB menu color set with the **primary** or **primary container** FAB color styles.

<!-- m3-spec:cell {"share":2} -->

![A FAB menu using the primary color set.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0al91ki-08.png?alt=media>) — 1352×724, `just m3-spec-images components/fab-menu` → `.m3-spec-cache/images/components/fab-menu/guidelines-8.png`

A primary FAB is paired with a primary FAB menu

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Use the secondary FAB menu color set with the **secondary** or **secondary container** FAB color styles.

<!-- m3-spec:cell {"share":2} -->

![A FAB menu using the secondary color set.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0alljh0-09.png?alt=media>) — 1352×724, `just m3-spec-images components/fab-menu` → `.m3-spec-cache/images/components/fab-menu/guidelines-9.png`

A secondary FAB is paired with a secondary FAB menu

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Use the tertiary FAB menu color set with the **tertiary** or **tertiary container** FAB color styles.

<!-- m3-spec:cell {"share":2} -->

![A FAB menu using the tertiary color set.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0almfyg-10.png?alt=media>) — 1352×724, `just m3-spec-images components/fab-menu` → `.m3-spec-cache/images/components/fab-menu/guidelines-10.png`

A tertiary FAB is paired with a tertiary FAB menu

<!-- /m3-spec:row -->

### Anatomy

![2 elements of a FAB menu.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0alqq5m-11.png?alt=media>) — 2048×600, `just m3-spec-images components/fab-menu` → `.m3-spec-cache/images/components/fab-menu/guidelines-11.png`

1. Close button
2. List item

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

FAB menu items should always have label text. The icons shouldn’t be removed since they make each item easy to identify.

<!-- m3-spec:cell {"share":1} -->

![A FAB menu with 3 options for selecting Food, People, or Nature. There are no icons next to the text.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0alqzgn-12.png?alt=media>) — 656×600, `just m3-spec-images components/fab-menu` → `.m3-spec-cache/images/components/fab-menu/guidelines-12.png`

**Caution**

Only remove the icon if necessary. The icon provides a differentiation between items.

<!-- m3-spec:cell {"share":1} -->

![A FAB menu with 3 options for selecting Food, People, or Nature. The options are only icons, no text.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0feodak-13.png?alt=media>) — 656×600, `just m3-spec-images components/fab-menu` → `.m3-spec-cache/images/components/fab-menu/guidelines-13.png`

**Don't**

Don’t remove the label

<!-- /m3-spec:row -->

The list item should always hug its contents and look consistent. Avoid truncating text or setting fixed widths. All FAB menu elements should be rounded.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![A FAB menu used out of the box with no configurations.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0alssof-14.png?alt=media>) — 656×600, `just m3-spec-images components/fab-menu` → `.m3-spec-cache/images/components/fab-menu/guidelines-14.png`

**Do**

Keep the padding between the container and icon, icon and text, and text and container consistent

<!-- m3-spec:cell {"share":1} -->

![FAB menu items are equal width despite having different lengths of text.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0alt3lp-15.png?alt=media>) — 656×600, `just m3-spec-images components/fab-menu` → `.m3-spec-cache/images/components/fab-menu/guidelines-15.png`

**Don't**

Don’t expand container sizes

<!-- m3-spec:cell {"share":1} -->

![FAB menu items are square instead of round.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0altd3s-16.png?alt=media>) — size not given, `just m3-spec-images components/fab-menu` → `.m3-spec-cache/images/components/fab-menu/guidelines-16.png`

**Don't**

Don’t change FAB menu shapes

<!-- /m3-spec:row -->

### Adaptive layout

The FAB menu can open from any sized [FAB](floating-action-button.md#overview). Use with a FAB size suitable for the window size class. For example, larger FABs are recommended for larger windows.

Video: The same FAB menu used in medium and compact window sizes. — size not given, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmc0tzxol-GM3_Expressive_FAB_Guidelines_FAB-Menu%20D_v01.mp4?alt=media>

The FAB menu works in any window size. Pair it with the FAB suitable for that window size.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The FAB menu should remain anchored to the same corner or edge regardless of window size.

In large and extra large windows, the FAB and FAB menu margins should increase from 16dp to 24dp.

<!-- m3-spec:cell {"share":2} -->

![A FAB menu with 24dp margins from the edge of the window.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0alwg82-18.png?alt=media>) — 1352×960, `just m3-spec-images components/fab-menu` → `.m3-spec-cache/images/components/fab-menu/guidelines-17.png`

On desktop, use larger FABs and margins

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

On web, the FAB menu uses a [menu](menus.md#overview) component for an experience that's consistent with other desktop apps.

<!-- m3-spec:cell {"share":2} -->

![A FAB menu using menu component on web and traditional FAB menu on compact screen.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmn7ozpxv-18%20-%20Web%20vs.%20Mobile%20-%203P.png?alt=media>) — 2048×972, `just m3-spec-images components/fab-menu` → `.m3-spec-cache/images/components/fab-menu/guidelines-18.png`

The same FAB menu options on both large window (left) and an Android compact window (right)

<!-- /m3-spec:row -->

### Behavior

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Appearing

The FAB should transform into the close button of the FAB menu. The menu items should appear using the [enter and exit](https://m3.material.io/styles/motion/transitions/transition-patterns#e1c2a650-d7a4-4a6d-9025-e6b7845291ed) transition.

Originate the transition from one of the FAB's trailing corners, preferably the top-aligned corner.

<!-- m3-spec:cell {"share":2} -->

Video: A FAB transforms into a FAB menu while anchoring the animation to the top right corner of the FAB. — 1352×724, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm23g9t73-FAB-Menu-A-1.mp4?alt=media>

Animate FAB menus from the top-aligned corner of FABs

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

To ensure accessibility for keyboard users on the web, avoid positioning the FAB menu to completely obscure the focus indicator of an actionable element.  
Partially covering the desired element is fine, as long as the focus indicator is visible.

<!-- m3-spec:cell {"share":1} -->

![FAB menu doesn’t obscure actionable element and its focus indicator.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm4hkgdmm-21.png?alt=media>) — 1312×1200, `just m3-spec-images components/fab-menu` → `.m3-spec-cache/images/components/fab-menu/guidelines-19.png`

**Do**

Ensure the actionable element and its focus indicator are visible behind the FAB menu

<!-- m3-spec:cell {"share":1} -->

![FAB menu obscures both an actionable element and its focus indicator.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm4hkgqnr-22.png?alt=media>) — 1312×1200, `just m3-spec-images components/fab-menu` → `.m3-spec-cache/images/components/fab-menu/guidelines-20.png`

**Don't**

Don’t block an actionable element and its focus indicator completely with the FAB menu

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Scrolling

When window height is limited, like when viewing phones in horizontal orientation, FAB menu items can scroll.

The items should scroll behind the close button.

<!-- m3-spec:cell {"share":2} -->

Video: A FAB menu with 6 items scrolls off screen on a horizontal-oriented device. Scrolled items move behind the close button. — 1352×1042, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0fevuhp-FAB-Menu-B.mp4?alt=media>

FAB menus can scroll if the window height is too short to contain all the options

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Expanding

Any FAB menu item can expand and adapt to any shape using a [container transform](https://m3.material.io/styles/motion/transitions/transition-patterns#b67cba74-6240-4663-a423-d537b6d21187) transition pattern. This includes a surface that is part of the app structure, or a surface that spans the entire screen.

<!-- m3-spec:cell {"share":2} -->

Video: A FAB menu item expands and transforms into a full screen dialog. — 1352×1004, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0few8ot-FAB-Menu-C.mp4?alt=media>

FAB menu items can transition into any kind of shape when selected

<!-- /m3-spec:row -->

## Accessibility

### Use cases

People should be able to do the following using assistive technology:

- Navigate and interact with the FAB menu
- Ensure focus is correct when navigating through the menu

### Interaction & style

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

FAB menu elements meet the minimum target size of 48dp.

<!-- m3-spec:cell {"share":2} -->

![FAB menu measurement annotations. All elements are larger than the minimum target size.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0am5xpn-01.png?alt=media>) — 1352×660, `just m3-spec-images components/fab-menu` → `.m3-spec-cache/images/components/fab-menu/accessibility-1.png`

FAB menus have 48x48dp minimum width and sufficient spacing by default

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

When the FAB menu can scroll, make sure the items scroll behind the close button.

The close button should always be easy to access and unobstructed.

<!-- m3-spec:cell {"share":1} -->

![FAB menu items are scrolling behind the close button.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0am8l9a-02.png?alt=media>) — 656×600, `just m3-spec-images components/fab-menu` → `.m3-spec-cache/images/components/fab-menu/accessibility-2.png`

**Do**

Allow the menu items to scroll behind the close button

<!-- m3-spec:cell {"share":1} -->

![FAB menu items are scrolling in front of the close button.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0am8ym2-03.png?alt=media>) — 656×600, `just m3-spec-images components/fab-menu` → `.m3-spec-cache/images/components/fab-menu/accessibility-3.png`

**Don't**

Don’t obstruct the close button in short screens like horizontal orientation

<!-- /m3-spec:row -->

### Initial focus

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

When the FAB is selected, the FAB menu opens, and initial focus remains on the close button, which takes the place of the original FAB.

Then the focus moves from the top menu item to the bottom.

<!-- m3-spec:cell {"share":2} -->

![4 FAB menus with the focus order labelled. Focus moves from the close button at the bottom to the topmost menu item next.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmaejeaf9-04.png?alt=media>) — size not given, `just m3-spec-images components/fab-menu` → `.m3-spec-cache/images/components/fab-menu/accessibility-4.png`

Focus lands on the close button. People can then navigate through all the items.

1. Close button
2. First menu item
3. Second menu item
4. Third menu item

<!-- /m3-spec:row -->

### Keyboard navigation

| **Keys** | **Actions** |
| --- | --- |
| **Tab** | Navigate to the next interactive element |
| **Space** or **Enter** | Activate the focused button or item |

### Labeling elements

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Android

On Android, a FAB menu’s close button should include a state to tell screen readers what action will occur when it's toggled. The close button should be labeled:

- Label: Toggle menu
- Role: Button
- State: Expanded or collapsed

<!-- m3-spec:cell {"share":2} -->

![Accessibility labels for the close button on an Android device.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmmmksaup-05.png?alt=media>) — 1352×600, `just m3-spec-images components/fab-menu` → `.m3-spec-cache/images/components/fab-menu/accessibility-5.png`

On Android, the **close button** accessibility labels should include a toggle menu label, button role, and an expanded or collapsed state

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

FAB menu items should be labeled:

- Label: Match the item’s UI text, such as **Reply all**
- Role: Button

<!-- m3-spec:cell {"share":2} -->

![Accessibility labels for a FAB menu item on an Android device.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmmmksh30-06.png?alt=media>) — 676×300, `just m3-spec-images components/fab-menu` → `.m3-spec-cache/images/components/fab-menu/accessibility-6.png`

Label FAB menu items to match their UI text, like **Reply all**, and use the button role

<!-- /m3-spec:row -->

#### Web

On web, a FAB menu is a combination of a [FAB](floating-action-button.md#overview) and a [menu](menus.md#overview) component. The FAB opens the menu. Follow the [accessibility guidelines for FABs](floating-action-button.md#accessibility) and [menus](menus.md#accessibility).

The FAB's accessibility label should describe the menu that the FAB will open.
