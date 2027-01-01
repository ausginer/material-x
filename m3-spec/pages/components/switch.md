# Switch

This is a copy. The official page wins wherever this copy differs. Official pages:

- Overview: <https://m3.material.io/components/switch/overview>
- Specs: <https://m3.material.io/components/switch/specs>
- Guidelines: <https://m3.material.io/components/switch/guidelines>
- Accessibility: <https://m3.material.io/components/switch/accessibility>

Material Design 3 content by Google LLC, from the official pages above, under CC BY 4.0 (<https://creativecommons.org/licenses/by/4.0/>). Modified: converted to Markdown, without the site's chrome, images and baseline content, and with token values from tproc's store at its release ⟨2026-12-01_23-50-07⟩. This project isn't affiliated with, sponsored by or endorsed by Google. Page release 2026-12-17_12-20-16, pulled on 2026-12-30.

## Overview

- Use switches (not [radio buttons](radio-button.md#overview)) if the items in a [list](lists.md#overview) can be independently controlled
- Switches are the best way to let people adjust settings
- Make sure the switch’s [selection](../foundations/interaction/selection.md) (on or off) is visible at a glance

![A switch in two states, off and on.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwa9bnl5-1.png?alt=media>) — 2048×600, `just m3-spec-images components/switch` → `.m3-spec-cache/images/components/switch/overview-1.png`

Switches can be toggled on and off

### Availability & resources

The status of this component on each platform is on the official page: <https://m3.material.io/components/switch/overview>.

### Differences from M2

- Accessibility: Visual presentation is more accessible
- Color: New color mappings meet Material's non-text-contrast requirements in addition to compatibility with [dynamic color](../styles/color/dynamic.md#choosing-a-source)
- Icons: Ability to have an optional icon within the switch handle
- Layout: Track is taller and wider

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![M2 switches in off and on states.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmg65z0ro-02.png?alt=media>) — 1004×600, `just m3-spec-images components/switch` → `.m3-spec-cache/images/components/switch/overview-2.png`

M2: Switches have a circular handle that extends beyond the edge of the track

<!-- m3-spec:cell {"share":1} -->

![M3 switch shown toggled off and toggled on. When switched on, it has a checkmark icon.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmg65zp7b-03.png?alt=media>) — 1004×600, `just m3-spec-images components/switch` → `.m3-spec-cache/images/components/switch/overview-3.png`

M3: Switches have a taller and wider track, new color mappings, and the ability to show an icon in the handle

<!-- /m3-spec:row -->

## Specs

![3 elements of a switch.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmg66415n-01-3P.png?alt=media>) — 2048×600, `just m3-spec-images components/switch` → `.m3-spec-cache/images/components/switch/specs-1.png`

1. Track
2. Handle (formerly "thumb")
3. Icon

### Tokens & specs

Browse the component elements, attributes, tokens, and their values. [Learn more about design tokens](../foundations/design-tokens.md#overview)

<!-- m3-spec:tokens {"type":"TOKEN_TABLE","componentId":"33b1b2925d9ff561"} -->
Token values from tproc's store at release 2026-12-01_23-50-07, in the rendered context.

**Switch** (`md.comp.switch`)

| Token | Value |
| --- | --- |
| `md.comp.switch.unselected.pressed.track.outline.color` | md.sys.color.outline |
| `md.comp.switch.focus.indicator.offset` | md.sys.state.focus-indicator.outer-offset |
| `md.comp.switch.focus.indicator.color` | md.sys.color.secondary |
| `md.comp.switch.focus.indicator.thickness` | md.sys.state.focus-indicator.thickness |
| `md.comp.switch.unselected.track.color` | md.sys.color.surface-container-highest |
| `md.comp.switch.selected.track.color` | md.sys.color.primary |
| `md.comp.switch.track.shape` | md.sys.shape.corner.full |
| `md.comp.switch.track.outline.width` | 2px |
| `md.comp.switch.unselected.track.outline.color` | md.sys.color.outline |
| `md.comp.switch.unselected.pressed.icon.color` | md.sys.color.surface-container-highest |
| `md.comp.switch.selected.pressed.icon.color` | md.sys.color.primary |
| `md.comp.switch.unselected.pressed.state-layer.opacity` | md.sys.state.pressed.state-layer-opacity |
| `md.comp.switch.unselected.pressed.state-layer.color` | md.sys.color.on-surface |
| `md.comp.switch.unselected.pressed.track.color` | md.sys.color.surface-container-highest |
| `md.comp.switch.selected.pressed.state-layer.opacity` | md.sys.state.pressed.state-layer-opacity |
| `md.comp.switch.selected.pressed.state-layer.color` | md.sys.color.primary |
| `md.comp.switch.unselected.focus.icon.color` | md.sys.color.surface-container-highest |
| `md.comp.switch.selected.focus.icon.color` | md.sys.color.primary |
| `md.comp.switch.unselected.focus.state-layer.opacity` | md.sys.state.focus.state-layer-opacity |
| `md.comp.switch.unselected.focus.state-layer.color` | md.sys.color.on-surface |
| `md.comp.switch.unselected.focus.track.outline.color` | md.sys.color.outline |
| `md.comp.switch.unselected.focus.track.color` | md.sys.color.surface-container-highest |
| `md.comp.switch.selected.focus.state-layer.opacity` | md.sys.state.focus.state-layer-opacity |
| `md.comp.switch.selected.focus.state-layer.color` | md.sys.color.primary |
| `md.comp.switch.unselected.hover.icon.color` | md.sys.color.surface-container-highest |
| `md.comp.switch.selected.hover.icon.color` | md.sys.color.primary |
| `md.comp.switch.unselected.hover.state-layer.opacity` | md.sys.state.hover.state-layer-opacity |
| `md.comp.switch.unselected.hover.state-layer.color` | md.sys.color.on-surface |
| `md.comp.switch.unselected.hover.track.outline.color` | md.sys.color.outline |
| `md.comp.switch.unselected.hover.track.color` | md.sys.color.surface-container-highest |
| `md.comp.switch.selected.hover.state-layer.opacity` | md.sys.state.hover.state-layer-opacity |
| `md.comp.switch.selected.hover.state-layer.color` | md.sys.color.primary |
| `md.comp.switch.disabled.selected.handle.opacity` | 1 |
| `md.comp.switch.disabled.unselected.handle.opacity` | 0.38 |
| `md.comp.switch.disabled.unselected.track.outline.color` | md.sys.color.on-surface |
| `md.comp.switch.unselected.handle.color` | md.sys.color.outline |
| `md.comp.switch.selected.handle.color` | md.sys.color.on-primary |
| `md.comp.switch.state-layer.shape` | md.sys.shape.corner.full |
| `md.comp.switch.handle.shape` | md.sys.shape.corner.full |
| `md.comp.switch.pressed.handle.width` | 28px |
| `md.comp.switch.selected.handle.width` | 24px |
| `md.comp.switch.with-icon.handle.width` | 24px |
| `md.comp.switch.unselected.handle.width` | 16px |
| `md.comp.switch.pressed.handle.height` | 28px |
| `md.comp.switch.selected.handle.height` | 24px |
| `md.comp.switch.with-icon.handle.height` | 24px |
| `md.comp.switch.unselected.handle.height` | 16px |
| `md.comp.switch.unselected.focus.handle.color` | md.sys.color.on-surface-variant |
| `md.comp.switch.selected.focus.handle.color` | md.sys.color.primary-container |
| `md.comp.switch.selected.focus.track.color` | md.sys.color.primary |
| `md.comp.switch.unselected.hover.handle.color` | md.sys.color.on-surface-variant |
| `md.comp.switch.selected.hover.handle.color` | md.sys.color.primary-container |
| `md.comp.switch.selected.hover.track.color` | md.sys.color.primary |
| `md.comp.switch.unselected.icon.size` | 16px |
| `md.comp.switch.unselected.icon.color` | md.sys.color.surface-container-highest |
| `md.comp.switch.selected.icon.size` | 16px |
| `md.comp.switch.selected.icon.color` | md.sys.color.primary |
| `md.comp.switch.state-layer.size` | 40px |
| `md.comp.switch.track.width` | 52px |
| `md.comp.switch.track.height` | 32px |
| `md.comp.switch.disabled.unselected.icon.opacity` | 0.38 |
| `md.comp.switch.disabled.unselected.icon.color` | md.sys.color.surface-container-highest |
| `md.comp.switch.disabled.selected.icon.opacity` | 0.38 |
| `md.comp.switch.disabled.selected.icon.color` | md.sys.color.on-surface |
| `md.comp.switch.unselected.pressed.handle.color` | md.sys.color.on-surface-variant |
| `md.comp.switch.selected.pressed.handle.color` | md.sys.color.primary-container |
| `md.comp.switch.selected.pressed.track.color` | md.sys.color.primary |
| `md.comp.switch.disabled.unselected.handle.color` | md.sys.color.on-surface |
| `md.comp.switch.disabled.unselected.track.color` | md.sys.color.surface-container-highest |
| `md.comp.switch.disabled.selected.handle.color` | md.sys.color.surface |
| `md.comp.switch.disabled.selected.track.color` | md.sys.color.on-surface |
| `md.comp.switch.disabled.track.opacity` | 0.12 |

Left out of this table, deprecated: `md.comp.switch.handle.width`, `md.comp.switch.handle.height`, `md.comp.switch.disabled.handle.elevation`, `md.comp.switch.disabled.handle.opacity`, `md.comp.switch.handle.elevation`, `md.comp.switch.handle.shadow-color`.
<!-- /m3-spec:tokens -->

### Color

Color values are implemented through [design tokens](../foundations/design-tokens.md#overview). For design, this means working with color values that correspond with tokens. For implementation, a color value will be a token that references a value. [Learn more about design tokens](../foundations/design-tokens.md#overview)

![6 color roles of a switch in light and dark themes.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmg66ckmz-02-3P.png?alt=media>) — 2048×960, `just m3-spec-images components/switch` → `.m3-spec-cache/images/components/switch/specs-2.png`

Switch color roles used for light and dark themes:

1. Surface container highest
2. Outline
3. Outline
4. Primary
5. On primary
6. On primary container

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Adjacent text label color

Use the [color role](../styles/color/roles.md) **on surface** for adjacent text labels. This remains the same even if interacting with the label or component.

<!-- m3-spec:cell {"share":2} -->

![The large body text adjacent to switches uses "on surface" color and the body text uses "on surface variant."](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmg66fz7u-03-3P.png?alt=media>) — 1352×632, `just m3-spec-images components/switch` → `.m3-spec-cache/images/components/switch/specs-3.png`

The text label uses **on surface**. Supporting text may use **on surface variant**.

<!-- /m3-spec:row -->

### States

[States](../foundations/interaction/states.md#overview) are visual representations used to communicate the status of a component or interactive element. [Learn more about interaction states](../foundations/interaction/states.md)

![5 states of a switch shown in light and dark themes.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmg66iwsh-04-3P.png?alt=media>) — size not given, `just m3-spec-images components/switch` → `.m3-spec-cache/images/components/switch/specs-4.png`

1. Enabled
2. Hovered
3. Focused
4. Pressed
5. Disabled

[State specs are in the token module above](switch.md#specs)

### Measurements

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Measurements of switches without icons.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmg66jzjg-05-3P.png?alt=media>) — 1004×600, `just m3-spec-images components/switch` → `.m3-spec-cache/images/components/switch/specs-5.png`

Switches without icons

<!-- m3-spec:cell {"share":1} -->

![Measurements of pressed switches without icons.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmg66kbil-06-3P.png?alt=media>) — 1004×600, `just m3-spec-images components/switch` → `.m3-spec-cache/images/components/switch/specs-6.png`

Pressed switches without icons

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Measurements of switches with icons.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmg66mxl5-07-3P.png?alt=media>) — 1004×600, `just m3-spec-images components/switch` → `.m3-spec-cache/images/components/switch/specs-7.png`

Switches with icons

<!-- m3-spec:cell {"share":1} -->

![Measurements of pressed switches with icons.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmg66nbzr-08-3P.png?alt=media>) — 1004×600, `just m3-spec-images components/switch` → `.m3-spec-cache/images/components/switch/specs-8.png`

Pressed switches with icons

<!-- /m3-spec:row -->

| Element | Attribute | Value |
| --- | --- | --- |
| Track | Height | 32dp |
| Track | Width | 52dp |
| Track | Outline width | 2dp |
| Track | Shape | [`md.sys.shape.corner.full`](../styles/shape.md#corner-radius-scale) ⟨store 2026-12-01_23-50-07: full⟩ |
| Handle | Height (unselected) | 16dp |
| Handle | Height - with icon | 24dp |
| Handle | Height (selected) | 24dp |
| Handle | Height (pressed) | 28dp |
| Handle | Width (unselected) | 16dp |
| Handle | Width - with icon | 24dp |
| Handle | Width (selected) | 24dp |
| Handle | Width (pressed) | 28dp |
| Handle | Shape | [`md.sys.shape.corner.full`](../styles/shape.md#corner-radius-scale) ⟨store 2026-12-01_23-50-07: full⟩ |
| State layer | Size | 40dp |
| State layer | Shape | [`md.sys.shape.corner.full`](../styles/shape.md#corner-radius-scale) ⟨store 2026-12-01_23-50-07: full⟩ |
| Target | Size | 48dp |
| Icon | Size (selected) | 16dp |
| Icon | Size (unselected) | 16dp |

### Configurations

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

1. Without icons
2. Icon on selected switch
3. Icon on selected and unselected switch

<!-- m3-spec:cell {"share":2} -->

![3 example switches with and without icons in on and off states.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmg66of2m-09-3P.png?alt=media>) — 1352×600, `just m3-spec-images components/switch` → `.m3-spec-cache/images/components/switch/specs-9.png`

<!-- /m3-spec:row -->

## Guidelines

![A switch in 2 states, off and on.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmg7sxhp8-01.png?alt=media>) — 2048×600, `just m3-spec-images components/switch` → `.m3-spec-cache/images/components/switch/guidelines-1.png`

Switches change settings and other options immediately

### Usage

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Switches are best used to adjust settings and other standalone options.

They make a binary [selection](../foundations/interaction/selection.md):

- On and off
- True and false

The effects of a switch should start immediately, without needing to save.

<!-- m3-spec:cell {"share":2} -->

Video: Toggling a switch turns on dark mode in Settings on a mobile device. — 1352×632, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwa9phy3-GM3-Components-Switch-1-v01.mp4?alt=media>

Use a switch to turn an option on and off

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Use switches to:

- Toggle a single item on or off
- Immediately activate or deactivate something

<!-- m3-spec:cell {"share":2} -->

![Switch used in notification settings to turn on and off the "play over notifications" function.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmg7txet6-03.png?alt=media>) — 1352×728, `just m3-spec-images components/switch` → `.m3-spec-cache/images/components/switch/guidelines-2.png`

Switches are commonly used on mobile to turn settings on or off

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Switches control binary options, not opposing ones. A binary option represents a single [selection](../foundations/interaction/selection.md) that's either on or off.

Opposing options are when only one option in a set can be selected at a time, like a [list](lists.md#overview) or map view. Use a [connected button group](button-groups.md#overview) instead.

<!-- m3-spec:cell {"share":1} -->

![A connected button group with options of List View and Map View.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmg7uio91-05%20-%20do.png?alt=media>) — 656×600, `just m3-spec-images components/switch` → `.m3-spec-cache/images/components/switch/guidelines-3.png`

**Do**

Use a connected button group to choose between opposing options

<!-- m3-spec:cell {"share":1} -->

![A switch with non-binary options of List View and Map View.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmg7ukia8-06%20-%20dont.png?alt=media>) — 656×600, `just m3-spec-images components/switch` → `.m3-spec-cache/images/components/switch/guidelines-4.png`

**Don't**

Avoid using switches to toggle between opposing options

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Alternate selection controls

[Checkboxes](checkbox.md#overview), [radio buttons](radio-button.md#overview), and switches are the three main kinds of selection controls. They help people make choices, like selecting options or turning settings on and off.

Use checkboxes to select multiple related options in a list.

Use radio buttons to select a single option in a list.

Use switches to select standalone or more verbose options in a list, like settings.

<!-- m3-spec:cell {"share":1} -->

![2 checkboxes, 1 unchecked and 1 checked.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmg7ul4t0-07.png?alt=media>) — 656×600, `just m3-spec-images components/switch` → `.m3-spec-cache/images/components/switch/guidelines-5.png`

Checkboxes

<!-- m3-spec:cell {"share":1} -->

![2 radio buttons, 1 in an enabled state, 1 in a disabled state.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmg7ulhxp-08.png?alt=media>) — 656×600, `just m3-spec-images components/switch` → `.m3-spec-cache/images/components/switch/guidelines-6.png`

Radio buttons

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Mobile screen with checkboxes to select list items and call to action button to update the list.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmg7ustxv-09_Do.png?alt=media>) — 1004×956, `just m3-spec-images components/switch` → `.m3-spec-cache/images/components/switch/guidelines-7.png`

**Do**

Use checkboxes (not switches) to let people select one or more options from a list

<!-- m3-spec:cell {"share":1} -->

![Mobile screen with checkboxes to select list items and call to action switch to update the list.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmg7ut60g-10_Don't.png?alt=media>) — 1004×956, `just m3-spec-images components/switch` → `.m3-spec-cache/images/components/switch/guidelines-8.png`

**Don't**

A switch can't replace a button. People expect a call to action to be a button, not a switch.

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Radio buttons used to select a language for a mobile app.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmg7uvzmf-11_do.png?alt=media>) — 1004×956, `just m3-spec-images components/switch` → `.m3-spec-cache/images/components/switch/guidelines-9.png`

**Do**

Use radio buttons (not switches) when only one item can be selected from a list

<!-- m3-spec:cell {"share":1} -->

![Mobile screen with switches to select list items and call to action button to update the list.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmg7vc3q1-12_don't.png?alt=media>) — 1004×956, `just m3-spec-images components/switch` → `.m3-spec-cache/images/components/switch/guidelines-10.png`

**Don't**

Avoid using a switch to select multiple options that require people to save. Switches should be immediate. Use checkboxes instead.

<!-- /m3-spec:row -->

### Anatomy

![3 elements of a switch.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmg7vge0i-13.png?alt=media>) — 2048×600, `just m3-spec-images components/switch` → `.m3-spec-cache/images/components/switch/guidelines-11.png`

1. Track
2. Handle
3. Icon (optional)

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Icon (optional)

The switch handle can contain an optional icon.

<!-- m3-spec:cell {"share":2} -->

Video: A checkmark appears on the filled circle of a handle when the switch is toggled on. — 1352×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwabkmev-GM3-Components-Switch-2-v01.mp4?alt=media>

The icon within the handle should always communicate the switch's selection

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Icons can be used to visually emphasize the switch’s [selection](../foundations/interaction/selection.md). The icon’s meaning should be clear and unambiguous to help the people understand whether switch is on or off.

<!-- m3-spec:cell {"share":1} -->

![2 switches, the unselected state icon is an X, and the selected state is a checkmark.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmg7vjfr0-15_Do.png?alt=media>) — 656×600, `just m3-spec-images components/switch` → `.m3-spec-cache/images/components/switch/guidelines-12.png`

**Do**

Use icons that clearly communicate whether the switch is on or off, such as an X and a checkmark

<!-- m3-spec:cell {"share":1} -->

![A switch’s unselected handle icon is a moon and the selected state icon is a pencil.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmg7vpyog-16_Don't.png?alt=media>) — 656×600, `just m3-spec-images components/switch` → `.m3-spec-cache/images/components/switch/guidelines-13.png`

**Don't**

Avoid using more ambiguous or non-binary icons, such as a moon or edit icon

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Label text

Switches should always be paired with an inline label describing what the switch controls when selected.

<!-- m3-spec:cell {"share":2} -->

![Switch label text: 1. Permission manager, App has access to your data. 2. Camera access, app has access to your camera. 3. Show password.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmg7vyj3y-17_do.png?alt=media>) — 1352×632, `just m3-spec-images components/switch` → `.m3-spec-cache/images/components/switch/guidelines-14.png`

**Do**

Keep labels short and direct. A label should describe what the control does when the switch is on.

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

<!-- m3-spec:cell {"share":2} -->

![On a mobile screen’s privacy settings, 2 switches have “On” label text and checkmark icons. The last switch has “Off” label text and no icon.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmg7vz4xm-18_don't.png?alt=media>) — 1352×632, `just m3-spec-images components/switch` → `.m3-spec-cache/images/components/switch/guidelines-15.png`

**Don't**

Don't add label text into the switch; the font size would be too small to be accessible. Use an appropriate icon instead.

<!-- /m3-spec:row -->

### Placement

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Switches are often arranged in stacked [layouts](https://m3.material.io/m3/pages/understanding-layout/overview).

<!-- m3-spec:cell {"share":2} -->

![Screen showing labels and stacked switches in varying on/off modes.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmg7xvplw-19_placement.png?alt=media>) — 1352×632, `just m3-spec-images components/switch` → `.m3-spec-cache/images/components/switch/guidelines-16.png`

Settings screens are common places to use switches

<!-- /m3-spec:row -->

### Behavior

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

A switch is successfully toggled when the handle slides to the other side of the track after an interaction.

<!-- m3-spec:cell {"share":2} -->

Video: A switch is toggled to turn on airplane mode and Wi-Fi switch automatically turns off. — 1352×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwabqhfg-GM3-Components-Switch-3-v01.mp4?alt=media>

When selected, the switch handle slides to the opposite end of the track

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

When a person toggles a switch, its handle size changes and the corresponding action takes effect immediately.

<!-- m3-spec:cell {"share":2} -->

Video: When selected the switch’s handle gets larger and a checkmark appears on the filled circle. — 1352×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwabqzdx-GM3-Components-Switch-4-v01.mp4?alt=media>

The **on** state of the switch is indicated by a larger handle size

<!-- /m3-spec:row -->

## Accessibility

### Use cases

People should be able to do the following with assistive technology:

- Navigate to a switch with a keyboard or switch input
- Toggle the switch on and off
- Get appropriate feedback based on input type documented under [Interaction & style](switch.md#accessibility)

### Interaction & style

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The switch handle increases in size to indicate interactivity for both touch and cursor control interactions.

**Touch**  
When tapped or [dragged](../foundations/interaction/states.md#applying-states), the handle size grows, providing interaction feedback.

**Cursor**  
When hovered (in both on and off [states](../foundations/interaction/states.md#overview)), the [hover](../foundations/interaction/states.md#applying-states) area grows, providing a visual cue that the handle is interactive. When clicked, the handle size grows.

<!-- m3-spec:cell {"share":1} -->

![The switch handle increases in size when tapped and dragged.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmg68ycaw-01.png?alt=media>) — 656×600, `just m3-spec-images components/switch` → `.m3-spec-cache/images/components/switch/accessibility-1.png`

Touch: Tap, Drag

<!-- m3-spec:cell {"share":1} -->

![The cursor changes from an arrow to a hand pointer when hovering over and clicking the switch.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmg68z1uk-02.png?alt=media>) — 656×600, `just m3-spec-images components/switch` → `.m3-spec-cache/images/components/switch/accessibility-2.png`

Cursor: Hover, Click

<!-- /m3-spec:row -->

#### Avoid applying density by default

Don't apply density to switches by default — this lowers their targets below our best practice of 48x48 CSS pixels. Instead, give people a way to choose a higher density, like selecting a denser layout or changing the theme.

To ensure that this density setting can easily be reverted when it's active, keep all targets to change it at a minimum 48x48 CSS pixels each.

### Initial focus

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Initial focus lands directly on the switch’s handle, since it’s the primary interactive element of the component.

<!-- m3-spec:cell {"share":1} -->

![The focus is on the switch handle, which is toggled on.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmg692flh-03.png?alt=media>) — 656×600, `just m3-spec-images components/switch` → `.m3-spec-cache/images/components/switch/accessibility-3.png`

Focus lands on the switch handle

<!-- m3-spec:cell {"share":1} -->

![Space or Enter is used to toggle the switch off.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmg692zv4-04.png?alt=media>) — 656×600, `just m3-spec-images components/switch` → `.m3-spec-cache/images/components/switch/accessibility-4.png`

The switch is toggled using **Space** or **Enter**

<!-- /m3-spec:row -->

### Keyboard navigation

| Keys | Actions |
| --- | --- |
| **Tab** | Focus lands on the switch handle |
| **Space** or **Enter** | Toggles the handle on and off |

### Labeling elements

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The [accessibility](../foundations/overview.md) label for a switch uses the adjacent label text if implemented correctly.

Assistive tech such as a screen reader will read the UI text followed by the component’s role.

<!-- m3-spec:cell {"share":2} -->

![“Dark theme” is the switch’s adjacent label text and the accessibility label.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmg695w5m-05.png?alt=media>) — 1352×516, `just m3-spec-images components/switch` → `.m3-spec-cache/images/components/switch/accessibility-5.png`

A switch’s accessibility label can incorporate its adjacent UI text

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

When the visible UI text is ambiguous, accessibility labels need to be more descriptive. For example, a switch visibly labelled **Photo album** would benefit from additional information to clarify the switch’s function.

Consider making the adjacent label text more descriptive when possible. This reduces the need for different accessibility text.

<!-- m3-spec:cell {"share":2} -->

![The accessibility label for the switch is “Photo album access” though the label text is “photo album.”](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmg698bn2-06.png?alt=media>) — 1352×632, `just m3-spec-images components/switch` → `.m3-spec-cache/images/components/switch/accessibility-6.png`

While the visible label text reads **Photo album**, the accessibility label for this switch clarifies its function: **Photo album access**

<!-- /m3-spec:row -->
