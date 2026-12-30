# Toolbars

This is a copy. The official page wins wherever this copy differs. Official pages:

- Overview: <https://m3.material.io/components/toolbars/overview>
- Specs: <https://m3.material.io/components/toolbars/specs>
- Guidelines: <https://m3.material.io/components/toolbars/guidelines>
- Accessibility: <https://m3.material.io/components/toolbars/accessibility>

Material Design 3 content by Google LLC, from the official pages above, under CC BY 4.0 (<https://creativecommons.org/licenses/by/4.0/>). Modified: converted to Markdown, without the site's chrome, images and baseline content, and with token values from tproc's store at its release ⟨2026-12-01_23-50-07⟩. This project isn't affiliated with, sponsored by or endorsed by Google. Page release 2026-12-17_12-20-16, pulled on 2026-12-30.

Left out of this copy:

- "Baseline variant" and its parts, Specs tab, a heading with the word baseline — <https://m3.material.io/components/toolbars/specs#7f9cddde-00fd-48e3-8762-b2ea486d5346>
- "Bottom app bar (baseline)" and its parts, Specs tab, a heading with the word baseline — <https://m3.material.io/components/toolbars/specs#ad142675-3e3b-43b8-ba53-12c1f0b7138d>
- the M3 column of a variant table, Specs tab, an M3 and an M3 Expressive column — <https://m3.material.io/components/toolbars/specs#aa4b6b4e-0741-44ab-a197-c8a00768db36>

## Overview

- Two expressive variants: **docked toolbar** and **floating toolbar**
- Use the vibrant color style for greater emphasis
- Can display a wide variety of control types, like buttons, icon buttons, and text fields
- Can be paired with FABs to emphasize certain actions
- Don’t show at the same time as a navigation bar

![2 variants of toolbars.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0aionfm-01.png?alt=media>) — 2048×1200, `just m3-spec-images components/toolbars` → `.m3-spec-cache/images/components/toolbars/overview-1.png`

Configurations of floating toolbars

### Availability & resources

The status of this component on each platform is on the official page: <https://m3.material.io/components/toolbars/overview>.

### M3 Expressive update

The **bottom app bar** is no longer recommended and should be replaced with the **docked toolbar**, which functions similarly, but is shorter and has more flexibility. The **floating toolbar** was created for more versatility, greater amounts of actions, and more variety in where it's placed. [More on GM3 Expressive](https://m3.material.io/blog/building-with-m3-expressive)

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Variants and naming:

- Added **docked toolbar** to replace **bottom app bar**
  - Size: Shorter height
  - Color: Standard or vibrant
  - Flexibility: More layout and element options
- Added **floating toolbar** with the following configurations:
  - Layout: Horizontal or vertical
  - Color: Standard or vibrant
  - Flexibility: Can hold many elements and components. Can be paired with FAB.
- **Bottom app bar** is still available, but not recommended

<!-- m3-spec:cell {"share":2} -->

![2 examples of toolbar variants.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0aiswog-02.png?alt=media>) — 1352×600, `just m3-spec-images components/toolbars` → `.m3-spec-cache/images/components/toolbars/overview-2.png`

1. Floating, vibrant color scheme and paired with FAB
2. Docked with embedded primary action instead of FAB

<!-- /m3-spec:row -->

### Differences from M2

- Color: New color mappings and compatibility with dynamic color
- Elevation: No shadow
- Layout: Container height is taller and the FAB is now contained within the app bar container

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![M2 bottom app bar.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0e7liab-2.png?alt=media>) — 1004×600, `just m3-spec-images components/toolbars` → `.m3-spec-cache/images/components/toolbars/overview-3.png`

M2: Bottom app bar had higher elevation of 8dp and didn't contain the FAB

<!-- m3-spec:cell {"share":1} -->

![M3 bottom app bar.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0e7mh6v-3.png?alt=media>) — 1004×600, `just m3-spec-images components/toolbars` → `.m3-spec-cache/images/components/toolbars/overview-4.png`

M3: Bottom app bar has new colors, a taller container, no elevation or shadow, and contains the FAB

<!-- /m3-spec:row -->

## Specs

### Variants

![2 variants of toolbars.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fma23ultc-01-3P.png?alt=media>) — 2048×648, `just m3-spec-images components/toolbars` → `.m3-spec-cache/images/components/toolbars/specs-1.png`

1. Docked toolbar
2. Floating toolbar

### Configurations

![Color configuration of toolbars.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fma24i061-02-3P.png?alt=media>) — 2048×1104, `just m3-spec-images components/toolbars` → `.m3-spec-cache/images/components/toolbars/specs-2.png`

1. Standard and vibrant toolbars
2. Vertical floating toolbar
3. Floating toolbar with FAB

| Category | Configuration | M3 Expressive |
| --- | --- | --- |
| Color | Standard (default) | Available |
| Color | Vibrant | Available |
| Floating toolbar layout | Horizontal (default) | Available |
| Floating toolbar layout | Vertical | Available |
| Other elements | With FAB | Available\* |

> **Note:** \*Implementation differs per platform. On Jetpack Compose, floating toolbar with FAB is [fully supported](https://developer.android.com/reference/kotlin/androidx/compose/material3/package-summary#HorizontalFloatingToolbar(kotlin.Boolean,androidx.compose.ui.Modifier,androidx.compose.material3.FloatingToolbarColors,androidx.compose.foundation.layout.PaddingValues,androidx.compose.material3.FloatingToolbarScrollBehavior,androidx.compose.ui.graphics.Shape,kotlin.Function1,kotlin.Function1,androidx.compose.ui.unit.Dp,androidx.compose.ui.unit.Dp,kotlin.Function1)). On other platforms, each component needs to be added separately.

### Tokens & specs

Browse the component elements, attributes, tokens, and their values. [Jump to baseline bottom app bar specs](toolbars.md#specs)

<!-- m3-spec:tokens {"type":"TOKEN_TABLE","componentId":"2956a7939bf0879c","sets":["Toolbar - Color - Standard","Toolbar - Color - Vibrant","Toolbar - Docked","Toolbar - Floating","Toolbar - Floating - FAB"]} -->
Token values from tproc's store at release 2026-12-01_23-50-07, in the rendered context.

**Toolbar - Color - Standard** (`md.comp.toolbar.standard`)

| Token | Value |
| --- | --- |
| `md.comp.toolbar.standard.hovered.state-layer.opacity` | md.sys.state.hover.state-layer-opacity |
| `md.comp.toolbar.standard.selected.button.container.color` | md.sys.color.secondary-container |
| `md.comp.toolbar.standard.selected.pressed.label-text.color` | md.sys.color.on-secondary-container |
| `md.comp.toolbar.standard.pressed.state-layer.opacity` | md.sys.state.pressed.state-layer-opacity |
| `md.comp.toolbar.standard.pressed.label-text.color` | md.sys.color.on-surface-variant |
| `md.comp.toolbar.standard.selected.pressed.icon.color` | md.sys.color.on-secondary-container |
| `md.comp.toolbar.standard.pressed.icon.color` | md.sys.color.on-surface-variant |
| `md.comp.toolbar.standard.selected.pressed.state-layer.color` | md.sys.color.on-secondary-container |
| `md.comp.toolbar.standard.pressed.state-layer.color` | md.sys.color.on-surface-variant |
| `md.comp.toolbar.standard.focused.state-layer.opacity` | md.sys.state.focus.state-layer-opacity |
| `md.comp.toolbar.standard.selected.focused.label-text.color` | md.sys.color.on-secondary-container |
| `md.comp.toolbar.standard.focused.label-text.color` | md.sys.color.on-surface-variant |
| `md.comp.toolbar.standard.selected.focused.icon.color` | md.sys.color.on-secondary-container |
| `md.comp.toolbar.standard.focused.icon.color` | md.sys.color.on-surface-variant |
| `md.comp.toolbar.standard.selected.focused.state-layer.color` | md.sys.color.on-secondary-container |
| `md.comp.toolbar.standard.focused.state-layer.color` | md.sys.color.on-surface-variant |
| `md.comp.toolbar.standard.hovered.state-layer.color` | md.sys.color.on-surface-variant |
| `md.comp.toolbar.standard.selected.hovered.state-layer.color` | md.sys.color.on-secondary-container |
| `md.comp.toolbar.standard.hovered.icon.color` | md.sys.color.on-surface-variant |
| `md.comp.toolbar.standard.selected.hovered.icon.color` | md.sys.color.on-secondary-container |
| `md.comp.toolbar.standard.hovered.label-text.color` | md.sys.color.on-surface-variant |
| `md.comp.toolbar.standard.selected.hovered.label-text.color` | md.sys.color.on-secondary-container |
| `md.comp.toolbar.standard.disabled.icon.opacity` | 0.38 |
| `md.comp.toolbar.standard.disabled.label-text.opacity` | 0.38 |
| `md.comp.toolbar.standard.disabled.label-text.color` | md.sys.color.on-surface |
| `md.comp.toolbar.standard.disabled.icon.color` | md.sys.color.on-surface |
| `md.comp.toolbar.standard.container.shape` | md.sys.shape.corner.full |
| `md.comp.toolbar.standard.selected.label-text.color` | md.sys.color.on-secondary-container |
| `md.comp.toolbar.standard.label-text.color` | md.sys.color.on-surface-variant |
| `md.comp.toolbar.standard.selected.icon.color` | md.sys.color.on-secondary-container |
| `md.comp.toolbar.standard.icon.color` | md.sys.color.on-surface-variant |
| `md.comp.toolbar.standard.button.container.color` | md.sys.color.surface-container |
| `md.comp.toolbar.standard.container.color` | md.sys.color.surface-container |

**Toolbar - Color - Vibrant** (`md.comp.toolbar.vibrant`)

| Token | Value |
| --- | --- |
| `md.comp.toolbar.vibrant.container.shape` | md.sys.shape.corner.full |
| `md.comp.toolbar.vibrant.selected.label-text.color` | md.sys.color.on-surface |
| `md.comp.toolbar.vibrant.label-text.color` | md.sys.color.on-primary-container |
| `md.comp.toolbar.vibrant.icon.color` | md.sys.color.on-primary-container |
| `md.comp.toolbar.vibrant.selected.icon.color` | md.sys.color.on-surface |
| `md.comp.toolbar.vibrant.selected.button.container.color` | md.sys.color.surface-container |
| `md.comp.toolbar.vibrant.button.container.color` | md.sys.color.primary-container |
| `md.comp.toolbar.vibrant.container.color` | md.sys.color.primary-container |
| `md.comp.toolbar.vibrant.pressed.state-layer.opacity` | md.sys.state.pressed.state-layer-opacity |
| `md.comp.toolbar.vibrant.selected.pressed.label-text.color` | md.sys.color.on-surface |
| `md.comp.toolbar.vibrant.pressed.label-text.color` | md.sys.color.on-primary-container |
| `md.comp.toolbar.vibrant.selected.pressed.icon.color` | md.sys.color.on-surface |
| `md.comp.toolbar.vibrant.pressed.icon.color` | md.sys.color.on-primary-container |
| `md.comp.toolbar.vibrant.selected.pressed.state-layer.color` | md.sys.color.on-surface |
| `md.comp.toolbar.vibrant.pressed.state-layer.color` | md.sys.color.on-primary-container |
| `md.comp.toolbar.vibrant.focused.state-layer.opacity` | md.sys.state.focus.state-layer-opacity |
| `md.comp.toolbar.vibrant.selected.focused.label-text.color` | md.sys.color.on-surface |
| `md.comp.toolbar.vibrant.focused.label-text.color` | md.sys.color.on-primary-container |
| `md.comp.toolbar.vibrant.selected.focused.icon.color` | md.sys.color.on-surface |
| `md.comp.toolbar.vibrant.focused.icon.color` | md.sys.color.on-primary-container |
| `md.comp.toolbar.vibrant.selected.focused.state-layer.color` | md.sys.color.on-surface |
| `md.comp.toolbar.vibrant.focused.state-layer.color` | md.sys.color.on-primary-container |
| `md.comp.toolbar.vibrant.hovered.state-layer.opacity` | md.sys.state.hover.state-layer-opacity |
| `md.comp.toolbar.vibrant.selected.hovered.label-text.color` | md.sys.color.on-surface |
| `md.comp.toolbar.vibrant.hovered.label-text.color` | md.sys.color.on-primary-container |
| `md.comp.toolbar.vibrant.selected.hovered.icon.color` | md.sys.color.on-surface |
| `md.comp.toolbar.vibrant.hovered.icon.color` | md.sys.color.on-primary-container |
| `md.comp.toolbar.vibrant.selected.hovered.state-layer.color` | md.sys.color.on-surface |
| `md.comp.toolbar.vibrant.hovered.state-layer.color` | md.sys.color.on-primary-container |
| `md.comp.toolbar.vibrant.disabled.label-text.opacity` | 0.38 |
| `md.comp.toolbar.vibrant.disabled.icon.opacity` | 0.38 |
| `md.comp.toolbar.vibrant.disabled.label-text.color` | md.sys.color.on-surface |
| `md.comp.toolbar.vibrant.disabled.icon.color` | md.sys.color.on-surface |

**Toolbar - Docked** (`md.comp.toolbar.docked`)

| Token | Value |
| --- | --- |
| `md.comp.toolbar.docked.container.height` | 64px |
| `md.comp.toolbar.docked.container.leading-space` | md.sys.measurement.space200 |
| `md.comp.toolbar.docked.container.trailing-space` | md.sys.measurement.space200 |
| `md.comp.toolbar.docked.container.max-spacing` | 32px |
| `md.comp.toolbar.docked.container.min-spacing` | 4px |
| `md.comp.toolbar.docked.container.shape` | md.sys.shape.corner.none |

Left out of this table, deprecated: `md.comp.toolbar.docked.container.color`.

**Toolbar - Floating** (`md.comp.toolbar.floating`)

| Token | Value |
| --- | --- |
| `md.comp.toolbar.floating.container.elevation` | md.sys.elevation.level3 |
| `md.comp.toolbar.floating.vertical.container.width` | 64px |
| `md.comp.toolbar.floating.horizontal.container.height` | 64px |
| `md.comp.toolbar.floating.container.leading-space` | md.sys.measurement.space100 |
| `md.comp.toolbar.floating.container.between-space` | md.sys.measurement.space50 |
| `md.comp.toolbar.floating.horizontal.container.external-space` | md.sys.measurement.space200 |
| `md.comp.toolbar.floating.vertical.container.external-space` | md.sys.measurement.space300 |
| `md.comp.toolbar.floating.container.trailing-space` | md.sys.measurement.space100 |
| `md.comp.toolbar.floating.container.shape` | md.sys.shape.corner.full |

Left out of this table, deprecated: `md.comp.toolbar.floating.container.external-padding`, `md.comp.toolbar.floating.container.height`, `md.comp.toolbar.floating.vibrant.button.selected.container.color`, `md.comp.toolbar.floating.vibrant.button.selected.text.color`, `md.comp.toolbar.floating.vibrant.button.selected.icon.color`, `md.comp.toolbar.floating.vibrant.button.unselected.text.color`, `md.comp.toolbar.floating.vibrant.button.unselected.icon.color`, `md.comp.toolbar.floating.vibrant.container.color`, `md.comp.toolbar.floating.standard.container.color`.

**Toolbar - Floating - FAB** (`md.comp.toolbar.floating.fab`)

| Token | Value |
| --- | --- |
| `md.comp.toolbar.floating.fab.medium.container.elevation` | md.sys.elevation.level2 |
| `md.comp.toolbar.floating.fab.medium.container.shape` | md.sys.shape.corner.large-increased |
| `md.comp.toolbar.floating.fab.medium.icon.size` | 28px |
| `md.comp.toolbar.floating.fab.medium.container.width` | 80px |
| `md.comp.toolbar.floating.fab.medium.container.height` | 80px |
| `md.comp.toolbar.floating.fab.icon.size` | 24px |
| `md.comp.toolbar.floating.fab.container.shape` | md.sys.shape.corner.large |
| `md.comp.toolbar.floating.fab.container.width` | 56px |
| `md.comp.toolbar.floating.fab.container.height` | 56px |
| `md.comp.toolbar.floating.fab.container.elevation` | md.sys.elevation.level1 |
| `md.comp.toolbar.floating.fab.between-space` | md.sys.measurement.space100 |
| `md.comp.toolbar.floating.fab.vibrant.icon.color` | md.sys.color.on-tertiary-container |
| `md.comp.toolbar.floating.fab.vibrant.container.color` | md.sys.color.tertiary-container |
| `md.comp.toolbar.floating.fab.standard.icon.color` | md.sys.color.on-secondary-container |
| `md.comp.toolbar.floating.fab.standard.container.color` | md.sys.color.secondary-container |
<!-- /m3-spec:tokens -->

### Anatomy

![2 elements of a toolbar.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fma24poz2-03-3P.png?alt=media>) — 2048×600, `just m3-spec-images components/toolbars` → `.m3-spec-cache/images/components/toolbars/specs-3.png`

1. Container
2. Placed components

#### Flexibility & slots

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

When configuring a toolbar, think of it as a container with several slots.

Each slot can be a different element. The most common elements are [icon buttons](icon-buttons.md#specs), [buttons](buttons.md#specs), and [text fields](text-fields.md#overview).

<!-- m3-spec:cell {"share":2} -->

![A toolbar with 5 slots, conceptual spaces for UI elements, next to each other.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fma25cmf1-04-3P.png?alt=media>) — 1352×600, `just m3-spec-images components/toolbars` → `.m3-spec-cache/images/components/toolbars/specs-4.png`

A toolbar is essentially a container with configurable slots

<!-- /m3-spec:row -->

### Color

Color values are implemented through design tokens. For design, this means working with color values that correspond with tokens. For implementation, a color value will be a token that references a value. [Learn more about design tokens](../foundations/design-tokens.md#overview)

#### Standard

![4 color roles in the standard color scheme of the floating toolbar in light and dark scheme.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fma25fg6c-05-3P.png?alt=media>) — 2048×600, `just m3-spec-images components/toolbars` → `.m3-spec-cache/images/components/toolbars/specs-5.png`

Standard color schemes and icon button types:

1. Surface container
2. Filled button (Primary, On primary)
3. Toggle tonal button (Secondary container, On secondary container)
4. Standard button (Primary)

#### Vibrant

![4 color roles in the vibrant color scheme of the floating toolbar in light and dark scheme.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fma25hban-06-3P.png?alt=media>) — 2048×600, `just m3-spec-images components/toolbars` → `.m3-spec-cache/images/components/toolbars/specs-6.png`

Vibrant color scheme and icon button types:

1. Primary container
2. Filled button (Primary, On primary)
3. Toggle tonal button: (Surface container, On surface)
4. Standard button (On primary container)

### Measurements

By default all toolbars are 64dp high, center-aligned, have equal padding between items, and have a minimum outside padding of 16dp.

#### Docked toolbar

![Default internal padding of a docked toolbar.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fma25j41t-07-3P.png?alt=media>) — 2048×600, `just m3-spec-images components/toolbars` → `.m3-spec-cache/images/components/toolbars/specs-7.png`

1. Default margins and padding
2. Margins and padding with leading, middle, and trailing content

![2 docked toolbars with different margins and alignment.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fma25jqfl-08-3P.png?alt=media>) — 2048×600, `just m3-spec-images components/toolbars` → `.m3-spec-cache/images/components/toolbars/specs-8.png`

Alignment and padding can be configured to create unique layouts:

1. Left and right alignment
2. Center-aligned, 8dp padding between items

#### Floating toolbar

![Diagram noting margin around edge of floating toolbar.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fma25l6kh-09-3P.png?alt=media>) — 2048×600, `just m3-spec-images components/toolbars` → `.m3-spec-cache/images/components/toolbars/specs-9.png`

Default padding of floating toolbar

![Diagram noting layout measurements.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fma25numd-10-3P.png?alt=media>) — 2048×600, `just m3-spec-images components/toolbars` → `.m3-spec-cache/images/components/toolbars/specs-10.png`

Floating toolbar size and padding measurements

![Diagram noting layout margins.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fma25or07-11-3P.png?alt=media>) — 2048×600, `just m3-spec-images components/toolbars` → `.m3-spec-cache/images/components/toolbars/specs-11.png`

Floating toolbar margins

## Guidelines

![5 toolbars of various colors, elements, and actions.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm7xi1w6d-01.png?alt=media>) — 2048×1200, `just m3-spec-images components/toolbars` → `.m3-spec-cache/images/components/toolbars/guidelines-1.png`

Toolbars can be used for a wide variety of use cases

### Usage

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Use a toolbar to provide actions related to the current page.

Toolbars can contain many actions and can scale to show more actions in larger windows.

<!-- m3-spec:cell {"share":2} -->

![Vibrant toolbar at bottom of mobile screen.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0akotbi-02.png?alt=media>) — 1352×600, `just m3-spec-images components/toolbars` → `.m3-spec-cache/images/components/toolbars/guidelines-2.png`

A toolbar provides actions related to the current page

<!-- /m3-spec:row -->

There are two variants of toolbars:

- **Docked toolbar**
  Spans the full width of the window. It’s best used for global actions that remain the same across multiple pages.

- **Floating toolbar**
  Floats above the body content. It’s best used for contextual actions relevant to the body content or the specific page.

The baseline **bottom app bar** is no longer recommended, but is still supported.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Docked toolbar example.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0akx0bq-03.png?alt=media>) — 1004×600, `just m3-spec-images components/toolbars` → `.m3-spec-cache/images/components/toolbars/guidelines-3.png`

Docked toolbar shows global controls

<!-- m3-spec:cell {"share":1} -->

![Floating toolbar example.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0akxxgm-04.png?alt=media>) — 1004×600, `just m3-spec-images components/toolbars` → `.m3-spec-cache/images/components/toolbars/guidelines-4.png`

Floating toolbar show controls relevant to the current page

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

When actions don’t fit in a toolbar, add a [menu](menus.md#overview).

<!-- m3-spec:cell {"share":2} -->

![Toolbar showing local navigation.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm2ytl4us-05.png?alt=media>) — 1352×720, `just m3-spec-images components/toolbars` → `.m3-spec-cache/images/components/toolbars/guidelines-5.png`

Toolbar actions can open a menu

<!-- /m3-spec:row -->

There are two color configurations:

- **Standard**
  A low-emphasis color scheme best used for focusing attention on the body content.

- **Vibrant**
  A high-emphasis color scheme that draws attention to the controls. It can also indicate a temporary change in the page behavior, such as entering edit mode.

Consider using alternative color roles to create greater or lesser emphasis depending on the needs of the app. Experiment with different color roles to achieve different effects.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Toolbar with low-emphasis controls.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0al28lo-06.png?alt=media>) — 1004×600, `just m3-spec-images components/toolbars` → `.m3-spec-cache/images/components/toolbars/guidelines-6.png`

Use the standard color scheme to draw focus to content outside the toolbar

<!-- m3-spec:cell {"share":1} -->

![Toolbar with high-emphasis controls.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0al3avf-07.png?alt=media>) — 1004×600, `just m3-spec-images components/toolbars` → `.m3-spec-cache/images/components/toolbars/guidelines-7.png`

Use the vibrant color scheme to emphasize controls or actions

<!-- /m3-spec:row -->

#### Toolbars & navigation bars

The toolbar and [navigation bar](navigation-bar.md#overview) are both placed at the bottom of the window, so should **not** be shown at the same time. Show the navigation bar on primary pages, and toolbars on subsequent pages with actions.

![A navigation bar shown on the main email Inbox page, and a toolbar shown when reading the email.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0al4vpg-08.png?alt=media>) — 2048×2124, `just m3-spec-images components/toolbars` → `.m3-spec-cache/images/components/toolbars/guidelines-8.png`

1. Navigation bar on a primary page
2. Toolbar on a secondary page with contextual actions

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Floating toolbars can be used as tabs between related subsequent pages in the product hierarchy.

This helps group similar pages together, and shows that the selection affects the body content underneath.

<!-- m3-spec:cell {"share":2} -->

![Floating toolbar with secondary navigation labels.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0alklw0-09.png?alt=media>) — 1352×600, `just m3-spec-images components/toolbars` → `.m3-spec-cache/images/components/toolbars/guidelines-9.png`

**Do**

Keep navigation distinct, and use a toolbar to display local navigation on a specific page

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Consider the existing app hierarchy when using a toolbar for local navigation.  
Avoid redundant or confusing navigation combinations in the same view.

<!-- m3-spec:cell {"share":2} -->

![Floating toolbar with secondary navigation labels displaying above a bottom navigation bar.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0aln2r9-10.png?alt=media>) — 1352×600, `just m3-spec-images components/toolbars` → `.m3-spec-cache/images/components/toolbars/guidelines-10.png`

**Don't**

Don’t show a navigation bar and a toolbar with navigation controls at the same time

<!-- /m3-spec:row -->

### Anatomy

![Diagram of toolbar layouts.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm7xiiwbe-11.png?alt=media>) — 2048×600, `just m3-spec-images components/toolbars` → `.m3-spec-cache/images/components/toolbars/guidelines-11.png`

1. Container
2. Elements

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Container

The docked toolbar’s container spans the full width of the window.  
Avoid applying rounded corners to the container. This can imply the container expands or changes upon interaction.

<!-- m3-spec:cell {"share":1} -->

![Docked toolbar with square corners.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0als248-12.png?alt=media>) — 656×600, `just m3-spec-images components/toolbars` → `.m3-spec-cache/images/components/toolbars/guidelines-12.png`

**Do**

Use straight corners for docked toolbars

<!-- m3-spec:cell {"share":1} -->

![Docked toolbar with rounded corners.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0alr7n0-13.png?alt=media>) — 656×600, `just m3-spec-images components/toolbars` → `.m3-spec-cache/images/components/toolbars/guidelines-13.png`

**Don't**

Avoid modifying the container shape

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

As long as there's a minimum of 16dp padding on the leading and trailing edge, arrange controls inside however you see fit. The 32dp padding between items is just the default.  
All elements need a minimum 48x48dp target area to be accessible.  
Be cautious of including too many controls as it can be overwhelming.

<!-- m3-spec:cell {"share":2} -->

![Docked toolbar with too many controls.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0altzpa-22.png?alt=media>) — 1352×600, `just m3-spec-images components/toolbars` → `.m3-spec-cache/images/components/toolbars/guidelines-14.png`

**Don't**

Don’t overwhelm people with too many controls

<!-- /m3-spec:row -->

The floating toolbar’s container should be fully visible on screen. If more actions are needed, use an overflow menu.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Floating toolbar with overflow menu icon.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0alvr9d-14.png?alt=media>) — 1004×600, `just m3-spec-images components/toolbars` → `.m3-spec-cache/images/components/toolbars/guidelines-15.png`

**Do**

Choose the most essential actions to show on screen by default

<!-- m3-spec:cell {"share":1} -->

![Floating toolbar that expands off edge of screen.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0alwqwe-15.png?alt=media>) — 1004×600, `just m3-spec-images components/toolbars` → `.m3-spec-cache/images/components/toolbars/guidelines-16.png`

**Don't**

Floating toolbars shouldn’t exceed the edge of the window or pane

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

##### Elevation

Floating toolbars have elevation by default.  
If the content beneath the toolbar is visually distinct, elevation can be removed.

<!-- m3-spec:cell {"share":2} -->

![Vibrant floating toolbar that's easy to see in front of a neutral text background.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm7xiazxd-17.png?alt=media>) — 1352×600, `just m3-spec-images components/toolbars` → `.m3-spec-cache/images/components/toolbars/guidelines-17.png`

The elevation on floating toolbars can be removed if on a visually distinct background

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Flexibility & slots

When configuring a toolbar, think of it as a container with several slots.  
These slots can be populated by [buttons](buttons.md#overview), [icon buttons](icon-buttons.md#overview), images, [text fields](text-fields.md#overview), or any kind of custom component.  
Icon buttons provide an even hierarchy of controls. Mixing in a filled icon button can help add emphasis to a single action.

<!-- m3-spec:cell {"share":2} -->

![5 toolbars with slots, and various combinations of buttons, icon buttons, filled icon buttons, and text fields.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0aly7tp-16.png?alt=media>) — 1352×916, `just m3-spec-images components/toolbars` → `.m3-spec-cache/images/components/toolbars/guidelines-18.png`

Toolbars are made of slots that can contain many kinds of actions

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Visually emphasizing a single action more than others is an effective way to create hierarchy and guide people to controls they use most often. Avoid emphasizing more than one action at a time.  
Some common ways to add emphasis to toolbar actions include:

- Use different [icon button](icon-buttons.md#overview) color styles, such as filled, tonal, and standard
- Customize the [color roles](../styles/color/roles.md) of a single action, such as a primary or secondary palette
- Use wide and narrow icon buttons
- Pair the toolbar with a [FAB](floating-action-button.md#overview)

<!-- m3-spec:cell {"share":2} -->

![2 floating toolbars, 1 with a filled action button and 1 paired with a FAB.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0am06ae-18.png?alt=media>) — 1352×600, `just m3-spec-images components/toolbars` → `.m3-spec-cache/images/components/toolbars/guidelines-19.png`

Two different ways to create a high emphasis action in toolbars

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Floating toolbar with primary action and FAB.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0am2tq8-19.png?alt=media>) — 1004×600, `just m3-spec-images components/toolbars` → `.m3-spec-cache/images/components/toolbars/guidelines-20.png`

**Don't**

Don’t emphasize multiple buttons with bold, primary colors, such as a button and FAB together. Emphasize one action at a time.

<!-- m3-spec:cell {"share":1} -->

![Floating toolbar with different control designs.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0am3wil-20.png?alt=media>) — 1004×600, `just m3-spec-images components/toolbars` → `.m3-spec-cache/images/components/toolbars/guidelines-21.png`

**Don't**

Avoid mixing too many different controls in the same toolbar. A consistent control design keeps things clear.

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Avoid using square icon buttons in floating toolbars. Their square shape conflicts with the fully-rounded shape of the floating toolbar container.

Square buttons can be used in the docked toolbar.

<!-- m3-spec:cell {"share":2} -->

![A floating toolbar, which is rounded, with squared icon buttons inside.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm7xigk3q-22.png?alt=media>) — 1352×600, `just m3-spec-images components/toolbars` → `.m3-spec-cache/images/components/toolbars/guidelines-22.png`

**Don't**

Don’t use square filled icon buttons in floating toolbars

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Floating toolbar with FAB

A [FAB](floating-action-button.md#overview) can be placed next to a floating toolbar to present one high-priority action alongside a unified set of toolbar actions.

Use a FAB for the highest-priority action in the view, or to complement the controls.

<!-- m3-spec:cell {"share":2} -->

![3 toolbars paired with FABs.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0am631l-21.png?alt=media>) — 1352×600, `just m3-spec-images components/toolbars` → `.m3-spec-cache/images/components/toolbars/guidelines-23.png`

Floating toolbars can be paired with FABs

<!-- /m3-spec:row -->

### Position & orientation

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Only place docked toolbars at the bottom of the window.

If using other bottom-aligned elements, such as a navigation bar, don't use a docked toolbar.

<!-- m3-spec:cell {"share":2} -->

![Docked toolbar on mobile.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0ama5z3-22.png?alt=media>) — 1352×600, `just m3-spec-images components/toolbars` → `.m3-spec-cache/images/components/toolbars/guidelines-24.png`

Docked toolbars are always at the bottom of the window

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Floating toolbars can be horizontal or vertical.  
Horizontal toolbars should have a minimum 16dp margin from the edge of the window.

<!-- m3-spec:cell {"share":2} -->

![Floating toolbar on mobile.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0amca2n-23.png?alt=media>) — 1352×600, `just m3-spec-images components/toolbars` → `.m3-spec-cache/images/components/toolbars/guidelines-25.png`

Horizontal floating toolbars should be at least 16dp from the edge of the window

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

In larger breakpoints, floating toolbars can be vertical and placed on either side of the screen.

Vertical toolbars should have a minimum 24dp margin.

<!-- m3-spec:cell {"share":2} -->

![Vertical floating toolbar with 24dp margin.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm7ximrxw-26.png?alt=media>) — 1352×680, `just m3-spec-images components/toolbars` → `.m3-spec-cache/images/components/toolbars/guidelines-26.png`

Maintain at least a 24dp margin for vertical toolbars

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

To keep vertical toolbars compact, don’t use wide icon buttons.

Use narrow or default icon buttons instead.

<!-- m3-spec:cell {"share":2} -->

![Toolbar showing local navigation.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0amgeqc-24.png?alt=media>) — 1352×680, `just m3-spec-images components/toolbars` → `.m3-spec-cache/images/components/toolbars/guidelines-27.png`

**Don't**

Using wide buttons with vertical toolbars can unnecessarily widen toolbar containers and hide other UI elements

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Vertical toolbars should be positioned opposite the [navigation rail](navigation-rail.md#overview) to balance out the screen and keep actions easy to access.

When showing a navigation rail and vertical floating toolbar at once, use the centered configuration of the navigation rail.

<!-- m3-spec:cell {"share":2} -->

![Large screen UI showing both a navigation rail and vertical floating toolbar.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0amkwhr-TBD.png?alt=media>) — 1352×1194, `just m3-spec-images components/toolbars` → `.m3-spec-cache/images/components/toolbars/guidelines-28.png`

When a nav rail is visible, the floating toolbar should be vertical on the opposite edge of the window

<!-- /m3-spec:row -->

### Adaptive design

Adaptive design allows an interface to respond or change based on context, such as the user, device, and usage. [More on adaptive design](../foundations/layout/layout-overview.md#adaptive-design)

#### Resizing

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

##### Docked

The docked toolbar should always span 100% of the screen width.

In [compact breakpoints](../foundations/layout/breakpoints.md#compact), elements in the toolbar should be evenly spaced.

In [medium breakpoints](../foundations/layout/breakpoints.md#medium) and larger, adjust the padding between controls to create a comfortable layout. This can be achieved by:

- Centering all elements
- Customizing to center a key action, and aligning other elements to the edges

<!-- m3-spec:cell {"share":2} -->

![Docked toolbar with evenly spaced elements.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fma2vff01-29.png?alt=media>) — 1353×601, `just m3-spec-images components/toolbars` → `.m3-spec-cache/images/components/toolbars/guidelines-29.png`

Docked toolbar items should be evenly spaced in compact windows

<!-- /m3-spec:row -->

![Docked toolbar with centered elements.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fma6y2uq6-30.png?alt=media>) — size not given, `just m3-spec-images components/toolbars` → `.m3-spec-cache/images/components/toolbars/guidelines-30.png`

In medium breakpoints and larger, create a spacious layout by centering all elements

![Docked toolbar with central action and some elements pushed to the edge.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fma6y2g0q-31.png?alt=media>) — size not given, `just m3-spec-images components/toolbars` → `.m3-spec-cache/images/components/toolbars/guidelines-31.png`

Align controls to the edge of the screen to make them easier to reach on tablets, and to better highlight a primary action in the middle

On web and large screens, the docked toolbar can be rounded. Dividers can be used to organize large amounts of items. Only shrink the height and use extra small buttons if vertical space is limited.

![Docked toolbar with 15 actions for text editing on large screens, organized with dividers.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmbv5jv5l-33%20Old.png?alt=media>) — size not given, `just m3-spec-images components/toolbars` → `.m3-spec-cache/images/components/toolbars/guidelines-32.png`

On web and other large screens, docked toolbars can be rounded and placed in different parts of the page

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

##### Floating

The container should only be as big as needed to hold the items inside before reaching the 16dp margin.

If there’s not enough space for all items, put them in an overflow menu in the trailing slot. As the breakpoint expands, more actions can be revealed.

The floating toolbar width can also be capped to keep it smaller and hide more elements.

<!-- m3-spec:cell {"share":2} -->

![Floating toolbar in compact window with excess padding.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fma1lkstz-32.png?alt=media>) — 1353×600, `just m3-spec-images components/toolbars` → `.m3-spec-cache/images/components/toolbars/guidelines-33.png`

**Don't**

Don’t add extra space to a toolbar beyond its necessary items

<!-- /m3-spec:row -->

![Floating toolbar in expanded window class.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fma1lm7ro-33%20(1).png?alt=media>) — 2049×600, `just m3-spec-images components/toolbars` → `.m3-spec-cache/images/components/toolbars/guidelines-34.png`

At larger screen sizes, the container can display more controls before hitting the 16dp margin

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Vertical toolbars aren’t recommended for compact windows.  
They take up a significant area of the screen and may feel visually overwhelming, especially on screens with complex layouts.

Only use them when the screen is simple or when the toolbar has a few controls.

<!-- m3-spec:cell {"share":2} -->

![Vertical toolbar in a compact window.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm7xmqa2l-34.png?alt=media>) — 1352×600, `just m3-spec-images components/toolbars` → `.m3-spec-cache/images/components/toolbars/guidelines-35.png`

**Caution**

Vertical toolbars can cover important content in compact windows

<!-- /m3-spec:row -->

#### Presentation

In larger breakpoints, floating toolbars can be aligned to opposite edges of the screen so they're easy to reach and group similar actions. For example, consider placing the undo and redo actions in one toolbar, and editing controls like highlight, erase, and select in another. Stylistic differences can help emphasize each toolbar’s purpose and clarify hierarchy.

![2 toolbars, each with distinct stylistic treatment and actions.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0amsqw6-29.png?alt=media>) — 2048×600, `just m3-spec-images components/toolbars` → `.m3-spec-cache/images/components/toolbars/guidelines-36.png`

Multiple toolbars with different stylistic treatments can create hierarchy and distinguish different kinds of actions

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Don’t use multiple toolbars in compact windows. There typically isn’t enough room on screen.  
Instead, use one toolbar for all actions.

<!-- m3-spec:cell {"share":2} -->

![Multiple toolbars in a compact window.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm7xmw01r-36.png?alt=media>) — 1352×600, `just m3-spec-images components/toolbars` → `.m3-spec-cache/images/components/toolbars/guidelines-37.png`

**Don't**

Avoid using multiple toolbars in smaller windows

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Actions at the trailing edge of the toolbar can collapse into an overflow menu at smaller breakpoints, and become visible again at larger sizes.

<!-- m3-spec:cell {"share":2} -->

Video: App bar resizing to wider view. — 1352×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fma1lvic4-GM3_Adaptive_ToolBar_Guidelines_37_IA_V01.mp4?alt=media>

Actions at the trailing edge collapse into an overflow menu

<!-- /m3-spec:row -->

#### Right-to-left languages

In right-to-left (RTL) languages, mirror individual items that need it, like icons and text direction. If the order of actions is important, flip the order of the actions as well.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Next button is on trailing edge for a LTR language.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm7xmygdb-37.png?alt=media>) — 1004×600, `just m3-spec-images components/toolbars` → `.m3-spec-cache/images/components/toolbars/guidelines-38.png`

In LTR languages, the **Next** button is intentionally placed on the trailing (right) edge

<!-- m3-spec:cell {"share":1} -->

![Next button is now on the trailing edge, at left, for RTL language.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm7xmz6n4-38.png?alt=media>) — 1002×600, `just m3-spec-images components/toolbars` → `.m3-spec-cache/images/components/toolbars/guidelines-39.png`

In RTL languages, reverse the order so **Next** remains on the trailing edge when flipped, now on the left. Text is not translated to illustrate mirroring.

<!-- /m3-spec:row -->

### Behavior

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Scrolling

Docked toolbars can either remain on the screen during scroll, or animate offscreen.

<!-- m3-spec:cell {"share":2} -->

Video: Docked toolbar animating off screen. — 1352×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm6kw6oe9-Toolbar%20GUidelines%2031a%20-%20RENDER%202x.mp4?alt=media>

Docked toolbars can animate offscreen

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Floating toolbars can remain on the screen, animate offscreen, or collapse into a single, high-emphasis action on scroll.

<!-- m3-spec:cell {"share":2} -->

Video: Floating toolbar animating off screen. — 1352×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm6kwfvv5-Toolbar%20Guidelines%2032a%20-%20RENDER.mp4?alt=media>

Floating toolbars can animate off screen

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

On Jetpack Compose, the floating toolbar can collapse to a FAB or key action on scroll.

<!-- m3-spec:cell {"share":2} -->

Video: Floating toolbar with several actions animating on scroll to hide all actions except the center one. — 1352×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm6kwpm0p-Toolbar%20Guidelines%2033a-%20RENDER%202x.mp4?alt=media>

Floating toolbars can be customized to do other actions on scroll, like collapse into a single action

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Don't collapse actions and scroll at the same time.

<!-- m3-spec:cell {"share":2} -->

Video: A toolbar collapsing to one action, and moving off screen when the page is scrolled. — 1352×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm9ipmok3-GM3_Expressive_Toolbar_Guidelines_42_IA_v05.mp4?alt=media>

**Don't**

Toolbars shouldn't both collapse and transition off page

<!-- /m3-spec:row -->

## Accessibility

### Use cases

People should be able to the following with assistive technology:

- Navigate and activate any actions in the toolbar
- Select a destination from a menu
- Activate a back button
- Maintain access to toolbar controls when the content is scrolled or collapsed

### Interaction & style

The toolbar has no interactions by default. All interactions are with the elements placed inside.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

**Touch**

- When tapping on an icon button in the toolbar, a touch ripple appears, indicating interaction feedback.

<!-- m3-spec:cell {"share":2} -->

Video: An animation of the user tapping on an action item and the ripple effect being shown. — 1352×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fma798ukw-GM3_Toolbar_Accessibility_1_IA_v02.mp4?alt=media>

Touch: Tap

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

**Cursor**

- When hovered, the hover state provides a visual cue to the user that the element is interactive.
- When clicked (in both active and inactive states), a ripple appears, showing the user feedback.

<!-- m3-spec:cell {"share":2} -->

Video: A mouse hovering over a button in the top app bar, then clicking. — 1352×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fma7996zt-GM3_Toolbar_Accessibility_2_IA_v02.mp4?alt=media>

Cursor: Hover, Click

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Initial focus

Focus lands on the first interactive element.

Use **Tab** to navigate through all other actions.

<!-- m3-spec:cell {"share":1} -->

![Navigating the top app bar using arrow or tab on a keyboard.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0anu1gy-3.png?alt=media>) — 656×600, `just m3-spec-images components/toolbars` → `.m3-spec-cache/images/components/toolbars/accessibility-1.png`

Use **Tab** to navigate through interactive elements

<!-- m3-spec:cell {"share":1} -->

![Activating actions in the top app bar using space or enter on a keyboard.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0anv4t7-4.png?alt=media>) — 656×600, `just m3-spec-images components/toolbars` → `.m3-spec-cache/images/components/toolbars/accessibility-2.png`

Use **Space** or **Enter** to activate actions

<!-- /m3-spec:row -->

### Keyboard navigation

| Keys | Actions |
| --- | --- |
| Tab or Arrows | Navigate between interactive elements |
| Space or Enter | Activate the focused element |

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Labeling elements

On web, the toolbar container should have the **toolbar** role.

On mobile, it can be a generic container.

All actions inside the toolbar should follow their respective accessibility guidelines.

<!-- m3-spec:cell {"share":2} -->

![A toolbar on web, with a “toolbar” role label.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0anynmv-5.png?alt=media>) — 1352×600, `just m3-spec-images components/toolbars` → `.m3-spec-cache/images/components/toolbars/accessibility-3.png`

On web, use the **toolbar** role

<!-- /m3-spec:row -->
