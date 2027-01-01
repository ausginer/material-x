# Checkbox

This is a copy. The official page wins wherever this copy differs. Official pages:

- Overview: <https://m3.material.io/components/checkbox/overview>
- Specs: <https://m3.material.io/components/checkbox/specs>
- Guidelines: <https://m3.material.io/components/checkbox/guidelines>
- Accessibility: <https://m3.material.io/components/checkbox/accessibility>

Material Design 3 content by Google LLC, from the official pages above, under CC BY 4.0 (<https://creativecommons.org/licenses/by/4.0/>). Modified: converted to Markdown, without the site's chrome, images and baseline content, and with token values from tproc's store at its release ⟨2026-12-17_12-20-16⟩. This project isn't affiliated with, sponsored by or endorsed by Google. Page release 2026-12-17_12-20-16, pulled on 2026-12-30.

## Overview

- Use checkboxes (instead of [switches](switch.md#overview) or [radio buttons](radio-button.md#overview)) if multiple options can be selected from a [list](lists.md#overview)
- Label should be scannable
- Selected items are more prominent than unselected items

![3 checkboxes in a diagram demonstrating all three states.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmcyjgb31-01.png?alt=media>) — size not given, `just m3-spec-images components/checkbox` → `.m3-spec-cache/images/components/checkbox/overview-1.png`

Unselected, selected (hover), and indeterminate checkboxes

### Availability & resources

The status of this component on each platform is on the official page: <https://m3.material.io/components/checkbox/overview>.

### Differences from M2

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

- Color: New color mappings and compatibility with [dynamic color](https://m3.material.io/m3/pages/dynamic-color/overview)
- [States](../foundations/interaction/states.md#overview): New indeterminate states as well as error states for unselected, selected, and indeterminate

<!-- m3-spec:cell {"share":1} -->

![Color mapping of a checkbox in M2.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmab66psf-2.png?alt=media>) — size not given, `just m3-spec-images components/checkbox` → `.m3-spec-cache/images/components/checkbox/overview-2.png`

M2

<!-- m3-spec:cell {"share":1} -->

![Color mapping of a checkbox in M3 with new color.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmab66tlq-3.png?alt=media>) — size not given, `just m3-spec-images components/checkbox` → `.m3-spec-cache/images/components/checkbox/overview-3.png`

M3

<!-- /m3-spec:row -->

## Specs

### Tokens & specs

Browse the component elements, attributes, tokens, and their values.

<!-- m3-spec:tokens {"type":"TOKEN_TABLE","componentId":"31f16b44fe03b0c0"} -->
Token values from tproc's store at release 2026-12-17_12-20-16, in the rendered context.

**Checkbox** (`md.comp.checkbox`)

| Token | Value |
| --- | --- |
| `md.comp.checkbox.unselected.error.focus.outline.color` | md.sys.color.error |
| `md.comp.checkbox.focus.indicator.outline.offset` | md.sys.state.focus-indicator.outer-offset |
| `md.comp.checkbox.focus.indicator.thickness` | md.sys.state.focus-indicator.thickness |
| `md.comp.checkbox.focus.indicator.color` | md.sys.color.secondary |
| `md.comp.checkbox.container.shape` | 2px |
| `md.comp.checkbox.unselected.error.outline.color` | md.sys.color.error |
| `md.comp.checkbox.selected.error.container.color` | md.sys.color.error |
| `md.comp.checkbox.unselected.outline.width` | 2px |
| `md.comp.checkbox.selected.outline.width` | 0px |
| `md.comp.checkbox.unselected.outline.color` | md.sys.color.on-surface-variant |
| `md.comp.checkbox.container.size` | 18px |
| `md.comp.checkbox.selected.container.color` | md.sys.color.primary |
| `md.comp.checkbox.error.focus.state-layer.opacity` | md.sys.state.focus.state-layer-opacity |
| `md.comp.checkbox.selected.error.pressed.icon.color` | md.sys.color.on-error |
| `md.comp.checkbox.selected.error.pressed.container.color` | md.sys.color.error |
| `md.comp.checkbox.unselected.error.pressed.outline.color` | md.sys.color.error |
| `md.comp.checkbox.error.pressed.state-layer.opacity` | md.sys.state.pressed.state-layer-opacity |
| `md.comp.checkbox.error.pressed.state-layer.color` | md.sys.color.error |
| `md.comp.checkbox.selected.pressed.outline.width` | 0px |
| `md.comp.checkbox.selected.pressed.container.color` | md.sys.color.primary |
| `md.comp.checkbox.selected.pressed.state-layer.opacity` | md.sys.state.pressed.state-layer-opacity |
| `md.comp.checkbox.selected.pressed.state-layer.color` | md.sys.color.on-surface |
| `md.comp.checkbox.unselected.pressed.outline.width` | 2px |
| `md.comp.checkbox.unselected.pressed.outline.color` | md.sys.color.on-surface |
| `md.comp.checkbox.unselected.pressed.state-layer.opacity` | md.sys.state.pressed.state-layer-opacity |
| `md.comp.checkbox.unselected.pressed.state-layer.color` | md.sys.color.primary |
| `md.comp.checkbox.selected.error.focus.icon.color` | md.sys.color.on-error |
| `md.comp.checkbox.selected.error.focus.container.color` | md.sys.color.error |
| `md.comp.checkbox.error.focus.state-layer.color` | md.sys.color.error |
| `md.comp.checkbox.selected.focus.outline.width` | 0px |
| `md.comp.checkbox.selected.focus.container.color` | md.sys.color.primary |
| `md.comp.checkbox.unselected.focus.outline.width` | 2px |
| `md.comp.checkbox.unselected.focus.outline.color` | md.sys.color.on-surface |
| `md.comp.checkbox.selected.error.hover.icon.color` | md.sys.color.on-error |
| `md.comp.checkbox.selected.error.hover.container.color` | md.sys.color.error |
| `md.comp.checkbox.unselected.error.hover.outline.color` | md.sys.color.error |
| `md.comp.checkbox.error.hover.state-layer.opacity` | md.sys.state.hover.state-layer-opacity |
| `md.comp.checkbox.error.hover.state-layer.color` | md.sys.color.error |
| `md.comp.checkbox.selected.hover.outline.width` | 0px |
| `md.comp.checkbox.selected.hover.container.color` | md.sys.color.primary |
| `md.comp.checkbox.unselected.hover.outline.width` | 2px |
| `md.comp.checkbox.unselected.hover.outline.color` | md.sys.color.on-surface |
| `md.comp.checkbox.selected.disabled.icon.color` | md.sys.color.surface |
| `md.comp.checkbox.selected.disabled.container.outline.width` | 0px |
| `md.comp.checkbox.selected.disabled.container.opacity` | 0.38 |
| `md.comp.checkbox.selected.disabled.container.color` | md.sys.color.on-surface |
| `md.comp.checkbox.unselected.disabled.container.opacity` | 0.38 |
| `md.comp.checkbox.unselected.disabled.outline.width` | 2px |
| `md.comp.checkbox.unselected.disabled.outline.color` | md.sys.color.on-surface |
| `md.comp.checkbox.state-layer.shape` | md.sys.shape.corner.full |
| `md.comp.checkbox.selected.error.icon.color` | md.sys.color.on-error |
| `md.comp.checkbox.selected.icon.color` | md.sys.color.on-primary |
| `md.comp.checkbox.icon.size` | 18px |
| `md.comp.checkbox.unselected.focus.state-layer.opacity` | md.sys.state.focus.state-layer-opacity |
| `md.comp.checkbox.unselected.focus.state-layer.color` | md.sys.color.on-surface |
| `md.comp.checkbox.selected.focus.icon.color` | md.sys.color.on-primary |
| `md.comp.checkbox.selected.focus.state-layer.opacity` | md.sys.state.focus.state-layer-opacity |
| `md.comp.checkbox.selected.focus.state-layer.color` | md.sys.color.primary |
| `md.comp.checkbox.unselected.hover.state-layer.opacity` | md.sys.state.hover.state-layer-opacity |
| `md.comp.checkbox.unselected.hover.state-layer.color` | md.sys.color.on-surface |
| `md.comp.checkbox.selected.hover.icon.color` | md.sys.color.on-primary |
| `md.comp.checkbox.selected.hover.state-layer.opacity` | md.sys.state.hover.state-layer-opacity |
| `md.comp.checkbox.selected.hover.state-layer.color` | md.sys.color.primary |
| `md.comp.checkbox.state-layer.size` | 40px |
| `md.comp.checkbox.selected.pressed.icon.color` | md.sys.color.on-primary |

Left out of this table, deprecated: `md.comp.checkbox.container.width`, `md.comp.checkbox.container.height`, `md.comp.checkbox.unselected.error.pressed.outline.width`, `md.comp.checkbox.selected.error.pressed.outline.width`, `md.comp.checkbox.selected.error.focus.outline.width`, `md.comp.checkbox.unselected.error.focus.outline.width`, `md.comp.checkbox.selected.error.hover.outline.width`, `md.comp.checkbox.unselected.error.hover.outline.width`, `md.comp.checkbox.unselected.pressed.icon.color`, `md.comp.checkbox.unselected.focus.icon.color`, `md.comp.checkbox.unselected.hover.icon.color`, `md.comp.checkbox.disabled.unselected.icon.opacity`, `md.comp.checkbox.disabled.unselected.icon.color`, `md.comp.checkbox.disabled.selected.icon.opacity`, `md.comp.checkbox.disabled.selected.icon.color`, `md.comp.checkbox.unselected.icon.color`.
<!-- /m3-spec:tokens -->

### Checkbox

![Diagram of checkbox indicating the 2 parts of its anatomy.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmemmstmc-1-3P.png?alt=media>) — 2048×600, `just m3-spec-images components/checkbox` → `.m3-spec-cache/images/components/checkbox/specs-1.png`

1. Container
2. Icon

### Color

Color values are implemented through [design tokens](../foundations/design-tokens.md#overview). For design, this means working with color values that correspond with tokens. For implementation, a color value will be a token that references a value. [Learn more about design tokens](../foundations/design-tokens.md#overview)

![Checkbox color roles in light and dark themes.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmemmtsu5-2-3P.png?alt=media>) — 2048×600, `just m3-spec-images components/checkbox` → `.m3-spec-cache/images/components/checkbox/specs-2.png`

1. Checkbox
2. State-layer
3. Icon

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Adjacent text label color

Use the color role **on surface** for adjacent text labels. This remains the same even if interacting with the label or component.

<!-- m3-spec:cell {"share":2} -->

![Checkboxes with text labels. The text color is the same for checked and unchecked checkboxes.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmemmvnkr-3-3P.png?alt=media>) — 1352×632, `just m3-spec-images components/checkbox` → `.m3-spec-cache/images/components/checkbox/specs-3.png`

The text color remains the same regardless if the checkbox is selected or not

<!-- /m3-spec:row -->

### States

States are visual representations used to communicate the status of a component or interactive element. [Learn more about interaction states](../foundations/interaction/states.md#overview)

![Side by side view of states in light and dark themes.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmemmxoan-4-3P.png?alt=media>) — size not given, `just m3-spec-images components/checkbox` → `.m3-spec-cache/images/components/checkbox/specs-4.png`

1. Enabled
2. Disabled
3. Hovered
4. Focused
5. Pressed

### Measurements

![Diagram of a selected checkbox with a container width and height of 18dp and a state-layer width and height of 40dp.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmemn204f-5-3P.png?alt=media>) — 2048×600, `just m3-spec-images components/checkbox` → `.m3-spec-cache/images/components/checkbox/specs-5.png`

| Attribute | Value |
| --- | --- |
| Container size | 18dp |
| Container corner shape | 2dp |
| Icon size | 18dp |
| Icon alignment | Center-aligned |
| Target size | 48dp |
| State-layer size | 40dp |

## Guidelines

![A list of burger additions represented with checkboxes.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmg0yt1n6-1.png?alt=media>) — size not given, `just m3-spec-images components/checkbox` → `.m3-spec-cache/images/components/checkbox/guidelines-1.png`

Checkboxes in a list of items

### Usage

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Use checkboxes to:

- Select one or more options from a list
- Present a list containing sub-selections
- Turn an item on or off in a desktop environment
- Visually group similar options together

<!-- m3-spec:cell {"share":2} -->

![List of 80's songs indicating choice through checkbox selection.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmg0vnl39-2.png?alt=media>) — size not given, `just m3-spec-images components/checkbox` → `.m3-spec-cache/images/components/checkbox/guidelines-2.png`

Checkboxes select multiple, related options

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Checkboxes should be used instead of [switches](switch.md#overview) if multiple, related options can be selected from a list. Checkboxes visually group similar items effectively and take up less space than switches.

<!-- m3-spec:cell {"share":1} -->

![List indicating choice with checkbox selection.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmg0vok05-3_do.png?alt=media>) — size not given, `just m3-spec-images components/checkbox` → `.m3-spec-cache/images/components/checkbox/guidelines-3.png`

**Do**

Checkboxes let users select one or more options from a list. A parent checkbox allows for easy selection or deselection of all items.

<!-- m3-spec:cell {"share":1} -->

![A list with multiple switches selected.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmg0vwf9n-4_dont.png?alt=media>) — size not given, `just m3-spec-images components/checkbox` → `.m3-spec-cache/images/components/checkbox/guidelines-4.png`

**Don't**

If a list consists of multiple options, don't use switches. Instead, use checkboxes. Checkboxes imply the items are related, and take up less visual space.

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Alternate selection controls

Checkboxes, [radio buttons](radio-button.md#overview), and [switches](switch.md#overview) are the three main selection controls. They all help people make choices, like selecting options or switching settings on or off.

- Use checkboxes to select multiple related options in a list.
- Use radio buttons to select a single option in a list.
- Use switches to select standalone or more verbose options in a list, like settings.

<!-- m3-spec:cell {"share":1} -->

![Diagram of 2 radio buttons, one selected and one unselected.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmcypcjyf-5.png?alt=media>) — 656×578, `just m3-spec-images components/checkbox` → `.m3-spec-cache/images/components/checkbox/guidelines-5.png`

Radio buttons

<!-- m3-spec:cell {"share":1} -->

![Diagram of 2 switches, one selected and one unselected.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmg0vwj88-6.png?alt=media>) — size not given, `just m3-spec-images components/checkbox` → `.m3-spec-cache/images/components/checkbox/guidelines-6.png`

Switches

<!-- /m3-spec:row -->

### Anatomy

![Diagram of checkbox indicating the 2 parts of its anatomy.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmcypfx6t-7.png?alt=media>) — 2048×600, `just m3-spec-images components/checkbox` → `.m3-spec-cache/images/components/checkbox/guidelines-7.png`

1. Container

2. Icon

### Responsive layout

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

In [expanded breakpoints](../foundations/layout/breakpoints.md#expanded), placing checkboxes within a contained region such as a [side sheet](side-sheets.md#overview) can help group related controls and available actions.

<!-- m3-spec:cell {"share":2} -->

![Desktop screen showing music albums and a side sheet containing checkboxes for filtering music genres.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmg0vp83b-8.png?alt=media>) — 1352×826, `just m3-spec-images components/checkbox` → `.m3-spec-cache/images/components/checkbox/guidelines-8.png`

A side sheet can group related controls on larger screens

<!-- /m3-spec:row -->

### Behavior

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Multiple checkboxes in a list can be selected.

<!-- m3-spec:cell {"share":2} -->

Video: Using checkboxes to select a list of extra ingredients, like pickles and tomatoes, to add to a meal. — 1352×826, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwj3f7ot-GM3-Components-Checkbox-Guidelines-1-v01.mp4?alt=media>

Selecting multiple items in a list using checkboxes

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Checkboxes can have a parent-child relationship with other checkboxes.

- When the parent checkbox is checked, all child checkboxes are checked
- If a parent checkbox is unchecked, all child checkboxes are unchecked
- If some, but not all, child checkboxes are checked, the parent checkbox becomes an indeterminate checkbox. Checking an indeterminate checkbox checks all child items.

<!-- m3-spec:cell {"share":2} -->

Video: Checking parent checkbox also checks child items. Unchecking one child item makes parent indeterminate. — 1352×826, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwj3h4ri-GM3-Components-Checkbox-Guidelines-2-v01.mp4?alt=media>

Use a parent checkbox to make it more efficient to select many items

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

When selected, a checkbox clearly and instantly communicates its selected state.

If used to turn something on or off, the action should be immediately executed.

<!-- m3-spec:cell {"share":2} -->

Video: Selecting a checkbox for turning on dark mode immediately changes the phone theme. — 1352×826, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwj3iba1-GM3-Components-Checkbox-Guidelines-3-v01.mp4?alt=media>

Turning an item on or off using a checkbox

<!-- /m3-spec:row -->

## Accessibility

### Use cases

People should be able to use assistive technology to:

- Navigate to a checkbox
- Toggle the checkbox on and off
- Get appropriate feedback based on input type documented under [Interaction & style](checkbox.md#accessibility)

### Interaction & style

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Users should be able to select either the text label or the checkbox to select an option.

<!-- m3-spec:cell {"share":2} -->

![In a list, checkboxes for 2 items are selected via their text labels.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmg0vkh7s-1.png?alt=media>) — size not given, `just m3-spec-images components/checkbox` → `.m3-spec-cache/images/components/checkbox/accessibility-1.png`

A checkbox selected via the text label

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The parent checkbox has three states: selected, unselected, and indeterminate.

Checkboxes can be selected or unselected regardless of the state of the other checkboxes in a group.

If some, but not all, child checkboxes are checked, the parent checkbox becomes indeterminate. Selecting an indeterminate parent checkbox will check all of its child checkboxes.

<!-- m3-spec:cell {"share":2} -->

![In a list, a child checkbox for 1 item is selected and the parent checkbox is in indeterminate state.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmcyq4z51-2.png?alt=media>) — 1352×616, `just m3-spec-images components/checkbox` → `.m3-spec-cache/images/components/checkbox/accessibility-2.png`

An indeterminate selection indicating that at least one checkbox is selected within a group

<!-- /m3-spec:row -->

### Avoid applying density by default

Don't apply density to checkboxes by default — this lowers their targets below our best practice of 48x48 CSS pixels. Instead, give people a way to choose a higher density, like selecting a denser layout or changing the theme.

To ensure that this density setting can be easily reverted when it's active, keep all the targets to change it at minimum 48x48 CSS pixels each.

### Keyboard navigation

| Keys | Actions |
| --- | --- |
| **Tab** | Moves focus to [enabled](../foundations/interaction/states.md#applying-states) chip or chip group |
| **Space** or **Enter** | Activates, selects, or deselects the focused chip |
| **Backspace** or **Delete** | Removes currently [focused](../foundations/interaction/states.md#applying-states) input chip |
| **Arrows** | Moves focus between chips |

### Labeling elements

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

If the UI text is correctly linked to the checkbox, assistive tech (such as a screen reader) will read the UI text followed by the component’s role.

The [accessibility](../foundations/overview.md#principles) label for an individual checkbox is typically the same as its adjacent text label.

<!-- m3-spec:cell {"share":2} -->

![Accessibility labels of a checkbox.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmg0vlqi0-3.png?alt=media>) — size not given, `just m3-spec-images components/checkbox` → `.m3-spec-cache/images/components/checkbox/accessibility-3.png`

The accessibility label clearly states the text label of the checkbox

<!-- /m3-spec:row -->
