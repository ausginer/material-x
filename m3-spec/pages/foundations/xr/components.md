# XR components

This is a copy. The official page wins wherever this copy differs. Official pages:

- Overview: <https://m3.material.io/foundations/xr/components/overview>
- App bars: <https://m3.material.io/foundations/xr/components/app-bars>
- Dialogs: <https://m3.material.io/foundations/xr/components/dialogs>
- Nav bar: <https://m3.material.io/foundations/xr/components/nav-bar>
- Nav rail: <https://m3.material.io/foundations/xr/components/nav-rail>
- Toolbars: <https://m3.material.io/foundations/xr/components/toolbars>

Material Design 3 content by Google LLC, from the official pages above, under CC BY 4.0 (<https://creativecommons.org/licenses/by/4.0/>). Modified: converted to Markdown, without the site's chrome, images and baseline content, and with token values from tproc's store at its release ⟨2026-12-01_23-50-07⟩. This project isn't affiliated with, sponsored by or endorsed by Google. Page release 2026-12-17_12-20-16, pulled on 2026-12-30.

Learn how Material 3 Expressive components adapt to extended reality devices 

## Overview

- Leverage depth and space to create believable environments
- Design for comfort to minimize motion sickness and physical strain
- Map interactions, like gaze and gestures, to real-world expectations
- Group UI elements on floating spatial panels
- Provide feedback through spatial audio, haptics, and visual cues

Video: Animation showing a toolbar changing from 2D to 3D. — 2048×1200, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmoxffyh5-toolbars-xr-06%20(2).mp4?alt=media>

A toolbar’s behavior and placement changes from a 2D to a 3D experience

### Material XR components

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The following Material components are adapted for XR:

- [App bars](components.md#app-bars)
- [Dialogs](components.md#dialogs)
- [Navigation bar](components.md#nav-bar)
- [Navigation rail](components.md#nav-rail)
- [Toolbars](components.md#toolbars)

<!-- m3-spec:cell {"share":2} -->

![Side view of an XR dialog showcasing spatial elevation.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmoxgb0ta-06.png?alt=media>) — 4096×2400, `just m3-spec-images foundations/xr/components` → `.m3-spec-cache/images/foundations/xr/components/overview-1.png`

A dialog can be spatially elevated on the Z-axis above spatial panels

<!-- /m3-spec:row -->

## App bars

> **Note:** XR guidelines are primarily intended for designers. Find what’s implemented in code in the [design kit](https://www.figma.com/community/file/1035203688168086460).

Extended reality (XR) interfaces have special design requirements, like showing apps in 3D space. Material has an XR app bar with custom specs and guidance. See [XR developer documentation](https://developer.android.com/design/ui/xr/guides/foundations) for more details.

### Variants & configurations

There is one app bar [orbiter](https://developer.android.com/design/ui/xr/guides/spatial-ui#orbiters). It closely aligns with the [small app bar](../../components/app-bars.md#overview). It can be configured to be center-aligned or left-aligned.

![Center and left-aligned app bar orbiters.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmp5ntwab-01-3P.png?alt=media>) — 2048×900, `just m3-spec-images foundations/xr/components` → `.m3-spec-cache/images/foundations/xr/components/app-bars-1.png`

1. Center-aligned app bar
2. Left-aligned app bar

### Anatomy

![Diagrams of app bar orbiters identifying 4 internal elements.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmp5nuh2w-02-3P.png?alt=media>) — 2048×1000, `just m3-spec-images foundations/xr/components` → `.m3-spec-cache/images/foundations/xr/components/app-bars-2.png`

1. Container
2. Headline
3. Trailing icons
4. Leading icon

### Color & elevation

XR uses color to communicate the elevation of UI elements and orbiters. With [spatial elevation](https://developer.android.com/design/ui/xr/guides/spatial-ui#spatial-elevation), the app bar displays above the [spatial panel](https://developer.android.com/design/ui/xr/guides/spatial-ui#spatial-panels) on the Z-axis. Elevated app bars can use any of these color options:

![3 versions of app bar elevation color strategy.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmp5nuy7e-03-3P.png?alt=media>) — 2048×2402, `just m3-spec-images foundations/xr/components` → `.m3-spec-cache/images/foundations/xr/components/app-bars-3.png`

1. Surface container
2. Surface container high
3. Surface container highest

### Measurements

![Diagrams with measurements and padding for app bar orbiters.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmq7w2v1g-04-3P.png?alt=media>) — 2048×1080, `just m3-spec-images foundations/xr/components` → `.m3-spec-cache/images/foundations/xr/components/app-bars-4.png`

Measurements and padding for app bar orbiters

### Usage

An app bar can appear in an [orbiter](https://developer.android.com/design/ui/xr/guides/spatial-ui#orbiters) for a more immersive experience. Currently, this spatial capability is only available in [full space](https://developer.android.com/design/ui/xr/guides/foundations#modes). In [home space](https://developer.android.com/design/ui/xr/guides/foundations#modes), use a regular app bar on the same plane as the body content to mimic a 2D experience.

Video: Animation showing an app bar changing from 2D to 3D. — 4096×2400, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmowvrdts-XR_Top-App-Bar_Usage_01_IA_v03%20(1).mp4?alt=media>

An app bar’s behavior and placement changes from a 2D to a 3D experience

### Behavior

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Global context

When placed in global context, the orbiter is centered at the top of the app it controls.

It stays anchored to the app during layout or content changes.

This ensures navigation elements are always easy to find and use.

<!-- m3-spec:cell {"share":2} -->

Video: An app bar orbiter placed in global context. — 2704×2400, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmowvuyn4-XR_Top-App-Bar_Behavior_01_IA_v03%20(1).mp4?alt=media>

Global app bar orbiters should be centered and anchored to the top of the app

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Local context

When placed in local context, the orbiter is centered at the top of the spatial panel it controls.

It repositions in response to layout or content changes.

<!-- m3-spec:cell {"share":2} -->

Video: An app bar orbiter placed in local context. — 2704×2400, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmowvzhjn-XR_Top-App-Bar_Behavior_02_IA_v03%20(1).mp4?alt=media>

**Caution**

Local app bar orbiters should be centered and anchored to the top of the panel. However, this is less common, so make sure that it contains actions that only affect its anchored panel.

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Additional app bars

In most cases, apps should only have one app bar orbiter, placed in global context.

<!-- m3-spec:cell {"share":2} -->

Video: An app switches between 1 and 2 app bar orbiters. — 2704×2400, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmoww3e8a-XR_Top-App-Bar_Behavior_03_IA_v03%20(1).mp4?alt=media>

**Caution**

Limit the use of multiple app bars to rare cases when additional spatialization improves usability

<!-- /m3-spec:row -->

### Placement

#### Offset & inset positioning

In full space, an app bar orbiter can be positioned:

- Offset 20dp from the spatial panel
- Inset 12dp, overlapping spatial panel without obstructing content

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![App bar orbiter with offset positioning.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmowwbs16-09.png?alt=media>) — 1004×1200, `just m3-spec-images foundations/xr/components` → `.m3-spec-cache/images/foundations/xr/components/app-bars-5.png`

**Do**

An app bar orbiter with a 20dp offset creates visual separation from the spatial panel

<!-- m3-spec:cell {"share":1} -->

![App bar orbiter with inset positioning that obstructs content..](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmowwe02f-10.png?alt=media>) — 1004×1200, `just m3-spec-images foundations/xr/components` → `.m3-spec-cache/images/foundations/xr/components/app-bars-6.png`

**Don't**

Don’t overlap the app bar orbiter and spatial panel more than 12dp

<!-- /m3-spec:row -->

#### Horizontal alignment

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![An app bar orbiter placed within the bounds of its spatial panel.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmowwevxe-11.png?alt=media>) — 1004×1200, `just m3-spec-images foundations/xr/components` → `.m3-spec-cache/images/foundations/xr/components/app-bars-7.png`

**Do**

Always align the app bar orbiter within the bounds of nearby spatial panels

<!-- m3-spec:cell {"share":1} -->

![An app bar orbiter that extends beyond the width of its spatial panel.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmowwgpq6-12.png?alt=media>) — 1004×1200, `just m3-spec-images foundations/xr/components` → `.m3-spec-cache/images/foundations/xr/components/app-bars-8.png`

**Don't**

The app bar orbiter shouldn’t exceed the width of adjacent spatial panels

<!-- /m3-spec:row -->

#### Spatial panel alignment

By default, app bar orbiters are center-aligned to the spatial panel. Their width and placement can be adjusted to accommodate specific user needs, such as improved ergonomics or [right-to-left (RTL) languages](../layout/bidirectionality-rtl.md).

Video: App bar orbiter alignment options in relation to spatial panels: left, center, and right-aligned. — 4096×2400, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmowxpzvt-XR_Top-App-Bar_Spatial-pane-alignment_01_IA_v03%20(1).mp4?alt=media>

App bar orbiters can align to the center, left, or right of the spatial panel

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Width boundaries

An app bar orbiter’s width should adjust to stay in a person’s [field of view](https://developer.android.com/design/ui/xr/guides/spatial-ui#where-place).

This makes crucial navigation elements easy to find.

<!-- m3-spec:cell {"share":2} -->

![An app bar orbiter with a width that fits in a person’s field of view.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmowy6885-14.png?alt=media>) — 2712×2400, `just m3-spec-images foundations/xr/components` → `.m3-spec-cache/images/foundations/xr/components/app-bars-9.png`

**Do**

Adjust the width of the app bar orbiter to fit in a person’s field of view

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

It’s not recommended to increase the width of an app bar orbiter beyond a person’s natural [field of view](https://developer.android.com/design/ui/xr/guides/spatial-ui#where-place).

This creates a visual imbalance and makes it difficult to find navigation elements.

<!-- m3-spec:cell {"share":2} -->

![An app bar orbiter that exceeds the panel’s width and a person’s field of view.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmowy73ja-15.png?alt=media>) — 2704×2400, `just m3-spec-images foundations/xr/components` → `.m3-spec-cache/images/foundations/xr/components/app-bars-10.png`

**Don't**

Avoid expanding the app bar orbiter beyond the adjacent panel’s width and a person’s field of view

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Adaptable width

When placed in a local context, an app bar orbiter can expand to the width of its adjacent spatial panel.

Be sure the orbiter stays in a person’s field of view, and test for usability.

<!-- m3-spec:cell {"share":2} -->

Video: 2 app bar orbiters with the same width as their adjacent spatial panels. — 2704×2400, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp1yzz8i-XR_Top-App-Bar_Adaptable-width_01_IA_v03.mp4?alt=media>

**Caution**

Use caution before expanding the app bar’s width to match its spatial panel. The orbiter may not fit in a person’s primary field of view.

<!-- /m3-spec:row -->

### Accessibility considerations

[XR accessibility](design.md#accessibility) guidelines are still evolving. XR app bars should follow applicable Material [app bar accessibility standards](../../components/app-bars.md#accessibility).

## Dialogs

> **Note:** XR guidelines are primarily intended for designers. Find what’s implemented in code in the [design kit](https://www.figma.com/community/file/1035203688168086460).

Extended reality (XR) introduces spatial capabilities, such as using depth to make dialogs stand out from the background. Currently, [spatial dialogs](https://www.figma.com/community/file/1035203688168086460) are only available in [full space](https://developer.android.com/design/ui/xr/guides/foundations#modes). For [home space](https://developer.android.com/design/ui/xr/guides/foundations#modes), follow Material’s general [dialog guidance](../../components/dialogs.md#overview).

### Color & elevation

XR uses [color roles](../../styles/color/roles.md) to communicate the elevation of UI elements. Dialogs can use two color options: **surface container high** or **surface container highest**.

> **Note:** Color and elevation for spatial dialogs aren’t available in Jetpack Compose yet. These need to be customized manually.

![2 spatially elevated dialogs with surface-container-high and surface-container-highest color roles.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmp5rmvr7-01-3P.png?alt=media>) — 2048×1600, `just m3-spec-images foundations/xr/components` → `.m3-spec-cache/images/foundations/xr/components/dialogs-1.png`

1. Surface container high
2. Surface container highest

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

For effective visual hierarchy, a dialog should be the most prominent element.

Add a scrim behind a dialog to improve its visibility. Scrims prevent other content from being selected until the dialog action is complete.

<!-- m3-spec:cell {"share":2} -->

![Dialog with surface-container-highest color and a scrim.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmox7g5yi-02.png?alt=media>) — 3012×2400, `just m3-spec-images foundations/xr/components` → `.m3-spec-cache/images/foundations/xr/components/dialogs-2.png`

**Do**

Make sure a spatial dialog’s color is higher than all other UI elements, and use a scrim

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The dialog should have the highest elevation in the product.

For example, if the dialog is **surface container high**, don’t use **surface container highest** for any other elements.

<!-- m3-spec:cell {"share":2} -->

![Dialog with surface-container-high color and no scrim. An orbiter is at a higher elevation than the dialog.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmox7nrut-03.png?alt=media>) — 3012×2400, `just m3-spec-images foundations/xr/components` → `.m3-spec-cache/images/foundations/xr/components/dialogs-3.png`

**Don't**

If a dialog’s color is **surface container high**, don’t use **surface container highest** for any other element

<!-- /m3-spec:row -->

### Usage

Only use [basic dialogs](../../components/dialogs.md#guidelines) in XR. This keeps the required action in the person’s [field of view](https://developer.android.com/design/ui/xr/guides/spatial-ui#where-place).

![Basic dialog in XR.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmox7s3sr-04.png?alt=media>) — 4096×2400, `just m3-spec-images foundations/xr/components` → `.m3-spec-cache/images/foundations/xr/components/dialogs-4.png`

**Do**

A basic dialog elevated above an app in home space

![Full-screen dialog in XR.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmox7ytt7-05.png?alt=media>) — 4096×2400, `just m3-spec-images foundations/xr/components` → `.m3-spec-cache/images/foundations/xr/components/dialogs-5.png`

**Don't**

Avoid using full-screen dialogs in XR. Required actions could appear beyond a person’s field of view.

### Spatial dialogs

In [full space](https://developer.android.com/design/ui/xr/guides/foundations#modes), dialogs can be [elevated spatially](https://developer.android.com/design/ui/xr/guides/spatial-ui#spatial-elevation) via [overrides](https://developer.android.com/develop/xr/jetpack-xr-sdk/material-design#use-enablexrcomponentoverrides). This helps dialogs stand out from their background in XR.

![Side view of basic dialog showcasing spatial elevation.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmox83eps-06.png?alt=media>) — 4096×2400, `just m3-spec-images foundations/xr/components` → `.m3-spec-cache/images/foundations/xr/components/dialogs-6.png`

Side view of a basic dialog with spatial elevation in full space

### Behavior

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Effect

The spatial dialog should scale uniformly. It also fades in when appearing, and fades out when disappearing.

The dialog's scrim only fades in and out.

<!-- m3-spec:cell {"share":2} -->

Video: A direct view of a spatial dialog appearing and disappearing. — 3284×2400, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmox8cric-XR_Dialog_Behavior_01_IA_v02%20.mp4?alt=media>

Front view of a spatial dialog in motion in full space

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Movement

When activated, the spatial dialog rises from the app to the highest resting level on the Z-axis.

When the action is complete, it returns to a normal resting level.

The dialog's scrim stays at the app content level at all times.

To prevent motion sickness, use [standard easing](https://m3.material.io/styles/motion/easing-and-duration/tokens-specs#601d5552-a6e6-4d74-9886-ff8f24b9ec35) and [long duration](https://m3.material.io/styles/motion/easing-and-duration/tokens-specs#48bf653e-46f9-48f5-87e0-eaf8ea3fe716) motion tokens.

<!-- m3-spec:cell {"share":2} -->

Video: A spatial dialog elevating on the Z-axis, as seen from a side angle. — 3284×2400, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmox8drwx-XR_Dialog_Behavior_02_IA_v02%20.mp4?alt=media>

Side view of a spatial dialog in motion in full space

<!-- /m3-spec:row -->

### Placement

Consider factors like field of view, viewing distance, and possible interactions when deciding where to place dialogs in XR.  
A dialog’s placement can be adjusted to accommodate specific needs, such as improved ergonomics or [right-to-left (RTL) languages](../layout/bidirectionality-rtl.md).

#### Elevation: Highest resting level

Display spatial dialogs at the **highest resting level**. When setting the depth value of the highest resting level, make sure the elevated dialog is at a comfortable viewing distance from the person. [More on spatial elevation](https://developer.android.com/design/ui/xr/guides/spatial-ui#spatial-elevation)

Video: An animated side view of a dialog moving from the lowest to the highest resting level. — 4096×2400, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmox8ubbg-GM3_XR_Dialogs_Motion_Placement_01_IA_v03.mp4?alt=media>

A spatial dialog moves to the highest resting level in full space

#### Center spatial dialogs in field of view

Spatial dialogs should be centered in a person’s [field of view](https://developer.android.com/design/ui/xr/guides/spatial-ui#where-place). If the dialog **can’t** track head movements, position it in the center of the app’s content.

If the dialog **can** track head movements, configure it with a lazy follow behavior. This keeps the dialog anchored to the center of a person’s field of view until an action is taken.

Video: A dialog follows a person’s head movements, remaining centered in their field of view. — 4096×2400, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmox8yi7x-GM3_XR_Dialogs_Motion_Placement_02_IA_v05.mp4?alt=media>

A dialog in full space stays centered in a person’s field of view

### Accessibility considerations

[XR accessibility](design.md#accessibility) guidelines are still evolving. Spatial dialogs should follow applicable Material [dialog accessibility standards](../../components/dialogs.md#accessibility).

## Nav bar

> **Note:** XR guidelines are primarily intended for designers. Find what’s implemented in code in the [design kit](https://www.figma.com/community/file/1035203688168086460).

Extended reality (XR) interfaces have special design requirements, like showing apps in 3D space. Material has an XR navigation bar with custom specs and guidance. See [XR developer documentation](http://developer.android.com/design/ui/xr/guides/foundations) for more details.

### Anatomy

![Diagram of navigation bar orbiter identifying 7 internal elements of the component.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmp5rw7th-01-3P.png?alt=media>) — 2048×656, `just m3-spec-images foundations/xr/components` → `.m3-spec-cache/images/foundations/xr/components/nav-bar-1.png`

1. Container
2. Icon
3. Active indicator
4. Small badge (optional)
5. Large badge (optional)
6. Large badge label (optional)
7. Label text

### Color & elevation

On XR, color is used to highlight elevated UI elements and [orbiters](https://developer.android.com/design/ui/xr/guides/spatial-ui#orbiters). With [spatial elevation](https://developer.android.com/design/ui/xr/guides/spatial-ui#spatial-elevation), the navigation bar displays above the [spatial panel](https://developer.android.com/design/ui/xr/guides/spatial-ui#spatial-panels), on the Z-axis. Color communicates elevation on UI elements and orbiters. Elevated nav bars can use any of these color options:

![4 versions of elevation color strategy.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmp5rwtar-02-3P.png?alt=media>) — 2048×3027, `just m3-spec-images foundations/xr/components` → `.m3-spec-cache/images/foundations/xr/components/nav-bar-2.png`

1. Surface container
2. Surface container high
3. Surface container highest
4. Tertiary container

### Measurements

![Measurements and padding for navigation bar orbiter.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmp5rxeyw-03-3P.png?alt=media>) — 2048×656, `just m3-spec-images foundations/xr/components` → `.m3-spec-cache/images/foundations/xr/components/nav-bar-3.png`

Navigation bar orbiter padding and measurements

### Usage

In [full space](https://developer.android.com/design/ui/xr/guides/foundations#modes), a navigation bar can appear in an [orbiter](https://developer.android.com/design/ui/xr/guides/spatial-ui#orbiters) for a more immersive experience. Currently, spatial capabilities, such as orbiters, are only available in full space. In [home space](https://developer.android.com/design/ui/xr/guides/foundations#modes), use a regular navigation bar on the same plane as the body content to mimic a 2D experience.

Video: Interface showcasing navigation bar behavior and placement when transitioning from a 2D to 3D experience. — 2048×1200, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm4cj01s5-navbar_01.mp4?alt=media>

Navigation bar behavior and placement changing when going from a 2D to a 3D experience

### Behavior

#### Global context

When placed in global context, the navigation bar orbiter is centered at the bottom of the app it controls. It stays anchored to the app during layout or content changes. This ensures navigation elements are easy to find and use.

Video: A navigation bar orbiter placed in global context. — 2048×1200, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp0xfkl2-navbar_07.mp4?alt=media>

A navigation bar orbiter centered and anchored to the bottom of the app

#### Local context

When placed in local context, the navigation bar orbiter is centered at the bottom of the spatial panel it controls. It repositions in response to layout or content changes.

Video: A navigation bar orbiter placed in local context. — 4096×2400, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fma4aas8k-XR_Nav-Bar_Behavior_02_V02.mp4?alt=media>

**Caution**

Use caution before placing a navigation bar in local context. If it contains navigation elements that affect the overall app, a navigation bar orbiter should be placed in global context.

### Placement

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Navigation context

The position of the navigation bar orbiter should communicate its navigational context:

- Use **offset positioning** for global actions that affect the overall app experience
- Use **inset positioning** for local actions that are specific to a spatial panel

A navigation bar orbiter can either overlap or be positioned adjacent to spatial panels with a 20dp margin for visual separation.

<!-- m3-spec:cell {"share":2} -->

Video: Navigation bar orbiter offset and inset positioning. — 1352×1520, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmoxalxwd-navbar_02.mp4?alt=media>

Position the navigation bar orbiter to reflect context: offset for global actions, inset for spatial panel-specific actions

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Inset positioning

Don’t obstruct content. To ensure a balanced and uncluttered layout, a navigation bar orbiter should overlap spatial panels by 12dp and no more than half their height.

<!-- m3-spec:cell {"share":2} -->

Video: Navigation bar orbiter inset positioning beyond the 12dp recommendation. — 1352×1520, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmoxaokg7-navbar_04.mp4?alt=media>

**Don't**

Avoid overlapping an inset a navigation bar orbiter by more than half its height

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Horizontal alignment

The navigation bar orbiter placement shouldn't exceed the width of adjacent spatial panels.

<!-- m3-spec:cell {"share":2} -->

Video: Nav bar orbiter placement that exceeds the width of its spatial panel. — 1352×1520, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmoxaqxbc-navbar_05.mp4?alt=media>

**Don't**

The navigation bar orbiter shouldn’t exceed the width of the spatial panel

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Spatial panel alignment

A navigation bar orbiter should always be placed at the bottom of a spatial panel and within the immediate field of view (FOV).

Their placement can be adjusted to accommodate specific needs, such as improved ergonomics or [right-to-left (RTL) languages](../layout/bidirectionality-rtl.md).  
Avoid placing the navigation bar orbiter at the top of a spatial panel, as this area is typically reserved for app bar orbiters or other critical UI elements.

<!-- m3-spec:cell {"share":2} -->

Video: Nav bar orbiter incorrectly placed above a spatial panel. — 2596×2304, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmoxaupni-navbar_06.mp4?alt=media>

**Don't**

Don't position a navigation bar orbiter at the top of a spatial panel. Position it at the bottom in the field of view to maintain usability and minimize interaction effort.

<!-- /m3-spec:row -->

### Accessibility considerations

XR navigation bars should follow applicable Material [nav bar accessibility standards](../../components/navigation-bar.md#accessibility). [More on XR accessibility](design.md#accessibility)

## Nav rail

> **Note:** XR guidelines are primarily intended for designers. Find what’s implemented in code in the [design kit](https://www.figma.com/community/file/1035203688168086460).

Extended reality (XR) interfaces have special design requirements, like showing apps in 3D space. Material has an XR navigation rail with custom specs and guidance. See [XR developer documentation](http://developer.android.com/design/ui/xr/guides/foundations) for more details.

### Variants

There are two variants of navigation rail [orbiters](https://developer.android.com/design/ui/xr/guides/spatial-ui#orbiters): the contained FAB and spatialized FAB navigation rails.

![Navigation bar orbiters with a contained FAB and a spatialized FAB.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmp5sirou-01-3P.png?alt=media>) — 2048×1360, `just m3-spec-images foundations/xr/components` → `.m3-spec-cache/images/foundations/xr/components/nav-rail-1.png`

1. Contained FAB rail
2. Spatialized FAB rail

### Anatomy

![Diagram of navigation rail orbiter identifying 9 internal elements of the component.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmp5sjxq7-02-3P.png?alt=media>) — 2048×1360, `just m3-spec-images foundations/xr/components` → `.m3-spec-cache/images/foundations/xr/components/nav-rail-2.png`

1. Container
2. Active indicator
3. Large badge (optional)
4. Badge (optional)
5. Large badge label (optional)
6. Label text
7. Icon
8. Embedded or spatialized FAB (optional)
9. Menu icon (optional)

### Color & elevation

On XR, color is used to highlight elevated UI elements and orbiters. With [spatial elevation](https://developer.android.com/design/ui/xr/guides/spatial-ui#spatial-elevation), the navigation bar displays above the [spatial panel](https://developer.android.com/design/ui/xr/guides/spatial-ui#spatial-panels), on the Z-axis. Color communicates elevation on UI elements and orbiters. Elevated nav rails can use any of these color options:

![4 versions of elevation color strategy.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmp5smtp2-03-3P.png?alt=media>) — 2048×2720, `just m3-spec-images foundations/xr/components` → `.m3-spec-cache/images/foundations/xr/components/nav-rail-3.png`

1. Surface container with tertiary FAB
2. Surface container high with tertiary fixed dim FAB
3. Surface container highest with tertiary fixed dim FAB
4. Tertiary container with primary FAB

### Measurements

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Measurements and padding for navigation rail orbiter with contained FAB.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmp5sl333-04-3P.png?alt=media>) — 1004×1260, `just m3-spec-images foundations/xr/components` → `.m3-spec-cache/images/foundations/xr/components/nav-rail-4.png`

Navigation rail orbiter padding and measurements with contained FAB

<!-- m3-spec:cell {"share":1} -->

![Measurements and padding for navigation rail orbiter with spatialized FAB.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmp5slo7l-05-3P.png?alt=media>) — 1004×1260, `just m3-spec-images foundations/xr/components` → `.m3-spec-cache/images/foundations/xr/components/nav-rail-5.png`

Navigation rail orbiter padding and measurements with spatialized FAB

<!-- /m3-spec:row -->

### Usage

In [full space](https://developer.android.com/design/ui/xr/guides/foundations#modes), a navigation rail can appear in an orbiter for a more immersive experience. Currently, spatial capabilities, such as [orbiters](https://developer.android.com/design/ui/xr/guides/spatial-ui#orbiters), are only available in full space. In [home space](https://developer.android.com/design/ui/xr/guides/foundations#modes), use a regular navigation rail on the same plane as the body content to mimic a 2D experience.

Video: Interface showcasing navigation rail behavior and placement when transitioning from a 2D to 3D experience. — 2048×1200, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmoxcb5no-navrail_01.mp4?alt=media>

Navigation rail orbiter behavior and placement changing when going from a 2D to a 3D experience

### Behavior

#### Global context

Intended for global navigation, a nav rail orbiter should be centered along the left or right edge of the app it controls. It stays anchored to the app during layout or content changes to ensure controls are easy to find.

Video: A navigation rail orbiter placed in global context. — size not given, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fma4acdxe-XR_Nav-Rail_Behavior_01_V02.mp4?alt=media>

**Do**

A navigation rail orbiter should be placed in global context, centered and anchored to the left or right of the app

#### Local context

Don’t place a navigation rail orbiter in local context or [between spatial panels](components.md#nav-rail). Local placement can make controls hard to find. Nav rails are designed for app-level navigation, so should only use the global context.

Video: A navigation rail orbiter placed in local context. — 4096×2400, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fma4acsak-XR_Nav-Rail_Behavior_02_V02.mp4?alt=media>

**Don't**

Avoid placing a navigation rail orbiter in local context. It can be hard to find if placed between two spatial panels.

### Placement

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Navigation context

The position of the navigation rail orbiter should communicate its navigational context:

- Use [**offset positioning**](https://developer.android.com/design/ui/xr/guides/spatial-ui#orbiters) for global actions that affect the overall app experience
- Use [**inset positioning**](https://developer.android.com/design/ui/xr/guides/spatial-ui#orbiters) for local actions that are specific to a spatial panel

A navigation rail orbiter can either overlap or be positioned adjacent to spatial panels with a 20dp margin for visual separation.

<!-- m3-spec:cell {"share":2} -->

Video: Navigation rail orbiter offset and inset positioning. — 1352×1520, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmoxck8bj-navrail_02.mp4?alt=media>

Position the navigation rail orbiter to reflect context: offset for global actions, inset for spatial panel-specific actions

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Inset positioning

Don’t obstruct content. To ensure a balanced and uncluttered layout, a navigation rail orbiter should overlap spatial panels by 12dp and no more than half their width.

<!-- m3-spec:cell {"share":2} -->

Video: Nav rail orbiter overlapping content by more than half its width. — 1352×1520, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmoxcmy1y-navrail_03.mp4?alt=media>

**Don't**

Avoid overlapping an inset navigation rail orbiter by more than half its width

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Vertical alignment

A navigation rail orbiter can be aligned to the top, middle, or center of spatialized panels, providing different levels of visual prominence and accessibility.  
Align the navigation rail orbiter based on the specific design and user experience goals for the application.

<!-- m3-spec:cell {"share":2} -->

Video: Nav rail orbiter positioning moving from the top, to middle, to center of spatialized panels. — 1352×1720, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmoxcqi3i-navrail_04.mp4?alt=media>

Align the navigation rail orbiter at the top or center of spatialized panels

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The navigation rail orbiter placement shouldn't exceed the height of adjacent spatial panels.

<!-- m3-spec:cell {"share":2} -->

Video: A nav rail orbiter positioning above its spatial panel. — 1352×1520, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmoxd1s5j-navrail_05.mp4?alt=media>

**Don't**

The navigation rail orbiter shouldn’t exceed the height of the spatial panel

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Spatial panel alignment

Avoid placing a navigation rail orbiter between spatial panels. This negatively affects the interface structure.

Navigation rail placement can be adjusted to accommodate specific needs, such as improved ergonomics or [right-to-left (RTL) languages](../layout/bidirectionality-rtl.md).  
For layouts that span more than two spatial panels, consider using a [navigation bar orbiter](components.md#nav-bar).

<!-- m3-spec:cell {"share":2} -->

Video: A nav rail orbiter incorrectly positioned between spatial panels. — 2596×2304, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmoxdaai7-navrail_06.mp4?alt=media>

**Don't**

Don't place a navigation rail orbiter between spatial panels

<!-- /m3-spec:row -->

### Spatialized FAB

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

There are two variants of navigation rail orbiters with different FAB treatments:

- **Contained FAB rail:** A contained FAB within the rail. This offers a compact and familiar layout.
- **Spatialized FAB rail:** The FAB becomes an orbiter of its own and is placed outside the navigation rail orbiter. Use this for higher emphasis and a distinct spatial effect.

Use the spatialized FAB rail to emphasize key actions and leverage XR hierarchy. Use the contained FAB rail to be more subtle, and align the experience with the baseline navigation bar.

<!-- m3-spec:cell {"share":2} -->

Video: Interface showing the difference between a navigation rail orbiter with a contained FAB and spatialized FAB. — 1352×1720, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmoxd8z8l-navrail_07.mp4?alt=media>

Choose between a navigation rail orbiter with a contained FAB or a spatialized FAB

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

To maintain visual association, place the spatialized FAB in close proximity to the navigation rail orbiter. Material recommends a 20dp margin.  
The spatialized FAB can be placed above or below the navigation rail orbiter.

<!-- m3-spec:cell {"share":2} -->

Video: Spatialized FAB positioned close to the navigation rail orbiter. — 1352×1720, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmoxdgsuy-navrail_08.mp4?alt=media>

Position the spatialized FAB close to the navigation rail orbiter

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

While the spatialized FAB and navigation rail orbiter are typically positioned together, their placement is adaptable.

<!-- m3-spec:cell {"share":2} -->

Video: Spatialized FAB positioned with excessive spacing between itself and the navigation rail orbiter. — 1352×1720, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm4cn0kcj-navrail_09.mp4?alt=media>

**Caution**

Use caution when positioning spatialized FABs. Keep them within the height of adjacent spatial panels

<!-- /m3-spec:row -->

### Accessibility considerations

[XR accessibility](design.md#accessibility) guidelines are still evolving. XR navigation rails should follow applicable Material [nav rail accessibility standards](../../components/navigation-rail.md#accessibility).

## Toolbars

> **Note:** XR guidelines are primarily intended for designers. Find what’s implemented in code in the [design kit](https://www.figma.com/community/file/1035203688168086460).

Extended reality (XR) interfaces have special design requirements, like showing apps in 3D space. Material has an XR toolbar with custom specs and guidance. Read [XR developer documentation](https://developer.android.com/design/ui/xr/guides/foundations) for more details.

### Variants

There is one toolbar [orbiter](https://developer.android.com/design/ui/xr/guides/spatial-ui#orbiters). It closely aligns with the [floating toolbar](../../components/toolbars.md#overview). It can be configured to be horizontal or vertical. [Go to XR toolbar API reference](https://developer.android.com/reference/kotlin/androidx/xr/compose/material3/package-summary#HorizontalFloatingToolbar(kotlin.Boolean,androidx.compose.ui.Modifier,androidx.compose.material3.FloatingToolbarColors,androidx.compose.foundation.layout.PaddingValues,androidx.compose.material3.FloatingToolbarScrollBehavior,kotlin.Function1,kotlin.Function1,kotlin.Function1))

![Horizontal and vertical toolbar orbiters.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmp5sscqe-01-1P.png?alt=media>) — 2048×796, `just m3-spec-images foundations/xr/components` → `.m3-spec-cache/images/foundations/xr/components/toolbars-1.png`

1. Horizontal floating toolbar
2. Vertical floating toolbar

### Anatomy

![2 elements of a toolbar orbiter: container and placed components.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmp5stimq-02-1P.png?alt=media>) — 2048×860, `just m3-spec-images foundations/xr/components` → `.m3-spec-cache/images/foundations/xr/components/toolbars-2.png`

1. Container
2. Placed components

### Color & elevation

XR uses color to communicate the elevation of UI elements and orbiters. With [spatial elevation](https://developer.android.com/design/ui/xr/guides/spatial-ui#spatial-elevation), the toolbar displays above the [spatial panel](https://developer.android.com/design/ui/xr/guides/spatial-ui#spatial-panels) on the Z-axis. Elevated toolbars can use any of these color options:

![4 versions of toolbar elevation color strategy.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmp5sum97-03-1P.png?alt=media>) — 2048×2010, `just m3-spec-images foundations/xr/components` → `.m3-spec-cache/images/foundations/xr/components/toolbars-3.png`

1. Surface container
2. Surface container high
3. Surface container highest
4. Tertiary container

### Measurements

![Diagram with measurements for toolbar orbiters.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmp5svaqo-04-1P.png?alt=media>) — 2048×600, `just m3-spec-images foundations/xr/components` → `.m3-spec-cache/images/foundations/xr/components/toolbars-4.png`

Measurements for toolbar orbiters

![Diagram with 12dp padding for toolbar orbiters.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmp5sw649-05-1P.png?alt=media>) — 2048×600, `just m3-spec-images foundations/xr/components` → `.m3-spec-cache/images/foundations/xr/components/toolbars-5.png`

Padding for toolbar orbiters

### Usage

A toolbar can appear in an [orbiter](https://developer.android.com/design/ui/xr/guides/spatial-ui#orbiters) for a more immersive experience. Currently, this spatial capability is only available in [full space](https://developer.android.com/design/ui/xr/guides/foundations#modes). In [home space](https://developer.android.com/design/ui/xr/guides/foundations#modes), use a regular toolbar on the same plane as the body content to mimic a 2D experience.

Video: Animation showing a toolbar changing from 2D to 3D. — 2048×1200, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmoxe8vd0-toolbars-xr-06%20(1).mp4?alt=media>

A toolbar’s behavior and placement changes from a 2D to a 3D experience

### Behavior

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Local context (recommended)

When placed in local context, the toolbar orbiter is centered at the bottom of the spatial panel it controls.

It repositions in response to layout or content changes.

<!-- m3-spec:cell {"share":2} -->

Video: A toolbar orbiter placed in local context. — 1352×1200, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp0wl8ix-toolbars-xr-07.mp4?alt=media>

In most cases, toolbars should be placed in local context. The orbiter is centered and anchored to the bottom of the panel it controls.

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Global context

When placed in global context, the toolbar orbiter is centered at the bottom of the app.

It stays anchored to the app during layout or content changes.

<!-- m3-spec:cell {"share":2} -->

Video: A toolbar orbiter placed in global context. — 1352×1200, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp0woole-toolbars-xr-08.mp4?alt=media>

**Caution**

In global context, toolbar orbiters are centered and anchored to the bottom of the app. This use case is less common, as toolbars usually contain actions that control a specific panel.

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Expand & collapse

Toolbar orbiters with more than five items can expand and collapse to reveal or hide additional content.

When a toolbar orbiter expands, it stays within the bounds of the adjacent spatial panel.

Alternatively, more complex toolbars can be split into multiple toolbars.

<!-- m3-spec:cell {"share":2} -->

Video: A spatial panel with a Google document has a toolbar orbiter that expands from 5 to 10 items. — 1352×1200, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp0wrkvj-toolbars-xr-09.mp4?alt=media>

Toolbar orbiters can expand to reveal additional content, but should stay within the bounds of the adjacent spatial panel

<!-- /m3-spec:row -->

#### Additional toolbars

In some cases, full space apps can have more than one toolbar orbiter, placed in either global or local context.

Video: An app switches between 1 and 2 toolbar orbiters. — 2048×1200, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp0wtnt4-toolbars-xr-10.mp4?alt=media>

**Caution**

Limit the use of multiple toolbars to rare cases when additional spatialization improves usability

### Placement

#### Offset & inset positioning

In full space, a toolbar orbiter can be positioned adjacent to or overlap a spatial panel.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Toolbar orbiter with offset positioning.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmoxer5rt-11-do.png?alt=media>) — 1004×1200, `just m3-spec-images foundations/xr/components` → `.m3-spec-cache/images/foundations/xr/components/toolbars-6.png`

**Do**

The recommended toolbar orbiter position from the spatial panel is:

- Offset by 20dp or
- Inset by 12dp

<!-- m3-spec:cell {"share":1} -->

![Toolbar orbiter with inset positioning above 12dp that obstructs content on the spatial panel.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmoxetpx5-12-don't.png?alt=media>) — 1004×1200, `just m3-spec-images foundations/xr/components` → `.m3-spec-cache/images/foundations/xr/components/toolbars-7.png`

**Don't**

To prevent content obstruction, don’t overlap the toolbar orbiter and spatial panel above 12dp

<!-- /m3-spec:row -->

#### Horizontal alignment

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![A horizontal toolbar orbiter placed within the bounds of its spatial panel.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmoxewjln-13-do.png?alt=media>) — 1004×1200, `just m3-spec-images foundations/xr/components` → `.m3-spec-cache/images/foundations/xr/components/toolbars-8.png`

**Do**

Always align the toolbar orbiter within the horizontal bounds of nearby spatial panels

<!-- m3-spec:cell {"share":1} -->

![A horizontal toolbar orbiter that extends beyond the width of its spatial panel.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmoxeyben-14-don't.png?alt=media>) — 1004×1200, `just m3-spec-images foundations/xr/components` → `.m3-spec-cache/images/foundations/xr/components/toolbars-9.png`

**Don't**

The toolbar orbiter shouldn’t exceed the width of adjacent spatial panels

<!-- /m3-spec:row -->

#### Vertical alignment

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![A vertical toolbar orbiter placed within the bounds of its spatial panel.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmoxf0mbw-15-do.png?alt=media>) — 1004×1200, `just m3-spec-images foundations/xr/components` → `.m3-spec-cache/images/foundations/xr/components/toolbars-10.png`

**Do**

Always align the toolbar orbiter within the vertical bounds of nearby spatial panels

<!-- m3-spec:cell {"share":1} -->

![A vertical toolbar orbiter that extends beyond the height of its spatial panel.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmemfyo8f-16-don't.png?alt=media>) — size not given, `just m3-spec-images foundations/xr/components` → `.m3-spec-cache/images/foundations/xr/components/toolbars-11.png`

**Don't**

The toolbar orbiter shouldn’t exceed the height of adjacent spatial panels

<!-- /m3-spec:row -->

#### Spatial panel alignment

By default, toolbar orbiters are center-aligned to the spatial panel. Their placement can be adjusted to accommodate specific user needs, such as improved ergonomics or [right-to-left (RTL) languages](../layout/bidirectionality-rtl.md).

![Toolbar orbiter alignment options in relation to spatial panels.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmemfvpq3-17.png?alt=media>) — size not given, `just m3-spec-images foundations/xr/components` → `.m3-spec-cache/images/foundations/xr/components/toolbars-12.png`

Depending on the configuration (horizontal or vertical) of the toolbar orbiter, it can align to the center, left, right, top, or bottom of a spatial panel

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Avoid placing a vertical toolbar orbiter between spatial panels.  
This negatively affects the interface structure and can make it difficult to find.

<!-- m3-spec:cell {"share":2} -->

![A vertical toolbar orbiter is placed between 2 spatial panels.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmemfx943-18-don't.png?alt=media>) — size not given, `just m3-spec-images foundations/xr/components` → `.m3-spec-cache/images/foundations/xr/components/toolbars-13.png`

**Don't**

Don't place a vertical toolbar orbiter between spatial panels

<!-- /m3-spec:row -->

### Accessibility considerations

[XR accessibility](design.md#accessibility) guidelines are still evolving. XR toolbars should follow applicable Material [toolbar accessibility standards](../../components/toolbars.md#accessibility).
