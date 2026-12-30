# Navigation bar

This is a copy. The official page wins wherever this copy differs. Official pages:

- Overview: <https://m3.material.io/components/navigation-bar/overview>
- Specs: <https://m3.material.io/components/navigation-bar/specs>
- Guidelines: <https://m3.material.io/components/navigation-bar/guidelines>
- Accessibility: <https://m3.material.io/components/navigation-bar/accessibility>

Material Design 3 content by Google LLC, from the official pages above, under CC BY 4.0 (<https://creativecommons.org/licenses/by/4.0/>). Modified: converted to Markdown, without the site's chrome, images and baseline content, and with token values from tproc's store at its release ⟨2026-12-01_23-50-07⟩. This project isn't affiliated with, sponsored by or endorsed by Google. Page release 2026-12-17_12-20-16, pulled on 2026-12-30.

Left out of this copy:

- "Baseline variants" and its parts, Specs tab, a heading with the word baseline — <https://m3.material.io/components/navigation-bar/specs#682fdee9-1182-4e47-a63d-47525b19032b>
- "Baseline navigation bar" and its parts, Specs tab, a heading with the word baseline — <https://m3.material.io/components/navigation-bar/specs#46dc2521-acf0-44e3-bbc0-78dc225b9749>
- the M3 column of a variant table, Specs tab, an M3 and an M3 Expressive column — <https://m3.material.io/components/navigation-bar/specs#5ed1d3e3-b3f2-48d3-9c72-7910bbd0e788>

## Overview

- Use navigation bars in [compact](../foundations/layout/breakpoints.md#compact) or [medium breakpoints](../foundations/layout/breakpoints.md#medium)
- Can contain 3-5 destinations of equal importance
- Destinations don't change. They should be consistent across app screens.

![Two navigation bars of different widths with 4 destinations.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0fodjau-01.png?alt=media>) — 2048×600, `just m3-spec-images components/navigation-bar` → `.m3-spec-cache/images/components/navigation-bar/overview-1.png`

Navigation bar for compact and medium breakpoints

### Availability & resources

The status of this component on each platform is on the official page: <https://m3.material.io/components/navigation-bar/overview>.

### M3 Expressive update

**May 2025**

A new flexible navigation bar was introduced to replace the baseline navigation bar. It’s shorter and supports horizontal navigation items in medium windows. [More on M3 Expressive](https://m3.material.io/blog/building-with-m3-expressive)

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Variants and naming:

- Baseline navigation bar is no longer recommended
- Added **flexible** navigation bar
  - Shorter height
  - Can be used in medium breakpoints with horizontal navigation items

Color:

- Active label changed from **on-surface-variant** to **secondary**

<!-- m3-spec:cell {"share":2} -->

![Navigation bar in M3 Expressive. It’s shorter than the baseline nav bar.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmae7qe43-02.png?alt=media>) — size not given, `just m3-spec-images components/navigation-bar` → `.m3-spec-cache/images/components/navigation-bar/overview-2.png`

The flexible navigation bar is shorter and can be used in medium windows with horizontal nav items

<!-- /m3-spec:row -->

### Differences from M2

- Color: New color mappings and compatibility with dynamic color
- Elevation: No shadow
- Layout: Container height is taller
- States: The active destination can be indicated with a pill shape in a contrasting color
- Name: Bottom navigation has been renamed **navigation bar**

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![M2 nav bar with a drop shadow and no active indicator.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0ddmjvm-03.png?alt=media>) — 1004×600, `just m3-spec-images components/navigation-bar` → `.m3-spec-cache/images/components/navigation-bar/overview-3.png`

M2: A drop shadow indicates placement on top of content. Filled and regular weight icons indicate active states.

<!-- m3-spec:cell {"share":1} -->

![M3 nav bar with a surface color and active indicator.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmae7pvz8-04.png?alt=media>) — 1004×600, `just m3-spec-images components/navigation-bar` → `.m3-spec-cache/images/components/navigation-bar/overview-4.png`

M3: Taller and no drop shadow. Filled icons and an active indicator indicate active state.

<!-- /m3-spec:row -->

## Specs

### Variants

![The recommended flexible navigation bar.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fma3onczd-01.png?alt=media>) — 2048×600, `just m3-spec-images components/navigation-bar` → `.m3-spec-cache/images/components/navigation-bar/specs-1.png`

1. Flexible navigation bar

### Configurations

In compact windows, navigation bars use vertical items. In medium windows, navigation bars should use horizontal items.

![Two size configurations for navigation bar and items.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fma3oovxg-7.png?alt=media>) — 2048×846, `just m3-spec-images components/navigation-bar` → `.m3-spec-cache/images/components/navigation-bar/specs-2.png`

1. Vertical navigation items
2. Horizontal navigation items

| Category | Configuration | M3 Expressive |
| --- | --- | --- |
| Navigation item layout | Vertical (default) | Available |
| Navigation item layout | Horizontal | Available |

### Tokens & specs

Use the table's menu to switch between token sets for the navigation bar and the nav items. [Learn about design tokens](../foundations/design-tokens.md#overview)

<!-- m3-spec:tokens {"type":"TOKEN_TABLE","componentId":"52865380210a9b69","sets":["Nav bar - Common","Nav bar - Item - Vertical","Nav bar - Item - Horizontal"]} -->
Token values from tproc's store at release 2026-12-01_23-50-07, in the rendered context.

**Nav bar - Common** (`md.comp.nav-bar`)

| Token | Value |
| --- | --- |
| `md.comp.nav-bar.container.shape` | md.sys.shape.corner.none |
| `md.comp.nav-bar.item.inactive.pressed.state-layer.color` | md.sys.color.on-secondary-container |
| `md.comp.nav-bar.item.active.pressed.state-layer.opacity` | md.sys.state.pressed.state-layer-opacity |
| `md.comp.nav-bar.item.active.pressed.state-layer.color` | md.sys.color.on-secondary-container |
| `md.comp.nav-bar.item.inactive.focused.state-layer.color` | md.sys.color.on-secondary-container |
| `md.comp.nav-bar.item.active.focused.state-layer.opacity` | md.sys.state.focus.state-layer-opacity |
| `md.comp.nav-bar.item.active.focused.state-layer.color` | md.sys.color.on-secondary-container |
| `md.comp.nav-bar.container.elevation` | md.sys.elevation.level2 |
| `md.comp.nav-bar.container.shadow-color` | md.sys.color.shadow |
| `md.comp.nav-bar.container.color` | md.sys.color.surface-container |
| `md.comp.nav-bar.item.active.indicator.color` | md.sys.color.secondary-container |
| `md.comp.nav-bar.item.active.label-text.color` | md.sys.color.secondary |
| `md.comp.nav-bar.item.inactive.label-text.color` | md.sys.color.on-surface-variant |
| `md.comp.nav-bar.item.active.icon.color` | md.sys.color.on-secondary-container |
| `md.comp.nav-bar.item.inactive.icon.color` | md.sys.color.on-surface-variant |
| `md.comp.nav-bar.item.active.hovered.state-layer.color` | md.sys.color.on-secondary-container |
| `md.comp.nav-bar.item.inactive.hovered.state-layer.color` | md.sys.color.on-secondary-container |
| `md.comp.nav-bar.item.active.hovered.state-layer.opacity` | md.sys.state.hover.state-layer-opacity |
| `md.comp.nav-bar.item.between-space` | md.sys.measurement.space0 |
| `md.comp.nav-bar.item.active-indicator.shape` | md.sys.shape.corner.full |
| `md.comp.nav-bar.item.active-indicator.icon-label-space` | 4px |
| `md.comp.nav-bar.container.height` | 64px |
| `md.comp.nav-bar.item.icon.size` | 24px |

**Nav bar - Item - Vertical** (`md.comp.nav-bar.item.vertical`)

| Token | Value |
| --- | --- |
| `md.comp.nav-bar.item.vertical.label-text.font` | md.sys.typescale.label-medium |
| `md.comp.nav-bar.item.vertical.active-indicator.height` | 32px |
| `md.comp.nav-bar.item.vertical.active-indicator.width` | 56px |
| `md.comp.nav-bar.item.vertical.container.between-space` | md.sys.measurement.space75 |
| `md.comp.nav-bar.item.vertical.active-indicator.icon-label-space` | md.sys.measurement.space50 |

**Nav bar - Item - Horizontal** (`md.comp.nav-bar.item.horizontal`)

| Token | Value |
| --- | --- |
| `md.comp.nav-bar.item.horizontal.label-text.font` | md.sys.typescale.label-medium |
| `md.comp.nav-bar.item.horizontal.active-indicator.height` | 40px |
| `md.comp.nav-bar.item.horizontal.active-indicator.leading-space` | md.sys.measurement.space200 |
| `md.comp.nav-bar.item.horizontal.active-indicator.trailing-space` | md.sys.measurement.space200 |
| `md.comp.nav-bar.item.horizontal.active-indicator.icon-label-space` | md.sys.measurement.space50 |
<!-- /m3-spec:tokens -->

### Anatomy

![Seven elements of the navigation bar.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fma3opmda-1.png?alt=media>) — 2048×646, `just m3-spec-images components/navigation-bar` → `.m3-spec-cache/images/components/navigation-bar/specs-3.png`

1. Container
2. Icon
3. Label text
4. Active indicator
5. Small badge (optional)
6. Large badge (optional)
7. Large badge label

### Color

Color values are implemented through design tokens. For designers, this means working with color values that correspond with tokens; in implementation, a color value will be a token that references a value. [Learn more about design tokens](../foundations/design-tokens.md#overview)

![Six color roles of the navigation bar.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fma3oqa88-05.png?alt=media>) — 2048×1648, `just m3-spec-images components/navigation-bar` → `.m3-spec-cache/images/components/navigation-bar/specs-4.png`

Navigation bar color roles used for light and dark schemes:

1. Surface container
2. On-secondary container
3. Secondary
4. Secondary container
5. On-surface variant
6. On-surface variant

For badge color roles, go to [badge specs](badges.md#specs).

### States

States are visual representations used to communicate the status of a component or an interactive element.

![Four states of the navigation bar items.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmah8b097-3.png?alt=media>) — size not given, `just m3-spec-images components/navigation-bar` → `.m3-spec-cache/images/components/navigation-bar/specs-5.png`

1. Enabled
2. Hovered (8% state layer)
3. Focused (10% state layer)
4. Pressed (10% state layer)

### Measurements

The navigation bar stretches the full window width.

![Navigation bar padding and size measurements.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fma3ovtkk-5.png?alt=media>) — size not given, `just m3-spec-images components/navigation-bar` → `.m3-spec-cache/images/components/navigation-bar/specs-6.png`

Navigation bar padding and size measurements

Vertical navigation items dynamically change width to equally fit the container. Horizontal navigation items have a fixed width, so extra space is added to the ends of the navigation bar instead.

![Navigation bar and item widths.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fma3owffv-6.png?alt=media>) — size not given, `just m3-spec-images components/navigation-bar` → `.m3-spec-cache/images/components/navigation-bar/specs-7.png`

Navigation bar width and margins for compact and medium windows.

1. Vertical navigation item
2. Margin from window edge
3. Horizontal navigation item

### Measurements

![Baseline navigation bar padding and size measurements.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmamkf93e-12-3P.png?alt=media>) — size not given, `just m3-spec-images components/navigation-bar` → `.m3-spec-cache/images/components/navigation-bar/specs-8.png`

Navigation bar padding and size measurements

![Baseline navigation bar target size and margins.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmamkhglx-13-3P.png?alt=media>) — size not given, `just m3-spec-images components/navigation-bar` → `.m3-spec-cache/images/components/navigation-bar/specs-9.png`

Navigation bar target size and margins

### Configurations

![3 configurations of the baseline navigation bar.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fma3ozytu-3p_nav-bar_config.png?alt=media>) — 2048×1174, `just m3-spec-images components/navigation-bar` → `.m3-spec-cache/images/components/navigation-bar/specs-10.png`

1. 3 destinations
2. 4 destinations
3. 5 destinations

## Guidelines

![A nav bar with vertical items in a compact window, and horizontal items in a medium window.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmalqgvk7-01.png?alt=media>) — size not given, `just m3-spec-images components/navigation-bar` → `.m3-spec-cache/images/components/navigation-bar/guidelines-1.png`

Navigation bars adapt to different breakpoints

### Usage

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Navigation bars provide access to three to five destinations. The nav bar is positioned at the bottom of windows for convenient access.

Each destination is represented by an icon and label text. One navigation destination is always active.

When a navigation bar icon is tapped or focused, people are taken to the navigation destination associated with that icon.

<!-- m3-spec:cell {"share":2} -->

![A nav bar for a music app with 4 destinations: Home, Browse, Radio, Library, It’s in a compact window.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmalnqdza-02.png?alt=media>) — size not given, `just m3-spec-images components/navigation-bar` → `.m3-spec-cache/images/components/navigation-bar/guidelines-2.png`

Navigation bars can have three to five destinations

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Navigation bars should be used for:

- Three to five main pages in the product
- Mobile or tablet only

Navigation bars shouldn’t be used for accessing single tasks, such as viewing one email.

<!-- m3-spec:cell {"share":2} -->

![A nav bar for a music app with 4 destinations: Home, Browse, Radio, Library. It’s in a medium window.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmalqhln7-03.png?alt=media>) — size not given, `just m3-spec-images components/navigation-bar` → `.m3-spec-cache/images/components/navigation-bar/guidelines-3.png`

On mobile or tablet, navigation bars should be used for top-level destinations

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The navigation items can be **vertical** or **horizontal**.

- Use vertical items in [compact windows](../foundations/layout/breakpoints.md#compact), like mobile
- Use horizontal items in [medium windows](../foundations/layout/breakpoints.md#medium), like tablets

<!-- m3-spec:cell {"share":2} -->

![A nav bar with vertical items in a compact window, and horizontal items in a medium window.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmalqhs7x-04.png?alt=media>) — size not given, `just m3-spec-images components/navigation-bar` → `.m3-spec-cache/images/components/navigation-bar/guidelines-4.png`

Vertical navigation items work best in compact windows. Horizontal items work best in medium windows.

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

For products with more than five navigation items, don’t use a navigation bar; the elements may collide and there likely won’t be enough space for translated text.  
Instead, consider using [tabs](tabs.md#overview) to organize similar content within a page, or hide the navigation behind a menu icon using a [modal expanded navigation rail](navigation-rail.md#overview).

<!-- m3-spec:cell {"share":2} -->

![A nav bar with 7 items in a compact window.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmalqi614-05-don't.png?alt=media>) — size not given, `just m3-spec-images components/navigation-bar` → `.m3-spec-cache/images/components/navigation-bar/guidelines-5.png`

**Don't**

Avoid putting more than five navigation items in a navigation bar

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![A nav bar with no labels for each page item.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmalqimzs-06-dont.png?alt=media>) — size not given, `just m3-spec-images components/navigation-bar` → `.m3-spec-cache/images/components/navigation-bar/guidelines-6.png`

**Don't**

Don’t remove the labels from navigation items

<!-- m3-spec:cell {"share":1} -->

![A nav bar with 2 page items.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmalqir51-07-dont.png?alt=media>) — size not given, `just m3-spec-images components/navigation-bar` → `.m3-spec-cache/images/components/navigation-bar/guidelines-7.png`

**Don't**

Don’t use a navigation bar for fewer than three destinations. Instead, use tabs.

<!-- /m3-spec:row -->

![A nav bar is on the Library page of a music app. Tabs at the top of the page have secondary navigation for playlists, artists, albums, and songs.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0fp4omq-08.png?alt=media>) — 2048×2040, `just m3-spec-images components/navigation-bar` → `.m3-spec-cache/images/components/navigation-bar/guidelines-8.png`

Use navigation for distinct pages and tabs for related content within a page

![Nav bar using horizontal items in a compact window. The items are too wide and flow off screen.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0fp4ti0-09.png?alt=media>) — 2048×600, `just m3-spec-images components/navigation-bar` → `.m3-spec-cache/images/components/navigation-bar/guidelines-9.png`

**Don't**

Navigation bar destinations have fixed positions. Don’t scroll them or modify their positions.

### Anatomy

![6 elements of the nav bar.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm3t918of-10.png?alt=media>) — 2048×640, `just m3-spec-images components/navigation-bar` → `.m3-spec-cache/images/components/navigation-bar/guidelines-10.png`

1. Container
2. Icon
3. Label text
4. Active indicator
5. Large badge (optional)
6. Small badge (optional)

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Container

The container should always be placed at the bottom of the product and span the full length of the window. Navigation items are centered within the container.  
The container has a color fill to provide separation from other content.

<!-- m3-spec:cell {"share":2} -->

![The nav bar at the bottom of a medium window has a color fill to differentiate from the background.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm3t91cku-11.png?alt=media>) — 1352×600, `just m3-spec-images components/navigation-bar` → `.m3-spec-cache/images/components/navigation-bar/guidelines-11.png`

The navigation bar container holds all elements

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Navigation items

Navigation items hold all elements for each destination: the icon, label text, and active indicator. They can be **vertical**, with the text below the icon and indicator, or **horizontal**, with the icon and text beside each other inside the indicator.  
Vertical items are best in [compact windows](../foundations/layout/breakpoints.md#compact), and horizontal items are best in [medium windows](../foundations/layout/breakpoints.md#medium).  
Horizontal items are centered in the nav bar with outer margins.

<!-- m3-spec:cell {"share":2} -->

![The nav bar in a medium window with padding on each side.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm3t91mur-12.png?alt=media>) — 1352×600, `just m3-spec-images components/navigation-bar` → `.m3-spec-cache/images/components/navigation-bar/guidelines-12.png`

The navigation bar is divided into equal-width segments with padding from the window edge

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Icons

Navigation rail items must use icons that symbolize the content of their page. Browse [popular icon](https://fonts.google.com/icons).  
Use a filled icon for the active destination and outlined icons for inactive destinations. If an icon doesn’t have a filled version, apply **semibold** weight to the icon instead.

<!-- m3-spec:cell {"share":1} -->

![An active nav item with a filled icon compared to inactive items with outlined icons.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0fp9y48-13.png?alt=media>) — 656×640, `just m3-spec-images components/navigation-bar` → `.m3-spec-cache/images/components/navigation-bar/guidelines-13.png`

**Do**

Use filled icons when the navigation item is active

<!-- m3-spec:cell {"share":1} -->

![An active nav item with a semibold icon compared to inactive items with outlined icons.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0fpa2te-14.png?alt=media>) — 656×640, `just m3-spec-images components/navigation-bar` → `.m3-spec-cache/images/components/navigation-bar/guidelines-14.png`

**Caution**

If a filled version of an icon is unavailable, the icon’s weight must increase

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Active and inactive icons must have a minimum 3:1 contrast ratio with the container.

<!-- m3-spec:cell {"share":2} -->

![4 nav items that are each different colors with low contrast with the background.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmalqnpkt-15-dont.png?alt=media>) — size not given, `just m3-spec-images components/navigation-bar` → `.m3-spec-cache/images/components/navigation-bar/guidelines-15.png`

**Don't**

Don’t use multiple or low-contrast colors in a navigation bar, as they make it harder for people to distinguish the active item and navigate to other destinations

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Active indicator

The active indicator shows which page from the nav bar is currently being displayed.

<!-- m3-spec:cell {"share":1} -->

![The current page in a nav bar has an active indicator.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmalqo0n5-16-do.png?alt=media>) — size not given, `just m3-spec-images components/navigation-bar` → `.m3-spec-cache/images/components/navigation-bar/guidelines-16.png`

**Do**

Use the active indicator only for the active destination

<!-- m3-spec:cell {"share":1} -->

![All items in a nav bar have active indicators.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmalqo7ag-17-dont.png?alt=media>) — size not given, `just m3-spec-images components/navigation-bar` → `.m3-spec-cache/images/components/navigation-bar/guidelines-17.png`

**Don't**

Don’t use the active indicator for more than one destination at a time

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Label text

The label text should be a short, meaningful description of each navigation destination and another way for people to understand an icon’s meaning.  
All navigation items require a label text. It should be 1-2 words.

<!-- m3-spec:cell {"share":2} -->

![A nav bar on a music app with clearly labelled destinations: home, browse, radio, library.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0fpamvs-18.png?alt=media>) — 1352×600, `just m3-spec-images components/navigation-bar` → `.m3-spec-cache/images/components/navigation-bar/guidelines-18.png`

Label text must be brief and clear

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![A nav bar with 1-word labels for each page.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmalqoweq-19-do.png?alt=media>) — size not given, `just m3-spec-images components/navigation-bar` → `.m3-spec-cache/images/components/navigation-bar/guidelines-19.png`

**Do**

Use brief text labels to identify the purpose of a destination

<!-- m3-spec:cell {"share":1} -->

![A nav bar with “Music catalog” for a label. The label is truncated.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmalqp27c-20-dont.png?alt=media>) — size not given, `just m3-spec-images components/navigation-bar` → `.m3-spec-cache/images/components/navigation-bar/guidelines-20.png`

**Don't**

Don’t wrap or truncate text as it can make the label hard to understand

<!-- m3-spec:cell {"share":1} -->

![A nav bar with “Music catalog” for a label. The label is a smaller size to make the text fit.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmalqpu1t-21-dont.png?alt=media>) — size not given, `just m3-spec-images components/navigation-bar` → `.m3-spec-cache/images/components/navigation-bar/guidelines-21.png`

**Don't**

Don’t shrink longer text to fit on a single line

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Badges (optional)

Navigation bars can display badges in the upper right corners of the destination icon.  
Badges can contain dynamic information, such as the number of new messages.

<!-- m3-spec:cell {"share":1} -->

![A nav bar with a destination called “Go” with a small badge and one called “Saved” with a large badge saying “3.”](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmalqqg5m-22.png?alt=media>) — size not given, `just m3-spec-images components/navigation-bar` → `.m3-spec-cache/images/components/navigation-bar/guidelines-22.png`

Use a small badge to indicate an update, and a large badge to show the amount of updates

<!-- m3-spec:cell {"share":1} -->

![Horizontal nav items with the badges in the same place of the icon as vertical nav items.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmalqqlk1-23.png?alt=media>) — size not given, `just m3-spec-images components/navigation-bar` → `.m3-spec-cache/images/components/navigation-bar/guidelines-23.png`

Badges overlap the icon in both vertical and horizontal navigation items

<!-- /m3-spec:row -->

### Placement

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The floating action button (FAB) is placed above the navigation bar. Nav bars are always placed at the bottom of the window.

<!-- m3-spec:cell {"share":1} -->

![The FAB should be right-aligned above the navigation bar](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmalqqsyh-24-do.png?alt=media>) — size not given, `just m3-spec-images components/navigation-bar` → `.m3-spec-cache/images/components/navigation-bar/guidelines-24.png`

**Do**

The FAB should be right-aligned above the navigation bar

<!-- m3-spec:cell {"share":1} -->

![A mobile page with a FAB overlapping a nav bar.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmalqqy0m-25-dont.png?alt=media>) — size not given, `just m3-spec-images components/navigation-bar` → `.m3-spec-cache/images/components/navigation-bar/guidelines-25.png`

**Don't**

Don’t cover the navigation bar with a FAB

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Navigation bars can be temporarily covered by dialogs, bottom sheets, navigation drawers, the on-screen keyboard, or other elements needed to complete a flow. They should not be permanently obstructed on any screen.

<!-- m3-spec:cell {"share":2} -->

Video: The navigation bar being covered by a bottom sheet when users take an action on screen. — size not given, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmalo9ujs-GM3_Expressive_NavBar_Guidelines_26_IA_v01.mp4?alt=media>

The search feature of the screen triggers the on-screen keyboard, temporarily covering the bottom navigation bar until the search flow is completed

<!-- /m3-spec:row -->

### Adaptive design

Adaptive design allows an interface to respond or change based on context, such as the user, device, and usage. More on [adaptive design](../foundations/layout/layout-overview.md#adaptive-design)

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Resizing

Only use navigation bars for [compact](../foundations/layout/breakpoints.md#compact) and [medium](../foundations/layout/breakpoints.md#medium) breakpoints.

**Compact**: For narrow windows, use a navigation bar or modal navigation rail.

**Medium**: Use a navigation bar or navigation rail. Decide based on whether horizontal or vertical space is more important.

**Expanded and extra-large**: Use a navigation rail instead. Decide based on available window space and the number of navigation destinations.

<!-- m3-spec:cell {"share":2} -->

Video: A music app with a nav bar adapting to larger screens, where it changes to horizontal items, and then into a nav rail. — size not given, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmalo6njn-GM3-Expressive_NavBar_Guidelines_Responsive%20Layout_27_IA_v04.mp4?alt=media>

Navigation bars are best suited for compact and medium breakpoints

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The navigation bar container spans 100% of the window width.

<!-- m3-spec:cell {"share":2} -->

![Navigation bar spanning the full width of a compact window.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmalo8a44-28.png?alt=media>) — size not given, `just m3-spec-images components/navigation-bar` → `.m3-spec-cache/images/components/navigation-bar/guidelines-26.png`

Navigation bars use 100% of the screen width

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The navigation bar is used on smaller devices. It’s not intended for desktop.

<!-- m3-spec:cell {"share":2} -->

![Navigation bar spanning the full width of an expanded window size.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmalqsfoq-29.png?alt=media>) — size not given, `just m3-spec-images components/navigation-bar` → `.m3-spec-cache/images/components/navigation-bar/guidelines-27.png`

**Don't**

Don’t use navigation bars for desktop layouts. Instead, use a navigation rail or tabs.

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Presentation

In medium breakpoints, use horizontal nav items to better use available space.

Horizontal nav items should remain centered with the same padding at each breakpoint.

<!-- m3-spec:cell {"share":2} -->

![Horizontal nav items have the same width in medium and expanded windows. Only the padding changes.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0fpt5k2-30.png?alt=media>) — 1352×1020, `just m3-spec-images components/navigation-bar` → `.m3-spec-cache/images/components/navigation-bar/guidelines-28.png`

A navigation bar in horizontal orientation keeps the same spacing between destinations

<!-- /m3-spec:row -->

### Behavior

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Navigation

When selecting a navigation bar item not currently selected, the product navigates to that destination’s screen using a [top level](https://m3.material.io/styles/motion/transitions/transition-patterns#f852afd2-396f-49fd-a265-5f6d96680e16) transition pattern. It can either remember where you left off, or reset to the default view.

1. **Preserve state**: If someone has interacted with this destination, it returns to their scroll position, current tab, and in-line search status.
2. **Reset state**: Any prior user interactions are reset, including scroll position, tab selection, and in-line search.

Choose the behavior that best suits the product and user needs. For example, an app that requires frequent switching between sections should preserve each section’s state.

<!-- m3-spec:cell {"share":2} -->

Video: After selecting an item on the bottom navigation bar, the app navigates to that destination’s screen — 2048×2040, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0fpu2iy-C%20-%20Switch%20Destination%20-%20RENDER%202x_240821.mp4?alt=media>

After selecting an item on the bottom navigation bar, the app navigates to that destination’s screen

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Re-selecting the currently active destination should reset the scroll position to the top of the page.

**Don't swipe between destinations**  
Swiping across the screen does not navigate between destinations, and is not supported by the navigation bar. Swipe behavior should be reserved for related items, such as cards in a carousel, or actions such as archiving a list item.

<!-- m3-spec:cell {"share":2} -->

Video: Selecting the currently active nav item scrolls the page content back to the top. — size not given, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmalod84x-GM3_Expressive_Nav-Bar_Guidelines_Behavior_Scrolling_32_IA_V04.mp4?alt=media>

Selecting the already selected navigation item scrolls to the top of the screen

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Scrolling

Upon scroll, the navigation bar can appear or disappear.

Don’t hide the navigation bar on scroll when a [screen reader](../foundations/overview.md#assistive-technology) is active.

<!-- m3-spec:cell {"share":2} -->

Video: When scrolling on the page, the nav bar scrolls the opposite direction off screen. — size not given, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmaloebec-GM3_Expressive_Nav-Bar_Guidelines_Behavior_Scrolling_33_IA_V04.mp4?alt=media>

Scrolling downward can hide the navigation bar; scrolling upward reveals it

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Selection

The icon becomes filled and the active indicator expands from the center of the icon when switching between destinations.  
The active indicator animation should only apply on one axis to better represent a flat, shared plane.

<!-- m3-spec:cell {"share":2} -->

Video: The active indicator expands from the target when a destination is selected — size not given, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmalof0yh-GM3-Expressive_NavBar_Guidelines_34_IA_v01.mp4?alt=media>

An active indicator appears when the item is selected.

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

When a destination is tapped, the destination screens use a [top level](https://m3.material.io/styles/motion/transitions/transition-patterns#f852afd2-396f-49fd-a265-5f6d96680e16) transition pattern. In addition, the icon becomes filled and the active indicator expands from the center of the icon.

<!-- m3-spec:cell {"share":2} -->

Video: Selecting the home item changes the entire page contents. — 1054×528, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0fq2m3b-G%20-%20CU%20Destination%20Change%20-%20RENDER%202x_240821.mp4?alt=media>

Tapping a destination uses a top level transition pattern

<!-- /m3-spec:row -->

## Accessibility

### Use cases

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":2} -->

People should be able to do the following using the assistive technology:

- Move between navigation destinations
- Select a particular navigation destination from a set
- Get appropriate feedback based on input type

<!-- m3-spec:cell {"share":1} -->

<!-- /m3-spec:row -->

### Interaction & style

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

**Touch**

- When a navigation item is tapped, the active indicator appears in place, providing feedback that it’s selected
- A touch ripple passes through the indicator
- The icon switches from outlined to filled
- The icon changes color

<!-- m3-spec:cell {"share":2} -->

Video: On a navigation bar, when the Home and Explore icons are tapped, an active indicator is displayed as interaction feedback. — 1352×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm7paivnz-GM3-Accessibility_Expressive_NavBar_a11y_01_V03.mp4?alt=media>

Touch: Tap

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

**Cursor**

- When hovered, the active indicator appears in a reduced state providing a visual cue that the destination is interactive
- When clicked (in both active and inactive states), a ripple passes through the indicator
- The icon switches from outlined to filled
- The icon changes color, becoming darker

<!-- m3-spec:cell {"share":2} -->

Video: On a navigation bar, the hover and click interactions on the Home and Explore icons have different interaction feedback. — 1352×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm7paj7kh-GM3_Expressive_Accessibility_NavBar_a11y_02_V04.mp4?alt=media>

Cursor: Hover, Click

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Text scaling and truncation

When someone sets their device to show a larger text size, the navigation bar should grow vertically to accommodate larger labels while retaining the default padding. It’s okay for scaled text to wrap in navigation items.

To remain accessible, ensure the full label is always visible on-screen at up to 2x text sizing. Beyond this size, text can truncate.

<!-- m3-spec:cell {"share":1} -->

![Nav bar with text scaled to 1.5x size. Some labels are on two lines, others are on one line.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm2kua3ge-03.png?alt=media>) — 656×600, `just m3-spec-images components/navigation-bar` → `.m3-spec-cache/images/components/navigation-bar/accessibility-1.png`

Text scaled to 1.5 size

<!-- m3-spec:cell {"share":1} -->

![Nav bar with text scaled to 2x size. Some labels wrap to two lines.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm2kuaeol-04.png?alt=media>) — 656×600, `just m3-spec-images components/navigation-bar` → `.m3-spec-cache/images/components/navigation-bar/accessibility-2.png`

Text scaled to 2x size

<!-- /m3-spec:row -->

### Initial focus

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Initial focus lands directly on the first navigation item, since that is the first interactive element of the component.

<!-- m3-spec:cell {"share":1} -->

![Focus order and keyboard navigation of a nav bar.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0fr7kb3-03.png?alt=media>) — 656×600, `just m3-spec-images components/navigation-bar` → `.m3-spec-cache/images/components/navigation-bar/accessibility-3.png`

Focus lands on first navigation item

<!-- m3-spec:cell {"share":1} -->

![Activating a nav item with space on a keyboard.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0fr7nd7-04.png?alt=media>) — 656×600, `just m3-spec-images components/navigation-bar` → `.m3-spec-cache/images/components/navigation-bar/accessibility-4.png`

The navigation item is selected with Space/Enter

<!-- /m3-spec:row -->

### Visual indicators

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Use a filled icon with a bold label for selected destinations. For unselected destinations use an outlined icon with a medium label.  
If an icon doesn’t have a filled style, use a thicker or heavier version of the icon instead.

<!-- m3-spec:cell {"share":1} -->

![A nav bar with a filled icon for the selected nav item.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0fr7qqu-05.png?alt=media>) — 656×600, `just m3-spec-images components/navigation-bar` → `.m3-spec-cache/images/components/navigation-bar/accessibility-5.png`

**Do**

Use a filled icon for the selected navigation destination to differentiate from the other destinations

<!-- m3-spec:cell {"share":1} -->

![A nav bar with an outlined icon for the selected nav item.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0fr7ugl-06.png?alt=media>) — 656×600, `just m3-spec-images components/navigation-bar` → `.m3-spec-cache/images/components/navigation-bar/accessibility-6.png`

**Don't**

Don’t use outlined icons on selected nav items

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

<!-- m3-spec:cell {"share":2} -->

![2 nav items, one selected, one unselected.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0fr7yfn-07.png?alt=media>) — 1352×600, `just m3-spec-images components/navigation-bar` → `.m3-spec-cache/images/components/navigation-bar/accessibility-7.png`

When selected, the icon fills, darkens, and is backed by an active indicator shape

<!-- /m3-spec:row -->

### Keyboard navigation

| Keys | Actions |
| --- | --- |
| Tab | Move between navigation items |
| Space / Enter | Selects the focused navigation item |

### Labeling elements

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The accessibility label for a navigation item is typically the same as the destination name.

<!-- m3-spec:cell {"share":2} -->

![Accessibility label and role defined for a Home icon on a navigation bar.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0fr861i-08.png?alt=media>) — 1352×1024, `just m3-spec-images components/navigation-bar` → `.m3-spec-cache/images/components/navigation-bar/accessibility-8.png`

A navigation bar’s accessibility label can incorporate its adjacent UI text

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

When the visible UI text is ambiguous, accessibility labels need to be more descriptive. For example, a navigation destination visibly labeled **Library** would benefit from additional information in its accessibility label to clarify the destination’s intent.  
Note: On Android Views (MDC-Android), a more descriptive accessibility label is not available and the role is not announced.

<!-- m3-spec:cell {"share":2} -->

![Accessibility labels of a navigation bar.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0fr8a8y-09.png?alt=media>) — 1352×1024, `just m3-spec-images components/navigation-bar` → `.m3-spec-cache/images/components/navigation-bar/accessibility-9.png`

While the visible label text reads **Library**, the accessibility label for this destination clarifies its function: **Music library**

<!-- /m3-spec:row -->
