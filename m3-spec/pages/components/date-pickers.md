# Date pickers

This is a copy. The official page wins wherever this copy differs. Official pages:

- Overview: <https://m3.material.io/components/date-pickers/overview>
- Specs: <https://m3.material.io/components/date-pickers/specs>
- Guidelines: <https://m3.material.io/components/date-pickers/guidelines>
- Accessibility: <https://m3.material.io/components/date-pickers/accessibility>

Material Design 3 content by Google LLC, from the official pages above, under CC BY 4.0 (<https://creativecommons.org/licenses/by/4.0/>). Modified: converted to Markdown, without the site's chrome, images and baseline content, and with token values from tproc's store at its release ⟨2026-12-01_23-50-07⟩. This project isn't affiliated with, sponsored by or endorsed by Google. Page release 2026-12-17_12-20-16, pulled on 2026-12-30.

## Overview

- Date pickers can display past, present, or future dates
- Three variants: [docked](date-pickers.md#guidelines), [modal](date-pickers.md#guidelines), [modal input](date-pickers.md#guidelines)
- Clearly indicate important dates, such as current and selected days
- Follow common patterns, like a calendar view

![3 variants of date pickers side-by-side. The docked date picker has an outlined text field above a calendar view. The modal date picker allows people to select a date from a calendar view. The modal date input lets someone type in a date.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmd5mxu7o-01.png?alt=media>) — 2048×752, `just m3-spec-images components/date-pickers` → `.m3-spec-cache/images/components/date-pickers/overview-1.png`

1. Docked date picker
2. Modal date picker
3. Modal date input

### Availability & resources

The status of this component on each platform is on the official page: <https://m3.material.io/components/date-pickers/overview>.

### Differences from M2

- Typography and spacing: Titles and labels are larger and have increased spacing to accommodate 48dp target size
- Color: New color mappings and compatibility with [dynamic color](../styles/color/dynamic.md#choosing-a-source)
- Variants: The three variants of date pickers have been renamed to not be device-dependent. The former desktop date picker is now known as the [docked date picker](date-pickers.md#guidelines). The former mobile date picker and date input are now known as [modal date picker](date-pickers.md#overview) and [modal date input](date-pickers.md#overview) to reinforce that the user must take an action.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Old version of a date picker with a white background and shadows.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fle4qmou9-1P-datepicker_whatsnew_1.png?alt=media>) — 1004×1250, `just m3-spec-images components/date-pickers` → `.m3-spec-cache/images/components/date-pickers/overview-2.png`

M2: Date pickers had a drop shadow and different color mappings

<!-- m3-spec:cell {"share":1} -->

![New version of date picker with a colorful background, rounded corners, and no shadows.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmd5mtxw0-03.png?alt=media>) — size not given, `just m3-spec-images components/date-pickers` → `.m3-spec-cache/images/components/date-pickers/overview-3.png`

M3: Date pickers have larger typography, no shadow, and new color mappings compatible with dynamic color

<!-- /m3-spec:row -->

## Specs

### Tokens & specs

Select a component variant below to see its elements, attributes, [tokens](../foundations/design-tokens.md#overview), and their values.

<!-- m3-spec:tokens {"type":"TOKEN_TABLE","componentId":"01c5310367774eb8","sets":["Date picker - Docked","Date picker - Modal","Date picker - Modal input"]} -->
Token values from tproc's store at release 2026-12-01_23-50-07, in the rendered context.

**Date picker - Docked** (`md.comp.date-picker.docked`)

| Token | Value |
| --- | --- |
| `md.comp.date-picker.docked.date.unselected.outside-month.label-text.opacity` | 0.38 |
| `md.comp.date-picker.docked.menu.list-item.label-text.font` | md.sys.typescale.body-large.font |
| `md.comp.date-picker.docked.menu-button.label-text.line-height` | md.sys.typescale.label-large.line-height |
| `md.comp.date-picker.docked.menu-button.label-text.tracking` | md.sys.typescale.label-large.tracking |
| `md.comp.date-picker.docked.menu-button.label-text.color` | md.sys.color.on-surface-variant |
| `md.comp.date-picker.docked.menu-button.label-text.type` | font-name: md.comp.date-picker.docked.menu-button.label-text.font; font-weight: md.comp.date-picker.docked.menu-button.label-text.weight; font-size: md.comp.date-picker.docked.menu-button.label-text.size; font-tracking: md.comp.date-picker.docked.menu-button.label-text.tracking; line-height: md.comp.date-picker.docked.menu-button.label-text.line-height |
| `md.comp.date-picker.docked.menu-button.label-text.font` | md.sys.typescale.label-large.font |
| `md.comp.date-picker.docked.menu-button.label-text.weight` | md.sys.typescale.label-large.weight |
| `md.comp.date-picker.docked.menu-button.label-text.size` | md.sys.typescale.label-large.size |
| `md.comp.date-picker.docked.date.today.label-text.color` | md.sys.color.primary |
| `md.comp.date-picker.docked.date.selected.label-text.color` | md.sys.color.on-primary |
| `md.comp.date-picker.docked.menu.list-item.label-text.type` | font-name: md.comp.date-picker.docked.menu.list-item.label-text.font; font-weight: md.comp.date-picker.docked.menu.list-item.label-text.weight; font-size: md.comp.date-picker.docked.menu.list-item.label-text.size; font-tracking: md.comp.date-picker.docked.menu.list-item.label-text.tracking; line-height: md.comp.date-picker.docked.menu.list-item.label-text.line-height |
| `md.comp.date-picker.docked.menu.list-item.label-text.weight` | md.sys.typescale.body-large.weight |
| `md.comp.date-picker.docked.menu.list-item.label-text.size` | md.sys.typescale.body-large.size |
| `md.comp.date-picker.docked.menu.list-item.label-text.line-height` | md.sys.typescale.body-large.line-height |
| `md.comp.date-picker.docked.menu.list-item.label-text.tracking` | md.sys.typescale.body-large.tracking |
| `md.comp.date-picker.docked.menu.list-item.label-text.color` | md.sys.color.on-surface |
| `md.comp.date-picker.docked.date.unselected.label-text.color` | md.sys.color.on-surface |
| `md.comp.date-picker.docked.date.label-text.size` | md.sys.typescale.body-large.size |
| `md.comp.date-picker.docked.date.label-text.type` | font-name: md.comp.date-picker.docked.date.label-text.font; font-weight: md.comp.date-picker.docked.date.label-text.weight; font-size: md.comp.date-picker.docked.date.label-text.size; font-tracking: md.comp.date-picker.docked.date.label-text.tracking; line-height: md.comp.date-picker.docked.date.label-text.line-height |
| `md.comp.date-picker.docked.date.label-text.font` | md.sys.typescale.body-large.font |
| `md.comp.date-picker.docked.date.label-text.weight` | md.sys.typescale.body-large.weight |
| `md.comp.date-picker.docked.date.label-text.line-height` | md.sys.typescale.body-large.line-height |
| `md.comp.date-picker.docked.date.label-text.tracking` | md.sys.typescale.body-large.tracking |
| `md.comp.date-picker.docked.date.unselected.outside-month.label-text.color` | md.sys.color.on-surface |
| `md.comp.date-picker.docked.date.container.height` | 48px |
| `md.comp.date-picker.docked.menu.list-item.container.height` | 48px |
| `md.comp.date-picker.docked.menu-button.container.height` | 40px |
| `md.comp.date-picker.docked.menu.list-item.selected.leading-icon.size` | 24px |
| `md.comp.date-picker.docked.date.state-layer.height` | 40px |
| `md.comp.date-picker.docked.date.state-layer.width` | 40px |
| `md.comp.date-picker.docked.date.container.width` | 48px |
| `md.comp.date-picker.docked.header.height` | 64px |
| `md.comp.date-picker.docked.container.height` | 456px |
| `md.comp.date-picker.docked.container.width` | 360px |
| `md.comp.date-picker.docked.menu.list-item.selected.pressed.leading-icon.color` | md.sys.color.on-surface-variant |
| `md.comp.date-picker.docked.menu.list-item.pressed.label-text.color` | md.sys.color.on-surface |
| `md.comp.date-picker.docked.menu.list-item.pressed.state-layer.opacity` | md.sys.state.pressed.state-layer-opacity |
| `md.comp.date-picker.docked.menu.list-item.pressed.state-layer.color` | md.sys.color.on-surface |
| `md.comp.date-picker.docked.menu-button.pressed.icon.color` | md.sys.color.on-surface-variant |
| `md.comp.date-picker.docked.menu-button.pressed.label-text.color` | md.sys.color.on-surface-variant |
| `md.comp.date-picker.docked.menu-button.pressed.state-layer.opacity` | md.sys.state.pressed.state-layer-opacity |
| `md.comp.date-picker.docked.menu-button.pressed.state-layer.color` | md.sys.color.on-surface-variant |
| `md.comp.date-picker.docked.date.pressed.state-layer.opacity` | md.sys.state.pressed.state-layer-opacity |
| `md.comp.date-picker.docked.date.today.pressed.state-layer.color` | md.sys.color.primary |
| `md.comp.date-picker.docked.date.selected.pressed.state-layer.color` | md.sys.color.on-primary |
| `md.comp.date-picker.docked.date.unselected.pressed.state-layer.color` | md.sys.color.on-surface-variant |
| `md.comp.date-picker.docked.menu.list-item.selected.focus.leading-icon.color` | md.sys.color.on-surface-variant |
| `md.comp.date-picker.docked.menu.list-item.focus.label-text.color` | md.sys.color.on-surface |
| `md.comp.date-picker.docked.menu.list-item.focus.state-layer.opacity` | md.sys.state.focus.state-layer-opacity |
| `md.comp.date-picker.docked.menu.list-item.focus.state-layer.color` | md.sys.color.on-surface |
| `md.comp.date-picker.docked.menu-button.focus.icon.color` | md.sys.color.on-surface-variant |
| `md.comp.date-picker.docked.menu-button.focus.label-text.color` | md.sys.color.on-surface-variant |
| `md.comp.date-picker.docked.menu-button.focus.state-layer.opacity` | md.sys.state.focus.state-layer-opacity |
| `md.comp.date-picker.docked.menu-button.focus.state-layer.color` | md.sys.color.on-surface-variant |
| `md.comp.date-picker.docked.date.focus.state-layer.opacity` | md.sys.state.focus.state-layer-opacity |
| `md.comp.date-picker.docked.date.today.focus.state-layer.color` | md.sys.color.primary |
| `md.comp.date-picker.docked.date.selected.focus.state-layer.color` | md.sys.color.on-primary |
| `md.comp.date-picker.docked.date.unselected.focus.state-layer.color` | md.sys.color.on-surface-variant |
| `md.comp.date-picker.docked.menu.list-item.selected.hover.leading-icon.color` | md.sys.color.on-surface-variant |
| `md.comp.date-picker.docked.menu.list-item.hover.label-text.color` | md.sys.color.on-surface |
| `md.comp.date-picker.docked.menu.list-item.hover.state-layer.opacity` | md.sys.state.hover.state-layer-opacity |
| `md.comp.date-picker.docked.menu.list-item.hover.state-layer.color` | md.sys.color.on-surface |
| `md.comp.date-picker.docked.menu-button.hover.icon.color` | md.sys.color.on-surface-variant |
| `md.comp.date-picker.docked.menu-button.hover.label-text.color` | md.sys.color.on-surface-variant |
| `md.comp.date-picker.docked.menu-button.hover.state-layer.opacity` | md.sys.state.hover.state-layer-opacity |
| `md.comp.date-picker.docked.menu-button.hover.state-layer.color` | md.sys.color.on-surface-variant |
| `md.comp.date-picker.docked.date.hover.state-layer.opacity` | md.sys.state.hover.state-layer-opacity |
| `md.comp.date-picker.docked.date.today.hover.state-layer.color` | md.sys.color.primary |
| `md.comp.date-picker.docked.date.selected.hover.state-layer.color` | md.sys.color.on-primary |
| `md.comp.date-picker.docked.date.unselected.hover.state-layer.color` | md.sys.color.on-surface-variant |
| `md.comp.date-picker.docked.menu-button.disabled.icon.opacity` | 0.38 |
| `md.comp.date-picker.docked.menu-button.disabled.icon.color` | md.sys.color.on-surface |
| `md.comp.date-picker.docked.menu-button.disabled.label-text.opacity` | 0.38 |
| `md.comp.date-picker.docked.menu-button.disabled.label-text.color` | md.sys.color.on-surface |
| `md.comp.date-picker.docked.menu.list-item.selected.leading-icon.color` | md.sys.color.on-surface |
| `md.comp.date-picker.docked.menu.list-item.selected.container.color` | md.sys.color.surface-variant |
| `md.comp.date-picker.docked.menu-button.icon.size` | 18px |
| `md.comp.date-picker.docked.menu-button.icon.color` | md.sys.color.on-surface-variant |
| `md.comp.date-picker.docked.menu-button.container.shape` | md.sys.shape.corner.full |
| `md.comp.date-picker.docked.date.selected.container.color` | md.sys.color.primary |
| `md.comp.date-picker.docked.date.today.container.outline.width` | 1px |
| `md.comp.date-picker.docked.date.today.container.outline.color` | md.sys.color.primary |
| `md.comp.date-picker.docked.date.state-layer.shape` | md.sys.shape.corner.full |
| `md.comp.date-picker.docked.date.container.shape` | md.sys.shape.corner.full |
| `md.comp.date-picker.docked.weekdays.label-text.type` | font-name: md.comp.date-picker.docked.weekdays.label-text.font; font-weight: md.comp.date-picker.docked.weekdays.label-text.weight; font-size: md.comp.date-picker.docked.weekdays.label-text.size; font-tracking: md.comp.date-picker.docked.weekdays.label-text.tracking; line-height: md.comp.date-picker.docked.weekdays.label-text.line-height |
| `md.comp.date-picker.docked.weekdays.label-text.font` | md.sys.typescale.body-large.font |
| `md.comp.date-picker.docked.weekdays.label-text.weight` | md.sys.typescale.body-large.weight |
| `md.comp.date-picker.docked.weekdays.label-text.size` | md.sys.typescale.body-large.size |
| `md.comp.date-picker.docked.weekdays.label-text.line-height` | md.sys.typescale.body-large.line-height |
| `md.comp.date-picker.docked.weekdays.label-text.tracking` | md.sys.typescale.body-large.tracking |
| `md.comp.date-picker.docked.weekdays.label-text.color` | md.sys.color.on-surface |
| `md.comp.date-picker.docked.container.shape` | md.sys.shape.corner.large |
| `md.comp.date-picker.docked.container.elevation` | md.sys.elevation.level3 |
| `md.comp.date-picker.docked.container.color` | md.sys.color.surface-container-high |

Left out of this table, deprecated: `md.comp.date-picker.docked.container.surface-tint-layer.color`.

**Date picker - Modal** (`md.comp.date-picker.modal`)

| Token | Value |
| --- | --- |
| `md.comp.date-picker.modal.range-selection.date.in-range.hover.state-layer.opacity` | md.sys.state.hover.state-layer-opacity |
| `md.comp.date-picker.modal.range-selection.date.in-range.focus.state-layer.opacity` | md.sys.state.focus.state-layer-opacity |
| `md.comp.date-picker.modal.range-selection.date.in-range.pressed.state-layer.opacity` | md.sys.state.pressed.state-layer-opacity |
| `md.comp.date-picker.modal.range-selection.active-indicator.container.height` | 40px |
| `md.comp.date-picker.modal.year-selection.year.state-layer.height` | 36px |
| `md.comp.date-picker.modal.year-selection.year.state-layer.width` | 72px |
| `md.comp.date-picker.modal.year-selection.year.container.height` | 36px |
| `md.comp.date-picker.modal.year-selection.year.container.width` | 72px |
| `md.comp.date-picker.modal.date.state-layer.height` | 40px |
| `md.comp.date-picker.modal.date.state-layer.width` | 40px |
| `md.comp.date-picker.modal.date.container.height` | 40px |
| `md.comp.date-picker.modal.date.container.width` | 40px |
| `md.comp.date-picker.modal.range-selection.header.container.height` | 128px |
| `md.comp.date-picker.modal.header.container.height` | 120px |
| `md.comp.date-picker.modal.header.container.width` | 360px |
| `md.comp.date-picker.modal.container.height` | 524px |
| `md.comp.date-picker.modal.container.width` | 360px |
| `md.comp.date-picker.modal.year-selection.year.pressed.state-layer.opacity` | md.sys.state.pressed.state-layer-opacity |
| `md.comp.date-picker.modal.year-selection.year.selected.pressed.state-layer.color` | md.sys.color.on-primary |
| `md.comp.date-picker.modal.year-selection.year.unselected.pressed.state-layer.color` | md.sys.color.on-surface-variant |
| `md.comp.date-picker.modal.range-selection.date.in-range.pressed.state-layer.color` | md.sys.color.on-primary-container |
| `md.comp.date-picker.modal.date.pressed.state-layer.opacity` | md.sys.state.pressed.state-layer-opacity |
| `md.comp.date-picker.modal.date.today.pressed.state-layer.color` | md.sys.color.primary |
| `md.comp.date-picker.modal.date.selected.pressed.state-layer.color` | md.sys.color.on-primary |
| `md.comp.date-picker.modal.date.unselected.pressed.state-layer.color` | md.sys.color.on-surface-variant |
| `md.comp.date-picker.modal.year-selection.year.focus.state-layer.opacity` | md.sys.state.focus.state-layer-opacity |
| `md.comp.date-picker.modal.year-selection.year.selected.focus.state-layer.color` | md.sys.color.on-primary |
| `md.comp.date-picker.modal.year-selection.year.unselected.focus.state-layer.color` | md.sys.color.on-surface-variant |
| `md.comp.date-picker.modal.range-selection.date.in-range.focus.state-layer.color` | md.sys.color.on-primary-container |
| `md.comp.date-picker.modal.date.focus.state-layer.opacity` | md.sys.state.focus.state-layer-opacity |
| `md.comp.date-picker.modal.date.today.focus.state-layer.color` | md.sys.color.primary |
| `md.comp.date-picker.modal.date.selected.focus.state-layer.color` | md.sys.color.on-primary |
| `md.comp.date-picker.modal.date.unselected.focus.state-layer.color` | md.sys.color.on-surface-variant |
| `md.comp.date-picker.modal.year-selection.year.hover.state-layer.opacity` | md.sys.state.hover.state-layer-opacity |
| `md.comp.date-picker.modal.year-selection.year.selected.hover.state-layer.color` | md.sys.color.on-primary |
| `md.comp.date-picker.modal.year-selection.year.unselected.hover.state-layer.color` | md.sys.color.on-surface-variant |
| `md.comp.date-picker.modal.range-selection.date.in-range.hover.state-layer.color` | md.sys.color.on-primary-container |
| `md.comp.date-picker.modal.date.hover.state-layer.opacity` | md.sys.state.hover.state-layer-opacity |
| `md.comp.date-picker.modal.date.today.hover.state-layer.color` | md.sys.color.primary |
| `md.comp.date-picker.modal.date.selected.hover.state-layer.color` | md.sys.color.on-primary |
| `md.comp.date-picker.modal.date.unselected.hover.state-layer.color` | md.sys.color.on-surface-variant |
| `md.comp.date-picker.modal.year-selection.year.state-layer.shape` | md.sys.shape.corner.full |
| `md.comp.date-picker.modal.year-selection.year.unselected.label-text.color` | md.sys.color.on-surface-variant |
| `md.comp.date-picker.modal.year-selection.year.selected.label-text.color` | md.sys.color.on-primary |
| `md.comp.date-picker.modal.year-selection.year.selected.container.color` | md.sys.color.primary |
| `md.comp.date-picker.modal.year-selection.year.label-text.type` | font-name: md.comp.date-picker.modal.year-selection.year.label-text.font; font-weight: md.comp.date-picker.modal.year-selection.year.label-text.weight; font-size: md.comp.date-picker.modal.year-selection.year.label-text.size; font-tracking: md.comp.date-picker.modal.year-selection.year.label-text.tracking; line-height: md.comp.date-picker.modal.year-selection.year.label-text.line-height |
| `md.comp.date-picker.modal.year-selection.year.label-text.font` | md.sys.typescale.body-large.font |
| `md.comp.date-picker.modal.year-selection.year.label-text.weight` | md.sys.typescale.body-large.weight |
| `md.comp.date-picker.modal.year-selection.year.label-text.size` | md.sys.typescale.body-large.size |
| `md.comp.date-picker.modal.year-selection.year.label-text.line-height` | md.sys.typescale.body-large.line-height |
| `md.comp.date-picker.modal.year-selection.year.label-text.tracking` | md.sys.typescale.body-large.tracking |
| `md.comp.date-picker.modal.range-selection.month.subhead.type` | font-name: md.comp.date-picker.modal.range-selection.month.subhead.font; font-weight: md.comp.date-picker.modal.range-selection.month.subhead.weight; font-size: md.comp.date-picker.modal.range-selection.month.subhead.size; font-tracking: md.comp.date-picker.modal.range-selection.month.subhead.tracking; line-height: md.comp.date-picker.modal.range-selection.month.subhead.line-height |
| `md.comp.date-picker.modal.range-selection.month.subhead.font` | md.sys.typescale.title-small.font |
| `md.comp.date-picker.modal.range-selection.month.subhead.weight` | md.sys.typescale.title-small.weight |
| `md.comp.date-picker.modal.range-selection.month.subhead.size` | md.sys.typescale.title-small.size |
| `md.comp.date-picker.modal.range-selection.month.subhead.line-height` | md.sys.typescale.title-small.line-height |
| `md.comp.date-picker.modal.range-selection.month.subhead.tracking` | md.sys.typescale.title-small.tracking |
| `md.comp.date-picker.modal.range-selection.month.subhead.color` | md.sys.color.on-surface-variant |
| `md.comp.date-picker.modal.range-selection.active-indicator.container.shape` | md.sys.shape.corner.full |
| `md.comp.date-picker.modal.range-selection.active-indicator.container.color` | md.sys.color.secondary-container |
| `md.comp.date-picker.modal.range-selection.date.in-range.label-text.color` | md.sys.color.on-secondary-container |
| `md.comp.date-picker.modal.date.selected.container.color` | md.sys.color.primary |
| `md.comp.date-picker.modal.date.selected.label-text.color` | md.sys.color.on-primary |
| `md.comp.date-picker.modal.date.today.container.outline.width` | 1px |
| `md.comp.date-picker.modal.date.today.container.outline.color` | md.sys.color.primary |
| `md.comp.date-picker.modal.date.today.label-text.color` | md.sys.color.primary |
| `md.comp.date-picker.modal.date.unselected.label-text.color` | md.sys.color.on-surface |
| `md.comp.date-picker.modal.date.label-text.type` | font-name: md.comp.date-picker.modal.date.label-text.font; font-weight: md.comp.date-picker.modal.date.label-text.weight; font-size: md.comp.date-picker.modal.date.label-text.size; font-tracking: md.comp.date-picker.modal.date.label-text.tracking; line-height: md.comp.date-picker.modal.date.label-text.line-height |
| `md.comp.date-picker.modal.date.label-text.font` | md.sys.typescale.body-large.font |
| `md.comp.date-picker.modal.date.label-text.weight` | md.sys.typescale.body-large.weight |
| `md.comp.date-picker.modal.date.label-text.size` | md.sys.typescale.body-large.size |
| `md.comp.date-picker.modal.date.label-text.line-height` | md.sys.typescale.body-large.line-height |
| `md.comp.date-picker.modal.date.label-text.tracking` | md.sys.typescale.body-large.tracking |
| `md.comp.date-picker.modal.date.state-layer.shape` | md.sys.shape.corner.full |
| `md.comp.date-picker.modal.date.container.shape` | md.sys.shape.corner.full |
| `md.comp.date-picker.modal.weekdays.label-text.type` | font-name: md.comp.date-picker.modal.weekdays.label-text.font; font-weight: md.comp.date-picker.modal.weekdays.label-text.weight; font-size: md.comp.date-picker.modal.weekdays.label-text.size; font-tracking: md.comp.date-picker.modal.weekdays.label-text.tracking; line-height: md.comp.date-picker.modal.weekdays.label-text.line-height |
| `md.comp.date-picker.modal.weekdays.label-text.font` | md.sys.typescale.body-large.font |
| `md.comp.date-picker.modal.weekdays.label-text.weight` | md.sys.typescale.body-large.weight |
| `md.comp.date-picker.modal.weekdays.label-text.size` | md.sys.typescale.body-large.size |
| `md.comp.date-picker.modal.weekdays.label-text.line-height` | md.sys.typescale.body-large.line-height |
| `md.comp.date-picker.modal.weekdays.label-text.tracking` | md.sys.typescale.body-large.tracking |
| `md.comp.date-picker.modal.weekdays.label-text.color` | md.sys.color.on-surface |
| `md.comp.date-picker.modal.range-selection.header.headline.type` | font-name: md.comp.date-picker.modal.range-selection.header.headline.font; font-weight: md.comp.date-picker.modal.range-selection.header.headline.weight; font-size: md.comp.date-picker.modal.range-selection.header.headline.size; font-tracking: md.comp.date-picker.modal.range-selection.header.headline.tracking; line-height: md.comp.date-picker.modal.range-selection.header.headline.line-height |
| `md.comp.date-picker.modal.range-selection.header.headline.font` | md.sys.typescale.title-large.font |
| `md.comp.date-picker.modal.range-selection.header.headline.weight` | md.sys.typescale.title-large.weight |
| `md.comp.date-picker.modal.range-selection.header.headline.size` | md.sys.typescale.title-large.size |
| `md.comp.date-picker.modal.range-selection.header.headline.line-height` | md.sys.typescale.title-large.line-height |
| `md.comp.date-picker.modal.range-selection.header.headline.tracking` | md.sys.typescale.title-large.tracking |
| `md.comp.date-picker.modal.header.headline.type` | font-name: md.comp.date-picker.modal.header.headline.font; font-weight: md.comp.date-picker.modal.header.headline.weight; font-size: md.comp.date-picker.modal.header.headline.size; font-tracking: md.comp.date-picker.modal.header.headline.tracking; line-height: md.comp.date-picker.modal.header.headline.line-height |
| `md.comp.date-picker.modal.header.headline.font` | md.sys.typescale.headline-large.font |
| `md.comp.date-picker.modal.header.headline.weight` | md.sys.typescale.headline-large.weight |
| `md.comp.date-picker.modal.header.headline.size` | md.sys.typescale.headline-large.size |
| `md.comp.date-picker.modal.header.headline.line-height` | md.sys.typescale.headline-large.line-height |
| `md.comp.date-picker.modal.header.headline.tracking` | md.sys.typescale.headline-large.tracking |
| `md.comp.date-picker.modal.header.headline.color` | md.sys.color.on-surface-variant |
| `md.comp.date-picker.modal.header.supporting-text.type` | font-name: md.comp.date-picker.modal.header.supporting-text.font; font-weight: md.comp.date-picker.modal.header.supporting-text.weight; font-size: md.comp.date-picker.modal.header.supporting-text.size; font-tracking: md.comp.date-picker.modal.header.supporting-text.tracking; line-height: md.comp.date-picker.modal.header.supporting-text.line-height |
| `md.comp.date-picker.modal.header.supporting-text.font` | md.sys.typescale.label-large.font |
| `md.comp.date-picker.modal.header.supporting-text.weight` | md.sys.typescale.label-large.weight |
| `md.comp.date-picker.modal.header.supporting-text.size` | md.sys.typescale.label-large.size |
| `md.comp.date-picker.modal.header.supporting-text.line-height` | md.sys.typescale.label-large.line-height |
| `md.comp.date-picker.modal.header.supporting-text.tracking` | md.sys.typescale.label-large.tracking |
| `md.comp.date-picker.modal.header.supporting-text.color` | md.sys.color.on-surface-variant |
| `md.comp.date-picker.modal.range-selection.container.shape` | md.sys.shape.corner.none |
| `md.comp.date-picker.modal.range-selection.container.elevation` | md.sys.elevation.level0 |
| `md.comp.date-picker.modal.container.shape` | md.sys.shape.corner.extra-large |
| `md.comp.date-picker.modal.container.elevation` | md.sys.elevation.level3 |
| `md.comp.date-picker.modal.container.color` | md.sys.color.surface-container-high |

Left out of this table, deprecated: `md.comp.date-picker.modal.container.surface-tint-layer.color`, `md.comp.date-picker.modal.range-selection.date.in-range.hover.state-layer.opcaity`, `md.comp.date-picker.modal.range-selection.date.in-range.focus.state-layer.opcaity`, `md.comp.date-picker.modal.range-selection.date.in-range.pressed.state-layer.opcaity`.

**Date picker - Modal input** (`md.comp.date-input.modal`)

| Token | Value |
| --- | --- |
| `md.comp.date-input.modal.header.container.height` | 120px |
| `md.comp.date-input.modal.header.container.width` | 328px |
| `md.comp.date-input.modal.container.height` | 512px |
| `md.comp.date-input.modal.container.width` | 328px |
| `md.comp.date-input.modal.header.headline.type` | font-name: md.comp.date-input.modal.header.headline.font; font-weight: md.comp.date-input.modal.header.headline.weight; font-size: md.comp.date-input.modal.header.headline.size; font-tracking: md.comp.date-input.modal.header.headline.tracking; line-height: md.comp.date-input.modal.header.headline.line-height |
| `md.comp.date-input.modal.header.headline.font` | md.sys.typescale.headline-large.font |
| `md.comp.date-input.modal.header.headline.weight` | md.sys.typescale.headline-large.weight |
| `md.comp.date-input.modal.header.headline.size` | md.sys.typescale.headline-large.size |
| `md.comp.date-input.modal.header.headline.line-height` | md.sys.typescale.headline-large.line-height |
| `md.comp.date-input.modal.header.headline.tracking` | md.sys.typescale.headline-large.tracking |
| `md.comp.date-input.modal.header.headline.color` | md.sys.color.on-surface-variant |
| `md.comp.date-input.modal.header.supporting-text.type` | font-name: md.comp.date-input.modal.header.supporting-text.font; font-weight: md.comp.date-input.modal.header.supporting-text.weight; font-size: md.comp.date-input.modal.header.supporting-text.size; font-tracking: md.comp.date-input.modal.header.supporting-text.tracking; line-height: md.comp.date-input.modal.header.supporting-text.line-height |
| `md.comp.date-input.modal.header.supporting-text.font` | md.sys.typescale.label-large.font |
| `md.comp.date-input.modal.header.supporting-text.weight` | md.sys.typescale.label-large.weight |
| `md.comp.date-input.modal.header.supporting-text.size` | md.sys.typescale.label-large.size |
| `md.comp.date-input.modal.header.supporting-text.line-height` | md.sys.typescale.label-large.line-height |
| `md.comp.date-input.modal.header.supporting-text.tracking` | md.sys.typescale.label-large.tracking |
| `md.comp.date-input.modal.header.supporting-text.color` | md.sys.color.on-surface-variant |
| `md.comp.date-input.modal.container.shape` | md.sys.shape.corner.extra-large |
| `md.comp.date-input.modal.container.elevation` | md.sys.elevation.level3 |
| `md.comp.date-input.modal.container.color` | md.sys.color.surface-container-high |

Left out of this table, deprecated: `md.comp.date-input.modal.container.surface-tint-layer.color`.
<!-- /m3-spec:tokens -->

### Docked date picker

![Diagram indicating the 11 elements of a docked date picker.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fme6vnbm5-01-3P.png?alt=media>) — size not given, `just m3-spec-images components/date-pickers` → `.m3-spec-cache/images/components/date-pickers/specs-1.png`

1. Outlined text field
2. Menu button: Month selection
3. Menu button: Year selection
4. Icon button
5. Weekdays label text
6. Unselected date
7. Today’s date
8. Outside month date
9. Text buttons
10. Selected date
11. Container

![Diagram indicating 8 elements of a docked date picker with an open dropdown menu showing the months May to November.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fme6vo1av-02-3P.png?alt=media>) — size not given, `just m3-spec-images components/date-pickers` → `.m3-spec-cache/images/components/date-pickers/specs-2.png`

1. Outlined text field
2. Menu button: Month selection (pressed)
3. Menu button: Year selection (disabled)
4. Header
5. Menu
6. Selected list item
7. Unselected menu list item
8. Container

#### Docked date picker color

Color values are implemented through design tokens. For design, this means working with color values that correspond with tokens. For implementation, a color value will be a token that references a value. [Learn more about design tokens](../foundations/design-tokens.md#overview)

![11 color roles of a docked date picker in light and dark themes.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fme6vofa8-03-3P.png?alt=media>) — size not given, `just m3-spec-images components/date-pickers` → `.m3-spec-cache/images/components/date-pickers/specs-3.png`

Docked date picker color roles used for light and dark themes:

1. Primary
2. On surface variant
3. On surface variant
4. On surface
5. On surface
6. Primary
7. On surface variant
8. Primary
9. Surface container high
10. Primary
11. On primary

![7 color roles of a docked date picker menu in light and dark themes.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fme6vovcl-04-3P.png?alt=media>) — size not given, `just m3-spec-images components/date-pickers` → `.m3-spec-cache/images/components/date-pickers/specs-4.png`

Docked date picker menu color roles used for light and dark themes:

1. Primary
2. On surface variant
3. On surface
4. Outline variant
5. Surface container high
6. Surface variant
7. On surface

#### Docked date picker measurements

![Diagram of padding, size, and layout measurements.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmel11ou5-05-3P.png?alt=media>) — size not given, `just m3-spec-images components/date-pickers` → `.m3-spec-cache/images/components/date-pickers/specs-5.png`

Docked date picker padding and size measurements

![Diagram of padding, size, and layout measurements.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmel12gcl-06-3P.png?alt=media>) — size not given, `just m3-spec-images components/date-pickers` → `.m3-spec-cache/images/components/date-pickers/specs-6.png`

Docked date picker month menu padding and size measurements

#### Docked date picker configurations

![3 configurations of docked date picker.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fme6vrc28-07-3P.png?alt=media>) — size not given, `just m3-spec-images components/date-pickers` → `.m3-spec-cache/images/components/date-pickers/specs-7.png`

1. Day selection
2. Month selection
3. Year selection

### Modal date picker

![Diagram indicating the 13 elements of a modal date picker in the day selection view.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fme6vsstf-08-3P.png?alt=media>) — size not given, `just m3-spec-images components/date-pickers` → `.m3-spec-cache/images/components/date-pickers/specs-8.png`

1. Headline
2. Supporting text
3. Header
4. Container
5. Icon button
6. Icon buttons
7. Weekdays
8. Today’s date
9. Unselected date
10. Text buttons
11. Selected date
12. Menu button
13. Divider

![10 elements of a modal date picker menu.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fme6vtc2f-09-3P.png?alt=media>) — size not given, `just m3-spec-images components/date-pickers` → `.m3-spec-cache/images/components/date-pickers/specs-9.png`

1. Headline
2. Supporting text
3. Header
4. Container
5. Icon button
6. Unselected year
7. Selected year
8. Text buttons
9. Divider
10. Menu button

![Diagram indicating the 15 elements of a modal date picker when selecting a range of dates.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fme6vtxo6-10-3P.png?alt=media>) — size not given, `just m3-spec-images components/date-pickers` → `.m3-spec-cache/images/components/date-pickers/specs-10.png`

1. Headline
2. Supporting text
3. Icon button
4. Header
5. Text button
6. Icon button
7. Weekdays label text
8. Container
9. Today’s date
10. Unselected date
11. In-range active indicator
12. In-range date
13. Month subhead
14. Selected date
15. Divider

#### Modal date picker color

Color values are implemented through design tokens. For design, this means working with color values that correspond with tokens. For implementation, a color value will be a token that references a value. [Learn more about design tokens](../foundations/design-tokens.md#overview)

![12 color roles of a modal date picker day selection view.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fme6vuima-11-3P.png?alt=media>) — size not given, `just m3-spec-images components/date-pickers` → `.m3-spec-cache/images/components/date-pickers/specs-11.png`

Modal date picker color roles used for light and dark themes in a day selection menu:

1. On surface
2. On surface variant
3. Surface container high
4. On surface variant
5. On surface variant
6. On surface
7. Primary
8. On surface
9. Primary
10. Primary
11. On surface variant
12. Outline variant

![Diagram of 9 color roles of a modal date picker year selection view.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fme6vuwh7-12-3P.png?alt=media>) — size not given, `just m3-spec-images components/date-pickers` → `.m3-spec-cache/images/components/date-pickers/specs-12.png`

Modal date picker color roles used for light and dark themes in a year selection menu:

1. On surface
2. On surface variant
3. Surface container high
4. On surface variant
5. On surface variant
6. Primary
7. Primary
8. Outline variant
9. On surface variant

![Diagram of 14 color roles of a modal date picker when selecting a range of dates.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fme6vv9ft-13-3P.png?alt=media>) — size not given, `just m3-spec-images components/date-pickers` → `.m3-spec-cache/images/components/date-pickers/specs-13.png`

Modal date picker range selector color roles used for light and dark themes:

1. On surface
2. On surface variant
3. On surface variant
4. Surface container high
5. Primary
6. On surface variant
7. On surface
8. Primary
9. On surface
10. Secondary container
11. On secondary container
12. Outline variant
13. On surface variant
14. Primary

#### Modal date picker measurements

![Diagram of size and padding measurements in day selection view.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmel16bx5-14-3P.png?alt=media>) — size not given, `just m3-spec-images components/date-pickers` → `.m3-spec-cache/images/components/date-pickers/specs-14.png`

Modal date picker padding and size measurements

![Diagram of size and padding measurements in year selection view.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmel16puv-15-3P.png?alt=media>) — size not given, `just m3-spec-images components/date-pickers` → `.m3-spec-cache/images/components/date-pickers/specs-15.png`

Modal date picker year selector padding and size measurements

![Diagram of size and padding measurements when selecting a range of dates.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmel175wp-16-3P.png?alt=media>) — size not given, `just m3-spec-images components/date-pickers` → `.m3-spec-cache/images/components/date-pickers/specs-16.png`

Modal date picker date range selector padding and size measurements

#### Modal date picker configurations

![3 configurations of a modal date picker shown in dark mode.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fme6vxg0z-17-3P.png?alt=media>) — size not given, `just m3-spec-images components/date-pickers` → `.m3-spec-cache/images/components/date-pickers/specs-17.png`

1. Single date selection
2. Date range selection
3. Year selection

### Modal date input

![Diagram indicating the 8 elements of a modal date input.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fme6vxz7r-18-3P.png?alt=media>) — size not given, `just m3-spec-images components/date-pickers` → `.m3-spec-cache/images/components/date-pickers/specs-18.png`

1. Headline
2. Supporting text
3. Header
4. Container
5. Icon button
6. Outlined text field
7. Text buttons
8. Divider

#### Modal date input color

Color values are implemented through design tokens. For design, this means working with color values that correspond with tokens. For implementation, a color value will be a token that references a value. [Learn more about design tokens](../foundations/design-tokens.md#overview)

![Diagram indicating the 7 color roles of a modal date input.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fme6vyfrl-19-3P.png?alt=media>) — size not given, `just m3-spec-images components/date-pickers` → `.m3-spec-cache/images/components/date-pickers/specs-19.png`

Modal date input color roles used for light and dark themes:

1. On surface
2. On surface variant
3. Surface container high
4. On surface variant
5. Primary
6. Primary
7. Outline variant

#### Modal date input measurements

![Diagram of the padding and size measurements of a modal date input.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fme6vyzk0-20-3P.png?alt=media>) — size not given, `just m3-spec-images components/date-pickers` → `.m3-spec-cache/images/components/date-pickers/specs-20.png`

Modal date input padding and size measurements

#### Modal date input configurations

![2 configurations of modal date input.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fme6vzozd-21-3P.png?alt=media>) — size not given, `just m3-spec-images components/date-pickers` → `.m3-spec-cache/images/components/date-pickers/specs-21.png`

1. Single date input
2. Date range input

### Element states

![Diagram of 5 various states for date and year elements within date pickers.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fme6w02sb-22b-3P.png?alt=media>) — size not given, `just m3-spec-images components/date-pickers` → `.m3-spec-cache/images/components/date-pickers/specs-22.png`

States for date and year selection:

1. Default (enabled)
2. Disabled
3. Hovered
4. Focused
5. Pressed (ripple)

## Guidelines

![A date picker opens in a form UI.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmd5o0x3j-01.png?alt=media>) — 2048×1180, `just m3-spec-images components/date-pickers` → `.m3-spec-cache/images/components/date-pickers/guidelines-1.png`

Docked date picker on desktop

### Usage

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Date pickers let people select a date or range of dates. They should be suitable for the context in which they appear.

Date pickers can be embedded into:

1. [Dialogs](dialogs.md#overview) on compact [breakpoints](../foundations/layout/breakpoints.md) like mobile
2. [Text field](text-fields.md#overview) drop-downs on medium and [expanded breakpoints](../foundations/layout/breakpoints.md#expanded) like tablet and desktop

<!-- m3-spec:cell {"share":2} -->

![2 date picker variations: a dialog on mobile and a dropdown within a text field on desktop.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmd5sha07-02.png?alt=media>) — 1352×1076, `just m3-spec-images components/date-pickers` → `.m3-spec-cache/images/components/date-pickers/guidelines-2.png`

1. Date picker dialog on mobile
2. Date picker text field dropdown on desktop

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

There are three variants of date pickers:

1. Docked date picker
2. Modal date picker
3. Modal date input

<!-- m3-spec:cell {"share":2} -->

![A docked date picker component.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmd5si8zx-03.png?alt=media>) — size not given, `just m3-spec-images components/date-pickers` → `.m3-spec-cache/images/components/date-pickers/guidelines-3.png`

1. Docked date picker

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![A modal date picker component.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmd5sj3v5-04.png?alt=media>) — size not given, `just m3-spec-images components/date-pickers` → `.m3-spec-cache/images/components/date-pickers/guidelines-4.png`

2. Modal date picker

<!-- m3-spec:cell {"share":1} -->

![A modal date input component.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fme1yy2eb-05.png?alt=media>) — size not given, `just m3-spec-images components/date-pickers` → `.m3-spec-cache/images/components/date-pickers/guidelines-5.png`

3. Modal date input

<!-- /m3-spec:row -->

### Anatomy

#### Docked date picker

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![7 elements of a docked date picker.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmd5skthv-06.png?alt=media>) — size not given, `just m3-spec-images components/date-pickers` → `.m3-spec-cache/images/components/date-pickers/guidelines-6.png`

1. Text field
2. Menu button
3. Icon button
4. Label text
5. Menu
6. Text buttons
7. Container

<!-- m3-spec:cell {"share":1} -->

![3 elements of a docked date picker.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmd5slanf-07.png?alt=media>) — size not given, `just m3-spec-images components/date-pickers` → `.m3-spec-cache/images/components/date-pickers/guidelines-7.png`

1. Text field  
2. Menu button  
3. Menu

<!-- /m3-spec:row -->

#### Modal date picker

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![12 elements of a modal date picker.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmd5sma00-08.png?alt=media>) — size not given, `just m3-spec-images components/date-pickers` → `.m3-spec-cache/images/components/date-pickers/guidelines-8.png`

1. Headline
2. Supporting text
3. Container
4. Icon button
5. Previous/next month buttons
6. Day of week labels
7. Today’s date
8. Unselected date
9. Text buttons
10. Selected date
11. Menu button
12. Divider

<!-- m3-spec:cell {"share":1} -->

![9 elements of a modal date picker.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmd5smpl6-09.png?alt=media>) — size not given, `just m3-spec-images components/date-pickers` → `.m3-spec-cache/images/components/date-pickers/guidelines-9.png`

1. Headline
2. Supporting text
3. Container
4. Icon button
5. Unselected year
6. Selected year
7. Text buttons
8. Divider
9. Menu button

<!-- /m3-spec:row -->

#### Modal date input

![7 elements of a modal date input.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmd5sng56-10.png?alt=media>) — size not given, `just m3-spec-images components/date-pickers` → `.m3-spec-cache/images/components/date-pickers/guidelines-10.png`

1. Headline  
2. Supporting text  
3. Container  
4. Icon button  
5. Date input  
6. Text buttons  
7. Divider

#### Full-screen date picker

![14 elements of a full-screen date picker.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmd5srxxg-11.png?alt=media>) — size not given, `just m3-spec-images components/date-pickers` → `.m3-spec-cache/images/components/date-pickers/guidelines-11.png`

1. Headline  
2. Supporting text  
3. Icon button  
4. Container  
5. Text button  
6. Icon button  
7. Divider  
8. Day of week labels  
9. Today’s date  
10. Selected date range  
11. Unselected date  
12. Text buttons  
13. Selected date range start date  
14. Month label

### Docked date picker

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Usage

Docked date pickers allow the [selection](../foundations/interaction/selection.md) of a specific date and year. The docked date picker displays a date input field by default, and a dropdown calendar appears when the user taps on the input field. Either form of date entry can be interacted with.  
Docked date pickers are ideal for navigating dates in both the near future or past and the distant future or past, as they provide multiple ways to select dates.

<!-- m3-spec:cell {"share":2} -->

![Docked date picker on a desktop screen.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwhhvs4s-12.png?alt=media>) — 1352×1180, `just m3-spec-images components/date-pickers` → `.m3-spec-cache/images/components/date-pickers/guidelines-12.png`

Docked date picker on desktop

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Behavior

Dates can be added by using a keyboard or by navigating the calendar UI; both options are immediately available when the docked date picker is accessed.

<!-- m3-spec:cell {"share":2} -->

![Docked date picker with a text field and the UI picker showing the selected date.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmd5swv36-13.png?alt=media>) — size not given, `just m3-spec-images components/date-pickers` → `.m3-spec-cache/images/components/date-pickers/guidelines-13.png`

Docked date picker

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Video: Animation of a docked date picker adjusting its size to the selected month. — 1004×1266, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwhi1ze1-GM3-Components-DatePickers-Guidelines-1-v01.mp4?alt=media>

Docked date pickers adjust size dynamically

<!-- m3-spec:cell {"share":1} -->

Video: Animation of a docked date picker changing from calendar view to year selection menu view. — 1004×1266, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwhi7618-GM3-Components-DatePickers-Guidelines-1-2-v01.mp4?alt=media>

The year selection menu replaces the calendar view

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Month selection

Month [selection](../foundations/interaction/selection.md) can be navigated with the corresponding back and next arrows or by tapping the dropdown menu.

<!-- m3-spec:cell {"share":2} -->

![Docked date picker with a list of months May through September. August is selected.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmd5sxs60-16.png?alt=media>) — size not given, `just m3-spec-images components/date-pickers` → `.m3-spec-cache/images/components/date-pickers/guidelines-14.png`

Docked date picker month selection

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Year selection

Year selection can be navigated with the corresponding back and next arrows or by tapping the dropdown menu.

<!-- m3-spec:cell {"share":2} -->

![Docked date picker with a list of years 2025 to 2029. 2025 is selected.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmd5t0t93-17.png?alt=media>) — size not given, `just m3-spec-images components/date-pickers` → `.m3-spec-cache/images/components/date-pickers/guidelines-15.png`

Docked date picker year selection

<!-- /m3-spec:row -->

### Modal date picker

#### Behavior

Modal date pickers navigate across dates in several ways:

- To navigate across months, swipe horizontally
- To navigate across years, scroll vertically
- To access the year picker, tap the year

Don’t use a modal date picker to prompt for dates in the distant past or future, such as a date of birth. In these cases, use a modal input picker or a docked date picker instead.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Video: Animation of a docked date picker being swiped horizontally to navigate across months. — 1004×1266, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwhkhvz2-GM3-Components-DatePickers-Guidelines-2-v01.mp4?alt=media>

To navigate across months, swipe horizontally

<!-- m3-spec:cell {"share":1} -->

Video: Animation of a year picker in a docked date picker being tapped and scrolled vertically to navigate across years. — 1004×1266, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwhkizck-GM3-Components-DatePickers-Guidelines-2-1-v01.mp4?alt=media>

To navigate across years, tap the year picker and scroll vertically

<!-- /m3-spec:row -->

#### Date range selection

Date range selection provides a start and end date. Common use cases include:

- Booking a flight
- Reserving a hotel

Modal date pickers navigate across date ranges in several ways:

- To select a range of dates, tap the start and end dates on the calendar
- To navigate across months, scroll vertically

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Video: Animation of a date range being selected on a modal date range picker. — 1004×1266, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwhklm21-GM3-Components-DatePickers-Guidelines-3-1-v01.mp4?alt=media>

Modal date range picker

<!-- m3-spec:cell {"share":1} -->

Video: Animation of a modal date range picker being scrolled vertically to navigate across months. — 1004×1266, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwhkmci9-GM3-Components-DatePickers-Guidelines-3-2-v01.mp4?alt=media>

Modal date range picker with vertical scroll

<!-- /m3-spec:row -->

### Modal date input

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Usage

Modal date inputs allow the manual entry of dates using the numbers on a keyboard. People can input a date or a range of dates in a dialog.

<!-- m3-spec:cell {"share":2} -->

![A modal date input component.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmd5t2vbx-22.png?alt=media>) — 1352×720, `just m3-spec-images components/date-pickers` → `.m3-spec-cache/images/components/date-pickers/guidelines-16.png`

Modal date with manual input

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![A modal date input component showing a day in 1979, which would be difficult to choose using UI.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmd5t44vn-23-do.png?alt=media>) — 1004×662, `just m3-spec-images components/date-pickers` → `.m3-spec-cache/images/components/date-pickers/guidelines-17.png`

**Do**

For dates that don’t require a calendar view, the modal date input can be the default view

<!-- m3-spec:cell {"share":1} -->

![A modal date input with hint text for entering the date.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmd5t675k-24-do.png?alt=media>) — size not given, `just m3-spec-images components/date-pickers` → `.m3-spec-cache/images/components/date-pickers/guidelines-18.png`

**Do**

Alternatively, a text field with appropriate hint text can prompt for dates, such as in a form

<!-- /m3-spec:row -->

#### Behavior

You can swap between the [modal date picker](date-pickers.md#overview) and [modal date input](date-pickers.md#overview) using the edit or calendar icon.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Video: Animation of a modal date picker switching to a modal date input when the range selection icon is tapped. — 1004×1430, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwhkrz7i-GM3-Components-DatePickers-Guidelines-4-1-v01.mp4?alt=media>

Switching from a modal date picker to a mobile date input for selecting ranges

<!-- m3-spec:cell {"share":1} -->

Video: Animation of a modal date picker switching to a modal date input when the edit icon is tapped. — 1004×1430, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwhksla9-GM3-Components-DatePickers-Guidelines-4-2-v01.mp4?alt=media>

Switching from a modal date picker to a modal date input for selecting a single date

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Compact breakpoint

On compact [breakpoints](../foundations/layout/breakpoints.md#overview), such as mobile, a full-screen [modal date picker](date-pickers.md#overview) is recommended to increase readability and touch target size. It can cover the entire screen.

<!-- m3-spec:cell {"share":2} -->

![A full-screen view of modal date picker on a mobile device.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmd5t84q0-27.png?alt=media>) — 1352×1022, `just m3-spec-images components/date-pickers` → `.m3-spec-cache/images/components/date-pickers/guidelines-19.png`

A full-screen modal date picker on mobile

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Medium and expanded breakpoints

The docked date picker works best for medium and expanded breakpoints. It displays a date input field by default, and a dropdown calendar appears when a person taps on the input field. A person can interact with either form of date entry.  
Docked date pickers are ideal for navigating dates in both the near future or past, and in the distant future or past, as they provide multiple ways to select dates.

<!-- m3-spec:cell {"share":2} -->

![A docked date picker displaying a full calendar view on a large screen device.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmd5t9e1o-28.png?alt=media>) — size not given, `just m3-spec-images components/date-pickers` → `.m3-spec-cache/images/components/date-pickers/guidelines-20.png`

A docked date picker with a full calendar view is best used on larger devices

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Selection

Selection is indicated through color, drawing visual attention. In date ranges, start and end dates are selected, while dates in-between appear connected with a subtle highlight.

<!-- m3-spec:cell {"share":2} -->

Video: Animation of a modal date range picker showing visual differences between selecting a date range and today's date. — 1352×648, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwhkykpc-GM3-Components-DatePickers-Guidelines-5-v01.mp4?alt=media>

Differences between selected the selected date range (August 17–23) and today's date (August 5) are shown through color and fill

<!-- /m3-spec:row -->

#### Appearing and disappearing

Like other kinds of dialogs, modal date pickers use an enter and exit transition pattern to appear on the screen.  
To exit a date picker, the input can either be confirmed (**OK**) or dismissed (**Cancel**). Interacting outside of the dialog will also dismiss the [time picker](time-pickers.md#overview). Unless one of these actions is taken, a time picker will continue to retain focus. Mobile full-screen pickers also have an additional close affordance (x) icon button and **Save** confirmation.  
Docked date pickers appear just below the input field.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Video: Animation of a modal date picker's enter and exit transition. — 1004×1274, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwhl1ir9-GM3-Components-DatePickers-Guidelines-6-1-v01.mp4?alt=media>

Modal date pickers can be dismissed through interacting with content outside the dialog, or with the action buttons in the lower right

<!-- m3-spec:cell {"share":1} -->

Video: Animation of a docked date picker's calendar icon being clicked making the calendar view appear for date selection. — 1004×1274, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwhl2xgp-GM3-Components-DatePickers-Guidelines-6-2-v01.mp4?alt=media>

Interacting with the input for a docked date picker makes the calendar view appear below

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Responsive layout

The sizing of the docked and modal date picker components don’t scale responsively to different breakpoints.

<!-- m3-spec:cell {"share":2} -->

![Docked date picker enlarged on a large screen responsively.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmd5tb2d5-32.png?alt=media>) — 1352×1246, `just m3-spec-images components/date-pickers` → `.m3-spec-cache/images/components/date-pickers/guidelines-21.png`

**Don't**

Don’t scale the date picker responsively to a larger size

<!-- /m3-spec:row -->

## Accessibility

### Use cases

People should be able to:

- Enter dates manually by inputting text, without using the picker
- Use multiple input methods, making it accessible to those using assistive technology

On the [docked date picker](date-pickers.md#guidelines), the text field can be used for input.  
On the [modal date picker](date-pickers.md#guidelines), the date input option should be available using the edit icon.

### Interaction & style

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The edit icon indicates the ability to switch to the [modal date input](date-pickers.md#guidelines).  
Interactive targets for all elements meet Material's 48x48dp minimum touch target requirement. Increasing density would negatively impact [accessibility](../foundations/overview.md#principles) by limiting tappable/clickable targets.

<!-- m3-spec:cell {"share":1} -->

![Date picker with the edit icon focused.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmd5tcq2g-01.png?alt=media>) — 657×628, `just m3-spec-images components/date-pickers` → `.m3-spec-cache/images/components/date-pickers/accessibility-1.png`

The edit icon indicates the ability to switch to the modal date input

<!-- m3-spec:cell {"share":1} -->

![Touch target used to select September 17 to 23 on a date picker.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmd5tdrn3-02.png?alt=media>) — 657×628, `just m3-spec-images components/date-pickers` → `.m3-spec-cache/images/components/date-pickers/accessibility-2.png`

Touch targets are 48x48dp

<!-- /m3-spec:row -->

### Date entry methods

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The date entry component offers two ways to enter a date:

- Direct text entry into a text field
- Through the date picker

The calendar icon is the exclusive entry point for the date picker.  
This improves efficiency for a screen reader and other keyboard users, as it makes interaction with the date picker optional and reduces the amount of key presses required to input a date.  
Each input is a separate tab stop, which improves discoverability of the control.

<!-- m3-spec:cell {"share":2} -->

![Text input field next to a date picker icon provides a choice of how to enter the date.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwhl9jct-3.png?alt=media>) — 1353×600, `just m3-spec-images components/date-pickers` → `.m3-spec-cache/images/components/date-pickers/accessibility-3.png`

Entering a date either through direct text entry or the date picker

<!-- /m3-spec:row -->

### Accessible date input

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Automatically format the date after the user hits “Enter“ or navigates out of the text field. Don't automatically format the date by adding slashes or other special characters while the user is typing (also known as input masks). This can cause confusion for people using screen readers because it changes what they typed.

To reduce errors, accept a range of formats including dashes, spaces, slashes, dots, and 0 to the left of a single digit month/day. This is especially helpful for assistive technology users who might be more prone to errors when interacting with complex inputs.

<!-- m3-spec:cell {"share":2} -->

![Numeric entry 08172323 automatically formatted to 08/17/2023.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmd5tjcxl-04.png?alt=media>) — 1353×600, `just m3-spec-images components/date-pickers` → `.m3-spec-cache/images/components/date-pickers/accessibility-4.png`

The text field's logic can adapt to the user's actual input format, applying the correct formatting after the user has completed their text entry

<!-- /m3-spec:row -->

### Optional **Clear** button

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

If it's not needed for your use case, remove the **Clear** button from the screen to reduce the number of tab stops for keyboard users.

<!-- m3-spec:cell {"share":2} -->

![Optional clear button on lower left corner of a date picker.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmd5tl1kf-05.png?alt=media>) — 1353×600, `just m3-spec-images components/date-pickers` → `.m3-spec-cache/images/components/date-pickers/accessibility-5.png`

Remove non-critical actions to reduce the number of tab stops for keyboard users

<!-- /m3-spec:row -->

### Affordance for keyboard shortcuts

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Ensure keyboard shortcuts are readily available for keyboard and screen reader users by providing the shortcut key in the [tooltip](tooltips.md#overview). It should be included in the hint description to be read out by the screen reader.  
As shown here, the previous year button is interactive and can therefore be focused via the keyboard. Upon [focus](../foundations/interaction/states.md#applying-states), the tooltip explains the behavior of the button and shows the shortcut key.

<!-- m3-spec:cell {"share":2} -->

![Shift + Page up is the keyboard shortcut to go to the previous year on a date picker.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmd5tmhkf-06.png?alt=media>) — 1353×600, `just m3-spec-images components/date-pickers` → `.m3-spec-cache/images/components/date-pickers/accessibility-6.png`

Keyboard tooltip example for date picker

<!-- /m3-spec:row -->

### Truncated labels & tooltips

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Truncating labels isn't ideal, but tooltips allow the full text to be shown on [hover](../foundations/interaction/states.md#applying-states) or keyboard focus.  
Days of the week are not interactive and are therefore not focusable via keyboard, yet the tooltip is available on hover. The date picker relies on the conventionality of these abbreviations for some assistive technology users.

<!-- m3-spec:cell {"share":2} -->

![A pointer hover over the “T” day on a date picker produces the tooltip “Tuesday.”](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmd5tnt2t-07.png?alt=media>) — 1353×600, `just m3-spec-images components/date-pickers` → `.m3-spec-cache/images/components/date-pickers/accessibility-7.png`

Days of the week are not navigable via keyboard, so the tooltip is shown only on pointer hover

<!-- /m3-spec:row -->

### Color contrast between dates

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Dates should have contrast of at least 4.5:1 between the link text colors and the background.

<!-- m3-spec:cell {"share":2} -->

![A date picker’s label text passes the color contrast minimum of 4.5:1.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmd5tp1fs-08.png?alt=media>) — 1353×600, `just m3-spec-images components/date-pickers` → `.m3-spec-cache/images/components/date-pickers/accessibility-8.png`

Dates pass the 4.5:1 contrast minimum

<!-- /m3-spec:row -->

### Keyboard navigation

| **Keys** | **Actions** |
| --- | --- |
| Enter/return | Enter/return |
| Enter/return | Closes the calendar and saves the selected date |
| Page up/down | Move to the same date on next/previous month |
| Home/End | Move to the first day of the month |
| Shift + Page up/down | Moves to the same date in the next/previous year |
| Shift + M | Moves to the month list dropdown |
| Shift + Y | Moves to the year list dropdown |

### Labeling elements

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The text field's accessibility label should clearly state the purpose of the input (for example, event date or reservation date) and should match the placeholder text when the field is empty.  
The helper text (below the text field) should specify the date format (for example, MM/DD/YYYY or YYYY/MM/DD) and act as a description for the text field. The default helper text is "MM/DD/YYYY," but this can be customized.

<!-- m3-spec:cell {"share":2} -->

![Text field accessibility labels.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmd5tqs6i-09.png?alt=media>) — 1353×600, `just m3-spec-images components/date-pickers` → `.m3-spec-cache/images/components/date-pickers/accessibility-9.png`

The accessibility label clearly states the kind of input as an event date

<!-- /m3-spec:row -->

| **Element** | **A11y label** | **Role** |
| --- | --- | --- |
| Previous / next month and year | “{label}” | Button |
| Month and year dropdowns | “{label}” | Button |
| Days of the week | Column header |   |
| Month grid | Grid |   |

### Screen reader verbalizations

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

To support screen reader users, labels are used to enumerate the complete date. This allows screen reader users to hear the full context of "Monday, August 17” instead of just part of the date.

<!-- m3-spec:cell {"share":2} -->

![Current date label providing day, month, and year for screen reader accessibility.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmd5tw17z-10.png?alt=media>) — 1353×600, `just m3-spec-images components/date-pickers` → `.m3-spec-cache/images/components/date-pickers/accessibility-10.png`

Screen readers will state the full day, month, date, and year instead of just the number 17

<!-- /m3-spec:row -->
