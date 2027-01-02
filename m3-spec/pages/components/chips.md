# Chips

This is a copy. The official page wins wherever this copy differs. Official pages:

- Overview: <https://m3.material.io/components/chips/overview>
- Specs: <https://m3.material.io/components/chips/specs>
- Guidelines: <https://m3.material.io/components/chips/guidelines>
- Accessibility: <https://m3.material.io/components/chips/accessibility>

Material Design 3 content by Google LLC, from the official pages above, under CC BY 4.0 (<https://creativecommons.org/licenses/by/4.0/>). Modified: converted to Markdown, without the site's chrome, images and baseline content, and with token values from tproc's store at its release ⟨2026-12-17_12-20-16⟩. This project isn't affiliated with, sponsored by or endorsed by Google. Page release 2026-12-17_12-20-16, pulled on 2027-01-01.

Left out of this copy:

- "Differences from M2 to M3 baseline" and its parts, Overview tab, a heading with the word baseline — <https://m3.material.io/components/chips/overview#efcb23ed-8e3f-49af-9a0f-17d7887ba7ac>
- "Baseline variants: Filter, suggestion, assist, & input chips" and its parts, Specs tab, a heading with the word baseline — <https://m3.material.io/components/chips/specs#a39caa6d-30e3-40e3-8550-17977dd06791>
- "Baseline chips" and its parts, Specs tab, a heading with the word baseline — <https://m3.material.io/components/chips/specs#0f4f7421-7fa7-4f4e-bfc1-202d37a584c6>
- the M3 column of a variant table, Specs tab, an M3 and an M3 Expressive column — <https://m3.material.io/components/chips/specs#3492c971-8568-4ba9-ae25-21153f3504de>
- "Assist chips (baseline)" and its parts, Guidelines tab, a heading with the word baseline — <https://m3.material.io/components/chips/guidelines#8d453d50-8d8e-43aa-9ae3-87ed134d2e64>
- "Suggestion chips (baseline)" and its parts, Guidelines tab, a heading with the word baseline — <https://m3.material.io/components/chips/guidelines#36d7bb16-a9bf-4cf6-a73d-8e05510d66a7>

## Overview

- Use chips to allow user input or to filter information
- Two expressive variants: [filter](chips.md#overview) and [input](chips.md#overview)
- Four baseline variants: filter, input, [assist](chips.md#overview), and [suggestion](chips.md#overview)
- [Elevation](../styles/elevation.md#overview) configuration can be used to provide more visual separation

![2 expressive chip variants, filter and input, in 2 UIs.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmwjkd608-01.png?alt=media>) — 2048×600, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/overview-1.png`

Filter and input chips feature updated color and corner radii

### Availability & resources

The status of this component on each platform is on the official page: <https://m3.material.io/components/chips/overview>.

### M3 Expressive update

The expressive update changed the shape and color of filter and input chips, and recommends migrating assist and suggestion chips to buttons. [More on M3 Expressive](https://m3.material.io/blog/building-with-m3-expressive)

> **Note:** Expressive is known as vibrant in Compose code.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

**Aug 2026**

Variants

- Updated **filter chips** and **input chips** with expressive styles
- People chips are fully rounded in selected and unselected states
- **Assist chips** and **suggestion chips** are recommended to become XS buttons, with square and outlined or elevated styling

Expressive styles:

- Unselected corner radii is 12dp
- Selected state is fully rounded
- For filter, assist, and suggestion: Icon color uses **on surface variant** instead of **primary**
- For assist and suggestion: Label text uses **on surface variant** instead of **on surface**

<!-- m3-spec:cell {"share":2} -->

![Chart showing assist and suggestion chips becoming buttons. Input and filter chips gain expressive corners and color.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmwbxpcaz-03.png?alt=media>) — 1352×600, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/overview-2.png`

Only **filter chips** and **input chips** are used in expressive

<!-- /m3-spec:row -->

### Previous updates

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Stroke color softened to improve hierarchy

**Aug 2024**

Updated stroke color from **outline** to **outline variant**.

<!-- m3-spec:cell {"share":2} -->

![A chip with a clear outline is now a chip with a subtle outline.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmd752esp-02.png?alt=media>) — size not given, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/overview-3.png`

The stroke color was softened to improve visual hierarchy between chips and buttons

<!-- /m3-spec:row -->

## Specs

### Variants

**Filter** chips and **input** chips have new colors and shapes in the expressive update. **Assist** and **suggestion chips** are no longer recommended, and should be replaced with extra-small [buttons](buttons.md#overview).

![2 expressive chip variants: filter and input.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmwuy3eee-01-3P.png?alt=media>) — 2048×600, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/specs-1.png`

1. Filter chip
2. Input chip

### Configurations

#### Filter chip: elevated or outlined

![Elevated configurations for an expressive filter chip, offering slight contrast between container and background.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmwuz2pdd-03-3P.png?alt=media>) — 2048×600, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/specs-2.png`

1. Outlined
2. Elevated

#### Input chip: default or avatar

The avatar configuration rounds corners and adds a leading image. Use this configuration for people chips.

![Unselected and selected states for an expressive input chip’s default and avatar configurations.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmwuz3yxt-03-3P.png?alt=media>) — 2048×600, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/specs-3.png`

1. Default
2. Avatar

| **Category** | **Configuration** | **M3 Expressive** |
| --- | --- | --- |
| Style | Elevated, outlined | Available |
| Input chip shape | Default, avatar | Available |

### Tokens & specs

Select a component variant below to see its elements, attributes, tokens, and values. [More on design tokens](../foundations/design-tokens.md#overview)

<!-- m3-spec:tokens {"type":"TOKEN_TABLE","componentId":"484a63be03b01a17","sets":["Chips"]} -->
Token values from tproc's store at release 2026-12-17_12-20-16, in the rendered context.

**Chips** (`md.comp.chips`)

| Token | Value |
| --- | --- |
| `md.comp.chips.filter.elevated.hovered.container.elevation` | md.sys.elevation.level2 |
| `md.comp.chips.filter.elevated.unselected.outline.width` | 0px |
| `md.comp.chips.filter.elevated.unselected.container.color` | md.sys.color.surface-container-low |
| `md.comp.chips.filter.elevated.container.elevation` | md.sys.elevation.level1 |
| `md.comp.chips.input.with-avatar.padding.leading` | md.sys.measurement.space50 |
| `md.comp.chips.container.height` | 32px |
| `md.comp.chips.pressed.container.shape` | md.sys.shape.corner.small |
| `md.comp.chips.label-text.type` | md.sys.typescale.label-large |
| `md.comp.chips.dragged.state-layer.opacity` | md.sys.state.dragged.state-layer-opacity |
| `md.comp.chips.pressed.state-layer.opacity` | md.sys.state.pressed.state-layer-opacity |
| `md.comp.chips.pressed.container.shape.motion` | md.sys.motion.spring.fast.spatial |
| `md.comp.chips.focused.indicator.offset` | md.sys.state.focus-indicator.outer-offset |
| `md.comp.chips.focused.state-layer.opacity` | md.sys.state.focus.state-layer-opacity |
| `md.comp.chips.focused.indicator.color` | md.sys.color.secondary |
| `md.comp.chips.focused.indicator.thickness` | md.sys.state.focus-indicator.thickness |
| `md.comp.chips.hovered.container.elevation` | md.sys.elevation.level1 |
| `md.comp.chips.hovered.state-layer.opacity` | md.sys.state.hover.state-layer-opacity |
| `md.comp.chips.disabled.leading-icon.color` | md.sys.color.on-surface |
| `md.comp.chips.disabled.avatar.opacity` | md.sys.state.disabled.state-layer-opacity |
| `md.comp.chips.disabled.label-text.opacity` | md.sys.state.disabled.state-layer-opacity |
| `md.comp.chips.disabled.trailing-icon.color` | md.sys.color.on-surface |
| `md.comp.chips.disabled.leading-icon.opacity` | md.sys.state.disabled.state-layer-opacity |
| `md.comp.chips.disabled.trailing-icon.opacity` | md.sys.state.disabled.state-layer-opacity |
| `md.comp.chips.selected.disabled.container.opacity` | 0.1 |
| `md.comp.chips.disabled.label-text.color` | md.sys.color.on-surface |
| `md.comp.chips.selected.disabled.container.color` | md.sys.color.on-surface |
| `md.comp.chips.selected.container.shape` | md.sys.shape.corner.full |
| `md.comp.chips.selected.container.color` | md.sys.color.secondary-container |
| `md.comp.chips.selected.outline.width` | 0px |
| `md.comp.chips.state-layer.opacity` | 0 |
| `md.comp.chips.selected.label-text.color` | md.sys.color.on-secondary-container |
| `md.comp.chips.unselected.state-layer.color` | md.sys.color.on-surface-variant |
| `md.comp.chips.selected.leading-icon.color` | md.sys.color.on-secondary-container |
| `md.comp.chips.selected.state-layer.color` | md.sys.color.on-secondary-container |
| `md.comp.chips.selected.trailing-icon.color` | md.sys.color.on-secondary-container |
| `md.comp.chips.unselected.trailing-icon.color` | md.sys.color.on-surface-variant |
| `md.comp.chips.unselected.label-text.color` | md.sys.color.on-surface-variant |
| `md.comp.chips.unselected.leading-icon.color` | md.sys.color.on-surface-variant |
| `md.comp.chips.input.with-avatar.unselected.container.shape` | md.sys.shape.corner.full |
| `md.comp.chips.unselected.outline.color` | md.sys.color.outline-variant |
| `md.comp.chips.unselected.outline.width` | 1px |
| `md.comp.chips.unselected.container.shape` | md.sys.shape.corner.medium |
| `md.comp.chips.padding.vertical` | md.sys.measurement.space75 |
| `md.comp.chips.with-leading-icon.padding.leading` | md.sys.measurement.space100 |
| `md.comp.chips.trailing-icon.size` | 18px |
| `md.comp.chips.avatar.shape` | md.sys.shape.corner.full |
| `md.comp.chips.leading-icon.size` | 18px |
| `md.comp.chips.avatar.size` | 24px |
| `md.comp.chips.with-trailing-icon.padding.trailing` | md.sys.measurement.space100 |
| `md.comp.chips.input.padding.trailing` | md.sys.measurement.space150 |
| `md.comp.chips.input.padding.leading` | md.sys.measurement.space150 |
| `md.comp.chips.filter.padding.trailing` | md.sys.measurement.space200 |
| `md.comp.chips.filter.padding.leading` | md.sys.measurement.space200 |
| `md.comp.chips.gap.horizontal` | md.sys.measurement.space50 |
| `md.comp.chips.dragged.container.elevation` | md.sys.elevation.level4 |
| `md.comp.chips.unselected.disabled.outline.opacity` | 0.1 |
| `md.comp.chips.unselected.disabled.outline.color` | md.sys.color.on-surface |
| `md.comp.chips.container.elevation` | md.sys.elevation.level0 |

Left out of this table, deprecated: `md.comp.chips.selected.dragged.state-layer.opacity`, `md.comp.chips.unselected.dragged.state-layer.opacity`, `md.comp.chips.selected.pressed.state-layer.opacity`, `md.comp.chips.unselected.pressed.state-layer.opacity`, `md.comp.chips.pressed.shape.motion`, `md.comp.chips.pressed.shape`, `md.comp.chips.focused.indicator.outline.offset`, `md.comp.chips.selected.focused.state-layer.opacity`, `md.comp.chips.unselected.focused.state-layer.opacity`, `md.comp.chips.selected.hovered.state-layer.opacity`, `md.comp.chips.unselected.hovered.state-layer.opacity`, `md.comp.chips.selected.shape`, `md.comp.chips.unselected.shape`, `md.comp.chips.height`, `md.comp.chips.padding.top`, `md.comp.chips.label-text`, `md.comp.chips.with-avatar.padding.leading`, `md.comp.chips.padding.bottom`.
<!-- /m3-spec:tokens -->

### Anatomy

#### Filter & input chip

![Expressive filter and input chip diagram numbering 4 elements.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmwuz51m8-04-3P.png?alt=media>) — 2048×600, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/specs-4.png`

1. Container
2. Label text
3. Trailing icon
4. Leading icon

### Color

Color values are implemented through [design tokens](../foundations/design-tokens.md#overview). For design, this means working with color values that correspond with tokens. For implementation, a color value will be a token that references a value. [Learn more about design tokens](../foundations/design-tokens.md#overview)

#### Filter & input chip

![Diagram for expressive filter and input chips numbering 5 color elements.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmwuz5x4y-05-3P.png?alt=media>) — 2048×616, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/specs-5.png`

Chip color roles used for light and dark themes:

1. Outline variant
2. On surface variant
3. Secondary container
4. On secondary container
5. Surface container low (optional for outline)

### States

[States](../foundations/interaction/states.md#overview) are visual representations used to communicate the status of a component or interactive element. [Learn more about interaction states](../foundations/interaction/states.md#overview)

#### Filter chip

![24 expressive filter chips showing combinations of elevated, non-elevated, selected, and non-selected styles, and 6 interaction states.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmwuz6qfu-06-3P.png?alt=media>) — 2048×1876, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/specs-6.png`

Selected and unselected filter chip states:

1. Enabled
2. Disabled
3. Hovered
4. Focused
5. Pressed
6. Dragged

#### Input chip

![33 expressive input chips illustrating combinations of styles, selection and non-selection, and 6 interaction states.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmwuz7qb3-07-3P.png?alt=media>) — 2048×2356, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/specs-7.png`

Selected and unselected input chip states:

1. Enabled
2. Disabled
3. Hovered
4. Focused
5. Pressed
6. Dragged

### Measurements

#### Filter chip measurements

![3 expressive filter chips with measurements for leading, trailing, and no icon.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmwuz8m1m-08-3P.png?alt=media>) — 2048×600, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/specs-8.png`

Filter chip padding and size measurements

#### Input chip measurements

People chips are fully rounded in both selected and unselected states.

![2 expressive input chips with measurements: 1 with a trailing icon only; 1 with an avatar as a leading icon and a trailing icon.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmwuz9iri-09-3P.png?alt=media>) — 2048×600, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/specs-9.png`

Input chip padding and size measurements

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Multi-action component

Filter and input chips can have multiple actions. Each action's tap target needs to be at least 48x48dp.

For a filter chip:

- Tapping the left target selects the chip
- Tapping the right target reveals more filter options in a menu

<!-- m3-spec:cell {"share":2} -->

![Diagram showing left and right tap targets for a filter chip.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmwuzaxco-10-3P.png?alt=media>) — 1352×600, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/specs-10.png`

Filter chip tap targets allow:

1. Selection
2. Opening additional filter options

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

For an input chip:

- Tapping the left target selects the chip and prepares it to be edited or moved
- Tapping the right target, with a **Remove** icon, deletes the chip

<!-- m3-spec:cell {"share":2} -->

![Diagram showing left and right tap targets for an input chip.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmwuzbdq7-11.png?alt=media>) — 1352×600, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/specs-11.png`

Input chip tap targets allow:

1. Selection
2. Deleting the chip

<!-- /m3-spec:row -->

## Guidelines

![A UI using expressive filter chips to sort restaurants and an email compose UI using expressive input chips for a recipient.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmwd69ie5-01.png?alt=media>) — 2048×600, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/guidelines-1.png`

There are two expressive variants of chips: filter and input

### Usage

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Chips help people enter information, make selections, or filter content. Use them to help people accomplish their current task faster and easier.

Use buttons for primary choices, like starting or ending tasks. Use chips for secondary choices, like refining results or offering additional options.

<!-- m3-spec:cell {"share":2} -->

![4 filter chips filtering notes by personal, work, health, and learning.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmwd6bwch-02.png?alt=media>) — 1352×600, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/guidelines-2.png`

Chips can help narrow down results

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Choosing a chip

Choose a chip based on its purpose and author:

- For actions, use an assist chip
- To filter results, use a filter chip
- For content generated by a product, use a suggestion chip
- For content generated by a person, use an input chip

<!-- m3-spec:cell {"share":2} -->

![2 expressive chip variants: filter and input.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmwd6fauh-03.png?alt=media>) — 1352×600, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/guidelines-3.png`

There are two expressive chip variants:

1. Use filter chips to narrow down results
2. Use input chips for options generated by a person

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Filter chips

Filter chips use tags or descriptive words to filter content. They can be a good alternative to [button groups](button-groups.md#overview), multi-select button groups, or [checkboxes](checkbox.md#overview) when viewing a list or search results.

A leading checkmark icon can be added to the starting edge of the chip to clarify selection.

Write filter chips with nouns that describe the category to **include** in the results. Avoid negative phrases like **Exclude images**.

<!-- m3-spec:cell {"share":2} -->

![4 filter chips labeled “Docs,” “Slides,” “Sheets,” and “Images” with “Slides” and “Sheets” selected.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmwd6mz78-04.png?alt=media>) — 1352×600, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/guidelines-4.png`

Filter chips rely on tags or descriptive words to filter content

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Tap a chip to select it. Multiple chips can be selected or unselected.

<!-- m3-spec:cell {"share":1} -->

![6 filter chips representing apartment amenities in a real estate app. 3 selected chips include checkmarks.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmwjxqgcw-05.png?alt=media>) — 656×812, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/guidelines-5.png`

An checkmark can be added to indicate when a filter chip is selected

<!-- m3-spec:cell {"share":1} -->

![2 amenities chips and 2 neighborhoods are selected, with chips produced based on previous selections.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmwd6u457-06.png?alt=media>) — 656×812, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/guidelines-6.png`

Filter chip suggestions can dynamically change as a person starts to select filters

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Avoid mixing chip set behaviors. All chip sets on a page should be either single-select or multi-select.

<!-- m3-spec:cell {"share":2} -->

Video: 4 filter chips labeled “Extra soft,” “Soft,” “Medium,” and “Hard.” First, the “Extra soft” chip is selected, then it deselects as the “Medium” chip is selected. — 1352×576, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmwdold95-GM3%20-%20Chips%20-%20Guidelines%2036%20-%20v01%20(1).mp4?alt=media>

Filter chips can be set so that selecting a single chip automatically deselects all other chips in the set

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

When combined with a [menu](menus.md#overview), the filter chip opens a list of a limited set of selectable options.

Note: Full support for Wiz, with a clear button affordance, is in progress.

<!-- m3-spec:cell {"share":2} -->

Video: In a trail selector mobile app, a person selects the whole chip to change the menu selection from Walking to Cycling. — 1350×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmwd6zw7m-GM3%20-%20Chips%20-%20Guidelines%2039%20-%20v01.mp4?alt=media>

**Caution**

In compact windows, make sure the whole chip opens the menu. Otherwise, the target area is likely too small to be accessible.

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Filter chips can be used with other components, such as [search](search.md#overview) fields and [sheets](side-sheets.md#overview).

<!-- m3-spec:cell {"share":2} -->

![4 filter chips below a search field.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmwd7blr3-09.png?alt=media>) — 1352×766, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/guidelines-7.png`

Filter chips can be shown underneath a search field

<!-- /m3-spec:row -->

![Filter chips used as tags in a side sheet on a file application.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmwd7f2bv-10.png?alt=media>) — 2048×752, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/guidelines-8.png`

Use a side sheet to organize many filter chips

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Filter chips should be used to present multiple options.

<!-- m3-spec:cell {"share":2} -->

![Single filter chip option of “Apartment” beneath the header “Category.”](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmwd859yj-11_don't.png?alt=media>) — 1352×740, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/guidelines-9.png`

**Don't**

Avoid using filter chips to present only a single option

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Input chips

Input chips are usually paired with text fields or [search](search.md#overview). Text input by a user should be converted into input chips.

<!-- m3-spec:cell {"share":2} -->

![Contacts as 2 input chips in a draft event invite.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmwd8nb6k-12.png?alt=media>) — 1352×720, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/guidelines-10.png`

Input chips transform text based on a person’s input

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Input chips should be editable when selected.

<!-- m3-spec:cell {"share":2} -->

Video: Input chip transformed into a contact in the “To” field of an email draft. — 1352×660, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmwddatbi-GM3%20-%20Chips%20-%20Guidelines%2047%20-%20v1.mp4?alt=media>

Input chips converted from email addresses are editable

<!-- /m3-spec:row -->

Video: Animation showing selection of chip with Backspace key. — 2048×950, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmwddiaxr-GM3%20-%20Chips%20-%20Guidelines%2049%20-%20v1.mp4?alt=media>

Using the **Backspace** key with the cursor before a chip selects the entire chip. The chip can then be deleted when the user taps the **Backspace** key again.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

A single field can contain multiple [input chips](chips.md#overview). These chips can be reordered or moved into other fields. This makes it easy to add, rearrange, and remove contacts.

<!-- m3-spec:cell {"share":1} -->

![2 input chips in the “To” field of an email draft.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmwde5fxu-15.png?alt=media>) — 656×674, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/guidelines-11.png`

Multiple input chips can go into one field

<!-- m3-spec:cell {"share":1} -->

![1 input chip moved from the “To” field to the “CC” field of an email draft.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmwde6hjs-16.png?alt=media>) — 656×672, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/guidelines-12.png`

Input chips can be moved from one field to another

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Input chips can expand to show more information or options. A container transform transition pattern is used to reveal additional content.

<!-- m3-spec:cell {"share":2} -->

Video: Contact input chip expands to show multiple email addresses for that contact. — 1352×660, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmwdetqfc-GM3%20-%20Chips%20-%20Guidelines%2054%20-%201P%20-%20v1.mp4?alt=media>

Input chips can expand to display contact information

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Input chips can work as custom filter chips.

<!-- m3-spec:cell {"share":2} -->

![Input chips for “Bread,” “Lettuce,” and “Cheese” are used to filter.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmwdp6zkh-18.png?alt=media>) — 1352×600, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/guidelines-13.png`

Input chips can be a more flexible way to filter search results, compared to filter chips

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Chips vs. buttons in expressive

For expressive, replace all assist and suggestion chips with XS buttons. They have a single action, which is easily replaced by a button. [More information on baseline](chips.md#guidelines)

Input and filter chips should still be used in expressive. They are both [multi-action](chips.md#specs), with functionality that can’t be replaced by buttons.

<!-- m3-spec:cell {"share":2} -->

![Assist and suggestion chips becomes XS buttons.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmwdf11uc-19.png?alt=media>) — 1352×600, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/guidelines-14.png`

Replace single-action chips with XS buttons

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Trailing icon

On input chips, the trailing icon is required and must be used to remove the chip.

On filter chips, it's optional, and can be used either to open a menu or remove the chip.

Trailing icons must have a 48x48dp target that doesn't interfere with the chip's primary action (select, edit, drag).

The minimum width for multi-action chips is 88dp. This allows the two touch targets to remain accessible while providing adequate spacing for other chips.

<!-- m3-spec:cell {"share":2} -->

![A chip with 88dp min width has 2 touch targets of 48x48dp.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmwdf3sxp-20.png?alt=media>) — 1352×660, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/guidelines-15.png`

Interaction targets for actions like **Edit** or **Close** have a size of 48x48dp. This can be comfortably achieved by setting the minimum container width to 88dp.

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Leading icon or image (optional)

Chips can contain a leading icon, logo, or circular image. Leading circular images are larger than leading icons, at 24dp rather than 18dp. Use a system icon to help identify a chip's category.

<!-- m3-spec:cell {"share":2} -->

![2 input chips, one with a leading circular avatar and the other with a leading icon.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmwdf62pu-21.png?alt=media>) — 1352×600, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/guidelines-16.png`

Chips can contain a logo, icon, or circular image

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Shadows & elevation

Chip containers can use an elevated configuration if placed on top of an image or dynamic background.

If placed directly on the page, use the outlined configuration instead.

<!-- m3-spec:cell {"share":2} -->

![3 elevated filter chips above image of tents.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmwdf7w0d-22.png?alt=media>) — 1352×728, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/guidelines-17.png`

When on complicated backgrounds, chip containers can be elevated

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![4 elevated chips above blank background.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmwdfc47l-23_don't.png?alt=media>) — 1004×600, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/guidelines-18.png`

**Don't**

Chips shouldn't be elevated when placed directly on the page

<!-- m3-spec:cell {"share":1} -->

![Elevated chip in pressed state.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmwdfd04z-24_don't.png?alt=media>) — 1004×600, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/guidelines-19.png`

**Don't**

Avoid using elevation to indicate a chip's pressed state. Instead, use the visual ripple effect.

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Label text

Keep labels short. Since chips often scroll horizontally, labels should be 20 characters or fewer to avoid fatigue.

Skip conventional grammar rules, such as articles (find “the” fastest route), to save space.

<!-- m3-spec:cell {"share":1} -->

![Filter chip in maps app labeled “Fastest route.”](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmwdff5fb-25_do.png?alt=media>) — 656×720, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/guidelines-20.png`

**Do**

Keep chip labels short

<!-- m3-spec:cell {"share":1} -->

![Filter chip in maps app labeled “Find the fastest route.”](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmwdffq0m-26_don't.png?alt=media>) — 656×720, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/guidelines-21.png`

**Don't**

Avoid chip labels longer than 20 characters

<!-- /m3-spec:row -->

### Placement

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Keep an 8dp gap between chips, and maintain 48x48dp target sizes.

<!-- m3-spec:cell {"share":2} -->

![Diagram of margins between a set of chips.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmwdfifl8-27.png?alt=media>) — 1352×600, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/guidelines-22.png`

1. Margin between chips
2. Margin between each line

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Chips should be used in a set. If space is tight, the set can scroll horizontally, otherwise chips should overflow to the next line. Chips should truncate when the full label can't fit on screen.

Chips can be integrated with other components, like input chips in a text or search field.

<!-- m3-spec:cell {"share":1} -->

![4 input chips wrapping to 2 rows.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmwdfjuom-28.png?alt=media>) — 656×660, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/guidelines-23.png`

Input chip sets can wrap to a new row if all chips need to be visible

<!-- m3-spec:cell {"share":1} -->

![3 input chips horizontally scrolling.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmwdfkuuu-29.png?alt=media>) — 656×660, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/guidelines-24.png`

Input chip sets can scroll horizontally

<!-- /m3-spec:row -->

Video: Animation of overflowed chips in a text field. — 2036×702, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmwjwb3gu-GM3%20-%20Chips%20-%20Guidelines%2064%20-%20v01%20(1).mp4?alt=media>

Overflowed chips in a text field should follow the same behavior as regular text. An unfocused text field with overflowed content should display the beginning of the input. Tapping the field snaps the user to the end of the input with the cursor and keyboard active.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### RTL languages

The trailing icon is always aligned to the end side of the container. It’s placed:

- On the right for left-to-right (LTR) languages, such as English
- On the left for right-to-left (RTL) languages, such as Farsi

<!-- m3-spec:cell {"share":2} -->

![UI in Farsi with right-aligned text and trailing icons on left.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmwjwef8y-31.png?alt=media>) — 1352×728, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/guidelines-25.png`

Place the trailing icon on the left for a RTL language like Farsi

<!-- /m3-spec:row -->

## Accessibility

### Use cases

People should be able to do the following with assistive technology:

- Use a chip to perform an action
- Navigate to a chip
- Activate a chip

### Interaction & style

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The chip label needs at least 3:1 contrast with the background.

<!-- m3-spec:cell {"share":2} -->

![UI with chip label that passes 3:1 contrast.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmwdg9b9w-01.png?alt=media>) — 1352×648, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/accessibility-1.png`

High contrast helps differentiate chips clustered together

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Reflow methods

When there are too many chips to fit on one row, provide a way to display them all at once and avoid scrolling.

**Reflow method:** Use a button as a leading element to reflow the horizontal set. This should shift down the content below and make room for all chips to show.

<!-- m3-spec:cell {"share":2} -->

Video: Selecting a filter chip pushes chips previously reachable only by scroll below, making them all visible. — 1352×660, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm9a4c1yw-GM3_Chips_Guidelines_07_IA_v01.mp4?alt=media>

The **Show all** button is used to reflow the set, displaying all chips at once and pushing down the content below

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

**Menu method:** Create a leading button to preview all chip categories in a menu. Use this option to avoid shifting the position of the content below.

<!-- m3-spec:cell {"share":2} -->

Video: Selecting a filter button produces a menu displaying all previously hidden categories. — 1352×800, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm9a4cs1u-GM3_Chips_Guidelines_08_IA_v01.mp4?alt=media>

The **Show all** leading button shows a menu of chip options, keeping the place of content below

<!-- /m3-spec:row -->

#### Avoid applying density by default

Don't apply density to chips by default — this lowers their targets below the standard 48x48 CSS pixels. Instead, provide a way to choose a higher density, like selecting a denser layout or changing the theme.

To ensure that this density setting can be easily reverted when it's active, keep all the targets to change it at minimum 48x48 CSS pixels each.

### Keyboard navigation

| Keys | Actions |
| --- | --- |
| **Tab** | Moves focus to an [enabled](../foundations/interaction/states.md#applying-states) chip or chip set |
| **Space** or **Enter** | Activates, selects, or deselects the focused chip |
| **Backspace** or **Delete** | Removes currently [focused](../foundations/interaction/states.md#applying-states) input chip |
| **Arrows** | Moves focus between chips |

### Labeling elements

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The accessibility label for a chip is the chip's label text. Additional actions, like **Remove**, are labeled separately.

Chips should use a **Button** role, with the exception of single-select chips, which should use a **Radio button** role.

<!-- m3-spec:cell {"share":2} -->

![Accessibility label for a chip is the same as the label text: “Hard.”](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmx6lsef2-04.png?alt=media>) — 1352×600, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/accessibility-2.png`

The role for single-select chips is **Radio button**

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Selection

**Space** or **Enter** toggles selection on the focused chip.

- Single-select chip sets: Only one chip can be selected at a time. Selecting another chip from the set deselects the current one.
- Multi-select chip sets: Multiple chips can be selected at once from the group. They must be focused, and selected, one at a time.

<!-- m3-spec:cell {"share":2} -->

![A multi-select chip for “Slides” has an accessibility label of “Slides” and role of “Button.”](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmx6lstu4-05.png?alt=media>) — 1352×600, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/accessibility-3.png`

While multiple chips can be selected, only one can be in focus

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Input chip remove action

There are two ways to remove an input chip:

- Focus and select the trailing close chip.
- Press the **Delete** key to remove the entire chip.

<!-- m3-spec:cell {"share":2} -->

![A focused remove action within a chip.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmwdgmea9-06.png?alt=media>) — 1352×660, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/accessibility-4.png`

Focus and select the trailing close icon as a second way to delete input chips

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Showing chip interactivity

Material requires that chips use a secondary indicator to show that they are interactive in context, allowing users with low vision and cognitive disabilities to see them.  
Use one of the following methods:

- Add a label before the chip group suggesting interaction, such as **Select type**

<!-- m3-spec:cell {"share":2} -->

![Label saying “Select type” above a series of chips, with “Extra soft” selected.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmn7orxd0-09.png?alt=media>) — 1352×660, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/accessibility-5.png`

Labels introducing a chip group can indicate that they are selectable

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

- Provide interactive page context, such as **Filter results**, indicating chips can be selected to narrow results

<!-- m3-spec:cell {"share":2} -->

![Page context saying “Filter results” above chips listing different categories.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmn7p0i6r-10.png?alt=media>) — 1352×660, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/accessibility-6.png`

Page context can indicate how search results will be narrowed by selecting chips

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

- Use the **outline** color role, instead of **outline variant**, to ensure a minimum 3:1 contrast
- Include an interactive chip label, such as **Turn on lights**, or leading icon

<!-- m3-spec:cell {"share":1} -->

![Chips using darker outline to enhance contrast.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmn7ot1xs-11.png?alt=media>) — 656×660, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/accessibility-7.png`

Chips can show they are interactive with a darker outline color stroke

<!-- m3-spec:cell {"share":1} -->

![A chip labeled “Turn on lights” with a leading icon related to lights.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmn7p0649-11%20(1).png?alt=media>) — 656×660, `just m3-spec-images components/chips` → `.m3-spec-cache/images/components/chips/accessibility-8.png`

Chips can also use a leading icon or label to show interactivity

<!-- /m3-spec:row -->
