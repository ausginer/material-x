# Tooltips

This is a copy. The official page wins wherever this copy differs. Official pages:

- Overview: <https://m3.material.io/components/tooltips/overview>
- Specs: <https://m3.material.io/components/tooltips/specs>
- Guidelines: <https://m3.material.io/components/tooltips/guidelines>
- Accessibility: <https://m3.material.io/components/tooltips/accessibility>

Material Design 3 content by Google LLC, from the official pages above, under CC BY 4.0 (<https://creativecommons.org/licenses/by/4.0/>). Modified: converted to Markdown, without the site's chrome, images and baseline content, and with token values from tproc's store at its release ⟨2026-12-17_12-20-16⟩. This project isn't affiliated with, sponsored by or endorsed by Google. Page release 2026-12-17_12-20-16, pulled on 2026-12-30.

## Overview

- Use tooltips to add additional context to a [button](buttons.md#overview) or other UI element
- Two variants: plain and rich
- Use plain tooltips to describe elements or actions of [icon buttons](icon-buttons.md#overview)
- Use rich tooltips to provide more details, like describing the value of a feature
- Rich tooltips can include an optional title, link, and buttons

![2 variants of tooltips.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fme6q4295-01.png?alt=media>) — 2048×768, `just m3-spec-images components/tooltips` → `.m3-spec-cache/images/components/tooltips/overview-1.png`

1. Plain tooltip
2. Rich tooltip

### Availability & resources

The status of this component on each platform is on the official page: <https://m3.material.io/components/tooltips/overview>.

### Differences from M2

- **Color**: New color mappings and compatibility with [dynamic color](../styles/color/dynamic.md#choosing-a-source)
- **Shape**: Rich tooltips have more rounded corners

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![M2 rich tooltip.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmjh9u4lo-02.png?alt=media>) — 1004×600, `just m3-spec-images components/tooltips` → `.m3-spec-cache/images/components/tooltips/overview-2.png`

M2: Rich tooltips have slightly rounded corners

<!-- m3-spec:cell {"share":1} -->

![M3 rich tooltip.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fme6q4dmm-03.png?alt=media>) — 1004×600, `just m3-spec-images components/tooltips` → `.m3-spec-cache/images/components/tooltips/overview-3.png`

M3: Rich tooltips have more rounded corners and support dynamic color

<!-- /m3-spec:row -->

## Specs

### Tokens & specs

Select a component variant below to see its attributes, tokens, and values.

<!-- m3-spec:tokens {"type":"TOKEN_TABLE","componentId":"37697297db0555a6","sets":["Tooltip - Plain","Tooltip - Rich"]} -->
Token values from tproc's store at release 2026-12-17_12-20-16, in the rendered context.

**Tooltip - Plain** (`md.comp.plain-tooltip`)

| Token | Value |
| --- | --- |
| `md.comp.plain-tooltip.supporting-text.type` | md.sys.typescale.body-small |
| `md.comp.plain-tooltip.padding.horizontal` | md.sys.measurement.space100 |
| `md.comp.plain-tooltip.padding.vertical` | md.sys.measurement.space50 |
| `md.comp.plain-tooltip.gap.trigger-tooltip` | md.sys.measurement.space50 |
| `md.comp.plain-tooltip.max-height` | 56px |
| `md.comp.plain-tooltip.max-width` | 320px |
| `md.comp.plain-tooltip.min-height` | 24px |
| `md.comp.plain-tooltip.min-width` | 40px |
| `md.comp.plain-tooltip.supporting-text.color` | md.sys.color.inverse-on-surface |
| `md.comp.plain-tooltip.container.shape` | md.sys.shape.corner.extra-small |
| `md.comp.plain-tooltip.container.color` | md.sys.color.inverse-surface |

Left out of this table, deprecated: `md.comp.plain-tooltip.supporting-text.tracking`, `md.comp.plain-tooltip.supporting-text.weight`, `md.comp.plain-tooltip.supporting-text.size`, `md.comp.plain-tooltip.supporting-text.line-height`, `md.comp.plain-tooltip.supporting-text.font`.

**Tooltip - Rich** (`md.comp.rich-tooltip`)

| Token | Value |
| --- | --- |
| `md.comp.rich-tooltip.action.hover.state-layer.opacity` | md.sys.state.hover.state-layer-opacity |
| `md.comp.rich-tooltip.action.hover.state-layer.color` | md.sys.color.primary |
| `md.comp.rich-tooltip.action.label-text.type` | font-name: md.comp.rich-tooltip.action.label-text.font; font-weight: md.comp.rich-tooltip.action.label-text.weight; font-size: md.comp.rich-tooltip.action.label-text.size; font-tracking: md.comp.rich-tooltip.action.label-text.tracking; line-height: md.comp.rich-tooltip.action.label-text.line-height |
| `md.comp.rich-tooltip.action.label-text.font` | md.sys.typescale.label-large.font |
| `md.comp.rich-tooltip.action.label-text.weight` | md.sys.typescale.label-large.weight |
| `md.comp.rich-tooltip.action.label-text.size` | md.sys.typescale.label-large.size |
| `md.comp.rich-tooltip.action.label-text.line-height` | md.sys.typescale.label-large.line-height |
| `md.comp.rich-tooltip.action.label-text.tracking` | md.sys.typescale.label-large.tracking |
| `md.comp.rich-tooltip.supporting-text.type` | font-name: md.comp.rich-tooltip.supporting-text.font; font-weight: md.comp.rich-tooltip.supporting-text.weight; font-size: md.comp.rich-tooltip.supporting-text.size; font-tracking: md.comp.rich-tooltip.supporting-text.tracking; line-height: md.comp.rich-tooltip.supporting-text.line-height |
| `md.comp.rich-tooltip.supporting-text.font` | md.sys.typescale.body-medium.font |
| `md.comp.rich-tooltip.supporting-text.weight` | md.sys.typescale.body-medium.weight |
| `md.comp.rich-tooltip.supporting-text.size` | md.sys.typescale.body-medium.size |
| `md.comp.rich-tooltip.supporting-text.line-height` | md.sys.typescale.body-medium.line-height |
| `md.comp.rich-tooltip.supporting-text.tracking` | md.sys.typescale.body-medium.tracking |
| `md.comp.rich-tooltip.subhead.type` | font-name: md.comp.rich-tooltip.subhead.font; font-weight: md.comp.rich-tooltip.subhead.weight; font-size: md.comp.rich-tooltip.subhead.size; font-tracking: md.comp.rich-tooltip.subhead.tracking; line-height: md.comp.rich-tooltip.subhead.line-height |
| `md.comp.rich-tooltip.subhead.font` | md.sys.typescale.title-small.font |
| `md.comp.rich-tooltip.subhead.weight` | md.sys.typescale.title-small.weight |
| `md.comp.rich-tooltip.subhead.size` | md.sys.typescale.title-small.size |
| `md.comp.rich-tooltip.subhead.line-height` | md.sys.typescale.title-small.line-height |
| `md.comp.rich-tooltip.subhead.tracking` | md.sys.typescale.title-small.tracking |
| `md.comp.rich-tooltip.action.focus.label-text.color` | md.sys.color.primary |
| `md.comp.rich-tooltip.action.focus.state-layer.opacity` | md.sys.state.focus.state-layer-opacity |
| `md.comp.rich-tooltip.action.focus.state-layer.color` | md.sys.color.primary |
| `md.comp.rich-tooltip.action.hover.label-text.color` | md.sys.color.primary |
| `md.comp.rich-tooltip.action.label-text.color` | md.sys.color.primary |
| `md.comp.rich-tooltip.supporting-text.color` | md.sys.color.on-surface-variant |
| `md.comp.rich-tooltip.subhead.color` | md.sys.color.on-surface-variant |
| `md.comp.rich-tooltip.container.shape` | md.sys.shape.corner.medium |
| `md.comp.rich-tooltip.container.shadow-color` | md.sys.color.shadow |
| `md.comp.rich-tooltip.container.elevation` | md.sys.elevation.level2 |
| `md.comp.rich-tooltip.container.color` | md.sys.color.surface-container |
| `md.comp.rich-tooltip.action.pressed.label-text.color` | md.sys.color.primary |
| `md.comp.rich-tooltip.action.pressed.state-layer.opacity` | md.sys.state.pressed.state-layer-opacity |
| `md.comp.rich-tooltip.action.pressed.state-layer.color` | md.sys.color.primary |

Left out of this table, deprecated: `md.comp.rich-tooltip.container.surface-tint-layer.color`.
<!-- /m3-spec:tokens -->

### Plain tooltip

![2 elements of a plain tooltip.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmg6beegk-01-3P.png?alt=media>) — 2048×600, `just m3-spec-images components/tooltips` → `.m3-spec-cache/images/components/tooltips/specs-1.png`

1. Supporting text
2. Container

#### Plain tooltip colors

Color values are implemented through [design tokens](../foundations/design-tokens.md#overview). For design, this means working with color values that correspond with tokens. For implementation, a color value will be a token that references a value. [Learn more about design tokens](../foundations/design-tokens.md#overview)

![2 color roles of a plain tooltip.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmg6bfggt-02-3P.png?alt=media>) — 2048×600, `just m3-spec-images components/tooltips` → `.m3-spec-cache/images/components/tooltips/specs-2.png`

Plain tooltip color roles used for light and dark themes:

1. Inverse on surface
2. Inverse surface

#### Plain tooltip measurements

![Measurements of a plain tooltip.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmg6bgjww-03-3P.png?alt=media>) — 2048×600, `just m3-spec-images components/tooltips` → `.m3-spec-cache/images/components/tooltips/specs-3.png`

Plain tooltip padding and size measurements

| Attribute | Value |
| --- | --- |
| Container height | 24dp min |
| Padding | 8dp |

### Rich tooltip

![4 elements of a rich tooltip.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmg6bgxay-04-3P.png?alt=media>) — 2048×600, `just m3-spec-images components/tooltips` → `.m3-spec-cache/images/components/tooltips/specs-4.png`

1. Subhead
2. Container
3. Supporting text
4. Text button

#### Rich tooltip colors

Color values are implemented through [design tokens](../foundations/design-tokens.md#overview). For design, this means working with color values that correspond with tokens. For implementation, a color value will be a token that references a value. [Learn more about design tokens](../foundations/design-tokens.md#overview)

![4 color roles of a rich tooltip.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmg6bi2oc-05-3P.png?alt=media>) — 2048×676, `just m3-spec-images components/tooltips` → `.m3-spec-cache/images/components/tooltips/specs-5.png`

Rich tooltip color roles used for light and dark themes:

1. On surface variant
2. Surface container
3. On surface variant
4. Primary

#### Rich tooltip measurements

![Measurements of a rich tooltip.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmg6big7s-06-3P.png?alt=media>) — 2048×600, `just m3-spec-images components/tooltips` → `.m3-spec-cache/images/components/tooltips/specs-6.png`

Rich tooltip padding and size measurements

| Attribute | Value |
| --- | --- |
| Top padding | 12dp |
| Bottom padding | 8dp |
| Leading and trailing padding | 16dp |

#### Rich tooltip configurations

Rich tooltips can have a headline, body, and up to two [buttons](buttons.md#overview). The headline and number of buttons can be configured.

![5 common configurations of a rich tooltip.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmg6biuoq-07-3P.png?alt=media>) — 2048×1394, `just m3-spec-images components/tooltips` → `.m3-spec-cache/images/components/tooltips/specs-7.png`

1. Subhead, supporting text, and two buttons
2. Subhead, supporting text, and one button
3. Subhead and supporting text
4. Supporting text and one button
5. Supporting text and two buttons

## Guidelines

![A plain tooltip labeling a button, and a rich tooltip announcing new settings available.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fme6qnzgx-01.png?alt=media>) — 2048×868, `just m3-spec-images components/tooltips` → `.m3-spec-cache/images/components/tooltips/guidelines-1.png`

Plain and rich tooltips serve different purposes

### Usage

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

A tooltip provides additional context for a UI element.

**Plain tooltips**  
Plain tooltips briefly describe a UI element. They're best used for labelling UI elements with no text, like icon-only [buttons](buttons.md#overview) and fields.

**Rich tooltips**  
Rich tooltips provide additional context about a UI element. They can optionally contain a subhead, buttons, and hyperlinks.

Rich tooltips are best used for longer text like definitions or explanations.

<!-- m3-spec:cell {"share":2} -->

![2 variants of tooltips.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fme6qs96y-02.png?alt=media>) — 1352×700, `just m3-spec-images components/tooltips` → `.m3-spec-cache/images/components/tooltips/guidelines-2.png`

1. Plain tooltip
2. Rich tooltip

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Plain tooltip labeling an icon-only button in Google Meet as "Present now".](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fme6qu5gx-03-do.png?alt=media>) — 1004×600, `just m3-spec-images components/tooltips` → `.m3-spec-cache/images/components/tooltips/guidelines-3.png`

**Do**

Use plain tooltips to label icon-only buttons

<!-- m3-spec:cell {"share":1} -->

![Button with an icon and label text saying "Edit". It has a plain tooltip on hover that also says "Edit".](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fme6quvhe-04-dont.png?alt=media>) — 1004×600, `just m3-spec-images components/tooltips` → `.m3-spec-cache/images/components/tooltips/guidelines-4.png`

**Don't**

Plain tooltips aren't needed when the UI element already has label text

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Rich tooltip describing a new button for adding people. It has a subhead, description, and a button to learn more.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fme6qx7on-05-do.png?alt=media>) — 1004×600, `just m3-spec-images components/tooltips` → `.m3-spec-cache/images/components/tooltips/guidelines-5.png`

**Do**

Use rich tooltips to provide extra information and actions about a UI element or new feature

<!-- m3-spec:cell {"share":1} -->

![Rich tooltip explaining that an action is destructive and permanently deletes files.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fme6qywbu-6-dont.png?alt=media>) — 1004×600, `just m3-spec-images components/tooltips` → `.m3-spec-cache/images/components/tooltips/guidelines-6.png`

**Don't**

Don't hide critical information within tooltips as it’s easy to miss. Use an interruptive dialog instead.

<!-- /m3-spec:row -->

### Anatomy

#### Plain tooltip

![2 elements of a plain tooltip.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fme6r0a08-07.png?alt=media>) — 2048×636, `just m3-spec-images components/tooltips` → `.m3-spec-cache/images/components/tooltips/guidelines-7.png`

1. Container
2. Supporting text

#### Supporting text

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Plain tooltip for an icon-only button shaped like a gear. The tooltip text is "Settings".](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fme6r2ci0-08-do.png?alt=media>) — 1004×600, `just m3-spec-images components/tooltips` → `.m3-spec-cache/images/components/tooltips/guidelines-8.png`

**Do**

Briefly describe a UI element

<!-- m3-spec:cell {"share":1} -->

![Plain tooltip for the account switcher. The supporting text includes the user's name and email address on new lines.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fme6r3rse-09-caution.png?alt=media>) — 1004×600, `just m3-spec-images components/tooltips` → `.m3-spec-cache/images/components/tooltips/guidelines-9.png`

**Caution**

Avoid wrapping text to multiple lines or including many pieces of information

<!-- /m3-spec:row -->

#### Rich tooltip

![4 elements of a rich tooltip.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmx850yfa-10.png?alt=media>) — 2048×636, `just m3-spec-images components/tooltips` → `.m3-spec-cache/images/components/tooltips/guidelines-10.png`

1. Subhead (optional)
2. Container
3. Supporting text
4. Text button (optional)

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Subhead (optional)

Keep subheads brief, ideally to one line. They should summarize or describe the message of the rich tooltip.

Subheads are important to include when the rich tooltip appears automatically, like when the page loads.

<!-- m3-spec:cell {"share":1} -->

![Rich tooltip with a brief subhead, supporting text, and a text button.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fme6r9edz-11-do.png?alt=media>) — 656×602, `just m3-spec-images components/tooltips` → `.m3-spec-cache/images/components/tooltips/guidelines-11.png`

**Do**

Summarize the message in a few words

<!-- m3-spec:cell {"share":1} -->

![Rich tooltip with a subhead wrapping to multiple lines.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fme6ra39j-12-dont.png?alt=media>) — 656×602, `just m3-spec-images components/tooltips` → `.m3-spec-cache/images/components/tooltips/guidelines-12.png`

**Don't**

Avoid wrapping to more than one line

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Text buttons (optional)

Rich tooltips can have up to two text [buttons](buttons.md#overview). These should be brief and relevant to the message in the supporting text.

Keep buttons short so they can be side by side. Avoid stacking them when possible.

<!-- m3-spec:cell {"share":2} -->

![Rich tooltip with 2 buttons stacked on each other.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fme6rdax0-13-Caution.png?alt=media>) — 1352×600, `just m3-spec-images components/tooltips` → `.m3-spec-cache/images/components/tooltips/guidelines-13.png`

**Caution**

Avoid stacking buttons

<!-- /m3-spec:row -->

### Placement

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Plain tooltips

By default, plain tooltips are positioned directly above the parent element.

- If there's a visual boundary, like a button, the distance is 4dp
- If there's no visual boundary, like with text baselines, the distance is 8dp

If the element is in an [app bar](app-bars.md#overview), the plain tooltip appears below the element at the same distance.

<!-- m3-spec:cell {"share":2} -->

![Plain tooltip appearing 4dp below a button with a clear visual boundary.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fme6rg1hz-14.png?alt=media>) — 1352×600, `just m3-spec-images components/tooltips` → `.m3-spec-cache/images/components/tooltips/guidelines-14.png`

Plain tooltip with a 4dp distance between the target and tooltip

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Rich tooltips

By default, rich tooltips are positioned to the bottom right of the parent element. They adjust position to avoid going off screen. Tooltips shouldn't cover the parent element.

**Dynamic positioning**  
The position of the tooltip adjusts in increments of 8dp to avoid going off-screen.

**Desktop placement**  
On desktop, tooltips may appear centered below the parent element and remain visible while moving within the target region.

<!-- m3-spec:cell {"share":2} -->

![A rich tooltip in 4 different corners. It changes position to remain fully on screen.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fme6riq0z-15.png?alt=media>) — 1352×1096, `just m3-spec-images components/tooltips` → `.m3-spec-cache/images/components/tooltips/guidelines-15.png`

Four different rich tooltip locations based on dynamic positioning

<!-- /m3-spec:row -->

### Behavior

To show a tooltip, [hover](../foundations/interaction/states.md#applying-states) on the parent element on desktop, or tap and hold the element on mobile. Persistent rich tooltips only appear when clicked or tapped.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Transient by default

Both plain and rich tooltips disappear 1.5 seconds after navigating away from the target region.

Triggering a new tooltip immediately closes any other open tooltip.

<!-- m3-spec:cell {"share":2} -->

Video: Hovering and moving from a button with a plain tooltip. — 1352×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmx854eqx-GM3%20-%20Tooltips%20-%20v1.mp4?alt=media>

Tooltips disappear after a 1.5 second delay when no other element is hovered

<!-- /m3-spec:row -->

![2 buttons both showing plain tooltips at once.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fme6ro0ii-17-dont.png?alt=media>) — 2048×636, `just m3-spec-images components/tooltips` → `.m3-spec-cache/images/components/tooltips/guidelines-16.png`

**Don't**

Only display one tooltip at a time

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Persistent rich tooltips

Persistent rich tooltips appear when either:

- The parent element is clicked
- The page loads and a new feature is being explained

Persistent rich tooltips remain active even when leaving the target region. They only disappear once a person interacts with another UI element. Hovering doesn't trigger the tooltip.

When appearing on page load, the tooltip can introduce and explain new features on various parent elements.

Avoid using persistent rich tooltips on icon buttons.

<!-- m3-spec:cell {"share":2} -->

![Persistent rich tooltip about a new sharing feature in the Photos app. The button says "Learn more.”](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fme6rq50p-18-dont.png?alt=media>) — 1352×600, `just m3-spec-images components/tooltips` → `.m3-spec-cache/images/components/tooltips/guidelines-17.png`

**Don't**

Don’t use a persistent rich tooltip on icon buttons

<!-- /m3-spec:row -->

## Accessibility

### Use cases

People should be able to do the following using assistive technology:

- Receive a tooltip message
- Activate a tooltip with a keyboard or switch input

### Interaction & style

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Plain and rich tooltips without required actions should remain on screen long enough for people to receive the information without disrupting their existing flow or task.

<!-- m3-spec:cell {"share":2} -->

Video: A cursor hovers over an icon that identifies it as a star, which remains after moving away. — 1352×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmx859hvx-GM3%20-%20Tooltips%20-%20v1%20(1).mp4?alt=media>

**Do**

Plain tooltips should remain on the screen temporarily after the cursor moves away

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Tooltips can appear when an actionable element, like a button or navigation rail, is hovered or focused. However, this tooltip shouldn’t hide crucial information.

Rich tooltips can also appear by selecting an element instead of hovering or focusing on it.

<!-- m3-spec:cell {"share":1} -->

![A cursor hovers over a favorite button producing text about finding this item later in favorites.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fme6ru5uh-02.png?alt=media>) — 656×602, `just m3-spec-images components/tooltips` → `.m3-spec-cache/images/components/tooltips/accessibility-1.png`

Tooltips can appear on hover or focus to explain actions

<!-- m3-spec:cell {"share":1} -->

![An information button in a selected state produces text about finding this item later in favorites.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fme6ruf33-03.png?alt=media>) — 656×602, `just m3-spec-images components/tooltips` → `.m3-spec-cache/images/components/tooltips/accessibility-2.png`

Rich tooltips can appear when an element is selected

<!-- /m3-spec:row -->

### Focus order

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Tooltip containers should not block important information or prevent a person from completing an action.

Focus order within the rich tooltip moves top to bottom between interactive elements.

Avoid trapping screen reader and keyboard focus on rich tooltips.

People should be able to move linearly through the rest of the page.

<!-- m3-spec:cell {"share":2} -->

![Different elements of a rich tooltip are given a focus order, moving from parent element to inline link to text button.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmjhffpvg-04.png?alt=media>) — 1352×700, `just m3-spec-images components/tooltips` → `.m3-spec-cache/images/components/tooltips/accessibility-3.png`

1. Parent element
2. Inline link
3. Text button

<!-- /m3-spec:row -->

### Keyboard navigation

| **Keys** | **Actions** |
| --- | --- |
| **Tab** | Focus lands on button, if available |
| **Space** or **Enter** | Activates the focused element |

### Labeling elements

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Tooltips should have the **Tooltip** role, or similar.

Label all elements in the tooltip according to their own accessibility guidance.

<!-- m3-spec:cell {"share":2} -->

![A rich and plain tooltip with all elements matched to accessibility labels.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fme6ry9ry-05.png?alt=media>) — 1352×1392, `just m3-spec-images components/tooltips` → `.m3-spec-cache/images/components/tooltips/accessibility-4.png`

The tooltip container should have the **Tooltip** role

<!-- /m3-spec:row -->
