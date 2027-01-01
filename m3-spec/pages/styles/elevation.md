# Elevation

This is a copy. The official page wins wherever this copy differs. Official pages:

- Overview: <https://m3.material.io/styles/elevation/overview>
- Applying elevation: <https://m3.material.io/styles/elevation/applying-elevation>
- Tokens: <https://m3.material.io/styles/elevation/tokens>

Material Design 3 content by Google LLC, from the official pages above, under CC BY 4.0 (<https://creativecommons.org/licenses/by/4.0/>). Modified: converted to Markdown, without the site's chrome, images and baseline content, and with token values from tproc's store at its release ⟨2026-12-17_12-20-16⟩. This project isn't affiliated with, sponsored by or endorsed by Google. Page release 2026-12-17_12-20-16, pulled on 2026-12-30.

Elevation is the distance between two surfaces on the z-axis

## Overview

- Elevation is applied to all surfaces and components
- Tokens codify the distance on the z-axis to ensure components appear consistently relative to each other
- Tokens have no shadows or color; each platform determines the specific shadows and values to use at each elevation level
- Elevation can be shown as tonal surface colors or shadows
- Avoid changing the default elevation of Material 3 components
- Stick to using a small amount of elevation levels

Elevation is measured as the distance between components along the z-axis in density-independent pixels (dps).

![1 diagram shows a light purple square and a darker purple square. A second one shows a side view of the squares in elevation, showing that the light square is lower in elevation than the dark square.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmx54rmau-01.png?alt=media>) — 2048×600, `just m3-spec-images styles/elevation` → `.m3-spec-cache/images/styles/elevation/overview-1.png`

Elevation represents the distance between elements. The product applies color to represent elevation.

1. One surface at 1dp elevation and another surface at 8dp elevation, as viewed from the front
2. The difference in elevation between the two surfaces is 7dp, as viewed from the side

### Availability & resources

|   | Resource | Status |
| --- | --- | --- |
| Design | [Design Kit (Figma)](https://www.figma.com/community/file/1035203688168086460) | Available |
| Implementation | [Flutter](https://api.flutter.dev/flutter/material/ElevationOverlay-class.html) | Available |
| Implementation | [Jetpack Compose](https://developer.android.com/develop/ui/compose/designsystems/material3#elevation) | Available |
| Implementation | [MDC - Android](https://github.com/material-components/material-components-android/blob/d56070586102b66486f7f8697de077c3d7689922/docs/theming/Color.md#using-surface-colors) | Available |
| Implementation | [MWC - Web](https://github.com/material-components/material-web/blob/919fe12badcfee4dcd72c390c0869dd8f996b51c/docs/components/elevation.md) | Available |

### Differences from M2

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

- Shadows: Instead of applying shadows by default to all levels, use shadows only when required to create additional protection against a background or to encourage interaction
- Color: New color mappings and compatibility with dynamic color
- Levels: Elevation is now described in terms of levels

<!-- m3-spec:cell {"share":1} -->

![Diagram of 2 concentric squares. The inner square is at 12dp and has a larger shadow than the outer square, which is at 3dp.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmx56613f-02.png?alt=media>) — 656×640, `just m3-spec-images styles/elevation` → `.m3-spec-cache/images/styles/elevation/overview-2.png`

M2: Shadows applied at all levels

<!-- m3-spec:cell {"share":1} -->

![Diagram of 2 concentric squares without shadows. Instead, the inner square is at level and tonally darker than the outer square, which is at level 2.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmx566b2w-03.png?alt=media>) — 656×640, `just m3-spec-images styles/elevation` → `.m3-spec-cache/images/styles/elevation/overview-3.png`

M3: Using color instead of shadows to communicate elevation

<!-- /m3-spec:row -->

### All surfaces & components have elevation values

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Surfaces at different elevations do the following:

1. Allow surfaces to move in front of and behind other surfaces, such as content scrolling behind [app bars](../components/app-bars.md#overview)
2. Reflect spatial relationships, such as how a [FAB](../components/floating-action-button.md#overview)'s shadow indicates it's separate from a [card](../components/cards.md#overview) collection
3. Focus attention on the highest elevation, such as a [dialog](../components/dialogs.md#overview) temporarily appearing in front of other surfaces

<!-- m3-spec:cell {"share":2} -->

Video: 2 screens showing surfaces moving in front of and behind other surfaces, the shadow of a FAB, and a dialog appearing at the highest elevation. — 1352×1132, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwykjf69-GM3-Styles-Elevation-Overview-1-v01.mp4?alt=media>

Elevation can be depicted using shadows or other visual cues, such as surface fills with a tone difference

<!-- /m3-spec:row -->

#### Resting elevation (default)

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

All components have a default resting elevation. Avoid changing the default elevation of Material components.

<!-- m3-spec:cell {"share":2} -->

![A floating action button with a shadow.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwykcxkh-5.png?alt=media>) — 1352×512, `just m3-spec-images styles/elevation` → `.m3-spec-cache/images/styles/elevation/overview-4.png`

All components have a default elevation which should be used

<!-- /m3-spec:row -->

#### Changing elevation

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Components should change elevation in response to system events or user interaction, like hovering. This elevation change should be consistent across all similar elements.

For example, hovering a FAB temporarily increases the elevation by 1 level, from level 3 to level 4. All Material [buttons](../components/buttons.md#overview) increase elevation by 1 level when hovered.

<!-- m3-spec:cell {"share":2} -->

Video: FAB elevation from the top and side showing the button elevation changing from 5dp to 8dp on hover. — 1352×512, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwykkk4p-GM3-Styles-Elevation-Overview-2-v01.mp4?alt=media>

Hovering over a button increases its elevation to show user interaction

<!-- /m3-spec:row -->

## Applying elevation

Material 3’s elevation system is deliberately limited to just a handful of levels. This creative constraint means you need to make thoughtful decisions about your UI’s elevation story.

![Diagram showing the 5 elevation levels and their respective dp values.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmx54xj31-1.png?alt=media>) — 2048×600, `just m3-spec-images styles/elevation` → `.m3-spec-cache/images/styles/elevation/applying-elevation-1.png`

Material uses six levels of elevation, each with a corresponding dp value. These values are named for their relative distance above the UI’s surface: 0, +1, +2, +3, +4, and +5. An element’s resting state can be on levels 0 to +3, while levels +4 and +5 are reserved for user-interacted states such as hover and dragged.

### Depicting elevation

Elevation can be depicted using shadows or other visual cues, such as surface fills with a tone difference or scrims.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

To successfully depict elevation, a surface must show:

- Surface edges, contrasting the surface from its surroundings
- Overlap with other surfaces, either at rest or in motion
- Distance from other surfaces

<!-- m3-spec:cell {"share":2} -->

![3 images. The first shows a violet square overlapping a white square. The second shows 2 overlapping squares with the same color, but with shadows beneath the top square. The third shows a violet square overlapping a dark gray square.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmx54zfbv-2.png?alt=media>) — 1352×600, `just m3-spec-images styles/elevation` → `.m3-spec-cache/images/styles/elevation/applying-elevation-2.png`

1. Two overlapping surfaces with distinct tonal values
2. Two overlapping surfaces with the same tonal values separated via shadow
3. Two overlapping surfaces with the same tonal values separated via scrim

<!-- /m3-spec:row -->

#### Tonal difference

Tonal difference between surfaces helps to express the tactile quality of Material surfaces. It shows where one surface ends and another begins by separating different parts of a UI into identifiable components. For example, the edges of an [app bar](../components/app-bars.md#overview) show that it's separate from a [list](../components/lists.md#overview), communicating to a person that the list scrolls independently of the app bar.

By default, Material 3's surfaces use tonal difference to indicate separation. Other methods can be used to indicate edges, such as:

- Giving surfaces a drop shadow
- Placing a scrim behind a surface

![Elevation, scrim, and tonal differences used to indicate separation.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmkdnbs00-3.png?alt=media>) — 2048×874, `just m3-spec-images styles/elevation` → `.m3-spec-cache/images/styles/elevation/applying-elevation-3.png`

1. A FAB's elevation helps separate it from body content
2. A scrim appears below a modal to communicate importance
3. Tonal differences between a navigation bar and body content indicate separate surfaces

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

For interactive components, edges must create sufficient contrast between surfaces (by meeting or exceeding accessible contrast ratios) for them to be seen as separate from one another.

<!-- m3-spec:cell {"share":1} -->

![FAB separated from the surface beneath it using a shadow.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmkdohtwk-4_do.png?alt=media>) — 656×600, `just m3-spec-images styles/elevation` → `.m3-spec-cache/images/styles/elevation/applying-elevation-4.png`

**Do**

Ensure floating elements have sufficient contrast with surfaces beneath

<!-- m3-spec:cell {"share":1} -->

![FAB without shadows, insufficiently separated from the surface beneath it.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmkdoi8yi-5_dont.png?alt=media>) — 656×600, `just m3-spec-images styles/elevation` → `.m3-spec-cache/images/styles/elevation/applying-elevation-5.png`

**Don't**

Don't use colors with insufficient contrast. The relationship between surfaces must be clear.

<!-- /m3-spec:row -->

#### Surface color roles & elevation

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

You can pick from a range of surface and surface container color roles. These roles are not tied to elevation, and provide flexibility for defining containment areas.  
Any overlapping containment areas or components should have different color roles in order to visually communicate separation.  
[More on surface color roles](color/roles.md)

<!-- m3-spec:cell {"share":2} -->

![Diagram of email home screen with "1" indicating the list item background color and "2" indicating the navigation bar background color.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmkdoj7cu-6.png?alt=media>) — 1352×800, `just m3-spec-images styles/elevation` → `.m3-spec-cache/images/styles/elevation/applying-elevation-6.png`

1. Surface
2. Surface container

<!-- /m3-spec:row -->

### Shadows

Shadows can express the degree of elevation between surfaces in ways that other techniques can't.

Both a shadow’s size and amount of softness or diffusion express the degree of distance between two surfaces. For example, a surface with a shadow that's small and sharp indicates a surface’s close proximity to the surface behind it. Larger, softer shadows express more distance.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Podcast app with each show displayed as a card separated from the background using small dark shadows.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmx55axgg-7.png?alt=media>) — 1004×910, `just m3-spec-images styles/elevation` → `.m3-spec-cache/images/styles/elevation/applying-elevation-7.png`

Smaller, sharper shadows indicate a surface’s close proximity to the surface behind it

<!-- m3-spec:cell {"share":1} -->

![Podcast app with each show displayed as a card separated from the background using more fuzzy and diffused shadows.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmx55b275-8.png?alt=media>) — 1004×910, `just m3-spec-images styles/elevation` → `.m3-spec-cache/images/styles/elevation/applying-elevation-8.png`

Larger, softer shadows express more distance between a surface and the one behind it

<!-- /m3-spec:row -->

When it comes to applying shadows, less is more. The fewer levels in your UI, the more power they have to direct attention and action.

#### When to use visible shadows

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

##### Protect elements

When a background is patterned or visually busy, the hairline style might not provide sufficient protection. In these cases, use elevation to separate and emphasize elements such as [cards](../components/cards.md#overview), [chips](../components/chips.md#overview), or [buttons](../components/buttons.md#overview).

<!-- m3-spec:cell {"share":2} -->

![Buttons with shadows separating them from a background image.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmkdol9kk-9.png?alt=media>) — 1352×738, `just m3-spec-images styles/elevation` → `.m3-spec-cache/images/styles/elevation/applying-elevation-9.png`

Interactive elements are emphasized with elevation

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

##### Encourage interaction

Elements can temporarily lift on focus, selection, or another kind of interaction, like swipe. A raised element can also lower when a higher element appears.

<!-- m3-spec:cell {"share":2} -->

Video: Screen in an email app in which sliding over an email card allows you to delete it. — 1352×986, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwynmywr-GM3-Styles-Elevation-Applying_Elevation-1-v01.mp4?alt=media>

Elevation encourages interaction

<!-- /m3-spec:row -->

### Scrims

A scrim can bring focus to specific elements by increasing the visual contrast of a large layered surface. Use the scrim beneath elements like modals and expanded navigation menus.

Scrims use the scrim color role at an opacity of 32%.

![Large screen news app with a navigation rail separated from the body content by a scrim.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmx55dzip-11.png?alt=media>) — 2048×1040, `just m3-spec-images styles/elevation` → `.m3-spec-cache/images/styles/elevation/applying-elevation-10.png`

Scrims help bring focus to important elements like the navigation rail

## Tokens

### Tokens

Elevation levels can be implemented with tokens. Surface tint color is deprecated. Use elevation level tokens (0–5) instead. [Learn more about design tokens](../foundations/design-tokens.md#overview)

<!-- m3-spec:tokens {"type":"ELEVATION","componentId":"20543ce18892f7d9"} -->
Token values from tproc's store at release 2026-12-17_12-20-16, in the rendered context.

**Elevation** (`md.sys.elevation`)

| Token | Value |
| --- | --- |
| `md.sys.elevation.level0` | 0 |
| `md.sys.elevation.level1` | 1 |
| `md.sys.elevation.level2` | 3 |
| `md.sys.elevation.level3` | 6 |
| `md.sys.elevation.level4` | 8 |
| `md.sys.elevation.level5` | 12 |

Left out of this table, deprecated: `md.sys.elevation.surface-tint-color`.
<!-- /m3-spec:tokens -->

### Component elevation

Most components have a default elevation. Component elevation is only used to determine where the component sits in relation to other components, including when hovered or focused, which usually raises elevation by one level. Elevation has no shadow or value of its own by default.

| Resting level | Component | dp height |
| --- | --- | --- |
| 5 | (not assigned as resting level) | 12dp |
| 4 | (not assigned as resting level) | 8dp |
| 3 | Date pickers<br>Dialogs (modal)<br>Extended FAB<br>FAB<br>FAB menu (close button)<br>Search<br>Time pickers | 6dp |
| 2 | App bar (scrolled)<br>Menu<br>Navigation bar<br>Rich tooltip<br>Toolbar | 3dp |
| 1 | Banner<br>Bottom sheet (modal)<br>Button (elevated)<br>Card (elevated)<br>Chips (elevated)<br>Navigation drawer (modal)<br>Side sheet (modal) | 1dp |
| 0 | App bar (not scrolled)<br>Buttons (filled, tonal, outlined)<br>Button groups<br>Cards (filled, outlined)<br>Carousel<br>Chips<br>Dialog (full-screen)<br>Extended FAB (in navigation rail)<br>FAB (in navigation rail)<br>FAB menu (list items)<br>Icon buttons<br>List<br>Navigation rail<br>Segmented button<br>Side sheet (docked)<br>Slider<br>Split button<br>Tabs | 0dp |
