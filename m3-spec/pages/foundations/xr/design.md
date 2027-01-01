# Design for immersive XR

This is a copy. The official page wins wherever this copy differs. Official pages:

- Overview: <https://m3.material.io/foundations/xr/design/overview>
- Interaction: <https://m3.material.io/foundations/xr/design/interaction>
- Layout: <https://m3.material.io/foundations/xr/design/layout>
- Accessibility: <https://m3.material.io/foundations/xr/design/accessibility>

Material Design 3 content by Google LLC, from the official pages above, under CC BY 4.0 (<https://creativecommons.org/licenses/by/4.0/>). Modified: converted to Markdown, without the site's chrome, images and baseline content, and with token values from tproc's store at its release ⟨2026-12-17_12-20-16⟩. This project isn't affiliated with, sponsored by or endorsed by Google. Page release 2026-12-17_12-20-16, pulled on 2026-12-30.

Resources and guidance for immersive extended reality (XR) devices

## Overview

- Use depth and expanded space to create believable environments
- Map interactions, like gaze and gestures, to real-world expectations
- Group UI elements on floating [spatial panels](https://developer.android.com/design/ui/xr/guides/spatial-ui#spatial-panels)
- Design for comfort to minimize motion sickness and physical strain
- Provide feedback through spatial audio, haptics, and visual cues

Video: 3 XR apps float in a physical room. The view switches to 1 immersive app. — 1920×1080, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmowi4zcr-Full-Space.mp4?alt=media>

In home space, an XR app can run side by side with other apps, with the real world in the background. In full space, the XR app takes center stage with immersive, spatial capabilities.

### Resources & availability

| **Type** | **Resource** | **Status** |
| --- | --- | --- |
| Design | [M3 Design Kit](https://www.figma.com/community/file/1035203688168086460) (Figma) | Available |
|   | [Android XR immersive design guidelines](https://developer.android.com/design/ui/xr/guides/get-started) | Available |
|   | [Design for AI glasses](https://developer.android.com/design/ui/ai-glasses) | Available |
| Implementation | [Build for Android XR](https://developer.android.com/develop/xr/get-started) | Available |
|   | [Jetpack XR SDK](https://developer.android.com/develop/xr/jetpack-xr-sdk) | Available |
|   | [Material Design for XR API reference](https://developer.android.com/jetpack/androidx/releases/xr-compose-material3) | Available |

### Principles

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Use familiar patterns

Material components like buttons and menus help people navigate spatial apps with confidence.

<!-- m3-spec:cell {"share":1} -->

![A button opens to show a 3D Material menu.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmoxbsbzn-Spatialize_Components_10.gif?alt=media>) — 1600×1600, `just m3-spec-images foundations/xr/design` → `.m3-spec-cache/images/foundations/xr/design/overview-1.gif`

In XR, a Material menu uses elevation to appear in 3D

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Prioritize comfort

Place content in the center of a person’s field of view, and design for different body positions, such as seated, standing, and reclined.

<!-- m3-spec:cell {"share":1} -->

![A person sitting in a chair in an immersive XR environment, with lines marking their field of view.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmowiikrm-03.png?alt=media>) — 1352×760, `just m3-spec-images foundations/xr/design` → `.m3-spec-cache/images/foundations/xr/design/overview-2.png`

Positioning content in a person’s field of view keeps the UI visible and minimizes the need for excessive head or body movement

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Embrace depth

Use elevation and 3D models to add volume, create a sense of realism, and spatial understanding.

<!-- m3-spec:cell {"share":1} -->

![A person stands in front of an XR app with 3 curved panels and a 3D shark.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmowilveb-04.png?alt=media>) — 1352×760, `just m3-spec-images foundations/xr/design` → `.m3-spec-cache/images/foundations/xr/design/overview-3.png`

3D models can be viewed from all angles and moved with natural interactions

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Design for accessibility

Design apps to work with system-level assistive technologies like screen readers, voice commands, and text resizing. Provide large target sizes, support multimodal inputs, and ensure text is legible against any background.

<!-- m3-spec:cell {"share":1} -->

![1 XR settings icon button with labeled target size and offset. 1 microphone icon button with a visible cursor.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmowin62l-05.png?alt=media>) — 1004×600, `just m3-spec-images foundations/xr/design` → `.m3-spec-cache/images/foundations/xr/design/overview-4.png`

In XR, icon buttons should have a 56dp target size and 4dp offset

<!-- /m3-spec:row -->

### Material XR components

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The following Material components are adapted for XR:

- [App bars](components.md#app-bars)
- [Dialogs](components.md#dialogs)
- [Navigation bar](components.md#nav-bar)
- [Navigation rail](components.md#nav-rail)
- [Toolbars](components.md#toolbars)

<!-- m3-spec:cell {"share":1} -->

Video: Animation showing a toolbar changing from 2D to 3D. — 2048×1200, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmowj1x1f-toolbars-xr-06.mp4?alt=media>

A toolbar’s behavior and placement changes from a 2D to a 3D experience

<!-- /m3-spec:row -->

### XR terms

- [3D models](https://developer.android.com/design/ui/xr/guides/3d-content): Digital objects rendered with depth and volume
- [Field of view](https://developer.android.com/design/ui/xr/guides/spatial-ui#where-place): The area a person can see without turning their head
- [Full space](https://developer.android.com/design/ui/xr/guides/foundations#modes): Android XR’s immersive mode that supports spatial components
- [Home space](https://developer.android.com/design/ui/xr/guides/foundations#modes): Compatible with mobile and large screen apps, but doesn’t support spatial components
- [Orbiters](https://developer.android.com/design/ui/xr/guides/spatial-ui#orbiters): Floating elements that control the content within spatial panels, full space only
- [Passthrough](https://developer.android.com/design/ui/xr/guides/foundations#give-users): A blended reality where an XR device displays multiple large apps and the user’s physical environment
- [Spatial elevation](https://developer.android.com/design/ui/xr/guides/spatial-ui#spatial-elevation): Displays a component above an app on the Z-axis
- [Spatial environments](https://developer.android.com/design/ui/xr/guides/environments): The 360° 3D virtual worlds people see in an immersive app
- [Spatial panels](https://developer.android.com/design/ui/xr/guides/spatial-ui#spatial-panels): A container for UI elements, interactive components, and immersive content, full space only

## Interaction

XR interactions should be flexible, comfortable, and intuitive. People expect to interact with digital objects just like they do with physical ones.

Video: XR Google Maps switches from a floating 2D map to a 3D aerial city view, followed by a hand-gesture navigated restaurant tour. — 2560×1440, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmowkhgek-content-maps.mp4?alt=media>

A person should be able to switch between hands, eyes, voice, or controllers depending on their posture and preference

### Natural interactions

Natural interactions like gestures allow people to navigate, select, and move content using their hands. Gestures should be:

- Easy to learn
- Follow familiar patterns, such as press, pinch, and swipe on mobile
- Comfortable to use repeatedly

Support one-handed interactions for essential actions. Don’t require large, repetitive arm movements, as they can cause fatigue.

[More on Android XR gestures](https://developer.android.com/design/ui/xr/guides/foundations#understanding-system)

Video: A person uses their hand to hover on and switch between 3 spatial panels. — 3840×2160, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmowkzvav-xr-interaction-02.mp4?alt=media>

A person can select items by pinching with the index finger and thumb

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### System navigation

People should be able to open a navigation menu anywhere, anytime.

On Android XR, the system-level navigation menu includes:

- Go back: Operates the same as the [back gesture](https://developer.android.com/guide/components/activities/tasks-and-back-stack) on Android phones
- Launcher: Goes to the home screen
- Recents: People can open, close, and switch apps

<!-- m3-spec:cell {"share":1} -->

Video: An animated hand moves its palm up, and pinches the index finger and thumb to open the navigation menu. — 1920×1080, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmowwbqda-xr-interaction-03.mp4?alt=media>

A navigation menu should always be available using a simple gesture, so people don’t get lost

<!-- /m3-spec:row -->

### Multimodal inputs

XR apps should support flexible, multimodal inputs, such as hand and eye tracking, voice, keyboard and mouse, and controllers.

[More on Android XR multimodal inputs](https://developer.android.com/design/ui/xr/guides/foundations#design-multimodal)

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Hand & eye tracking

Tracking allows people to interact with the virtual world without a controller.

Hand tracking

- Direct: People can touch, grab, or push virtual objects in arm's reach
- Ray-based: A ray, like a laser pointer, extends from the hand to target distant items, then a pinch selects it

Eye tracking

- Enables gaze and dwell interactions
- Looking at an object triggers a hover state

<!-- m3-spec:cell {"share":1} -->

Video: A person uses ray-based hand tracking to move a 3D globe from a table to a credenza. When selected, a highlighted box appears under the globe. — 1600×900, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmowojjby-Spatialize_3D-Content_5%20(2).mp4?alt=media>

Distant elements can be moved using hand and eye tracking

<!-- /m3-spec:row -->

#### Voice, keyboard, mouse, & controller inputs

XR apps should also support voice and physical inputs including:

- Voice for hands-free text entry on virtual keyboards
- Voice commands for common actions like **Open Settings** or **Go back**
- Mouse & keyboard inputs for precision and text-heavy workflows
- Six degrees of freedom (6DoF) controllers for gaming or complex 3D manipulation

### Motion

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

In XR, motion sickness can happen when visual cues disconnect from the inner ear's sense of balance.

To keep people comfortable:

- Use [standard easing](https://m3.material.io/styles/motion/easing-and-duration/tokens-specs#601d5552-a6e6-4d74-9886-ff8f24b9ec35) and [long duration](https://m3.material.io/styles/motion/easing-and-duration/tokens-specs#48bf653e-46f9-48f5-87e0-eaf8ea3fe716) motion tokens
- Maintain a stable horizon line
- Limit continuous motion. To switch locations, use teleportation or instant jump instead.
- Use tunnel vision or vignetting to reduce the field of view while in motion

<!-- m3-spec:cell {"share":1} -->

Video: A person walking in a spatial environment, with a steady visual horizon. — 1920×1080, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmowqbjui-xr-accessibility-01.mp4?alt=media>

**Caution**

Limit use of continuous motion. If required, keep the horizon line stable.

<!-- /m3-spec:row -->

### Feedback

Since virtual objects lack physical resistance, use visual, audio, and sensory feedback to confirm interactions.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Visual cues

Use hover icons, focus indicators, ripples, text labels, and elevation changes to show an object’s interaction [state](../interaction/states.md#overview).

To indicate an item is targeted, use [spatial elevation](https://developer.android.com/design/ui/xr/guides/spatial-ui#spatial-elevation) or a highlight state.

<!-- m3-spec:cell {"share":1} -->

Video: When a person uses hand tracking to target a 3D model, a focus indicator appears. — 1600×900, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmowqhvfh-Spatialize_3D-Content_3%20(1).mp4?alt=media>

Use visual clues to show when a spatial element is hovered, focused, or selected

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Spatial audio

Sound emitters can be positioned in 3D space and provide audio confirmation of an action. For example, add a **click** sound when a button is pressed.

<!-- m3-spec:cell {"share":1} -->

Video: As sound emits from 1 of 4 spheres, a person looks toward the active sphere. — 1920×1080, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmowqk798-spatial%20audio.mp4?alt=media>

Spatial audio can help signify where a person should look or that an action was taken

<!-- /m3-spec:row -->

#### Haptics

For controllers, allow people to turn vibration on or off to simulate the feel of touching or grabbing an object.

## Layout

In XR, a layout extends beyond the screen into the physical world. Spatial panels, 3D models, and an immersive environment can be arranged anywhere on an infinite canvas.

Unlike mobile layouts which are constrained by screen edges, XR layouts must account for:

- Depth on the Z-axis
- Viewing distance
- A person's field of view

[More on Android XR layouts](https://developer.android.com/design/ui/xr/guides/spatial-ui)

Video: A video of a family plays against an immersive, mountainous background. — 2560×1440, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmowquax6-XR%20Headsets.mp4?alt=media>

An XR headset display can fully occlude the real world. This allows for complete immersion, with the physical environment replaced by a virtual one.

### XR layout basics

The fundamental building block of an Android XR app is the spatial panel. Panels serve as containers for UI elements and can be spatially elevated alongside [orbiters](https://developer.android.com/design/ui/xr/guides/spatial-ui#orbiters), 3D models, and environments.

> **Note:** Spatial panels are available in [full space](https://developer.android.com/design/ui/xr/guides/foundations#modes) only. They aren't currently available in [home space](https://developer.android.com/design/ui/xr/guides/foundations#modes).

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Spatial panels

In full space, [spatial panels](https://developer.android.com/design/ui/xr/guides/spatial-ui#spatial-panels) are flexible canvases that can contain UI elements, media, and spatial video.

They often serve as the anchor for 3D models and orbiters.

<!-- m3-spec:cell {"share":1} -->

Video: An XR app with 1 large spatial panel, and 3 orbiters with UI elements and photos. — 3000×1940, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmowrcjbe-developer.android.com_hero%20(2).mp4?alt=media>

Navigation UI can float in orbiters outside of a spatial panel

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

##### Size & position

Full space supports panel placement in both passthrough and virtual environments.

By default, spatial panels launch:

- Size: 1024x720dp
- 1.75 meters away from a person
- With 32dp rounded corners

In full space, panels have no minimum size. The maximum panel size is 2560x1800dp.  
When people switch from full space to home space, spatial panels usually stay in the same predictable position.

<!-- m3-spec:cell {"share":1} -->

![A visualization of a spatial panel 1.75 meters from a person.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmowrftn5-03%20-%20option%20b.png?alt=media>) — 1398×786, `just m3-spec-images foundations/xr/design` → `.m3-spec-cache/images/foundations/xr/design/layout-1.png`

At a 1.75 meter launch distance, a spatial panel's size is 1024x720dp

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![A diagram of a person looking at a spatial panel 5 degrees below eye level.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmowrhano-04.png?alt=media>) — 1540×866, `just m3-spec-images foundations/xr/design` → `.m3-spec-cache/images/foundations/xr/design/layout-2.png`

Place the panel's vertical center 5° below eye level to maximize comfort

<!-- m3-spec:cell {"share":1} -->

![An XR panel in the center 41 degrees of a person’s field of view.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmowrjlzr-05.png?alt=media>) — 1540×866, `just m3-spec-images foundations/xr/design` → `.m3-spec-cache/images/foundations/xr/design/layout-3.png`

Place primary content in the center 41° of a person’s field of view

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

##### Adaptive design

Spatial panels dynamically scale based on their distance from a person.

Material 3 components use [adaptive design](../layout/layout-overview.md#adaptive-design) to ensure content automatically scales and reflows to remain legible and comfortable at any distance or angle.

To avoid system UI conflicts, stay within default movement limits:

- Minimum depth: 0.75 meter
- Maximum depth: 5 meters

<!-- m3-spec:cell {"share":1} -->

Video: A person uses a 1 arm gesture to make an XR UI larger. The size dynamically scales in relation to the person. — 1600×900, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmowrrhdk-spatial-ui-scale.mp4?alt=media>

A person can scale a spatial panel up or down so it's large enough to see clearly, no matter the distance. When they move the panel, Android XR automatically scales its size.

<!-- /m3-spec:row -->

##### Grouping panels

In [full space](https://developer.android.com/design/ui/xr/guides/foundations#modes), an app can be broken up into multiple spatial panels, arranged in a flat, curved, or arbitrary layout.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![3 spatial panels in a flat, straight line in front of a person.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmowrvz0k-07.png?alt=media>) — 656×368, `just m3-spec-images foundations/xr/design` → `.m3-spec-cache/images/foundations/xr/design/layout-4.png`

Flat layout: Panels are arranged in a straight line. Best for comparing information side by side.

<!-- m3-spec:cell {"share":1} -->

![3 spatial panels curved around a person.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmowrwm48-08.png?alt=media>) — 656×368, `just m3-spec-images foundations/xr/design` → `.m3-spec-cache/images/foundations/xr/design/layout-5.png`

Curved layout: Panels curve around the person. Best for immersive media or wide-format dashboards.

<!-- m3-spec:cell {"share":1} -->

![3 spatial panels, each in a unique position, angle, and size.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmows5o73-09.png?alt=media>) — 656×368, `just m3-spec-images foundations/xr/design` → `.m3-spec-cache/images/foundations/xr/design/layout-6.png`

Arbitrary layout: Panels are placed freely in space. Best for multi-tasking.

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Orbiters

An [orbiter](https://developer.android.com/design/ui/xr/guides/spatial-ui#orbiters) is a floating element that accompanies a spatial panel.

Use orbiters for navigation UI that needs to stay accessible without obscuring the main content.

Material [XR components](components.md#overview) automatically adapt into orbiters.

<!-- m3-spec:cell {"share":1} -->

Video: A nav rail appears as an orbiter to the left of an XR email app. — 1920×1125, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmows9uwa-navrail_proto_2x_01%20(1).mp4?alt=media>

A navigation rail transforms into an orbiter in XR to give the UI more space

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Spatial elevation & depth

Use the Z-axis to create volumetric UI. Unlike 2D elevation which uses shadows, volumetric UI uses actual depth.

- [Spatial elevation](https://developer.android.com/design/ui/xr/guides/spatial-ui#spatial-elevation) can create hierarchy, bring active elements forward, and push background elements back
- Layering can separate UI layers physically. For example, a scrim can float several centimeters behind a dialog box.

<!-- m3-spec:cell {"share":1} -->

Video: A dialog switches from 2D to 3D, using spatial elevation. — 1080×1080, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmowuw75p-Spatialize_Components_8%20(1).mp4?alt=media>

A dialog using spatial elevation in Android XR

<!-- /m3-spec:row -->

### Behavior

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Anchoring

In [passthrough](https://developer.android.com/design/ui/xr/guides/foundations#give-users), layouts can interact with the physical world:

- World-locked: Panels stay in a specific spot in the room, like a music player anchored to a table
- Head-locked: Avoid locking UI directly to the person's head view, as it can feel jarring. Instead, use a lazy follow behavior where the UI gently drifts to catch up with the person's movement.

<!-- m3-spec:cell {"share":1} -->

Video: A person uses a 1 arm gesture to anchor a spatial panel to a physical desk. — 1600×900, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmowv0qt4-spatial-ui-anchor.mp4?alt=media>

In passthrough, a spatial panel can be attached to a specific location in the real world, such as a table

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Color contrast & dimming

When using standard **surface** [tokens](../design-tokens.md#overview), panels automatically handle contrast:

- Passthrough: If the physical room is bright, the system dims the background to ensure the UI remains legible
- Virtual environments: Panels adapt to the lighting of the virtual world

[More on XR colors](https://developer.android.com/design/ui/xr/guides/visual-design#colors)

<!-- m3-spec:cell {"share":1} -->

Video: An XR video of a family at the dinner table. The dimming setting adjusts from an opaque virtual background to passthrough. — 2560×1440, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmowv8jsw-Dimming%20(1).mp4?alt=media>

Use bright, high-contrast colors to ensure the UI stands out against different backgrounds

<!-- /m3-spec:row -->

## Accessibility

### Use cases

XR presents unique physical constraints. Designing accessible XR products means accounting for different bodies, postures, and sensory abilities.

People should be able to do the following with assistive technology:

- Navigate and interact with spatial content using their preferred input method
- Understand the spatial environment and select interactive elements
- Customize the experience to fit their physical posture and comfort

[More on Android XR accessibility](https://developer.android.com/design/ui/xr/guides/get-started#make-app)

### System-level accessibility

Android XR adapts familiar Android assistive technologies for spatial environments.

To ensure an inclusive experience, design XR apps to work with system-level features like Google's [TalkBack](https://developer.android.com/guide/topics/ui/accessibility/testing) screen reader, voice to text, live captions, [dwell control](https://support.google.com/accessibility/android/answer/7071579), magnification, and color inversion and correction.

[Android XR app quality guidelines](https://developer.android.com/docs/quality-guidelines/android-xr)

### Text accessibility & color contrast

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Make sure text and UI are legible in different lighting conditions and environments. For example, in passthrough, the background might be a bright window or a dark room.

- Use a minimum 14dp body font size
- Ensure high contrast between text and background
- Use standard background [color roles](../../styles/color/roles.md) like **surface container**, rather than custom colors, so they dim automatically
- Support light and dark themes

<!-- m3-spec:cell {"share":1} -->

Video: 5 container color roles change from light to dark themes. — 1004×900, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmowvgn9f-GM3%20-%20Color%2001%20-%20v1.mp4?alt=media>

Use color roles to dim backgrounds automatically

<!-- /m3-spec:row -->

### Physical accessibility

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

To support different mobility levels, provide flexible input methods and positions:

- Actions should be achievable with one hand, voice, or eye control
- Don’t require two-handed gestures
- Design for seated, standing, and reclined positions
- Allow people to recenter and pull UI closer to them

<!-- m3-spec:cell {"share":1} -->

Video: A person uses 1 arm to push a spatial panel further out then closer in. — 1600×900, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmowvrmua-Spatialize_SpacialPanels_2.mp4?alt=media>

Offer adjustable input methods and viewing positions

<!-- /m3-spec:row -->

### Target size

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Use large target sizes to make XR interactions precise and accessible.  
Interactive elements should have:

- 56x56dp or larger target
- 48x48dp or larger visual affordance
- 4dp offset

Don’t overlap targets of different elements.

Targets and icons should scale with their parent container or label text.

<!-- m3-spec:cell {"share":1} -->

![A gear icon with a 56dp target size and 4dp offset.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmowvwpjp-04.png?alt=media>) — 1004×600, `just m3-spec-images foundations/xr/design` → `.m3-spec-cache/images/foundations/xr/design/accessibility-1.png`

Use 56dp or larger target sizes for interactive elements

<!-- /m3-spec:row -->
