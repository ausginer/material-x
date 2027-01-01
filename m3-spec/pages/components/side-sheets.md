# Side sheets

This is a copy. The official page wins wherever this copy differs. Official pages:

- Overview: <https://m3.material.io/components/side-sheets/overview>
- Specs: <https://m3.material.io/components/side-sheets/specs>
- Guidelines: <https://m3.material.io/components/side-sheets/guidelines>
- Accessibility: <https://m3.material.io/components/side-sheets/accessibility>

Material Design 3 content by Google LLC, from the official pages above, under CC BY 4.0 (<https://creativecommons.org/licenses/by/4.0/>). Modified: converted to Markdown, without the site's chrome, images and baseline content, and with token values from tproc's store at its release ⟨2026-12-01_23-50-07⟩. This project isn't affiliated with, sponsored by or endorsed by Google. Page release 2026-12-17_12-20-16, pulled on 2026-12-30.

## Overview

- Use side sheets to provide optional content and actions without interrupting the main content
- Two variants: standard and modal
- People can navigate to another region within the sheet
- Side sheets can contain a back icon for navigation

![The 2 variants of side sheets.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmgalv851-01.png?alt=media>) — 2048×1144, `just m3-spec-images components/side-sheets` → `.m3-spec-cache/images/components/side-sheets/overview-1.png`

1. Standard side sheet
2. Modal side sheet

### Availability & resources

The status of this component on each platform is on the official page: <https://m3.material.io/components/side-sheets/overview>.

### Differences from M2

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

- Right-to-left (RTL) language support with left side sheet
- Color: New color mappings and compatibility with [dynamic color](../styles/color/dynamic.md#choosing-a-source)
- Shape: Modal side sheets have a 16dp corner radius

<!-- m3-spec:cell {"share":2} -->

![A modal side sheet showing the 16dp corner radius.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmgalwhrt-02.png?alt=media>) — 1352×636, `just m3-spec-images components/side-sheets` → `.m3-spec-cache/images/components/side-sheets/overview-2.png`

Side sheets have new color mappings to support dynamic color

<!-- /m3-spec:row -->

## Specs

### Tokens & specs

Browse the component elements, attributes, tokens, and their values. [Learn more about design tokens](../foundations/design-tokens.md#overview)

<!-- m3-spec:tokens {"type":"TOKEN_TABLE","componentId":"06c2c925cf96adca"} -->
Token values from tproc's store at release 2026-12-01_23-50-07, in the rendered context.

**Sheets - Side** (`md.comp.sheet.side`)

| Token | Value |
| --- | --- |
| `md.comp.sheet.side.docked.focus.indicator.outline.offset` | md.sys.state.focus-indicator.outer-offset |
| `md.comp.sheet.side.docked.focus.indicator.thickness` | md.sys.state.focus-indicator.thickness |
| `md.comp.sheet.side.docked.focus.indicator.color` | md.sys.color.secondary |
| `md.comp.sheet.side.docked.container.width` | 256px |
| `md.comp.sheet.side.docked.container.height` | 100% |
| `md.comp.sheet.side.docked.standard.container.color` | md.sys.color.surface |
| `md.comp.sheet.side.docked.standard.container.elevation` | md.sys.elevation.level0 |
| `md.comp.sheet.side.docked.modal.container.shape` | md.sys.shape.corner.large.start |
| `md.comp.sheet.side.docked.modal.container.elevation` | md.sys.elevation.level1 |
| `md.comp.sheet.side.docked.container.shape` | md.sys.shape.corner.none |
| `md.comp.sheet.side.detached.container.shape` | md.sys.shape.corner.large |
| `md.comp.sheet.side.docked.modal.container.color` | md.sys.color.surface-container-low |
| `md.comp.sheet.side.docked.action.pressed.label-text.color` | md.sys.color.primary |
| `md.comp.sheet.side.docked.action.pressed.state-layer.opacity` | md.sys.state.pressed.state-layer-opacity |
| `md.comp.sheet.side.docked.action.pressed.state-layer.color` | md.sys.color.primary |
| `md.comp.sheet.side.docked.action.focus.label-text.color` | md.sys.color.primary |
| `md.comp.sheet.side.docked.action.focus.state-layer.opacity` | md.sys.state.focus.state-layer-opacity |
| `md.comp.sheet.side.docked.action.focus.state-layer.color` | md.sys.color.primary |
| `md.comp.sheet.side.docked.action.hover.label-text.color` | md.sys.color.primary |
| `md.comp.sheet.side.docked.action.hover.state-layer.opacity` | md.sys.state.hover.state-layer-opacity |
| `md.comp.sheet.side.docked.action.hover.state-layer.color` | md.sys.color.primary |
| `md.comp.sheet.side.docked.divider.color` | md.sys.color.outline |
| `md.comp.sheet.side.docked.headline.type` | font-name: md.comp.sheet.side.docked.headline.font; font-weight: md.comp.sheet.side.docked.headline.weight; font-size: md.comp.sheet.side.docked.headline.size; font-tracking: md.comp.sheet.side.docked.headline.tracking; line-height: md.comp.sheet.side.docked.headline.line-height |
| `md.comp.sheet.side.docked.headline.font` | md.sys.typescale.title-large.font |
| `md.comp.sheet.side.docked.headline.weight` | md.sys.typescale.title-large.weight |
| `md.comp.sheet.side.docked.headline.size` | md.sys.typescale.title-large.size |
| `md.comp.sheet.side.docked.headline.line-height` | md.sys.typescale.title-large.line-height |
| `md.comp.sheet.side.docked.headline.tracking` | md.sys.typescale.title-large.tracking |
| `md.comp.sheet.side.docked.headline.color` | md.sys.color.on-surface-variant |

Left out of this table, deprecated: `md.comp.sheet.side.docked.container.surface-tint-layer.color`, `md.comp.sheet.side.docked.container.color`.
<!-- /m3-spec:tokens -->

### Standard side sheet

![4 elements of a standard side sheet.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmgam1q2e-01-3P.png?alt=media>) — 2048×1672, `just m3-spec-images components/side-sheets` → `.m3-spec-cache/images/components/side-sheets/specs-1.png`

1. Divider (optional)
2. Headline
3. Container
4. Close icon button

#### Standard side sheet color

Color values are implemented through [design tokens](../foundations/design-tokens.md#overview). For design, this means working with color values that correspond with tokens. For implementation, a color value will be a token that references a value. [Learn more about design tokens](../foundations/design-tokens.md#overview)

![4 color roles applied to a side sheet in light and dark themes.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmgam3xno-02-3P.png?alt=media>) — 2048×1762, `just m3-spec-images components/side-sheets` → `.m3-spec-cache/images/components/side-sheets/specs-2.png`

Side sheet color roles used for light and dark themes:

1. Outline variant
2. On surface variant
3. Surface
4. On surface variant

#### Standard side sheet measurements

![Standard side sheet padding and size measurements.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmgam4wao-03-3P.png?alt=media>) — 2048×800, `just m3-spec-images components/side-sheets` → `.m3-spec-cache/images/components/side-sheets/specs-3.png`

Side sheet padding and size measurements

| Attribute | Value |
| --- | --- |
| Start/end padding | 24dp |
| Padding between top elements | 12dp |
| Bottom actions height | 72dp |
| Bottom actions top padding | 16dp |
| Bottom actions bottom padding | 24dp |
| Bottom actions alignment (horizontal) | Left |
| Max-width | 400dp |
| Margins (when detached) | 16dp |

### Modal side sheet

![7 elements of a modal side sheet.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmgam6adp-04-3P.png?alt=media>) — 2048×1672, `just m3-spec-images components/side-sheets` → `.m3-spec-cache/images/components/side-sheets/specs-4.png`

1. Back icon button (optional)
2. Headline
3. Container
4. Close icon button
5. Divider (optional)
6. Action buttons (optional)
7. Scrim

#### Modal side sheet color

Color values are implemented through [design tokens](../foundations/design-tokens.md#overview). For design, this means working with color values that correspond with tokens. For implementation, a color value will be a token that references a value. [Learn more about design tokens](../foundations/design-tokens.md#overview).

![4 color roles applied to a modal side sheet in light and dark themes.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmgam8seo-05-3P.png?alt=media>) — 2048×1762, `just m3-spec-images components/side-sheets` → `.m3-spec-cache/images/components/side-sheets/specs-5.png`

Side sheet color roles used for light and dark themes:

1. On surface variant
2. On surface variant
3. Surface container low
4. On surface variant

#### Modal side sheet measurements

![Modal side sheet padding and size measurements](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmgamb5rx-06-3P.png?alt=media>) — 2048×800, `just m3-spec-images components/side-sheets` → `.m3-spec-cache/images/components/side-sheets/specs-6.png`

Modal side sheet padding and size measurements

| Attribute | Value |
| --- | --- |
| Start/end padding | 24dp |
| Start padding with icon | 16dp |
| Padding between top elements | 12dp |
| Bottom actions height | 72dp |
| Bottom actions top padding | 16dp |
| Bottom actions bottom padding | 24dp |
| Bottom actions alignment (horizontal) | Left |
| Max-width | 400dp |
| Margins (when detached) | 16dp |

## Guidelines

![Side by side comparison of a standard and a modal side sheet.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmeqqqohk-01.png?alt=media>) — 2048×1144, `just m3-spec-images components/side-sheets` → `.m3-spec-cache/images/components/side-sheets/guidelines-1.png`

1. Standard side sheet
2. Modal side sheet

### Usage

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Standard side sheets are supplementary surfaces used mostly in [medium](../foundations/layout/breakpoints.md#medium) to [expanded breakpoints,](../foundations/layout/breakpoints.md#expanded) like tablet and desktop. They provide a consistent and predictable surface for contextual actions and information.  
Standard side sheets display content that complements the screen’s primary content. They remain visible while people interact with primary content.

Common uses include:

- Displaying a list of actions that affect the screen’s primary content, such as filters
- Displaying supplemental content and features

<!-- m3-spec:cell {"share":2} -->

![Standard side sheet showing supplementary information about a photo.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmeqr6mnd-02.png?alt=media>) — 1352×1004, `just m3-spec-images components/side-sheets` → `.m3-spec-cache/images/components/side-sheets/guidelines-2.png`

Information about a photo in a standard side sheet

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Modal side sheets are preferred in [compact breakpoints](../foundations/layout/breakpoints.md#compact), like mobile, due to limited screen size.

They can display the same kinds of content as standard side sheets, but must be dismissed in order to interact with the underlying content.

<!-- m3-spec:cell {"share":2} -->

![Modal side sheet showing filter controls.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmeqrab5f-03.png?alt=media>) — 1352×1144, `just m3-spec-images components/side-sheets` → `.m3-spec-cache/images/components/side-sheets/guidelines-3.png`

Modal side sheet with filter controls

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Side sheets have a fixed width and typically span the height of the screen.

Their dimensions depend on how the app’s [layout](https://m3.material.io/m3/pages/understanding-layout/overview) is subdivided into UI regions.

<!-- m3-spec:cell {"share":1} -->

![A modal sheet at the right of a screen, with the correct inset.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmeqrlvws-04-do.png?alt=media>) — 656×926, `just m3-spec-images components/side-sheets` → `.m3-spec-cache/images/components/side-sheets/guidelines-4.png`

**Do**

Place side sheets along the edge of the screen, usually on the right side to avoid interference with any navigational components on the left edge. They can be slightly inset by 16dp.

<!-- m3-spec:cell {"share":1} -->

![A modal side sheet at the right of the screen with the wrong inset.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmeqrngv8-05-don't.png?alt=media>) — 656×926, `just m3-spec-images components/side-sheets` → `.m3-spec-cache/images/components/side-sheets/guidelines-5.png`

**Don't**

Don’t inset a side sheet from the screen edges far beyond the recommended margin. This makes the sheet’s position and scroll behavior unclear, while obscuring primary content.

<!-- /m3-spec:row -->

### Anatomy

![4 elements of a standard side sheet.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmeqrqfpt-06.png?alt=media>) — 2048×800, `just m3-spec-images components/side-sheets` → `.m3-spec-cache/images/components/side-sheets/guidelines-6.png`

1. Divider (optional)
2. Headline
3. Container
4. Close icon button

![7 elements of a modal side sheet.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmeqrrjh7-07.png?alt=media>) — 2048×1672, `just m3-spec-images components/side-sheets` → `.m3-spec-cache/images/components/side-sheets/guidelines-7.png`

1. Back icon button (optional)
2. Headline
3. Container
4. Close icon button
5. Divider (optional)
6. Action buttons (optional)
7. Scrim

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Container

Side sheet containers hold all side sheet elements. Their size is determined by the space those elements occupy.  
The container is the only required element of a side sheet.

<!-- m3-spec:cell {"share":2} -->

![A modal side sheet’s container.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmeqsampe-08.png?alt=media>) — 1352×600, `just m3-spec-images components/side-sheets` → `.m3-spec-cache/images/components/side-sheets/guidelines-8.png`

1. Container

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Back icon button (optional)

[Icon buttons](icon-buttons.md#overview) can provide ways to exit a side sheet or move to a different experience.  
Because the primary content behind or beside a side sheet is always visible, it’s important to provide affordances for leaving a side sheet and returning to the primary content.

<!-- m3-spec:cell {"share":2} -->

![Back icon button on the upper left of a modal side sheet.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmeqsgqgs-09.png?alt=media>) — 1352×600, `just m3-spec-images components/side-sheets` → `.m3-spec-cache/images/components/side-sheets/guidelines-9.png`

1. Back icon button

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Close icon button (optional)

A close affordance provides a consistent method for dismissing a side sheet.

A close icon button is highly recommended, increases [accessibility](../foundations/overview.md#principles), and makes [focused](../foundations/interaction/states.md#applying-states) side sheets easier to close.

<!-- m3-spec:cell {"share":2} -->

![Close icon button on the upper right of a modal side sheet.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmeqsns8t-10.png?alt=media>) — 1352×600, `just m3-spec-images components/side-sheets` → `.m3-spec-cache/images/components/side-sheets/guidelines-10.png`

1. Close icon button

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Action buttons (optional)

[Buttons](buttons.md#overview) represent actions available from a side sheet. Examples: **Save**, **Edit**, **Download**

Use [elevation](../styles/elevation.md#overview), fill, and [tone](../styles/color/system.md#how-the-system-works) to call attention to specific actions.

<!-- m3-spec:cell {"share":2} -->

![Save and cancel buttons at the bottom of a modal side sheet.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmeqsw3fe-11.png?alt=media>) — 1352×600, `just m3-spec-images components/side-sheets` → `.m3-spec-cache/images/components/side-sheets/guidelines-11.png`

1. Action buttons

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Divider (optional)

[Dividers](divider.md#overview) can separate different kinds of content and create distinct regions in a side sheet.

Use a divider to separate:

- Action buttons from content
- User-generated content from system-generated content

<!-- m3-spec:cell {"share":2} -->

![Horizontal divider on a modal side sheet.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmeqsz2ma-12.png?alt=media>) — 1352×600, `just m3-spec-images components/side-sheets` → `.m3-spec-cache/images/components/side-sheets/guidelines-12.png`

1. Divider

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Content (optional)

Side sheets can display a wide variety of content and [layouts](https://m3.material.io/m3/pages/understanding-layout/overview), ranging from a [list](lists.md#overview) of actions to supplemental content in a tabular layout.

<!-- m3-spec:cell {"share":2} -->

![2 side sheets with different content displayed side by side.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmeqt0pai-13.png?alt=media>) — 1352×600, `just m3-spec-images components/side-sheets` → `.m3-spec-cache/images/components/side-sheets/guidelines-13.png`

Form controls shown in a side sheet for app settings

<!-- /m3-spec:row -->

Video: As a small screen changes to a larger size the modal side sheet transitions to a standard side sheet. — 2056×824, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flw8ytzch-GM3-Components-SideSheets-Guidelines-1-v01.mp4?alt=media>

Modal side sheets on smaller screens can transition to standard side sheets at larger screen sizes

### Adaptive design

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Side sheets have a default width, but can be resized depending on the needs of the [layout](https://m3.material.io/m3/pages/understanding-layout/overview).  
When a standard side sheet opens, the body area shrinks to accommodate the sheet’s width while maintaining a [margin](https://m3.material.io/m3/pages/understanding-layout/spacing#38a538d7-991f-4c39-8449-195d32caf397) on the body’s trailing edge.

<!-- m3-spec:cell {"share":2} -->

Video: Body area of a screen adjusts to accommodate entrance and exit of side sheet. — 1352×640, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flw8yw08l-GM3-Components-SideSheets-Guidelines-2-v01.mp4?alt=media>

Entrance of standard side sheets will cause the body area to adjust and accommodate the new content

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### RTL language support

In right-to-left (RTL) languages, side sheets should appear on the left edge of the window with all elements reversed.

<!-- m3-spec:cell {"share":2} -->

![Side sheet along the left edge of a screen. All buttons and icons are reversed.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmeqwb27c-16.png?alt=media>) — 1352×740, `just m3-spec-images components/side-sheets` → `.m3-spec-cache/images/components/side-sheets/guidelines-14.png`

Side sheet elements are reversed in RTL languages

<!-- /m3-spec:row -->

### Behavior

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Side sheets can vertically scroll independent of the rest of the UI.

This allows their scroll position and content to persist while the page is scrolled, and vice versa.  
Side sheets cannot scroll horizontally.

<!-- m3-spec:cell {"share":1} -->

Video: Animation showing a side sheet being scrolled vertically to view all the options. — 654×926, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flw8yz6fq-GM3-Components-SideSheets-Guidelines-3-v01.mp4?alt=media>

**Do**

Side sheets can vertically scroll internally when their content exceeds the screen height

<!-- m3-spec:cell {"share":1} -->

![A side sheet appears to scroll horizontally.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flw8z3x56-19_don't.png?alt=media>) — 656×926, `just m3-spec-images components/side-sheets` → `.m3-spec-cache/images/components/side-sheets/guidelines-15.png`

**Don't**

Don’t allow horizontal scrolling or lay out the side sheet in a way that suggests horizontal scrolling. A side sheet’s narrow width leaves limited space to fully view items.

<!-- /m3-spec:row -->

#### Predictive back

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

On Android, a [gesture](../foundations/interaction/gestures.md) called [predictive back](https://github.com/material-components/material-components-android/blob/master/docs/foundations/PredictiveBack.md) allows a person to swipe left or right on the side sheet.

When predictive back is used:

- The side sheet detaches from the top and bottom edges of the screen to signal it will close
- The previous screen is revealed in a preview
- The side sheet and its content always scales in the direction of the gesture

[Find a list of compatible components](../foundations/interaction/gestures.md)

<!-- m3-spec:cell {"share":2} -->

Video: Swiping to go back shows a preview of the previous screen. — 1352×2216, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flw8z7v0k-GM3-Components-SideSheets-Guidelines-4-v02.mp4?alt=media>

Preview of the result of the gestures: release to commit, fling to commit, and cancel

<!-- /m3-spec:row -->

## Accessibility

### Use cases

People should be able to dismiss the side sheet using assistive technology.

### Interaction & style

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Material requires that a close affordance, such as a close [icon button](icon-buttons.md#overview), is always present within a side sheet.

<!-- m3-spec:cell {"share":1} -->

![Side sheet correctly designed with close icon in upper right corner.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmgamgh0c-01-do.png?alt=media>) — 656×600, `just m3-spec-images components/side-sheets` → `.m3-spec-cache/images/components/side-sheets/accessibility-1.png`

**Do**

A close icon button makes the side sheet easy to dismiss

<!-- m3-spec:cell {"share":1} -->

![Side sheet incorrectly designed with no close icon button.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmgamhoet-02-don't.png?alt=media>) — 656×600, `just m3-spec-images components/side-sheets` → `.m3-spec-cache/images/components/side-sheets/accessibility-2.png`

**Don't**

Without a close icon button, people can’t predict the opening and closing flow of side sheets, or know if the sheet is transient or permanent

<!-- /m3-spec:row -->

### Initial focus

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Actions within a side sheet can be [focused](../foundations/interaction/states.md#applying-states) by tab order using a keyboard or switch control.

<!-- m3-spec:cell {"share":2} -->

![Side sheet diagram showing the focus order of headline, close, save, cancel.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmgamkh0k-03.png?alt=media>) — 1352×1470, `just m3-spec-images components/side-sheets` → `.m3-spec-cache/images/components/side-sheets/accessibility-3.png`

Visible focus shown on the available actions within a side sheet:

1. Headline
2. Close
3. Cancel
4. Save

<!-- /m3-spec:row -->

### Keyboard navigation

| Keys | Actions |
| --- | --- |
| **Tab** | Focus lands on (non-disabled) icon button |
| **Space** or **Enter** | Activates the (non-disabled) icon button |

### Labeling

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The accessibility role for a side sheet is **Dialog**.

<!-- m3-spec:cell {"share":2} -->

![Side sheet showing the accessibility role as dialog.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmgamoe2t-04.png?alt=media>) — 1352×940, `just m3-spec-images components/side-sheets` → `.m3-spec-cache/images/components/side-sheets/accessibility-4.png`

The role for side sheets is **Dialog**

<!-- /m3-spec:row -->
