# App bars

This is a copy. The official page wins wherever this copy differs. Official pages:

- Overview: <https://m3.material.io/components/app-bars/overview>
- Specs: <https://m3.material.io/components/app-bars/specs>
- Guidelines: <https://m3.material.io/components/app-bars/guidelines>
- Accessibility: <https://m3.material.io/components/app-bars/accessibility>

Material Design 3 content by Google LLC, from the official pages above, under CC BY 4.0 (<https://creativecommons.org/licenses/by/4.0/>). Modified: converted to Markdown, without the site's chrome, images and baseline content, and with token values from tproc's store at its release ⟨2026-12-01_23-50-07⟩. This project isn't affiliated with, sponsored by or endorsed by Google. Page release 2026-12-17_12-20-16, pulled on 2026-12-30.

Left out of this copy:

- "Baseline variants" and its parts, Specs tab, a heading with the word baseline — <https://m3.material.io/components/app-bars/specs#0f5a83c6-0828-4178-ac77-f0fb244fad0e>
- "Baseline app bars" and its parts, Specs tab, a heading with the word baseline — <https://m3.material.io/components/app-bars/specs#faec9baf-140f-41dc-8b88-2792e90d9d5d>
- the M3 column of a variant table, Specs tab, an M3 and an M3 Expressive column — <https://m3.material.io/components/app-bars/specs#8c642385-a43b-4b30-8b88-5fe2b6f80057>
- "Baseline app bars" and its parts, Guidelines tab, a heading with the word baseline — <https://m3.material.io/components/app-bars/guidelines#344a2572-6811-42fb-8434-b4343cd997d6>

## Overview

- Focus on describing the current page and provide 1–2 essential actions
- Displays labels and page navigation controls at the top of the page. (Use a [toolbar](toolbars.md#overview) to display page actions)
- Four variants: Search app bar, small, medium flexible, large flexible
- On scroll, apply a fill color to separate from body content
- Can animate on and off screen with another bar of controls, like a row of [chips](chips.md#overview)

![4 configurations of app bars stacked vertically to show differences.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlktxqjf-01.png?alt=media>) — 2048×1416, `just m3-spec-images components/app-bars` → `.m3-spec-cache/images/components/app-bars/overview-1.png`

1. Search app bar
2. Small
3. Medium flexible
4. Large flexible

### Availability & resources

The status of this component on each platform is on the official page: <https://m3.material.io/components/app-bars/overview>.

### M3 Expressive update

**May 2025**  
The new **search app bar** supports icons inside and outside the search bar, and centered text. It opens the [search view](search.md#overview) component when selected.  
The new **medium flexible** and **large flexible** app bars come with significant improvements, and should replace **medium** and **large** app bars, which are no longer recommended. The **small** app bar is updated with the same flexible improvements.  
[More on M3 Expressive](https://m3.material.io/blog/building-with-m3-expressive)

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Variants and naming:

- Renamed component from **top app bar** to **app bar**
- Added **search app bar**
- **Medium** and **large** app bars are no longer recommended
- Added **medium flexible** and **large flexible** app bars with:
  - Reduced overall height
  - Larger title text
  - Subtitle
  - Left- and center-aligned text options
  - Text wrapping
  - More flexible elements for imagery and filled buttons
- Added features to **small** app bar:
  - Subtitle
  - Center-aligned text option
  - More flexible elements for imagery and filled buttons

<!-- m3-spec:cell {"share":2} -->

![4 total app bar configurations.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlku5356-05.png?alt=media>) — 1352×1498, `just m3-spec-images components/app-bars` → `.m3-spec-cache/images/components/app-bars/overview-2.png`

1. Search app bar
2. Small
3. Medium flexible
4. Large flexible

<!-- /m3-spec:row -->

### Differences from M2

- Color: New color mappings and compatibility with dynamic color
- On scroll: No drop shadow, instead a color fill creates separation from content
- Typography: Larger default text
- Layout: Smaller default height

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![M2 top app bar with elevation to separate it from main content.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmmdho0pd-04-3P.png?alt=media>) — 1004×618, `just m3-spec-images components/app-bars` → `.m3-spec-cache/images/components/app-bars/overview-3.png`

M2: Elevation and a drop shadow raise the top app bar when content is present underneath

<!-- m3-spec:cell {"share":1} -->

![M3 app bar with subtle color difference from main content.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlkui2vk-07.png?alt=media>) — 1004×618, `just m3-spec-images components/app-bars` → `.m3-spec-cache/images/components/app-bars/overview-4.png`

M3: On scroll, a color fill overlay separates the app bar from the content beneath

<!-- /m3-spec:row -->

## Specs

### Variants

![4 variants of app bars.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmmagk85x-01-3P.png?alt=media>) — 2048×1400, `just m3-spec-images components/app-bars` → `.m3-spec-cache/images/components/app-bars/specs-1.png`

1. Search app bar
2. Small
3. Medium flexible
4. Large flexible

### Configurations

#### Text alignment

![4 variants of app bars with different left and center aligned text headlines.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmmah1clb-02-3P.png?alt=media>) — 2048×1520, `just m3-spec-images components/app-bars` → `.m3-spec-cache/images/components/app-bars/specs-2.png`

Text labels, including supporting text, can be aligned to the leading edge or centered

| Category | Configuration | M3 Expressive |
| --- | --- | --- |
| Text alignment | Leading edge (default) | Available |
| Text alignment | Centered | Available |

### Tokens & specs

Select a token set to view in the table's menu. App bar token sets are organized into a common token set, and size-specific tokens. [Learn about design tokens](../foundations/design-tokens.md#overview)

<!-- m3-spec:tokens {"type":"TOKEN_TABLE","componentId":"3ec622835c7987b5","sets":["App bar - Common","App bar - Size - Small","App bar - Size - Medium Flexible","App bar - Size - Large Flexible"]} -->
Token values from tproc's store at release 2026-12-01_23-50-07, in the rendered context.

**App bar - Common** (`md.comp.app-bar`)

| Token | Value |
| --- | --- |
| `md.comp.app-bar.search.trailing-space` | md.sys.measurement.space100 |
| `md.comp.app-bar.search.leading-space` | md.sys.measurement.space100 |
| `md.comp.app-bar.search.on-scroll.container.color` | md.sys.color.surface-container-highest |
| `md.comp.app-bar.search.label.color` | md.sys.color.on-surface-variant |
| `md.comp.app-bar.search.container.color` | md.sys.color.surface-container |
| `md.comp.app-bar.subtitle.color` | md.sys.color.on-surface-variant |
| `md.comp.app-bar.container.elevation` | md.sys.elevation.level0 |
| `md.comp.app-bar.title.color` | md.sys.color.on-surface |
| `md.comp.app-bar.on-scroll.container.elevation` | md.sys.elevation.level2 |
| `md.comp.app-bar.leading-icon.color` | md.sys.color.on-surface |
| `md.comp.app-bar.trailing-icon.color` | md.sys.color.on-surface-variant |
| `md.comp.app-bar.on-scroll.container.color` | md.sys.color.surface-container |
| `md.comp.app-bar.container.color` | md.sys.color.surface |
| `md.comp.app-bar.leading-space` | md.sys.measurement.space50 |
| `md.comp.app-bar.trailing-space` | md.sys.measurement.space50 |
| `md.comp.app-bar.icon-button-space` | md.sys.measurement.space0 |
| `md.comp.app-bar.container.shape` | md.sys.shape.corner.none |
| `md.comp.app-bar.avatar.size` | 32px |
| `md.comp.app-bar.icon.size` | 24px |

**App bar - Size - Small** (`md.comp.app-bar.small`)

| Token | Value |
| --- | --- |
| `md.comp.app-bar.small.search.label-text.font` | md.sys.typescale.body-large |
| `md.comp.app-bar.small.search.container.shape` | md.sys.shape.corner.full |
| `md.comp.app-bar.small.search.container.height` | 56px |
| `md.comp.app-bar.small.container.height` | 64px |
| `md.comp.app-bar.small.title.font` | md.sys.typescale.title-large |
| `md.comp.app-bar.small.subtitle.font` | md.sys.typescale.label-medium |

Left out of this table, deprecated: `md.comp.app-bar.small.icon.size`.

**App bar - Size - Medium Flexible** (`md.comp.app-bar.medium-flexible`)

| Token | Value |
| --- | --- |
| `md.comp.app-bar.medium-flexible.with-subtitle.container.height` | 136px |
| `md.comp.app-bar.medium-flexible.container.height` | 112px |
| `md.comp.app-bar.medium-flexible.title.font` | md.sys.typescale.headline-medium |
| `md.comp.app-bar.medium-flexible.subtitle.font` | md.sys.typescale.label-large |

**App bar - Size - Large Flexible** (`md.comp.app-bar.large-flexible`)

| Token | Value |
| --- | --- |
| `md.comp.app-bar.large-flexible.with-subtitle.container.height` | 152px |
| `md.comp.app-bar.large-flexible.container.height` | 120px |
| `md.comp.app-bar.large-flexible.title.font` | md.sys.typescale.display-small |
| `md.comp.app-bar.large-flexible.subtitle.font` | md.sys.typescale.title-medium |
<!-- /m3-spec:tokens -->

#### Search component tokens & specs

The default [search](search.md#overview) component tokens are used in the search app bar.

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

![5 elements of the component.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmmahcxrn-03-3P.png?alt=media>) — 2048×1768, `just m3-spec-images components/app-bars` → `.m3-spec-cache/images/components/app-bars/specs-3.png`

1. Container
2. Leading button
3. Trailing elements
4. Headline
5. Subtitle

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

App bars can be customized to include:

- An image or logo
- A subtitle
- A filled icon button

Avoid customizing the size of the heading and subtitle, or adding too many actions.

<!-- m3-spec:cell {"share":2} -->

![3 app bars: 1 with a newspaper logo, 1 with a subtitle, and 1 with a filled icon button.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmmahfvsg-04-3P.png?alt=media>) — 1352×1020, `just m3-spec-images components/app-bars` → `.m3-spec-cache/images/components/app-bars/specs-4.png`

The app bar can have different layouts depending on which elements are shown

<!-- /m3-spec:row -->

#### Search

The search app bar can include trailing actions inside and outside the search bar. When the search bar is selected, it should open the [search view](search.md#overview) component.

![5 elements of the search app bar.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmmahnmz2-05-3P.png?alt=media>) — 2048×912, `just m3-spec-images components/app-bars` → `.m3-spec-cache/images/components/app-bars/specs-5.png`

1. Container
2. Leading icon button
3. Hinted search text
4. Trailing icon or avatar
5. Search container

![3 layouts of icons in the search app bar.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmmahv36y-06-3P.png?alt=media>) — 2048×1000, `just m3-spec-images components/app-bars` → `.m3-spec-cache/images/components/app-bars/specs-6.png`

1. A leading element and a trailing element outside search
2. A leading element, a trailing element inside search, and a trailing element outside search
3. A leading element and two trailing elements outside search

#### Image

An image can be placed in the app bar. In small app bars, this can replace the label text.

![Graphic replacing text headline content.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmmaiawq3-07-3P.png?alt=media>) — 2048×818, `just m3-spec-images components/app-bars` → `.m3-spec-cache/images/components/app-bars/specs-7.png`

Images can be added to app bars and can replace label text on small app bars

#### Filled trailing icon button

The app bar's trailing icon buttons can be replaced with a single, primary, or tonal filled icon button in default or wide sizes.

![App bars configured with filled trailing icons.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmmaiezk5-08-3P.png?alt=media>) — 2048×600, `just m3-spec-images components/app-bars` → `.m3-spec-cache/images/components/app-bars/specs-8.png`

The trailing icons can be configured to be a single filled icon button

#### Subtitle

![App bars configured with subtitles below their headlines.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmmao48ka-09-3P.png?alt=media>) — 2048×1346, `just m3-spec-images components/app-bars` → `.m3-spec-cache/images/components/app-bars/specs-9.png`

The medium flexible and large flexible app bars hug the text contents, so they are taller when a subtitle is visible

1. Small
2. Small with subtitle
3. Medium flexible
4. Medium flexible with subtitle
5. Large flexible
6. Large flexible with subtitle

### Color

Color values are implemented through design tokens. For design, this means working with color values that correspond with tokens. For implementation, a color value will be a token that references a value. [Learn more about design tokens](../foundations/design-tokens.md#overview)

All app bars share the same color roles. On scroll, the container changes color to **surface container**.

![4 color roles of the leading edge app bar in light and dark scheme.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmmaoaorq-10-3P.png?alt=media>) — 2048×1078, `just m3-spec-images components/app-bars` → `.m3-spec-cache/images/components/app-bars/specs-10.png`

App bar color roles used for light and dark themes:

1. Surface
2. On surface
3. On surface variant
4. On surface
5. On surface variant
6. Surface container (on scroll)

![4 color roles of the center-aligned app bar in light and dark scheme.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmmaod25k-11-3P.png?alt=media>) — 2048×1078, `just m3-spec-images components/app-bars` → `.m3-spec-cache/images/components/app-bars/specs-11.png`

Search app bar color roles used for light and dark themes:

1. Surface
2. On surface variant
3. On surface variant
4. On surface variant
5. Surface container
6. Surface container
7. Surface container highest

#### Scroll states

![Color roles for app bars when flat and on scroll.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmmaof4ew-12-3P.png?alt=media>) — 2048×1600, `just m3-spec-images components/app-bars` → `.m3-spec-cache/images/components/app-bars/specs-12.png`

The app bar changes color when flat or on scroll. The search bar can also change color on scroll.

1. Flat
2. On scroll

### Measurements

#### Search app bar

![Search app bar size and padding measurements.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmmaonw2d-13-3P.png?alt=media>) — 2048×610, `just m3-spec-images components/app-bars` → `.m3-spec-cache/images/components/app-bars/specs-13.png`

Search app bar padding and size measurements

#### Small app bar

![Small app bar size and padding measurements.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmmaoprdb-14-3P.png?alt=media>) — 2048×610, `just m3-spec-images components/app-bars` → `.m3-spec-cache/images/components/app-bars/specs-14.png`

Small app bar padding and size measurements

#### Medium flexible app bar

![Medium flexible app bar padding and size measurements.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmmap4u9c-15-3P.png?alt=media>) — 2048×600, `just m3-spec-images components/app-bars` → `.m3-spec-cache/images/components/app-bars/specs-15.png`

Medium flexible app bar padding and size measurements

#### Large flexible app bar

![Large flexible app bar padding and size measurements](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmmapnkl4-16-3P.png?alt=media>) — 2048×600, `just m3-spec-images components/app-bars` → `.m3-spec-cache/images/components/app-bars/specs-16.png`

Large flexible app bar padding and size measurements

## Guidelines

![4 app bars with headlines and action icons.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlnt9v4x-01.png?alt=media>) — 2048×810, `just m3-spec-images components/app-bars` → `.m3-spec-cache/images/components/app-bars/guidelines-1.png`

App bars show information about the page, key actions, and navigation actions like **Back** or **Menu**

### Usage

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Use an app bar to provide content and actions related to the current page, such as page navigation actions, headlines, images, and 1–2 essential actions.

The information and actions in the app bar should be contextual and specific to a page, but can also include global product controls, such as search or notifications.

<!-- m3-spec:cell {"share":2} -->

![App bar with navigation icon buttons and a 2-line title.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlntdon8-02.png?alt=media>) — 1352×600, `just m3-spec-images components/app-bars` → `.m3-spec-cache/images/components/app-bars/guidelines-2.png`

App bars provide content and actions related to the current page

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

App bars should only have one action, two if necessary.

The primary action should alter or exit the entire page, like **Send**, **Save**, or **Edit**.

If the product has many actions, place those in a [toolbar](toolbars.md#overview). Avoid placing an overflow menu in the app bar when possible.

<!-- m3-spec:cell {"share":2} -->

![App bar with content below.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlnth1j3-03.png?alt=media>) — 1352×600, `just m3-spec-images components/app-bars` → `.m3-spec-cache/images/components/app-bars/guidelines-3.png`

App bars can display one high visibility action to boost its prominence

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

To boost visibility of a primary action, change the style of the icon button to filled or tonal, and consider using a wide icon button.

Avoid using multiple filled or tonal buttons.

<!-- m3-spec:cell {"share":1} -->

![App bar with 1 filled button.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlntiy4b-04-do.png?alt=media>) — 656×600, `just m3-spec-images components/app-bars` → `.m3-spec-cache/images/components/app-bars/guidelines-4.png`

**Do**

Use a filled or tonal button for important actions

<!-- m3-spec:cell {"share":1} -->

![App bar with 2 filled buttons, side by side.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlntjjnv-05-dont.png?alt=media>) — 656×600, `just m3-spec-images components/app-bars` → `.m3-spec-cache/images/components/app-bars/guidelines-5.png`

**Don't**

Don’t put multiple filled or tonal buttons in the app bar

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The four variants of app bars are:

1. **Search app bar**
  Use on home pages when search is key to the product.
2. **Small**
  Use in dense layouts or when a page is scrolled.
3. **Medium flexible**
  Use to display a larger headline. It can collapse into a small app bar on scroll.
4. **Large flexible**
  Use to emphasize the headline of the page.

<!-- m3-spec:cell {"share":2} -->

![The 4 app bar variants.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlntmieq-06.png?alt=media>) — 1352×1232, `just m3-spec-images components/app-bars` → `.m3-spec-cache/images/components/app-bars/guidelines-6.png`

1. Search app bar
2. Small
3. Medium flexible
4. Large flexible

<!-- /m3-spec:row -->

### Search app bar

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Use a search app bar to provide an emphasized entry-point to open the search view.

<!-- m3-spec:cell {"share":2} -->

![A search bar within an app bar.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlntr0ls-08.png?alt=media>) — 1352×600, `just m3-spec-images components/app-bars` → `.m3-spec-cache/images/components/app-bars/guidelines-7.png`

Search app bars have a search field instead of heading text

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

[Search bars](search.md#overview) should always include the word **Search**. They can use various capitalization styles depending on the product.

1. **Search**
2. Searching a specific area
  Example: **Search inbox**
3. Search \[Product\]
  Example: **Search Photos**

<!-- m3-spec:cell {"share":2} -->

![3 examples of search text in an app bar.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlntrvt2-09.png?alt=media>) — 1352×600, `just m3-spec-images components/app-bars` → `.m3-spec-cache/images/components/app-bars/guidelines-8.png`

Use proper capitalization depending on what’s being searched

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Buttons in search app bar

In addition to a trailing avatar, search app bars can have up to two trailing icons on mobile.

Trailing icons can be placed inside or outside the search bar.

<!-- m3-spec:cell {"share":2} -->

![2 icons placed in the search bar.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlntvpyq-10.png?alt=media>) — 1352×600, `just m3-spec-images components/app-bars` → `.m3-spec-cache/images/components/app-bars/guidelines-9.png`

Put the most used actions on the left and least used on the right

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The leading element of a search app bar can be used for a product’s logo to brand the app’s overall experience.  
This logo can be purely cosmetic, or can trigger an action like returning to the home screen or refreshing it.

Avoid using a logo to open an [expanded navigation rail](navigation-rail.md#overview).

<!-- m3-spec:cell {"share":2} -->

![A search app bar with a logo, search bar, and avatar.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlntz91y-11.png?alt=media>) — 1352×600, `just m3-spec-images components/app-bars` → `.m3-spec-cache/images/components/app-bars/guidelines-10.png`

The leading element can be a product logo

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Don’t use more than two trailing icon buttons with an avatar.  
If more actions are needed, place them in a [toolbar](toolbars.md#overview) instead.

<!-- m3-spec:cell {"share":2} -->

![3 icons placed in a search app bar.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlnu01cf-12-Dont.png?alt=media>) — 1352×600, `just m3-spec-images components/app-bars` → `.m3-spec-cache/images/components/app-bars/guidelines-11.png`

**Don't**

Don’t use three icons and an avatar in a search app bar

<!-- /m3-spec:row -->

#### Large screens

The search app bar dynamically adapts to available width. There should be up to four trailing icons on larger screens.

![4 actions placed in a search app bar on a large screen.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlnu4je0-13.png?alt=media>) — 2048×600, `just m3-spec-images components/app-bars` → `.m3-spec-cache/images/components/app-bars/guidelines-12.png`

Increased horizontal space on larger screens allows for up to four trailing icons.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Alternate color options

By default, search containers in app bars use the **surface container** color to distinguish it from the app background. If the background is darker, use a lighter container color on the search bar, like **surface bright**.

When choosing alternate colors, make sure the search text and container have at least 3:1 contrast for readability.

<!-- m3-spec:cell {"share":2} -->

![App bar with a light search container color.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlnu68g2-14.png?alt=media>) — 1352×600, `just m3-spec-images components/app-bars` → `.m3-spec-cache/images/components/app-bars/guidelines-13.png`

Search app bars can use different colors, like **surface bright**, for improved contrast with surrounding elements

<!-- /m3-spec:row -->

### Anatomy

![Diagram of app bar layout.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlnub2xp-15.png?alt=media>) — 2048×600, `just m3-spec-images components/app-bars` → `.m3-spec-cache/images/components/app-bars/guidelines-14.png`

1. Container
2. Headline
3. Trailing icons
4. Subtitle
5. Leading button

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Container

The app bar container holds all information and actions at the top of a screen, including navigation icons, headlines, and buttons.

Avoid changing the position or shape of the container.

<!-- m3-spec:cell {"share":1} -->

![App bar with square corners.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlnuf0r2-16-do.png?alt=media>) — 656×600, `just m3-spec-images components/app-bars` → `.m3-spec-cache/images/components/app-bars/guidelines-15.png`

**Do**

Use straight corners for app bars

<!-- m3-spec:cell {"share":1} -->

![App bar with curved corners.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlnugbt5-17-dont.png?alt=media>) — 656×600, `just m3-spec-images components/app-bars` → `.m3-spec-cache/images/components/app-bars/guidelines-16.png`

**Don't**

Don’t use curved shapes. This implies that the container can expand upon interaction.

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Always use the default height of the app bar, and make it span the full width of the window.

<!-- m3-spec:cell {"share":1} -->

![App bar at default height.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlnuiiym-18-Do.png?alt=media>) — 656×656, `just m3-spec-images components/app-bars` → `.m3-spec-cache/images/components/app-bars/guidelines-17.png`

**Do**

Default heights were chosen to ensure readability of on-screen elements

<!-- m3-spec:cell {"share":1} -->

![App bar with reduced height.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlnuja9a-19-Don't.png?alt=media>) — 656×656, `just m3-spec-images components/app-bars` → `.m3-spec-cache/images/components/app-bars/guidelines-18.png`

**Don't**

Don't make an app bar shorter than its default height

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Adding logos

Image logos can be used in app bars to bolster brand identity or visual appeal.

The image should be high quality and pertinent, and shouldn’t disrupt the app bar's functionality.

<!-- m3-spec:cell {"share":2} -->

![A logo added to an app bar.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlnuliot-20.png?alt=media>) — 1352×600, `just m3-spec-images components/app-bars` → `.m3-spec-cache/images/components/app-bars/guidelines-19.png`

Image logos can replace all text in small app bars, and appear above the text in other app bars

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Leading button

The leading button should be used for navigating the product.

It typically is one of the following:

- A menu icon, which opens a modal expanded navigation rail
- A back arrow, which returns to the previous screen

<!-- m3-spec:cell {"share":2} -->

![Leading navigation icon aligned on left of app bar](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlnumedg-21.png?alt=media>) — 1352×600, `just m3-spec-images components/app-bars` → `.m3-spec-cache/images/components/app-bars/guidelines-20.png`

1. Leading **Back** button

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Headline

The headline can describe:

- The current page
- The current section
- The product

Headline text should be brief enough to easily fit in the app bar.

In medium flexible and large flexible app bars, the headline can wrap to a second line.

Don’t truncate the headline text.

<!-- m3-spec:cell {"share":1} -->

![App bar headline text set in 2 lines.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlnurf1u-22-Do.png?alt=media>) — 656×656, `just m3-spec-images components/app-bars` → `.m3-spec-cache/images/components/app-bars/guidelines-21.png`

**Do**

If headline text is long, use a medium flexible or large flexible app bar and wrap the headline to two lines maximum

<!-- m3-spec:cell {"share":1} -->

![Small app bar headline text wrapped on 2 lines.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlnus8yg-23-Don't.png?alt=media>) — 656×656, `just m3-spec-images components/app-bars` → `.m3-spec-cache/images/components/app-bars/guidelines-22.png`

**Don't**

Don’t wrap text in a small app bar

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Headlines can be aligned to the leading edge or centered.

The headline’s typography size and style change depending on the app bar variant.

<!-- m3-spec:cell {"share":2} -->

![Search, small, medium and large flexible app bars with headline styles.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlnuwnod-24.png?alt=media>) — 2048×1258, `just m3-spec-images components/app-bars` → `.m3-spec-cache/images/components/app-bars/guidelines-23.png`

Headline typography style for each app bar

1. Search: Body large
2. Small: Title large
3. Medium flexible: Headline medium
4. Large flexible: Display small

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Subtitle

Subtitles can add additional context to a page.

These can be leading-aligned or center-aligned with the headline text.

<!-- m3-spec:cell {"share":2} -->

![Small to large flexible app bars with headline and subtitle styles.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlnvaru4-25.png?alt=media>) — 1352×1194, `just m3-spec-images components/app-bars` → `.m3-spec-cache/images/components/app-bars/guidelines-24.png`

Subtitle typography style for each app bar:

1. Small: Label medium
2. Medium flexible: Label large
3. Large flexible: Title medium

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Trailing icon buttons

Up to two icon buttons can be placed after the headline, aligned to the trailing edge of the app bar. Place most-used actions closest to the leading edge.

Avoid using these buttons to open a menu with more actions. If more actions are needed, place them in a [toolbar](toolbars.md#overview) instead.

If changing the icon button color style to filled or tonal, only use one icon button.

<!-- m3-spec:cell {"share":2} -->

![2 icons placed to right of headline, from most to least used.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlnvbo80-26.png?alt=media>) — 1352×600, `just m3-spec-images components/app-bars` → `.m3-spec-cache/images/components/app-bars/guidelines-25.png`

Put the most used actions on the left and least used on the right

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Use filled icons when possible for the best visibility. Outlined icons can also be used, particularly for unselected toggle [buttons](buttons.md#overview).

<!-- m3-spec:cell {"share":1} -->

![App bar with 2 filled icons, “save” and “download.”](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlnvcdyc-27-Do.png?alt=media>) — 656×600, `just m3-spec-images components/app-bars` → `.m3-spec-cache/images/components/app-bars/guidelines-26.png`

**Do**

Use filled icons for clear, visible actions

<!-- m3-spec:cell {"share":1} -->

![App bar with 2 outlined icons, “save” and “download.”](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlnvcyu3-28-Caution.png?alt=media>) — 656×600, `just m3-spec-images components/app-bars` → `.m3-spec-cache/images/components/app-bars/guidelines-27.png`

**Caution**

Outlined icons can be used as needed, or when using toggle buttons

<!-- /m3-spec:row -->

### Adaptive design

Adaptive design allows an interface to respond or change based on context, such as the user, device, and usage. [More on adaptive design](../foundations/layout/layout-overview.md#adaptive-design)

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Resizing

The width of the app bar container responds to the view or device width.

It should always span 100% of the window width.

<!-- m3-spec:cell {"share":2} -->

Video: App bar resizing to wider view. — 1352×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlp67nmz-GM3%20-%20Top%20App-Bar%20-%20Responsive%20-%201P%20-%20v01.mp4?alt=media>

The app bar’s container responds to always fill the window width

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Resizing may cause actions at the trailing edge of the app bar to collapse into an overflow menu at smaller breakpoints.

These actions become visible again at larger sizes.

<!-- m3-spec:cell {"share":2} -->

Video: Trailing icons in app bar collapse into overflow when screen size shrinks. — 1352×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmaco62fo-GM3_Adaptive_AppBar_Guidelines_25_IA_V01.mp4?alt=media>

Actions at the trailing edge collapse into an overflow menu

<!-- /m3-spec:row -->

The search container of the search app bar should fill 100% of the space between leading and trailing app bar elements until it reaches 312dp. Then, it should only grow further to fill 50% of that space.

Video: Search app bar resizing to wider view. — 2048×694, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlp6cznn-GM3%20-%20App-bar%20-%20Guidelines_31%20-%20IA%20-%20v05.mp4?alt=media>

The search field adapts to the amount of space between other elements in the app bar

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Presentation

The app bar automatically supports right-to-left (RTL) languages by aligning the layout of elements to the leading and trailing edges of the container.

This means that in RTL languages, the layout of the app bar is mirrored.

<!-- m3-spec:cell {"share":2} -->

![App bar in RTL with Hebrew text.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlp6doc5-32.png?alt=media>) — 1352×600, `just m3-spec-images components/app-bars` → `.m3-spec-cache/images/components/app-bars/guidelines-28.png`

The app bar’s layout is mirrored for right-to-left (RTL) languages

<!-- /m3-spec:row -->

### Behavior

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Scrolling

App bars should initially be the same color as the background, then fill with a contrasting color on scroll to provide visual separation from the background.

The app bar can remain on a page at all times, or can hide and reappear when scrolling.

<!-- m3-spec:cell {"share":2} -->

Video: Scrolling app bar container fills with contrasting color. — 1352×694, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlp6geio-GM3%20-%20App-bar%20-%20Guidelines%2033%20-%20v01.mp4?alt=media>

Upon scrolling, an app bar container fills with contrasting color to create a visual separation

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

To focus more on body content, consider setting the app bar container to be transparent on scroll. This allows the buttons to float above the content.

Make sure icon buttons have a container fill.

Consider using narrow-width [icon buttons](icon-buttons.md#overview) for actions, like **Back**, to reduce the amount of space they take up.

<!-- m3-spec:cell {"share":2} -->

Video: Medium flexible app bar compresses to transform into transparent small app bar. — 1352×694, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlp6hnuc-GM3%20-%20App-bar%20-%20Guideline%2034%20-%20IA%20-%20v03.mp4?alt=media>

Upon scrolling, an app bar container remains transparent and actions inside become filled icon buttons

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Selecting the search bar should open the [search view](search.md#overview) component.

<!-- m3-spec:cell {"share":2} -->

Video: A search app bar opening the search view component when selected. — 1352×640, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlp6jluz-GM3%20-%20App-bar%20-%20Guidelines%2034%20-%20IA%20-%20v01.mp4?alt=media>

When selected, a search app bar opens a search view

<!-- /m3-spec:row -->

When scrolled, **medium flexible** and **large flexible** app bars can transform into **small** app bars. They should remain small until the page is scrolled back to the top. Don’t transform app bars into a **search app bar**.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Video: Scrolling top app bar compressing to scroll upwards or downward. — 1004×694, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlp6o2a1-GM3%20-%20App-bar%20-%20Guidelines%2036%20-%20v01.mp4?alt=media>

The app bar can hide when scrolling up and reveal when scrolling down

<!-- m3-spec:cell {"share":1} -->

Video: Medium app bar compresses to transform into Compact top app bar. — 1004×694, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlp6pkl9-GM3%20-%20App-bar%20-%20Guidelines%2037%20-%20v01.mp4?alt=media>

Medium and large flexible app bars can use the compress effect to transform into small app bars when scrolled

<!-- /m3-spec:row -->

## Accessibility

### Use cases

People should be able to do the following using assistive technology:

- Understand what page they’re currently visiting
- Take actions or navigate to a new page destination
- Maintain access to app bar actions when the content is scrolled

### Interaction & style

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Touch

When tapping on an icon button, a touch ripple appears, indicating interaction feedback.

<!-- m3-spec:cell {"share":2} -->

Video: An animation of the user tapping on an action item and the ripple effect being shown. — 1352×602, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlosdik1-GM3%20-%20App-bar%20-%20Accessibility%2001%20-%20IA%20-%20v01.mp4?alt=media>

Touch: Tap

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Cursor

When hovered, the hover state provides a visual cue to the user that the element is interactive.

When clicked (in both active and inactive states), a ripple appears to indicate feedback.

<!-- m3-spec:cell {"share":2} -->

Video: A mouse hovering over a button in the app bar, then clicking. — 1352×602, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlosc4c9-GM3%20-%20App-bar%20-%20Accessibility%20-%2002%20-%20IA%20-%20v01.mp4?alt=media>

Cursor: Hover, Click

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Keyboard or switch

When navigating to an interactive element, a focus indicator appears to show that action can be taken.

When the element is selected, an action is then performed.

<!-- m3-spec:cell {"share":2} -->

Video: An example of how to navigate the app bar using a keyboard. — 1352×602, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlosad0z-GM3%20-%20App-bar%20-%20Accessibility%20-%2003%20-%20IA%20-%20v01.mp4?alt=media>

Interactive elements should have focus rings

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Initial focus

Focus should initially land on the leading button, since it’s the first interactive element of the app bar.

<!-- m3-spec:cell {"share":1} -->

![The tab button is used to navigate from the first button to the second button in the app bar.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlos7r6g-04.png?alt=media>) — 656×600, `just m3-spec-images components/app-bars` → `.m3-spec-cache/images/components/app-bars/accessibility-1.png`

Use **Tabs** to navigate through interactive items

<!-- m3-spec:cell {"share":1} -->

![The space or enter button activates the second action.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlos8gq8-05.png?alt=media>) — 656×600, `just m3-spec-images components/app-bars` → `.m3-spec-cache/images/components/app-bars/accessibility-2.png`

Use **Space** or **Enter** to activate actions

<!-- /m3-spec:row -->

### Color

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

On search app bars, use the default color roles when possible.

- Search container: **surface container**
- Search label: **on surface variant**

On darker backgrounds, search bar containers can use the **surface bright** role to maintain strong visual contrast.

If mapping to other color roles, make sure the text and container have 3:1 contrast to ensure readability.

<!-- m3-spec:cell {"share":1} -->

![A search app bar with default dark text on a light container background.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlos5etv-06-do.png?alt=media>) — 656×600, `just m3-spec-images components/app-bars` → `.m3-spec-cache/images/components/app-bars/accessibility-3.png`

**Do**

Make sure search bars and their labels have at least 3:1 contrast. Use the default colors when possible.

<!-- m3-spec:cell {"share":1} -->

![A search app bar with custom light text on a light container background.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlos65h6-07-dont.png?alt=media>) — 656×600, `just m3-spec-images components/app-bars` → `.m3-spec-cache/images/components/app-bars/accessibility-4.png`

**Don't**

Avoid using custom color roles for the search bar container and search label text. If custom roles are necessary, make sure they have contrast of at least 3:1.

<!-- /m3-spec:row -->

### Keyboard navigation

| Keys | Actions |
| --- | --- |
| Tab | Move focus to the next interactive element |
| Space or Enter | Activate the focused element |

### Labeling elements

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The accessibility label for a title should be the same as the content within the title. If needed, add additional context to the accessibility label to ensure users understand what page they’re on or what content is being shown.

Screen readers will read the UI text followed by the component’s role.

<!-- m3-spec:cell {"share":2} -->

![The headline has accessibility role “Title”.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlos1na5-08.png?alt=media>) — 1352×632, `just m3-spec-images components/app-bars` → `.m3-spec-cache/images/components/app-bars/accessibility-5.png`

An app bar’s accessibility label can incorporate its UI text as well as additional context

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Label icon buttons according to their [accessibility guidelines](icon-buttons.md#accessibility).

<!-- m3-spec:cell {"share":2} -->

![The app bar icon button has the accessibility role “Button”.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlos0avb-09.png?alt=media>) — 1352×632, `just m3-spec-images components/app-bars` → `.m3-spec-cache/images/components/app-bars/accessibility-6.png`

An icon button should be clearly labeled on the action it takes, like **View on map**

<!-- /m3-spec:row -->
