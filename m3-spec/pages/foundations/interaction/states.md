# States

This is a copy. The official page wins wherever this copy differs. Official pages:

- Overview: <https://m3.material.io/foundations/interaction/states/overview>
- State layers: <https://m3.material.io/foundations/interaction/states/state-layers>
- Applying states: <https://m3.material.io/foundations/interaction/states/applying-states>

Material Design 3 content by Google LLC, from the official pages above, under CC BY 4.0 (<https://creativecommons.org/licenses/by/4.0/>). Modified: converted to Markdown, without the site's chrome, images and baseline content, and with token values from tproc's store at its release ⟨2026-12-01_23-50-07⟩. This project isn't affiliated with, sponsored by or endorsed by Google. Page release 2026-12-17_12-20-16, pulled on 2026-12-30.

States show the interaction status of a component or UI element

## Overview

- States have two visual indicators to ensure accessibility
- States can be combined, such as selection and hover
- Apply states consistently across components

### Resources

| Type | Link | Status |
| --- | --- | --- |
| Design | [Design Kit](http://goo.gle/m3-design-kit) | Available |

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

1. [Enabled](states.md#applying-states)An enabled state communicates an interactive component or element.

2. [Disabled](states.md#applying-states)  
A disabled state communicates an inoperable component or element.

<!-- m3-spec:cell {"share":1} -->

![Enabled button has a strong contrast between container and text.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fly2n4rwz-1p-Enabled%20button.png?alt=media>) — 656×400, `just m3-spec-images foundations/interaction/states` → `.m3-spec-cache/images/foundations/interaction/states/overview-1.png`

Enabled button

<!-- m3-spec:cell {"share":1} -->

![Disabled button has low contrast grey text on grey container.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fly2n5ghx-1p-Disabled%20button.png?alt=media>) — 656×400, `just m3-spec-images foundations/interaction/states` → `.m3-spec-cache/images/foundations/interaction/states/overview-2.png`

Disabled button

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

3. [Hover](states.md#applying-states)  
A hover state communicates when a user has placed a cursor above an interactive element.

4. [Focused](states.md#applying-states)  
A focused state communicates when a user has highlighted an element, using an input method such as a keyboard or voice.

<!-- m3-spec:cell {"share":1} -->

![Cursor positioned over a button.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fly2ndeib-1p-Hovered%20button.png?alt=media>) — 656×400, `just m3-spec-images foundations/interaction/states` → `.m3-spec-cache/images/foundations/interaction/states/overview-3.png`

Hovered button

<!-- m3-spec:cell {"share":1} -->

![The focused button has a strong contrast between container and text.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fly2negg3-1p-Focused%20button.png?alt=media>) — 656×400, `just m3-spec-images foundations/interaction/states` → `.m3-spec-cache/images/foundations/interaction/states/overview-4.png`

Focused button

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

5. [Pressed](states.md#applying-states)  
A pressed state communicates a user tap.

6. [Dragged](states.md#applying-states)  
A dragged state communicates when a user presses and moves an element.

<!-- m3-spec:cell {"share":1} -->

![The pressed button has a strong contrast between container and text.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fly2qd3dz-1p-Pressed%20button.png?alt=media>) — 656×400, `just m3-spec-images foundations/interaction/states` → `.m3-spec-cache/images/foundations/interaction/states/overview-5.png`

Pressed button

<!-- m3-spec:cell {"share":1} -->

![Dragged chip](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fly2qdrga-1p-Dragged%20chip.png?alt=media>) — 656×400, `just m3-spec-images foundations/interaction/states` → `.m3-spec-cache/images/foundations/interaction/states/overview-6.png`

Dragged chip

<!-- /m3-spec:row -->

## State layers

### State layers

A state layer is a semi-transparent covering on an element that indicates its state. State layers provide a systematic approach to visualizing states by using opacity. A layer can be applied to an entire element or in a circular shape and only one state layer can be applied at a given time.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

To transition from an enabled style to a stateful style requires the addition of a state layer.

The state layer is an overlay with a fixed opacity for each state and uses the same color as the content.

For example, if the enabled style uses the **secondary container** color for the container and **on secondary container** for content, the state layer will be an overlay using the **on secondary container** color.

If the enabled style uses the **surface** color for the container and the **primary** color role for content, then the state layer will be an overlay using the **primary** color.

<!-- m3-spec:cell {"share":1} -->

![State layer sandwiched between the container and content.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fly2qh1yi-1p_State%20Layers_1.png?alt=media>) — 1004×1000, `just m3-spec-images foundations/interaction/states` → `.m3-spec-cache/images/foundations/interaction/states/state-layers-1.png`

1. Container
2. State layer
3. Content

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The size of state layers is 40dp while the interactive target size is 48dp.

<!-- m3-spec:cell {"share":1} -->

![Interaction target is larger than the state layer.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fly2qhye4-1p_State%20Layers_2.png?alt=media>) — 1004×1000, `just m3-spec-images foundations/interaction/states` → `.m3-spec-cache/images/foundations/interaction/states/state-layers-2.png`

1. State layer
2. Interactive target

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### On colors

By default, a component’s state layer color is derived from the color of its content, either the color of an icon or label text if no icon is present.

An [on color](../../styles/color/roles.md) is a color role used by the content. Each container color has its own corresponding on color.  
For example, if a container color is **secondary container**, the content will use the **on secondary container** color role.

<!-- m3-spec:cell {"share":1} -->

![State layer sandwiched between the content and container.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fly2qisol-1p_on_colors.png?alt=media>) — 1004×732, `just m3-spec-images foundations/interaction/states` → `.m3-spec-cache/images/foundations/interaction/states/state-layers-3.png`

Order of surface layers shows the state layer (2) between the container (1) and content (3) layers

<!-- /m3-spec:row -->

#### State layer tokens & values

The state layer uses a fixed percentage for the opacity for each state. A state layer uses the color used by content (usually the [on color](../../styles/color/roles.md)) and the percentage opacity for its respective state.

![The opacity values of four overlay states.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fly2qnx2g-1p_state_layer_tokens%26value.png?alt=media>) — 2048×800, `just m3-spec-images foundations/interaction/states` → `.m3-spec-cache/images/foundations/interaction/states/state-layers-4.png`

Four overlay states and their values:

1. Hover +8% opacity
2. Focus +10% opacity
3. Press +10% opacity
4. Drag +16% opacity

<!-- m3-spec:tokens {"type":"TOKEN_TYPE_UNSPECIFIED","componentId":"20543ce18892f7d9","sets":["State opacities"]} -->
Token values from tproc's store at release 2026-12-01_23-50-07, in the rendered context.

**State opacities** (`md.sys.state`)

| Token | Value |
| --- | --- |
| `md.sys.state.disabled.state-layer-opacity` | 0.38 |
| `md.sys.state.hover.state-layer-opacity` | 0.08 |
| `md.sys.state.focus.state-layer-opacity` | 0.1 |
| `md.sys.state.pressed.state-layer-opacity` | 0.1 |
| `md.sys.state.dragged.state-layer-opacity` | 0.16 |
<!-- /m3-spec:tokens -->

## Applying states

### Enabled

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

An enabled state communicates an interactive component or element. Enabled states use the default styling for each interactive component.

<!-- m3-spec:cell {"share":1} -->

![Enabled state of 4 components.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fly2qpw4a-1.png?alt=media>) — 1004×600, `just m3-spec-images foundations/interaction/states` → `.m3-spec-cache/images/foundations/interaction/states/applying-states-1.png`

Enabled states for:

1. Button
2. FAB
3. Switch
4. Text field

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

### Disabled

<!-- m3-spec:cell {"share":1} -->

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

A disabled state communicates when a component or element isn’t interactive. This state is visually communicated through color changes and reduced elevation.

**Disabled states don't need to meet Material's contrast requirements.**

<!-- m3-spec:cell {"share":1} -->

![Low opacity solitary button labeled disabled, indicates a disabled/inoperable state.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fly2qrzig-2.png?alt=media>) — 1004×600, `just m3-spec-images foundations/interaction/states` → `.m3-spec-cache/images/foundations/interaction/states/applying-states-2.png`

Disabled button

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Disabled states **are** inherited by action, selection, and input components:

- Buttons
- Cards
- Checkboxes
- Chips
- List items
- Radio buttons
- Switches
- Text fields

<!-- m3-spec:cell {"share":1} -->

![Inoperable state of 4 components.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fly2qtg0r-3.png?alt=media>) — 1004×600, `just m3-spec-images foundations/interaction/states` → `.m3-spec-cache/images/foundations/interaction/states/applying-states-3.png`

Disabled states for:

1. Checkbox
2. Icon button
3. Radio button
4. Segmented button

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Disabled states **aren't** inherited by communication, containment, navigation, and some actions components:

- App bars
- Badges
- Dialogs
- Floating action buttons (FABs)
- Menus
- Navigation bar, drawer, and rail
- Sheets
- Tabs
- Tooltips

<!-- m3-spec:cell {"share":1} -->

![Screen erroneously showing edit FAB in inoperable state, though the edit function is unavailable.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fly2quyuj-4.png?alt=media>) — 1004×600, `just m3-spec-images foundations/interaction/states` → `.m3-spec-cache/images/foundations/interaction/states/applying-states-4.png`

**Don't**

If the action represented in the FAB is unavailable, the FAB shouldn't appear

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Behavior

Disabled components can’t be focused, dragged, or pressed, and they don’t change state when tapped or hovered over.

<!-- m3-spec:cell {"share":1} -->

Video: A cursor moves over and clicks on an disabled/inoperable button and the button doesn’t change. — 1004×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fly2vtf7p-GM3-Foundations-Interaction-States-DisabledBehavior-v01.mp4?alt=media>

A disabled button doesn’t inherit hover or other state layers

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

There can be any number of disabled states in a layout.

<!-- m3-spec:cell {"share":1} -->

![Disabled components on a screen.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flyml0ix7-6.png?alt=media>) — 1004×640, `just m3-spec-images foundations/interaction/states` → `.m3-spec-cache/images/foundations/interaction/states/applying-states-5.png`

1. Disabled redo icon button
2. Disabled checklist icon button

<!-- /m3-spec:row -->

### Hover

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Hover states are initiated by the user pausing over an interactive element using a cursor.

The lower-emphasis surface overlay for hover states can be applied to the entire component, elements within a component, or as a circular shape over part of the component.

<!-- m3-spec:cell {"share":1} -->

![Cursor moves toward button which reads “enabled” and when the cursor touches the button text changes to “hovered.”](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fly2vwc74-7.png?alt=media>) — 1004×600, `just m3-spec-images foundations/interaction/states` → `.m3-spec-cache/images/foundations/interaction/states/applying-states-6.png`

Hovered button

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Hover states **are** inherited by action, selection, and input components:

- Buttons
- Cards
- Checkbox
- Chips
- Date and time pickers
- List items
- Slider
- Switch
- Text fields

<!-- m3-spec:cell {"share":1} -->

![Hover state of 4 components.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fly2vxl8i-8.png?alt=media>) — 1004×600, `just m3-spec-images foundations/interaction/states` → `.m3-spec-cache/images/foundations/interaction/states/applying-states-7.png`

Hovered states for:

1. FAB
2. Icon button
3. Chip
4. Segmented buttons

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Hover states **aren’t** inherited by communication, containment, or navigation components:

- App bars
- Badges
- Dialogs
- Menus
- Navigation bar, drawer, and rail
- Sheets
- Tabs

<!-- m3-spec:cell {"share":1} -->

![Mobile screen with the whole app bar wrongly in hover state.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fly2vymng-9.png?alt=media>) — 1006×632, `just m3-spec-images foundations/interaction/states` → `.m3-spec-cache/images/foundations/interaction/states/applying-states-8.png`

**Don't**

The individual components that are actionable within the app bar inherit hover states, not the whole app bar

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Behavior

Hover states are initiated by the user pausing over an interactive element using a cursor.

<!-- m3-spec:cell {"share":1} -->

Video: Button’s text“Enabled” changes to“Hovered” when cursor moves over the button. — 1004×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fly2w0utg-GM3-Foundations-Interaction-States-HoverBehavior-1-v01.mp4?alt=media>

Hover states appear and disappear using a low-emphasis animated fade

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Hover states can be combined with focused, activated, selected, or pressed states.

<!-- m3-spec:cell {"share":1} -->

Video: Filter chip text matches state as it's unselected, hovered, and selected by a cursor. — 1004×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmq7s3uq1-03%20-%20GM3-Foundations-Interaction-States-HoverBehavior-2-v02.mp4?alt=media>

A selected filter chip in both selected and hover states

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

There can only be one hover state at a time in a layout.

<!-- m3-spec:cell {"share":1} -->

Video: Hover state moves from one card to another with cursor movement. — 1004×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fly2w8zl5-GM3-Foundations-Interaction-States-HoverBehavior-3-v01.mp4?alt=media>

Hover state can only be on one element at a time based on cursor position

<!-- /m3-spec:row -->

### Focused

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

A focused state communicates when a user has highlighted an element using a keyboard or voice. Focus states apply to all interactive components.

The higher-emphasis surface overlay for focused states can be applied to the entire component, elements within a component, or as a circular shape over part of the component.

<!-- m3-spec:cell {"share":1} -->

![A button in focused state.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fly2wa79s-13.png?alt=media>) — 1006×600, `just m3-spec-images foundations/interaction/states` → `.m3-spec-cache/images/foundations/interaction/states/applying-states-9.png`

Focused button

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Focus states **are** inherited by action, selection, and input components:

- Buttons
- Cards
- Checkbox
- Chips
- Date and time pickers
- List items
- Selection controls
- Text fields

<!-- m3-spec:cell {"share":1} -->

![Focus state of 4 components.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fly2wb5y9-14.png?alt=media>) — 1004×600, `just m3-spec-images foundations/interaction/states` → `.m3-spec-cache/images/foundations/interaction/states/applying-states-10.png`

Focused states for:

1. FAB
2. Icon button
3. Chip
4. Segmented buttons

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Focus states **aren’t** inherited by most communication, containment, or navigation components:

- App bars
- Badges
- Banner
- Card
- Dialogs
- Navigation bar, drawer, and rail
- Sheets

<!-- m3-spec:cell {"share":1} -->

![Mobile screen showing entire app bar in focus state, which is an error.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fly2wctgk-15.png?alt=media>) — 1004×600, `just m3-spec-images foundations/interaction/states` → `.m3-spec-cache/images/foundations/interaction/states/applying-states-11.png`

**Don't**

The individual components that are actionable within the app bar inherit focus states, not the whole app bar

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Keyboard focus indicator

Many people use the **Tab** key or other shortcut to navigate the interactive elements of a web page, like links, buttons, and chips.

When an element is tabbed to, it appears in its focused state with a ring-like **keyboard focus indicator**. This indicator helps web users know where they are on the page.

While focused, an element can be acted on with the keyboard.

<!-- m3-spec:cell {"share":1} -->

![A single filled button in focused state, displaying the keyboard focus indicator.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fly2wdmfh-16.png?alt=media>) — 1006×600, `just m3-spec-images foundations/interaction/states` → `.m3-spec-cache/images/foundations/interaction/states/applying-states-12.png`

Keyboard focus indicator for a filled button

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Behavior

Focus states are initiated by the user by pressing the **Tab** key on the keyboard (or equivalent).

Focus states can be represented in combination with hover, activated, or selected states.

<!-- m3-spec:cell {"share":1} -->

![A single filter chip simultaneously in selected state and focus state.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fly2wf3qd-17.png?alt=media>) — 1006×600, `just m3-spec-images foundations/interaction/states` → `.m3-spec-cache/images/foundations/interaction/states/applying-states-13.png`

A selected filter chip in both selected and focused states

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

There can only be one focus state at a time in a layout.

<!-- m3-spec:cell {"share":1} -->

Video: Cursor moving from one card in focus state to another card moves the focus state to the second card. — 1004×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fly2whda4-GM3-Foundations-Interaction-States-FocusedBehavior-v01.mp4?alt=media>

A focus state applied to one card at a time

<!-- /m3-spec:row -->

### Pressed

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

A pressed state communicates a user-initiated tap or click via cursor, keyboard, or voice input. This state applies to all interactive components.

Pressed states trigger a change in composition and should be high-emphasis.

A ripple overlay signifies a pressed state. It can be applied to an entire component or elements within a component, or as a circular shape over part of the component.

<!-- m3-spec:cell {"share":1} -->

![Button using a ripple overlay to signify it’s in a pressed state.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fly2wj03t-25.png?alt=media>) — 1004×600, `just m3-spec-images foundations/interaction/states` → `.m3-spec-cache/images/foundations/interaction/states/applying-states-14.png`

Pressed button

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Some components, such as buttons or cards, can inherit elevation to signify a pressed state.

<!-- m3-spec:cell {"share":1} -->

![Button using elevation to signify it’s in a pressed state.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fly2wk46q-26.png?alt=media>) — 1004×600, `just m3-spec-images foundations/interaction/states` → `.m3-spec-cache/images/foundations/interaction/states/applying-states-15.png`

Pressed button with elevation

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Pressed states **are** inherited by action, selection, and some containment components:

- Buttons
- Cards
- Checkbox
- Chips
- List items
- Text fields

<!-- m3-spec:cell {"share":1} -->

![Four components shown in pressed state.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fly2wl23l-27.png?alt=media>) — 1004×600, `just m3-spec-images foundations/interaction/states` → `.m3-spec-cache/images/foundations/interaction/states/applying-states-16.png`

Pressed states for:

1. FAB
2. Icon button
3. Chip
4. Segmented button

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Pressed states **aren’t** inherited by communication, navigation, or some containment components:

- App bars
- Badges
- Bottom navigation
- Dialogs
- Menus
- Sheets
- Tabs

<!-- m3-spec:cell {"share":1} -->

![Mobile screen showing entire app bar in pressed state is an error.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fly2wo5k7-28.png?alt=media>) — 1004×600, `just m3-spec-images foundations/interaction/states` → `.m3-spec-cache/images/foundations/interaction/states/applying-states-17.png`

**Don't**

The individual components that are actionable within the app bar inherit pressed states, not the whole app bar

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Behavior

Pressed states are initiated by user keyboard or voice input on an interactive element.

<!-- m3-spec:cell {"share":1} -->

Video: Enabled state activated to pressed state. — 1004×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fly2wqo0t-GM3-Foundations-Interaction-States-PressedBehavior-1-v01.mp4?alt=media>

Activated states appear in user-initiated order

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Pressed states can be combined with hovered, focused, activated, or selected states.

<!-- m3-spec:cell {"share":1} -->

Video: Hovered state activated to a pressed state. — 1004×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fly2wrufa-GM3-Foundations-Interaction-States-PressedBehavior-2-v01.mp4?alt=media>

Activated states can be represented in combination with hover and focus

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

There may only be a single pressed state at a time in a layout.

<!-- m3-spec:cell {"share":1} -->

Video: Pressed state on one card at a time. — 1004×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fly2wt4k8-GM3-Foundations-Interaction-States-PressedBehavior-3-v01.mp4?alt=media>

A pressed state applied to one card at a time

<!-- /m3-spec:row -->

### Dragged

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

A dragged state occurs when a user presses and moves an element or component. Dragged states should be low emphasis, to avoid distracting users from their task.

Dragged states use a lower emphasis overlay. It can be applied to the entire component or to elements within a component.

Some components, such as list items, chips, or cards, can inherit elevation to signify a dragged state.

<!-- m3-spec:cell {"share":1} -->

![List item shown in dragged state.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fly2wu37e-32.png?alt=media>) — 1004×600, `just m3-spec-images foundations/interaction/states` → `.m3-spec-cache/images/foundations/interaction/states/applying-states-18.png`

Dragged list item

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Dragged states **are** inherited by some containment and selection components:

- Cards
- Chips
- List items
- Sliders

<!-- m3-spec:cell {"share":1} -->

![A chip and a card both shown in dragged state.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fly2wv77r-33.png?alt=media>) — 1004×600, `just m3-spec-images foundations/interaction/states` → `.m3-spec-cache/images/foundations/interaction/states/applying-states-19.png`

Dragged states for:

1. Chip
2. Card

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Dragged states **aren’t** inherited by action, communication, navigation, or some containment components:

- App bars
- Badges
- Buttons
- Dialogs
- Menus
- Navigation bar, drawer, and rail

<!-- m3-spec:cell {"share":1} -->

![Mobile screen with app bar in dragged state is an error.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fly2ww2lq-34.png?alt=media>) — 1004×600, `just m3-spec-images foundations/interaction/states` → `.m3-spec-cache/images/foundations/interaction/states/applying-states-20.png`

**Don't**

Components like an app bar that require consistent placement should not inherit dragged states

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Behavior

Dragged states are initiated when users touch and hold elements, using an input method such as a tap or click.

<!-- m3-spec:cell {"share":1} -->

Video: Going through the states of a draggable list item: enabled, hovered, dragged. — 1004×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fly2wxglg-GM3-Foundations-Interaction-States-DraggedBehavior-1-v01.mp4?alt=media>

A list item in a dragged state

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

There may only be a single dragged state at a time within a layout.

<!-- m3-spec:cell {"share":1} -->

Video: Cursor dragging cards one at a time. — 1004×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fly2wyr5e-GM3-Foundations-Interaction-States-DraggedBehavior-2-v01.mp4?alt=media>

Dragged state applied to one card at a time

<!-- /m3-spec:row -->
