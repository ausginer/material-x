# Time pickers

This is a copy. The official page wins wherever this copy differs. Official pages:

- Overview: <https://m3.material.io/components/time-pickers/overview>
- Specs: <https://m3.material.io/components/time-pickers/specs>
- Guidelines: <https://m3.material.io/components/time-pickers/guidelines>
- Accessibility: <https://m3.material.io/components/time-pickers/accessibility>

Material Design 3 content by Google LLC, from the official pages above, under CC BY 4.0 (<https://creativecommons.org/licenses/by/4.0/>). Modified: converted to Markdown, without the site's chrome, images and baseline content, and with token values from tproc's store at its release ⟨2026-12-01_23-50-07⟩. This project isn't affiliated with, sponsored by or endorsed by Google. Page release 2026-12-17_12-20-16, pulled on 2026-12-30.

Left out of this copy:

- "Differences from M2 to M3 baseline" and its parts, Overview tab, a heading with the word baseline — <https://m3.material.io/components/time-pickers/overview#cbf493d5-20ed-4f1d-ae52-dad644df0e98>
- "Baseline variants" and its parts, Specs tab, a heading with the word baseline — <https://m3.material.io/components/time-pickers/specs#06b1908c-0cd1-40bd-94a6-0e840588abf4>
- "Baseline" and its parts, Specs tab, a heading with the word baseline — <https://m3.material.io/components/time-pickers/specs#298a79d2-01ae-42ac-bbf0-ec89cecd7d6e>
- the M3 column of a variant table, Specs tab, an M3 and an M3 Expressive column — <https://m3.material.io/components/time-pickers/specs#0ebb6eda-6c57-4697-a393-d1497457904d>

## Overview

- Time pickers can be placed on a page, embedded directly within [lists](lists.md#overview) and sheets, or presented as modals
- Use **scroll pickers** inline, **dial pickers** in a modal, and have an option to swap these to **input pickers** for text input
- Can adapt to 12-hour and 24-hour time, horizontal or vertical orientations
- Only use for selecting hours and minutes
- Make sure time can easily be selected on a mobile device

![A scroll time picker, with the ability to select day of the week, next to a 12-hour dial time picker.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmugz32pr-01.png?alt=media>) — 2048×1140, `just m3-spec-images components/time-pickers` → `.m3-spec-cache/images/components/time-pickers/overview-1.png`

Time selection can be paired with day of the week and accessed through multiple inputs

### Availability & resources

The status of this component on each platform is on the official page: <https://m3.material.io/components/time-pickers/overview>.

### M3 Expressive update

The expressive update added the scroll time picker variant, updated shapes, and updated color styling to all variants. [More on M3 Expressive](https://m3.material.io/blog/building-with-m3-expressive)

> **Note:** In Jetpack Compose, the Expressive styling is called "vibrant"

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

**Oct 2026**

Variants and naming

- Added **scroll time picker**
- Updated **input time picker** and **dial time picker** with expressive styles

Expressive styles

- Higher contrast on hour and minute fields, and dial selector
- Expressive button shape, color, and behavior for AM and PM buttons
- Removed **select time** label

<!-- m3-spec:cell {"share":2} -->

![Expressive variants for time picker: scroll, input, and dial.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmwbza46v-03-2x.png?alt=media>) — 2704×1336, `just m3-spec-images components/time-pickers` → `.m3-spec-cache/images/components/time-pickers/overview-2.png`

The expressive update added **scroll time pickers**, and updated **input** and **dial time pickers**

<!-- /m3-spec:row -->

## Specs

### Expressive variants

Scroll time picker was added in the expressive update. Input and dial time pickers have updated visuals.

![Three expressive variants: scroll, input, and dial time pickers.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmwadk1zg-01-3P.png?alt=media>) — 2048×1330, `just m3-spec-images components/time-pickers` → `.m3-spec-cache/images/components/time-pickers/specs-1.png`

1. Scroll time picker
2. Input time picker
3. Dial time picker

### Configurations

#### Behavior: Inline or modal

Expressive scroll and input time pickers can be placed inline with page content. Baseline input time pickers are only available as modal.

##### Scroll time picker

![Inline and modal scroll time pickers. Modal has text buttons for OK and Cancel.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmwdrrp2g-03-3P.png?alt=media>) — 2048×800, `just m3-spec-images components/time-pickers` → `.m3-spec-cache/images/components/time-pickers/specs-2.png`

1. Inline
2. Modal

##### Input time picker

![Inline and modal input time pickers. Modal has text buttons for OK and Cancel.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmwdrs50m-04-3P.png?alt=media>) — 2048×800, `just m3-spec-images components/time-pickers` → `.m3-spec-cache/images/components/time-pickers/specs-3.png`

1. Inline
2. Modal

##### Dial orientation: horizontal or vertical

![Comparing vertical and horizontal dial time pickers.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmwdrsgtr-05-3P.png?alt=media>) — 2048×1280, `just m3-spec-images components/time-pickers` → `.m3-spec-cache/images/components/time-pickers/specs-4.png`

1. Vertical layout (default on mobile)
2. Horizontal layout

##### Time length: 12-hour or 24-hour

24-hour time pickers don’t have the AM or PM buttons, so are have a smaller width when modal. Dial time pickers have an outer dial for 0 to 11, and an inner dial for 12 to 23.

###### Scroll time picker

![2 24-hour scroll time pickers with vertical and horizontal layouts.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmwaect5w-06-3P.png?alt=media>) — 2048×800, `just m3-spec-images components/time-pickers` → `.m3-spec-cache/images/components/time-pickers/specs-5.png`

1. Inline
2. Modal

###### Dial time picker

![2 24-hour dial time pickers with vertical and horizontal layouts.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmwaedllu-07-3P.png?alt=media>) — 2048×1280, `just m3-spec-images components/time-pickers` → `.m3-spec-cache/images/components/time-pickers/specs-6.png`

1. 24h dial in vertical layout (default on mobile)
2. 24h dial in horizontal layout

###### Input time picker

![12-hour and 24-hour input time pickers.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmwaehvr9-08-3P.png?alt=media>) — 2048×800, `just m3-spec-images components/time-pickers` → `.m3-spec-cache/images/components/time-pickers/specs-7.png`

1. Inline
2. Modal

| Category | Configuration | M3 Expressive |
| --- | --- | --- |
| Behavior | Inline | Available (input & scroll only) |
|   | Modal | Available |
| Time length | 12-hour, 24-hour | Available |
| Dial orientation | Horizontal, vertical | Available |

### Tokens & specs

Select a component variant below to see its elements, attributes, tokens, and their values. [Learn more about design tokens](../foundations/design-tokens.md)

<!-- m3-spec:tokens {"type":"TOKEN_TABLE","componentId":"39f4b152dd9bd292","sets":["Time pickers"]} -->
Token values from tproc's store at release 2026-12-01_23-50-07, in the rendered context.

**Time pickers** (`md.comp.time-pickers`)

| Token | Value |
| --- | --- |
| `md.comp.time-pickers.focused.indicator.outline.offset` | md.sys.state.focus-indicator.outer-offset |
| `md.comp.time-pickers.focused.indicator.thickness` | md.sys.state.focus-indicator.thickness |
| `md.comp.time-pickers.pressed.state-layer.opacity` | md.sys.state.pressed.state-layer-opacity |
| `md.comp.time-pickers.focused.state-layer.opacity` | md.sys.state.focus.state-layer-opacity |
| `md.comp.time-pickers.hovered.state-layer.opacity` | md.sys.state.hover.state-layer-opacity |
| `md.comp.time-pickers.focused.indicator.color` | md.sys.color.secondary |
| `md.comp.time-pickers.dial.selector.transition` | md.sys.motion.spring.fast.spatial |
| `md.comp.time-pickers.dial.selector.selected.state-layer.color` | md.sys.color.on-primary |
| `md.comp.time-pickers.dial.selector.track.color` | md.sys.color.primary |
| `md.comp.time-pickers.dial.selector.center.container.color` | md.sys.color.primary |
| `md.comp.time-pickers.dial.selector.handle.container.color` | md.sys.color.primary |
| `md.comp.time-pickers.dial.selector.track.width` | 2px |
| `md.comp.time-pickers.dial.selector.center.container.size` | 8px |
| `md.comp.time-pickers.dial.selector.handle.container.size` | 48px |
| `md.comp.time-pickers.dial.hour.label-text.type` | md.sys.typescale.body-large |
| `md.comp.time-pickers.dial.face.container.size` | 256px |
| `md.comp.time-pickers.dial.hour.selected.label-text.color` | md.sys.color.on-primary |
| `md.comp.time-pickers.dial.hour.unselected.label-text.color` | md.sys.color.on-surface |
| `md.comp.time-pickers.dial.face.container.color` | md.sys.color.surface-container-lowest |
| `md.comp.time-pickers.dial.vertical.scroll-field.container.width` | 132px |
| `md.comp.time-pickers.inline.scroll-field.items.gap` | md.sys.measurement.space300 |
| `md.comp.time-pickers.scroll-field.container.width` | 100px |
| `md.comp.time-pickers.scroll-field.container.height` | 120px |
| `md.comp.time-pickers.dial.horizontal.period-selector.selected.shape` | md.sys.shape.corner.medium |
| `md.comp.time-pickers.dial.horizontal.period-selector.width` | 100px |
| `md.comp.time-pickers.inline.period-selector.selected.shape` | md.sys.shape.corner.medium |
| `md.comp.time-pickers.inline.period-selector.width` | 40px |
| `md.comp.time-pickers.modal.period-selector.width` | 56px |
| `md.comp.time-pickers.modal.period-selector.selected.shape` | md.sys.shape.corner.large |
| `md.comp.time-pickers.modal.period-selector.unselected.shape` | md.sys.shape.corner.full |
| `md.comp.time-pickers.modal.period-selector.selected.state-layer.color` | md.sys.color.on-primary-container |
| `md.comp.time-pickers.modal.period-selector.unselected.state-layer.color` | md.sys.color.on-surface |
| `md.comp.time-pickers.period-selector.selected.label-text.type` | md.sys.typescale.emphasized.title-medium |
| `md.comp.time-pickers.period-selector.unselected.label-text.type` | md.sys.typescale.title-medium |
| `md.comp.time-pickers.period-selector.selected.label-text.color` | md.sys.color.on-primary-container |
| `md.comp.time-pickers.period-selector.unselected.label-text.color` | md.sys.color.on-surface-variant |
| `md.comp.time-pickers.period-selector.selected.container.color` | md.sys.color.primary-container |
| `md.comp.time-pickers.period-selector.unselected.container.color` | md.sys.color.surface-container-lowest |
| `md.comp.time-pickers.separator.label-text.type` | md.sys.typescale.emphasized.display-large |
| `md.comp.time-pickers.separator.width` | 16px |
| `md.comp.time-pickers.separator.color` | md.sys.color.on-surface |
| `md.comp.time-pickers.modal.container.shape` | md.sys.shape.corner.extra-large |
| `md.comp.time-pickers.modal.container.color` | md.sys.color.surface-container |
| `md.comp.time-pickers.inline.gap.periods-input-toggle` | md.sys.measurement.space100 |
| `md.comp.time-pickers.gap.actions` | md.sys.measurement.space100 |
| `md.comp.time-pickers.dial.horizontal.period-selector.gap` | md.sys.measurement.space200 |
| `md.comp.time-pickers.period-selector.gap` | md.sys.measurement.space100 |
| `md.comp.time-pickers.dial.horizontal.gap.fields-periods` | md.sys.measurement.space200 |
| `md.comp.time-pickers.gap.fields-periods` | md.sys.measurement.space100 |
| `md.comp.time-pickers.dial.horizontal.gap.horizontal` | 52px |
| `md.comp.time-pickers.dial.horizontal.gap.vertical` | md.sys.measurement.space300 |
| `md.comp.time-pickers.dial.gap.vertical` | md.sys.measurement.space150 |
| `md.comp.time-pickers.dial.horizontal.padding.vertical` | md.sys.measurement.space300 |
| `md.comp.time-pickers.dial.horizontal.padding.horizontal` | md.sys.measurement.space300 |
| `md.comp.time-pickers.padding.vertical` | md.sys.measurement.space150 |
| `md.comp.time-pickers.padding.horizontal` | md.sys.measurement.space150 |
<!-- /m3-spec:tokens -->

### Anatomy

#### Scroll time picker

![Diagram identifying the 4 elements of a scroll time picker.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmwag29x4-09-3P.png?alt=media>) — 2048×898, `just m3-spec-images components/time-pickers` → `.m3-spec-cache/images/components/time-pickers/specs-8.png`

1. Scroll field
2. Separator
3. Period selector
4. Input mode toggle

#### Input & dial time picker

![Diagram identifying the 13 elements of a dial and input time picker.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmwag63s1-10-3P.png?alt=media>) — 2048×2058, `just m3-spec-images components/time-pickers` → `.m3-spec-cache/images/components/time-pickers/specs-9.png`

1. Scroll field
2. Selected active value
3. Separator
4. Container
5. Toggle label button
6. Period selector label text
7. Clock dial selector center
8. Clock dial selector track
9. Text buttons
10. Icon button
11. Clock dial selector container
12. Clock dial label text
13. Clock dial container

### Color

Color values are implemented through [design tokens](../foundations/design-tokens.md#overview). For design, this means working with color values that correspond with tokens. For implementation, a color value will be a token that references a value. [Learn more about design tokens](../foundations/design-tokens.md#overview)

#### Scroll time picker color

![Side-by-side light and dark diagrams identifying the 9 different color elements of a scroll time picker.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmwagarlr-11-3P.png?alt=media>) — 2048×1040, `just m3-spec-images components/time-pickers` → `.m3-spec-cache/images/components/time-pickers/specs-10.png`

Scroll time picker color roles used for light and dark themes:

1. Surface container lowest
2. On surface
3. On surface
4. Outline
5. Primary container
6. On primary container
7. Surface container lowest
8. On surface variant
9. On surface variant

#### Dial & input time picker color

![Side-by-side light and dark themed diagrams identifying the 13 different color elements of a dial and input time picker.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmwagfk1v-12-3P.png?alt=media>) — 2048×1956, `just m3-spec-images components/time-pickers` → `.m3-spec-cache/images/components/time-pickers/specs-11.png`

Dial and input time picker color roles used for light and dark themes:

1. Primary
2. Primary
3. On surface
4. Surface container lowest
5. Primary container
6. On primary container
7. Surface container lowest
8. On surface variant
9. Surface container lowest
10. On surface
11. Primary
12. On surface variant
13. Primary

### States

![Digram showing the 4 interactive states of a time picker, in both light theme and dark theme.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmwah3fls-13-3P.png?alt=media>) — 2048×2650, `just m3-spec-images components/time-pickers` → `.m3-spec-cache/images/components/time-pickers/specs-12.png`

States for scroll (default), text input, and AM/PM buttons:

1. Enabled
2. Hovered
3. Focused
4. Pressed
5. Disabled
6. Error

![Digram showing the 3 interactive states of a time picker’s clock dials, in both light and dark theme.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmwah4qb5-14-3P.png?alt=media>) — 2048×1644, `just m3-spec-images components/time-pickers` → `.m3-spec-cache/images/components/time-pickers/specs-13.png`

States for clock dials:

1. Enabled
2. Hovered
3. Focused

### Measurements

#### Inline time picker (input & scroll)

![Diagram of scroll time picker measurements.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmwahxsq8-15-3P.png?alt=media>) — 2048×748, `just m3-spec-images components/time-pickers` → `.m3-spec-cache/images/components/time-pickers/specs-14.png`

Scroll time picker padding and size measurements

#### Modal time picker (input & scroll)

![Diagram of input time picker measurements.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmwai24qa-16-3P.png?alt=media>) — 2048×748, `just m3-spec-images components/time-pickers` → `.m3-spec-cache/images/components/time-pickers/specs-15.png`

Input time picker padding and size measurements

#### Dial time picker (vertical)

![Diagram of vertical dial time picker measurements.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmwaidlwl-17-3P.png?alt=media>) — 2048×1280, `just m3-spec-images components/time-pickers` → `.m3-spec-cache/images/components/time-pickers/specs-16.png`

Vertical dial time picker padding and size measurements

#### Dial time picker (horizontal)

![Diagram of horizontal dial time picker measurements.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmwaieqex-18-3P.png?alt=media>) — 2048×1040, `just m3-spec-images components/time-pickers` → `.m3-spec-cache/images/components/time-pickers/specs-17.png`

Horizontal dial time picker padding and size measurements

### Configurations

Vertical and horizontal orientation for dial time picker is the same for expressive and baseline.

##### 24-hour dial time picker

![2 24-hour baseline time picker dials with vertical and horizontal layouts.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmwaloe9n-27-3P.png?alt=media>) — 2048×1280, `just m3-spec-images components/time-pickers` → `.m3-spec-cache/images/components/time-pickers/specs-18.png`

1. 24h dial in vertical layout (default on mobile)
2. 24h dial in horizontal layout

##### 12-hour and 24-hour input time pickers

![Compare 12-hour and 24-hour baseline time picker inputs.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmwalw0bp-28-3P.png?alt=media>) — 2048×800, `just m3-spec-images components/time-pickers` → `.m3-spec-cache/images/components/time-pickers/specs-19.png`

1. 12h input
2. 24h input

#### Anatomy

##### Input time picker

![Diagram identifying the 10 elements of a baseline input time picker.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmwam5qzc-19-3P.png?alt=media>) — 2048×748, `just m3-spec-images components/time-pickers` → `.m3-spec-cache/images/components/time-pickers/specs-20.png`

1. Headline
2. Time input field separator
3. Container
4. Period selector container
5. Period selector label text
6. Text buttons
7. Icon button
8. Time input field supporting text
9. Time input field label text
10. Time input field container

##### Dial time picker

![Diagram identifying the 14 elements of a baseline dial time picker.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmwam724l-20-3P.png?alt=media>) — 2048×1280, `just m3-spec-images components/time-pickers` → `.m3-spec-cache/images/components/time-pickers/specs-21.png`

1. Headline
2. Time selector separator
3. Container
4. Period selector container
5. Period selector label text
6. Clock dial selector center
7. Clock dial selector track
8. Text buttons
9. Icon button
10. Clock dial selector container
11. Clock dial label text
12. Clock dial container
13. Time selector label text
14. Time selector container

#### Color

Color values are implemented through [design tokens](../foundations/design-tokens.md#overview). For design, this means working with color values that correspond with tokens. For implementation, a color value will be a token that references a value. [Learn more about design tokens](../foundations/design-tokens.md#overview)

##### Input time picker color

![Side-by-side light and dark diagrams indicating the 13 different color elements of a time picker input.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmwam8wa5-22-3P.png?alt=media>) — 2048×748, `just m3-spec-images components/time-pickers` → `.m3-spec-cache/images/components/time-pickers/specs-22.png`

Input time picker color roles used for light and dark themes:

1. On surface variant
2. On surface
3. Surface container highest
4. On surface
5. Tertiary container
6. On tertiary container
7. Surface container high
8. Outline
9. On surface
10. Primary
11. On surface variant
12. On primary container
13. Primary container

##### Dial time picker color

![Side-by-side light and dark diagrams identifying the 17 different color elements of a baseline dial time picker.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmwamacq4-21-3P.png?alt=media>) — 2048×1280, `just m3-spec-images components/time-pickers` → `.m3-spec-cache/images/components/time-pickers/specs-23.png`

Dial time picker color roles used for light and dark themes:

1. On surface variant
2. On surface
3. Surface container highest
4. On surface
5. Tertiary container
6. On tertiary container
7. Surface container high
8. Outline
9. On surface
10. Primary
11. On primary
12. Primary
13. On surface variant
14. On surface
15. Surface container highest
16. On primary container
17. Primary container

#### States

![Digram showing the 4 interactive states of a time picker, in both light theme and dark theme.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmwamogug-23-3P.png?alt=media>) — 2048×2360, `just m3-spec-images components/time-pickers` → `.m3-spec-cache/images/components/time-pickers/specs-24.png`

1. Enabled
2. Hover
3. Focus
4. Pressed

[States specs can be found in the token module above](time-pickers.md#specs)

#### Measurements

##### Input time picker

![Diagram of time picker input measurements.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmwampvhe-26-3P.png?alt=media>) — 2048×748, `just m3-spec-images components/time-pickers` → `.m3-spec-cache/images/components/time-pickers/specs-25.png`

Time picker input padding and size measurements

| Element | Attribute | Value |
| --- | --- | --- |
| Container | Width | Dynamic |
| Container | Height | Dynamic |
| Container | Headline alignment | Left |
| Container | Top/bottom padding | 24dp |
| Container | Left/right padding | 24dp |
| Time input field container | Width | 96dp |
| Time input field container | Height | 72dp |
| Period selector container | Width | 52dp |
| Period selector container | Height | 72dp |

##### Dial time picker (vertical)

![Diagram of baseline vertical dial time picker measurements.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmwamriue-24-3P.png?alt=media>) — 2048×1280, `just m3-spec-images components/time-pickers` → `.m3-spec-cache/images/components/time-pickers/specs-26.png`

Vertical dial time picker padding and size measurements

| Element | Attribute | Value |
| --- | --- | --- |
| Container | Width | Dynamic |
| Container | Height | Dynamic |
| Container | Headline alignment | Left |
| Container | Top/bottom padding | 24dp |
| Container | Left/right padding | 24dp |
| Time selector container | Width | 96dp |
| Time selector container | Width (24h vertical) | 114dp |
| Time selector container | Height | 80dp |
| Period selector container | Width (vertical layout) | 52dp |
| Period selector container | Height (vertical layout) | 80dp |
| Period selector container | Width (horizontal layout) | 216dp |
| Period selector container | Height (horizontal layout) | 38dp |
| Clock dial container | Size | 256dp |
| Clock dial selector handle | Size | 48dp |
| Clock dial selector center | Size | 8dp |
| Clock dial selector track | Width | 2dp |

##### Dial time picker (horizontal)

![Diagram of baseline horizontal dial time picker measurements.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmwamtacw-25-3P.png?alt=media>) — 2048×1040, `just m3-spec-images components/time-pickers` → `.m3-spec-cache/images/components/time-pickers/specs-27.png`

Horizontal dial time picker padding and size measurements

| Element | Attribute | Value |
| --- | --- | --- |
| Container | Width | Dynamic |
| Container | Height | Dynamic |
| Container | Headline alignment | Left |
| Container | Top/bottom padding | 24dp |
| Container | Left/right padding | 24dp |
| Time selector container | Width | 96dp |
| Time selector container | Width (24h vertical) | 114dp |
| Time selector container | Height | 80dp |
| Period selector container | Width (vertical layout) | 52dp |
| Period selector container | Height (vertical layout) | 80dp |
| Period selector container | Width (horizontal layout) | 216dp |
| Period selector container | Height (horizontal layout) | 38dp |
| Clock dial container | Size | 256dp |
| Clock dial selector handle | Size | 48dp |
| Clock dial selector center | Size | 8dp |
| Clock dial selector track | Width | 2dp |

## Guidelines

![Full-scale presentation of three time picker variants: scroll, input, and dial.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmurj5247-01.png?alt=media>) — 2048×1092, `just m3-spec-images components/time-pickers` → `.m3-spec-cache/images/components/time-pickers/guidelines-1.png`

Use the time picker that best complements the available space and existing interaction patterns:

1. Scroll time picker
2. Input time picker
3. Dial input picker

### Usage

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Time pickers are used to enter a specific time value, usually hours and minutes. They can be placed inline with other content, on surfaces like [bottom sheets](bottom-sheets.md#overview), [side sheets](side-sheets.md#overview), [menus](menus.md#overview), or in modal [dialogs](dialogs.md#overview). Whenever possible, place time pickers inline so surrounding content remains visible.

Time pickers can be used for a wide range of use cases, like:

- Setting an alarm
- Scheduling a meeting
- Choosing a time range

There are three time pickers: **scroll**, **input**, and **dial**.

<!-- m3-spec:cell {"share":2} -->

![Scroll time picker setting an alert with an option for recurring alert and additional fields for day of week and AM or PM.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmukwm4vp-02.png?alt=media>) — 1352×840, `just m3-spec-images components/time-pickers` → `.m3-spec-cache/images/components/time-pickers/guidelines-2.png`

A scroll time picker can be used inline to set an alert

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Scroll time picker

The scroll time picker is a compact way to select time. It’s best placed inline with other content, but can also be used on surfaces like a sheet, menu, or modal dialog.

Use **scroll** time pickers instead of **dial** pickers when you want people to see surrounding content.

**Scroll** time pickers can toggle to **input** time pickers.

<!-- m3-spec:cell {"share":2} -->

![Scroll time picker for a 12-hour clock, with AM/PM selector visible.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmukwr3dh-03-VQA.png?alt=media>) — 1352×600, `just m3-spec-images components/time-pickers` → `.m3-spec-cache/images/components/time-pickers/guidelines-3.png`

A scroll time picker for a 12-hour clock, with AM/PM selector visible

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Input time picker

The input time picker uses keyboard entry to input time. Similar to scroll time picker, it can be used inline or modal, on any kind of surface.

Both the **dial** and **scroll** time pickers are built to toggle to **input** time pickers to ensure accessible time entry.

<!-- m3-spec:cell {"share":2} -->

![Input time picker for a 12-hour clock with the hour field active and highlighted and AM/PM selector visible.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmukwux7f-04.png?alt=media>) — 1352×600, `just m3-spec-images components/time-pickers` → `.m3-spec-cache/images/components/time-pickers/guidelines-4.png`

Input selector for a 12-hour clock, with AM/PM selector

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Dial time picker

Dial time pickers are the most engaging way to select time, but they take up the most space, and are only available in modal dialogs, not inline.

Avoid using dial time pickers for granular time selection, such as milliseconds for a stopwatch application.

**Dial** time pickers can toggle to **input** time pickers.

<!-- m3-spec:cell {"share":2} -->

![Dial time picker for a 12-hour clock with hour 7 selected.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmukx1dy5-05.png?alt=media>) — 1352×1072, `just m3-spec-images components/time-pickers` → `.m3-spec-cache/images/components/time-pickers/guidelines-5.png`

When using a 12-hour clock for dial select, numbers only appear in the outer ring

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Toggling to input selector

The input selector can be toggled from either the dial or scroll selector using the keyboard icon button.

Toggle back to dial picker with a clock icon. Toggle back to scroll picker with a swipe icon.

<!-- m3-spec:cell {"share":2} -->

Video: Dial time picker with keyboard icon button for toggling to input. — 1352×1160, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmukx8qrj-Gm3%20-%20Time%20Pickers%20-%20Guidelines%2006%20-IA%20-v01.mp4?alt=media>

Selecting the keyboard icon switches to direct input. Selecting the dial icon switches back to dial input.

<!-- /m3-spec:row -->

#### 24-hour time selection

The time picker should auto-adjust to 24-hour time settings, removing the AM and PM buttons, and adding the inner dial. For dial picker, time moves from 0-11 on the outer dial, switches to 12-23 on the inner dial, and returns to 00 on the outer dial for the 24th hour.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Time picker with scroll input, with the hour field set to 18 and the minute field set to 30.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmukxgdhf-07.png?alt=media>) — 1006×1052, `just m3-spec-images components/time-pickers` → `.m3-spec-cache/images/components/time-pickers/guidelines-6.png`

24-hour scroll and input time pickers have no AM and PM buttons

<!-- m3-spec:cell {"share":1} -->

![Time picker with dial input selecting hour 20. Hours 0–11 use an outer dial, while hours 13–24 use an inner dial.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmukxhknr-08.png?alt=media>) — 1004×1052, `just m3-spec-images components/time-pickers` → `.m3-spec-cache/images/components/time-pickers/guidelines-7.png`

24-hour dial time picker has no AM and PM buttons, and has an inner dial

<!-- /m3-spec:row -->

#### Alternate time selection components

Only use time pickers when any time can be chosen, down to the minute. If people only need to choose from preset times or intervals, consider using a simpler, smaller component like a [button group](button-groups.md#overview), [menu](menus.md#overview), or combo box.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Button groups listing multiple reservation times, with some missing.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmukxojjq-09-do.png?alt=media>) — 1004×800, `just m3-spec-images components/time-pickers` → `.m3-spec-cache/images/components/time-pickers/guidelines-8.png`

**Do**

Use button groups when certain time options are unavailable

<!-- m3-spec:cell {"share":1} -->

![A calendar app showing multiple times for a meeting, in 15-minute increments.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmukxqalv-10-do.png?alt=media>) — 1004×800, `just m3-spec-images components/time-pickers` → `.m3-spec-cache/images/components/time-pickers/guidelines-9.png`

**Do**

Use menus or combo boxes when time options are limited and part of a range

<!-- /m3-spec:row -->

### Customization

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Text & containers

Typography can be customized for more expressive time selection experiences, such as stretching, narrowing, and rounding the text.

When using narrower and larger typography, use taller scroll field heights so the surrounding options are at least half-visible.

<!-- m3-spec:cell {"share":2} -->

![Scroll time picker with large, bold, and narrow numerals.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmukxv7vt-11.png?alt=media>) — 1352×704, `just m3-spec-images components/time-pickers` → `.m3-spec-cache/images/components/time-pickers/guidelines-10.png`

Adjust scroll field container height when increasing size of typography

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Color

When customizing color, make sure both active and inactive values maintain the required [contrast ratio](../foundations/designing.md#color-contrast) with the scroll field background.

<!-- m3-spec:cell {"share":2} -->

![Scroll time picker with custom colors applied.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmukxzmuq-12.png?alt=media>) — 1352×600, `just m3-spec-images components/time-pickers` → `.m3-spec-cache/images/components/time-pickers/guidelines-11.png`

When customizing color, maintain proper contrast between the numerals and scroll field

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Container (modal)

When in a modal [dialog](dialogs.md#overview), the time picker container should always be visible, appearing above other screen elements in front of a scrim.

The container usually isn’t needed when inline with other content.

<!-- m3-spec:cell {"share":2} -->

![2 input time pickers, with and without containers.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmuky2avc-13.png?alt=media>) — 1352×624, `just m3-spec-images components/time-pickers` → `.m3-spec-cache/images/components/time-pickers/guidelines-12.png`

1. Input time picker modal (with a container)
2. Input time picker inline (without a container)

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Input toggle button

An [icon button](icon-buttons.md#overview) must be present to toggle from a dial or scroll time picker to an input time picker.

If not using the built-in toggle, make sure a toggle is placed nearby.

<!-- m3-spec:cell {"share":2} -->

![Cropped portion of dial selector without keyboard icon, removing path to input selector.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmuky4v6z-14-dont.png?alt=media>) — 1352×624, `just m3-spec-images components/time-pickers` → `.m3-spec-cache/images/components/time-pickers/guidelines-13.png`

**Don't**

Don’t remove the built-in toggle button from dial or scroll time pickers without providing another way to toggle

<!-- /m3-spec:row -->

### Placement

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Inline

Whenever possible, place time pickers inline with content, rather than as a modal dialog. This makes it much easier for people to reference other content on the page when making their decision.

<!-- m3-spec:cell {"share":2} -->

Video: A UI displaying a scroll time picker for the specific time of an event, surrounded by fields for date and setting time zone. — 1352×1088, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmukygx94-Gm3%20-%20Time%20Pickers%20-%20Guidelines%2016%20-IA%20-v02.mp4?alt=media>

Inline time pickers can be shown and hidden to preserve space when not in use

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Menus

On touch devices, when time pickers can't be placed inline, consider using a scroll time picker in a menu.

<!-- m3-spec:cell {"share":2} -->

Video: Scroll time picker displayed in a menu. — 1352×1088, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmukyl4kd-GM3%20-%20Time%20Pickers%20-%20Guidelines%2017%20-%20IA%20-%20v01.mp4?alt=media>

If inline layout is not possible, use a menu to fully display the time picker

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Modals

Time pickers can be in modal dialogs above a scrim. However, modals should be used rarely, when the UI is too cluttered for more components.

Dial time pickers are only available in modals.

<!-- m3-spec:cell {"share":2} -->

![A modal showing input time picker above a UI filled with fields for event details.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmukyo1bf-17.png?alt=media>) — 1352×1088, `just m3-spec-images components/time-pickers` → `.m3-spec-cache/images/components/time-pickers/guidelines-14.png`

Modals block all other actions when active, though can save space in a busy UI

<!-- /m3-spec:row -->

### Adaptive design

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Scroll and input time pickers can resize to fit the container they’re placed in. Each field should resize evenly.

<!-- m3-spec:cell {"share":2} -->

Video: A calendar app using inline scroll time picker that expands when moving from compact to larger breakpoints. — 1352×1088, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmukyuab1-GM3%20-%20Time%20Picker%20-%20Guidelines%2018%20-%20IA%20-%20v02.mp4?alt=media>

Scroll fields should expand in larger panes to allow for larger tap targets

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Dial time pickers should swap orientation or variant depending on the [breakpoint](../foundations/layout/breakpoints.md) and available vertical space. Avoid adding scrolling to dial time pickers.

For example:

- At larger breakpoints with more space, swap from the vertical to horizontal dial time picker
- When vertical space is reduced, like rotating a phone, swap to the landscape dial picker to avoid scrolling or cutting off the dial
- When vertical space is very limited, or the interface is zoomed in, swap from dial to a scroll or input time picker

<!-- m3-spec:cell {"share":2} -->

![A dial time picker in vertical configuration, which is too tall for mobile in landscape mode.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmukyxufn-19_dont.png?alt=media>) — 1352×1000, `just m3-spec-images components/time-pickers` → `.m3-spec-cache/images/components/time-pickers/guidelines-15.png`

**Don't**

Don’t cut off the dial time picker. Instead, swap to horizontal orientation, or to another time picker.

<!-- /m3-spec:row -->

### Behavior

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Scroll time pickers

Swipe the scroll fields to select a time value. Values snap into place when released.

Tap the inactive value above or below to navigate to it.

The keyboard icon swaps the component to an input time picker.

<!-- m3-spec:cell {"share":2} -->

Video: Scroll time picker with options to swipe and tap, or select the keyboard icon for direct input. — 1352×830, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmul1fz56-GM3%20-%20Time%20Picker%20-%20Guidelines%2019%20-%20IA%20-%20v01.mp4?alt=media>

The scroll time picker supports both scrolling and direct input

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Dial time pickers

When the dial time picker is opened, the hour field is selected by default. Once hour is selected by dial, the minutes field will activate to then select minutes by dial.

Selecting either field will reactivate the corresponding dial to select another option.

The keyboard icon swaps the component to an input time picker.

<!-- m3-spec:cell {"share":2} -->

Video: Dial time picker with hour field selected, and keyboard icon to access direct input. — 1352×1190, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmul1ikkm-GMe-%20Time%20Pickers%20-%20Guidelines%2021%20-%20IA%20-v02.mp4?alt=media>

The dial time picker supports both direct and dial input

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Input time picker

Select a text field to activate the keyboard entry and input a time value.

Errors should appear below the time picker, and highlight the invalid field with an error color scheme.

<!-- m3-spec:cell {"share":2} -->

![Input time picker with swiping icon to access scroll selector.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmul1msdq-22-VQA.png?alt=media>) — 1352×1364, `just m3-spec-images components/time-pickers` → `.m3-spec-cache/images/components/time-pickers/guidelines-16.png`

The swipe icon allows the input selector to switch to scroll selector

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Modals & motion

When appearing in a modal, time pickers use [appearing and disappearing transitions](dialogs.md#guidelines) similar to dialogs.

The **OK** button confirms the selection and closes the modal. The **Cancel** button, and interacting on the scrim, dismisses the changes and closes the modal.

<!-- m3-spec:cell {"share":2} -->

Video: Time picker enter and exit transitions based on dialogs. — 1352×1280, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmul1scnh-GM3-%20Time%20Pickers%20-%20Guidelines%2023%20-%20IA-%20v02.mp4?alt=media>

**OK** or **Cancel** closes the modal

<!-- /m3-spec:row -->

## Accessibility

### Use cases

People should be able to use assistive technology to:

- Select or enter hours, minutes, seconds, or milliseconds
- Choose between 12-hour or 24-hour clock format
- Enter time selection directly using input fields

### Interaction & style

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Material requires time pickers to allow direct time entry through text input in addition to the scroll and dial selector. This toggle is built into the component by default.

Allowing text input makes it easier for those using keyboard [inputs](../foundations/interaction/inputs.md) rather than touch screens.

<!-- m3-spec:cell {"share":2} -->

![Time picker with active manual text input for hours.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmul2bxcw-01.png?alt=media>) — 1352×600, `just m3-spec-images components/time-pickers` → `.m3-spec-cache/images/components/time-pickers/accessibility-1.png`

Text input is available for both dial and scroll time pickers

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Targets

Targets for a scroll field’s inactive values need to be at least 48dp high.

The tap targets for the AM/PM button and input toggle need to be at least 48x48dp.

<!-- m3-spec:cell {"share":2} -->

![Diagram showing scroll fields' target sizes.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmul2f323-02.png?alt=media>) — 1352×600, `just m3-spec-images components/time-pickers` → `.m3-spec-cache/images/components/time-pickers/accessibility-2.png`

Scroll fields, whether active or inactive, must be at least 48dp high

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Targets for each dial item need to be at least 48x48dp.

<!-- m3-spec:cell {"share":2} -->

![Dial time picker selector specs, selecting hour 7.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmul2ijk3-03.png?alt=media>) — 1352×600, `just m3-spec-images components/time-pickers` → `.m3-spec-cache/images/components/time-pickers/accessibility-3.png`

Dial targets should be a minimum of 48x48dp

<!-- /m3-spec:row -->

### Keyboard navigation

| **Keys** | **Actions** |
| --- | --- |
| **Tab** | Focus lands on (non-disabled) time slot, and moves to the next element |
| **Shift** + **Tab** | Focus moves to the previous element |
| **Arrow keys** | Focus moves between hours or minutes, once hour or minute field is selected.<br>When AM/PM radio group is focused, selection moves between AM and PM.<br>Up / down moves to previous / next option in scroll field. |
| **Space** or **Enter** | Activates the (non-disabled) time slot or button.<br>Allows direct entry of numbers in input.<br>Confirms hour and minute for dial, input, and scroll. |

### Labeling elements

The hour and minute fields have different roles depending on the type of time picker.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Accessibility tag on a dial time picker's hour field lists “Toggle” for the element.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmwds4viy-04.png?alt=media>) — 656×756, `just m3-spec-images components/time-pickers` → `.m3-spec-cache/images/components/time-pickers/accessibility-4.png`

On dial time pickers, the fields are toggles, not directly editable text fields

<!-- m3-spec:cell {"share":1} -->

![Accessibility tag on an input time picker's hour field lists “Text input” for role.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmwds50lv-05.png?alt=media>) — 656×756, `just m3-spec-images components/time-pickers` → `.m3-spec-cache/images/components/time-pickers/accessibility-5.png`

On input time pickers, the fields are text inputs

<!-- m3-spec:cell {"share":1} -->

![Accessibility tag on a scroll time picker's hour field lists “Rotor” for element.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmwds55qr-06.png?alt=media>) — 656×756, `just m3-spec-images components/time-pickers` → `.m3-spec-cache/images/components/time-pickers/accessibility-6.png`

On scroll time pickers, the fields are rotors

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The AM/PM buttons use a **radio group** role, as only one can be selected at a time.

<!-- m3-spec:cell {"share":2} -->

![Accessibility tag on the AM button lists “Label: AM, Role: Button.”](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmwds2ksd-07.png?alt=media>) — 1352×642, `just m3-spec-images components/time-pickers` → `.m3-spec-cache/images/components/time-pickers/accessibility-7.png`

The AM/PM buttons are **radio group**. Selecting one unselects the other.

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Each hour on the dial input is listed out of 12 for a 12-hour dial. Minutes are listed out of 60. Examples:

- “Hour 7 of 12”
- “Hour 23”
- “Minute 24 of 60”

<!-- m3-spec:cell {"share":2} -->

![Accessibility tag on the time picker's dial selector lists "Hour 7 of 12.”](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmul346rr-08.png?alt=media>) — 1352×600, `just m3-spec-images components/time-pickers` → `.m3-spec-cache/images/components/time-pickers/accessibility-8.png`

The label on a dial time picker shows the hour out of 12, on a 12-hour dial

<!-- /m3-spec:row -->

| **Element** | **Accessibility label** | **Role (Wiz and Jetpack Compose)** | **Role (Android Views)** |
| --- | --- | --- | --- |
| Hour input | Hour | Text input | Text input |
| Hour scroll | Hour | Rotor (element) | Rotor (element) |
| Hour dial | Hour | Toggle (element) | Toggle (element) |
| Minute input | Minute | Text input | Text input |
| Minute dial | Minute | Rotor (element) | Rotor (element) |
| Minute toggle | Minute | Toggle (element) | Toggle (element) |
| AM/PM selection | AM<br>PM | Radio group | Radio group |
| Picker toggle button | Toggle input picker<br>Toggle dial picker<br>Toggle scroll picker | Button | Button |
| Cancel button | Cancel | Button | Button |
| OK button | OK | Button | Button |
| Clock dial time selection | 12-hour: Hour {Value} of 12<br>24-hour: Hour {Value}<br>Minutes: Minute {Value} of 60 | Button | Button |

### Navigation

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Initial focus

Initial focus lands on the hour field.

<!-- m3-spec:cell {"share":2} -->

![Dial time picker with hour in focus.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmwds3l1s-09.png?alt=media>) — 1352×600, `just m3-spec-images components/time-pickers` → `.m3-spec-cache/images/components/time-pickers/accessibility-9.png`

The hour field is focused first

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Dial navigation

**Tab** to move through the hour, minute, and AM/PM options. Use arrow keys to toggle between AM and PM, and **Enter** to select.

**Enter** on the hour or minute field will allow selection of specific numbers. Once focus moves to the dial, it begins on minute 0 or hour 12. **Right** or **Down** will move through hours or minutes clockwise. **Left** or **Up** will move counter-clockwise.

Selecting **Enter** will confirm hour or minute.

<!-- m3-spec:cell {"share":2} -->

Video: A dial time picker with Tab and Left key moving the dial selector clockwise. — 1352×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmul49fpq-GMe-%20Time%20Pickers%20-%20Accessibility%2010%20-%20IA%20-%20V01.mp4?alt=media>

**Right** or **Down** moves the dial clockwise. **Left** or **Up** moves the dial counter-clockwise.

<!-- /m3-spec:row -->
