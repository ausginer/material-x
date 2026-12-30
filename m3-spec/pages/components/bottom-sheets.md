# Bottom sheets

This is a copy. The official page wins wherever this copy differs. Official pages:

- Overview: <https://m3.material.io/components/bottom-sheets/overview>
- Specs: <https://m3.material.io/components/bottom-sheets/specs>
- Guidelines: <https://m3.material.io/components/bottom-sheets/guidelines>
- Accessibility: <https://m3.material.io/components/bottom-sheets/accessibility>

Material Design 3 content by Google LLC, from the official pages above, under CC BY 4.0 (<https://creativecommons.org/licenses/by/4.0/>). Modified: converted to Markdown, without the site's chrome, images and baseline content, and with token values from tproc's store at its release ⟨2026-12-01_23-50-07⟩. This project isn't affiliated with, sponsored by or endorsed by Google. Page release 2026-12-17_12-20-16, pulled on 2026-12-30.

## Overview

- Use bottom sheets at [compact](../foundations/layout/breakpoints.md#compact) and [medium breakpoints](../foundations/layout/breakpoints.md#medium)
- Two variants: standard and modal
- Content should be secondary, and not the product’s main content
- Bottom sheets can be dismissed in order to interact with the main content

![Side by side view of standard and modal bottom sheets.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmx7tlnut-01.png?alt=media>) — 2048×840, `just m3-spec-images components/bottom-sheets` → `.m3-spec-cache/images/components/bottom-sheets/overview-1.png`

1. Standard bottom sheet
2. Modal bottom sheet

### Availability & resources

The status of this component on each platform is on the official page: <https://m3.material.io/components/bottom-sheets/overview>.

### Differences from M2

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

- Color: New color mappings and compatibility with [dynamic color](../styles/color/dynamic.md#choosing-a-source)
- Shape: Bottom sheets have a 28dp top corner radius
- Layout: New max-width of 640dp and an optional drag handle with an accessible 48dp hit target

<!-- m3-spec:cell {"share":2} -->

![M3 bottom sheet on mobile.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmx7tjr2j-02.png?alt=media>) — 1352×636, `just m3-spec-images components/bottom-sheets` → `.m3-spec-cache/images/components/bottom-sheets/overview-2.png`

M3 bottom sheet

<!-- /m3-spec:row -->

## Specs

### Anatomy

Modal bottom sheets are above a scrim while standard bottom sheets don't have a scrim. Besides this, both variants of bottom sheets have the same specs.

![Diagram of a bottom sheet’s container, drag handle, scrim.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmx7x3zpr-01-3P.png?alt=media>) — 2048×1004, `just m3-spec-images components/bottom-sheets` → `.m3-spec-cache/images/components/bottom-sheets/specs-1.png`

1. Container
2. Drag handle (optional)
3. Scrim (modal only)

### Tokens & specs

Browse the component elements, attributes, tokens, and their values. [Learn more about design tokens](../foundations/design-tokens.md#overview)

<!-- m3-spec:tokens {"type":"TOKEN_TABLE","componentId":"75e530a1014802b3"} -->
Token values from tproc's store at release 2026-12-01_23-50-07, in the rendered context.

**Sheets - Bottom** (`md.comp.sheet.bottom`)

| Token | Value |
| --- | --- |
| `md.comp.sheet.bottom.focus.indicator.outline.offset` | md.sys.state.focus-indicator.outer-offset |
| `md.comp.sheet.bottom.focus.indicator.thickness` | md.sys.state.focus-indicator.thickness |
| `md.comp.sheet.bottom.focus.indicator.color` | md.sys.color.secondary |
| `md.comp.sheet.bottom.docked.drag-handle.height` | 4px |
| `md.comp.sheet.bottom.docked.drag-handle.width` | 32px |
| `md.comp.sheet.bottom.docked.drag-handle.color` | md.sys.color.on-surface-variant |
| `md.comp.sheet.bottom.docked.minimized.container.shape` | md.sys.shape.corner.none |
| `md.comp.sheet.bottom.docked.container.shape` | md.sys.shape.corner.extra-large.top |
| `md.comp.sheet.bottom.docked.standard.container.elevation` | md.sys.elevation.level1 |
| `md.comp.sheet.bottom.docked.modal.container.elevation` | md.sys.elevation.level1 |
| `md.comp.sheet.bottom.docked.container.color` | md.sys.color.surface-container-low |

Left out of this table, deprecated: `md.comp.sheet.bottom.docked.drag-handle.opacity`, `md.comp.sheet.bottom.docked.container.surface-tint-layer.color`.
<!-- /m3-spec:tokens -->

### Color

Color values are implemented through [design tokens](../foundations/design-tokens.md#overview). For design, this means working with color values that correspond with tokens. For implementation, a color value will be a token that references a value. [Learn more about design tokens](../foundations/design-tokens.md#overview)

![2 diagrams featuring bottom sheet elements in light and dark modes.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmx7x5oog-02-3P.png?alt=media>) — 2048×2008, `just m3-spec-images components/bottom-sheets` → `.m3-spec-cache/images/components/bottom-sheets/specs-2.png`

Bottom sheet color roles used for both light and dark themes:

1. Scrim\*
2. On surface variant
3. Surface container low

\*On Android platforms, the scrim color and opacity is automatically handled by the system UI.

### Measurements

Bottom sheets span the full window width up to 640dp. When the window width exceeds 640dp, bottom sheets adjust to have a top margin of 56dp and side margins of 56dp.

![Bottom sheet on larger device with 56dp top and 56dp side margins.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmx7x6xni-03-3P.png?alt=media>) — 2048×1672, `just m3-spec-images components/bottom-sheets` → `.m3-spec-cache/images/components/bottom-sheets/specs-3.png`

Bottom sheet padding and size measurements

| Attribute | Value |
| --- | --- |
| Drag handle alignment (horizontal) | Center |
| Drag handle padding top/bottom | 16dp |
| Top margin | 72dp |
| Top margin (window width \> 640dp) | 56dp |
| Start/end margin (window width \> 640dp) | 56dp |
| Width | Full width, up to max-width 640dp |
| Height | Variable |

## Guidelines

![2 variants of bottom sheets.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmx7uf26j-01.png?alt=media>) — 2048×840, `just m3-spec-images components/bottom-sheets` → `.m3-spec-cache/images/components/bottom-sheets/guidelines-1.png`

1. Standard bottom sheets
2. Modal bottom sheets

### Usage

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Bottom sheets display supplementary content and actions on a mobile screen.

<!-- m3-spec:cell {"share":2} -->

![Photo sharing bottom sheet with contact list, app icons, and action buttons.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmx7ufuxc-02.png?alt=media>) — 1352×1200, `just m3-spec-images components/bottom-sheets` → `.m3-spec-cache/images/components/bottom-sheets/guidelines-2.png`

Bottom sheet containing contacts and applications

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Bottom sheets are a versatile component that can contain a wide variety of information and [layouts](../foundations/layout/layout-overview.md#overview), including [menu](menus.md#overview) items (in [list](lists.md#overview) or grid layouts), actions, and supplemental content.

<!-- m3-spec:cell {"share":2} -->

![Bottom sheet displaying 3 menu options.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmx7uggqu-03.png?alt=media>) — 1352×800, `just m3-spec-images components/bottom-sheets` → `.m3-spec-cache/images/components/bottom-sheets/guidelines-3.png`

Bottom sheet with menu items in a list

<!-- /m3-spec:row -->

### Anatomy

A container is the only required element of a bottom sheet. Bottom sheet layouts can vary widely to support the kinds of content they contain.

![3 elements of a bottom sheet.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmx7uj0gs-04.png?alt=media>) — 2048×1004, `just m3-spec-images components/bottom-sheets` → `.m3-spec-cache/images/components/bottom-sheets/guidelines-4.png`

1. Container
2. Drag handle (optional)
3. Scrim (modal only)

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Container

Bottom sheet containers hold all bottom sheet elements. Their size is determined by the space those elements occupy.

The container is the only required element of a bottom sheet. All other elements are optional.

<!-- m3-spec:cell {"share":2} -->

![Empty bottom sheet container.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmx7ujuqe-05.png?alt=media>) — 1352×600, `just m3-spec-images components/bottom-sheets` → `.m3-spec-cache/images/components/bottom-sheets/guidelines-5.png`

Bottom sheets are flexible containers that adapt to their content and available space

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### List items (optional)

[Lists](lists.md#overview) are a continuous group of text or images. List items can include label text, icons, and text [buttons](buttons.md#overview), among other elements.

<!-- m3-spec:cell {"share":2} -->

![A bottom sheet displaying a list of actions for a song.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmx7uo82c-06.png?alt=media>) — 1352×1200, `just m3-spec-images components/bottom-sheets` → `.m3-spec-cache/images/components/bottom-sheets/guidelines-6.png`

Bottom sheet containing a list with icons

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Dividers (optional)

[Dividers](divider.md#overview) can be used to separate related content in bottom sheets.

<!-- m3-spec:cell {"share":2} -->

![Bottom sheet with image action buttons and contact list separated by an inset divider.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmx7upd5x-07.png?alt=media>) — 1352×1200, `just m3-spec-images components/bottom-sheets` → `.m3-spec-cache/images/components/bottom-sheets/guidelines-7.png`

Bottom sheet with a divider separating kinds of actions

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Media (optional)

**Thumbnail**  
Bottom sheets can include thumbnails for an avatar or logo.

**Image**  
Bottom sheets can include photos, illustrations, and other graphics, such as weather icons.

**Video**  
Bottom sheets can include video.

<!-- m3-spec:cell {"share":2} -->

![A bottom sheet displaying various media formats, including thumbnails and images.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmx7urluo-08.png?alt=media>) — 1352×760, `just m3-spec-images components/bottom-sheets` → `.m3-spec-cache/images/components/bottom-sheets/guidelines-8.png`

Bottom sheets can contain thumbnails, images, and video

<!-- /m3-spec:row -->

### Standard bottom sheets

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Standard bottom sheets co-exist with the screen’s main UI region and allow for simultaneously viewing and interacting with both regions, especially when the main UI region is frequently scrolled or panned.

Use a standard bottom sheet to display content that complements the screen’s primary content, such as an audio player in a music app.

<!-- m3-spec:cell {"share":2} -->

![Bottom sheet with music player controls visible while browsing albums.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmx7ut6bu-09.png?alt=media>) — 1352×640, `just m3-spec-images components/bottom-sheets` → `.m3-spec-cache/images/components/bottom-sheets/guidelines-9.png`

The music player in this standard bottom sheet allows people to control their music while browsing albums

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

At full-screen height, standard bottom sheets contain a collapse icon in an [app bar](app-bars.md#overview) to return to their initial position.

Standard bottom sheets can contain supplementary content that continues below the screen, such as location information over a map.

<!-- m3-spec:cell {"share":2} -->

Video: A standard bottom sheet over a map covers the full screen. The collapsible icon on the sheet is used to scroll it down. — 1352×1660, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmx7uvceh-GM3%20-%20Botton%20sheet%20-%20Guidelines%2010-%20v01.mp4?alt=media>

A bottom sheet can have preset positions from full-screen height to preview

<!-- /m3-spec:row -->

### Modal bottom sheets

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Like [dialogs](dialogs.md#overview), modal bottom sheets appear in front of app content, disabling all other app functionality when they appear, and remaining on screen until confirmed, dismissed, or a required action has been taken.

<!-- m3-spec:cell {"share":2} -->

![A modal sheet with filter options to categorize files in the app.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmx7uye9k-11.png?alt=media>) — 1352×804, `just m3-spec-images components/bottom-sheets` → `.m3-spec-cache/images/components/bottom-sheets/guidelines-10.png`

A modal bottom sheet must be interacted with or dismissed. Its blocking behavior makes it suitable for a menu, such as in this files app, to help people focus on their available choices.

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Use a modal bottom sheet as an alternative to inline [menus](menus.md#overview) or simple dialogs on mobile, especially when offering a long list of action items, or when items require longer descriptions and icons.

Modal bottom sheets are used in mobile apps only.

<!-- m3-spec:cell {"share":2} -->

![A modal bottom sheet displayed as an alternative to a traditional menu, presenting a list of actions.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmx7v11xz-12.png?alt=media>) — 1352×800, `just m3-spec-images components/bottom-sheets` → `.m3-spec-cache/images/components/bottom-sheets/guidelines-11.png`

Modal bottom sheets can be used instead of menus to present additional actions

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Visibility

To provide access to its top actions, the initial vertical position of modal bottom sheets is capped at 50% of the screen height.

Modal bottom sheets whose contents exceed 50% of the screen height can then be pulled across the full screen and scrolled internally to access their remaining items.

<!-- m3-spec:cell {"share":2} -->

![A modal bottom sheet covering half of the screen, so both images and actions are accessible.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmx7v2oki-14.png?alt=media>) — 1352×1660, `just m3-spec-images components/bottom-sheets` → `.m3-spec-cache/images/components/bottom-sheets/guidelines-12.png`

The initial vertical position of modal bottom sheets can't exceed 50% of the screen height

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Modal bottom sheets appear when triggered by an action, such as tapping a [button](buttons.md#overview) or an overflow icon. They can be dismissed by:

- Tapping a menu item or action within the bottom sheet
- Tapping the scrim
- Swiping the sheet down
- Using a close affordance within the bottom sheet’s [app bar](app-bars.md#overview), if available

Display a close affordance in a full-screen modal bottom sheet.

<!-- m3-spec:cell {"share":1} -->

![A modal bottom sheet disappearing by tapping the scrim.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmx7v5qgk-15.png?alt=media>) — 656×600, `just m3-spec-images components/bottom-sheets` → `.m3-spec-cache/images/components/bottom-sheets/guidelines-13.png`

Tapping the scrim dismisses a modal bottom sheet

<!-- m3-spec:cell {"share":1} -->

![A modal bottom sheet disappearing by swiping the sheet down.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmx7v651r-16.png?alt=media>) — 656×600, `just m3-spec-images components/bottom-sheets` → `.m3-spec-cache/images/components/bottom-sheets/guidelines-14.png`

A modal bottom sheet can be dismissed by swiping the sheet down

<!-- /m3-spec:row -->

### Adaptive design

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Compact breakpoints

At a [compact breakpoint](../foundations/layout/breakpoints.md#compact), like on mobile devices, bottom sheets extend across the width of a screen and are elevated above the primary content.

<!-- m3-spec:cell {"share":2} -->

![A bottom sheet extended to the width of a mobile screen.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmx7v9pa1-17.png?alt=media>) — 1352×800, `just m3-spec-images components/bottom-sheets` → `.m3-spec-cache/images/components/bottom-sheets/guidelines-15.png`

Bottom sheets should extend to the width of the screen on mobile

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Medium & expanded breakpoints

For larger screens at [medium](../foundations/layout/breakpoints.md#medium) and [expanded breakpoints](../foundations/layout/breakpoints.md#expanded), bottom sheets have a default max-width to prevent undesired [layouts](../foundations/layout/layout-overview.md#overview) and awkward spacing. However, this can be overridden if needed. For more complex tasks and flows, consider using a non-transient surface such as a floating sheet.

<!-- m3-spec:cell {"share":2} -->

![A bottom sheet extended to its max-width on a large screen device, not spanning the full screen.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmx7vaf4n-18.png?alt=media>) — 1352×800, `just m3-spec-images components/bottom-sheets` → `.m3-spec-cache/images/components/bottom-sheets/guidelines-16.png`

Bottom sheets on larger screens like tablet have a max width that can be overridden

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

At expanded breakpoints and larger, like on desktop, a bottom sheet can be swapped for a [side sheet](side-sheets.md#overview) that shows similar content.

<!-- m3-spec:cell {"share":2} -->

![A side sheet on desktop.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmx7vffyf-19.png?alt=media>) — 1352×1144, `just m3-spec-images components/bottom-sheets` → `.m3-spec-cache/images/components/bottom-sheets/guidelines-17.png`

Side sheets can contain the same content as bottom sheets and may be more suitable for desktop

<!-- /m3-spec:row -->

### Behavior

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Bottom sheets can offer an expansion option where the sheet is fully raised and toggled between a collapsed and expanded [state](../foundations/interaction/states.md#overview). This provides a more predictable footprint of the sheet, and can be set by the system or toggled by the user.

<!-- m3-spec:cell {"share":1} -->

![Bottom sheet fully raised, showing photo actions, sharing options, and albums to add the photo to.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmx7vhqha-20.png?alt=media>) — 1312×1200, `just m3-spec-images components/bottom-sheets` → `.m3-spec-cache/images/components/bottom-sheets/guidelines-18.png`

A bottom sheet for sharing can appear fully raised if needed

<!-- m3-spec:cell {"share":1} -->

![Collapsed bottom sheet, showing a focused set of options.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmx7vi2ab-21.png?alt=media>) — 1312×1200, `just m3-spec-images components/bottom-sheets` → `.m3-spec-cache/images/components/bottom-sheets/guidelines-19.png`

Alternately, a bottom sheet for sharing can appear collapsed for a more focused set of actions

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Custom positioning

The drag handle can be dragged or selected to change the bottom sheet height.  
Sheets should be able to cycle through preset heights and close completely without dragging. Selecting the drag handle should toggle through preset heights or close the sheet, while selecting the scrim should always close the bottom sheet.  
If the bottom sheet has multiple preset heights but can’t use a drag handle, Material requires the inclusion of a single-pointer alternative to change height.

<!-- m3-spec:cell {"share":1} -->

![Bottom sheet with a visible drag handle that can be used to adjust its height.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmx7vjm67-22.png?alt=media>) — 656×600, `just m3-spec-images components/bottom-sheets` → `.m3-spec-cache/images/components/bottom-sheets/guidelines-20.png`

Interacting with the drag handle can quickly move a bottom sheet through preset heights

<!-- m3-spec:cell {"share":1} -->

![A bottom sheet automatically resized to fit 1 row of photos.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmx7vkdv0-23.png?alt=media>) — 656×600, `just m3-spec-images components/bottom-sheets` → `.m3-spec-cache/images/components/bottom-sheets/guidelines-21.png`

A bottom sheet can automatically resize to another height after interacting with the drag handle

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Scrolling

Bottom sheets can be horizontally scrolled, independent of the rest of the screen’s content.

<!-- m3-spec:cell {"share":2} -->

![Bottom sheet that can be scrolled horizontally.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmx7vp4rc-24.png?alt=media>) — 1352×600, `just m3-spec-images components/bottom-sheets` → `.m3-spec-cache/images/components/bottom-sheets/guidelines-22.png`

Bottom sheets should be scrollable when their content exceeds the initial viewable area

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Back

On Android, a [gesture](../foundations/interaction/gestures.md) called [predictive back](https://developer.android.com/develop/ui/compose/system/predictive-back) allows a person to swipe left or right on the bottom sheet.

- Bottom sheet detaches from the left and right edges of the screen to signal it will close
- Previous screen is revealed in a preview

A list of compatible components is available in the [gestures article](../foundations/interaction/gestures.md).

<!-- m3-spec:cell {"share":2} -->

Video: A bottom sheet is opened on a mobile photo app, then closed using a predictive back gesture. — 1352×2072, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmx7vrnow-GM3%20-%20Botton%20sheet%20-%20Guidelines%2026-%20v01.mp4?alt=media>

Preview of the result of the gesture, **release** to commit, **fling** to commit, and **cancel**

<!-- /m3-spec:row -->

## Accessibility

### Use cases

People should be able to:

- Resize bottom sheets without having to rely on touch gestures

### Interaction & style

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Touch target area

The top 48dp portion of the bottom sheet is interactive when user-initiated resizing is available and the drag handle is present.

<!-- m3-spec:cell {"share":2} -->

![Touch target area of a bottom sheet.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmx7vtxmx-01.png?alt=media>) — 1352×800, `just m3-spec-images components/bottom-sheets` → `.m3-spec-cache/images/components/bottom-sheets/accessibility-1.png`

To ensure touch target accessibility, the top portion of a bottom sheet can be reserved for resize interactions

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Initial focus

The optional drag handle can be [focused](../foundations/interaction/states.md#applying-states) in the tab order and interacted with using non-touch inputs, such as keyboard or switch controls.

<!-- m3-spec:cell {"share":2} -->

![Focus on the drag handle of a bottom sheet.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmx7vult6-02.png?alt=media>) — 1352×940, `just m3-spec-images components/bottom-sheets` → `.m3-spec-cache/images/components/bottom-sheets/accessibility-2.png`

Visible focus shown on the drag handle affordance

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Dragging

Include a single-pointer alternative for any action that can be completed by dragging.  
Drag handles should cycle the bottom sheet through available heights when selected. If a drag handle can’t be used, add a [button](buttons.md#overview) to do this action.

<!-- m3-spec:cell {"share":1} -->

![Bottom sheet with focused drag handle at lower preset height.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmx7vxsqn-03.png?alt=media>) — 656×600, `just m3-spec-images components/bottom-sheets` → `.m3-spec-cache/images/components/bottom-sheets/accessibility-3.png`

Interacting with the drag handle can quickly move a bottom sheet through preset heights

<!-- m3-spec:cell {"share":1} -->

![Bottom sheet with drag handle at higher preset height.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmx7vy19u-04.png?alt=media>) — 656×600, `just m3-spec-images components/bottom-sheets` → `.m3-spec-cache/images/components/bottom-sheets/accessibility-4.png`

A bottom sheet can automatically resize to another height after interacting with the drag handle

<!-- /m3-spec:row -->

### Keyboard navigation

| Keys | Actions |
| --- | --- |
| Tab | Focus lands on drag handle |
| **Space** or **Enter** | Toggles between available heights |

### Labeling

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Label only the drag handle. The [accessibility](../foundations/overview.md) role for the drag handle is **button**.

<!-- m3-spec:cell {"share":2} -->

![Labeled drag handle with role of button.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmx7w0oln-05.png?alt=media>) — 1352×940, `just m3-spec-images components/bottom-sheets` → `.m3-spec-cache/images/components/bottom-sheets/accessibility-5.png`

Label the drag handle

<!-- /m3-spec:row -->
