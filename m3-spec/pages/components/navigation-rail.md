# Navigation rail

This is a copy. The official page wins wherever this copy differs. Official pages:

- Overview: <https://m3.material.io/components/navigation-rail/overview>
- Specs: <https://m3.material.io/components/navigation-rail/specs>
- Guidelines: <https://m3.material.io/components/navigation-rail/guidelines>
- Accessibility: <https://m3.material.io/components/navigation-rail/accessibility>

Material Design 3 content by Google LLC, from the official pages above, under CC BY 4.0 (<https://creativecommons.org/licenses/by/4.0/>). Modified: converted to Markdown, without the site's chrome, images and baseline content, and with token values from tproc's store at its release ⟨2026-12-17_12-20-16⟩. This project isn't affiliated with, sponsored by or endorsed by Google. Page release 2026-12-17_12-20-16, pulled on 2026-12-30.

Left out of this copy:

- "Baseline variants" and its parts, Specs tab, a heading with the word baseline — <https://m3.material.io/components/navigation-rail/specs#c8c4ae5c-369b-451e-9f92-b77c5913b056>
- "Baseline navigation rail" and its parts, Specs tab, a heading with the word baseline — <https://m3.material.io/components/navigation-rail/specs#0e5ce386-7f99-4e83-9c50-f284924ee710>
- the M3 column of a variant table, Specs tab, an M3 and an M3 Expressive column — <https://m3.material.io/components/navigation-rail/specs#30ede97b-94b2-4bc6-97d0-02024682d387>

## Overview

- Use navigation rails in medium, expanded, large, or extra-large window sizes
- Can contain 3-7 destinations plus an optional FAB
- Always put the rail in the same place, even on different screens of an app

Video: Navigation rail with 4 destinations, 1 active, and FAB. — size not given, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmbs2h57x-GM3_Expressive_Nav-Rail_Overview_01_IA_v02.mp4?alt=media>

Collapsed and expanded navigation rails can transition between each other on any device, including:

1. Large or medium window size classes like tablets  
2. Compact window size classes like phones in portrait orientation

### Availability & resources

The status of this component on each platform is on the official page: <https://m3.material.io/components/navigation-rail/overview>.

### M3 Expressive update

**May 2025**

A **collapsed** and **expanded** navigation rail have been introduced to replace the baseline nav rail. The expanded nav rail is meant to replace the [navigation drawer](https://m3.material.io/components/navigation-drawer/overview). [More on M3 Expressive](https://m3.material.io/blog/building-with-m3-expressive)

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Variants and naming:

- The baseline **navigation rail** is no longer recommended
- Added two wider navigation rails:
  - **Collapsed:** replaces baseline nav rail
  - **Expanded**: replaces [navigation drawer](https://m3.material.io/components/navigation-drawer/overview)

Configurations:

- Expanded rail modality:
  - Non-modal
  - Modal
- Expanded behavior:
  - Transition to collapsed navigation rail
  - Hide when collapsed
- Color:
  - Active label on vertical items changed from **on surface variant** to **secondary**

<!-- m3-spec:cell {"share":2} -->

![A collapsed and expanded navigation rail.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0fsz2c4-2.png?alt=media>) — 1352×1262, `just m3-spec-images components/navigation-rail` → `.m3-spec-cache/images/components/navigation-rail/overview-1.png`

The collapsed and expanded navigation rails match visually and can transition into each other

<!-- /m3-spec:row -->

### Differences from M2

- Behavior: Predictive back interaction
- Color: New color mappings and compatibility with dynamic color
- States: The active destination can be indicated with a pill shape in a contrasting color

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![M2 navigation rail with 1 colored and filled icon showing the active state and 3 inactive icons.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0dtdapc-3.png?alt=media>) — 1004×600, `just m3-spec-images components/navigation-rail` → `.m3-spec-cache/images/components/navigation-rail/overview-2.png`

M2: The navigation rail uses icon color, weight, and fill to communicate which destination is active

<!-- m3-spec:cell {"share":1} -->

![M3 navigation rail with 1 icon surrounded by a pill shape in contrasting color to show the active state.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0fszcgl-4.png?alt=media>) — 1004×600, `just m3-spec-images components/navigation-rail` → `.m3-spec-cache/images/components/navigation-rail/overview-3.png`

M3: The navigation rail uses a pill-shaped active indicator to communicate which destination is active

<!-- /m3-spec:row -->

## Specs

### Variants

![2 variants of navigation rails.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmal9f2lt-01-3P.png?alt=media>) — size not given, `just m3-spec-images components/navigation-rail` → `.m3-spec-cache/images/components/navigation-rail/specs-1.png`

1. Collapsed navigation rail
2. Expanded navigation rail

### Configurations

![Standard and modal layouts of navigation rail.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmal9fbzs-03-3P.png?alt=media>) — size not given, `just m3-spec-images components/navigation-rail` → `.m3-spec-cache/images/components/navigation-rail/specs-2.png`

1. Expanded layout: standard
2. Expanded layout: modal

| Category | Configuration | M3 Expressive |
| --- | --- | --- |
| Expanded layout | Standard (default) | Available |
| Expanded layout | Modal | Available |
| Expanded behavior | Hide when collapsed | Available |

### Tokens & specs

Browse the component elements, attributes, tokens, and their values. [Learn about design tokens](../foundations/design-tokens.md#overview)

<!-- m3-spec:tokens {"type":"TOKEN_TABLE","componentId":"5b55bd7cc1ea6e29","sets":["Nav rail - Common","Nav rail - Collapsed","Nav rail - Expanded","Nav rail item - Common","Nav rail item - Vertical","Nav rail item - Horizontal"]} -->
Token values from tproc's store at release 2026-12-17_12-20-16, in the rendered context.

**Nav rail - Common** (`md.comp.nav-rail`)

| Token | Value |
| --- | --- |
| `md.comp.nav-rail.item.active.indicator.color` | md.sys.color.secondary-container |
| `md.comp.nav-rail.item.active.label-text.color` | md.sys.color.secondary |
| `md.comp.nav-rail.item.inactive.label-text.color` | md.sys.color.on-surface-variant |
| `md.comp.nav-rail.item.active.icon.color` | md.sys.color.on-secondary-container |
| `md.comp.nav-rail.item.inactive.icon.color` | md.sys.color.on-surface-variant |
| `md.comp.nav-rail.item.active.hovered.state-layer.color` | md.sys.color.on-secondary-container |
| `md.comp.nav-rail.item.inactive.hovered.state-layer.color` | md.sys.color.on-secondary-container |
| `md.comp.nav-rail.item.active.focused.state-layer.color` | md.sys.color.on-secondary-container |
| `md.comp.nav-rail.item.inactive.focused.state-layer.color` | md.sys.color.on-secondary-container |
| `md.comp.nav-rail.item.active.pressed.state-layer.color` | md.sys.color.on-secondary-container |
| `md.comp.nav-rail.item.inactive.pressed.state-layer.color` | md.sys.color.on-secondary-container |
| `md.comp.nav-rail.item.active.hovered.state-layer.opacity` | md.sys.state.hover.state-layer-opacity |
| `md.comp.nav-rail.item.active.focused.state-layer.opacity` | md.sys.state.focus.state-layer-opacity |
| `md.comp.nav-rail.item.active.pressed.state-layer.opacity` | md.sys.state.pressed.state-layer-opacity |

**Nav rail - Collapsed** (`md.comp.nav-rail.collapsed`)

| Token | Value |
| --- | --- |
| `md.comp.nav-rail.collapsed.container.color` | md.sys.color.surface |
| `md.comp.nav-rail.collapsed.item.vertical-space` | md.sys.measurement.space50 |
| `md.comp.nav-rail.collapsed.container.width` | 96px |
| `md.comp.nav-rail.collapsed.container.elevation` | md.sys.elevation.level0 |
| `md.comp.nav-rail.collapsed.container.shape` | md.sys.shape.corner.none |
| `md.comp.nav-rail.collapsed.top-space` | 44px |
| `md.comp.nav-rail.collapsed.narrow.container.width` | 80px |

**Nav rail - Expanded** (`md.comp.nav-rail.expanded`)

| Token | Value |
| --- | --- |
| `md.comp.nav-rail.expanded.modal.container.color` | md.sys.color.surface-container |
| `md.comp.nav-rail.expanded.container.color` | md.sys.color.surface |
| `md.comp.nav-rail.expanded.modal.container.shape` | md.sys.shape.corner.large |
| `md.comp.nav-rail.expanded.container.shape` | md.sys.shape.corner.none |
| `md.comp.nav-rail.expanded.container.width.minimum` | 220px |
| `md.comp.nav-rail.expanded.container.width.maximum` | 360px |
| `md.comp.nav-rail.expanded.top-space` | 44px |
| `md.comp.nav-rail.expanded.container.elevation` | md.sys.elevation.level0 |
| `md.comp.nav-rail.expanded.modal.container.elevation` | md.sys.elevation.level2 |

Left out of this table, deprecated: `md.comp.nav-rail.expanded.vertical.trailing-space`, `md.comp.nav-rail.expanded.between-item-space`.

**Nav rail item - Common** (`md.comp.nav-rail.item`)

| Token | Value |
| --- | --- |
| `md.comp.nav-rail.item.icon.size` | 24px |
| `md.comp.nav-rail.item.active-indicator.shape` | md.sys.shape.corner.full |
| `md.comp.nav-rail.item.active-indicator.leading-space` | md.sys.measurement.space200 |
| `md.comp.nav-rail.item.active-indicator.icon-label-space` | md.sys.measurement.space100 |
| `md.comp.nav-rail.item.active-indicator.trailing-space` | md.sys.measurement.space200 |
| `md.comp.nav-rail.item.container.height` | 64px |
| `md.comp.nav-rail.item.container.vertical-space` | md.sys.measurement.space75 |
| `md.comp.nav-rail.item.header-space-minimum` | md.sys.measurement.space500 |
| `md.comp.nav-rail.item.container.shape` | md.sys.shape.corner.none |
| `md.comp.nav-rail.item.short.container.height` | 56px |

**Nav rail item - Vertical** (`md.comp.nav-rail.item.vertical`)

| Token | Value |
| --- | --- |
| `md.comp.nav-rail.item.vertical.trailing-space` | md.sys.measurement.space200 |
| `md.comp.nav-rail.item.vertical.leading-space` | md.sys.measurement.space200 |
| `md.comp.nav-rail.item.vertical.active-indicator.height` | 32px |
| `md.comp.nav-rail.item.vertical.icon-label-space` | md.sys.measurement.space50 |
| `md.comp.nav-rail.item.vertical.label-text.font` | md.sys.typescale.label-medium |
| `md.comp.nav-rail.item.vertical.active-indicator.width` | 56px |

**Nav rail item - Horizontal** (`md.comp.nav-rail.item.horizontal`)

| Token | Value |
| --- | --- |
| `md.comp.nav-rail.item.horizontal.label-text.font` | md.sys.typescale.label-large |
| `md.comp.nav-rail.item.horizontal.active-indicator.height` | 56px |
| `md.comp.nav-rail.item.horizontal.full-width.leading-space` | md.sys.measurement.space200 |
| `md.comp.nav-rail.item.horizontal.full-width.trailing-space` | md.sys.measurement.space200 |
| `md.comp.nav-rail.item.horizontal.icon-label-space` | md.sys.measurement.space100 |
<!-- /m3-spec:tokens -->

### Anatomy

![9 elements of collapsed and expanded navigation rails.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmg0uznol-04-3P.png?alt=media>) — size not given, `just m3-spec-images components/navigation-rail` → `.m3-spec-cache/images/components/navigation-rail/specs-3.png`

Collapsed and expanded navigation rail elements:

1. Container
2. Menu (optional)
3. FAB or Extended FAB (optional)
4. Icon
5. Active indicator
6. Label text
7. Large badge (optional)
8. Large badge label (optional)
9. Small badge (optional)

### Color

Color values are implemented through design tokens. For designers, this means working with color values that correspond with tokens; in implementation, a color value will be a token that references a value. [Learn more about design tokens](../foundations/design-tokens.md#overview)

![Color roles of 9 elements of collapsed and expanded navigation rails in light and dark color schemes.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmmyzgq71-05-3P.png?alt=media>) — 2048×2406, `just m3-spec-images components/navigation-rail` → `.m3-spec-cache/images/components/navigation-rail/specs-4.png`

Navigation rail color roles used for light and dark schemes:

1. Surface container (optional)
2. On secondary container
3. Secondary container
4. Secondary (vertical), On secondary container (horizontal)
5. On surface variant
6. On surface variant
7. Error
8. On error
9. Error

### States

[States](../foundations/interaction/states.md#overview) are visual representations used to communicate the status of a component or an interactive element.  
The navigation item’s target area always spans the full width of the nav rail, even if the item container hugs its contents.

![4 states of collapsed navigation rails.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmal9s5f0-06-3P.png?alt=media>) — size not given, `just m3-spec-images components/navigation-rail` → `.m3-spec-cache/images/components/navigation-rail/specs-5.png`



![4 states of expanded navigation rails.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmal9sbiq-07-3P.png?alt=media>) — size not given, `just m3-spec-images components/navigation-rail` → `.m3-spec-cache/images/components/navigation-rail/specs-6.png`

1. Enabled
2. Hovered
3. Focused
4. Pressed

### Measurements

![Padding and measurements for expanded and collapsed navigation rails.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmal9t1mb-08-3P.png?alt=media>) — size not given, `just m3-spec-images components/navigation-rail` → `.m3-spec-cache/images/components/navigation-rail/specs-7.png`

Navigation rail padding and size measurements

### Common layouts

![4 common layouts of collapsed navigation rail.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmal9twwq-09-3P.png?alt=media>) — size not given, `just m3-spec-images components/navigation-rail` → `.m3-spec-cache/images/components/navigation-rail/specs-8.png`

![4 common layouts of expanded navigation rail.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmal9u2w3-10-3P.png?alt=media>) — size not given, `just m3-spec-images components/navigation-rail` → `.m3-spec-cache/images/components/navigation-rail/specs-9.png`

1. Three navigation items
2. Three navigation items with a menu
3. Three navigation items with a FAB
4. Three navigation items with a menu and FAB

## Guidelines

![Colorful, purple navigation rail shown collapsed and expanded.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0fueyh1-01.png?alt=media>) — 2048×1262, `just m3-spec-images components/navigation-rail` → `.m3-spec-cache/images/components/navigation-rail/guidelines-1.png`

Use the menu icon to transition between collapsed and expanded navigation rails

### Usage

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The navigation rail can display navigation items, a menu, and a [floating action button](floating-action-button.md#overview) (FAB) in a vertical orientation.

There are two variants of navigation rails, **collapsed** and **expanded**, which can easily transform into each other when the menu button is selected.

#### Collapsed

The **collapsed** nav rail runs along the leading edge of the window, and should contain 3–7 navigation items. It should not be hidden.

It can be used in [medium](../foundations/layout/breakpoints.md#medium) to [extra large breakpoints](../foundations/layout/breakpoints.md#large--extra-large), such as tablets and desktop. In medium windows with few destinations, consider using a [navigation bar](navigation-bar.md#overview) instead. [Compact windows](../foundations/layout/breakpoints.md#compact) should always use a navigation bar.

<!-- m3-spec:cell {"share":2} -->

![Collapsed navigation rail with “timer” icon on FAB.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmalbc2cg-02.png?alt=media>) — 1352×1140, `just m3-spec-images components/navigation-rail` → `.m3-spec-cache/images/components/navigation-rail/guidelines-2.png`

A navigation rail should be the only visible navigation element

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Expanded

The **expanded** navigation rail can be standard or modal, and should always open from a menu icon. An expanded rail can reveal secondary destinations not visible when collapsed.  
The **standard** configuration is placed beside body content. It’s best for larger windows with lots of available space.  
The **modal** configuration overlaps the body content, and should be opened from a menu icon. Use the modal configuration for:

- Information dense layouts where space is limited
- Products with many navigation items

<!-- m3-spec:cell {"share":2} -->

![Expanded navigation rail shown expanded by default and expanded over screen content.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0fuf9qz-03.png?alt=media>) — 1352×840, `just m3-spec-images components/navigation-rail` → `.m3-spec-cache/images/components/navigation-rail/guidelines-3.png`

A navigation rail can be expanded by default on larger screen sizes, or can be expanded over content on smaller screen sizes

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

In immersive experiences, the expanded navigation rail can be hidden entirely, appearing only when the menu icon is selected.  
The collapsed navigation rail should not be hidden.

<!-- m3-spec:cell {"share":2} -->

![Navigation rail and hidden navigation rail with menu icon button for expansion.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0fufhuq-04.png?alt=media>) — 1352×840, `just m3-spec-images components/navigation-rail` → `.m3-spec-cache/images/components/navigation-rail/guidelines-4.png`

The expanded navigation rail can also be hidden, appearing only when the menu icon is selected

<!-- /m3-spec:row -->

### Anatomy

![10 elements of expanded and collapsed navigation rails.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0fug0sy-05.png?alt=media>) — 2048×1262, `just m3-spec-images components/navigation-rail` → `.m3-spec-cache/images/components/navigation-rail/guidelines-5.png`

1. Container
2. Menu (optional)
3. Floating action button (FAB) (optional)
4. Icon - active
5. Label text - active
6. Active indicator
7. Icon - inactive
8. Large badge (optional)
9. Large badge label
10. Small badge
11. Label text - inactive

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Container

The navigation rail should be placed on the leading edge of the window. This is the left side for left-to-right languages, and the right side for right-to-left languages.  
The container fill can be turned off so the nav rail appears directly on the surface. When doing this, make sure all items have a minimum of 3:1 color contrast.

<!-- m3-spec:cell {"share":2} -->

![Right-to-left navigation rail in Hebrew, and left-to-right navigation rail in English.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0fugb5b-06.png?alt=media>) — 1352×840, `just m3-spec-images components/navigation-rail` → `.m3-spec-cache/images/components/navigation-rail/guidelines-6.png`

The navigation rail should be placed on the leading edge of the window

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The navigation rail should always run vertically along the side of a layout. Don’t make it horizontal.  
Use a [navigation bar](navigation-bar.md#overview) for horizontal navigation.

<!-- m3-spec:cell {"share":2} -->

![Horizontal navigation rail on timer screen.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmacys6lz-07.png?alt=media>) — size not given, `just m3-spec-images components/navigation-rail` → `.m3-spec-cache/images/components/navigation-rail/guidelines-7.png`

**Don't**

Don’t use the navigation rail horizontally. Use a navigation bar instead.

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Navigation rail items can be aligned as a group to the top or center of a layout. On tablets, use center alignment to make it easier to reach items.  
The menu icon and FAB should always be top-aligned.

<!-- m3-spec:cell {"share":2} -->

![Navigation rails with different alignments.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0fuh0i5-08.png?alt=media>) — 1352×1658, `just m3-spec-images components/navigation-rail` → `.m3-spec-cache/images/components/navigation-rail/guidelines-8.png`

Top and center aligned rail destination placement

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Menu (optional)

The menu button can transition between the **collapsed** and **expanded** navigation rails.  
Once expanded, the rail can reveal secondary destinations.  
When the navigation rail is expanded, the menu icon should change to represent that it can be collapsed.

<!-- m3-spec:cell {"share":2} -->

![Expanded and collapsed navigation rails controlled by a menu icon button.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0fuh7km-09.png?alt=media>) — 1352×1658, `just m3-spec-images components/navigation-rail` → `.m3-spec-cache/images/components/navigation-rail/guidelines-9.png`

A navigation rail can expand to reveal more destinations

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Floating action button (FAB) (optional)

The container of the navigation rail is ideal for anchoring the FAB to the top of a screen, placing the app’s key action above navigation destinations.  
When nested within another component, such as the navigation rail, the FAB's resting elevation should be [level 0](../styles/elevation.md#applying-elevation).

<!-- m3-spec:cell {"share":1} -->

![Navigation rail with a FAB button at the top of the screen.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmalbkctg-10.png?alt=media>) — size not given, `just m3-spec-images components/navigation-rail` → `.m3-spec-cache/images/components/navigation-rail/guidelines-10.png`

**Do**

A top-aligned FAB in the navigation rail

<!-- m3-spec:cell {"share":1} -->

![Navigation rail with a FAB button at the bottom of the screen.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0fuhrl8-11.png?alt=media>) — 656×1132, `just m3-spec-images components/navigation-rail` → `.m3-spec-cache/images/components/navigation-rail/guidelines-11.png`

**Don't**

Avoid placing the FAB below navigation items

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The top of the rail can also be used for a logo, however avoid using logos that could be mistaken as buttons.  
Don’t use a logo as a menu button to expand the navigation rail.

<!-- m3-spec:cell {"share":2} -->

![Navigation rail with Material design logo at the top of the screen.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0fuhyto-12.png?alt=media>) — 1352×840, `just m3-spec-images components/navigation-rail` → `.m3-spec-cache/images/components/navigation-rail/guidelines-12.png`

**Caution**

Use caution when placing logos in the rail where they might be confused with an action or destination

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Active indicator

The active indicator shows which page is being displayed.

<!-- m3-spec:cell {"share":1} -->

![Navigation rail with active indicators present for the current screen.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0fuicr9-13.png?alt=media>) — 656×932, `just m3-spec-images components/navigation-rail` → `.m3-spec-cache/images/components/navigation-rail/guidelines-13.png`

**Do**

Use the active indicator only for the current open page

<!-- m3-spec:cell {"share":1} -->

![Navigation rail with active indicators present for all navigation items.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0fujiob-14.png?alt=media>) — 656×932, `just m3-spec-images components/navigation-rail` → `.m3-spec-cache/images/components/navigation-rail/guidelines-14.png`

**Don't**

Don’t use the active indicator for more than one navigation item at a time

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The active indicator hugs the label text in the expanded nav rail. To achieve a similar style to the baseline [navigation drawer](https://m3.material.io/components/navigation-drawer/overview), consider modifying the active indicator to fill the container.  
The target area should always span the full width.

<!-- m3-spec:cell {"share":1} -->

![Navigation rail with active indicator that hugs the text and icon.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0fujt7v-15.png?alt=media>) — 656×876, `just m3-spec-images components/navigation-rail` → `.m3-spec-cache/images/components/navigation-rail/guidelines-15.png`

The active indicator hugs contents in the expanded nav rail

<!-- m3-spec:cell {"share":1} -->

![Navigation rail with active indicator that is larger than the content within it.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0fujxyu-16.png?alt=media>) — 656×876, `just m3-spec-images components/navigation-rail` → `.m3-spec-cache/images/components/navigation-rail/guidelines-16.png`

Override the indicator to fill the container to more closely resemble the baseline navigation drawer

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Icons

Navigation rail items must use icons that symbolize the content of their page. Browse popular icons on [Google Fonts](http://fonts.google.com/icons).

<!-- m3-spec:cell {"share":2} -->

![Navigation rail with icons that fit the destinations, like a timer icon and label leading to a timer feature.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0fuk4ze-17.png?alt=media>) — 1352×618, `just m3-spec-images components/navigation-rail` → `.m3-spec-cache/images/components/navigation-rail/guidelines-17.png`

Icons should symbolize the content of the page they open

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

When a destination is selected, the icon fills and changes color. An active indicator appears behind the icon.

<!-- m3-spec:cell {"share":2} -->

![Icons with and without an active indicator.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0fukavr-18.png?alt=media>) — 1352×618, `just m3-spec-images components/navigation-rail` → `.m3-spec-cache/images/components/navigation-rail/guidelines-18.png`

Selected navigation items have an active indicator, a filled icon, and a more prominent color

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Label text

The label text should be a short, meaningful description of each navigation destination and another way for users to understand an icon’s meaning.  
All navigation items require a one word label text.

<!-- m3-spec:cell {"share":2} -->

![Navigation rail with clear text labels.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0fukhnw-19.png?alt=media>) — 1352×618, `just m3-spec-images components/navigation-rail` → `.m3-spec-cache/images/components/navigation-rail/guidelines-19.png`

**Do**

Write clear and concise labels that describe the destination page

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Avoid wrapping long labels when possible. If necessary, create a line break between words, or hyphenate longer words.

<!-- m3-spec:cell {"share":2} -->

![Navigation rail with lengthy text labels.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0fune8p-20.png?alt=media>) — 1352×618, `just m3-spec-images components/navigation-rail` → `.m3-spec-cache/images/components/navigation-rail/guidelines-20.png`

**Caution**

Break up longer phrases into two text lines if necessary

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Labels should be short enough to not be truncated. Don’t shrink the type scale to fit longer text labels.

<!-- m3-spec:cell {"share":1} -->

![Navigation rail with truncated text label with ellipses.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0funlrw-21.png?alt=media>) — 656×656, `just m3-spec-images components/navigation-rail` → `.m3-spec-cache/images/components/navigation-rail/guidelines-21.png`

**Don't**

Don’t truncate or display an ellipsis in place of label text

<!-- m3-spec:cell {"share":1} -->

![Navigation rail with small text label.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0funqlw-22.png?alt=media>) — 656×656, `just m3-spec-images components/navigation-rail` → `.m3-spec-cache/images/components/navigation-rail/guidelines-22.png`

**Don't**

Don’t reduce the type size to fit more characters into a destination label

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Badges

Navigation rail icons can include badges to communicate dynamic information about the destination, such as counts or status.  
In compact nav rails, the badge is placed in the upper right corner of the icon. In expanded nav rails, the badge should be placed next to the label text.

<!-- m3-spec:cell {"share":2} -->

![Navigation rail with badges on each icon.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0fuomdi-23.png?alt=media>) — 1352×618, `just m3-spec-images components/navigation-rail` → `.m3-spec-cache/images/components/navigation-rail/guidelines-23.png`

1. Small badge on a rail destination  
2. Large badge with a number  
3. Large badge with a maximum character count

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Divider (optional)

A vertical divider can help separate the rail from app content. The divider should be positioned on the edge of the rail container that’s adjacent to the app’s content area.

<!-- m3-spec:cell {"share":2} -->

![Navigation rail with divider separating it from screen content.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0fuouq0-24.png?alt=media>) — 1352×618, `just m3-spec-images components/navigation-rail` → `.m3-spec-cache/images/components/navigation-rail/guidelines-24.png`

A divider can make the navigation rail container distinct from other on-screen content

<!-- /m3-spec:row -->

### Placement

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

In adaptive layouts, the navigation rail should be placed outside any [panes](https://m3.material.io/m3/pages/understanding-layout/parts-of-layout#73de653a-fc57-4a7c-bc3b-5b9e94207de8), always along the leading edge of the window. Don’t place it within body content.  
When the navigation rail is hidden, the body content can fill in the remaining space as long as the menu icon is still accessible.  
[Tabs](tabs.md#overview) can be used alongside a navigation rail to create an extra layer of visible navigation.

<!-- m3-spec:cell {"share":2} -->

Video: Navigation rail collapsed next to screen content, and expanded overlaying screen content with secondary destinations. — size not given, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmapifwv9-GM3_Expressive_Nav-Rail_Guidelines_32_IA_V10.mp4?alt=media>

Expanded navigation rails can open from menu buttons on mobile

<!-- /m3-spec:row -->

### Adaptive design

For more, see [adaptive design](../foundations/layout/layout-overview.md#adaptive-design).

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Resizing

When moving from a large screen to a small screen, a navigation rail can transform into a navigation bar, providing the same quick access in a configuration that’s easier to use on smaller displays. Never use the navigation rail and navigation bar simultaneously.

Only use navigation rails for medium breakpoints and larger. Don’t use a navigation bar. If there are more than five destinations, consider using a modal expanded nav rail instead.

**Compact:** Don’t use a standard navigation rail for compact layouts due to space constraints. Use a navigation bar instead.

**Medium:** Use a navigation rail, especially if prioritizing persistent vertical navigation over maximizing vertical content space.

**Expanded to extra-large:** Use a navigation rail, not a navigation bar. Consider available horizontal space and the number of destinations when choosing between standard and modal.

<!-- m3-spec:cell {"share":2} -->

![Navigation bar on a phone screen and navigation rail on a tablet screen.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0fupcvd-26.png?alt=media>) — 1352×1164, `just m3-spec-images components/navigation-rail` → `.m3-spec-cache/images/components/navigation-rail/guidelines-25.png`

On smaller devices, use a navigation bar. On larger displays, use a navigation rail.

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Presentation

When the navigation rail transitions from collapsed to expanded, the contents of the page should automatically adjust to fit.  
The contents of the navigation rail also expand to fill the space. For example, the FAB should transition into an extended FAB.  
Extra destinations can be shown in an expanded nav rail.

<!-- m3-spec:cell {"share":2} -->

Video: Extra destinations in an expanded navigation rail. — 1352×1164, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmalqalnw-GM3_Expressive_Nav-Rail_Guidelines_27_IA_V07.mp4?alt=media>

Use a standard expanded rail when there are secondary destinations or actions that have lower priority than the main navigation items

<!-- /m3-spec:row -->

### Behavior

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Scrolling

Destinations in the navigation rail should remain visible and fixed when scrolling vertically.

<!-- m3-spec:cell {"share":2} -->

Video: Screen content scrolls while rails stay fixed. — 1352×618, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm5v1vvd7-J%20-%20Scrolling%20RENDER%20-%202x.mp4?alt=media>

Rail destinations remain fixed while on-screen content scrolls vertically

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

If a layout scrolls horizontally, the rail can scroll off-screen or remain fixed. To distinguish that content is scrolling underneath the rail, use a divider or add elevation to the rail.

<!-- m3-spec:cell {"share":1} -->

Video: A nav rail with a divider between it and the page’s content. — 656×656, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0gtjndl-K%20-%20Side%20Scroll%20RENDER%20-2x_240821.mp4?alt=media>

A divider and color fill change create visual distinction between the rail and horizontally scrolling content

<!-- m3-spec:cell {"share":1} -->

Video: A nav rail with slight elevation. — size not given, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmbs2jj48-GM3_Expressive_Nav-Rail_Guidelines_30_IA_v01%20(1).mp4?alt=media>

Elevating the rail to level 1 creates visual distinction between the rail and horizontally scrolling content

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Selection

When a destination is tapped, the destination screen uses a [top level](https://m3.material.io/styles/motion/transitions/transition-patterns#f852afd2-396f-49fd-a265-5f6d96680e16) transition pattern. In addition, the icon becomes filled and the active indicator expands from the center of the icon.

<!-- m3-spec:cell {"share":2} -->

Video: Selection transition between one navigation item and another. — 1352×1164, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0fvmjbe-L%20-%20NAV%20Selection%20-%20RENDER%202x_240821.mp4?alt=media>

Tapping a destination uses a top level transition pattern

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Back

On Android, a gesture called predictive back allows people to swipe left or right on the screen to go back or dismiss modal components.

- Previous screen is revealed in a preview to signal the destination
- Predictive back only applies to the **modal expanded** navigation rail.

A list of compatible components is available on the [gestures page](../foundations/interaction/gestures.md).

<!-- m3-spec:cell {"share":2} -->

Video: Modal expanded navigation rail with Android predictive back feature. — 1352×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmapifi58-GM3_Expressive_Nav-Rail_Guidelines_PredictiveBack_IA_V02.mp4?alt=media>

The nav rail pops off the edge of the window during the predictive back gesture

<!-- /m3-spec:row -->

## Accessibility

### Use cases

People should be able to do the following using the assistive technology:

- Navigate between navigation destinations
- Select a particular navigation destination from a set
- Get appropriate feedback based on input type

### Interaction & style

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

When a navigation item is tapped, the active indicator appears, providing the following feedback to the user that it is selected:

- A ripple passes through the indicator
- The icon switches from outlined to filled
- The icon and text change color

When hovered, the hover state appears, providing a visual cue that the destination is interactive.

<!-- m3-spec:cell {"share":1} -->

![Colorful, purple navigation rail shown collapsed and expanded.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0guemtv-01-static.png?alt=media>) — 656×656, `just m3-spec-images components/navigation-rail` → `.m3-spec-cache/images/components/navigation-rail/accessibility-1.png`

Touch: Tap

<!-- m3-spec:cell {"share":1} -->

![Tap indicator on a collapsed nav rail.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0guep9g-02-static.png?alt=media>) — 656×656, `just m3-spec-images components/navigation-rail` → `.m3-spec-cache/images/components/navigation-rail/accessibility-2.png`

Cursor: Hover, Click

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The target area for expanded navigation rails spans the full width of the container, even though the active indicator visually hugs the content.

<!-- m3-spec:cell {"share":2} -->

![Touch indicator on a nav rail.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0gud02c-03-static.png?alt=media>) — 1352×656, `just m3-spec-images components/navigation-rail` → `.m3-spec-cache/images/components/navigation-rail/accessibility-3.png`

Touch: Tap

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Use a filled icon for the active destination and outlined icons for inactive destinations.  
Active and inactive icon colors need sufficient contrast against the container.

<!-- m3-spec:cell {"share":1} -->

![Navigation rail with filled element.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0fut28q-04.png?alt=media>) — 656×656, `just m3-spec-images components/navigation-rail` → `.m3-spec-cache/images/components/navigation-rail/accessibility-4.png`

**Do**

Use the default color scheme to ensure proper contrast and emphasis on the active destination

<!-- m3-spec:cell {"share":1} -->

![Nav rail with multiple navigation destinations and multi-colored contrast.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0fut791-05.png?alt=media>) — 656×656, `just m3-spec-images components/navigation-rail` → `.m3-spec-cache/images/components/navigation-rail/accessibility-5.png`

**Don't**

Don’t use more than two colors for destinations or low-contrast colors in the navigation rail. This will make distinguishing active items difficult.

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

If an icon doesn’t have a filled style, use the semibold icon weight instead.

<!-- m3-spec:cell {"share":2} -->

![Icon button with semibold weight, without filled options.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm2kvazns-09.png?alt=media>) — 1352×600, `just m3-spec-images components/navigation-rail` → `.m3-spec-cache/images/components/navigation-rail/accessibility-6.png`

An icon with no filled option should use the semibold weight when active

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Text scaling and truncation

When someone sets their device to show a larger text size, the navigation rail items should grow vertically to accommodate larger labels while retaining the default padding. It’s okay for scaled text to wrap in navigation items.

To remain accessible, ensure the full label is always visible on-screen at up to 2x text sizing. Beyond this size, text can truncate.

<!-- m3-spec:cell {"share":1} -->

![Nav rail with text scaled to 1.5x size. All labels are on one line.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm36brxfu-04.png?alt=media>) — 656×600, `just m3-spec-images components/navigation-rail` → `.m3-spec-cache/images/components/navigation-rail/accessibility-7.png`

Text scaled to 1.5 size

<!-- m3-spec:cell {"share":1} -->

![Nav rail with text scaled to 2x size. Some labels wrap to two lines.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm36bs1jw-05.png?alt=media>) — 656×600, `just m3-spec-images components/navigation-rail` → `.m3-spec-cache/images/components/navigation-rail/accessibility-8.png`

Text scaled to 2x size

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Initial focus

Initial focus lands directly on the first interactive item, whether it’s the menu, the FAB, or the first navigation item.  
From the FAB or menu, **Tab** brings the person to the navigation items. **Tab** or **Arrows** then navigate between items.

<!-- m3-spec:cell {"share":1} -->

![Arrows help people move between pages.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0futkj8-07.png?alt=media>) — 656×656, `just m3-spec-images components/navigation-rail` → `.m3-spec-cache/images/components/navigation-rail/accessibility-9.png`

Use arrows to move between navigation items

<!-- m3-spec:cell {"share":1} -->

![Space/enter help people choose a navigation destination.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0futowb-08.png?alt=media>) — 656×656, `just m3-spec-images components/navigation-rail` → `.m3-spec-cache/images/components/navigation-rail/accessibility-10.png`

Use space/enter to activate the focused navigation item

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Visual indicators

Icons give the dominant cue of the navigation state. Use a filled icon for the selected destination to contrast with outlined icons for the non-selected destinations.

<!-- m3-spec:cell {"share":1} -->

![Nav bar with an active, filled icon button.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0futxf6-09.png?alt=media>) — 656×656, `just m3-spec-images components/navigation-rail` → `.m3-spec-cache/images/components/navigation-rail/accessibility-11.png`

**Do**

Use a filled icon variant on the selected navigation item to differentiate from inactive navigation items

<!-- m3-spec:cell {"share":1} -->

![Selected navigation item without filled icon style.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0fv1bxc-10.png?alt=media>) — 656×656, `just m3-spec-images components/navigation-rail` → `.m3-spec-cache/images/components/navigation-rail/accessibility-12.png`

**Don't**

Avoid using the same unfilled icon style for both selected and unselected items because it lacks important visual feedback cue

<!-- /m3-spec:row -->

### Keyboard navigation

| Keys | Actions |
| --- | --- |
| Tab / Arrows | Navigate between interactive elements |
| Space / Enter | Selects an interactive element |

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

### Labeling elements

The accessibility label for a navigation item is typically the same as the adjacent text label.  
When the visible UI text is ambiguous, accessibility labels need to be more descriptive. For example, a navigation item visibly labeled **Recent** would benefit from additional information in its accessibility label to clarify the destination's intent.  
Note: On Android Views (MDC-Android), a more descriptive accessibility label is not available and the role is not announced.

<!-- m3-spec:cell {"share":2} -->

![“Maps” is both the icon label text and the accessibility label.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0fuvxlx-11.png?alt=media>) — 1352×632, `just m3-spec-images components/navigation-rail` → `.m3-spec-cache/images/components/navigation-rail/accessibility-13.png`

While the visible label text reads **Recent**, the accessibility label for this switch clarifies its function: **Recent images**

<!-- /m3-spec:row -->
