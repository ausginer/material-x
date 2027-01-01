# Search

This is a copy. The official page wins wherever this copy differs. Official pages:

- Overview: <https://m3.material.io/components/search/overview>
- Specs: <https://m3.material.io/components/search/specs>
- Guidelines: <https://m3.material.io/components/search/guidelines>
- Accessibility: <https://m3.material.io/components/search/accessibility>

Material Design 3 content by Google LLC, from the official pages above, under CC BY 4.0 (<https://creativecommons.org/licenses/by/4.0/>). Modified: converted to Markdown, without the site's chrome, images and baseline content, and with token values from tproc's store at its release ⟨2026-12-01_23-50-07⟩. This project isn't affiliated with, sponsored by or endorsed by Google. Page release 2026-12-17_12-20-16, pulled on 2027-01-01.

Left out of this copy:

- "Differences from M2 to M3 baseline" and its parts, Overview tab, a heading with the word baseline — <https://m3.material.io/components/search/overview#d5ad0d94-c918-4152-9e60-4937c5761dd7>
- the M3 column of a variant table, Specs tab, an M3 and an M3 Expressive column — <https://m3.material.io/components/search/specs#7ccd1138-bfff-4316-a465-6700c7ad1bdf>
- the M3 column of a variant table, and the 1 row marked Not recommended, Specs tab, an M3 and an M3 Expressive column — <https://m3.material.io/components/search/specs#da4ed6f2-4c21-4b71-88d5-1d432cde51dd>

## Overview

- Use search for navigating a product with queries
- A search bar can include a leading search icon, hinted search text, and optional trailing icons
- Search can display suggested keywords or phrases as a person types
- A search bar displays search suggestions or results in a [list](lists.md#overview)
- Use a search [app bar](app-bars.md#overview) to provide an emphasized, global entry-point

Video: Mobile UI shows a person typing into an email search bar. It expands to show a list of results. — 2048×800, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlb0x4f4-GM3%20-%20Search%20Bar%20-%20Overview%2001%20-v2.mp4?alt=media>

When inputting text, search suggestions or results appear below the search bar

### Availability & resources

The status of this component on each platform is on the official page: <https://m3.material.io/components/search/overview>.

### M3 Expressive update

Search has a new visual style, motion, and more flexibility for trailing icons. [More on M3 Expressive](https://m3.material.io/blog/building-with-m3-expressive)

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

**February 2025**

Naming

- Search bar and search view are now collectively named **search**

Configurations

- Styles: Search can be contained (recommended) or divided
- Gaps can separate results into groups

Motion

- The search bar grows wider when focused

Supported platforms:

- [Jetpack Compose](https://developer.android.com/reference/kotlin/androidx/compose/material3/package-summary#SearchBar(androidx.compose.material3.SearchBarState,kotlin.Function0,androidx.compose.ui.Modifier,androidx.compose.ui.graphics.Shape,androidx.compose.material3.SearchBarColors,androidx.compose.ui.unit.Dp,androidx.compose.ui.unit.Dp))

<!-- m3-spec:cell {"share":2} -->

Video: A recipe search with “Search recipes” hinted text, “Mexican dishes” is entered, then results appear in a list. — 1352×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlb19j2i-GM3%20-%20Search%20Bar%20-%20Overview%2002%20-v2.mp4?alt=media>

The **contained** search style features a persistent, filled search container

<!-- /m3-spec:row -->

## Specs

### Variants

Video: Typing “Ping” into a search bar reveals a list of email results. — 2048×720, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmm28azl5-GM3%20-%20Search%20Bar%20-%20Specs%2001%20-%203P%20-%20v02.mp4?alt=media>

When a person executes a **search**, results appear in a list below the search bar

| **Variant** | **M3 Expressive** |
| --- | --- |
| Search | Available |

### Configurations

#### Style

Search comes in two styles:

- Contained: Has an [expressive](https://m3.material.io/blog/building-with-m3-expressive) look and feel. It uses a filled container to separate a search bar from a [list](lists.md#overview) of suggestions or results
- Divided (baseline): Doesn’t have the latest visual style, motion, or flexibility

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![An email inbox search bar in a contained style.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmm17d95o-02-3P.png?alt=media>) — 1004×644, `just m3-spec-images components/search` → `.m3-spec-cache/images/components/search/specs-1.png`

The contained style has a persistent, filled container, expressive motion, and rounded shape

<!-- m3-spec:cell {"share":1} -->

![An email inbox search bar in a divided style.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmm17dfzg-03-3P.png?alt=media>) — 1004×644, `just m3-spec-images components/search` → `.m3-spec-cache/images/components/search/specs-2.png`

The divided (baseline) style uses a divider to separate the search bar from suggestions and results

<!-- /m3-spec:row -->

#### Layout

Search suggestions and results appear in customizable lists, with two layout options: full-screen and docked. [More on search layouts](search.md#guidelines)

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Full-screen search results with a search bar in the contained style.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmm17dsh8-04-3P.png?alt=media>) — 1004×912, `just m3-spec-images components/search` → `.m3-spec-cache/images/components/search/specs-3.png`

Full-screen layout in the contained style

<!-- m3-spec:cell {"share":1} -->

![Docked search results with a search bar in the contained style.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmm17e01j-05-3P.png?alt=media>) — 1004×912, `just m3-spec-images components/search` → `.m3-spec-cache/images/components/search/specs-4.png`

Docked layout in the contained style

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Full-screen search results with a search bar in the divided style.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmm17e8r8-06-3P.png?alt=media>) — 1004×912, `just m3-spec-images components/search` → `.m3-spec-cache/images/components/search/specs-5.png`

Full-screen layout in the divided style

<!-- m3-spec:cell {"share":1} -->

![Docked search results with a search bar in the divided style.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmm17efaq-07-3P.png?alt=media>) — 1004×912, `just m3-spec-images components/search` → `.m3-spec-cache/images/components/search/specs-6.png`

Docked layout in the divided style

<!-- /m3-spec:row -->

| Category | Configuration | M3 Expressive |
| --- | --- | --- |
| Style | Contained | Available |
| Layout | Docked, full-screen | Available |

### Tokens & specs

Use the table's menu to select a token set. The **search bar** set only contains tokens for the unfocused search bar. The **search view** set contains all other tokens when interacting with search, including all styles and layouts. [Learn more about design tokens](../foundations/design-tokens.md#overview)

<!-- m3-spec:tokens {"type":"TOKEN_TABLE","componentId":"07341534518f78d0"} -->
Token values from tproc's store at release 2026-12-01_23-50-07, in the rendered context.

**Search - View** (`md.comp.search-view`)

| Token | Value |
| --- | --- |
| `md.comp.search-view.contained.background.color` | md.sys.color.surface-container-low |
| `md.comp.search-view.container.elevation` | md.sys.elevation.level3 |
| `md.comp.search-view.header.input-text.color` | md.sys.color.on-surface |
| `md.comp.search-view.header.supporting-text.color` | md.sys.color.on-surface-variant |
| `md.comp.search-view.header.leading-icon.color` | md.sys.color.on-surface |
| `md.comp.search-view.contained.docked.results.shape` | md.sys.shape.corner.medium |
| `md.comp.search-view.contained.icon-label.gap` | md.sys.measurement.space50 |
| `md.comp.search-view.contained.full-screen.bar.container.height` | 56px |
| `md.comp.search-view.contained.docked.bar.shape` | md.sys.shape.corner.full |
| `md.comp.search-view.contained.docked.bar-results.gap` | md.sys.measurement.space25 |
| `md.comp.search-view.contained.trailing-margin` | md.sys.measurement.space150 |
| `md.comp.search-view.contained.leading-margin` | md.sys.measurement.space150 |
| `md.comp.search-view.header.input-text.size` | md.sys.typescale.body-large.size |
| `md.comp.search-view.header.input-text.weight` | md.sys.typescale.body-large.weight |
| `md.comp.search-view.header.input-text.tracking` | md.sys.typescale.body-large.tracking |
| `md.comp.search-view.header.input-text.line-height` | md.sys.typescale.body-large.line-height |
| `md.comp.search-view.header.input-text.font` | md.sys.typescale.body-large.font |
| `md.comp.search-view.header.input-text.type` | font-name: md.comp.search-view.header.input-text.font; font-weight: md.comp.search-view.header.input-text.weight; font-size: md.comp.search-view.header.input-text.size; font-tracking: md.comp.search-view.header.input-text.tracking; line-height: md.comp.search-view.header.input-text.line-height |
| `md.comp.search-view.header.supporting-text.weight` | md.sys.typescale.body-large.weight |
| `md.comp.search-view.header.supporting-text.tracking` | md.sys.typescale.body-large.tracking |
| `md.comp.search-view.header.supporting-text.size` | md.sys.typescale.body-large.size |
| `md.comp.search-view.header.supporting-text.type` | font-name: md.comp.search-view.header.supporting-text.font; font-weight: md.comp.search-view.header.supporting-text.weight; font-size: md.comp.search-view.header.supporting-text.size; font-tracking: md.comp.search-view.header.supporting-text.tracking; line-height: md.comp.search-view.header.supporting-text.line-height |
| `md.comp.search-view.header.supporting-text.font` | md.sys.typescale.body-large.font |
| `md.comp.search-view.header.supporting-text.line-height` | md.sys.typescale.body-large.line-height |
| `md.comp.search-view.full-screen.container.shape` | md.sys.shape.corner.none |
| `md.comp.search-view.trailing-icon.label-trailing-icon-space` | md.sys.measurement.space200 |
| `md.comp.search-view.leading-icon.leading-icon-label-space` | md.sys.measurement.space200 |
| `md.comp.search-view.trailing-space` | md.sys.measurement.space200 |
| `md.comp.search-view.leading-space` | md.sys.measurement.space200 |
| `md.comp.search-view.docked.header.container.height` | 56px |
| `md.comp.search-view.full-screen.header.container.height` | 72px |
| `md.comp.search-view.docked.container.shape` | md.sys.shape.corner.extra-large |
| `md.comp.search-view.divider.color` | md.sys.color.outline |
| `md.comp.search-view.header.trailing-icon.color` | md.sys.color.on-surface-variant |
| `md.comp.search-view.container.color` | md.sys.color.surface-container-high |

Left out of this table, deprecated: `md.comp.search-view.container.surface-tint-layer.color`.

**Search - Bar** (`md.comp.search-bar`)

| Token | Value |
| --- | --- |
| `md.comp.search-bar.supporting-text.type` | font-name: md.comp.search-bar.supporting-text.font; font-weight: md.comp.search-bar.supporting-text.weight; font-size: md.comp.search-bar.supporting-text.size; font-tracking: md.comp.search-bar.supporting-text.tracking; line-height: md.comp.search-bar.supporting-text.line-height |
| `md.comp.search-bar.supporting-text.font` | md.sys.typescale.body-large.font |
| `md.comp.search-bar.supporting-text.weight` | md.sys.typescale.body-large.weight |
| `md.comp.search-bar.supporting-text.size` | md.sys.typescale.body-large.size |
| `md.comp.search-bar.supporting-text.line-height` | md.sys.typescale.body-large.line-height |
| `md.comp.search-bar.supporting-text.tracking` | md.sys.typescale.body-large.tracking |
| `md.comp.search-bar.contained.motion.spring` | md.sys.motion.spring.fast.spatial |
| `md.comp.search-bar.contained.trailing-actions.trailing-space` | md.sys.measurement.space50 |
| `md.comp.search-bar.contained.trailing-actions.leading-space` | md.sys.measurement.space50 |
| `md.comp.search-bar.contained.trailing-actions.gap` | md.sys.measurement.space0 |
| `md.comp.search-bar.contained.avatar.target-size` | 48px |
| `md.comp.search-bar.contained.no-actions.trailing-space` | md.sys.measurement.space200 |
| `md.comp.search-bar.contained.icon-label.gap` | md.sys.measurement.space50 |
| `md.comp.search-bar.contained.no-actions.leading-space` | md.sys.measurement.space200 |
| `md.comp.search-bar.contained.trailing-space` | md.sys.measurement.space50 |
| `md.comp.search-bar.contained.leading-space` | md.sys.measurement.space50 |
| `md.comp.search-bar.contained.trailing-margin` | md.sys.measurement.space300 |
| `md.comp.search-bar.contained.leading-margin` | md.sys.measurement.space300 |
| `md.comp.search-bar.trailing-icon.label-trailing-icon-space` | md.sys.measurement.space200 |
| `md.comp.search-bar.leading-icon.leading-icon-label-space` | md.sys.measurement.space200 |
| `md.comp.search-bar.trailing-space` | md.sys.measurement.space200 |
| `md.comp.search-bar.leading-space` | md.sys.measurement.space200 |
| `md.comp.search-bar.input-text.type` | font-name: md.comp.search-bar.input-text.font; font-weight: md.comp.search-bar.input-text.weight; font-size: md.comp.search-bar.input-text.size; font-tracking: md.comp.search-bar.input-text.tracking; line-height: md.comp.search-bar.input-text.line-height |
| `md.comp.search-bar.input-text.font` | md.sys.typescale.body-large.font |
| `md.comp.search-bar.input-text.weight` | md.sys.typescale.body-large.weight |
| `md.comp.search-bar.input-text.size` | md.sys.typescale.body-large.size |
| `md.comp.search-bar.input-text.line-height` | md.sys.typescale.body-large.line-height |
| `md.comp.search-bar.input-text.tracking` | md.sys.typescale.body-large.tracking |
| `md.comp.search-bar.icon.size` | 24px |
| `md.comp.search-bar.avatar.size` | 30px |
| `md.comp.search-bar.avatar.shape` | md.sys.shape.corner.full |
| `md.comp.search-bar.container.shape` | md.sys.shape.corner.full |
| `md.comp.search-bar.container.height` | 56px |
| `md.comp.search-bar.input-text.color` | md.sys.color.on-surface |
| `md.comp.search-bar.trailing-icon.color` | md.sys.color.on-surface-variant |
| `md.comp.search-bar.container.elevation` | md.sys.elevation.level3 |
| `md.comp.search-bar.supporting-text.color` | md.sys.color.on-surface-variant |
| `md.comp.search-bar.leading-icon.color` | md.sys.color.on-surface |
| `md.comp.search-bar.container.color` | md.sys.color.surface-container-high |
| `md.comp.search-bar.focus.indicator.thickness` | md.sys.state.focus-indicator.thickness |
| `md.comp.search-bar.focus.indicator.outline.offset` | md.sys.state.focus-indicator.outer-offset |
| `md.comp.search-bar.focus.indicator.color` | md.sys.color.secondary |
| `md.comp.search-bar.pressed.state-layer.opacity` | md.sys.state.pressed.state-layer-opacity |
| `md.comp.search-bar.pressed.supporting-text.color` | md.sys.color.on-surface-variant |
| `md.comp.search-bar.pressed.state-layer.color` | md.sys.color.on-surface |
| `md.comp.search-bar.hover.state-layer.opacity` | md.sys.state.hover.state-layer-opacity |
| `md.comp.search-bar.hover.supporting-text.color` | md.sys.color.on-surface-variant |
| `md.comp.search-bar.hover.state-layer.color` | md.sys.color.on-surface |

Left out of this table, deprecated: `md.comp.search-bar.container.surface-tint-layer.color`.
<!-- /m3-spec:tokens -->

### Anatomy

Search includes a search bar and a container for suggestions and results. The container is empty by default. Use the [list](lists.md#overview) component to add content. In the divided (baseline) style, a divider separates the search bar and results.

![6 elements of search.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmm17eoxh-08-3P.png?alt=media>) — 2048×652, `just m3-spec-images components/search` → `.m3-spec-cache/images/components/search/specs-7.png`

1. Search bar container
2. Leading icon
3. Supporting text
4. Trailing icon and avatar (optional)
5. Input text
6. Container for search suggestions or results

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Examples

1. With avatar
2. With one trailing [icon button](icon-buttons.md#overview)
3. With two trailing icon buttons
4. With trailing icon button and avatar

<!-- m3-spec:cell {"share":2} -->

![4 search bars with different trailing elements.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmm17exdj-10-3P.png?alt=media>) — 1352×960, `just m3-spec-images components/search` → `.m3-spec-cache/images/components/search/specs-8.png`

<!-- /m3-spec:row -->

### Color

Color values are implemented through [design tokens](../foundations/design-tokens.md#overview). For designers, this means working with color values that correspond with tokens. In implementation, a color value will be a token that references a value.

#### Full-screen layout

![6 full-screen search color roles in light and dark themes.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmm17f6n2-12-3P.png?alt=media>) — 2048×1200, `just m3-spec-images components/search` → `.m3-spec-cache/images/components/search/specs-9.png`

Full-screen search color roles used in light and dark themes:

1. Surface container low
2. On surface variant
3. On surface variant
4. Surface container high
5. On surface variant
6. On surface

#### Docked layout

![6 docked search color roles in light and dark themes.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmm17g3kb-13.png?alt=media>) — 2048×1200, `just m3-spec-images components/search` → `.m3-spec-cache/images/components/search/specs-10.png`

Docked search color roles used in light and dark themes:

1. Surface container high
2. On surface variant
3. On surface variant
4. Surface container high
5. On surface variant
6. On surface

### States

States are visual representations used to communicate the status of a component or an interactive element. In [focused search](search.md#guidelines), individual elements maintain their own interaction states. [Learn more about interaction states](../foundations/interaction/states.md#overview)

#### Search bar

![4 search bar states in light and dark mode.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmm17mvvh-14-3P.png?alt=media>) — 2050×1200, `just m3-spec-images components/search` → `.m3-spec-cache/images/components/search/specs-11.png`

1. Enabled
2. Hovered
3. Focused
4. Pressed (ripple)

#### Search suggestions & results

Search includes a container for suggestions and results. The container is empty by default. Use the list component to add content.

![4 search result states in light and dark mode.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmm17n640-15-3P.png?alt=media>) — size not given, `just m3-spec-images components/search` → `.m3-spec-cache/images/components/search/specs-12.png`

1. Enabled
2. Hovered
3. Focused
4. Pressed (ripple)

### Measurements

#### Search bar

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Search bar with leading and trailing icon size and padding measurements.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmm17ne69-16.png?alt=media>) — 1004×600, `just m3-spec-images components/search` → `.m3-spec-cache/images/components/search/specs-13.png`

Unfocused search bar with leading and trailing icon measurements

<!-- m3-spec:cell {"share":1} -->

![Search bar with trailing avatar size and padding measurements.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmm17njuh-17.png?alt=media>) — 1004×600, `just m3-spec-images components/search` → `.m3-spec-cache/images/components/search/specs-14.png`

Unfocused search bar with avatar measurements

<!-- /m3-spec:row -->

In M3 Expressive, the search bar expands when focused. The margins change from 24dp to 12dp.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Unfocused search bar margins of 24dp.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmm17o030-18.png?alt=media>) — 1004×600, `just m3-spec-images components/search` → `.m3-spec-cache/images/components/search/specs-15.png`

Unfocused search bar margin measurements

<!-- m3-spec:cell {"share":1} -->

![Focused search bar margins of 12dp.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmm17o810-19.png?alt=media>) — 1004×600, `just m3-spec-images components/search` → `.m3-spec-cache/images/components/search/specs-16.png`

Focused search bar margin measurements

<!-- /m3-spec:row -->

| Element | Attribute | Value |
| --- | --- | --- |
| Container | Width | Min: 360dp, max: 720dp |
| Container | Height | 56dp |
| Container | Label alignment | Start-aligned |
| Container | Leading padding | Unfocused: 24dp, focused: 12dp |
| Container | Trailing padding | Unfocused: 24dp, focused: 12dp |
| Container | Leading icon and label padding (from tap target) | 4dp |
| Container | Label and trailing icon padding (from tap target) | 4dp |
| Avatar | Size | 30dp |

#### Focused search

##### Contained style

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Full-screen layout size and padding measurements in contained style.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmm17on8b-20.png?alt=media>) — 1004×848, `just m3-spec-images components/search` → `.m3-spec-cache/images/components/search/specs-17.png`

Full-screen search padding and size measurements for contained style

<!-- m3-spec:cell {"share":1} -->

![Docked layout size and padding measurements in contained style.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmm17oub1-21.png?alt=media>) — 1004×848, `just m3-spec-images components/search` → `.m3-spec-cache/images/components/search/specs-18.png`

Docked search padding and size measurements for contained style

<!-- /m3-spec:row -->

| Element | Attribute | Value |
| --- | --- | --- |
| Full-screen container | Width | Full width |
| Full-screen container | Height | Full height |
| Docked container | Width | Min: 360dp, max: 720dp |
| Docked container | Height | Min: 240dp, max: 2/3 of screen height |
| Search bar container | Height | 56dp |
| Search bar container | Label alignment | Start-aligned |
| Search bar container | Leading padding | 16dp |
| Search bar container | Trailing padding | 16dp |
| Search bar container | Leading icon and label padding (from tap target) | 4dp |
| Search bar container | Leading icon and label padding (from tap target) | 4dp |

##### Divided style

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Full-screen layout size and padding measurements in divided style.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmm17p24v-22-3P.png?alt=media>) — 1004×848, `just m3-spec-images components/search` → `.m3-spec-cache/images/components/search/specs-19.png`

Full-screen search padding and size measurements for divided style

<!-- m3-spec:cell {"share":1} -->

![Docked layout size and padding measurements in divided style.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmm17p7ru-23-3P.png?alt=media>) — 1004×848, `just m3-spec-images components/search` → `.m3-spec-cache/images/components/search/specs-20.png`

Docked search padding and size measurements for divided style

<!-- /m3-spec:row -->

## Guidelines

Video: A mobile UI search with hinted text “Search recipes”, “Mexican dishes” is entered, and a list of recipe results appear. — 2048×800, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlfkefwf-GM3%20-%20Search%20Bar%20-%20Guidelines%2001%20-%20v02.mp4?alt=media>

When focused, a search bar can show a list of search suggestions. As text is entered, search results appear.

### Usage

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Search helps people find information quickly.  
Use search for products with many items to manage, such as files or messages.

<!-- m3-spec:cell {"share":2} -->

![Mobile UI shows a search bar at the top of a message inbox.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlfkhcoi-02.png?alt=media>) — 1352×600, `just m3-spec-images components/search` → `.m3-spec-cache/images/components/search/guidelines-1.png`

Search helps people find information in large inboxes like messages or emails

<!-- /m3-spec:row -->

#### Different ways to search

The search entry point is dependent on a product’s needs, and should be easy to find:

- Search bar: Use to search contents in a specific view, like **Search your messages**
- [Search app bar](app-bars.md#guidelines): Use this [app bar](app-bars.md#overview) variant when search is the primary, global function
- Search [icon button](icon-buttons.md#overview): Use when search is a secondary action or not the main focus

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![A mobile app with a search bar below the page title.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlfkodgz-03.png?alt=media>) — 656×600, `just m3-spec-images components/search` → `.m3-spec-cache/images/components/search/guidelines-2.png`

Add a **search bar** below a title to search specific content

<!-- m3-spec:cell {"share":1} -->

![A mobile app with a search app bar.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlfkpcee-04.png?alt=media>) — 656×600, `just m3-spec-images components/search` → `.m3-spec-cache/images/components/search/guidelines-3.png`

For global search, use a persistent **search app bar**, integrated into an app bar

<!-- m3-spec:cell {"share":1} -->

![A mobile app with a magnifying glass icon on the leading side of the app bar.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlfkq5y2-05.png?alt=media>) — 656×600, `just m3-spec-images components/search` → `.m3-spec-cache/images/components/search/guidelines-4.png`

Use a **search** **icon button** when search is a secondary action

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Focused search

When a search entry point is selected, it opens [focused](../foundations/interaction/states.md#applying-states) search.

- Search suggestions can appear before text is entered
- Search results can show as someone is typing or after a search is executed
- Individual elements maintain their own interaction [states](../foundations/interaction/states.md#overview) when search is focused

[More on search states](search.md#specs)

<!-- m3-spec:cell {"share":2} -->

![Focused search with a list of suggestions on a mobile screen.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlfkz1fo-06.png?alt=media>) — 1352×600, `just m3-spec-images components/search` → `.m3-spec-cache/images/components/search/guidelines-5.png`

When focused, a search bar expands to show search suggestions or results in a list

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

If search is the primary action, focused search can be a standalone destination reached from a [navigation bar](navigation-bar.md#overview).

<!-- m3-spec:cell {"share":2} -->

![Focused search on a mobile screen with a list of suggested contacts.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlfkth1m-07.png?alt=media>) — 1352×640, `just m3-spec-images components/search` → `.m3-spec-cache/images/components/search/guidelines-6.png`

Focused search can be a standalone destination, reached by selecting an item in a navigation bar

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Search suggestions & results

Search suggestions and results both appear in a [list](lists.md#overview) component by default.  
To help people find information quickly, consider adding variety and context, such as:

- Leading icons related to suggestions
- Category labels, like **Recent**, **Contacts**, or **Suggestions**
- Avatars or other high-priority items
- Filter chips to narrow down results

<!-- m3-spec:cell {"share":2} -->

![Search with suggestions organized in a column, ending with a row of 5 contact avatars with names.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlflqra9-09.png?alt=media>) — 1352×880, `just m3-spec-images components/search` → `.m3-spec-cache/images/components/search/guidelines-7.png`

Include high-priority items like avatars in search suggestions or results

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Gaps

Use gaps to separate a list of suggestions or results into groups.  
[More on using gaps in lists](lists.md#guidelines)

<!-- m3-spec:cell {"share":2} -->

![A gap separates the location and calendar list items from people and pets avatars.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlfm1yld-10.png?alt=media>) — 1352×640, `just m3-spec-images components/search` → `.m3-spec-cache/images/components/search/guidelines-8.png`

To separate list items into distinct groups, use a gap

<!-- /m3-spec:row -->

### Placement

A search bar is typically placed at the top of a screen to remain prominent and accessible. Its location depends on whether search is the primary focus of a product or a secondary action.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Mobile UI with a search bar directly below a Settings headline.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlfmbc2s-21.png?alt=media>) — 656×600, `just m3-spec-images components/search` → `.m3-spec-cache/images/components/search/guidelines-9.png`

A search bar can be the primary focus of a page

<!-- m3-spec:cell {"share":1} -->

![Mobile UI with a search bar centered at the top of the screen, above a row of Favorites avatars.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlfmc255-22.png?alt=media>) — 656×600, `just m3-spec-images components/search` → `.m3-spec-cache/images/components/search/guidelines-10.png`

Search bars should usually be placed at the top of the content

<!-- m3-spec:cell {"share":1} -->

![A photos app with a search icon.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlfmcmiv-23.png?alt=media>) — 656×600, `just m3-spec-images components/search` → `.m3-spec-cache/images/components/search/guidelines-11.png`

Search can be a secondary action

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Focused search layouts

When focused, search suggestions and results appear in a list below the search bar.  
There are two layout options:

- **Docked** opens a list below the search bar, with a scrim covering main content
- **Full-screen** expands to fill the screen

[More on adaptive design](search.md#guidelines)

<!-- m3-spec:cell {"share":1} -->

![Tablet UI shows a list of search results docked below the search bar.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlfmf49n-08.png?alt=media>) — 1312×1200, `just m3-spec-images components/search` → `.m3-spec-cache/images/components/search/guidelines-12.png`

Docked layout on a tablet

<!-- m3-spec:cell {"share":1} -->

![Mobile UI shows a list of search results filling the screen.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlfmg7bg-07.png?alt=media>) — 1312×1200, `just m3-spec-images components/search` → `.m3-spec-cache/images/components/search/guidelines-13.png`

Full-screen layout on mobile

<!-- /m3-spec:row -->

### Anatomy

![6 elements of search.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlgr3p93-11.png?alt=media>) — 2048×600, `just m3-spec-images components/search` → `.m3-spec-cache/images/components/search/guidelines-14.png`

1. Search bar container
2. Leading icon
3. Supporting text
4. Avatar or trailing icon (optional)
5. Input text
6. Container for search suggestions or results

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Search bar container

In the contained style, the search bar container remains the same shape in both the unfocused and focused states. Avoid changing the container behavior.  
The container’s margins should be:

- Unfocused: 24dp
- Focused: 12dp

In the divided (baseline) style, a divider separates the search bar and results.

<!-- m3-spec:cell {"share":2} -->

![Side-by-side comparison of a search container in unfocused and focused states.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlfmu14l-13.png?alt=media>) — 1352×600, `just m3-spec-images components/search` → `.m3-spec-cache/images/components/search/guidelines-15.png`

Search bar containers have persistent, rounded corners

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

##### Container color

Search bars use the **surface container high** [color role](../styles/color/roles.md). This role applies when the screen background is white or a tonal **surface** color, ensuring the container has clear contrast.

<!-- m3-spec:cell {"share":2} -->

![2 mobile UIs show search bars on white and tonal backgrounds.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlfmvyj4-14.png?alt=media>) — 1352×600, `just m3-spec-images components/search` → `.m3-spec-cache/images/components/search/guidelines-16.png`

Search bars use **surface container high** to provide clear contrast

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Avoid using a **surface container high** color on a **surface container** background. This can cause the search bar to blend in, making it difficult for people to find.  
To ensure proper contrast, use surface container roles that are more than one step apart.

<!-- m3-spec:cell {"share":2} -->

![A “surface container high” search bar on a “surface container” background.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlfn371r-15.png?alt=media>) — 1352×600, `just m3-spec-images components/search` → `.m3-spec-cache/images/components/search/guidelines-17.png`

**Caution**

Using a **surface container high** color on a **surface container** background reduces contrast and may affect accessibility

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Icons & icon buttons

##### Leading icons

The leading side of a search bar should include either:

- A navigational icon button, such as a menu or arrow
- A non-functional search icon

<!-- m3-spec:cell {"share":2} -->

![A search bar on a tablet screen contains a non-functional search icon and a trailing avatar.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlfn8hr6-16.png?alt=media>) — 1352×600, `just m3-spec-images components/search` → `.m3-spec-cache/images/components/search/guidelines-18.png`

A search bar can contain a non-functional search icon

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

##### Trailing icons

A search bar should have one or two trailing icons or icon buttons.  
Trailing actions can include:

- Additional modes of searching like voice search
- A separate high-level action such as current location or profile
- An overflow menu
- A decorative search icon

<!-- m3-spec:cell {"share":2} -->

![A search bar with 2 trailing icon buttons: a microphone and an overflow menu.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlfnb1td-17.png?alt=media>) — 1352×600, `just m3-spec-images components/search` → `.m3-spec-cache/images/components/search/guidelines-19.png`

Use a maximum of two trailing icons

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![A search bar with a trailing microphone icon and avatar.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlfncrm8-18.png?alt=media>) — 1004×600, `just m3-spec-images components/search` → `.m3-spec-cache/images/components/search/guidelines-20.png`

Combine an avatar with up to one other trailing icon button

<!-- m3-spec:cell {"share":1} -->

![Focused search with a trailing x icon to clear input text.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlfndiyw-19-VQA.png?alt=media>) — 1004×600, `just m3-spec-images components/search` → `.m3-spec-cache/images/components/search/guidelines-21.png`

Focused search can show an optional **clear** icon to remove input text

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Text

##### Hinted search text

Provide a short description of the information people can search, like **Search replies** or **Search your messages**.

##### Input text

When a person starts typing, the hinted text is replaced with the input text.

<!-- m3-spec:cell {"share":2} -->

Video: A search bar labeled “Search replies”. “Peanut is entered and “Quick results” appear. — 1352×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlfngra0-GM3%20-%20Search%20Bar%20-%20Guidelines%2020%20-%20v02.mp4?alt=media>

Hinted search text is replaced when a search query is entered

<!-- /m3-spec:row -->

### Adaptive design

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The search bar position and alignment should scale with the layout, and stay close to the searchable content.  
In most cases, a search bar should:

- Stay in its pane and scale in width accordingly
- Internal elements anchor to the left and right as the parent container scales

[More on applying layout](../foundations/layout/layout-overview.md)

<!-- m3-spec:cell {"share":2} -->

Video: A search bar keeps its layout region and scales with different window sizes and layouts. — 2704×1280, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlfnplfk-GM3%20-%20Search%20Bar%20-%20Guidelines%2024%20-%20v01.mp4?alt=media>

Keep the search bar close to the content a person can search

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Focused search

When focused, search can switch between showing suggestions or results in a:

- **Docked layout**: Best for [medium](../foundations/layout/breakpoints.md#medium) and [expanded](../foundations/layout/breakpoints.md#expanded) windows
- **Full-screen layout**: Default for [compact breakpoints](../foundations/layout/breakpoints.md#compact)

[More on search layouts](search.md#specs)

<!-- m3-spec:cell {"share":2} -->

![Search suggestions in docked and full screen layouts.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlfnv4wh-25.png?alt=media>) — 2048×600, `just m3-spec-images components/search` → `.m3-spec-cache/images/components/search/guidelines-22.png`

1. A docked layout on a large screen
2. A full-screen layout, the default for compact screens

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Search suggestions or results should swap from full-screen in compact windows to docked in larger [breakpoints](../foundations/layout/breakpoints.md).

<!-- m3-spec:cell {"share":2} -->

Video: Animation shows search suggestions adapting from full-screen on mobile to a docked layout as the window size increases. — 2704×1416, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlfo0cyf-GM3%20-%20Search%20Bar%20-%20Guidelines%2026%20-%20v02.mp4?alt=media>

Search suggestions and results should adapt to fit different breakpoints

<!-- /m3-spec:row -->

### Behavior

#### Focused search

When a search bar is selected, search becomes focused and can:

- Show historical suggestions before typing
- Show suggestions or results as someone is typing
- Wait to show suggestions or results until a search is queried

The **back** icon releases focus, dismisses any suggestions or results, and returns the search bar to its original state.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Video: When a search bar is tapped, it becomes focused, and suggestions appear in a list. — 1352×640, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlgr7r58-GM3%20-%20Search%20Bar%20-%20Guidelines%2027%20-%20v02.mp4?alt=media>

When focused, a list of search suggestions can appear

<!-- m3-spec:cell {"share":1} -->

Video: A person searches a photo app. The back icon returns the search bar to its original state. — 1352×640, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlgr95m2-GM3%20-%20Search%20Bar%20-%20Guidelines%2030%20-%20v01.mp4?alt=media>

Focus is released when the back icon is selected

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Scroll

Depending on needs, a search bar can:

- Scroll away with content, then reappear when a person begins scrolling up
- Remain fixed at the top of the screen

<!-- m3-spec:cell {"share":2} -->

Video: Scrolling up hides the search bar. It reappears when scrolling down. — 1352×800, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlgrahif-GM3%20-%20Search%20Bar%20-%20Guidelines%2029%20-%20v01.mp4?alt=media>

A search bar can scroll up with content, then reappear when a person scrolls down

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Search results

To execute a search, a person can:

- Type a query and press **Enter**
- Select a suggestion or result without querying a search

Search results appear in a [list](lists.md#overview) below the bar, and scroll beneath the bar.  
For accessibility, focused search needs a clear status indicator that it’s searching content, like a search icon or **Results** label. [More on search accessibility](search.md#accessibility)

<!-- m3-spec:cell {"share":2} -->

![“Peanut” is the entered search query and the first suggestion in the list.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlgrceqs-32.png?alt=media>) — 1352×640, `just m3-spec-images components/search` → `.m3-spec-cache/images/components/search/guidelines-23.png`

Show search results in a compact, organized list, with an indicator like **Quick results**

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

When search results are queried, the input text should remain visible, but not in focus.

<!-- m3-spec:cell {"share":2} -->

Video: “Pla” is entered into the search bar, “Plants” is suggested and selected. — 1352×640, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlgrdhl9-GM3%20-%20Search%20Bar%20-%20Guidelines%2033%20-%20v02.mp4?alt=media>

Search suggestions and results display in a list, and the input text remains visible

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Predictive back

On Android, [predictive back](https://github.com/material-components/material-components-android/blob/master/docs/foundations/PredictiveBack.md) allows a person to swipe left or right on search.

- Search detaches from the screen edge to signal the full-screen layout will minimize
- The previous screen is revealed in a preview

[More predictive back design guidance](https://developer.android.com/guide/navigation/custom-back/predictive-back-gesture)

<!-- m3-spec:cell {"share":2} -->

Video: Swiping left on search causes the Android screen to scale left. — 1352×1984, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlgrejsr-GM3%20-%20Search%20Bar%20-%20Guidelines%2034%20-%20v02.mp4?alt=media>

The search surface and content scale back in the direction of the gesture

<!-- /m3-spec:row -->

## Accessibility

### Use cases

People should be able to use assistive technology to:

- Navigate to and focus on a search bar
- View the hinted search text or persistent label
- Input text and complete a search
- Interact with a list of search suggestions and results
- Clear the input text

### Interaction & style

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Autosuggest

When search suggestions and results appear, the screen reader must announce the change. This lets people know list items are available for selection.

<!-- m3-spec:cell {"share":2} -->

![Hinted search text and autocomplete results on a mobile screen.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlgrjdxa-01.png?alt=media>) — 1352×600, `just m3-spec-images components/search` → `.m3-spec-cache/images/components/search/accessibility-1.png`

Autocomplete results should be announced by the screen reader

<!-- /m3-spec:row -->

### Initial focus

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Initial [focus](../foundations/interaction/states.md#applying-states) lands on the first interactive element. This is often a leading [icon button](icon-buttons.md#overview) or [text field](text-fields.md#overview). A leading icon button usually activates search directly or opens a navigation component.

<!-- m3-spec:cell {"share":1} -->

![Search bar with a focused leading icon.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlgrkpb6-02.png?alt=media>) — 656×600, `just m3-spec-images components/search` → `.m3-spec-cache/images/components/search/accessibility-2.png`

Initial focus can land on a leading icon

<!-- m3-spec:cell {"share":1} -->

![Search bar with no leading icon. The text field is focused.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlgrl9ca-03.png?alt=media>) — 656×600, `just m3-spec-images components/search` → `.m3-spec-cache/images/components/search/accessibility-3.png`

If there’s no leading icon, focus lands on the text field

<!-- /m3-spec:row -->

### Keyboard navigation

| **Keys** | **Actions** |
| --- | --- |
| **Tab** or **Shift** + **Tab** | Navigate between interactive elements |
| **Space** or **Enter** | Activate the search text field for input |
| **Arrows** | Navigate between search result items |

### Labeling elements

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The hinted search text should be used as the accessibility label describing the search bar.  
The role for the input field should be:

- Android: **Text field**
- iOS: **Search field**

<!-- m3-spec:cell {"share":2} -->

![Search bar with “Label: Search messages” and “Role: Text field”.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlgrql4p-04.png?alt=media>) — 1352×600, `just m3-spec-images components/search` → `.m3-spec-cache/images/components/search/accessibility-4.png`

The accessibility label should match the hinted search text

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Leading and trailing icon buttons should be labeled according to their [accessibility guidance](icon-buttons.md#accessibility).

<!-- m3-spec:cell {"share":2} -->

![A search bar with accessibility labels for its leading icon button and trailing avatar.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlgrt6xt-05.png?alt=media>) — 1352×600, `just m3-spec-images components/search` → `.m3-spec-cache/images/components/search/accessibility-5.png`

Use icon labels for icon buttons

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Search suggestions and results use the list component. Screen readers automatically announce the results as a list.  
For accessibility labels, follow the [list accessibility guidelines](lists.md#accessibility).

<!-- m3-spec:cell {"share":2} -->

![A search bar on mobile, showing search results in a list.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlgrwf25-06.png?alt=media>) — 1352×888, `just m3-spec-images components/search` → `.m3-spec-cache/images/components/search/accessibility-6.png`

Search suggestions and results are created using lists

<!-- /m3-spec:row -->
