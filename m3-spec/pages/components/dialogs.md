# Dialogs

This is a copy. The official page wins wherever this copy differs. Official pages:

- Overview: <https://m3.material.io/components/dialogs/overview>
- Specs: <https://m3.material.io/components/dialogs/specs>
- Guidelines: <https://m3.material.io/components/dialogs/guidelines>
- Accessibility: <https://m3.material.io/components/dialogs/accessibility>

Material Design 3 content by Google LLC, from the official pages above, under CC BY 4.0 (<https://creativecommons.org/licenses/by/4.0/>). Modified: converted to Markdown, without the site's chrome, images and baseline content, and with token values from tproc's store at its release ⟨2026-12-17_12-20-16⟩. This project isn't affiliated with, sponsored by or endorsed by Google. Page release 2026-12-17_12-20-16, pulled on 2026-12-30.

## Overview

- Use dialogs to make sure users act on information
- Two variants: [basic](dialogs.md#guidelines) and [full-screen](dialogs.md#guidelines)
- Should be dedicated to completing a single task
- Can also display information relevant to the task
- Commonly used to confirm high-risk actions like deleting progress

![Basic and full-screen dialog.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fml9yk7iw-01.png?alt=media>) — 2048×1244, `just m3-spec-images components/dialogs` → `.m3-spec-cache/images/components/dialogs/overview-1.png`

1. Basic dialog
2. Full-screen dialog

### Availability & resources

The status of this component on each platform is on the official page: <https://m3.material.io/components/dialogs/overview>.

### Differences from M2

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

- Color: New color mappings and compatibility with [dynamic color](../styles/color/dynamic.md#choosing-a-source)
- [Layout](https://m3.material.io/google-material-3/pages/understanding-layout/overview): Greater padding to account for the increased corner-radius and title size
- Position: Option for custom [basic dialog](dialogs.md#guidelines)positioning
- Shape: Increased corner-radius
- Typography: Larger and darker headline

<!-- m3-spec:cell {"share":2} -->

![Basic dialog with rounded corner, larger headline.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fml9ykeuk-02.png?alt=media>) — 1352×600, `just m3-spec-images components/dialogs` → `.m3-spec-cache/images/components/dialogs/overview-2.png`

New updates to color, layout, position, shape, and typography

<!-- /m3-spec:row -->

## Specs

### Tokens & specs

Select a component variant below to see its elements, attributes, [tokens](../foundations/design-tokens.md#overview), and their values.

<!-- m3-spec:tokens {"type":"TOKEN_TABLE","componentId":"0b1e39a67d5bafdc","sets":["Dialog - Basic","Dialog - Full screen"]} -->
Token values from tproc's store at release 2026-12-17_12-20-16, in the rendered context.

**Dialog - Basic** (`md.comp.dialog`)

| Token | Value |
| --- | --- |
| `md.comp.dialog.action.focus.state-layer.opacity` | md.sys.state.focus.state-layer-opacity |
| `md.comp.dialog.headline.color` | md.sys.color.on-surface |
| `md.comp.dialog.headline.type` | font-name: md.comp.dialog.headline.font; font-weight: md.comp.dialog.headline.weight; font-size: md.comp.dialog.headline.size; font-tracking: md.comp.dialog.headline.tracking; line-height: md.comp.dialog.headline.line-height |
| `md.comp.dialog.headline.font` | md.sys.typescale.headline-small.font |
| `md.comp.dialog.headline.weight` | md.sys.typescale.headline-small.weight |
| `md.comp.dialog.headline.size` | md.sys.typescale.headline-small.size |
| `md.comp.dialog.headline.line-height` | md.sys.typescale.headline-small.line-height |
| `md.comp.dialog.headline.tracking` | md.sys.typescale.headline-small.tracking |
| `md.comp.dialog.action.label-text.type` | font-name: md.comp.dialog.action.label-text.font; font-weight: md.comp.dialog.action.label-text.weight; font-size: md.comp.dialog.action.label-text.size; font-tracking: md.comp.dialog.action.label-text.tracking; line-height: md.comp.dialog.action.label-text.line-height |
| `md.comp.dialog.action.label-text.font` | md.sys.typescale.label-large.font |
| `md.comp.dialog.action.label-text.weight` | md.sys.typescale.label-large.weight |
| `md.comp.dialog.action.label-text.size` | md.sys.typescale.label-large.size |
| `md.comp.dialog.action.label-text.line-height` | md.sys.typescale.label-large.line-height |
| `md.comp.dialog.action.label-text.tracking` | md.sys.typescale.label-large.tracking |
| `md.comp.dialog.supporting-text.type` | font-name: md.comp.dialog.supporting-text.font; font-weight: md.comp.dialog.supporting-text.weight; font-size: md.comp.dialog.supporting-text.size; font-tracking: md.comp.dialog.supporting-text.tracking; line-height: md.comp.dialog.supporting-text.line-height |
| `md.comp.dialog.supporting-text.font` | md.sys.typescale.body-medium.font |
| `md.comp.dialog.supporting-text.weight` | md.sys.typescale.body-medium.weight |
| `md.comp.dialog.supporting-text.size` | md.sys.typescale.body-medium.size |
| `md.comp.dialog.supporting-text.line-height` | md.sys.typescale.body-medium.line-height |
| `md.comp.dialog.supporting-text.tracking` | md.sys.typescale.body-medium.tracking |
| `md.comp.dialog.action.focus.label-text.color` | md.sys.color.primary |
| `md.comp.dialog.action.focus.state-layer.color` | md.sys.color.primary |
| `md.comp.dialog.action.hover.label-text.color` | md.sys.color.primary |
| `md.comp.dialog.action.hover.state-layer.opacity` | md.sys.state.hover.state-layer-opacity |
| `md.comp.dialog.action.hover.state-layer.color` | md.sys.color.primary |
| `md.comp.dialog.action.label-text.color` | md.sys.color.primary |
| `md.comp.dialog.supporting-text.color` | md.sys.color.on-surface-variant |
| `md.comp.dialog.with-icon.icon.color` | md.sys.color.secondary |
| `md.comp.dialog.with-icon.icon.size` | 24px |
| `md.comp.dialog.container.shape` | md.sys.shape.corner.extra-large |
| `md.comp.dialog.container.elevation` | md.sys.elevation.level3 |
| `md.comp.dialog.container.color` | md.sys.color.surface-container-high |
| `md.comp.dialog.action.pressed.label-text.color` | md.sys.color.primary |
| `md.comp.dialog.action.pressed.state-layer.opacity` | md.sys.state.pressed.state-layer-opacity |
| `md.comp.dialog.action.pressed.state-layer.color` | md.sys.color.primary |

Left out of this table, deprecated: `md.comp.dialog.container.surface-tint-layer.color`, `md.comp.dialog.with-divider.divider.color`, `md.comp.dialog.with-divider.divider.height`, `md.comp.dialog.subhead.color`, `md.comp.dialog.subhead.type`, `md.comp.dialog.subhead.font`, `md.comp.dialog.subhead.weight`, `md.comp.dialog.subhead.size`, `md.comp.dialog.subhead.line-height`, `md.comp.dialog.subhead.tracking`.

**Dialog - Full screen** (`md.comp.full-screen-dialog`)

| Token | Value |
| --- | --- |
| `md.comp.full-screen-dialog.header.on-scroll.container.color` | md.sys.color.surface-container |
| `md.comp.full-screen-dialog.header.headline.type` | font-name: md.comp.full-screen-dialog.header.headline.font; font-weight: md.comp.full-screen-dialog.header.headline.weight; font-size: md.comp.full-screen-dialog.header.headline.size; font-tracking: md.comp.full-screen-dialog.header.headline.tracking; line-height: md.comp.full-screen-dialog.header.headline.line-height |
| `md.comp.full-screen-dialog.header.headline.font` | md.sys.typescale.title-large.font |
| `md.comp.full-screen-dialog.header.headline.weight` | md.sys.typescale.title-large.weight |
| `md.comp.full-screen-dialog.header.headline.size` | md.sys.typescale.title-large.size |
| `md.comp.full-screen-dialog.header.headline.line-height` | md.sys.typescale.title-large.line-height |
| `md.comp.full-screen-dialog.header.headline.tracking` | md.sys.typescale.title-large.tracking |
| `md.comp.full-screen-dialog.header.action.focus.label-text.color` | md.sys.color.primary |
| `md.comp.full-screen-dialog.header.action.focus.state-layer.opacity` | md.sys.state.focus.state-layer-opacity |
| `md.comp.full-screen-dialog.header.action.focus.state-layer.color` | md.sys.color.primary |
| `md.comp.full-screen-dialog.header.action.hover.label-text.color` | md.sys.color.primary |
| `md.comp.full-screen-dialog.header.action.hover.state-layer.opacity` | md.sys.state.hover.state-layer-opacity |
| `md.comp.full-screen-dialog.header.action.hover.state-layer.color` | md.sys.color.primary |
| `md.comp.full-screen-dialog.header.action.label-text.color` | md.sys.color.primary |
| `md.comp.full-screen-dialog.header.action.label-text.type` | font-name: md.comp.full-screen-dialog.header.action.label-text.font; font-weight: md.comp.full-screen-dialog.header.action.label-text.weight; font-size: md.comp.full-screen-dialog.header.action.label-text.size; font-tracking: md.comp.full-screen-dialog.header.action.label-text.tracking; line-height: md.comp.full-screen-dialog.header.action.label-text.line-height |
| `md.comp.full-screen-dialog.header.action.label-text.font` | md.sys.typescale.label-large.font |
| `md.comp.full-screen-dialog.header.action.label-text.weight` | md.sys.typescale.label-large.weight |
| `md.comp.full-screen-dialog.header.action.label-text.size` | md.sys.typescale.label-large.size |
| `md.comp.full-screen-dialog.header.action.label-text.line-height` | md.sys.typescale.label-large.line-height |
| `md.comp.full-screen-dialog.header.action.label-text.tracking` | md.sys.typescale.label-large.tracking |
| `md.comp.full-screen-dialog.header.headline.color` | md.sys.color.on-surface |
| `md.comp.full-screen-dialog.header.icon.size` | 24px |
| `md.comp.full-screen-dialog.header.icon.color` | md.sys.color.on-surface |
| `md.comp.full-screen-dialog.header.on-scroll.container.elevation` | md.sys.elevation.level2 |
| `md.comp.full-screen-dialog.header.container.elevation` | md.sys.elevation.level0 |
| `md.comp.full-screen-dialog.header.container.color` | md.sys.color.surface |
| `md.comp.full-screen-dialog.header.container.height` | 56px |
| `md.comp.full-screen-dialog.container.shape` | md.sys.shape.corner.none |
| `md.comp.full-screen-dialog.container.elevation` | md.sys.elevation.level0 |
| `md.comp.full-screen-dialog.container.color` | md.sys.color.surface |
| `md.comp.full-screen-dialog.header.action.pressed.label-text.color` | md.sys.color.primary |
| `md.comp.full-screen-dialog.header.action.pressed.state-layer.opacity` | md.sys.state.pressed.state-layer-opacity |
| `md.comp.full-screen-dialog.header.action.pressed.state-layer.color` | md.sys.color.primary |

Left out of this table, deprecated: `md.comp.full-screen-dialog.header.container.surface-tint-layer.color`, `md.comp.full-screen-dialog.with-divider.divider.color`, `md.comp.full-screen-dialog.with-divider.divider.height`, `md.comp.full-screen-dialog.action-bar.pressed.label-text.color`, `md.comp.full-screen-dialog.action-bar.pressed.state-layer.opacity`, `md.comp.full-screen-dialog.action-bar.pressed.state-layer.color`, `md.comp.full-screen-dialog.action-bar.focus.label-text.color`, `md.comp.full-screen-dialog.action-bar.focus.state-layer.opacity`, `md.comp.full-screen-dialog.action-bar.focus.state-layer.color`, `md.comp.full-screen-dialog.action-bar.hover.label-text.color`, `md.comp.full-screen-dialog.action-bar.hover.state-layer.opacity`, `md.comp.full-screen-dialog.action-bar.hover.state-layer.color`, `md.comp.full-screen-dialog.action-bar.label-text.color`, `md.comp.full-screen-dialog.action-bar.label-text.type`, `md.comp.full-screen-dialog.action-bar.label-text.font`, `md.comp.full-screen-dialog.action-bar.label-text.weight`, `md.comp.full-screen-dialog.action-bar.label-text.size`, `md.comp.full-screen-dialog.action-bar.label-text.line-height`, `md.comp.full-screen-dialog.action-bar.label-text.tracking`, `md.comp.full-screen-dialog.action-bar.on-scroll.container.elevation`, `md.comp.full-screen-dialog.action-bar.container.elevation`, `md.comp.full-screen-dialog.action-bar.container.color`, `md.comp.full-screen-dialog.action-bar.container.height`.
<!-- /m3-spec:tokens -->

### Basic dialogs

![Anatomy diagram numbering dialog elements.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmk29t71i-01-3P.png?alt=media>) — 2048×1396, `just m3-spec-images components/dialogs` → `.m3-spec-cache/images/components/dialogs/specs-1.png`

1. Container
2. Icon (optional)
3. Headline (optional)
4. Supporting text
5. Divider (optional)
6. Button label text
7. Scrim

#### Basic dialog color

Color values are implemented through [design tokens](../foundations/design-tokens.md#overview). For design, this means working with color values that correspond with tokens. For implementation, a color value will be a token that references a value. [Learn more about design tokens](../foundations/design-tokens.md#overview)

![Color mapping diagram labeling 6 color roles across the dialog and scrim.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fml9yledn-02-3P.png?alt=media>) — 2048×972, `just m3-spec-images components/dialogs` → `.m3-spec-cache/images/components/dialogs/specs-2.png`

Basic dialog color roles used for light and dark themes:

1. Surface container high
2. Secondary
3. On surface
4. On surface variant
5. Primary
6. Scrim

#### Basic dialog measurements

![Annotated diagram showing padding values.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fml9ynrkv-03-3P.png?alt=media>) — 2048×852, `just m3-spec-images components/dialogs` → `.m3-spec-cache/images/components/dialogs/specs-3.png`

Basic dialog padding and size measurements

| Attribute | Value |
| --- | --- |
| Container shape | 28dp corner radius |
| Container height | Dynamic |
| Container width | Min 280dp; Max 560dp |
| Divider height | 1dp |
| Icon size | 24dp |
| Minimum width | 280dp |
| Maximum width | 560dp |
| Alignment with icon | Center-aligned |
| Alignment without icon | Start-aligned |
| Top/Left/right/bottom padding | 24dp |
| Padding between buttons | 8dp |
| Padding between title and body | 16dp |
| Padding between icon and title | 16dp |
| Padding between body and actions | 24dp |

### Full-screen dialogs

![Diagram numbering 6 full-screen dialog elements.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm9h7yor0-04-3P.png?alt=media>) — size not given, `just m3-spec-images components/dialogs` → `.m3-spec-cache/images/components/dialogs/specs-4.png`

1. Container
2. Header
3. Icon (close affordance)
4. Headline (optional)
5. Text button
6. Divider (optional)

#### Full-screen dialog color

Color values are implemented through [design tokens](../foundations/design-tokens.md#overview). For design, this means working with color values that correspond with tokens. For implementation, a color value will be a token that references a value.

![Color mapping diagram shows 5 callout markers across the dialog.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm9h7z23b-05-3P.png?alt=media>) — size not given, `just m3-spec-images components/dialogs` → `.m3-spec-cache/images/components/dialogs/specs-5.png`

Full-screen dialog color roles used for light and dark themes:

1. Surface container high
2. On surface
3. On surface
4. Primary
5. On surface variant

#### Full-screen dialog measurements

![Diagram noting layout measurements for padding values, title, height, and action regions.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmafq2x4i-06-3P.png?alt=media>) — size not given, `just m3-spec-images components/dialogs` → `.m3-spec-cache/images/components/dialogs/specs-6.png`

Full-screen dialog padding and size measurements

| Attribute | Value |
| --- | --- |
| Container shape | 0dp corner radius |
| Container height | Dynamic |
| Container width | Container width; Max 560dp |
| Header height | 56dp |
| Header width | Container width |
| Headline text alignment | Start-aligned |
| Divider height | 1dp |
| Icon (close affordance) size | 24dp |
| Bottom action bar height | 56dp |
| Bottom action bar width | Container width |
| Top/left/right padding | 24dp |
| Padding between elements | 8dp |

## Guidelines

![Basic dialog in isolation](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm8sf9qay-01.png?alt=media>) — 2048×600, `just m3-spec-images components/dialogs` → `.m3-spec-cache/images/components/dialogs/guidelines-1.png`

A basic dialog

### Usage

A dialog is a modal window that appears in front of app content to provide critical information or ask for a decision. Dialogs disable all app functionality when they appear, and remain on screen until confirmed, dismissed, or a required action has been taken.

Dialogs are purposefully interruptive, so they should be used sparingly. A less disruptive alternative is to use a dropdown [menu](menus.md#overview), which provides options without interrupting a user’s experience.

![Diagram of basic and full-screen dialogs.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm8sfc7pz-02.png?alt=media>) — 2049×1244, `just m3-spec-images components/dialogs` → `.m3-spec-cache/images/components/dialogs/guidelines-2.png`

There are two variants of dialogs:

1. Basic dialog
2. Full-screen dialog

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Dialog in front of app content.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm8sfcqhr-03_do.png?alt=media>) — 1005×1004, `just m3-spec-images components/dialogs` → `.m3-spec-cache/images/components/dialogs/guidelines-3.png`

**Do**

Use dialogs for prompts that block an app’s normal operation, and for critical information that requires a specific user task, decision, or acknowledgement

<!-- m3-spec:cell {"share":1} -->

![Low-priority dialog in front of app content.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm8sfdc9w-03_dont.png?alt=media>) — 1004×1004, `just m3-spec-images components/dialogs` → `.m3-spec-cache/images/components/dialogs/guidelines-4.png`

**Don't**

Don’t use dialogs for low- or medium-priority information. Instead use a snackbar, which can be dismissed or disappear automatically.

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Similar components

[Snackbars](snackbar.md#overview) are also designed to show important messages.

Choose the right component based on the importance of the message. This component messaging strategy helps avoid overusing dialogs.

<!-- m3-spec:cell {"share":1} -->

![Snackbar on a phone saying that new photos were synced to the device. No buttons exist.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmk29xmfo-05-3P.png?alt=media>) — 1352×600, `just m3-spec-images components/dialogs` → `.m3-spec-cache/images/components/dialogs/guidelines-5.png`

Snackbars can disappear automatically

<!-- /m3-spec:row -->

| **Component** | **Importance** | **Action needed** |
| --- | --- | --- |
| Snackbar | Low importance | Optional: Snackbars may not have a [button](buttons.md#overview), and can disappear automatically |
| Dialog | High importance | Required: Dialogs block the main content until an action is confirmed |

### Anatomy

#### Basic dialog

![Diagram of 7 elements of basic dialog.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm8sfhos4-07.png?alt=media>) — 2048×1396, `just m3-spec-images components/dialogs` → `.m3-spec-cache/images/components/dialogs/guidelines-6.png`

1. Container
2. Icon (optional)
3. Headline (optional)
4. Supporting text
5. Divider (optional)
6. Buttons label text
7. Scrim

#### Full-screen dialog

![6 elements of full-screen dialog.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm8sfick9-08.png?alt=media>) — 2048×926, `just m3-spec-images components/dialogs` → `.m3-spec-cache/images/components/dialogs/guidelines-7.png`

1. Container
2. Header region
3. Icon (close affordance)
4. Headline (optional)
5. Button label text
6. Divider (optional)

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Container and scrim

Dialog containers appear above other screen elements and hold the dialog’s headline, text, [buttons](buttons.md#overview), and [list](lists.md#overview) items.

To focus attention on the dialog, surfaces behind the container are scrimmed with a temporary overlay to make them less prominent.

<!-- m3-spec:cell {"share":2} -->

![Basic dialog shown above a scrim overlay that reduces the prominence of the background elements.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm8sfkf69-09.png?alt=media>) — 2704×1800, `just m3-spec-images components/dialogs` → `.m3-spec-cache/images/components/dialogs/guidelines-8.png`

Basic dialogs appear over a background scrim

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Headline (optional)

A dialog’s purpose should be communicated by its headline and buttons or actionable items.

Headlines should:

- Contain a brief, clear statement or question
- Avoid apologies (“Sorry for the interruption”), alarm (“Warning!”), or ambiguity (“Are you sure?”)

<!-- m3-spec:cell {"share":1} -->

![Dialog title asking “Use location service?”](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm8sfl8j1-10_do.png?alt=media>) — 1304×1200, `just m3-spec-images components/dialogs` → `.m3-spec-cache/images/components/dialogs/guidelines-9.png`

**Do**

This dialog title poses a specific question, concisely explains what’s involved in the request, and provides clear actions

<!-- m3-spec:cell {"share":1} -->

![Dialog title asking “Are you sure?”](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm8sflmm0-11_don't.png?alt=media>) — 1304×1200, `just m3-spec-images components/dialogs` → `.m3-spec-cache/images/components/dialogs/guidelines-10.png`

**Don't**

Don’t use dialog titles that pose an ambiguous question

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Headlines should always be succinct. They can wrap to a second line if necessary, and be truncated.

In full-screen dialogs, long headlines or headlines of variable lengths (such as translations), can be placed in the content area instead of the app bar.

<!-- m3-spec:cell {"share":1} -->

![Example full-screen dialog with truncated long headline.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm8sfm2yt-12_Caution.png?alt=media>) — 1304×1200, `just m3-spec-images components/dialogs` → `.m3-spec-cache/images/components/dialogs/guidelines-11.png`

**Caution**

Avoid placing long headlines in a full-screen dialog’s app bar (1), as the truncated text may lead to misunderstanding

<!-- m3-spec:cell {"share":1} -->

![Example full-screen dialog with short headline, and longer text in content area.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm8sfmezr-13_do.png?alt=media>) — 1304×1200, `just m3-spec-images components/dialogs` → `.m3-spec-cache/images/components/dialogs/guidelines-12.png`

**Do**

Find ways to shorten app bar text, and place longer headlines into the content area (1) of a full-screen dialog

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Buttons

Dialog actions are most often represented as [buttons](buttons.md#overview) and allow users to confirm, dismiss, or acknowledge something.

Buttons are aligned to the trailing edge of the dialog for easier interaction. The confirmation button is always closest to the edge.

Button alignment responds automatically for right-to-left languages, where the confirmation button is aligned to the left edge.

<!-- m3-spec:cell {"share":1} -->

![Dialog with the confirmation button disabled because a required radio selection is missing.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm8sfmqqd-14_do.png?alt=media>) — 1304×1292, `just m3-spec-images components/dialogs` → `.m3-spec-cache/images/components/dialogs/guidelines-13.png`

**Do**

Disable confirming actions (1) until a choice is made. Dismissive actions are never disabled.

<!-- m3-spec:cell {"share":1} -->

![Dialog with the dismissing action "Cancel" on the right of the 2 buttons.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm8sfn276-15_don't.png?alt=media>) — 1352×1292, `just m3-spec-images components/dialogs` → `.m3-spec-cache/images/components/dialogs/guidelines-14.png`

**Don't**

Don’t place dismissive actions (1) to the right of confirming actions. Instead, place them to the left of confirming actions.

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Dialog with a single-action button: “OK”.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm8sfq9tm-16_do.png?alt=media>) — 1004×816, `just m3-spec-images components/dialogs` → `.m3-spec-cache/images/components/dialogs/guidelines-15.png`

**Do**

A single action may be provided only if it’s an acknowledgement

<!-- m3-spec:cell {"share":1} -->

![Dialog with 2 button choices: “Cancel”, “Got it”.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm8sfqm2i-17_don't.png?alt=media>) — 1004×816, `just m3-spec-images components/dialogs` → `.m3-spec-cache/images/components/dialogs/guidelines-16.png`

**Don't**

Avoid presenting people with unclear choices. **Cancel** doesn't make sense here because no clear action is proposed.

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Dialogs should contain a maximum of two actions.

- If a single action is provided, it must be an acknowledgement action
- If two actions are provided, one must be a confirming action, and the other a dismissing action

<!-- m3-spec:cell {"share":1} -->

![Dialog with 2 buttons side-by-side: “Disagree”, “Agree”.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm8sfqzp1-18_do.png?alt=media>) — 1304×1200, `just m3-spec-images components/dialogs` → `.m3-spec-cache/images/components/dialogs/guidelines-17.png`

**Do**

Display two text buttons next to one another

<!-- m3-spec:cell {"share":1} -->

![Dialog with 2 stacked buttons: “Turn on speed boost”, “No thanks”.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm8sfre4i-19_caution.png?alt=media>) — 1304×1200, `just m3-spec-images components/dialogs` → `.m3-spec-cache/images/components/dialogs/guidelines-18.png`

**Caution**

Stacked buttons accommodate longer button text, but take up more room. Confirming actions appear above dismissive actions.

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Providing a third action, such as **Learn more**, is not recommended as it navigates the user away from the dialog, leaving the dialog task unfinished.

Rather than adding a third action, an inline expansion can display more information. If more extensive information is needed, provide it prior to entering the dialog.

<!-- m3-spec:cell {"share":2} -->

![Dialog with 3 text buttons: Learn more, Disagree, Agree.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm8sfrskh-20.png?alt=media>) — 1352×760, `just m3-spec-images components/dialogs` → `.m3-spec-cache/images/components/dialogs/guidelines-19.png`

**Caution**

The **Learn more** action (1) navigates away from this dialog, potentially leaving it in an indeterminate state

<!-- /m3-spec:row -->

### Basic dialog

Basic dialogs interrupt users with urgent information, details, or actions. Common use cases for basic dialogs include alerts, quick [selection](../foundations/interaction/selection.md), and confirmation.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Example of basic dialog action request.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm8sfumns-21.png?alt=media>) — 1004×1352, `just m3-spec-images components/dialogs` → `.m3-spec-cache/images/components/dialogs/guidelines-20.png`

Basic dialogs require a person to take action before it will close

<!-- m3-spec:cell {"share":1} -->

![Example of basic dialog confirmation.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm8sfuxlx-22.png?alt=media>) — 1004×1352, `just m3-spec-images components/dialogs` → `.m3-spec-cache/images/components/dialogs/guidelines-21.png`

Basic dialogs can give people the ability to provide confirmation of a choice before committing to it

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Basic dialogs most often appear as alerts or [lists](lists.md#overview), but can have a variety of [layouts](https://m3.material.io/m3/pages/understanding-layout/overview) and component combinations, including lists, [date pickers](date-pickers.md#overview), and [time pickers](time-pickers.md#overview).

<!-- m3-spec:cell {"share":1} -->

![Date picker dialog.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm8sfzk1g-23.png?alt=media>) — 1304×1352, `just m3-spec-images components/dialogs` → `.m3-spec-cache/images/components/dialogs/guidelines-22.png`

Date picker dialogs allow people to tap a date, then confirm it by tapping **OK**

<!-- m3-spec:cell {"share":1} -->

![Time picker dialog.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm8sfxxnd-24.png?alt=media>) — 1304×1352, `just m3-spec-images components/dialogs` → `.m3-spec-cache/images/components/dialogs/guidelines-23.png`

Time picker dialogs allow people to move the clock hand and then confirm by tapping **OK**

<!-- /m3-spec:row -->

### Full-screen dialog

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Full-screen dialogs fill the entire screen, containing actions that require a series of tasks to complete. One example is creating a calendar entry with the event title, date, location, and time.

Because they take up the entire screen, full-screen dialogs are the only dialogs over which other dialogs can appear.

Use a [container transform](https://m3.material.io/styles/motion/transitions/transition-patterns#b67cba74-6240-4663-a423-d537b6d21187) pattern to transition a [FAB](floating-action-button.md#overview) into a full-screen dialog.

<!-- m3-spec:cell {"share":2} -->

Video: A FAB transitioning into a full-screen dialog. — 1748×2048, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmbh08c2v-GM3_Dialogs_Guidelines_25_IA_v02.mp4?alt=media>

Full-screen dialogs contain actions that require a series of tasks to complete

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

When a full-screen dialog is closed without being saved, a basic dialog appears in front of it to confirm [selections](../foundations/interaction/selection.md) should be discarded without saving changes.

<!-- m3-spec:cell {"share":2} -->

Video: Closing a full-screen dialog triggers a basic dialog asking to discard the changes. — 1748×2048, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmbh098mh-GM3_Dialogs_Guidelines_26_IA_v01.mp4?alt=media>

A basic modal dialog appears when a full-screen dialog is closed without being saved

<!-- /m3-spec:row -->

Full-screen dialogs may be used for content or tasks that meet any of these criteria:

- Dialogs that include components which require keyboard input, such as form fields
- When changes aren’t saved instantly
- When components within the dialog open additional dialogs

Full-screen dialogs are for [compact breakpoints](../foundations/layout/breakpoints.md#compact) only, like mobile devices. For medium and [expanded breakpoints](../foundations/layout/breakpoints.md#expanded), use a basic dialog.

#### Saving selections

To save a selection in a full-screen dialog, use **Save**. The close icon or dismissive action, such as **Cancel** or **Back**, should close the dialog.

#### Confirmation

The confirmation action should be clear about what happens next, like **Send** or **Create**. Avoid using vague terms like **Done**, **OK**, or **Close**. Only trigger an additional basic dialog if the action fails. Don’t [disable](../foundations/interaction/states.md#applying-states) the confirmation button.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Full-screen dialog with create button as confirmation action.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm8sg5wkr-27_do.png?alt=media>) — 1004×816, `just m3-spec-images components/dialogs` → `.m3-spec-cache/images/components/dialogs/guidelines-24.png`

**Do**

A **Create** button is clear that the event will be created

<!-- m3-spec:cell {"share":1} -->

![Full-screen dialog with an additional basic dialog asking if you want to create this event.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm8sg67kv-28_don't.png?alt=media>) — 1004×816, `just m3-spec-images components/dialogs` → `.m3-spec-cache/images/components/dialogs/guidelines-25.png`

**Don't**

Don’t trigger a basic dialog when the confirming action is selected

<!-- /m3-spec:row -->

#### Dismissing

When someone dismisses a full-screen dialog, a basic dialog should appear to confirm that they want to discard the unsaved changes.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![A basic dialog with options to either keep editing or discard unsaved changes.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm8sg91cq-29_do.png?alt=media>) — 1004×816, `just m3-spec-images components/dialogs` → `.m3-spec-cache/images/components/dialogs/guidelines-26.png`

**Do**

Use a basic dialog to confirm that the user wants to discard unsaved changes

<!-- m3-spec:cell {"share":1} -->

![A full-screen dialog with a Close button as the confirming action.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm8sg9bz5-30_don't.png?alt=media>) — 1004×816, `just m3-spec-images components/dialogs` → `.m3-spec-cache/images/components/dialogs/guidelines-27.png`

**Don't**

Don’t use the confirming action to dismiss the full-screen dialog

<!-- /m3-spec:row -->

#### Error messages

Errors about the dialog fields should always appear inline where they occur. Some components like [text fields](text-fields.md#overview) have built-in error messaging, while others like [checkboxes](checkbox.md#overview) and [radio buttons](radio-button.md#overview) need error messages to be added next to the fields.  
General errors such as network issues preventing saving or submitting should appear in a basic dialog when the confirming action fails.  
Error messages should clearly but briefly explain the source of the error and how to fix it. Show all errors on the page at once so people can fix everything before trying again.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![A full-screen dialog with inline error messages for text fields.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm8sg9nzm-31_do.png?alt=media>) — 1004×762, `just m3-spec-images components/dialogs` → `.m3-spec-cache/images/components/dialogs/guidelines-28.png`

**Do**

Error messages related to the fields should be displayed inline

<!-- m3-spec:cell {"share":1} -->

![A basic dialog mentioning that entries were not saved due to a connection issue.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm8sg9xoh-32_caution.png?alt=media>) — 1004×762, `just m3-spec-images components/dialogs` → `.m3-spec-cache/images/components/dialogs/guidelines-29.png`

**Caution**

Errors unrelated to the fields can be displayed in a basic dialog

<!-- /m3-spec:row -->

#### Dialog windows

Launching a full-screen dialog temporarily resets the app’s perceived elevation, allowing simple [menus](menus.md#overview) or dialogs to appear above the full-screen dialog. They cover the screen and don’t appear as a floating modal window.

#### Navigation

Because full-screen dialogs can only be completed, dismissed, or closed, the close “X” icon button should be the only navigation option in the [app bar](app-bars.md#overview).

### Adaptive design

Dialogs can swap variants as the [breakpoint](../foundations/layout/breakpoints.md) changes. For example, a [full-screen dialog](dialogs.md#guidelines) can change into a [basic dialog](dialogs.md#guidelines) at larger breakpoints.

![Example of full-screen dialog on left, simple dialog on right](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm8sgbmj3-33.png?alt=media>) — 4096×1588, `just m3-spec-images components/dialogs` → `.m3-spec-cache/images/components/dialogs/guidelines-30.png`

1. Full-screen dialog on mobile
2. Dialog on a tablet

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Medium breakpoint

Basic dialogs appear in a center position by default.  
Their position can be overridden to provide a more ergonomic experience.

<!-- m3-spec:cell {"share":2} -->

![Basic dialog on tablet photos app.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm8sgc676-34.png?alt=media>) — 2704×2048, `just m3-spec-images components/dialogs` → `.m3-spec-cache/images/components/dialogs/guidelines-31.png`

Dialog custom positioned on the right side of the screen

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Expanded breakpoint

Dialogs on [expanded breakpoints](../foundations/layout/breakpoints.md#expanded), like desktop, are modal windows above a scrim. This puts the dialog at the forefront of a person's view, calling attention to the action prompted in the dialog.

<!-- m3-spec:cell {"share":2} -->

![Example of desktop dialog.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm8sgj2r1-35.png?alt=media>) — 2704×1800, `just m3-spec-images components/dialogs` → `.m3-spec-cache/images/components/dialogs/guidelines-32.png`

Desktop dialogs call attention to the required action

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Basic dialogs can be custom-positioned anywhere on larger screens, respecting [margins](https://m3.material.io/m3/pages/understanding-layout/spacing#38a538d7-991f-4c39-8449-195d32caf397) to prevent edge collision.

<!-- m3-spec:cell {"share":2} -->

![Basic dialog position diagram.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm8sgjir4-36.png?alt=media>) — 2704×1848, `just m3-spec-images components/dialogs` → `.m3-spec-cache/images/components/dialogs/guidelines-33.png`

Custom placement area for basic dialogs that respects a 56dp margin from the edges of the screen

<!-- /m3-spec:row -->

### Behavior

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Appearing

Dialogs appear without warning, requiring users to stop their current task. They should be used sparingly, as not every choice or setting warrants interruption.

Dialogs use an [enter and exit](https://m3.material.io/styles/motion/transitions/transition-patterns#e1c2a650-d7a4-4a6d-9025-e6b7845291ed) transition pattern to appear on screen.

<!-- m3-spec:cell {"share":2} -->

Video: Dialog entering and exiting screen using fade transition. — 1156×816, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmbh0yk3u-GM3_Dialogs_Guidelines_37_IA_v01.mp4?alt=media>

A dialog appears with an enter and exit transition

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Position

Dialogs retain focus until dismissed or an action has been taken, such as choosing a setting. They shouldn’t be obscured by other elements or appear partially on screen, with the exception of full-screen dialogs.

<!-- m3-spec:cell {"share":2} -->

![A basic dialog covering a full-screen dialog.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm8sgqe15-38.png?alt=media>) — 1352×1292, `just m3-spec-images components/dialogs` → `.m3-spec-cache/images/components/dialogs/guidelines-34.png`

Dialogs shouldn’t be obscured by other elements except for full-screen dialogs

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Scrolling

Most dialog content should avoid scrolling. Even when scrolling is required, the dialog title is pinned at the top, with [buttons](buttons.md#overview) pinned at the bottom. This ensures selected content remains visible alongside the title and buttons, even upon scroll.

Dialogs don’t scroll with elements outside of the dialog, such as the background.

<!-- m3-spec:cell {"share":2} -->

Video: Example of fixed dialog title and buttons. — size not given, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmbh0z34p-GM3_Dialogs_Guidelines_39_IA_v01.mp4?alt=media>

When viewing a scrollable list of options, the dialog title and buttons remain fixed

<!-- /m3-spec:row -->

## Accessibility

### Use cases

People should be able to use assistive technology to:

- Open and close a dialog
- Provide and submit other inputs if the dialog is interactive, such as a [text field](text-fields.md#overview) or selectable [list](lists.md#overview)
- Scroll the dialog to access all of its contents if that content extends beyond the container of the dialog

### Interaction & style

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Use sparingly

Dialogs are purposefully interruptive. This means they appear in front of app content and disrupt the flow of content for people who may, for example, be using a screen reader to navigate the page.

As such, dialogs should be used sparingly and only to provide critical information. Less critical information should be presented in a non-blocking way within the flow of app content.

<!-- m3-spec:cell {"share":1} -->

![An inline tooltip doesn’t block a photo app’s content on a mobile screen. A modal dialog blocks the content of a photo app on a mobile screen.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm8sgve0z-01_do.png?alt=media>) — 1352×1200, `just m3-spec-images components/dialogs` → `.m3-spec-cache/images/components/dialogs/accessibility-1.png`

**Do**

Present non-critical information using other UI within the flow of app content

<!-- m3-spec:cell {"share":1} -->

![A modal dialog blocks the content of a photo app on a mobile screen. A modal dialog blocks the content of a photo app on a mobile screen.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm8sgvt7t-02_don't.png?alt=media>) — 1352×1200, `just m3-spec-images components/dialogs` → `.m3-spec-cache/images/components/dialogs/accessibility-2.png`

**Don't**

Avoid putting non-critical information in a dialog

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### 200% text size

Avoid excessive text wrapping or truncation by choosing concise strings.

On Android, headlines should be kept concise enough to fit within **four** lines after the text size is increased to 200%. If a headline exceeds this limit and gets truncated, provide an alternative way to access the full content in a single tap.

<!-- m3-spec:cell {"share":2} -->

![A dialog with 200% text wraps multiple times in the header and description. It covers most of the mobile screen.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm8sh8mb2-03_caution.png?alt=media>) — 1352×918, `just m3-spec-images components/dialogs` → `.m3-spec-cache/images/components/dialogs/accessibility-3.png`

**Caution**

Avoid excessive text wrapping or truncation by choosing concise strings

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Elements within dialogs

Because dialogs can contain various elements within them, refer to the relevant [accessibility](../foundations/overview.md#principles) guidelines for each element.  
Some common examples include:

1. [Text fields](text-fields.md#overview)
2. [Typography](text-fields.md#accessibility)
3. [Buttons](buttons.md#overview)

<!-- m3-spec:cell {"share":2} -->

![3 elements of a full-screen dialog.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm8x3m4cu-04.png?alt=media>) — size not given, `just m3-spec-images components/dialogs` → `.m3-spec-cache/images/components/dialogs/accessibility-4.png`

Full-screen dialogs can contain various elements such as (1) text fields, (2) typography, and (3) buttons, which each may have their own accessibility guidelines

<!-- /m3-spec:row -->

### Initial focus

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

When a dialog appears, focus should automatically land on the first interactive element within the dialog.

<!-- m3-spec:cell {"share":1} -->

![A modal dialog titled “Permanently delete?” whose second interactive element is focused by selecting the Tab key.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm8wqpp2r-05.png?alt=media>) — 1304×1200, `just m3-spec-images components/dialogs` → `.m3-spec-cache/images/components/dialogs/accessibility-5.png`

Initial focus lands on the first interactive element within a dialog. The tab key moves focus through the next interactive elements in a cycle.

<!-- m3-spec:cell {"share":1} -->

![A modal dialog titled “Permanently delete?” whose previous interactive element is focused on by selecting both the Shift and Tab keys.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm8wqq56l-06.png?alt=media>) — 1304×1200, `just m3-spec-images components/dialogs` → `.m3-spec-cache/images/components/dialogs/accessibility-6.png`

The shift and tab keys together move focus in the opposite direction. The space or enter key triggers or commits the action of the focused element.

<!-- /m3-spec:row -->

### Keyboard navigation

| Keys | Actions |
| --- | --- |
| Tab | Focus lands on the next interactive element contained in the dialog, or the first element if focus is currently on the last element |
| Shift + Tab | Focus lands on the previous interactive element contained in the dialog, or the last element if focus is currently on the first element |
| Space or Enter | Triggers or commits the action of the [focused](../foundations/interaction/states.md#applying-states) element |
| Escape | Closes the dialog |

### Labeling elements

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The [accessibility](../foundations/overview.md#principles) label for a dialog is typically the same as the dialog’s title or headline.

On web, basic dialogs should have the **alert dialog** role.

<!-- m3-spec:cell {"share":2} -->

![An alert dialog with a title “Set up traffic updates?” Its label is “Set up traffic updates?” and its role as “Alert Dialog.”](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmk2a1j0z-07.png?alt=media>) — 1352×726, `just m3-spec-images components/dialogs` → `.m3-spec-cache/images/components/dialogs/accessibility-7.png`

Basic dialogs are known as alert dialogs on web

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Components contained within the dialog, such as buttons, should be labeled according to the guidelines specific to those components.

For common examples, see:

- [Buttons](buttons.md#specs)
- [Text fields](text-fields.md#overview)

<!-- m3-spec:cell {"share":2} -->

![A full-screen dialog titled “New event” containing a “Save” button and a text field, both with their own accessibility labels.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmk2a20m5-08.png?alt=media>) — 1352×726, `just m3-spec-images components/dialogs` → `.m3-spec-cache/images/components/dialogs/accessibility-8.png`

Elements within a dialog should be labeled according to their guidelines

<!-- /m3-spec:row -->
