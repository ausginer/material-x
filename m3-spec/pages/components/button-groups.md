# Button groups

This is a copy. The official page wins wherever this copy differs. Official pages:

- Overview: <https://m3.material.io/components/button-groups/overview>
- Specs: <https://m3.material.io/components/button-groups/specs>
- Guidelines: <https://m3.material.io/components/button-groups/guidelines>
- Accessibility: <https://m3.material.io/components/button-groups/accessibility>

Material Design 3 content by Google LLC, from the official pages above, under CC BY 4.0 (<https://creativecommons.org/licenses/by/4.0/>). Modified: converted to Markdown, without the site's chrome, images and baseline content, and with token values from tproc's store at its release ⟨2026-12-17_12-20-16⟩. This project isn't affiliated with, sponsored by or endorsed by Google. Page release 2026-12-17_12-20-16, pulled on 2026-12-30.

Left out of this copy:

- the M3 column of a variant table, Specs tab, an M3 and an M3 Expressive column — <https://m3.material.io/components/button-groups/specs#8a5b7cce-c0a7-491b-b769-b04fd3a0bf71>
- the M3 column of a variant table, Specs tab, an M3 and an M3 Expressive column — <https://m3.material.io/components/button-groups/specs#94015b57-0f39-4566-8592-8b6c604bead6>

## Overview

- Two variants: **standard** and **connected**
- Applies shape morph when pressed and selected
- Connected button groups replace the [segmented button](https://m3.material.io/components/segmented-buttons/overview)
- Works with all button sizes: XS, S, M, L, and XL
- Support for single-select, multi-select, and selection-required

![A standard button group and a segmented button group.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm4sskpfx-1_alt.png?alt=media>) — 2048×978, `just m3-spec-images components/button-groups` → `.m3-spec-cache/images/components/button-groups/overview-1.png`

Button groups can contain buttons and icon buttons

### Availability & resources

The status of this component on each platform is on the official page: <https://m3.material.io/components/button-groups/overview>.

### M3 Expressive update

Button groups apply shape, motion, and width changes to [buttons](buttons.md#overview) and [icon buttons](icon-buttons.md#overview) to make them more interactive. [More on M3 Expressive](https://m3.material.io/blog/building-with-m3-expressive)

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

**May 2025**

New component added to catalog.  
Variants and naming:

- Added standard button group
- Added connected button group
  - Use instead of [segmented button](https://m3.material.io/components/segmented-buttons/overview), which is no longer recommended

Configurations:

- Works with all button sizes: XS, S, M, L, and XL
- Applies default shape to all buttons: round or square

<!-- m3-spec:cell {"share":2} -->

![Standard button group in 3 of 5 available sizes, and segmented button group with just icon buttons and just common buttons.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0ca0qix-1.png?alt=media>) — 1352×1186, `just m3-spec-images components/button-groups` → `.m3-spec-cache/images/components/button-groups/overview-2.png`

Button groups are containers that hold buttons of many shapes and sizes

<!-- /m3-spec:row -->

## Specs

### Variants

![Various colors and shapes of standard and connected button groups.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fma6nan75-01-3P.png?alt=media>) — size not given, `just m3-spec-images components/button-groups` → `.m3-spec-cache/images/components/button-groups/specs-1.png`

1. Standard button group
2. Connected button group

| Variant | M3 Expressive |
| --- | --- |
| Standard button group | Available |
| Connected button group | Available |

### Configurations

![Five sizes of button groups and two shapes of button groups.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmae9tpw8-standard.png?alt=media>) — size not given, `just m3-spec-images components/button-groups` → `.m3-spec-cache/images/components/button-groups/specs-2.png`

Configurations for both variants of button groups:

1. Extra small
2. Small
3. Medium
4. Large
5. Extra large
6. Single-select and multi-select
7. Round and square

| Category | Configuration | M3 Expressive |
| --- | --- | --- |
| Size | XS, S, M, L, XL | Available |
| Default shape | Round, square | Available |
| Selection | Single-select, multi-select, selection-required | Available |

### Tokens & specs

Standard and connected button group tokens are organized by size. Select the variant and size from the token set menu. Go to the [button](buttons.md#specs) and [icon button](icon-buttons.md#specs) pages to view their tokens. [Learn about design tokens](../foundations/design-tokens.md#overview)

<!-- m3-spec:tokens {"type":"TOKEN_TABLE","componentId":"082d7fd6e058b011","sets":["Button group standard - Size - Xsmall","Button group standard - Size - Small","Button group standard - Size - Medium","Button group standard - Size - Large","Button group standard - Size - Xlarge","Button group connected - Size - Xsmall","Button group connected - Size - Small","Button group connected - Size - Medium","Button group connected - Size - Large","Button group connected - Size - Xlarge"]} -->
Token values from tproc's store at release 2026-12-17_12-20-16, in the rendered context.

**Button group standard - Size - Xsmall** (`md.comp.button-group.standard.xsmall`)

| Token | Value |
| --- | --- |
| `md.comp.button-group.standard.xsmall.pressed.item.width.motion.spring.dampening` | md.sys.motion.spring.fast.spatial.damping |
| `md.comp.button-group.standard.xsmall.pressed.item.width.motion.spring.stiffness` | md.sys.motion.spring.fast.spatial.stiffness |
| `md.comp.button-group.standard.xsmall.pressed.item.width.multiplier` | 15% |
| `md.comp.button-group.standard.xsmall.container.height` | 32px |
| `md.comp.button-group.standard.xsmall.between-space` | 18px |

**Button group standard - Size - Small** (`md.comp.button-group.standard.small`)

| Token | Value |
| --- | --- |
| `md.comp.button-group.standard.small.pressed.item.width.motion.spring.dampening` | md.sys.motion.spring.fast.spatial.damping |
| `md.comp.button-group.standard.small.pressed.item.width.motion.spring.stiffness` | md.sys.motion.spring.fast.spatial.stiffness |
| `md.comp.button-group.standard.small.pressed.item.width.multiplier` | 15% |
| `md.comp.button-group.standard.small.container.height` | 40px |
| `md.comp.button-group.standard.small.between-space` | md.sys.measurement.space150 |

**Button group standard - Size - Medium** (`md.comp.button-group.standard.medium`)

| Token | Value |
| --- | --- |
| `md.comp.button-group.standard.medium.pressed.item.width.motion.spring.dampening` | md.sys.motion.spring.fast.spatial.damping |
| `md.comp.button-group.standard.medium.pressed.item.width.motion.spring.stiffness` | md.sys.motion.spring.fast.spatial.stiffness |
| `md.comp.button-group.standard.medium.pressed.item.width.multiplier` | 15% |
| `md.comp.button-group.standard.medium.container.height` | 56px |
| `md.comp.button-group.standard.medium.between-space` | md.sys.measurement.space100 |

**Button group standard - Size - Large** (`md.comp.button-group.standard.large`)

| Token | Value |
| --- | --- |
| `md.comp.button-group.standard.large.pressed.item.width.motion.spring.dampening` | md.sys.motion.spring.fast.spatial.damping |
| `md.comp.button-group.standard.large.pressed.item.width.motion.spring.stiffness` | md.sys.motion.spring.fast.spatial.stiffness |
| `md.comp.button-group.standard.large.pressed.item.width.multiplier` | 15% |
| `md.comp.button-group.standard.large.container.height` | 96px |
| `md.comp.button-group.standard.large.between-space` | md.sys.measurement.space100 |

**Button group standard - Size - Xlarge** (`md.comp.button-group.standard.xlarge`)

| Token | Value |
| --- | --- |
| `md.comp.button-group.standard.xlarge.pressed.item.width.motion.spring.dampening` | md.sys.motion.spring.fast.spatial.damping |
| `md.comp.button-group.standard.xlarge.pressed.item.width.motion.spring.stiffness` | md.sys.motion.spring.fast.spatial.stiffness |
| `md.comp.button-group.standard.xlarge.pressed.item.width.multiplier` | 15% |
| `md.comp.button-group.standard.xlarge.container.height` | 136px |
| `md.comp.button-group.standard.xlarge.between-space` | md.sys.measurement.space100 |

**Button group connected - Size - Xsmall** (`md.comp.button-group.connected.xsmall`)

| Token | Value |
| --- | --- |
| `md.comp.button-group.connected.xsmall.selected.inner-corner.corner-size` | 50% |
| `md.comp.button-group.connected.xsmall.pressed.inner-corner.corner-size` | md.sys.shape.corner-value.extra-small |
| `md.comp.button-group.connected.xsmall.inner-corner.corner-size` | md.sys.shape.corner-value.small |
| `md.comp.button-group.connected.xsmall.container.height` | 32px |
| `md.comp.button-group.connected.xsmall.between-space` | md.sys.measurement.space25 |
| `md.comp.button-group.connected.xsmall.container.shape` | md.sys.shape.corner.full |

**Button group connected - Size - Small** (`md.comp.button-group.connected.small`)

| Token | Value |
| --- | --- |
| `md.comp.button-group.connected.small.selected.inner-corner.corner-size` | 50% |
| `md.comp.button-group.connected.small.pressed.inner-corner.corner-size` | md.sys.shape.corner-value.extra-small |
| `md.comp.button-group.connected.small.inner-corner.corner-size` | md.sys.shape.corner-value.small |
| `md.comp.button-group.connected.small.container.height` | 40px |
| `md.comp.button-group.connected.small.between-space` | md.sys.measurement.space25 |
| `md.comp.button-group.connected.small.container.shape` | md.sys.shape.corner.full |

**Button group connected - Size - Medium** (`md.comp.button-group.connected.medium`)

| Token | Value |
| --- | --- |
| `md.comp.button-group.connected.medium.selected.inner-corner.corner-size` | 50% |
| `md.comp.button-group.connected.medium.pressed.inner-corner.corner-size` | md.sys.shape.corner-value.extra-small |
| `md.comp.button-group.connected.medium.inner-corner.corner-size` | md.sys.shape.corner-value.small |
| `md.comp.button-group.connected.medium.container.height` | 56px |
| `md.comp.button-group.connected.medium.between-space` | md.sys.measurement.space25 |
| `md.comp.button-group.connected.medium.container.shape` | md.sys.shape.corner.full |

**Button group connected - Size - Large** (`md.comp.button-group.connected.large`)

| Token | Value |
| --- | --- |
| `md.comp.button-group.connected.large.pressed.inner-corner.corner-size` | md.sys.shape.corner-value.medium |
| `md.comp.button-group.connected.large.selected.inner-corner.corner-size` | 50% |
| `md.comp.button-group.connected.large.inner-corner.corner-size` | md.sys.shape.corner-value.large |
| `md.comp.button-group.connected.large.container.height` | 96px |
| `md.comp.button-group.connected.large.between-space` | md.sys.measurement.space25 |
| `md.comp.button-group.connected.large.container.shape` | md.sys.shape.corner.full |

**Button group connected - Size - Xlarge** (`md.comp.button-group.connected.xlarge`)

| Token | Value |
| --- | --- |
| `md.comp.button-group.connected.xlarge.selected.inner-corner.corner-size` | 50% |
| `md.comp.button-group.connected.xlarge.pressed.inner-corner.corner-size` | md.sys.shape.corner-value.large |
| `md.comp.button-group.connected.xlarge.inner-corner.corner-size` | md.sys.shape.corner-value.large-increased |
| `md.comp.button-group.connected.xlarge.container.height` | 136px |
| `md.comp.button-group.connected.xlarge.between-space` | md.sys.measurement.space25 |
| `md.comp.button-group.connected.xlarge.container.shape` | md.sys.shape.corner.full |
<!-- /m3-spec:tokens -->

### Anatomy

Button groups are invisible containers that add padding between buttons and modify button shape. They don’t contain any buttons by default.

![The container outlined on both variants of button groups.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fma6nc084-anatomy.png?alt=media>) — size not given, `just m3-spec-images components/button-groups` → `.m3-spec-cache/images/components/button-groups/specs-3.png`

1. Container

#### Common layouts

Mix and match buttons and icon buttons for different scenarios.

![4 common layouts of button groups.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fma6ncj54-common%20layouts.png?alt=media>) — 2048×600, `just m3-spec-images components/button-groups` → `.m3-spec-cache/images/components/button-groups/specs-4.png`

1. Label buttons
2. Label buttons and icon buttons
3. Extra small icon buttons
4. Large icon buttons

#### Color

Button groups have no color properties. They can use the default button or toggle button color styles, like filled, tonal, and outlined. Avoid using standard icon buttons or text buttons, as they have no container treatment.

![The container outlined on both variants of button groups.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmliwoj5d-05.png?alt=media>) — 2048×600, `just m3-spec-images components/button-groups` → `.m3-spec-cache/images/components/button-groups/specs-5.png`

1. Filled
2. Tonal
3. Outlined
4. Elevated

### Selection & activation

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

**Standard button groups** add interaction between adjacent buttons when a button is selected or activated.  
This interaction changes the width, shape, and padding of the selected or activated button, which adjusts the width of buttons directly next to it.

<!-- m3-spec:cell {"share":2} -->

Video: A selected button in a standard group bounces against its adjacent button, changing their widths. — size not given, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmack7ok2-GM3_Expressive_Button%20Group_Selection%20activation_Standard_3P_AI_v01.mp4?alt=media>

A selected button changes shape, and briefly changes the width of itself and adjacent buttons

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

**Connected button groups** don’t add any interaction between buttons when selected or activated.

They only affect the shape of the button being selected or activated.

<!-- m3-spec:cell {"share":2} -->

Video: A selected button in a connected button group only changes its own shape. — 1352×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmack8xlo-GM3_Button-group_Specs_Selection-%26-activation_Connected_IA_v01.mp4?alt=media>

A selected button changes shape without affecting adjacent buttons

<!-- /m3-spec:row -->

### States

#### Standard button group

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

When a button is pressed, standard button groups modify the width and shape of that button and adjacent buttons.

<!-- m3-spec:cell {"share":2} -->

![5 states of a standard button group.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmobjzmlh-07-key01-3P.png?alt=media>) — 1352×700, `just m3-spec-images components/button-groups` → `.m3-spec-cache/images/components/button-groups/specs-6.png`

1. Enabled
2. Disabled
3. Hovered
4. Focused
5. Pressed

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

When a toggle button is selected in a standard button group, its shape should change between square and round. The color should change according to the [button specs](buttons.md#specs).

<!-- m3-spec:cell {"share":2} -->

![5 states of a standard button group with toggle buttons.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmhsvti2a-08-3P.png?alt=media>) — size not given, `just m3-spec-images components/button-groups` → `.m3-spec-cache/images/components/button-groups/specs-7.png`

1. Enabled
2. Disabled
3. Hovered
4. Focused
5. Pressed

<!-- /m3-spec:row -->

#### Connected button group

Connected button groups have different shape changes than standard button groups. Selecting a button does not affect adjacent buttons.

![5 states of a segmented button group.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmhsvu5c7-09-3P.png?alt=media>) — size not given, `just m3-spec-images components/button-groups` → `.m3-spec-cache/images/components/button-groups/specs-8.png`

Connected button group unselected states:

1. Enabled
2. Disabled
3. Hovered
4. Focused
5. Pressed

![4 states of a segmented button group with toggle buttons.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmhsvuqev-10-3P.png?alt=media>) — size not given, `just m3-spec-images components/button-groups` → `.m3-spec-cache/images/components/button-groups/specs-9.png`

Connected button group selected states:

1. Enabled
2. Hovered
3. Focused
4. Pressed

### Measurements

#### Standard button group

Standard groups apply padding between all buttons. The amount of padding changes based on button size to ensure a minimum accessible target size of 48dp. More details on padding: [Button specs](buttons.md#specs), [icon button specs](icon-buttons.md#specs)

![Standard button group padding measurements.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fma6nhwkj-padding.png?alt=media>) — 2048×1400, `just m3-spec-images components/button-groups` → `.m3-spec-cache/images/components/button-groups/specs-10.png`

Standard button group inner padding:

1. XS: 18dp
2. S: 12dp
3. M: 8dp
4. L: 8dp
5. XL: 8dp

#### Connected button group

For all connected button groups, use 2dp padding. This provides visual consistency at scale.

![Connected button group padding and corner radius measurements.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fma6nj8kr-connected%20padding.png?alt=media>) — 2048×1400, `just m3-spec-images components/button-groups` → `.m3-spec-cache/images/components/button-groups/specs-11.png`

Round connected button group inner padding is 2dp at every size. The outer shape is fully round, and the inner shape remains square with the following corner sizes:

1. XS: 4dp
2. S: 8dp
3. M: 8dp
4. L: 16dp
5. XL: 20dp

![Connected button group padding and corner radius measurements for square buttons.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fma6njl4y-connected.png?alt=media>) — 2048×1400, `just m3-spec-images components/button-groups` → `.m3-spec-cache/images/components/button-groups/specs-12.png`

Square connected button group inner padding is 2dp at every size. The outer shape has the following corner sizes:

1. XS: 4dp
2. S: 8dp
3. M: 8dp
4. L: 16dp
5. XL: 20dp

#### Minimum widths

Extra small and small connected button groups have 48dp target areas and a minimum width of 48dp.

![48x48dp accessible target areas on the XS and S connected button groups.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fma6nk25f-mind%20width.png?alt=media>) — size not given, `just m3-spec-images components/button-groups` → `.m3-spec-cache/images/components/button-groups/specs-13.png`

1. Extra small
2. Small

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

### Density

Button groups adapt to density of the buttons inside. [More on density](../foundations/layout/grids-spacing.md#density)

<!-- m3-spec:cell {"share":2} -->

![Connected button groups at 0, -1, -2, and -3 density.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fma6nkg98-density.png?alt=media>) — size not given, `just m3-spec-images components/button-groups` → `.m3-spec-cache/images/components/button-groups/specs-14.png`

Button groups adapt to the height of the buttons inside, including when density is applied

<!-- /m3-spec:row -->

## Guidelines

Video: A video call with a standard button group. Selecting the mic changes shape and color, and bounces against adjacent buttons. — 2048×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm34lmgn1-Button-Group-Hero-alt-2.mp4?alt=media>

Standard button groups add interaction between adjacent buttons

### Usage

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

There are two variants of button groups: **standard** and **connected**.  
**Standard button groups** add interaction between adjacent buttons so they respond to each other. When a button in a standard group is selected:

- The selected button changes shape and width
- A selected toggle button also changes color
- Adjacent buttons move and temporarily change width

<!-- m3-spec:cell {"share":2} -->

![A welcome screen with a colorful standard button group. 2 pink icon buttons are narrow, and 1 purple button is labelled “Get started".](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0di4v84-1.png?alt=media>) — 1352×600, `just m3-spec-images components/button-groups` → `.m3-spec-cache/images/components/button-groups/guidelines-1.png`

Button groups add more expression to a product

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Mix and match the different button variants, widths, and colors to emphasize what’s important, and to visually group related buttons.  
By default, all buttons in a standard group should be the same size (XS to XL) and shape (round or square).

- Only use multiple sizes in a group for hero moments
- Avoid mixing sizes frequently
- Only use a different shape in a group when a button is selected, or to add meaning or contrast

<!-- m3-spec:cell {"share":1} -->

![A standard button group with 3 buttons of different colors but the same square shape.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0diaau3-same%20shapes.png?alt=media>) — 656×600, `just m3-spec-images components/button-groups` → `.m3-spec-cache/images/components/button-groups/guidelines-2.png`

**Do**

Use the same shapes for buttons in a group, but change other properties like width and color

<!-- m3-spec:cell {"share":1} -->

![A standard button group with 3 buttons, including a round primary button. A square button is used to add items.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0dibcom-different%20shapes.png?alt=media>) — 656×600, `just m3-spec-images components/button-groups` → `.m3-spec-cache/images/components/button-groups/guidelines-3.png`

**Caution**

Reserve shape differences in button groups for key interactions

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

**Connected button groups** help people select options, switch views, or sort elements in a page.

They behave similarly to standard groups, except they don’t affect adjacent buttons.

Connected groups should replace the [baseline segmented button](https://m3.material.io/components/segmented-buttons/overview), which is no longer recommended.

<!-- m3-spec:cell {"share":2} -->

Video: Selecting a button in a connected button group labelled “My files,” “Shared,” and “Computers.” — 1352×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm34llls1-Button-Group-B-2.mp4?alt=media>

Connected button groups can be used to toggle between similar actions

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Use connected button groups when the button content is related, and buttons can be selected.

<!-- m3-spec:cell {"share":2} -->

![A shopping app with an option to choose the volume of an item using a connected button group.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0dijxcq-16.png?alt=media>) — 1352×600, `just m3-spec-images components/button-groups` → `.m3-spec-cache/images/components/button-groups/guidelines-4.png`

Closely related actions work well in a connected button group

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Connected button groups should be used for single or multi-select patterns that use toggle buttons.

Avoid using a connected group when none of the buttons can be toggled.

<!-- m3-spec:cell {"share":2} -->

![2 filters using connected button groups of 2 and 4 items. The group with 4 items has multiple buttons selected.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0diog82-18.png?alt=media>) — 1352×800, `just m3-spec-images components/button-groups` → `.m3-spec-cache/images/components/button-groups/guidelines-5.png`

Use the connected button group with single or multi-select patterns

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Color

Avoid mixing color styles in connected button groups; it can make selection and emphasis unclear.

<!-- m3-spec:cell {"share":2} -->

![Selecting a button in a connected button group labelled “My files,” “Shared,” and “Computers.”](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmk2jyzbl-04.png?alt=media>) — 1352×600, `just m3-spec-images components/button-groups` → `.m3-spec-cache/images/components/button-groups/guidelines-6.png`

**Don't**

Don’t mix color styles in connected button groups

<!-- /m3-spec:row -->

### Anatomy

![1 element of a button group.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm4sznpeh-5.png?alt=media>) — 2048×600, `just m3-spec-images components/button-groups` → `.m3-spec-cache/images/components/button-groups/guidelines-7.png`

1. Container

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Container

The standard button group container has padding between buttons so they can animate width and shape without disrupting the product layout.  
The standard button group hugs the width of the buttons inside.

<!-- m3-spec:cell {"share":2} -->

![The container hugs the buttons. Inner padding is highlighted.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0diztnf-6.png?alt=media>) — 1352×600, `just m3-spec-images components/button-groups` → `.m3-spec-cache/images/components/button-groups/guidelines-8.png`

Button groups can animate without affecting their surroundings

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The connected button group should span the width of the page or surface it’s placed on, increasing the button widths inside.

In larger windows, consider adding a maximum width to the connected group to avoid it growing too wide.

<!-- m3-spec:cell {"share":2} -->

![2 connected button groups, with 2 and 4 buttons respectively, spanning the same width on a screen, with margins from the edge.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0dj3wcm-18-1.png?alt=media>) — 1352×800, `just m3-spec-images components/button-groups` → `.m3-spec-cache/images/components/button-groups/guidelines-9.png`

Connected button groups increase the widths of each button inside and expand to their container width

<!-- /m3-spec:row -->

### Adaptive design

Adaptive design allows an interface to respond or change based on context, such as the user, device, and usage. [More on adaptive design](../foundations/layout/layout-overview.md#adaptive-design)

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Resizing

Button groups should move through layouts together in a single line. They shouldn’t wrap to a second line. Multiple button groups can be stacked to keep items close together. However, button groups don’t interact vertically.

Button groups and individual buttons can be set to **fixed** or **flexible** resizing:

- **Fixed**: Manually define the button width (narrow to wide), size (XS to XL), or padding at each breakpoint.
- **Flexible**: Automatically increase or decrease the width of buttons and the button group. Button groups grow until all flexible buttons are at their largest width.

If adjusting button width manually, avoid stretching icon buttons beyond the wide setting.

<!-- m3-spec:cell {"share":2} -->

![Two button groups, each with distinct width, size, and padding adjusted to fit two different window sizes.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0djrht4-1.png?alt=media>) — 1352×600, `just m3-spec-images components/button-groups` → `.m3-spec-cache/images/components/button-groups/guidelines-10.png`

Buttons can have width, size, and padding manually adjusted to fit different breakpoints

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

In [compact windows](../foundations/layout/breakpoints.md#compact), consider using smaller, narrower buttons so all buttons in the button group can fit. In [large](../foundations/layout/breakpoints.md#large--extra-large) and [extra large](../foundations/layout/breakpoints.md#large--extra-large) windows, consider using larger, wider buttons to better fill in the available space.

Flexible buttons or button groups will automatically adjust width.

<!-- m3-spec:cell {"share":2} -->

Video: Button group is adjusted to fill the window size. — 1352×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fma2ph39h-GM3_Expressive_Button-Groups_Guidelines_12_IA_v01.mp4?alt=media>

Set the size, shape, and padding to manually adjust the button group at different breakpoints

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

When scaling to larger breakpoints, make sure that the visual hierarchy of each button is preserved using qualities like color and size.  
For example, the primary action should remain the largest, widest, or most visually prominent button at all breakpoints.

<!-- m3-spec:cell {"share":2} -->

Video: Narrow buttons in a group on a compact window become a mixture of wide and narrow buttons on a larger window. — 1352×960, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fma2pii3g-Gm3_Expressive_Button-groups_Guidelines_13_IA_v01.mp4?alt=media>

Maintain hierarchy across layouts and devices

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Presentation

Buttons at the trailing edge of the button group can be customized to collapse into an overflow menu at smaller breakpoints, and become visible again at larger sizes. Place the overflow menu at the trailing end of the group.

Buttons outside the group aren’t affected by button group behavior.

<!-- m3-spec:cell {"share":2} -->

Video: Buttons collapse into an overflow menu when window size shrinks, and reappear when window size expands. — size not given, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fma2pjcic-GM3_Expressive_Button-Groups_Guidelines_14_IA_v01.mp4?alt=media>

Buttons should become hidden in an overflow menu or visible again, depending on screen size. Buttons outside the button group, like the **end call** button, will not be affected.

<!-- /m3-spec:row -->

### Behavior

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Pressed

When a button is pressed, it changes width and shape.  
In a standard button group, pressing a button also affects the width of adjacent buttons.  
In a connected button group, only the shape of the pressed button changes.

<!-- m3-spec:cell {"share":2} -->

Video: In a calculator app, pressing numbers changes the width of adjacent numbers. — 1352×1200, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0fljnt9-Button-Group-D.mp4?alt=media>

Pressing buttons in a standard group changes the width of adjacent buttons

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Selected

A selected button should change shape from round to square, or square to round.

<!-- m3-spec:cell {"share":2} -->

Video: A video call with a standard button group. Selecting the mic changes shape and color, and bounces against adjacent buttons. — 2048×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm34lm16p-Button-Group-Hero-alt-2.mp4?alt=media>

Selected buttons should change shape

<!-- /m3-spec:row -->

## Accessibility

### Use cases

People should be able to do the following with assistive technology:

- Navigate to and interact with each button in the group
- Identify when buttons are selected

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

### Interaction & style

Each button in a group should have a minimum 48x48dp target.  
Extra small and small button groups have larger inner padding to ensure accessible targets. Avoid reducing the padding in these sizes.

<!-- m3-spec:cell {"share":2} -->

![Extra small and small button groups with 48x48dp target areas annotated over top. The area is larger than the buttons.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0dgm57d-tap%20targets.png?alt=media>) — 1352×600, `just m3-spec-images components/button-groups` → `.m3-spec-cache/images/components/button-groups/accessibility-1.png`

1. Extra small button group
2. Small button group

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Initial focus

The button group container is not a focusable element. Initial focus should land on the first button in the group and then move to each button.

<!-- m3-spec:cell {"share":2} -->

![Focus order lands on the first button, then the next buttons.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0dgsbc6-focus.png?alt=media>) — 1352×600, `just m3-spec-images components/button-groups` → `.m3-spec-cache/images/components/button-groups/accessibility-2.png`

Initial focus should land on the first button, not on the container

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Use **Tab** to navigate to a button group, the arrow keys to navigate between each item in the group, and **Space** or **Enter** to select a focused button.

<!-- m3-spec:cell {"share":2} -->

![Button group with annotations for navigation with Tab and selecting with Space or Enter.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmu4dvwu6-03.png?alt=media>) — 1352×600, `just m3-spec-images components/button-groups` → `.m3-spec-cache/images/components/button-groups/accessibility-3.png`

1. **Tab**: Initial focus lands on the first button
2. Arrow keys: Navigate between items
3. **Space** or **Enter**: Selects a focused item

<!-- /m3-spec:row -->

### Keyboard navigation

| Keys | Actions |
| --- | --- |
| **Tab** | Navigate between buttons |
| Arrow keys | Navigate inside the component |
| **Space** or **Enter** | Activate a focused button |

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

### Labeling elements

The button group container doesn't need to be labeled. Label each button according to the [button](buttons.md#overview) and [icon button](icon-buttons.md#overview) accessibility guidance.

<!-- m3-spec:cell {"share":2} -->

![In a messaging products, an email icon is labelled “email” with the role “button”.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0dh20ef-label.png?alt=media>) — 1352×600, `just m3-spec-images components/button-groups` → `.m3-spec-cache/images/components/button-groups/accessibility-4.png`

Label each button within the button group

<!-- /m3-spec:row -->
