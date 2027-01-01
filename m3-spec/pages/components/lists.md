# Lists

This is a copy. The official page wins wherever this copy differs. Official pages:

- Overview: <https://m3.material.io/components/lists/overview>
- Specs: <https://m3.material.io/components/lists/specs>
- Guidelines: <https://m3.material.io/components/lists/guidelines>
- Accessibility: <https://m3.material.io/components/lists/accessibility>

Material Design 3 content by Google LLC, from the official pages above, under CC BY 4.0 (<https://creativecommons.org/licenses/by/4.0/>). Modified: converted to Markdown, without the site's chrome, images and baseline content, and with token values from tproc's store at its release ⟨2026-12-17_12-20-16⟩. This project isn't affiliated with, sponsored by or endorsed by Google. Page release 2026-12-17_12-20-16, pulled on 2027-01-01.

Left out of this copy:

- "Differences from M2 to M3 baseline" and its parts, Overview tab, a heading with the word baseline — <https://m3.material.io/components/lists/overview#0d2dff28-83e1-4c09-94b6-d750db2b9911>
- "Baseline lists" and its parts, Specs tab, a heading with the word baseline — <https://m3.material.io/components/lists/specs#bdb78358-44e0-4315-be32-3190a27a6963>
- "List (baseline)" and its parts, Specs tab, a heading with the word baseline — <https://m3.material.io/components/lists/specs#94cf7f4d-fe29-4fab-9aae-a99e9b754329>
- the M3 column of a variant table, Specs tab, an M3 and an M3 Expressive column — <https://m3.material.io/components/lists/specs#c9a72560-6757-40bc-b81c-8419c423bd49>

## Overview

- Use lists to help people find a specific item and act on it
- Order list items in logical ways, like alphabetical or numerical
- Keep items short and easy to scan
- Show icons, text, and actions in a consistent format
- Choose between standard and segmented styles

![1 list contains 3 items, each with a label text, supporting text, and trailing text. A music app shows list items with leading images.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmi8nxjh0-01.png?alt=media>) — 2048×600, `just m3-spec-images components/lists` → `.m3-spec-cache/images/components/lists/overview-1.png`

A list item's label text, supporting text, image, and trailing icon can be customized to create a variety of lists

### Availability & resources

The status of this component on each platform is on the official page: <https://m3.material.io/components/lists/overview>.

### M3 Expressive update

Lists have a new segmented visual style, improved selection treatment, and support for slots. [More on M3 Expressive](https://m3.material.io/blog/building-with-m3-expressive)

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

**December 2025**

Variants:

- Added **expressive** list
  - Recommended for new designs

- List ([baseline](https://m3.material.io/blog/building-with-m3-expressive)) is still available

New visual styles:

- Standard or segmented
- Highlighted selection states
- Flexible slots

Supported platforms:

- [Android Views (MDC-Android)](https://github.com/material-components/material-components-android/blob/master/docs/components/List.md#m3-expressive)
- [Jetpack Compose](https://developer.android.com/reference/kotlin/androidx/compose/material3/package-summary#ListItem%28kotlin.Function0,androidx.compose.ui.Modifier,kotlin.Function0,kotlin.Function0,kotlin.Function0,kotlin.Function0,androidx.compose.material3.ListItemColors,androidx.compose.ui.unit.Dp,androidx.compose.ui.unit.Dp%29)

<!-- m3-spec:cell {"share":2} -->

![2 party planning lists with 2 completed list items each. In 1 list, the selected items are highlighted.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmi8pwbjv-02.png?alt=media>) — 1352×600, `just m3-spec-images components/lists` → `.m3-spec-cache/images/components/lists/overview-2.png`

Expressive lists feature improved selection states

<!-- /m3-spec:row -->

## Specs

### Variants

#### Expressive lists

Use the expressive list variant for more flexible styling, highlighted selection states, and customizable slots.

![2 expressive lists: a photos list on a tablet, and a song list on mobile.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmio97lfj-01-3P.png?alt=media>) — 2048×970, `just m3-spec-images components/lists` → `.m3-spec-cache/images/components/lists/specs-1.png`

An **expressive list** has a segmented style and round corners

### Configurations

#### Styles

The standard and segmented styles are a visual choice, and don’t affect a list’s behavior.

![A standard list and segmented list in dark mode.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmio99zjp-03-3P.png?alt=media>) — 2048×952, `just m3-spec-images components/lists` → `.m3-spec-cache/images/components/lists/specs-2.png`

1. Standard
2. Segmented

#### List selection

A list can have only one selection mode at a time. For example, a single-action list can change to a multi-select list, but can’t be both at once.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![A single-action list with 4 items and no additional actions.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmio9bca0-04-3P-singleaction.png?alt=media>) — 1004×718, `just m3-spec-images components/lists` → `.m3-spec-cache/images/components/lists/specs-3.png`

In a **single-action list**, each item is a single tappable area

<!-- m3-spec:cell {"share":1} -->

![A list with 4 items. Each item has 2 trailing icons for additional actions.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmio9ecsb-05-3P-multiaction.png?alt=media>) — 1004×718, `just m3-spec-images components/lists` → `.m3-spec-cache/images/components/lists/specs-4.png`

**Multi-action list** items include a primary action, and one or more secondary actions

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![A list with radio buttons and 1 item selected.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmwvawfm1-06-3P-singleselect.png?alt=media>) — 1004×718, `just m3-spec-images components/lists` → `.m3-spec-cache/images/components/lists/specs-5.png`

A **single-select list**

<!-- m3-spec:cell {"share":1} -->

![A list with checkboxes and 2 items selected.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmwvax86r-07-3P-multiselect.png?alt=media>) — 1004×718, `just m3-spec-images components/lists` → `.m3-spec-cache/images/components/lists/specs-6.png`

A **multi-select list**

<!-- /m3-spec:row -->

#### List interactions

Lists can:

- [Expand and collapse](lists.md#guidelines)
- [Swipe to reveal](lists.md#guidelines)\*

[More on list interaction accessibility](lists.md#accessibility)

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Video: 1 list item expands into a list with 6 items, then collapses. — 1004×848, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmshrflwe-GM3%20-%20Expressive%20-%20Specs%2008%20-%203P%20-%20v01%20(2).mp4?alt=media>

A list can **expand** to include multiple items

<!-- m3-spec:cell {"share":1} -->

![A list item is swiped, and reveals 3 more actions.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmshrgh4t-09-key02-3P.png?alt=media>) — 1004×846, `just m3-spec-images components/lists` → `.m3-spec-cache/images/components/lists/specs-7.png`

A list item can be **swiped** to reveal more actions

<!-- /m3-spec:row -->

| **Category** | **Configuration** | **M3 Expressive** |
| --- | --- | --- |
| Styles | Standard | Available |
| Styles | Segmented | Available |
| Selection modes | Single-action, multi-action,<br>single-select, multi-select | Available |
| Interactions | Expand, swipe\* | Available |

\* Swipe-to-reveal interactions are only available on Android Views

### Tokens & specs

Use the table's menu to select a token set. The **common** set combines baseline tokens with new expressive shapes and sizes. The **expand** set has tokens for the expand interaction. [Learn about design tokens](../foundations/design-tokens.md#overview)

<!-- m3-spec:tokens {"type":"TOKEN_TABLE","componentId":"6c818a16475113bd","sets":["List - Common","List - Expand"]} -->
Token values from tproc's store at release 2026-12-17_12-20-16, in the rendered context.

**List - Common** (`md.comp.list`)

| Token | Value |
| --- | --- |
| `md.comp.list.list-item.selected.dragged.container.expressive.shape` | md.sys.shape.corner.large |
| `md.comp.list.list-item.selected.pressed.container.expressive.shape` | md.sys.shape.corner.large |
| `md.comp.list.list-item.selected.focused.container.expressive.shape` | md.sys.shape.corner.large |
| `md.comp.list.list-item.selected.hovered.container.expressive.shape` | md.sys.shape.corner.large |
| `md.comp.list.list-item.selected.disabled.container.expressive.shape` | md.sys.shape.corner.large |
| `md.comp.list.list-item.selected.container.expressive.shape` | md.sys.shape.corner.large |
| `md.comp.list.list-item.dragged.container.expressive.shape` | md.sys.shape.corner.large |
| `md.comp.list.list-item.pressed.container.expressive.shape` | md.sys.shape.corner.large |
| `md.comp.list.list-item.focused.container.expressive.shape` | md.sys.shape.corner.large |
| `md.comp.list.list-item.hovered.container.expressive.shape` | md.sys.shape.corner.medium |
| `md.comp.list.list-item.disabled.container.expressive.shape` | md.sys.shape.corner.extra-small |
| `md.comp.list.list-item.leading-avatar.shape` | md.sys.shape.corner.full |
| `md.comp.list.list-item.selected.container.shape` | md.sys.shape.corner.large |
| `md.comp.list.list-item.leading-image.expressive.shape` | md.sys.shape.corner.small |
| `md.comp.list.list-item.leading-image.shape` | md.sys.shape.corner.none |
| `md.comp.list.list-item.leading-video.shape` | md.sys.shape.corner.small |
| `md.comp.list.list-item.selected.disabled.trailing-icon.opacity` | 0.38 |
| `md.comp.list.list-item.selected.disabled.leading-icon.opacity` | 0.38 |
| `md.comp.list.list-item.selected.disabled.state-layer.opacity` | 0.1 |
| `md.comp.list.list-item.selected.disabled.overline.opacity` | 0.38 |
| `md.comp.list.list-item.selected.disabled.trailing-supporting-text.opacity` | 0.38 |
| `md.comp.list.list-item.selected.disabled.supporting-text.opacity` | 0.38 |
| `md.comp.list.list-item.selected.disabled.label-text.opacity` | 0.38 |
| `md.comp.list.list-item.selected.disabled.container.opacity` | 0.38 |
| `md.comp.list.list-item.selected.disabled.trailing-icon.color` | md.sys.color.on-surface |
| `md.comp.list.list-item.selected.disabled.leading-icon.color` | md.sys.color.on-surface |
| `md.comp.list.list-item.selected.disabled.state-layer.color` | md.sys.color.on-surface |
| `md.comp.list.list-item.selected.disabled.overline.color` | md.sys.color.on-surface |
| `md.comp.list.list-item.selected.disabled.trailing-supporting-text.color` | md.sys.color.on-surface |
| `md.comp.list.list-item.selected.disabled.supporting-text.color` | md.sys.color.on-surface |
| `md.comp.list.list-item.selected.disabled.label-text.color` | md.sys.color.on-surface |
| `md.comp.list.list-item.selected.disabled.container.color` | md.sys.color.on-surface |
| `md.comp.list.list-item.leading-avatar.size` | 40px |
| `md.comp.list.list-item.trailing-icon.expressive.size` | 20px |
| `md.comp.list.list-item.leading-avatar-label.type` | font-name: md.comp.list.list-item.leading-avatar-label.font; font-weight: md.comp.list.list-item.leading-avatar-label.weight; font-size: md.comp.list.list-item.leading-avatar-label.size; font-tracking: md.comp.list.list-item.leading-avatar-label.tracking; line-height: md.comp.list.list-item.leading-avatar-label.line-height |
| `md.comp.list.list-item.leading-avatar-label.font` | md.sys.typescale.title-medium.font |
| `md.comp.list.list-item.leading-avatar-label.weight` | md.sys.typescale.title-medium.weight |
| `md.comp.list.list-item.leading-avatar-label.size` | md.sys.typescale.title-medium.size |
| `md.comp.list.list-item.leading-avatar-label.line-height` | md.sys.typescale.title-medium.line-height |
| `md.comp.list.list-item.leading-avatar-label.tracking` | md.sys.typescale.title-medium.tracking |
| `md.comp.list.list-item.trailing-icon.size` | 24px |
| `md.comp.list.list-item.two-line.container.height` | 72px |
| `md.comp.list.list-item.label-text.weight` | md.sys.typescale.body-large.weight |
| `md.comp.list.list-item.label-text.size` | md.sys.typescale.body-large.size |
| `md.comp.list.list-item.label-text.tracking` | md.sys.typescale.body-large.tracking |
| `md.comp.list.list-item.label-text.line-height` | md.sys.typescale.body-large.line-height |
| `md.comp.list.list-item.label-text.font` | md.sys.typescale.body-large.font |
| `md.comp.list.list-item.trailing-supporting-text.weight` | md.sys.typescale.label-small.weight |
| `md.comp.list.list-item.trailing-supporting-text.tracking` | md.sys.typescale.label-small.tracking |
| `md.comp.list.list-item.supporting-text.type` | font-name: md.comp.list.list-item.supporting-text.font; font-weight: md.comp.list.list-item.supporting-text.weight; font-size: md.comp.list.list-item.supporting-text.size; font-tracking: md.comp.list.list-item.supporting-text.tracking; line-height: md.comp.list.list-item.supporting-text.line-height |
| `md.comp.list.list-item.supporting-text.font` | md.sys.typescale.body-medium.font |
| `md.comp.list.list-item.supporting-text.weight` | md.sys.typescale.body-medium.weight |
| `md.comp.list.list-item.supporting-text.size` | md.sys.typescale.body-medium.size |
| `md.comp.list.list-item.supporting-text.line-height` | md.sys.typescale.body-medium.line-height |
| `md.comp.list.list-item.supporting-text.tracking` | md.sys.typescale.body-medium.tracking |
| `md.comp.list.list-item.overline.tracking` | md.sys.typescale.label-small.tracking |
| `md.comp.list.list-item.overline.type` | font-name: md.comp.list.list-item.overline.font; font-weight: md.comp.list.list-item.overline.weight; font-size: md.comp.list.list-item.overline.size; font-tracking: md.comp.list.list-item.overline.tracking; line-height: md.comp.list.list-item.overline.line-height |
| `md.comp.list.list-item.overline.font` | md.sys.typescale.label-small.font |
| `md.comp.list.list-item.overline.weight` | md.sys.typescale.label-small.weight |
| `md.comp.list.list-item.overline.size` | md.sys.typescale.label-small.size |
| `md.comp.list.list-item.overline.line-height` | md.sys.typescale.label-small.line-height |
| `md.comp.list.list-item.trailing-supporting-text.size` | md.sys.typescale.label-small.size |
| `md.comp.list.list-item.trailing-supporting-text.line-height` | md.sys.typescale.label-small.line-height |
| `md.comp.list.list-item.trailing-supporting-text.font` | md.sys.typescale.label-small.font |
| `md.comp.list.list-item.trailing-supporting-text.type` | font-name: md.comp.list.list-item.trailing-supporting-text.font; font-weight: md.comp.list.list-item.trailing-supporting-text.weight; font-size: md.comp.list.list-item.trailing-supporting-text.size; font-tracking: md.comp.list.list-item.trailing-supporting-text.tracking; line-height: md.comp.list.list-item.trailing-supporting-text.line-height |
| `md.comp.list.list-item.label-text.type` | font-name: md.comp.list.list-item.label-text.font; font-weight: md.comp.list.list-item.label-text.weight; font-size: md.comp.list.list-item.label-text.size; font-tracking: md.comp.list.list-item.label-text.tracking; line-height: md.comp.list.list-item.label-text.line-height |
| `md.comp.list.list-item.small.leading-video.height` | 56px |
| `md.comp.list.list-item.leading-image.height` | 56px |
| `md.comp.list.list-item.large.leading-video.width` | 114px |
| `md.comp.list.list-item.large.leading-video.height` | 64px |
| `md.comp.list.list-item.small.leading-video.width` | 100px |
| `md.comp.list.list-item.leading-video.width` | 100px |
| `md.comp.list.list-item.leading-image.width` | 56px |
| `md.comp.list.list-item.leading-icon.size` | 24px |
| `md.comp.list.list-item.leading-icon.expressive.size` | 20px |
| `md.comp.list.list-item.three-line.container.height` | 88px |
| `md.comp.list.list-item.one-line.container.height` | 56px |
| `md.comp.list.list-item.container.expressive.shape` | md.sys.shape.corner.extra-small |
| `md.comp.list.container.shape` | md.sys.shape.corner.large |
| `md.comp.list.list-item.container.shape` | md.sys.shape.corner.none |
| `md.comp.list.segmented.gap` | md.sys.measurement.space25 |
| `md.comp.list.divider.bottom-space` | md.sys.measurement.space0 |
| `md.comp.list.divider.top-space` | md.sys.measurement.space0 |
| `md.comp.list.list-item.between-space` | md.sys.measurement.space150 |
| `md.comp.list.divider.trailing-space` | md.sys.measurement.space200 |
| `md.comp.list.divider.leading-space` | md.sys.measurement.space200 |
| `md.comp.list.list-item.bottom-space` | md.sys.measurement.space125 |
| `md.comp.list.list-item.top-space` | md.sys.measurement.space125 |
| `md.comp.list.list-item.selected.dragged.leading-icon.color` | md.sys.color.on-surface |
| `md.comp.list.list-item.dragged.trailing-icon.icon.color` | md.sys.color.on-surface-variant |
| `md.comp.list.list-item.selected.dragged.trailing-icon.color` | md.sys.color.on-surface |
| `md.comp.list.list-item.dragged.leading-icon.icon.color` | md.sys.color.on-surface-variant |
| `md.comp.list.list-item.selected.dragged.state-layer.color` | md.sys.color.on-surface |
| `md.comp.list.list-item.selected.dragged.state-layer.opacity` | md.sys.state.dragged.state-layer-opacity |
| `md.comp.list.list-item.selected.pressed.leading-icon.color` | md.sys.color.on-surface |
| `md.comp.list.list-item.selected.pressed.trailing-icon.color` | md.sys.color.on-surface |
| `md.comp.list.list-item.selected.pressed.label-text.color` | md.sys.color.on-secondary-container |
| `md.comp.list.list-item.selected.pressed.state-layer.color` | md.sys.color.on-surface |
| `md.comp.list.list-item.selected.pressed.state-layer.opacity` | md.sys.state.pressed.state-layer-opacity |
| `md.comp.list.list-item.pressed.state-layer.opacity` | md.sys.state.pressed.state-layer-opacity |
| `md.comp.list.list-item.pressed.label-text.color` | md.sys.color.on-surface |
| `md.comp.list.list-item.selected.focus.trailing-icon.color` | md.sys.color.on-surface |
| `md.comp.list.list-item.selected.focus.leading-icon.color` | md.sys.color.on-surface |
| `md.comp.list.list-item.selected.focus.label-text.color` | md.sys.color.on-secondary-container |
| `md.comp.list.focus.indicator.thickness` | md.sys.state.focus-indicator.thickness |
| `md.comp.list.focus.indicator.outline.offset` | md.sys.state.focus-indicator.inner-offset |
| `md.comp.list.list-item.focus.label-text.color` | md.sys.color.on-surface |
| `md.comp.list.list-item.selected.hover.leading-icon.color` | md.sys.color.on-surface |
| `md.comp.list.list-item.selected.hover.label-text.color` | md.sys.color.on-secondary-container |
| `md.comp.list.list-item.selected.hover.state-layer.opacity` | md.sys.state.hover.state-layer-opacity |
| `md.comp.list.list-item.selected.hover.state-layer.color` | md.sys.color.on-surface |
| `md.comp.list.list-item.hover.state-layer.opacity` | md.sys.state.hover.state-layer-opacity |
| `md.comp.list.list-item.hover.label-text.color` | md.sys.color.on-surface |
| `md.comp.list.list-item.hover.leading-icon.icon.color` | md.sys.color.on-surface-variant |
| `md.comp.list.list-item.selected.hover.trailing-icon.color` | md.sys.color.on-surface |
| `md.comp.list.list-item.disabled.trailing-icon.opacity` | 0.38 |
| `md.comp.list.list-item.disabled.trailing-icon.color` | md.sys.color.on-surface |
| `md.comp.list.list-item.disabled.supporting-text.color` | md.sys.color.on-surface |
| `md.comp.list.list-item.disabled.overline.color` | md.sys.color.on-surface |
| `md.comp.list.list-item.disabled.label-text.opacity` | 0.38 |
| `md.comp.list.list-item.disabled.leading-icon.color` | md.sys.color.on-surface |
| `md.comp.list.list-item.disabled.state-layer.opacity` | 0.1 |
| `md.comp.list.list-item.disabled.overline.opacity` | 0.38 |
| `md.comp.list.list-item.disabled.label-text.color` | md.sys.color.on-surface |
| `md.comp.list.list-item.disabled.supporting-text.opacity` | 0.38 |
| `md.comp.list.list-item.disabled.leading-icon.opacity` | 0.38 |
| `md.comp.list.list-item.disabled.state-layer.color` | md.sys.color.on-surface |
| `md.comp.list.list-item.selected.overline.color` | md.sys.color.on-secondary-container |
| `md.comp.list.list-item.selected.trailing-icon.color` | md.sys.color.on-secondary-container |
| `md.comp.list.list-item.selected.leading-icon.color` | md.sys.color.on-secondary-container |
| `md.comp.list.list-item.selected.supporting-text.color` | md.sys.color.on-secondary-container |
| `md.comp.list.list-item.selected.trailing-supporting-text.color` | md.sys.color.on-secondary-container |
| `md.comp.list.list-item.selected.label-text.color` | md.sys.color.on-secondary-container |
| `md.comp.list.list-item.selected.container.color` | md.sys.color.secondary-container |
| `md.comp.list.list-item.trailing-supporting-text.color` | md.sys.color.on-surface-variant |
| `md.comp.list.list-item.container.elevation` | md.sys.elevation.level0 |
| `md.comp.list.list-item.trailing-icon.color` | md.sys.color.on-surface-variant |
| `md.comp.list.list-item.leading-icon.color` | md.sys.color.on-surface-variant |
| `md.comp.list.list-item.overline.color` | md.sys.color.on-surface-variant |
| `md.comp.list.list-item.label-text.color` | md.sys.color.on-surface |
| `md.comp.list.list-item.supporting-text.color` | md.sys.color.on-surface-variant |
| `md.comp.list.list-item.segmented.container.color` | md.sys.color.surface |
| `md.comp.list.list-item.selected.focus.state-layer.color` | md.sys.color.on-surface |
| `md.comp.list.list-item.selected.focus.state-layer.opacity` | md.sys.state.focus.state-layer-opacity |
| `md.comp.list.list-item.leading-avatar.color` | md.sys.color.primary-container |
| `md.comp.list.list-item.trailing-space` | md.sys.measurement.space200 |
| `md.comp.list.list-item.leading-space` | md.sys.measurement.space200 |
| `md.comp.list.list-item.unselected.trailing-icon.color` | md.sys.color.on-surface |
| `md.comp.list.list-item.leading-avatar-label.color` | md.sys.color.on-primary-container |
| `md.comp.list.list-item.focus.trailing-icon.icon.color` | md.sys.color.on-surface-variant |
| `md.comp.list.list-item.focus.leading-icon.icon.color` | md.sys.color.on-surface-variant |
| `md.comp.list.list-item.focus.state-layer.opacity` | md.sys.state.focus.state-layer-opacity |
| `md.comp.list.list-item.hover.trailing-icon.icon.color` | md.sys.color.on-surface-variant |
| `md.comp.list.list-item.hover.state-layer.color` | md.sys.color.on-surface |
| `md.comp.list.list-item.focus.state-layer.color` | md.sys.color.on-surface |
| `md.comp.list.focus.indicator.color` | md.sys.color.secondary |
| `md.comp.list.list-item.pressed.leading-icon.icon.color` | md.sys.color.on-surface-variant |
| `md.comp.list.list-item.pressed.trailing-icon.icon.color` | md.sys.color.on-surface-variant |
| `md.comp.list.list-item.pressed.state-layer.color` | md.sys.color.on-surface |
| `md.comp.list.list-item.dragged.state-layer.opacity` | md.sys.state.dragged.state-layer-opacity |
| `md.comp.list.list-item.dragged.state-layer.color` | md.sys.color.on-surface |
| `md.comp.list.list-item.selected.dragged.label-text.color` | md.sys.color.on-secondary-container |
| `md.comp.list.list-item.dragged.label-text.color` | md.sys.color.on-surface |
| `md.comp.list.list-item.dragged.container.elevation` | md.sys.elevation.level4 |
| `md.comp.list.list-item.container.color` | md.sys.color.surface |

Left out of this table, deprecated: `md.comp.list.divider.color`, `md.comp.list.divider.height`, `md.comp.list.list-item.container.height`, `md.comp.list.md.comp.list.list-item.two-line.container.height`, `md.comp.list.md.comp.list.list-item.three-line.container.height`, `md.comp.list.md.comp.list.list-item.one-line.container.height`.

**List - Expand** (`md.comp.list.expand`)

| Token | Value |
| --- | --- |
| `md.comp.list.expand.expanded.list-item.segmented.container.color` | md.sys.color.surface |
| `md.comp.list.expand.collapsed.list-item.trailing-icon.container.color` | md.sys.color.surface |
| `md.comp.list.expand.expanded.list-item.trailing-icon.container.color` | md.sys.color.surface-container |
| `md.comp.list.expand.expanded.list-item.trailing-icon.icon.color` | md.sys.color.on-surface |
| `md.comp.list.expand.collapsed.list-item.trailing-icon.icon.color` | md.sys.color.on-surface |
| `md.comp.list.expand.trailing-icon.shape` | md.sys.shape.corner.full |
| `md.comp.list.expand.container.shape` | md.sys.shape.corner.large |
| `md.comp.list.expand.expanded.list-item.container.color` | md.sys.color.surface |
<!-- /m3-spec:tokens -->

### Anatomy

![Diagram with 10 elements that can be included in lists.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmioasn71-11-3P-VQA.png?alt=media>) — 2048×970, `just m3-spec-images components/lists` → `.m3-spec-cache/images/components/lists/specs-8.png`

Container and label text are required. All other elements are optional:

1. Container
2. Overline
3. Label text
4. Trailing text
5. Supporting text
6. Trailing icon
7. Divider
8. Leading avatar
9. Leading icon
10. Leading media - image or video

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Flexibility & slots

The [M3 Design Kit](https://www.figma.com/community/file/1035203688168086460) includes lists with custom slots for designing flexible item layouts. Think of a custom list as a container with three different slots: leading, content, and trailing. Each slot can hold a different element.

##### **Slot accessibility**

Slots are not accessible by default. Consider the following:

- Elements must follow the rules, structure, and interaction patterns for lists
- Use standard list item padding
- Target size must be at least 48x48dp
- Don't add interactive elements that make the list item difficult to navigate, especially for people using screen readers

[More on required accessibility guidelines](lists.md#accessibility)

<!-- m3-spec:cell {"share":2} -->

![A diagram with leading, content, and trailing slots.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmioecnyy-12-3P.png?alt=media>) — 1352×600, `just m3-spec-images components/lists` → `.m3-spec-cache/images/components/lists/specs-9.png`

**Caution**

Reserve the use of slots for use cases that maintain the list’s accessibility and functionality

1. Leading slot
2. Content slot
3. Trailing slot

<!-- /m3-spec:row -->

> **Caution:** Slots require custom code implementation that you must create and maintain

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The **leading** and **trailing** slot positions must be a smaller width than the **content** section.

1. **Leading slots** can contain:

- Elements: Avatar, checkbox, icon, image, radio button, switch, or video thumbnail
- Customizations: Badge\* or larger image

2. **Content slots** must be the largest-width slot and can contain:

- Default content: Label text, supporting text
- Optional add-ons: Badge\*, icon, in-line label, or more text elements
- Avoid long lines of text to preserve readability

3. **Trailing slots** can contain:

- Elements: Checkbox, icon, icon button, radio button, or switch
- Trailing text

\* Adding badges isn't supported on web

<!-- m3-spec:cell {"share":2} -->

![Slot diagram showing slot placement in the middle of the list.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmwvabv5p-13-3P-VQA.png?alt=media>) — 1352×1016, `just m3-spec-images components/lists` → `.m3-spec-cache/images/components/lists/specs-10.png`

The content slot must be the largest section, placed in the middle of the list item

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

##### Selection lists

For selection lists, use only one selection interaction per list item.

<!-- m3-spec:cell {"share":1} -->

![A selected list item with a checkmark in the leading slot.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmioehno9-14-do-3P.png?alt=media>) — 656×600, `just m3-spec-images components/lists` → `.m3-spec-cache/images/components/lists/specs-11.png`

**Do**

Use only one selection interaction per list item

<!-- m3-spec:cell {"share":1} -->

![A selected list item with both a checkmark in the leading slot and a bookmark in the trailing slot.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmioek6y5-15-dont-3P.png?alt=media>) — 656×600, `just m3-spec-images components/lists` → `.m3-spec-cache/images/components/lists/specs-12.png`

**Don't**

Don't use multiple selection interactions in one item

<!-- /m3-spec:row -->

### Color

Color values are implemented through design tokens. For designers, this means working with color values that correspond with tokens. In implementation, a color value will be a token that references a value. [Learn more about design tokens](../foundations/design-tokens.md#overview)

![10 list element color roles in light mode and dark mode.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmion9qya-16-3P.png?alt=media>) — 2048×1940, `just m3-spec-images components/lists` → `.m3-spec-cache/images/components/lists/specs-13.png`

List color roles used for light and dark themes:

1. Surface
2. On surface variant
3. On surface
4. On surface variant
5. On surface variant
6. On surface variant
7. Outline variant
8. Primary container
9. On primary container
10. On surface variant

### States

States are visual representations used to communicate the status of a component or an interactive element. [Learn more about interaction states](../foundations/interaction/states.md#overview)[More on list focus](lists.md#accessibility)

#### Default list items

![6 default list states in light and dark mode.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmionai1i-17-3P.png?alt=media>) — 2048×1044, `just m3-spec-images components/lists` → `.m3-spec-cache/images/components/lists/specs-14.png`

1. Enabled
2. Disabled
3. Hovered
4. Focused
5. Pressed
6. Dragged

#### Selected list items

![6 selected list states in light and dark mode.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmioncezo-18-3P.png?alt=media>) — 2048×1044, `just m3-spec-images components/lists` → `.m3-spec-cache/images/components/lists/specs-15.png`

1. Enabled
2. Disabled
3. Hovered
4. Focused
5. Pressed
6. Dragged

### Measurements

![Size and padding measurements for list items.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmiondj5y-19-3P.png?alt=media>) — 2048×972, `just m3-spec-images components/lists` → `.m3-spec-cache/images/components/lists/specs-16.png`

List item alignment, padding, and size measurements. The icon button height is dynamic, and automatically adjusts to fill the list item height.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Shape morphing

When a list item is selected, the corner shape changes to highlight the active item:

- Unselected corner radius: 4dp inner, 16dp outer
- Selected corner radius: 16dp

<!-- m3-spec:cell {"share":1} -->

![A 3-item list. The middle item is unselected, with a 4dp corner radius.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmsghyywm-20-3P.png?alt=media>) — 656×604, `just m3-spec-images components/lists` → `.m3-spec-cache/images/components/lists/specs-17.png`

Unselected list items have a 4dp inner corner radius, and 16dp outer corner radius

<!-- m3-spec:cell {"share":1} -->

![A 3-item list. The middle item is selected, with a 16dp corner radius.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmsgi2yv8-21-3P.png?alt=media>) — 656×604, `just m3-spec-images components/lists` → `.m3-spec-cache/images/components/lists/specs-18.png`

Selected list items have a 16dp corner radius all around

<!-- /m3-spec:row -->

## Guidelines

![3 list items show different layout options, with varying sizes of elements in the leading slot.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmiewlynz-01.png?alt=media>) — 2048×800, `just m3-spec-images components/lists` → `.m3-spec-cache/images/components/lists/guidelines-1.png`

Lists can include a range of layout combinations:

1. Leading images, videos, icons, or avatars
2. Trailing text, icons, or icon buttons

### Usage

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Lists are vertical groups of text, icons, images, and other elements, optimized for reading comprehension.

List items can contain multiple actions at once, like selection, icon buttons, overflow menus, and more.

<!-- m3-spec:cell {"share":2} -->

![3 list items with avatars using different expressive shapes.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmiewcuoc-02.png?alt=media>) — 1352×600, `just m3-spec-images components/lists` → `.m3-spec-cache/images/components/lists/guidelines-2.png`

A clear visual hierarchy makes lists easy to scan and read

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Use lists for communicating or selecting discrete items, such as choosing from a set of colors.

<!-- m3-spec:cell {"share":2} -->

![A list of colors with Periwinkle selected.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmiewi9tz-03.png?alt=media>) — 1352×600, `just m3-spec-images components/lists` → `.m3-spec-cache/images/components/lists/guidelines-3.png`

Lists are an organized way to add imagery and supporting elements to selection. In this color selection example, the list contains color swatches, color names, and a checkbox action.

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

A list should be easy to scan. Any element can be used to anchor and align list item content.

Place supporting visuals and primary text in the same position in each list item.

Don’t vary the position of elements within a list.

<!-- m3-spec:cell {"share":2} -->

![4 versions of the same list highlighting avatar and text alignment.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmiewmxat-04.png?alt=media>) — 1352×1004, `just m3-spec-images components/lists` → `.m3-spec-cache/images/components/lists/guidelines-4.png`

1. Sample list
2. Content placement in a row
3. Supporting visuals are aligned for easy scanning
4. Primary text is aligned for easy scanning

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

List items can adapt to different lengths of text:

**Label text only**  
A list item can contain a single line of label text. If the text doesn’t fit on one line, it can wrap or be truncated.

**Label text with supporting text**  
A list item can include supporting text below the label text. Both the label and supporting text can wrap or be truncated.

<!-- m3-spec:cell {"share":2} -->

![3 lists show items with label text only, label text with 1-line of supporting text, and label text with 2-lines of supporting text.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmiewpdzm-05.png?alt=media>) — 1352×600, `just m3-spec-images components/lists` → `.m3-spec-cache/images/components/lists/guidelines-5.png`

Three examples of list item sizes:

1. Label text only
2. Label text with supporting text on one line
3. Label text with supporting text that wraps to two lines

<!-- /m3-spec:row -->

### Anatomy

![List diagram with 10 elements.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmiewsyte-06.png?alt=media>) — 2048×972, `just m3-spec-images components/lists` → `.m3-spec-cache/images/components/lists/guidelines-6.png`

Container and label text are required. All other elements are optional:

1. Container
2. Label text
3. Supporting text
4. Trailing text
5. Trailing icon
6. Trailing selection control - checkbox, radio button, switch
7. Leading avatar container
8. Leading avatar text
9. Leading icon
10. Leading media - image or video

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Container

List containers hold all list items and their elements. List item size is determined by the tallest element within the list item. [See layout measurements](lists.md#specs)

When a list item features an image, consider customizing the container color to use a content-based color scheme. This should be applied to either the enabled state or for an interaction.

<!-- m3-spec:cell {"share":2} -->

Video: A song list with a leading images. When selected, a list item’s container matches the image’s color scheme. — 1352×796, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmiewwh4p-GM3%20-%20Expressive%20-%20Guidelines%2007%20-%20v02.mp4?alt=media>

A list item can include a leading image and a vibrant color

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Label & supporting text

Keep label text brief.  
To ensure list items are scannable:

- Limit supporting text to one to three lines
- Truncate supporting text, depending on screen size

[See adaptive guidance](lists.md#guidelines)

<!-- m3-spec:cell {"share":2} -->

![A list item with a leading image, concise label text “Art events”, and 2 lines of truncated supporting text.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmiex0v5m-08.png?alt=media>) — 1352×600, `just m3-spec-images components/lists` → `.m3-spec-cache/images/components/lists/guidelines-7.png`

Limit supporting text to one to three lines

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Icons

**Leading icon**  
A leading icon should provide a quick visual cue that relates to the item's label text, helping people scan the list.

**Trailing icon**  
A trailing icon shows an item's status, like locked or pinned. It isn't interactive.

To add a trailing action, use an [icon button](icon-buttons.md#overview) instead. Use [selection controls](lists.md#guidelines) to let people select an item or turn a setting on or off.

<!-- m3-spec:cell {"share":2} -->

![A list of items with leading and trailing icons on a mobile device.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmwv61rbb-9.png?alt=media>) — 1352×600, `just m3-spec-images components/lists` → `.m3-spec-cache/images/components/lists/guidelines-8.png`

1. A leading icon should relate to the label text
2. A trailing icon shows status, like a locked or pinned state

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Leading media

List items can contain a leading avatar, image, or video. Anchor visuals to the leading edge of the list to improve scannability.

Leading video thumbnails can open a video player or even play within the list.

<!-- m3-spec:cell {"share":1} -->

![A list of plants with images at leading edge.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmiexhs7r-10.png?alt=media>) — 656×600, `just m3-spec-images components/lists` → `.m3-spec-cache/images/components/lists/guidelines-9.png`

**Do**

Place supporting visuals, like thumbnails, at the leading edge of a row to improve scannability

<!-- m3-spec:cell {"share":1} -->

![A list of plants with an image in the middle of the row makes it difficult to align the name and price.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmiexip9k-11.png?alt=media>) — 656×600, `just m3-spec-images components/lists` → `.m3-spec-cache/images/components/lists/guidelines-10.png`

**Caution**

Avoid placing visuals in the center of a row because it makes the list difficult to scan

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

##### Avatars

List items can include images in circular or expressive shapes to represent a person or entity.

Use square or rectangular images for other content, such as products or videos.

<!-- m3-spec:cell {"share":2} -->

![List of contacts with avatars with a circular, expressive crop to indicate a person.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmiexkoay-12.png?alt=media>) — 1352×660, `just m3-spec-images components/lists` → `.m3-spec-cache/images/components/lists/guidelines-11.png`

Use an expressive, circular avatar to represent a person or entity

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

##### Primary & secondary action areas

Use size and color to draw attention to the most important aspect of the list item, usually the primary action area or key content.  
[More on multi-action lists](lists.md#guidelines)

<!-- m3-spec:cell {"share":1} -->

![A folder icon in the primary action area takes up the full height of the list item.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmwv7rea2-13.png?alt=media>) — 656×600, `just m3-spec-images components/lists` → `.m3-spec-cache/images/components/lists/guidelines-12.png`

The primary action takes up more space:

1. Primary action area

2. Secondary action area

<!-- m3-spec:cell {"share":1} -->

![A list item has an avatar in the more distinguishing content position on the left, and “15 mins” trailing text on the right.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmwv7sa2t-14.png?alt=media>) — 656×600, `just m3-spec-images components/lists` → `.m3-spec-cache/images/components/lists/guidelines-13.png`

Align content by importance:

1. More distinguishing content

2. Less distinguishing content

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Trailing text

Trailing text can provide additional meta-information about a list item, such as a price, count, or other details.

<!-- m3-spec:cell {"share":2} -->

![The date “Nov 17” as trailing text in a concert ticket list item.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmiextt91-15.png?alt=media>) — 1352×660, `just m3-spec-images components/lists` → `.m3-spec-cache/images/components/lists/guidelines-14.png`

Use trailing text for supplemental details, like a price, count, or date

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Selection controls

[Selection](../foundations/interaction/selection.md) controls display list item actions. Position controls at the leading or trailing end of a list item:

- Use [checkboxes](checkbox.md#overview) to select multiple items
- Use [switches](switch.md#overview) to toggle settings on or off
- Use [radio buttons](radio-button.md#overview) to select a single item

<!-- m3-spec:cell {"share":2} -->

![3 lists with different selection controls.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmiexzfsy-16.png?alt=media>) — 1352×600, `just m3-spec-images components/lists` → `.m3-spec-cache/images/components/lists/guidelines-15.png`

List items with:

1. Checkboxes
2. Switches
3. Radio buttons

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Gaps & dividers

Gaps or dividers can separate lists into items and groups:

- Use **gaps** for contained lists. Gaps leverage expressive shape and containment tactics.
- Limit **dividers** to uncontained or complex lists, only when a stronger visual separation is necessary.

<!-- m3-spec:cell {"share":1} -->

![Filled list items in an inbox separated by gaps.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmiezuscb-17_do.png?alt=media>) — 656×600, `just m3-spec-images components/lists` → `.m3-spec-cache/images/components/lists/guidelines-16.png`

**Do**

Use **segmented gaps** and filled list items to define a list group

<!-- m3-spec:cell {"share":1} -->

![An uncontained list with city names separated by dividers.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmiezvi6d-18caution.png?alt=media>) — 656×600, `just m3-spec-images components/lists` → `.m3-spec-cache/images/components/lists/guidelines-17.png`

**Caution**

Limit the use of **dividers** to uncontained lists

<!-- /m3-spec:row -->

### Adaptive design

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Line length

In fluid [layouts](../foundations/layout/layout-overview.md#overview), avoid excessively long lines of text when expanding containers and text-heavy components. This often means changing [margins](../styles/spacing.md#overview) and typography properties as the container scales.

<!-- m3-spec:cell {"share":2} -->

![4 list items with 2-line supporting text have adjusted margins to preserve readability.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmiezxs4c-19_do.png?alt=media>) — 1352×812, `just m3-spec-images components/lists` → `.m3-spec-cache/images/components/lists/guidelines-18.png`

**Do**

Adjust margins to create a more comfortable line length for reading

<!-- /m3-spec:row -->

Adapt the width of the list container based on a line’s length, or by switching to a multi-column layout.

![List items in a 2-column layout, with each item showing text preview.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmiezzrzc-20_do.png?alt=media>) — 2048×720, `just m3-spec-images components/lists` → `.m3-spec-cache/images/components/lists/guidelines-19.png`

**Do**

A multi-column layout can help break up content when needed

The ideal line length for text is typically between 40 to 60 characters, but large-screen devices can accommodate up to 120 characters per line. If a line of text is close to 120 characters in length, consider increasing the line height to improve readability .

![List items with elongated line length.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmif01yxf-21_dont.png?alt=media>) — 2048×816, `just m3-spec-images components/lists` → `.m3-spec-cache/images/components/lists/guidelines-20.png`

**Don't**

Don’t scale components without adjusting other affected areas of the screen, such as text length. This can result in line lengths that make reading difficult.

A list with a [compact breakpoint](../foundations/layout/breakpoints.md#compact) can become part of a two-column layout at an [expanded breakpoint](../foundations/layout/breakpoints.md#expanded), adjusting the amount of information shown in each list item.

Video: Animation of a list on mobile and the same list adapted into a 2-column layout on desktop. — 2048×816, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmif043uk-GM3%20-%20Expressive%20-%20Guidelines%2022%20-%20v02.mp4?alt=media>

Reduce the amount of information shown at compact breakpoints

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Adapt list elements & layout

Lists can change their layout to adapt to different [breakpoints](../foundations/layout/breakpoints.md). This affects the size and placement of content.

For example, a list at a compact breakpoint can adjust margins, spacing, or density to better fit an expanded window.

<!-- m3-spec:cell {"share":2} -->

Video: Photo list on mobile expands to allow larger images and longer descriptions on a tablet. — 1352×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmif0dffm-GM3%20-%20Expressive%20-%20Guidelines%2023%20-%20v02.mp4?alt=media>

On larger screens, lists can show more content, like supporting text and larger imagery

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Swap components

Lists are just a compact composition of images, text, and actions. Other components, like cards and carousels, use the same elements but take up more space.

At larger breakpoints, consider swapping a list to a component with a similar purpose to take advantage of available space.

<!-- m3-spec:cell {"share":2} -->

Video: A mobile photo list changes into cards in a larger window. — 1352×700, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmif0fb1t-GM3%20-%20Expressive%20-%20Guidelines%2024%20-%20v02.mp4?alt=media>

Information displayed in list items on mobile can change to cards on tablet and desktop

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Compact breakpoints

Lists should extend edge-to-edge in compact windows. Selecting a list item should open a page with the details.

<!-- m3-spec:cell {"share":2} -->

Video: When opened, a mobile photo list item expands to fill the width of the screen. — 1352×892, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmif0hg20-GM3%20-%20Expressive%20-%20Guidelines%2025%20-%20v01.mp4?alt=media>

On small screens, people can navigate between lists and full-screen detailed views

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Medium & expanded breakpoints

[Medium](../foundations/layout/breakpoints.md#medium) and [expanded breakpoints](../foundations/layout/breakpoints.md#expanded), such as tablet and desktop screens, can display primary and secondary content in the same view.

For example, a list and the detailed information can appear side-by-side.

<!-- m3-spec:cell {"share":2} -->

![A larger screen displays list items and a detailed expansion of one item on the same screen.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmif0jzwl-26.png?alt=media>) — 1352×892, `just m3-spec-images components/lists` → `.m3-spec-cache/images/components/lists/guidelines-21.png`

On larger screens, a list-detail view can be more appropriate

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

At a larger breakpoint, a list may transform into a carousel.

<!-- m3-spec:cell {"share":2} -->

Video: A photo list with thumbnails in a compact window expands into a carousel with large images in an expanded window. — 1352×840, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmif0mtl7-GM3%20-%20Expressive%20-%20Guidelines%2027%20-%20v02.mp4?alt=media>

Lists can transform into carousels in expanded windows

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Lists can also show more or less content as they scale up and down in size.

For example, a list item can reveal more content when the component expands.

<!-- m3-spec:cell {"share":2} -->

Video: A list expands from a compact to a medium window. The expanded items show supporting text. — 1352×840, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmif0onle-GM3%20-%20Expressive%20-%20Guidelines%2028%20-%20v02.mp4?alt=media>

List items reveal supporting text at expanded breakpoints

<!-- /m3-spec:row -->

### Behavior

#### List selection modes

The selected state applies to the entire list item. For example, when an item with a checkbox is selected, both the list item and the checkbox show a selected state.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

##### Single-select

Lists can feature a single-selection component such as a [radio button](radio-button.md#overview).

Single-select list items:

- Don’t support multi-actions
- Can’t have secondary nested actions
- Shouldn’t use checkboxes

<!-- m3-spec:cell {"share":2} -->

![A 3-item list with radio buttons, with 1 item selected.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmielqxgm-29.png?alt=media>) — 1352×600, `just m3-spec-images components/lists` → `.m3-spec-cache/images/components/lists/guidelines-22.png`

Use radio buttons to allow a single selection in a list

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

##### Multi-select

Multi-select lists allow for multiple list items to be toggled on.

Multi-select list items:

- Pair well with checkboxes and switches
- Can’t have secondary nested actions
- Shouldn’t use radio buttons

<!-- m3-spec:cell {"share":2} -->

![A 3-item list with checkboxes and 2 items selected.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmielw5u4-30.png?alt=media>) — 1352×600, `just m3-spec-images components/lists` → `.m3-spec-cache/images/components/lists/guidelines-23.png`

Use checkboxes or switches for multi-select lists

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

##### Single-action

In a single-action list, the entire list item performs one action, such as navigating to a new page.

Single-action list items:

- Can’t have secondary nested actions
- Can’t be toggled into a persistent selected state

<!-- m3-spec:cell {"share":2} -->

![A 3-item list where each item is a single tappable area.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmielzpxu-31.png?alt=media>) — 1352×688, `just m3-spec-images components/lists` → `.m3-spec-cache/images/components/lists/guidelines-24.png`

Use a single-action list for a primary action, like navigation

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

##### Multi-action

Multi-action lists can support multiple nested actions within a list item.

The primary action should take up the majority of the space in the leading and content positions.

Place secondary actions, like a bookmark or menu, in the trailing position.  
Limit trailing actions to two or three.

[More on multi-action accessibility](lists.md#accessibility)

<!-- m3-spec:cell {"share":2} -->

![A 3-item song list where each item has 2 trailing icon buttons: a bookmark and overflow menu.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmiem2107-32.png?alt=media>) — 1352×728, `just m3-spec-images components/lists` → `.m3-spec-cache/images/components/lists/guidelines-25.png`

Place secondary actions in the trailing position of a list item

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

##### Non-interactive

Non-interactive lists can organize information in a scannable way. They don’t perform any actions and can’t be selected.

<!-- m3-spec:cell {"share":2} -->

![A 3-item non-interactive list showing a historic timeline of space travel.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmiem457u-33.png?alt=media>) — 1352×600, `just m3-spec-images components/lists` → `.m3-spec-cache/images/components/lists/guidelines-26.png`

Use non-interactive lists to make information easy to scan

<!-- /m3-spec:row -->

#### List interactions

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

##### Expand & collapse

List items containing other list items can expand and collapse in a folder-like manner, to reveal or hide content.

Tapping a list item expands it vertically across the entire screen using a container transform transition pattern.

<!-- m3-spec:cell {"share":2} -->

Video: On a to do list, an item expands, revealing nested child items. — 1352×708, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmiem9cox-GM3%20-%20Expressive%20-%20Guidelines%2034%20-%20v02.mp4?alt=media>

To expand a list item, display a parent-child transition

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

##### Swipe

On Android, list items can reveal buttons on swipe. Use a mix of button styles for visual interest and hierarchy.

The primary action must be the final end-aligned option. A full swipe triggers this action, clearing the list item and all other actions off-screen.

Swipeable list items should include alternative ways to access hidden actions, such as a more icon.

[More on swipe accessibility](lists.md#accessibility)

<!-- m3-spec:cell {"share":2} -->

![List of recipes with “Fresh baked breads” swiped to reveal a archive icon.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmshq8qm6-35-key03.png?alt=media>) — 1352×682, `just m3-spec-images components/lists` → `.m3-spec-cache/images/components/lists/guidelines-27.png`

When a list item is swiped, it can be archived or reveal more actions

<!-- /m3-spec:row -->

## Accessibility

### Use cases

People should be able to do the following with assistive technology:

- Navigate to a list item
- Select a list item

### Indicate selection with more than color

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

To make selected items clear for everyone, don't rely on color as the only visual cue.

Use an additional indicator that an item is selected such as:

- [Radio buttons](radio-button.md#overview) or [checkboxes](checkbox.md#overview)
- Leading or trailing icons
- A visual style not related to color, like underlined text

<!-- m3-spec:cell {"share":2} -->

![A selected list item with a colored background, and a check as the leading icon.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmif14iza-01.png?alt=media>) — 1352×682, `just m3-spec-images components/lists` → `.m3-spec-cache/images/components/lists/accessibility-1.png`

Use two visual cues to show a list item is selected, like a leading checkmark and filled color

<!-- /m3-spec:row -->

### Interaction & style

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Touch

When a person taps on a list item, a touch ripple appears, indicating interaction feedback.

<!-- m3-spec:cell {"share":2} -->

Video: A 3-item list shows a touch ripple animation as the second item is tapped and selected. — 1352×616, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmif1hthv-GM3%20-%20Expressive%20-%20Accessibility%2002%20-%20v01.mp4?alt=media>

A ripple appears when a person taps on a list item to select it

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Cursor

When hovered, the [hover](../foundations/interaction/states.md#applying-states) state provides a visual cue that a list item is interactive.

<!-- m3-spec:cell {"share":1} -->

![A list with the second item visually altered while hovered over, with a cursor and darker fill.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmif1lpwx-03.png?alt=media>) — 656×616, `just m3-spec-images components/lists` → `.m3-spec-cache/images/components/lists/accessibility-2.png`

Cursor: Hover

<!-- m3-spec:cell {"share":1} -->

![Selected list item with cursor, colored fill, and checked box.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmif1n85t-04.png?alt=media>) — 656×616, `just m3-spec-images components/lists` → `.m3-spec-cache/images/components/lists/accessibility-3.png`

Cursor: Selected

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Keyboard & switch

When a person tabs to a single-action list, a focus indicator appears, providing a visual cue that the first list item is now [focused](../foundations/interaction/states.md#applying-states) and action can be taken.

When a person interacts with the focused list item via **Space** or **Enter**, the action is performed.

<!-- m3-spec:cell {"share":2} -->

Video: A focus indicator appears on the first item of a 3-item list, which is then selected. — 1352×616, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmif1rzoz-GM3%20-%20Expressive%20-%20Accessibility%2005%20-%20v01%20with%20Keyboards.mp4?alt=media>

**Tab** key navigates to the list. **Space** or **Enter** keys activate items.

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Swipe

List items that can be swiped should include alternative ways to access hidden actions, such as a **more** icon.  
Swipe alternatives can be:

- Single tap
- Double tap
- Long press
- Other single-point interactions

<!-- m3-spec:cell {"share":2} -->

![A list item has a “more” button selected to reveal additional actions.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmshqfb4p-07-key04.png?alt=media>) — 1352×850, `just m3-spec-images components/lists` → `.m3-spec-cache/images/components/lists/accessibility-4.png`

List items can reveal more actions from swiping or using an accessible secondary action such as a double tap

<!-- /m3-spec:row -->

### Focus

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Single-action lists

The first element in a list should always receive focus, unless the list has a selected element. In that case, focus should go to the selected list item instead.  
After an element is [focused](../foundations/interaction/states.md#applying-states), a person should be able to navigate within the list using arrow keys.

<!-- m3-spec:cell {"share":1} -->

![The first list item is automatically focused.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmif1yik5-08.png?alt=media>) — 656×752, `just m3-spec-images components/lists` → `.m3-spec-cache/images/components/lists/accessibility-5.png`

**Tab** key focuses on the first item or the selected item

<!-- m3-spec:cell {"share":1} -->

![A second list item focused using an arrow key.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmif1z0du-09.png?alt=media>) — 656×752, `just m3-spec-images components/lists` → `.m3-spec-cache/images/components/lists/accessibility-6.png`

**Arrow** keys navigate up and down through list items

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

All list items must be able to be activated using the **Space** or **Enter** key.  
[More on single-action lists](lists.md#guidelines)

<!-- m3-spec:cell {"share":2} -->

![List item with focus indicator and filled checkbox, selected using the Space or Enter key.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmif21ldt-10.png?alt=media>) — 1352×752, `just m3-spec-images components/lists` → `.m3-spec-cache/images/components/lists/accessibility-7.png`

**Space** or **Enter** keys activate an element in a list

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Multi-action lists

Multi-action list items contain a primary action and at least one secondary action.  
The list item as a whole isn't selectable; only the individual actions are.

A person should be able to use a keyboard to:

- **Tab** to the list item, which focuses the first element
- Move between between all focusable elements in the list using the arrow keys
- Activate a focused element using **Space** or **Enter**

[More on multi-action lists](lists.md#guidelines)

<!-- m3-spec:cell {"share":1} -->

![The first element in a multi-action list is focused automatically.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmi8um9bl-11-VQA.png?alt=media>) — 656×752, `just m3-spec-images components/lists` → `.m3-spec-cache/images/components/lists/accessibility-8.png`

**Tab** brings the focus to the first action

<!-- m3-spec:cell {"share":1} -->

![The list action, a bookmark, is focused using the Down or Right arrow.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmi8uomf0-12-VQA.png?alt=media>) — 656×752, `just m3-spec-images components/lists` → `.m3-spec-cache/images/components/lists/accessibility-9.png`

**Down** and **Right** arrow keys move focus to the next action of the list item, or to the first action in the next item

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![A trailing bookmark icon is focused in the second list item.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmi8uwmgu-13-VQA.png?alt=media>) — 656×752, `just m3-spec-images components/lists` → `.m3-spec-cache/images/components/lists/accessibility-10.png`

**Up** and **Left** arrow keys move focus to the previous action of the list item

<!-- m3-spec:cell {"share":1} -->

![Label text and supporting text of the second list item is in focus using the Up or Left arrow.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmi8v0dqs-14-VQA.png?alt=media>) — 656×752, `just m3-spec-images components/lists` → `.m3-spec-cache/images/components/lists/accessibility-11.png`

If the focus is on a list item’s first action, the **Up** and **Left** arrows move focus back to the last action of the previous item

<!-- m3-spec:cell {"share":1} -->

![The Space or Enter key activates an overflow menu on a list item.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmi8v14y1-15-VQA.png?alt=media>) — 656×752, `just m3-spec-images components/lists` → `.m3-spec-cache/images/components/lists/accessibility-12.png`

The **Space** or **Enter** key activates a selected action in a list

<!-- /m3-spec:row -->

### Keyboard navigation

| **Keys** | **Actions** |
| --- | --- |
| **Tab** | To move focus to the first list item, last list item, or outside of the list component |
| Down and right arrow keys | Moves to the next element in the list; if the focused element is the last in the list, it wraps back to the top of the list |
| Up and left arrow keys | Moves to the previous element in the list; if the focused element is the first in the list, it wraps back to the bottom of the list |
| **Space** or **Enter** | To select a list item not yet selected |

### Labeling elements

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

[Accessibility](../foundations/overview.md#principles) labels are used with assistive devices like screen readers.

The accessibility label for a list item is typically the same as the **label text** and **supporting text**.

Some labels, roles, and states are [dependent on platform](lists.md#accessibility).

<!-- m3-spec:cell {"share":2} -->

![List item selected to show label of “Bread, sourdough or wheat”.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmif3ecf9-16.png?alt=media>) — 1212×616, `just m3-spec-images components/lists` → `.m3-spec-cache/images/components/lists/accessibility-13.png`

A list item’s **label text** and **supporting text** is used for its accessibility label

<!-- /m3-spec:row -->

#### Platform-specific labels

##### Single-select lists

| **Trait** | **Web** | **Android Views (MDC-Android)** | **Jetpack Compose** |
| --- | --- | --- | --- |
| Aria label | Container label: Should describe selection type<br>List item: Should match the visible label text | List item: Should match the visible label text | List item: Should match the visible label text |
| Role | Container: List box List item: Option | List item: Radio button | List item: Radio button |
| State | Selected or Not-selected | Checked or Not-checked | Checked or Not-checked |

##### Multi-select lists

| **Trait** | **Web** | **Android Views (MDC-Android)** | **Jetpack Compose** |
| --- | --- | --- | --- |
| Aria label | Container label: Should describe selection type<br>List item: Should match the visible label text | List item: Should match the visible label text | List item: Should match the visible label text |
| Role | Container: List box List item: Option | List item: Checkbox | List item: Checkbox |
| State | Selected or Not-selected | Checked or Not-checked | Checked or Not-checked |

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

On web, a list container’s accessibility label describes the type of selection that can be made, and the role is **List box**.

<!-- m3-spec:cell {"share":2} -->

![A list container is selected, showing a label of “Select either bread, pita, or rice” and role of “List box.”](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmi8wfvkj-17.png?alt=media>) — 1212×616, `just m3-spec-images components/lists` → `.m3-spec-cache/images/components/lists/accessibility-14.png`

On web, a list container’s role is **List box**

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

On Jetpack Compose, the role applies to the list item as a whole.

If a list isn't selectable, the label text is read out without a role.

<!-- m3-spec:cell {"share":2} -->

![A selected list item shows a label of “Bread, sourdough, or wheat” and role of “Checkbox.”](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmi8wgxsf-18.png?alt=media>) — 1212×616, `just m3-spec-images components/lists` → `.m3-spec-cache/images/components/lists/accessibility-15.png`

When selectable, the role **Checkbox** applies to the entire list item on Jetpack Compose

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

On Android Views (MDC-Android), components contained within the list should be labeled according to that component’s specific guidelines:

- [Checkbox](checkbox.md#accessibility)
- [Radio button](radio-button.md#accessibility)

<!-- m3-spec:cell {"share":2} -->

![Checkbox of a selected list item shows label of “Bread, sourdough or wheat” and role of “Checkbox.”](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmif3mprn-19.png?alt=media>) — 1212×616, `just m3-spec-images components/lists` → `.m3-spec-cache/images/components/lists/accessibility-16.png`

On Android Views (MDC-Android), the accessibility label and role are applied to the interactive component by default

<!-- /m3-spec:row -->
