# Radio button

This is a copy. The official page wins wherever this copy differs. Official pages:

- Overview: <https://m3.material.io/components/radio-button/overview>
- Specs: <https://m3.material.io/components/radio-button/specs>
- Guidelines: <https://m3.material.io/components/radio-button/guidelines>
- Accessibility: <https://m3.material.io/components/radio-button/accessibility>

Material Design 3 content by Google LLC, from the official pages above, under CC BY 4.0 (<https://creativecommons.org/licenses/by/4.0/>). Modified: converted to Markdown, without the site's chrome, images and baseline content, and with token values from tproc's store at its release ⟨2026-12-17_12-20-16⟩. This project isn't affiliated with, sponsored by or endorsed by Google. Page release 2026-12-17_12-20-16, pulled on 2026-12-30.

## Overview

- Use radio buttons (not [switches](switch.md#overview)) when only one item can be selected from a [list](lists.md#overview)
- Label should be scannable
- Selected items are more prominent than unselected items

![1 radio button is selected from a list of 4 radio buttons of different ringtones.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmc92gkg1-01.png?alt=media>) — 2048×600, `just m3-spec-images components/radio-button` → `.m3-spec-cache/images/components/radio-button/overview-1.png`

Radio buttons can be selected

### Resources & availability

The status of this component on each platform is on the official page: <https://m3.material.io/components/radio-button/overview>.

### What’s new

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

- Color: New color mappings and compatibility with [dynamic color](https://m3.material.io/google-material-3/pages/dynamic-color/overview)

<!-- m3-spec:cell {"share":2} -->

![App screen with 1 active button selected from list of 3 buttons.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmg0z3b8a-02.png?alt=media>) — size not given, `just m3-spec-images components/radio-button` → `.m3-spec-cache/images/components/radio-button/overview-2.png`

Radio buttons feature new color mappings

<!-- /m3-spec:row -->

## Specs

![Diagram of enabled radio button.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmd8jp5v6-01-3P.png?alt=media>) — 2048×600, `just m3-spec-images components/radio-button` → `.m3-spec-cache/images/components/radio-button/specs-1.png`

1. Radio button icon

### Tokens & specs

[Learn more about design tokens](../foundations/design-tokens.md#overview)

<!-- m3-spec:tokens {"type":"TOKEN_TABLE","componentId":"6acb269a58d5f93f"} -->
Token values from tproc's store at release 2026-12-17_12-20-16, in the rendered context.

**Radio Button** (`md.comp.radio-button`)

| Token | Value |
| --- | --- |
| `md.comp.radio-button.unselected.focus.icon.color` | md.sys.color.on-surface |
| `md.comp.radio-button.unselected.focus.state-layer.opacity` | md.sys.state.focus.state-layer-opacity |
| `md.comp.radio-button.unselected.focus.state-layer.color` | md.sys.color.on-surface |
| `md.comp.radio-button.selected.focus.icon.color` | md.sys.color.primary |
| `md.comp.radio-button.selected.focus.state-layer.opacity` | md.sys.state.focus.state-layer-opacity |
| `md.comp.radio-button.selected.focus.state-layer.color` | md.sys.color.primary |
| `md.comp.radio-button.unselected.hover.icon.color` | md.sys.color.on-surface |
| `md.comp.radio-button.unselected.hover.state-layer.opacity` | md.sys.state.hover.state-layer-opacity |
| `md.comp.radio-button.unselected.hover.state-layer.color` | md.sys.color.on-surface |
| `md.comp.radio-button.selected.hover.icon.color` | md.sys.color.primary |
| `md.comp.radio-button.selected.hover.state-layer.opacity` | md.sys.state.hover.state-layer-opacity |
| `md.comp.radio-button.selected.hover.state-layer.color` | md.sys.color.primary |
| `md.comp.radio-button.state-layer.size` | 40px |
| `md.comp.radio-button.icon.size` | 20px |
| `md.comp.radio-button.unselected.icon.color` | md.sys.color.on-surface-variant |
| `md.comp.radio-button.selected.icon.color` | md.sys.color.primary |
| `md.comp.radio-button.unselected.pressed.icon.color` | md.sys.color.on-surface |
| `md.comp.radio-button.unselected.pressed.state-layer.opacity` | md.sys.state.pressed.state-layer-opacity |
| `md.comp.radio-button.unselected.pressed.state-layer.color` | md.sys.color.primary |
| `md.comp.radio-button.selected.pressed.icon.color` | md.sys.color.primary |
| `md.comp.radio-button.selected.pressed.state-layer.opacity` | md.sys.state.pressed.state-layer-opacity |
| `md.comp.radio-button.selected.pressed.state-layer.color` | md.sys.color.on-surface |
| `md.comp.radio-button.disabled.unselected.icon.opacity` | 0.38 |
| `md.comp.radio-button.disabled.unselected.icon.color` | md.sys.color.on-surface |
| `md.comp.radio-button.disabled.selected.icon.opacity` | 0.38 |
| `md.comp.radio-button.disabled.selected.icon.color` | md.sys.color.on-surface |
<!-- /m3-spec:tokens -->

### Color

Color values are implemented through [design tokens](../foundations/design-tokens.md#overview). For design, this means working with color values that correspond with tokens. For implementation, a color value will be a token that references a value. [Learn more about design tokens](../foundations/design-tokens.md#overview)

![Diagram of selected and unselected radio button colors.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmd8jpn14-02-3P.png?alt=media>) — 2048×600, `just m3-spec-images components/radio-button` → `.m3-spec-cache/images/components/radio-button/specs-2.png`

Radio button color roles used for light and dark themes:

1. Primary
2. On surface variant

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Adjacent text label color

Use the color role **on surface** for adjacent text labels. This remains the same even if interacting with the label or component.

<!-- m3-spec:cell {"share":2} -->

![Radio buttons with labels. The labels are the same color for both selected and unselected radio buttons.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmd8jq2c4-03-3P.png?alt=media>) — 1352×632, `just m3-spec-images components/radio-button` → `.m3-spec-cache/images/components/radio-button/specs-3.png`

The text color remains the same regardless if the button is selected or not

<!-- /m3-spec:row -->

### States

[States](../foundations/interaction/states.md#overview) are visual representations used to communicate the status of a component or interactive element. [Learn more about interaction states](../foundations/interaction/states.md#overview)

![Diagram of radio button states including enabled, hover, focus, pressed, and disabled.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmd8jqfvs-04-3P.png?alt=media>) — 2048×1200, `just m3-spec-images components/radio-button` → `.m3-spec-cache/images/components/radio-button/specs-4.png`

1. Enabled
2. Hover
3. Focus
4. Pressed
5. Disabled

[State specs are in the token module above](radio-button.md#specs)

### Measurements

![Diagram of radio button layout values.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmd8juo16-05-3P.png?alt=media>) — 2048×600, `just m3-spec-images components/radio-button` → `.m3-spec-cache/images/components/radio-button/specs-5.png`

Radio button size measurements

| Attribute | Value |
| --- | --- |
| Icon size | 20dp |
| State layer size | 40dp |
| Target size | 48dp |

## Guidelines

![1 radio button is selected from a list of 4 radio buttons of different ringtones.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmc92xj30-01.png?alt=media>) — 2048×826, `just m3-spec-images components/radio-button` → `.m3-spec-cache/images/components/radio-button/guidelines-1.png`

Radio buttons

### Usage

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Radio buttons are the recommended way to allow users to make a single [selection](../foundations/interaction/selection.md) from a list of options.

Only one radio button can be selected at a time.

<!-- m3-spec:cell {"share":2} -->

Video: 1 of 3 languages is chosen using radio buttons. Selecting a language deselects the previous 1. — 1352×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmcelfjb2-GM3_Radio-button_Guidelines_02_IA_v01.mp4?alt=media>

Radio buttons should always be accompanied by clear inline labels

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Use radio buttons to:

- Select a single option from a set
- Expose all available options

<!-- m3-spec:cell {"share":2} -->

![2 radio buttons are used for allowing or turning off notifications. 2 checkboxes are used for microphone and location access.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmc93t2tz-03.png?alt=media>) — 1352×600, `just m3-spec-images components/radio-button` → `.m3-spec-cache/images/components/radio-button/guidelines-2.png`

Radio buttons are single-select, unlike checkboxes which are multi-select

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Filter page with 4 sort by options as radio buttons. Relevance is selected.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmc93whon-04-do.png?alt=media>) — 1004×656, `just m3-spec-images components/radio-button` → `.m3-spec-cache/images/components/radio-button/guidelines-3.png`

**Do**

Use radio buttons when only one option can be selected from a list

<!-- m3-spec:cell {"share":1} -->

![Meal options page with the Additions item selected, along with 4 nested checkboxes for selecting various toppings. All checkboxes are selected.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmc93wr1q-05-do.png?alt=media>) — 1004×656, `just m3-spec-images components/radio-button` → `.m3-spec-cache/images/components/radio-button/guidelines-4.png`

**Do**

Use checkboxes when multiple options can be selected from a list

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Avoid nesting radio buttons or using radio buttons to select multiple options.

<!-- m3-spec:cell {"share":1} -->

![Selected radio button with 2 nested radio buttons.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmc93ykkg-06_dont.png?alt=media>) — 656×600, `just m3-spec-images components/radio-button` → `.m3-spec-cache/images/components/radio-button/guidelines-5.png`

**Don't**

Don’t nest radio buttons

<!-- m3-spec:cell {"share":1} -->

![2 radio buttons selected at once from a list of 3 buttons.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmc93z4ss-07_dont.png?alt=media>) — 656×600, `just m3-spec-images components/radio-button` → `.m3-spec-cache/images/components/radio-button/guidelines-6.png`

**Don't**

Don’t allow radio buttons to select multiple options

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Alternate selection controls

Radio buttons are one of several [selection](../foundations/interaction/selection.md) controls, which allow people to make choices such as selecting options or switching settings on or off.

[Switches](switch.md#overview) and [checkboxes](checkbox.md#overview) are alternative selection controls that can be used to change settings or preferences.

<!-- m3-spec:cell {"share":1} -->

![A selected and unselected switch.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmc942yik-08.png?alt=media>) — 656×600, `just m3-spec-images components/radio-button` → `.m3-spec-cache/images/components/radio-button/guidelines-7.png`

Switches

<!-- m3-spec:cell {"share":1} -->

![An unselected and selected checkbox.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmc942but-09.png?alt=media>) — 656×600, `just m3-spec-images components/radio-button` → `.m3-spec-cache/images/components/radio-button/guidelines-8.png`

Checkboxes

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Use radio buttons when there are five or fewer options.

Consider using a drop-down [menu](menus.md#overview) instead of radio buttons when it’s important to save space on a screen. However, drop-down menus require additional steps for a person, both in the number of clicks and cognitive effort.

<!-- m3-spec:cell {"share":1} -->

![A filter UI with 1 radio button selected from a list of 3 buttons.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmc944w0k-10-do.png?alt=media>) — 656×808, `just m3-spec-images components/radio-button` → `.m3-spec-cache/images/components/radio-button/guidelines-9.png`

**Do**

Use radio buttons when there are five or fewer options

<!-- m3-spec:cell {"share":1} -->

![A dropdown menu with a list of 4 options.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmc945hgt-11-do.png?alt=media>) — 656×808, `just m3-spec-images components/radio-button` → `.m3-spec-cache/images/components/radio-button/guidelines-10.png`

**Do**

Consider using a drop-down menu instead of radio buttons when space is constrained

<!-- /m3-spec:row -->

### Anatomy

![3 elements of a radio button.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmg0z4md9-12.png?alt=media>) — size not given, `just m3-spec-images components/radio-button` → `.m3-spec-cache/images/components/radio-button/guidelines-11.png`

1. Selected icon
2. Adjacent label text
3. Unselected icon

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Adjacent label text

Always pair radio buttons with an adjacent label describing what the radio button selects.

Because only one radio button can be selected at a time, each choice must have its own label.

<!-- m3-spec:cell {"share":2} -->

Video: Checkout page with 2 radio buttons for home and office addresses. The labels are "Home" and "Office." — 1352×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmcelh3zd-GM3_Radio-button_Guidelines_13_IA_v01.mp4?alt=media>

Radio button always need label text

<!-- /m3-spec:row -->

### Placement

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Radio buttons are often arranged in stacked [layouts](https://m3.material.io/m3/pages/understanding-layout/overview).

<!-- m3-spec:cell {"share":2} -->

![Settings page with 3 stacked radio buttons for selecting a language.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmc949gf8-14.png?alt=media>) — 1352×600, `just m3-spec-images components/radio-button` → `.m3-spec-cache/images/components/radio-button/guidelines-12.png`

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Radio buttons should be vertically listed and have one option always selected.

<!-- m3-spec:cell {"share":1} -->

![3 radio buttons with 1 option selected.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmc94bpsi-16_do.png?alt=media>) — 656×600, `just m3-spec-images components/radio-button` → `.m3-spec-cache/images/components/radio-button/guidelines-13.png`

**Do**

Radio buttons should always have one option pre-selected

<!-- m3-spec:cell {"share":1} -->

![2 radio buttons side by side with 1 option selected.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwg86p38-16_caution.png?alt=media>) — 656×600, `just m3-spec-images components/radio-button` → `.m3-spec-cache/images/components/radio-button/guidelines-14.png`

**Caution**

Avoid using horizontal radio button lists

<!-- /m3-spec:row -->

### Behavior

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

A radio button is successfully selected when a person clicks or taps either the radio button icon or the label.

<!-- m3-spec:cell {"share":2} -->

Video: Selecting the radio button for dark theme instantly changes the screen to dark theme. — 1352×728, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmcelja73-GM3_Radio-button_Guidelines_17_IA_v01.mp4?alt=media>

Radio buttons should take effect immediately, unless they're in a dialog or page that needs to be saved

<!-- /m3-spec:row -->

## Accessibility

### Use cases

People should be able to do the following with assistive technology:

- Navigate to a radio button
- Select a radio button
- Get appropriate feedback based on input type

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

### Interaction & style

A radio button can be either selected or unselected. Selecting one radio button deselects any others. A radio group can start with one radio button selected, or none selected.

Once a radio button is selected, the group can’t be deselected. To let people opt out of their selection, either provide a **Not applicable** or **No option** radio button, or provide a separate way to deselect all radio buttons, like **Clear selection**.

People should be able to select either the text label or the radio button to select an option.

<!-- m3-spec:cell {"share":2} -->

Video: Selecting between radio buttons for a home and office address. — 1352×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmcelaxg0-GM3_Radio-button_Accessibility_01_IA_v01.mp4?alt=media>

Only one radio button is selected at a time

<!-- /m3-spec:row -->

#### Avoid applying density by default

Don't apply density to radio buttons by default. This lowers their targets below Material's recommendation of 48x48 CSS pixels. Instead, give people a way to choose a higher density, like selecting a denser layout or changing the theme.

To ensure this density setting can be easily reverted when it's active, keep all targets to change it at a minimum of 48x48 CSS pixels each.

### Initial focus

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

When outside the radio group, **Tab** moves focus directly to the selected radio button, or the first one if none are selected.

**Shift+Tab** instead focuses on the last radio if none are selected.

Use the **arrows** to navigate between options.

<!-- m3-spec:cell {"share":1} -->

![The Tab key focuses on the first of 2 stacked radio buttons.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmc94qafr-02.png?alt=media>) — 656×600, `just m3-spec-images components/radio-button` → `.m3-spec-cache/images/components/radio-button/accessibility-1.png`

Tab brings the focus to the initially selected item or the initial radio option

<!-- m3-spec:cell {"share":1} -->

![The up and down arrow keys move through a list of stacked radio buttons.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmg0z51u6-03.png?alt=media>) — size not given, `just m3-spec-images components/radio-button` → `.m3-spec-cache/images/components/radio-button/accessibility-2.png`

Arrows move to next element in a list

<!-- /m3-spec:row -->

### Keyboard navigation

| Keys | Actions |
| --- | --- |
| **Tab** | Moves focus into the group to the selected radio button, or the first if none are selected |
| **Shift** + **Tab** | Moves focus into the group to the selected radio button, or the last if none are selected |
| **Arrows** | Moves focus and selects the previous or next radio button. Wraps focus and selection between the first and last radio buttons. |
| **Space** | Selects a focused radio button. If already selected, does nothing. |

### Labeling elements

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

If the UI text is correctly linked to the radio button, assistive tech such as a screenreader will read the UI text, followed by the component’s role.

The [accessibility](../foundations/overview.md#principles) label for a group of radio buttons is typically the same as its title. The role is **Radio group**.

<!-- m3-spec:cell {"share":2} -->

![Accessibility tags for a radio button group.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmd3jpo7w-04.png?alt=media>) — 1352×616, `just m3-spec-images components/radio-button` → `.m3-spec-cache/images/components/radio-button/accessibility-3.png`

Label the radio group based on the category title

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The [accessibility](../foundations/overview.md#principles) label for an individual radio button is typically the same as its adjacent text label.

<!-- m3-spec:cell {"share":2} -->

![Accessibility tags for a radio button.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmg0z56zm-05.png?alt=media>) — size not given, `just m3-spec-images components/radio-button` → `.m3-spec-cache/images/components/radio-button/accessibility-4.png`

Label the radio button based on its label text

<!-- /m3-spec:row -->
