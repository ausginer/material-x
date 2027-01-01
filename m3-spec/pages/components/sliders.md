# Sliders

This is a copy. The official page wins wherever this copy differs. Official pages:

- Overview: <https://m3.material.io/components/sliders/overview>
- Specs: <https://m3.material.io/components/sliders/specs>
- Guidelines: <https://m3.material.io/components/sliders/guidelines>
- Accessibility: <https://m3.material.io/components/sliders/accessibility>

Material Design 3 content by Google LLC, from the official pages above, under CC BY 4.0 (<https://creativecommons.org/licenses/by/4.0/>). Modified: converted to Markdown, without the site's chrome, images and baseline content, and with token values from tproc's store at its release ⟨2026-12-01_23-50-07⟩. This project isn't affiliated with, sponsored by or endorsed by Google. Page release 2026-12-17_12-20-16, pulled on 2026-12-30.

Left out of this copy:

- the M3 column of a variant table, Specs tab, an M3 and an M3 Expressive column — <https://m3.material.io/components/sliders/specs#cba2ecd7-b886-4c30-bb49-32d6a2b65ec8>
- the M3 column of a variant table, Specs tab, an M3 and an M3 Expressive column — <https://m3.material.io/components/sliders/specs#58ee99ee-6c3d-4fa6-a2ae-4d3c11d05b68>

## Overview

- Three variants: Standard, centered, range
- Has five sizes, vertical and horizontal orientation, and an optional inset icon
- Sliders should present the full range of available values
- The slider value should take effect immediately

Video: A vertical slider changes the brightness of bedroom lights. — 2048×1048, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm7ll9aj1-GM3_Expressive_Slider_Overview_01_IA_V01.mp4?alt=media>

Sliders change values along a range

### Availability & resources

The status of this component on each platform is on the official page: <https://m3.material.io/components/sliders/overview>.

### M3 Expressive update

**May 2025**

The slider includes expressive configurations for orientation, shape sizes, and an inset icon. [More on M3 Expressive](https://m3.material.io/blog/building-with-m3-expressive)

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Updated on Android Views (MDC-Android) and Jetpack Compose.

Variants and naming:

- Changed **continuous** slider to **standard** slider
- The **discrete** slider is now the **stops** configuration

New configurations:

- Orientation: Horizontal, vertical
- Optional inset icon (standard slider only)
- Sizes: XS (existing default), S, M, L, XL

<!-- m3-spec:cell {"share":2} -->

![3 M3 Expressive sliders.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm7lii3kv-02.png?alt=media>) — 1352×736, `just m3-spec-images components/sliders` → `.m3-spec-cache/images/components/sliders/overview-1.png`

1. Standard slider
2. Centered slider
3. Range slider

<!-- /m3-spec:row -->

### Previous updates

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Visual refresh to improve non-text contrast

**Dec 2023:** Updated on Android Views (MDC-Android) and Jetpack Compose.

- **Configuration:** Added centered configuration and range selection
- **Shape:** New shape for slider tracks and handles. Slider elements change shape when selected.
- **Motion:** Slider handle adjusts width upon selection. Slider tracks adjust in shape when sliding to the edge.
- **Color:** Refreshed color mappings

<!-- m3-spec:cell {"share":2} -->

![M3 visually-refreshed slider.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm7lirx37-03.png?alt=media>) — 1352×708, `just m3-spec-images components/sliders` → `.m3-spec-cache/images/components/sliders/overview-2.png`

M3 visual refresh: Sliders have a stop indicator, larger label text, and a vertical handle that narrows when pressed. Centered sliders start from the middle instead of the leading edge.

<!-- /m3-spec:row -->

### Differences from M2

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

- **Color**: New color mappings and compatibility with [dynamic color](../styles/color/dynamic.md#choosing-a-source)

<!-- m3-spec:cell {"share":1} -->

![M2 slider.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm7livqfr-04.png?alt=media>) — 656×708, `just m3-spec-images components/sliders` → `.m3-spec-cache/images/components/sliders/overview-3.png`

M2: Sliders have a circular handle and a small label when pressed

<!-- m3-spec:cell {"share":1} -->

![Original M3 slider.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm7liwct9-05.png?alt=media>) — 656×708, `just m3-spec-images components/sliders` → `.m3-spec-cache/images/components/sliders/overview-4.png`

M3: Sliders have new color mappings and support dynamic color

<!-- /m3-spec:row -->

## Specs

### Variants

![3 variants of sliders.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fma6a7kht-01-3P.png?alt=media>) — 2048×736, `just m3-spec-images components/sliders` → `.m3-spec-cache/images/components/sliders/specs-1.png`

1. Standard
2. Centered
3. Range

| Variant | M3 Expressive |
| --- | --- |
| Standard | Available |
| Centered | Available |
| Range | Available |
| Discrete | Available as “stops” configuration |

### Configurations

![Orientation and size configurations of sliders.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fma6a86b2-02-3P.png?alt=media>) — size not given, `just m3-spec-images components/sliders` → `.m3-spec-cache/images/components/sliders/specs-2.png`

1. Orientation: Horizontal, vertical
2. Size: XS, S, M, L, XL

![Optional anatomy configurations of sliders.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fma6a8q7u-03-3P.png?alt=media>) — size not given, `just m3-spec-images components/sliders` → `.m3-spec-cache/images/components/sliders/specs-3.png`

1. Inset icon
2. Stops
3. Value indicator

| Category | Configuration | M3 Expressive |
| --- | --- | --- |
| Inset icon | No (default) | Available |
| Inset icon | Yes | Available |
| Orientation | Horizontal (default) | Available |
| Orientation | Vertical | Available |
| Size | XS (default) | Available |
| Size | S, M, L, XL | Available on Android Views (MDC-Android).<br>Available as tokens on other platforms.\* |
| Stop indicators | No (default), Yes | Available |
| Value Indicator | No (default), Yes | Available |

> \*Configurations only available using tokens don’t have implemented presets in code. To change the size, swap the default size tokens `md.comp.slider` ⟨store 2026-12-01_23-50-07: not a token of the store⟩.**xsmall**.\[...\] with those of the desired size.

### Tokens & specs

Slider tokens are organized into a common token set, and token sets for each size. Switch token sets from the table’s menu. [Learn more about design tokens](../foundations/design-tokens.md#overview)

<!-- m3-spec:tokens {"type":"TOKEN_TABLE","componentId":"0045edb815f2325e"} -->
Token values from tproc's store at release 2026-12-01_23-50-07, in the rendered context.

**Slider** (`md.comp.slider`)

| Token | Value |
| --- | --- |
| `md.comp.slider.active.handle.color` | md.sys.color.primary |
| `md.comp.slider.active.track.outer-corner.corner-size` | md.sys.shape.corner.full |
| `md.comp.slider.active.track.inner-corner.corner-size` | top-left: 0px; top-right: 2px; bottom-right: 2px; bottom-left: 0px |
| `md.comp.slider.disabled.inactive.stop-indicator.container.color` | md.sys.color.on-surface |
| `md.comp.slider.disabled.active.stop-indicator.container.color` | md.sys.color.inverse-on-surface |
| `md.comp.slider.inactive.stop-indicator.container.opacity` | 1 |
| `md.comp.slider.inactive.stop-indicator.container.color` | md.sys.color.on-secondary-container |
| `md.comp.slider.active.stop-indicator.container.opacity` | 1 |
| `md.comp.slider.active.stop-indicator.container.color` | md.sys.color.on-primary |
| `md.comp.slider.stop-indicator.color-selected` | md.sys.color.on-primary |
| `md.comp.slider.value-indicator.label.label-text.color` | md.sys.color.inverse-on-surface |
| `md.comp.slider.value-indicator.container.color` | md.sys.color.inverse-surface |
| `md.comp.slider.pressed.inactive.track.color` | md.sys.color.secondary-container |
| `md.comp.slider.pressed.active.track.color` | md.sys.color.primary |
| `md.comp.slider.focus.inactive.track.color` | md.sys.color.secondary-container |
| `md.comp.slider.focus.active.track.color` | md.sys.color.primary |
| `md.comp.slider.active.handle.shape` | md.sys.shape.corner.full |
| `md.comp.slider.stop-indicator.color` | md.sys.color.on-secondary-container |
| `md.comp.slider.stop-indicator.shape` | md.sys.shape.corner.full |
| `md.comp.slider.disabled.handle.opacity` | 0.38 |
| `md.comp.slider.disabled.inactive.track.opacity` | 0.12 |
| `md.comp.slider.disabled.active.track.opacity` | 0.38 |
| `md.comp.slider.value-indicator.label.label-text.size` | md.sys.typescale.label-large.size |
| `md.comp.slider.value-indicator.label.label-text.line-height` | md.sys.typescale.label-large.line-height |
| `md.comp.slider.value-indicator.label.label-text.tracking` | md.sys.typescale.body-large.tracking |
| `md.comp.slider.value-indicator.active.bottom-space` | md.sys.measurement.space150 |
| `md.comp.slider.value-indicator.label.label-text.weight` | md.sys.typescale.body-large.weight |
| `md.comp.slider.stop-indicator.size` | 4px |
| `md.comp.slider.disabled.handle.width` | 4px |
| `md.comp.slider.focus.handle.width` | 2px |
| `md.comp.slider.value-indicator.label.label-text.font` | md.sys.typescale.label-large.font |
| `md.comp.slider.pressed.handle.width` | 2px |
| `md.comp.slider.hover.handle.width` | 4px |
| `md.comp.slider.stop-indicator.trailing-space` | md.sys.measurement.space50 |
| `md.comp.slider.inactive.track.color` | md.sys.color.secondary-container |
| `md.comp.slider.inactive.track.shape` | md.sys.shape.corner.full |
| `md.comp.slider.active.track.color` | md.sys.color.primary |
| `md.comp.slider.active.handle.padding` | md.sys.measurement.space75 |
| `md.comp.slider.active.handle.trailing-space` | md.sys.measurement.space75 |
| `md.comp.slider.active.handle.leading-space` | md.sys.measurement.space75 |
| `md.comp.slider.active.handle.width` | 4px |
| `md.comp.slider.active.handle.height` | 44px |
| `md.comp.slider.active.track.shape` | md.sys.shape.corner.full |
| `md.comp.slider.handle.color` | md.sys.color.primary |
| `md.comp.slider.handle.shape` | md.sys.shape.corner.full |
| `md.comp.slider.handle.width` | 4px |
| `md.comp.slider.handle.height` | 44px |
| `md.comp.slider.inactive.track.height` | 16px |
| `md.comp.slider.active.track.height` | 16px |
| `md.comp.slider.disabled.inactive.track.color` | md.sys.color.on-surface |
| `md.comp.slider.disabled.active.track.color` | md.sys.color.on-surface |
| `md.comp.slider.pressed.handle.color` | md.sys.color.primary |
| `md.comp.slider.disabled.handle.color` | md.sys.color.on-surface |

Left out of this table, deprecated: `md.comp.slider.disabled.stop-indicator.container.opacity`, `md.comp.slider.disabled.stop-indicator.container.color`, `md.comp.slider.disabled.stop-indicator.color`, `md.comp.slider.disabled.stop-indicator.color-selected`, `md.comp.slider.with-tick-marks.inactive.container.opacity`, `md.comp.slider.with-tick-marks.inactive.container.color`, `md.comp.slider.with-tick-marks.active.container.opacity`, `md.comp.slider.with-tick-marks.active.container.color`, `md.comp.slider.label.container.height`, `md.comp.slider.label.container.color`, `md.comp.slider.active.container.opacity`, `md.comp.slider.inactive.container.opacity`, `md.comp.slider.label.container.elevation`, `md.comp.slider.with-tick-marks.disabled.container.opacity`, `md.comp.slider.with-tick-marks.disabled.container.color`, `md.comp.slider.focus.stop.color`, `md.comp.slider.label.label-text.color`, `md.comp.slider.pressed.stop.color`, `md.comp.slider.hover.stop.color`, `md.comp.slider.hover.handle.color`, `md.comp.slider.label.label-text.type`, `md.comp.slider.label.label-text.font`, `md.comp.slider.label.label-text.weight`, `md.comp.slider.label.label-text.size`, `md.comp.slider.label.label-text.line-height`, `md.comp.slider.label.label-text.tracking`, `md.comp.slider.pressed.state-layer.opacity`, `md.comp.slider.pressed.state-layer.color`, `md.comp.slider.focus.state-layer.opacity`, `md.comp.slider.focus.state-layer.color`, `md.comp.slider.focus.handle.color`, `md.comp.slider.hover.state-layer.opacity`, `md.comp.slider.hover.state-layer.color`, `md.comp.slider.disabled.handle.elevation`, `md.comp.slider.with-tick-marks.container.size`, `md.comp.slider.with-tick-marks.container.shape`, `md.comp.slider.with-overlap.handle.outline.width`, `md.comp.slider.with-overlap.handle.outline.color`, `md.comp.slider.handle.elevation`, `md.comp.slider.handle.shadow-color`, `md.comp.slider.state-layer.size`, `md.comp.slider.track.elevation`, `md.comp.slider.label.label-text.font-size`.

**Slider - Size - Xsmall** (`md.comp.slider.xsmall`)

| Token | Value |
| --- | --- |
| `md.comp.slider.xsmall.inactive.track.shape.trailing` | 8px |
| `md.comp.slider.xsmall.active.handle.height` | 44px |
| `md.comp.slider.xsmall.inactive.track.height` | 16px |
| `md.comp.slider.xsmall.active.track.shape.leading` | 8px |
| `md.comp.slider.xsmall.active.track.height` | 16px |

**Slider - Size - Small** (`md.comp.slider.small`)

| Token | Value |
| --- | --- |
| `md.comp.slider.small.inactive.track.shape.trailing` | 8px |
| `md.comp.slider.small.inactive.track.height` | 24px |
| `md.comp.slider.small.active.handle.height` | 44px |
| `md.comp.slider.small.active.track.shape.leading` | 8px |
| `md.comp.slider.small.active.track.height` | 24px |

**Slider - Size - Medium** (`md.comp.slider.medium`)

| Token | Value |
| --- | --- |
| `md.comp.slider.medium.icon.padding` | 6px |
| `md.comp.slider.medium.icon.size` | 24px |
| `md.comp.slider.medium.active.handle.height` | 52px |
| `md.comp.slider.medium.inactive.track.shape.trailing` | 12px |
| `md.comp.slider.medium.inactive.track.height` | 40px |
| `md.comp.slider.medium.active.track.shape.leading` | 12px |
| `md.comp.slider.medium.active.track.height` | 40px |

**Slider - Size - Large** (`md.comp.slider.large`)

| Token | Value |
| --- | --- |
| `md.comp.slider.large.icon.padding` | 6px |
| `md.comp.slider.large.icon.size` | 24px |
| `md.comp.slider.large.active.handle.height` | 68px |
| `md.comp.slider.large.inactive.track.shape.trailing` | 16px |
| `md.comp.slider.large.inactive.track.height` | 56px |
| `md.comp.slider.large.active.track.shape.leading` | 16px |
| `md.comp.slider.large.active.track.height` | 56px |

**Slider - Size - Xlarge** (`md.comp.slider.xlarge`)

| Token | Value |
| --- | --- |
| `md.comp.slider.xlarge.icon.padding` | 8px |
| `md.comp.slider.xlarge.icon.size` | 32px |
| `md.comp.slider.xlarge.active.handle.height` | 108px |
| `md.comp.slider.xlarge.inactive.track.shape.trailing` | 28px |
| `md.comp.slider.xlarge.inactive.track.height` | 96px |
| `md.comp.slider.xlarge.active.track.shape.leading` | 28px |
| `md.comp.slider.xlarge.active.track.height` | 96px |
<!-- /m3-spec:tokens -->

### Anatomy

![6 elements of a slider.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fma6a99lg-04-3p.png?alt=media>) — size not given, `just m3-spec-images components/sliders` → `.m3-spec-cache/images/components/sliders/specs-4.png`

1. Value indicator (optional)
2. Stop indicators (optional)
3. Active track
4. Handle
5. Inactive track
6. Inset icon (optional)

### Color

![9 color roles of a slider.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fma6aa21o-05-3P.png?alt=media>) — size not given, `just m3-spec-images components/sliders` → `.m3-spec-cache/images/components/sliders/specs-5.png`

Slider color roles used for light and dark schemes:

1. Inverse surface
2. Inverse on surface
3. Primary
4. On primary
5. Primary
6. Secondary container
7. On secondary container
8. On secondary container
9. On primary

### States

![5 states of sliders in light and dark schemes.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fma6aaode-06-3P.png?alt=media>) — size not given, `just m3-spec-images components/sliders` → `.m3-spec-cache/images/components/sliders/specs-6.png`

1. Enabled
2. Disabled
3. Hovered
4. Focused
5. Pressed

### Measurements

![Common slider padding and size measurements.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fma6abaty-07-3P.png?alt=media>) — 2048×600, `just m3-spec-images components/sliders` → `.m3-spec-cache/images/components/sliders/specs-7.png`

Padding and size measurements for common sliders

![Slider padding and size measurements at each size configuration, XS to XL.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fma6absmo-07-3P.png?alt=media>) — size not given, `just m3-spec-images components/sliders` → `.m3-spec-cache/images/components/sliders/specs-8.png`

Padding and size measurements for XS, S, M, L, and XL sliders

| Attribute | XS | S | M | L | XL |
| --- | --- | --- | --- | --- | --- |
| Track height | 16dp | 24dp | 40dp | 56dp | 96dp |
| Label container height | 44dp | 44dp | 44dp | 44dp | 44dp |
| Label container width | 48dp | 48dp | 48dp | 48dp | 48dp |
| Handle height | 44dp | 44dp | 52dp | 68dp | 108dp |
| Handle width | 4dp | 4dp | 4dp | 4dp | 4dp |
| Track shape | 8dp | 8dp | 12dp | 16dp | 28dp |
| Inset icon size | -- | -- | 24dp | 24dp | 32dp |

## Guidelines

Video: Photo editor with sliders labeled pop, sharpen, and denoise being adjusted. — 2048×800, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm7m4gc9t-slider%20motion.mp4?alt=media>

Sliders can adjust values in real time, such as image attributes

### Usage

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Sliders are used to select values along a track. They’re ideal for adjusting settings such as volume and brightness, or changing the intensity of image filters.  
Sliders can use icons or labels to represent a numeric or relative scale.

<!-- m3-spec:cell {"share":2} -->

![Sound settings screen with continuous sliders labeled call volume and alarm volume.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmabg8tbj-02.png?alt=media>) — size not given, `just m3-spec-images components/sliders` → `.m3-spec-cache/images/components/sliders/guidelines-1.png`

Use sliders to pick a value from a range, like volume loudness

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Changes made with sliders must take effect immediately, so people can understand the effects of their selection as they're moving the slider.

<!-- m3-spec:cell {"share":2} -->

Video: The brightness slider changes the screen’s brightness in real time. — 1352×800, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm7llbz94-GM3_Expressive_Slider_guideline_3b_IA_V02%20.mp4?alt=media>

Selection changes are immediate

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

There are three different variants of sliders: **standard**, **centered**, and **range:**  
Standard sliders select one value from a range of values. Use this when the slider should start from zero or the beginning of a sequence.

<!-- m3-spec:cell {"share":1} -->

![Horizontal standard slider with an end stop indicator.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm7lk01w5-04.png?alt=media>) — 656×600, `just m3-spec-images components/sliders` → `.m3-spec-cache/images/components/sliders/guidelines-2.png`

Horizontal standard slider

<!-- m3-spec:cell {"share":1} -->

![Vertical standard slider with an end stop indicator.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm7lk1j0t-05.png?alt=media>) — 656×600, `just m3-spec-images components/sliders` → `.m3-spec-cache/images/components/sliders/guidelines-3.png`

Vertical standard slider

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Centered sliders select a value from a positive and negative value range. Use this when zero, or the default value, is in the middle of the range.

<!-- m3-spec:cell {"share":1} -->

![Horizontal centered slider with a negative value and visible stop indicators at each end.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm7lk3lyv-06.png?alt=media>) — 656×600, `just m3-spec-images components/sliders` → `.m3-spec-cache/images/components/sliders/guidelines-4.png`

Horizontal centered slider

<!-- m3-spec:cell {"share":1} -->

![Vertical centered slider with a negative value and visible stop indicators at each end.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm7lk4tsn-07.png?alt=media>) — 656×600, `just m3-spec-images components/sliders` → `.m3-spec-cache/images/components/sliders/guidelines-5.png`

Vertical centered slider

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Range sliders select two values on one slider to create a range. Use this when defining a minimum and maximum value.  
Avoid using range sliders vertically, as this can add too much cognitive load. People are used to most sliders being horizontal.

<!-- m3-spec:cell {"share":1} -->

![Horizontal range selection slider with 2 values selected, and a stop indicator at each end.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm7lk6981-08.png?alt=media>) — 656×600, `just m3-spec-images components/sliders` → `.m3-spec-cache/images/components/sliders/guidelines-6.png`

**Do**

Horizontal range slider

<!-- m3-spec:cell {"share":1} -->

![Vertical range slider with 2 values selected, and a stop indicator at each end.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm7ln45vm-09%20-%20don't.png?alt=media>) — 656×600, `just m3-spec-images components/sliders` → `.m3-spec-cache/images/components/sliders/guidelines-7.png`

**Don't**

Because of the additional cognitive load of a range slider, avoid using it in vertical orientation.

<!-- /m3-spec:row -->

### Anatomy

![6 elements of a slider.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm7m553sk-04-1.png?alt=media>) — 2048×946, `just m3-spec-images components/sliders` → `.m3-spec-cache/images/components/sliders/guidelines-8.png`

1. Value indicator (optional)
2. Stop indicators (optional)
3. Active track
4. Handle
5. Inactive track
6. Inset icon (optional)

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Track

The track shows the full range of values that can be selected on the slider. It has two sections: active and inactive.

- The **active** section of the track is from the minimum value to the handle. For range sliders, the active track is between the two handles.
- The **inactive** section of the track is from the handle to the maximum value, or outside the two handles of a range slider.

For left-to-right (LTR) languages, the values increase from left to right. For right-to-left (RTL) languages, this is reversed.

<!-- m3-spec:cell {"share":2} -->

![Sliders for font size and display size with stop indicators along the track.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm7lk9dsb-11.png?alt=media>) — 1352×822, `just m3-spec-images components/sliders` → `.m3-spec-cache/images/components/sliders/guidelines-9.png`

The track on a slider shows the available range

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Handle

The handle can be moved along the track to choose a value.  
When sliders have two handles, the handles choose the minimum and maximum values in a range.  
The handle changes shape to indicate when it’s pressed.

<!-- m3-spec:cell {"share":1} -->

![The handle is a vertical line on the current value of the slider. It shrinks in width when selected.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm7lkaurk-12.png?alt=media>) — 656×600, `just m3-spec-images components/sliders` → `.m3-spec-cache/images/components/sliders/guidelines-10.png`

A handle changes shape when it's being pressed or dragged

<!-- m3-spec:cell {"share":1} -->

![2 unselected handles on a slider with range selection.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm7lkbdhm-13.png?alt=media>) — 656×600, `just m3-spec-images components/sliders` → `.m3-spec-cache/images/components/sliders/guidelines-11.png`

Two handles are used for sliders with range selection

<!-- /m3-spec:row -->

### Configurations

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Value

The value displays the specific value that corresponds with the handle’s placement.  
A value appears when interacting with the corresponding handle. For range sliders, only one value should be shown at a time.  
If the value is shown elsewhere, the indicator is not required.

<!-- m3-spec:cell {"share":1} -->

![A value of 50 is above a slider handle in the middle of the track.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flx1s2vu5-13.png?alt=media>) — 656×600, `just m3-spec-images components/sliders` → `.m3-spec-cache/images/components/sliders/guidelines-12.png`

A value can appear while the handle is being pressed or dragged

<!-- m3-spec:cell {"share":1} -->

![A value of 75 is above the pressed range slider handle. The unselected slider doesn’t show the value.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm7lkclo7-14.png?alt=media>) — 656×600, `just m3-spec-images components/sliders` → `.m3-spec-cache/images/components/sliders/guidelines-13.png`

For range sliders, the value only appears on one handle at a time

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Instead of showing the built-in value label, a separate text input field can be added outside of the slider. If this is added, the slider and value in this text field should automatically update to match each other.

Make sure people can tab to the text field directly after the slider.

<!-- m3-spec:cell {"share":2} -->

Video: Navigating to an adjacent text label, changing the value to 100 using arrow keys. The slider auto-updates based on input value. — 1352×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flx2tgm3i-GM3-Components-Sliders-3-v01.mp4?alt=media>

Use **Tab** to navigate to values that are shown outside the slider, like a text input field

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Stop indicators

Stop indicators show which predetermined values can be chosen on the slider. The slider handle snaps to the closest stop.  
Avoid having too many stop indicators on a slider, because it can become visually crowded and difficult to adjust the value.  
All sliders have stops at the end of the inactive track to ensure at least a 3:1 contrast with the background. If the inactive track has this level of contrast already, the end stops can be removed.

<!-- m3-spec:cell {"share":2} -->

![Stop indicators are equally spaced out on a slider.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flx1s1ozg-10.png?alt=media>) — 1352×600, `just m3-spec-images components/sliders` → `.m3-spec-cache/images/components/sliders/guidelines-14.png`

Stop indicators show each available value on a slider

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Icons or text can be added outside the slider to indicate the range of values and make the slider more accessible. This can be used instead of a stop indicator.

<!-- m3-spec:cell {"share":2} -->

![Plus and minus icons on each end of the slider.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm7lkfou6-17.png?alt=media>) — 1352×600, `just m3-spec-images components/sliders` → `.m3-spec-cache/images/components/sliders/guidelines-15.png`

Plus and minus icons, or text, can be added to the left and right of the slider

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Orientation

Sliders can be oriented either horizontally or vertically, depending on what is best for your use case.

<!-- m3-spec:cell {"share":1} -->

![Horizontal slider.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm7lkhuu1-18.png?alt=media>) — 656×600, `just m3-spec-images components/sliders` → `.m3-spec-cache/images/components/sliders/guidelines-16.png`

Standard slider in horizontal orientation

<!-- m3-spec:cell {"share":1} -->

![Vertical slider. Zero is at the bottom.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm7lkj1b8-19.png?alt=media>) — 656×600, `just m3-spec-images components/sliders` → `.m3-spec-cache/images/components/sliders/guidelines-17.png`

Standard slider in vertical orientation

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Inset icon

Standard sliders that are M, L, or XL can include an icon within the track. This icon should illustrate what the slider controls. Avoid adding inset icons to XS or S sliders.  
When there’s not enough space for the icon on the active track, like at a low value, the icon moves to the inactive track.  
Consider swapping which icon is displayed at zero, like a volume icon becoming a mute icon.

<!-- m3-spec:cell {"share":1} -->

![Inset icon on the active track when the handle is at 50%, and on the inactive track when the handle is at 0.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm7lkmte8-20.png?alt=media>) — 656×600, `just m3-spec-images components/sliders` → `.m3-spec-cache/images/components/sliders/guidelines-18.png`

**Do**

Inset icons change placement based on the handle

<!-- m3-spec:cell {"share":1} -->

![An inset icon on an XS slider. The icon bounds are cut off by the slider container.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm7lni1k4-21%20-%20don't.png?alt=media>) — 656×600, `just m3-spec-images components/sliders` → `.m3-spec-cache/images/components/sliders/guidelines-19.png`

**Don't**

Don’t use an inset icon with sliders that have track thicknesses under 40dp

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Don’t use inset icons on centered or range sliders. It makes it unclear where the start of the slider is.

<!-- m3-spec:cell {"share":1} -->

![Centered slider with an inset icon on one end, and a stop indicator on the other.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm7lnlfie-22%20-%20don't.png?alt=media>) — 656×600, `just m3-spec-images components/sliders` → `.m3-spec-cache/images/components/sliders/guidelines-20.png`

**Don't**

Don’t use an inset icon on a centered slider

<!-- m3-spec:cell {"share":1} -->

![Range slider with an inset icon on one end, and a stop indicator on the other.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm7lnor7e-23%20-%20don't.png?alt=media>) — 656×600, `just m3-spec-images components/sliders` → `.m3-spec-cache/images/components/sliders/guidelines-21.png`

**Don't**

Don’t use an inset icon on a range slider

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Size

Sliders come in different sizes: XS, S, M, L, and XL. Use larger sizes to increase the targets and provide a larger visual emphasis.  
The active and inactive tracks should always be the same size.

<!-- m3-spec:cell {"share":2} -->

![5 sizes of sliders.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm7lkolpk-24.png?alt=media>) — 1352×1104, `just m3-spec-images components/sliders` → `.m3-spec-cache/images/components/sliders/guidelines-22.png`

1. XS: 16dp
2. S: 24dp
3. M: 40dp
4. L: 56dp
5. XL: 96dp

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

XL sliders should be reserved for hero moments, where the slider itself is the most important element on the page.

<!-- m3-spec:cell {"share":2} -->

![An XL slider used to adjust living room temperature on mobile. No other controls are on screen.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm7lkr4j4-25.png?alt=media>) — 1352×934, `just m3-spec-images components/sliders` → `.m3-spec-cache/images/components/sliders/guidelines-23.png`

XL sliders should be the focus of the page

<!-- /m3-spec:row -->

### Behaviors

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Select & drag

Select a value by dragging the handle.

<!-- m3-spec:cell {"share":1} -->

Video: Slider handle moves smoothly. The value increases and decreases by single digits. — 656×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flx2tddmn-GM3-Components-Sliders-4-1-v01.mp4?alt=media>

**Standard slider**: The handle drags smoothly

<!-- m3-spec:cell {"share":1} -->

Video: Slider handle snaps to the nearest multiple of 10 when moved. — 656×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flx2tdv5o-GM3-Components-Sliders-4-2-v01.mp4?alt=media>

**Slider with stop indicators:** The handle snaps to the closest stop indicator while dragged

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Select jump

Select a value by selecting part of the track.

<!-- m3-spec:cell {"share":1} -->

Video: Slider handle moves smoothly to selected value of the slider. — 656×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flx2tec5h-GM3-Components-Sliders-5-1-v01.mp4?alt=media>

**Standard** **slider**: The handle moves to the selected location

<!-- m3-spec:cell {"share":1} -->

Video: Slider handle moves smoothly to the closest stop indicator value. — 656×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flx2tep43-GM3-Components-Sliders-5-2-v01.mp4?alt=media>

**Slider with stop indicators:** The handle moves to the closest stop indicator

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Select & arrow

Select a value using the keyboard.  
**Tab:** Focus lands on handle  
**Arrows:** Selected value increases or decreases by one value or stop indicator  
**Space & arrows:** Selected value increases or decreases by a larger interval or stop indicator

<!-- m3-spec:cell {"share":1} -->

Video: Tab selects the slider, and arrow keys move the value by 1. — 656×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flx2tf2t6-GM3-Components-Sliders-6-1-v01.mp4?alt=media>

**Standard** **slider**: The handle moves one value

<!-- m3-spec:cell {"share":1} -->

Video: Tab selects the slider, and arrow keys move the value by 10. — 656×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flx2tffc3-GM3-Components-Sliders-6-2-v01.mp4?alt=media>

**Slider with stop indicators:** The handle moves to the next stop indicator

<!-- /m3-spec:row -->

## Accessibility

### Use cases

People should be able to do the following using assistive technology:

- Navigate to a slider
- Select a range by controlling a handle along a track
- Get appropriate feedback based on input type

### Interaction & style

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The slider handle shrinks in width and the value appears to provide a visual cue to the user that the handle is being pressed.

**Touch**

When tapped or dragged, the handle width shrinks to provide interaction feedback, and the value appears.

**Cursor**

When hovered, the cursor changes. When clicked and dragged, the handle width shrinks, and the value appears.

<!-- m3-spec:cell {"share":2} -->

Video: Dragging a slider using a mouse cursor and by touch. Handle width shrinks when dragged. — 656×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flx2tjccg-GM3-Components-accessibility-Sliders-1-v01_1.mp4?alt=media>

The slider handle changes width during interaction

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Focus and navigation

Initial focus lands directly on the handle, since it’s the primary interactive element of the slider.

The slider value can then be adjusted using the arrow keys or other keyboard navigation options.

<!-- m3-spec:cell {"share":2} -->

Video: Using keyboard navigation on a slider. Tab to the handle, and use arrow keys to change the value. — 656×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flx2tk5qd-GM3-Components-accessibility-Sliders-2-v01.mp4?alt=media>

Use arrow keys to change the slider value

<!-- /m3-spec:row -->

### Color contrast

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Use visual anchors so the end of the slider’s inactive track has at least 3:1 contrast with the background. The stop indicator makes the end easily visible on most backgrounds.

<!-- m3-spec:cell {"share":2} -->

![The inactive track has contrast below 3:1 with the background. The stop indicator is above 3:1. Slider is accessible.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flx1s6sg3-3.png?alt=media>) — 1352×600, `just m3-spec-images components/sliders` → `.m3-spec-cache/images/components/sliders/accessibility-1.png`

A stop indicator on the inactive track makes it easier to identify the end of the slider on a low-contrast background

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Alternatively, icons or other elements that have a 3:1 contrast with the background can be used to indicate the ends of the slider’s inactive track.

<!-- m3-spec:cell {"share":2} -->

![The inactive track has contrast ratio below 3:1 with the background. The icon is above 3:1. The slider is accessible.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flx1s73wl-4.png?alt=media>) — 1352×600, `just m3-spec-images components/sliders` → `.m3-spec-cache/images/components/sliders/accessibility-2.png`

Icons make it easier to identify the ends of the slider on a low-contrast background

<!-- /m3-spec:row -->

### Keyboard navigation

| Keys | Actions |
| --- | --- |
| Tab | Moves focus to the slider handle |
| Arrows | Increase and decrease the value by one value or one stop indicator |
| Space & Arrows | Increase and decrease the value by one interval or one stop indicator |
| Home or End | Set the slider to the first and last values on the slider |

### Labeling elements

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The accessibility label for a slider is typically the same as the slider's adjacent text label. It should have the **slider** role.

<!-- m3-spec:cell {"share":2} -->

![Annotated aria tags of a slider.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0o6wp1l-5.png?alt=media>) — 1352×684, `just m3-spec-images components/sliders` → `.m3-spec-cache/images/components/sliders/accessibility-3.png`

A slider’s accessibility label should match the adjacent UI text

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

If the UI text is correctly linked to the slider, assistive tech (such as a screenreader) will read the UI text followed by the component’s role.

<!-- m3-spec:cell {"share":2} -->

![Annotated aria tags of a slider with stepper icons.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm3601h6w-6.png?alt=media>) — 1352×706, `just m3-spec-images components/sliders` → `.m3-spec-cache/images/components/sliders/accessibility-4.png`

Icon buttons placed outside the slider should have the button role

<!-- /m3-spec:row -->
