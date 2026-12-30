# Scroll fields

This is a copy. The official page wins wherever this copy differs. Official pages:

- Overview: <https://m3.material.io/components/scroll-fields/overview>
- Specs: <https://m3.material.io/components/scroll-fields/specs>
- Guidelines: <https://m3.material.io/components/scroll-fields/guidelines>
- Accessibility: <https://m3.material.io/components/scroll-fields/accessibility>

Material Design 3 content by Google LLC, from the official pages above, under CC BY 4.0 (<https://creativecommons.org/licenses/by/4.0/>). Modified: converted to Markdown, without the site's chrome, images and baseline content, and with token values from tproc's store at its release ⟨2026-12-01_23-50-07⟩. This project isn't affiliated with, sponsored by or endorsed by Google. Page release 2026-12-17_12-20-16, pulled on 2026-12-30.

## Overview

- Two different modes of input: scroll and input
- Three recommended sizes: small (1-2 digits), medium (3 digits), and large (4 digits)
- Can be finite or an infinitely looping list
- Can be combined to select different measurements and include multiple values

![6 variations of the scroll field at varying widths.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmugk3gzq-01.png?alt=media>) — 2048×804, `just m3-spec-images components/scroll-fields` → `.m3-spec-cache/images/components/scroll-fields/overview-1.png`

Scroll fields come in three sizes: small, medium, and large

### Availability & resources

The status of this component on each platform is on the official page: <https://m3.material.io/components/scroll-fields/overview>.

### M3 Expressive update

The scroll field was introduced in the expressive update. [More on M3 Expressive](https://m3.material.io/blog/building-with-m3-expressive)

## Specs

### Tokens & specs

Select a component variant below to see its elements, attributes, tokens, and their values. [Learn more about design tokens](../foundations/design-tokens.md)

<!-- m3-spec:tokens {"type":"TOKEN_TABLE","componentId":"42f95ef205743188"} -->
Token values from tproc's store at release 2026-12-01_23-50-07, in the rendered context.

**Scroll field** (`md.comp.scroll-field`)

| Token | Value |
| --- | --- |
| `md.comp.scroll-field.hovered.state-layer.opacity` | md.sys.state.hover.state-layer-opacity |
| `md.comp.scroll-field.container-4-digits.min-width` | 186px |
| `md.comp.scroll-field.container-3-digits.min-width` | 120px |
| `md.comp.scroll-field.container-2-digits.min-width` | 100px |
| `md.comp.scroll-field.selection.transition` | md.sys.motion.spring.fast.spatial |
| `md.comp.scroll-field.active.container.outline.width` | 2px |
| `md.comp.scroll-field.item.selected.label-text.type` | md.sys.typescale.emphasized.display-large |
| `md.comp.scroll-field.item.unselected.label-text.type` | md.sys.typescale.display-medium |
| `md.comp.scroll-field.container.shape` | md.sys.shape.corner.large |
| `md.comp.scroll-field.items.gap` | md.sys.measurement.space200 |
| `md.comp.scroll-field.container.min-height` | 120px |
| `md.comp.scroll-field.container.height` | 200px |
| `md.comp.scroll-field.active.caret.color` | md.sys.color.primary |
| `md.comp.scroll-field.active.item.selected.color` | md.sys.color.primary |
| `md.comp.scroll-field.active.container.outline.color` | md.sys.color.primary |
| `md.comp.scroll-field.state-layer.color` | md.sys.color.on-surface |
| `md.comp.scroll-field.item.selected.color` | md.sys.color.on-surface |
| `md.comp.scroll-field.item.unselected.color` | md.sys.color.outline |
| `md.comp.scroll-field.container.color` | md.sys.color.surface-container-lowest |
| `md.comp.scroll-field.active.item.selected.disabled.color` | md.sys.color.on-surface |
| `md.comp.scroll-field.active.container.disabled.outline.opacity` | md.sys.state.disabled.state-layer-opacity |
| `md.comp.scroll-field.active.container.disabled.outline.color` | md.sys.color.on-surface |
| `md.comp.scroll-field.item.disabled.opacity` | md.sys.state.disabled.state-layer-opacity |
| `md.comp.scroll-field.container.disabled.opacity` | md.sys.state.disabled.state-layer-opacity |
| `md.comp.scroll-field.focused.indicator.outline.outer-offset` | md.sys.state.focus-indicator.outer-offset |
| `md.comp.scroll-field.focused.indicator.thickness` | md.sys.state.focus-indicator.thickness |
| `md.comp.scroll-field.focused.state-layer.opacity` | md.sys.state.focus.state-layer-opacity |
| `md.comp.scroll-field.focused.indicator.color` | md.sys.color.secondary |
<!-- /m3-spec:tokens -->

### Anatomy

![Diagram identifying the 6 elements of a scroll field.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmwbncawf-01-3P.png?alt=media>) — 2048×760, `just m3-spec-images components/scroll-fields` → `.m3-spec-cache/images/components/scroll-fields/specs-1.png`

1. Scroll field container
2. Inactive number
3. Active number
4. Selected scroll field container
5. Selected active number
6. Cursor

### Color

Color values are implemented through [design tokens](../foundations/design-tokens.md#overview). For design, this means working with color values that correspond with tokens. For implementation, a color value will be a token that references a value. [Learn more about design tokens](../foundations/design-tokens.md)

![Side-by-side light and dark diagrams indicating the 6 different color elements of a scroll field.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmwbnddfl-02-3P.png?alt=media>) — 2048×860, `just m3-spec-images components/scroll-fields` → `.m3-spec-cache/images/components/scroll-fields/specs-2.png`

Scroll field color roles used for light and dark themes:

1. Surface container lowest
2. Outline
3. On surface
4. Primary
5. Primary
6. Primary

### States

![Side-by-side light and dark diagram showing the 8 interactive states of scroll fields.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmwbneeji-03-3P.png?alt=media>) — 2048×2048, `just m3-spec-images components/scroll-fields` → `.m3-spec-cache/images/components/scroll-fields/specs-3.png`

1. Enabled (inactive)
2. Hovered (inactive)
3. Focused (inactive)
4. Disabled (inactive)
5. Enabled (active)
6. Hovered (active)
7. Focused (active)
8. Disabled (active)

### Measurements

Scroll fields hug the contents by default, down to a minimum width and height per size. In larger windows, the fields can fill the container instead, or have a custom fixed size.

![Diagram of width and height measurements for scroll fields, by number of digits.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmwbnf8lc-04-3P.png?alt=media>) — 2048×760, `just m3-spec-images components/scroll-fields` → `.m3-spec-cache/images/components/scroll-fields/specs-4.png`

1. Small (1-2 digits)
2. Medium (3 digits)
3. Large (4 digits)

### High contrast

High contrast mode is an accessibility feature that aims to maximize legibility by using a limited color palette, like black and white. [Learn more about high contrast](../styles/color/system.md#how-the-system-works)

![Two fields, one with scroll and one with direct input, using high-contrast mode.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmwbng1dh-05-3P.png?alt=media>) — 2048×760, `just m3-spec-images components/scroll-fields` → `.m3-spec-cache/images/components/scroll-fields/specs-5.png`

Scroll field in high-contrast mode

## Guidelines

Video: Close-up of a scroll field component selecting height. — 2048×888, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmugsv6yd-GM3%20-%20Scroll%20Fields%20-%20Guidelines%2001%20-%20IA%20-%20v01.mp4?alt=media>

Scroll fields provide a flexible, focused way for people to input or adjust specific measurements and numeric values

### Usage

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Scroll fields are an expressive way to select from a list of options. They're best used for numbers, but can be customized to many different use cases.

<!-- m3-spec:cell {"share":2} -->

![Fitness app with scroll fields used to set desired heart rate.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmugl9lil-02.png?alt=media>) — 1352×648, `just m3-spec-images components/scroll-fields` → `.m3-spec-cache/images/components/scroll-fields/guidelines-1.png`

Scroll fields are best used for choosing from a list of numbers

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Scroll fields can be used for time selection, as well as other units of measurement like distance, weight, or temperature.

<!-- m3-spec:cell {"share":2} -->

![UI displaying scroll fields setting temperature.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmuglgf16-03.png?alt=media>) — 1352×716, `just m3-spec-images components/scroll-fields` → `.m3-spec-cache/images/components/scroll-fields/guidelines-2.png`

Temperature can be set through paired scroll fields

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Use scroll fields alongside other controls, like [button groups](button-groups.md#overview), to set more specific filters or add greater choice.

If using scroll fields to choose time, use a [time picker](time-pickers.md#overview) instead.

<!-- m3-spec:cell {"share":2} -->

![Bottom sheet with an alarm using scroll fields for time, along with button group options for date of week.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmugln1yz-04.png?alt=media>) — 1352×840, `just m3-spec-images components/scroll-fields` → `.m3-spec-cache/images/components/scroll-fields/guidelines-3.png`

Scroll fields can be used along with options for day to add precision

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Multiple scroll fields can be placed side by side. If each scroll field is tracking a different value, clearly label each field.

<!-- m3-spec:cell {"share":2} -->

![A timer with three scroll fields aligned to hours, minutes, and seconds.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmuglwygr-06.png?alt=media>) — 1352×708, `just m3-spec-images components/scroll-fields` → `.m3-spec-cache/images/components/scroll-fields/guidelines-4.png`

Add labels to scroll fields affecting different values

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Support keyboard input

For accessibility, scroll fields should have an option to swap to text input for keyboard users. Place this button near the scroll field.

In [scroll time pickers](time-pickers.md#overview), this button is built-in.

<!-- m3-spec:cell {"share":2} -->

![Fitness app displaying a field for calories through scroll, with a keyboard icon to switch to text input.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmuglrn65-05.png?alt=media>) — 1352×648, `just m3-spec-images components/scroll-fields` → `.m3-spec-cache/images/components/scroll-fields/guidelines-5.png`

When scroll fields are present, the keyboard icon allows switching to text input

<!-- /m3-spec:row -->

### Anatomy

The scroll field has different parts that can be customized.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Diagram of scroll field listing container, inactive value, and active value.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmugm0z3u-07.png?alt=media>) — 1004×600, `just m3-spec-images components/scroll-fields` → `.m3-spec-cache/images/components/scroll-fields/guidelines-6.png`

1. Scroll field container
2. Inactive value
3. Active value

<!-- m3-spec:cell {"share":1} -->

![Diagram of scroll field elements with an active value and a container using a highlight and cursor.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmugm2pcw-08.png?alt=media>) — 1004×600, `just m3-spec-images components/scroll-fields` → `.m3-spec-cache/images/components/scroll-fields/guidelines-7.png`

1. Selected scroll field container with highlight
2. Selected active value
3. Cursor

<!-- /m3-spec:row -->

### Behavior

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Scrolling

To scroll between values in a field, swipe the field, or tap the inactive value above or below to navigate to it.

<!-- m3-spec:cell {"share":2} -->

Video: ISO values are listed on a camera app, with inactive values scrollable by swiping or selecting the values themselves. — 1352×710, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmugsxvyc-GM3%20-%20Scroll%20Fields%20-%20Guidelines%2009%20-%20IA%20-%20v01.mp4?alt=media>

Scroll through values by swiping or tapping the inactive values

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Motion

Scrolled items snap to always be vertically centered. The active value is darker with an increased font size.

<!-- m3-spec:cell {"share":2} -->

Video: Month and day in separate scroll fields being used for date selection. — 1352×710, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmugt1cdm-GM3%20-%20Scroll%20Field%20-%20Guidelines%2010%20-%20IA%20-%20v01.mp4?alt=media>

The item in the center of the container snaps into place

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Input behavior

When text input is selected, the numeric or standard keyboard can be used to select values.

For strings, the selection should auto-complete based on the initial character entered.

Any errors should appear below the scroll fields, and should highlight the incorrect value.

<!-- m3-spec:cell {"share":2} -->

Video: UI for logging water shows numeric values added by keyboard after first selecting keyboard icon. — 1352×1890, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmugt5bp2-GM3%20-%20Scroll%20Field%20-%20Guidelines%2011%20-%20IA%20-%20v01.mp4?alt=media>

Choosing text input swaps the focused scroll field to a text field

<!-- /m3-spec:row -->

### Sizing

Material recommends only using up to four digits in scroll fields. However, more digits can still be added as needed. There are three size options with their own minimum widths:

- Small (1-2 digits): 100dp
- Medium (3 digits): 144dp
- Large (4 digits): 186dp

![Three different sizes of scroll fields: small with 2 digits, medium with 3 digits, and large with 4 digits.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmugmu4uu-12.png?alt=media>) — 2048×760, `just m3-spec-images components/scroll-fields` → `.m3-spec-cache/images/components/scroll-fields/guidelines-8.png`

1. Small (1-2 digits)
2. Medium (3 digits)
3. Large (4 digits)

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Avoid very long lists in scroll fields, such as consecutive numbers with five or more digits. Values should be quick to scroll to.

To avoid excessive scrolling time, add intervals between values, or use a different component for precise entry, like a [text field](text-fields.md#overview).

<!-- m3-spec:cell {"share":2} -->

![A banking app set to transfer money with the dollar amount running to five digits on a scroll field.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmugmypl9-13-dont.png?alt=media>) — 1352×892, `just m3-spec-images components/scroll-fields` → `.m3-spec-cache/images/components/scroll-fields/guidelines-9.png`

**Don't**

Using five or more digits implies a long scroll time, unless values aren’t consecutive

<!-- /m3-spec:row -->

### Placement

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Inline is preferred

Whenever possible, place scroll fields inline with content. When scroll fields are inline, people can easily see surrounding content.

<!-- m3-spec:cell {"share":2} -->

![Camera app showing values for aperture and shutter speed above a scroll field to select ISO value.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmugn8qe3-14.png?alt=media>) — 1352×710, `just m3-spec-images components/scroll-fields` → `.m3-spec-cache/images/components/scroll-fields/guidelines-10.png`

Inline scroll fields are ideal for multiple values that should be set together, like ISO, shutter speed, and aperture camera settings

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Non-modal dialog

When scroll fields can’t be placed inline, use a popup container like a non-modal [dialog](dialogs.md#overview).

<!-- m3-spec:cell {"share":2} -->

![An option to select a “custom amount” produces 2 scroll fields as a non-modal dialog to select total amount in ounces or liters.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmugpm1gf-15.png?alt=media>) — 1352×672, `just m3-spec-images components/scroll-fields` → `.m3-spec-cache/images/components/scroll-fields/guidelines-11.png`

When space is limited, scroll fields can be placed in a non-modal dialog

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Modal dialog

Modal dialogs should be used rarely, when the UI is too cluttered for a non-modal dialog.

<!-- m3-spec:cell {"share":2} -->

![A modal listing temperature settings through two scroll fields.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmugpp75h-16-caution.png?alt=media>) — 1352×600, `just m3-spec-images components/scroll-fields` → `.m3-spec-cache/images/components/scroll-fields/guidelines-12.png`

**Caution**

Scroll fields can be placed in modals if needed

<!-- /m3-spec:row -->

### Adaptive design

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

On larger screens, consider increasing scroll field height and width to more comfortably fill the containers they’re placed within.

<!-- m3-spec:cell {"share":2} -->

Video: Scroll fields adapt to smaller or larger device size, filling the space. — 1352×750, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmugtau30-GM3%20-%20Scroll%20Field%20-%20Guidelines%2017%20-%20IA%20-%20v01.mp4?alt=media>

A taller and wider scroll field better fits the larger layout

<!-- /m3-spec:row -->

#### Customizations

Scroll fields can be customized to have a fixed size, or to adapt in size depending on the space they’re placed in. To preserve usability:

- Visually crop inactive values to indicate that more values are available by scrolling
- Corner radius shouldn't be less than 16dp

![Custom widths for a scroll field.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmugpyfqy-18.png?alt=media>) — 2048×760, `just m3-spec-images components/scroll-fields` → `.m3-spec-cache/images/components/scroll-fields/guidelines-13.png`

Scroll fields are customizable to fit panes of any size

## Accessibility

### Use cases

People should be able to use assistive technology to:

- Select or enter values and units of measurement
- Enter measurement selection manually using input fields

### Interaction & style

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Include both swipe & text input options

Any scroll field needs a way to also input text with a keyboard, like a [toggle button](icon-buttons.md#overview) next to the scroll fields, or a separate [text field](text-fields.md#overview).

Material's [scroll time picker](time-pickers.md#overview) has a built-in button that toggles to an [input time picker](time-pickers.md#overview). Consider using a similar pattern.

<!-- m3-spec:cell {"share":2} -->

Video: The keyboard toggle on a scroll field activates input mode and allows direct entry of liters. — 1352×1890, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmuguspn0-GM3%20-%20Scroll%20Field%20-%20Guidelines%2011%20-%20IA%20-%20v01.mp4?alt=media>

Scroll fields are always paired with an input toggle in time pickers to allow text input

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Targets

Targets for inactive values need to maintain a minimum height of 48dp, which stretches outside the container by default.

<!-- m3-spec:cell {"share":2} -->

![Diagram showing scroll field’s tap targets.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmugql74i-02.png?alt=media>) — 1352×600, `just m3-spec-images components/scroll-fields` → `.m3-spec-cache/images/components/scroll-fields/accessibility-1.png`

All inactive values present should have a minimum 48dp height

<!-- /m3-spec:row -->

### Keyboard navigation

| Keys | Actions |
| --- | --- |
| **Tab** | Focus lands on scroll field |
| **Space** or **Enter** | Activates the scroll field |
| **Up** / **Down** | Selects option above or below in scroll field’s list |
