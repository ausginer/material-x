# Snackbar

This is a copy. The official page wins wherever this copy differs. Official pages:

- Overview: <https://m3.material.io/components/snackbar/overview>
- Specs: <https://m3.material.io/components/snackbar/specs>
- Guidelines: <https://m3.material.io/components/snackbar/guidelines>
- Accessibility: <https://m3.material.io/components/snackbar/accessibility>

Material Design 3 content by Google LLC, from the official pages above, under CC BY 4.0 (<https://creativecommons.org/licenses/by/4.0/>). Modified: converted to Markdown, without the site's chrome, images and baseline content, and with token values from tproc's store at its release ⟨2026-12-01_23-50-07⟩. This project isn't affiliated with, sponsored by or endorsed by Google. Page release 2026-12-17_12-20-16, pulled on 2026-12-30.

## Overview

- Snackbars shouldn’t interrupt the user’s experience
- Usually appear at the bottom of the UI
- Can disappear on their own or remain on screen until the user takes action

![Diagram of snackbar placement](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwow6ukp-1.png?alt=media>) — 2048×600, `just m3-spec-images components/snackbar` → `.m3-spec-cache/images/components/snackbar/overview-1.png`

### Availability & resources

The status of this component on each platform is on the official page: <https://m3.material.io/components/snackbar/overview>.

### Differences from M2

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

- Color: New color mappings and compatibility with [dynamic color](../styles/color/dynamic.md#choosing-a-source)
- Behavior: Clarified that snackbars can either appear temporarily (dismissive) or persist until the user takes an action (non-dismissive)

<!-- m3-spec:cell {"share":2} -->

![Example of snackbar on screen bottom](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwow95bc-2.png?alt=media>) — 1352×600, `just m3-spec-images components/snackbar` → `.m3-spec-cache/images/components/snackbar/overview-2.png`

Snackbars have new color mappings

<!-- /m3-spec:row -->

## Specs

![Diagram of snackbar indicating the four parts of its anatomy](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmkvpjhzt-01-3P.png?alt=media>) — 2048×600, `just m3-spec-images components/snackbar` → `.m3-spec-cache/images/components/snackbar/specs-1.png`

1. Container
2. Icon (optional close affordance)
3. Action (optional)
4. Supporting text

### Tokens and specs

Browse the component elements, attributes, tokens, and their values. [Learn more about design tokens](../foundations/design-tokens.md#overview)

<!-- m3-spec:tokens {"type":"TOKEN_TABLE","componentId":"346ae12a744b45dd"} -->
Token values from tproc's store at release 2026-12-01_23-50-07, in the rendered context.

**Snackbars** (`md.comp.snackbar`)

| Token | Value |
| --- | --- |
| `md.comp.snackbar.supporting-text.type` | font-name: md.comp.snackbar.supporting-text.font; font-weight: md.comp.snackbar.supporting-text.weight; font-size: md.comp.snackbar.supporting-text.size; font-tracking: md.comp.snackbar.supporting-text.tracking; line-height: md.comp.snackbar.supporting-text.line-height |
| `md.comp.snackbar.supporting-text.font` | md.sys.typescale.body-medium.font |
| `md.comp.snackbar.supporting-text.weight` | md.sys.typescale.body-medium.weight |
| `md.comp.snackbar.supporting-text.size` | md.sys.typescale.body-medium.size |
| `md.comp.snackbar.supporting-text.line-height` | md.sys.typescale.body-medium.line-height |
| `md.comp.snackbar.supporting-text.tracking` | md.sys.typescale.body-medium.tracking |
| `md.comp.snackbar.action.label-text.type` | font-name: md.comp.snackbar.action.label-text.font; font-weight: md.comp.snackbar.action.label-text.weight; font-size: md.comp.snackbar.action.label-text.size; font-tracking: md.comp.snackbar.action.label-text.tracking; line-height: md.comp.snackbar.action.label-text.line-height |
| `md.comp.snackbar.action.label-text.font` | md.sys.typescale.label-large.font |
| `md.comp.snackbar.action.label-text.weight` | md.sys.typescale.label-large.weight |
| `md.comp.snackbar.action.label-text.size` | md.sys.typescale.label-large.size |
| `md.comp.snackbar.action.label-text.line-height` | md.sys.typescale.label-large.line-height |
| `md.comp.snackbar.action.label-text.tracking` | md.sys.typescale.label-large.tracking |
| `md.comp.snackbar.icon.pressed.icon.color` | md.sys.color.inverse-on-surface |
| `md.comp.snackbar.icon.pressed.state-layer.opacity` | md.sys.state.pressed.state-layer-opacity |
| `md.comp.snackbar.icon.pressed.state-layer.color` | md.sys.color.inverse-on-surface |
| `md.comp.snackbar.icon.focus.icon.color` | md.sys.color.inverse-on-surface |
| `md.comp.snackbar.icon.focus.state-layer.opacity` | md.sys.state.focus.state-layer-opacity |
| `md.comp.snackbar.icon.focus.state-layer.color` | md.sys.color.inverse-on-surface |
| `md.comp.snackbar.icon.hover.icon.color` | md.sys.color.inverse-on-surface |
| `md.comp.snackbar.icon.hover.state-layer.opacity` | md.sys.state.hover.state-layer-opacity |
| `md.comp.snackbar.icon.hover.state-layer.color` | md.sys.color.inverse-on-surface |
| `md.comp.snackbar.icon.size` | 24px |
| `md.comp.snackbar.icon.color` | md.sys.color.inverse-on-surface |
| `md.comp.snackbar.with-two-lines.container.height` | 68px |
| `md.comp.snackbar.with-single-line.container.height` | 48px |
| `md.comp.snackbar.action.pressed.label-text.color` | md.sys.color.inverse-primary |
| `md.comp.snackbar.action.pressed.state-layer.opacity` | md.sys.state.pressed.state-layer-opacity |
| `md.comp.snackbar.action.pressed.state-layer.color` | md.sys.color.inverse-primary |
| `md.comp.snackbar.action.focus.label-text.color` | md.sys.color.inverse-primary |
| `md.comp.snackbar.action.focus.state-layer.opacity` | md.sys.state.focus.state-layer-opacity |
| `md.comp.snackbar.action.focus.state-layer.color` | md.sys.color.inverse-primary |
| `md.comp.snackbar.action.hover.label-text.color` | md.sys.color.inverse-primary |
| `md.comp.snackbar.action.hover.state-layer.opacity` | md.sys.state.hover.state-layer-opacity |
| `md.comp.snackbar.action.hover.state-layer.color` | md.sys.color.inverse-primary |
| `md.comp.snackbar.action.label-text.color` | md.sys.color.inverse-primary |
| `md.comp.snackbar.supporting-text.color` | md.sys.color.inverse-on-surface |
| `md.comp.snackbar.container.shape` | md.sys.shape.corner.extra-small |
| `md.comp.snackbar.container.elevation` | md.sys.elevation.level3 |
| `md.comp.snackbar.container.shadow-color` | md.sys.color.shadow |
| `md.comp.snackbar.container.color` | md.sys.color.inverse-surface |
<!-- /m3-spec:tokens -->

### Color

Color values are implemented through [design tokens](../foundations/design-tokens.md#overview). For design, this means working with color values that correspond with tokens. For implementation, a color value will be a token that references a value. [Learn more about design tokens](../foundations/design-tokens.md#overview)

![Diagram of snackbar indicating color and inverse text and labels](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Flxlhysf9-2.png?alt=media>) — 2048×600, `just m3-spec-images components/snackbar` → `.m3-spec-cache/images/components/snackbar/specs-2.png`

Snackbar color roles used for light and dark schemes:

1. Inverse surface
2. Inverse on surface
3. Inverse primary
4. Inverse on surface

### Measurements

![Diagram of snackbar with action](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm8otc9es-3-3P.png?alt=media>) — size not given, `just m3-spec-images components/snackbar` → `.m3-spec-cache/images/components/snackbar/specs-3.png`

Snackbar padding and size measurements

### Configurations

![5 snackbar configurations.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Flxli48dd-5.png?alt=media>) — 2048×1192, `just m3-spec-images components/snackbar` → `.m3-spec-cache/images/components/snackbar/specs-4.png`

1. Single line
2. Single line with action
3. Two lines
4. Two lines with action
5. Two lines with longer action

## Guidelines

![Snackbar at the bottom of a mobile device.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm6a9x4e1-1.png?alt=media>) — 2048×788, `just m3-spec-images components/snackbar` → `.m3-spec-cache/images/components/snackbar/guidelines-1.png`

### Usage

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Snackbars inform users of a process that an app has performed or will perform. They appear temporarily, towards the bottom of the screen.

They shouldn't interrupt the user experience. People can browse the page content without being required to interact with the snackbar.

**Frequency**  
Only one snackbar may be displayed at a time.

**Actions**  
A snackbar can contain a single action. "Dismiss" or "cancel" actions are optional.

<!-- m3-spec:cell {"share":2} -->

![Snackbar showing 'Email archived' text with an 'Undo' text button.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm6a9y0k8-2.png?alt=media>) — 1352×600, `just m3-spec-images components/snackbar` → `.m3-spec-cache/images/components/snackbar/guidelines-2.png`

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Similar components

[Dialogs](dialogs.md#overview) are also designed to show important messages.

Choose the right component based on the importance of the message. This component messaging strategy can help avoid overusing snackbars.

<!-- m3-spec:cell {"share":2} -->

![Dialog on a phone requiring the user to sign in to continue. Dismissing prevents them from progressing.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm8ov80w7-4.png?alt=media>) — size not given, `just m3-spec-images components/snackbar` → `.m3-spec-cache/images/components/snackbar/guidelines-3.png`

Dialogs require immediate action

<!-- /m3-spec:row -->

**When to use snackbars**  
Snackbars communicate messages that are minimally interruptive and don’t require user action.

| Component | Priority | User action |
| --- | --- | --- |
| Snackbar | Low priority | Optional: Snackbars disappear automatically |
| Dialog | High priority | Required: Dialogs block app usage until the user takes a dialog action or exits the dialog (if available) |

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Accessibility requirements for web

On web, auto-dismissing snackbars are inaccessible for people with low vision or who require additional time to perceive information. This can be solved in 2 ways:

##### 1. Add inline feedback

Information in auto-dismissing snackbars must also be communicated using another accessible method inline or near the action that triggered the snackbar.

For example, update the label on a "Save" [button](buttons.md#overview) to “Saved”, and trigger an auto-dismissing snackbar that communicates the same message.

##### 2. Make the snackbar actionable

Alternatively, add actions to the snackbar so it doesn't dismiss until acted on.

<!-- m3-spec:cell {"share":2} -->

![A button labelled "Save" changes to "Saved" after a moment. A snackbar confirms all changes are saved.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwoxyec0-5.png?alt=media>) — 1352×846, `just m3-spec-images components/snackbar` → `.m3-spec-cache/images/components/snackbar/guidelines-4.png`

Also communicate snackbar information near the action that triggered the snackbar

<!-- /m3-spec:row -->

### Anatomy

![4 elements of a snackbar.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwoy0ibw-6.png?alt=media>) — 2048×600, `just m3-spec-images components/snackbar` → `.m3-spec-cache/images/components/snackbar/guidelines-5.png`

1. Container
2. Supporting text
3. Action (optional)
4. Close button (optional)

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Text label

Snackbars contain a text label that directly relates to the process being performed. In [compact breakpoints](../foundations/layout/breakpoints.md#compact), the text label can contain up to two lines of text.

<!-- m3-spec:cell {"share":2} -->

![Snackbar on a mobile device reading: "Saved in Vacation album".](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwoy1q93-7.png?alt=media>) — 1352×600, `just m3-spec-images components/snackbar` → `.m3-spec-cache/images/components/snackbar/guidelines-6.png`

Text labels are short, clear updates on processes that have been performed

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Snackbar on mobile with one line of content.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwoy2p4f-8.png?alt=media>) — 1004×600, `just m3-spec-images components/snackbar` → `.m3-spec-cache/images/components/snackbar/guidelines-7.png`

**Do**

Keep the snackbar text label to one line long when possible

<!-- m3-spec:cell {"share":1} -->

![Snackbar on mobile with two lines of content.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwoy3zcx-9.png?alt=media>) — 1004×600, `just m3-spec-images components/snackbar` → `.m3-spec-cache/images/components/snackbar/guidelines-8.png`

**Do**

On mobile, the text label can be up to two lines long

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Snackbar on mobile with an icon and one line of content.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwoy4zjx-10.png?alt=media>) — 1004×600, `just m3-spec-images components/snackbar` → `.m3-spec-cache/images/components/snackbar/guidelines-9.png`

**Caution**

Avoid adding icons to snackbars. If your message needs an icon, consider using a different component such as a dialog.

<!-- m3-spec:cell {"share":1} -->

![Snackbar on mobile with bolded and hyperlinked words.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwoy6dj7-11.png?alt=media>) — 1004×600, `just m3-spec-images components/snackbar` → `.m3-spec-cache/images/components/snackbar/guidelines-10.png`

**Don't**

Avoid using stylized text or inline links in snackbars; they can add unwanted complexity. If your message needs a link, add a button instead, or use a different component.

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Container

Snackbars are displayed in rectangular containers with a grey background. Containers should be completely opaque, so that text labels remain legible.

<!-- m3-spec:cell {"share":2} -->

![Snackbar showing a light text label on a black color container.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwoy7luk-12.png?alt=media>) — 1352×600, `just m3-spec-images components/snackbar` → `.m3-spec-cache/images/components/snackbar/guidelines-11.png`

Snackbar containers use a solid background color with a shadow to stand out against content

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![A snackbar with button text the same color as supporting text.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmkvoz7q4-13.png?alt=media>) — 1004×600, `just m3-spec-images components/snackbar` → `.m3-spec-cache/images/components/snackbar/guidelines-12.png`

**Don't**

The text label shouldn’t share the same color as the text button

<!-- m3-spec:cell {"share":1} -->

![A snackbar with the action in elevated style.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmkvoydmj-14.png?alt=media>) — 1004×600, `just m3-spec-images components/snackbar` → `.m3-spec-cache/images/components/snackbar/guidelines-13.png`

**Don't**

Don’t use a filled or elevated button in a snackbar, as it draws too much attention

<!-- /m3-spec:row -->

![An extended snackbar on tablet with a long text label.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwoyabsh-13.png?alt=media>) — 2048×600, `just m3-spec-images components/snackbar` → `.m3-spec-cache/images/components/snackbar/guidelines-14.png`

**Do**

In wide layouts, extend the container width to accommodate longer text labels

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Snackbar with a slightly transparent container and a clearly visible text label.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwoyc9yp-14.png?alt=media>) — 1004×600, `just m3-spec-images components/snackbar` → `.m3-spec-cache/images/components/snackbar/guidelines-15.png`

**Caution**

An app can apply slight transparency to the container background, as long as text remains clearly legible

<!-- m3-spec:cell {"share":1} -->

![](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwoydoed-15.png?alt=media>) — 1004×600, `just m3-spec-images components/snackbar` → `.m3-spec-cache/images/components/snackbar/guidelines-16.png`

**Don't**

Avoid significantly altering the shape of a snackbar container

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Action

Snackbars can display a single text button that lets users take action on a process performed by the app. Snackbars shouldn’t be the only way to access a core use case, to make an app usable.

<!-- m3-spec:cell {"share":2} -->

![A snackbar container with rounded corners.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwoyf085-16.png?alt=media>) — 1352×600, `just m3-spec-images components/snackbar` → `.m3-spec-cache/images/components/snackbar/guidelines-17.png`

To distinguish the action from the text label, text buttons should display colored text

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Snackbar with a long text button displayed on a third line.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flxktjsxn-19.png?alt=media>) — 656×600, `just m3-spec-images components/snackbar` → `.m3-spec-cache/images/components/snackbar/guidelines-18.png`

**Do**

If an action is long, it can be displayed on a third line

<!-- m3-spec:cell {"share":1} -->

![Snackbar with a single text button labeled undo.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwoz8scg-20.png?alt=media>) — 656×600, `just m3-spec-images components/snackbar` → `.m3-spec-cache/images/components/snackbar/guidelines-19.png`

**Do**

To allow users to amend choices, display an "Undo" action

<!-- m3-spec:cell {"share":1} -->

![Snackbar with a single text button labeled dismiss.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwoza8yz-21.png?alt=media>) — 656×600, `just m3-spec-images components/snackbar` → `.m3-spec-cache/images/components/snackbar/guidelines-20.png`

**Caution**

A dismiss action is unnecessary, as snackbar disappears on their own by default

<!-- /m3-spec:row -->

### Placement

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### At the bottom of a UI

Snackbars should be placed at the bottom of a UI, in front of the main content. In some cases, snackbars can be nudged upwards to avoid overlapping with other UI elements near the bottom, such as [FABs](floating-action-button.md#overview) or docked toolbars.

Avoid placing a snackbar in front of frequently used touch targets or navigation.

<!-- m3-spec:cell {"share":1} -->

![Snackbar appearing in front of photo content.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm6aa5hcy-22.png?alt=media>) — 656×600, `just m3-spec-images components/snackbar` → `.m3-spec-cache/images/components/snackbar/guidelines-21.png`

**Do**

Place a snackbar in front of the main content

<!-- m3-spec:cell {"share":1} -->

![Snackbar placed in front of the navigation components.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm6aa6688-23.png?alt=media>) — 656×600, `just m3-spec-images components/snackbar` → `.m3-spec-cache/images/components/snackbar/guidelines-22.png`

**Don't**

Avoid placing snackbars in front of navigation components

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

To ensure accessibility for keyboard users on the web, avoid positioning the snackbar in a way that completely obscures actionable elements. Blocking elements makes it difficult to know what is being focused and selected.

<!-- m3-spec:cell {"share":1} -->

![Thin snackbar in front of a focused element that is still visible.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmkvpb7sp-24.png?alt=media>) — 1312×1200, `just m3-spec-images components/snackbar` → `.m3-spec-cache/images/components/snackbar/guidelines-23.png`

**Do**

Adjust the size of the snackbar to avoid blocking elements in focus

<!-- m3-spec:cell {"share":1} -->

![Larger snackbar that is obscuring a focused element.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmkvpbire-25.png?alt=media>) — 1312×1200, `just m3-spec-images components/snackbar` → `.m3-spec-cache/images/components/snackbar/guidelines-24.png`

**Don't**

Don’t let the snackbar fully cover elements in focus

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Snackbars can span the entire width of the screen only when a UI does not use persistent navigation components like app bars or [navigation bars](navigation-bar.md#overview).

Snackbars that span the entire width of a UI can push up [FABs](floating-action-button.md#overview) when they appear.

<!-- m3-spec:cell {"share":2} -->

![Snackbar spanning the width of a mobile device is placed in front of the navigation components and FAB.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm6aa171j-26.png?alt=media>) — 1352×600, `just m3-spec-images components/snackbar` → `.m3-spec-cache/images/components/snackbar/guidelines-25.png`

**Caution**

Snackbars can span the entire width of a UI. However, they should not appear in front of navigation or other important UI elements like floating action buttons.

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

**Snackbars and floating action buttons (FABs)**

Snackbars should appear above [FABs](floating-action-button.md#overview).

<!-- m3-spec:cell {"share":2} -->

![Snackbar placed above a FAB on a mobile device.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm6aa25mm-27.png?alt=media>) — 1352×600, `just m3-spec-images components/snackbar` → `.m3-spec-cache/images/components/snackbar/guidelines-26.png`

Snackbar above a FAB

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Snackbar placed in front of a FAB on a mobile device.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm6aa35y8-28.png?alt=media>) — 1004×600, `just m3-spec-images components/snackbar` → `.m3-spec-cache/images/components/snackbar/guidelines-27.png`

**Don't**

Don’t place a snackbar in front of a FAB

<!-- m3-spec:cell {"share":1} -->

![Snackbar placed behind a FAB on a mobile device.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm6aa41vd-29.png?alt=media>) — 1004×600, `just m3-spec-images components/snackbar` → `.m3-spec-cache/images/components/snackbar/guidelines-28.png`

**Don't**

Don’t place a snackbar behind a FAB

<!-- /m3-spec:row -->

### Responsive layout

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Compact breakpoint

In [compact breakpoints](../foundations/layout/breakpoints.md#compact), snackbars should expand vertically from 48dp to 64dp to accommodate one or two lines of text, while maintaining a fixed distance from the leading, trailing, and bottom edges of the screen.

<!-- m3-spec:cell {"share":2} -->

![Snackbar with its label text extending to the second line and maintaining fixed distance from the edges of a mobile device.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flxktk5oy-28.png?alt=media>) — 1352×600, `just m3-spec-images components/snackbar` → `.m3-spec-cache/images/components/snackbar/guidelines-29.png`

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Medium & expanded breakpoints

On [medium](../foundations/layout/breakpoints.md#medium) and [expanded breakpoints](../foundations/layout/breakpoints.md#expanded), like tablet and desktop, snackbars should scale horizontally to accommodate longer text strings, keeping in mind that the ideal line length for text is typically between 40-60 characters.

Snackbars use a flexible distance from the trailing edge of the screen. Whenever possible, snackbars on medium and large displays should aim for a single line of text with an optional [button](buttons.md#overview).

<!-- m3-spec:cell {"share":2} -->

![A horizontally expanded snackbar placed at the bottom of screen on a medium-size device.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwoztb40-29.png?alt=media>) — 1352×600, `just m3-spec-images components/snackbar` → `.m3-spec-cache/images/components/snackbar/guidelines-30.png`

<!-- /m3-spec:row -->

In wider [layouts](https://m3.material.io/m3/pages/understanding-layout/overview), snackbars can be left-aligned or center-aligned if they are consistently placed on the same spot at the bottom of the screen.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![A left-aligned snackbar placed at the bottom of screen on a medium-size device.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwozw4lz-30.png?alt=media>) — 1004×600, `just m3-spec-images components/snackbar` → `.m3-spec-cache/images/components/snackbar/guidelines-31.png`

Left-aligned snackbar

<!-- m3-spec:cell {"share":1} -->

![A center-aligned snackbar placed at the bottom of screen on a medium-size device.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwozx768-31.png?alt=media>) — 1004×600, `just m3-spec-images components/snackbar` → `.m3-spec-cache/images/components/snackbar/guidelines-32.png`

Center-aligned snackbar

<!-- /m3-spec:row -->

![Snackbar displayed at the left edge of the screen, near the bottom, on a medium-sized device.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmkvpdu5k-34.png?alt=media>) — 2048×600, `just m3-spec-images components/snackbar` → `.m3-spec-cache/images/components/snackbar/guidelines-33.png`

**Don't**

Don’t place snackbars flush to one edge of the layout

![2 snackbars placed side-by-side at the bottom of the screen on a medium-size device.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmkvpefif-35.png?alt=media>) — 2048×600, `just m3-spec-images components/snackbar` → `.m3-spec-cache/images/components/snackbar/guidelines-34.png`

**Don't**

Don’t place consecutive snackbars side by side or next to one another

### Behavior

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Appearing and disappearing

Snackbars appear without warning, but they don’t block users from interacting with page content.

Snackbars without actions can auto-dismiss after 4–10 seconds, depending on platform. Avoid using auto-dismissing snackbars on web unless there's also inline feedback.

<!-- m3-spec:cell {"share":2} -->

Video: Snackbar without an action button appearing and disappearing within 4 seconds from the screen of a mobile device. — 1352×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwp03p7p-GM3-Components-Snackbar-Guidelines-1-v01.mp4?alt=media>

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Snackbars with actions should remain on the screen until the user takes an action on the snackbar, or dismisses it.

<!-- m3-spec:cell {"share":2} -->

Video: Snackbars with actions should remain on the screen until the user takes an action on the snackbar, or dismisses it. — 1352×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm7ca02x7-m6f92ux5-GM3-Components-Snackbar-Behavior-1-v01.mp4?alt=media>

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Consecutive snackbars

Consecutive snackbars must appear one at a time.

Snackbars without actions appear and disappear automatically, while those with actions remain on screen until dismissed. However, a snackbar with updated information can immediately replace an outdated snackbar.

<!-- m3-spec:cell {"share":2} -->

Video: Two snackbars appear sequentially on a mobile device. The first includes an action button. — 1352×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwp06c42-GM3-Components-Snackbar-Guidelines-2-4-v02.mp4?alt=media>

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Video: 2 snackbars appear sequentially on a mobile device and are stacked on top of one another. The first includes an action button. — 1002×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwp08dxf-GM3-Components-Snackbar-Guidelines-3-v01.mp4?alt=media>

**Don't**

Don’t stack snackbars on top of one another

<!-- m3-spec:cell {"share":1} -->

Video: FAB's position is displaced when a snackbar enters the screen of a mobile device. — 1002×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwp0a03k-GM3-Components-Snackbar-Guidelines-2-3-v01.mp4?alt=media>

**Don't**

Don’t animate other components along with snackbar animations, such as the floating action button

<!-- /m3-spec:row -->

## Accessibility

#### Use cases

Users should be able to:

- Be alerted, but not disrupted, when a snackbar appears
- Move focus to an actionable snackbar
- Take action on a snackbar using assistive technology

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Interaction & style

Snackbars with actions shouldn't auto-dismiss. This way, users can read and interact with it at their own pace.

Snackbars without actions can auto-dismiss after a sufficient amount of time, however this can still present difficulties on web without additional feedback.

Each platform has its own requirements for auto-dismiss durations, however common acceptable durations are 4–10 seconds.

<!-- m3-spec:cell {"share":2} -->

![A snackbar saying "Email marked as read" with no button.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwp0j72d-1.png?alt=media>) — 1352×600, `just m3-spec-images components/snackbar` → `.m3-spec-cache/images/components/snackbar/accessibility-1.png`

Auto-dismissing snackbars should remain on screen long enough to read the information

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Snackbars use a color intended to stand out against UI elements. Use the default color mapping to avoid color conflict issues.

<!-- m3-spec:cell {"share":2} -->

![Snackbar with a dark container on a UI page in light theme.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwp0k0la-2.png?alt=media>) — 1352×600, `just m3-spec-images components/snackbar` → `.m3-spec-cache/images/components/snackbar/accessibility-2.png`

Snackbar should visually stand out

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Accessibility requirements on web

On web, auto-dismissing snackbars can be difficult to navigate for people with low vision or who require additional time to perceive information. This information can be made clearer for all users in two ways:

##### 1. Add inline feedback

Information in auto-dismissing snackbars must also be communicated inline or near the action that triggered the snackbar.

For example, update the label on a "Save" button to “Saved”, and trigger an auto-dismissing snackbar that communicates the same message.

##### 2. Make the snackbar actionable

Alternatively, add actions to the snackbar so it doesn't dismiss until acted on. Actionable snackbars shouldn't auto-dismiss.

<!-- m3-spec:cell {"share":2} -->

![A "save" button changes to say "saved", alongside a snackbar that confirms changes were saved.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwp0kqjx-3.png?alt=media>) — 1352×846, `just m3-spec-images components/snackbar` → `.m3-spec-cache/images/components/snackbar/accessibility-3.png`

Communicate snackbar information near the action that triggered the snackbar

<!-- /m3-spec:row -->

**Note: Material Web doesn't yet include the snackbar component. This guidance still applies to custom-made snackbars.**

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Focus

Snackbars have the following focus requirements:

- When a snackbar appears, announce the message but don't move focus.
- Don't automatically move focus.
- Don't trap focus in the snackbar. Users should be able to freely navigate in and out.
- On web, a shortcut should exist for users to move focus to snackbars with actions (like Alt+G). Ensure that this shortcut is clearly documented, like in a help article.

<!-- m3-spec:cell {"share":2} -->

Video: Taking a menu item action moves focus to a snackbar. Moving focus out of the snackbar returns it to the same menu item. — 1352×788, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwp0eako-GM3-Components-Snackbar-Accessibility-1-v01.mp4?alt=media>

Focus returns from the snackbar (1) to the previously focused element (2)

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Focus exits the snackbar differently per platform:

- Ideally, focus should either return to the element that triggered the snackbar, or go to the next most logical element on the page.
- On Android Compose, focus may move to the nearest visible element, or to the first actionable item on the page.

<!-- m3-spec:cell {"share":2} -->

Video: Confirming in a dialog moves focus to a snackbar. Moving focus out of the snackbar returns it to a page element. — 1352×1184, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwp0g1ed-GM3-Components-Snackbar-Accessibility-2-v01.mp4?alt=media>

If the previously focused element is no longer on the page, focus should move from the snackbar (1) to the next most logical element (2)

<!-- /m3-spec:row -->

#### Keyboard navigation

| Keys | Actions |
| --- | --- |
| Tab | Moves focus between interactive elements |
| Esc | Dismisses the snackbar when in focus |

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Labeling elements

Snackbars should be announced once they appear on the screen, but shouldn’t grab focus or prevent people from completing their current task.

- On Android and web, use a live region with a polite (queued) announcement instead of an assertive announcement.
- On iOS 17+, snackbars use polite announcements by default.

If a snackbar appears when the app is launched, it should be announced after the page’s title, but not receive focus.

<!-- m3-spec:cell {"share":2} -->

![Snackbar accessibility label examples.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmff15na8-06.png?alt=media>) — 1352×600, `just m3-spec-images components/snackbar` → `.m3-spec-cache/images/components/snackbar/accessibility-4.png`

Snackbars are announced when they appear, but don't trap focus

<!-- /m3-spec:row -->
