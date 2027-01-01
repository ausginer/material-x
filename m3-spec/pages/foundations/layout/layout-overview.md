# Layout overview

This is a copy. The official page wins wherever this copy differs. Official pages:

- Overview: <https://m3.material.io/foundations/layout/layout-overview/overview>
- Parts of layout: <https://m3.material.io/foundations/layout/layout-overview/parts-of-layout>
- Adaptive design: <https://m3.material.io/foundations/layout/layout-overview/adaptive-design>

Material Design 3 content by Google LLC, from the official pages above, under CC BY 4.0 (<https://creativecommons.org/licenses/by/4.0/>). Modified: converted to Markdown, without the site's chrome, images and baseline content, and with token values from tproc's store at its release ⟨2026-12-01_23-50-07⟩. This project isn't affiliated with, sponsored by or endorsed by Google. Page release 2026-12-17_12-20-16, pulled on 2026-12-30.

Layout is the visual and strategic arrangement of elements on a screen

## Overview

- Use layout to organize all elements in a screen, signal hierarchy, and draw attention to key actions
- Adapt layouts to compact, medium, expanded, large, and extra-large [breakpoints](breakpoints.md) (previously window size classes)
- Build from an established [canonical layout example](canonical-examples.md)
- Design for [bidirectionality](bidirectionality-rtl.md) to support both left-to-right (LTR) and right-to-left (RTL) languages
- Apply consistent arrangement, sizing, and spacing to create a functional layout structure
- Material layout guidance is implemented on Android and applies to web

![7 elements of layout.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp3ukjvm-01.png?alt=media>) — 4096×2400, `just m3-spec-images foundations/layout/layout-overview` → `.m3-spec-cache/images/foundations/layout/layout-overview/overview-1.png`

1. Column
2. Fold
3. Margin
4. Bar
5. Drag handle
6. Pane
7. Rail

### Availability & resources

| **Type** | **Resource** | **Status** |
| --- | --- | --- |
| Design | [M3 Design Kit](https://www.figma.com/community/file/1035203688168086460) (Figma) | Available |
| Design | [Spacing system & tokens](../../styles/spacing.md#overview) | Available |
| Implementation | [Jetpack Compose: Canonical layouts](https://developer.android.com/develop/ui/compose/layouts/adaptive/canonical-layouts) | Available |
| Implementation | [Jetpack Compose: Rulers](https://developer.android.com/reference/kotlin/androidx/compose/ui/layout/Ruler) | Available |
| Implementation | [Android Views (MDC-Android): Canonical layouts](https://github.com/android/user-interface-samples/tree/main/CanonicalLayouts) | Available |
| Implementation | [Jetpack Compose: Navigation3](https://developer.android.com/guide/navigation/navigation-3/migration-guide) | Available |

### What's new

When creating new layouts, use the layout [scaffold](scaffold.md#overview), start from a [canonical layout example](canonical-examples.md#overview), and ensure layouts scale across [breakpoints](breakpoints.md).

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

###### **May 2026**

Layout structure and design:

- Introduced layout scaffold, to create adaptive layouts efficiently
- New adaptive guidelines for mobile, desktop, and spatial devices
- Updated canonical layout examples
- [Spacing system](../../styles/spacing.md#overview)

Naming:

- Window size classes renamed to breakpoints
- Responsive layout renamed to [adaptive design](layout-overview.md#adaptive-design)

<!-- m3-spec:cell {"share":2} -->

![Compact and expanded layouts for differently sized screens.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp3uxdvt-02.png?alt=media>) — 1352×1024, `just m3-spec-images foundations/layout/layout-overview` → `.m3-spec-cache/images/foundations/layout/layout-overview/overview-2.png`

The Material layout scaffold enables layouts to adapt across different screen sizes

<!-- /m3-spec:row -->

### Layout terms

- **Adaptive design**: Techniques that allow an interface to dynamically respond to contexts like user preferences, device type, state, and breakpoints
- **Bars**: Can frame the page to help people navigate through a product, and typically house the app bar and bottom navigation bar
- **Bidirectionality**: A writing system that displays text and content from right-to-left (RTL)
- **Breakpoints**: Opinionated window sizes where a layout changes to match available space, device conventions, and ergonomics (previously window size classes)
- **Column**: One or more vertical blocks of content within a pane
- **Drag handle**: The component that resizes panes
- **Fold**: A flexible area of the screen or a hinge that separates two displays on foldable devices
- **Gap**: The space between components or elements within a container
- **Margin**: The space between the edge of the screen and any elements inside of it
- **Multi-window mode**: Enables multiple apps to share the same screen simultaneously
- **Pane**: A layout container that houses other components and elements within a single app. A pane can be fixed, flexible, floating, or semi-permanent.
- **Rails**: The perimeter space surrounding panes that holds key elements such as navigation rails, toolbars, and pane control
- **Right-to-left (RTL) language**: Languages written and read right-to-left, such as Arabic, Hebrew, and Farsi, used by [over 2 billion people](https://www.w3.org/International/questions/qa-scripts.en.html)
- **Rulers**: An opinionated set of global alignment lines that help organize building blocks in a layout
- **Safety region**: Zones reserved for system UI elements outside the application space, such as status bar or gesture bar
- **Scaffold**: A fundamental UI design structure that provides a standard platform for assembling key screen components
- **Spacer**: The space between two panes on a foldable device

## Parts of layout

### Parts of layout

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Windows

A window frames and contains an app or product.

Many systems support multi-window views, which display multiple apps at once.

[Multi-window support guide for Android](https://developer.android.com/develop/ui/compose/layouts/adaptive/support-multi-window-mode)

<!-- m3-spec:cell {"share":2} -->

![Stacked windows with a single taskbar underneath.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp3yuwss-01.png?alt=media>) — 2704×1772, `just m3-spec-images foundations/layout/layout-overview` → `.m3-spec-cache/images/foundations/layout/layout-overview/parts-of-layout-1.png`

Two windows can be shown at once with a taskbar underneath

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

On desktop, windows can be resized and moved around freely. They should adapt to various screen sizes.

[More on adaptive design](layout-overview.md#adaptive-design)

<!-- m3-spec:cell {"share":2} -->

![2 overlapping desktop windows.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp3z1fl4-02.png?alt=media>) — 1352×844, `just m3-spec-images foundations/layout/layout-overview` → `.m3-spec-cache/images/foundations/layout/layout-overview/parts-of-layout-2.png`

Windows can be moved around, resized, and adapt to different screen sizes

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Grids

The layout grid is the foundation for every layout. It provides a structural framework for organizing components, content, and actions.

Use the grid to:

- Group related information in columns
- Apply spacing consistently
- Create focal points for primary actions
- Align building blocks like bars, rails, and panes

[More on grids](grids-spacing.md#grids)

<!-- m3-spec:cell {"share":2} -->

![Side-by-side compact and expanded windows with different grid spacing.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp3z8y9f-03.png?alt=media>) — 1352×844, `just m3-spec-images foundations/layout/layout-overview` → `.m3-spec-cache/images/foundations/layout/layout-overview/parts-of-layout-3.png`

Column count, width, and spacing dynamically adjust to different breakpoints

<!-- /m3-spec:row -->

### Layout scaffold

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Bars

Bars help people navigate through a product. Use bars to:

- Frame the main content
- Contain an [app bar](../../components/app-bars.md#overview) or [navigation bar](../../components/navigation-bar.md#overview)
- Span one or multiple panes

[More on bars](scaffold.md#bars)

<!-- m3-spec:cell {"share":2} -->

![A photo app with an app bar below the safety region.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp45sv4u-04.png?alt=media>) — 1352×600, `just m3-spec-images foundations/layout/layout-overview` → `.m3-spec-cache/images/foundations/layout/layout-overview/parts-of-layout-4.png`

1. App bars are placed at the top of the screen to help people navigate by providing a description of the screen and 1–2 essential actions, like search or back navigation

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Rails

Rails are the next level in layout after bars, filling the perimeter space surrounding panes, or floating above them. They contain key elements such as [navigation rails](../../components/navigation-rail.md#overview), [toolbars](../../components/toolbars.md#overview), chat inputs, [FABs](../../components/floating-action-button.md#overview), and other primary controls.

[More on rails](scaffold.md#rails)

<!-- m3-spec:cell {"share":2} -->

![Mobile layout with a toolbar, and a desktop layout with a start-aligned navigation rail.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp45u0ar-05.png?alt=media>) — 1352×600, `just m3-spec-images foundations/layout/layout-overview` → `.m3-spec-cache/images/foundations/layout/layout-overview/parts-of-layout-5.png`

1. On mobile, the rail region can contain a toolbar
2. On desktop, the rail region can contain the navigation rail

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Panes

Just like panes of glass that make up a window in the real world, panes in Material make up most of the layout in a window.

All content must be in a pane. A layout can contain 1–3 panes of various widths, which adapt dynamically to the [breakpoint](breakpoints.md#overview) (formerly window size class) and the person’s language setting. For right-to-left (RTL) languages, navigation components will be on the right.

People can navigate to or between panes. Presenting multiple panes at once can make a product more efficient and easier to use.

[More on panes](scaffold.md#panes)

<!-- m3-spec:cell {"share":2} -->

![2-pane layout on a tablet.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp46vx4x-07.png?alt=media>) — 2704×1996, `just m3-spec-images foundations/layout/layout-overview` → `.m3-spec-cache/images/foundations/layout/layout-overview/parts-of-layout-6.png`

1. First pane
2. Second pane

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

##### Containment

On most devices, panes can blend in with the background. This is called implicit grouping, and helps show relationships between panes.

Explicit grouping uses distinct colors or outlines to visually delineate content.

[More on spacing to group content](grids-spacing.md#spacing)

<!-- m3-spec:cell {"share":2} -->

![2 panes in an email app, with the same color as the background.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp46z833-08.png?alt=media>) — 1352×796, `just m3-spec-images foundations/layout/layout-overview` → `.m3-spec-cache/images/foundations/layout/layout-overview/parts-of-layout-7.png`

In multiple-pane layouts, use color to show emphasis and close spacing to group related content

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

In spatial environments, panes use a container color to separate them from the passthrough or virtual environment.

<!-- m3-spec:cell {"share":2} -->

![2-pane layout in a spatialized environment, with a virtual reality background.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp472v90-08.png?alt=media>) — 4056×2400, `just m3-spec-images foundations/layout/layout-overview` → `.m3-spec-cache/images/foundations/layout/layout-overview/parts-of-layout-8.png`

Use contrast between panes and the background to create a spatial effect in XR

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Drag handles

Drag handles can be used to resize panes in a layout. They can:

- Adjust the width of flexible panes
- Fully collapse and expand fixed panes to quickly switch between a single and two-pane layout

<!-- m3-spec:cell {"share":2} -->

Video: A drag handle is used to collapse a two-pane layout into a single-pane layout. — 2704×1200, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp4771l5-GM3_Applaying%20Layout_Understanding_Part_11_IA_v01.mp4?alt=media>

Drag handles can adjust pane size in a list-detail layout

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Rulers

Rulers are a set of global alignment lines. They help to align elements across all layers of the layout.

[How to implement rulers in Compose](https://developer.android.com/reference/kotlin/androidx/compose/ui/layout/Ruler)

<!-- m3-spec:cell {"share":2} -->

![A 2-pane email in box, with rulers.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp47dohx-10.png?alt=media>) — 4056×2400, `just m3-spec-images foundations/layout/layout-overview` → `.m3-spec-cache/images/foundations/layout/layout-overview/parts-of-layout-9.png`

Rulers ensure global alignment across a product, keeping margins and placement consistent

<!-- /m3-spec:row -->

## Adaptive design

### What’s adaptive design?

Adaptive design is a set of techniques to change an interface to fit different contexts. While responsive design scales a single layout to fit any screen, adaptive design customizes a product to optimize the experience on each device.

Designing adaptive experiences goes beyond customizable properties like color, typography, and shape. The structure, individual components, and entire layouts can adapt based on:

- People: Individual preferences and settings
- Devices: Watch, phone, foldable, tablet, desktop, or XR device
- Usage: Screens dynamically change as a person resizes windows, changes orientation, or switches device

### Designing adaptive experiences

Layouts must be versatile, designed to adapt fluidly across three primary experience types: **mobile**, **desktop**, and **spatial**. Start with mobile and make sure your product's layout and components can scale and adapt seamlessly all the way up to spatial environments.

While each experience has different primary input methods, designs should be built with all inputs in mind—touch, pointer, and physical keyboard—since users may use your product in a desktop environment regardless of their device type.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Mobile

Mobile experiences include phones, foldables, and tablets.

On mobile, an app can be shown in several window modes:

- Full-screen: The app takes up the entire screen, the default for mobile
- Split-screen: Two or more apps share the screen simultaneously, common on tablets and foldables
- Bubbles: Floating windows that let people multitask without leaving their current context

<!-- m3-spec:cell {"share":2} -->

![A mobile app in full screen mode.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp3w1k0w-01.png?alt=media>) — 1004×1004, `just m3-spec-images foundations/layout/layout-overview` → `.m3-spec-cache/images/foundations/layout/layout-overview/adaptive-design-1.png`

Mobile layouts default to a full-screen window

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Desktop

Desktop experiences use free-form windows that adapt across [breakpoints](breakpoints.md).

People can use split screens, floating windows, and free-form windows for multi-tasking.

A tablet can convert to a desktop experience when a physical keyboard and mouse are connected. Similarly, Android mobile devices can transition into a desktop-like environment when connected to an external monitor.

<!-- m3-spec:cell {"share":2} -->

![2 desktop layouts adapted to large and medium breakpoints.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp3w5izv-02.png?alt=media>) — 1352×1004, `just m3-spec-images foundations/layout/layout-overview` → `.m3-spec-cache/images/foundations/layout/layout-overview/adaptive-design-2.png`

A desktop layout can adjust from three to two columns to fit a medium breakpoint

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Spatial

Extended reality (XR) experiences use multiple free-form windows within virtually limitless screens. Immersive modes, such as Android XR’s [full space](https://developer.android.com/design/ui/xr/guides/foundations), allow components to be positioned freely in 3D space.

[More on XR design](../xr/design.md)

<!-- m3-spec:cell {"share":2} -->

![An XR layout inimmersive full space mode.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp3wl9n4-03.png?alt=media>) — 1352×1004, `just m3-spec-images foundations/layout/layout-overview` → `.m3-spec-cache/images/foundations/layout/layout-overview/adaptive-design-3.png`

In an XR full space layout, a navigation rail can become an orbiter, and float to the side of the main pane

<!-- /m3-spec:row -->

### Adaptive layouts

The Material 3 adaptive system uses [panes](scaffold.md#panes) and [breakpoints](breakpoints.md) to organize content into adaptive layouts.

Panes are the building blocks of layout; a pane is a single destination in the product. For example, in a messaging app, the list of messages is one pane, and and a specific conversation thread is another.

![Mobile and tablet in portrait layout with 1 pane. Tablet in landscape layout with 2 panes.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp3wz2eh-04.png?alt=media>) — 2048×1092, `just m3-spec-images foundations/layout/layout-overview` → `.m3-spec-cache/images/foundations/layout/layout-overview/adaptive-design-4.png`

Panes are the primary segments of a layout, and can change based on context

As the pane or window resizes—or as someone navigates a product—panes may change size, enter and exit the screen, and reorganize themselves to make the experience more usable or easier to navigate. These patterns are called adaptive strategies. Material has three adaptive strategies that create a cohesive experience across breakpoints: [show and hide](scaffold.md#panes), [levitate](scaffold.md#panes), and [reflow](scaffold.md#panes).

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![A foldable open screen with 2 co-planar panes displayed side by side.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp3xrm51-Placeholder.png?alt=media>) — 656×656, `just m3-spec-images foundations/layout/layout-overview` → `.m3-spec-cache/images/foundations/layout/layout-overview/adaptive-design-5.png`

Co-planar: Panes are displayed side by side

<!-- m3-spec:cell {"share":1} -->

![A foldable open screen with a floating pane displayed above other elements.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp3xtdfv-Placeholder%20(1).png?alt=media>) — 656×656, `just m3-spec-images foundations/layout/layout-overview` → `.m3-spec-cache/images/foundations/layout/layout-overview/adaptive-design-6.png`

Floating: A pane is displayed above other panes or content, like a dialog

<!-- m3-spec:cell {"share":1} -->

![A foldable open screen with a docked pane to the bottom of the screen displayed above other elements.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp3xuwp5-Placeholder%20(Cmd%2BV%20to%20replace).png?alt=media>) — 656×656, `just m3-spec-images foundations/layout/layout-overview` → `.m3-spec-cache/images/foundations/layout/layout-overview/adaptive-design-7.png`

Docked: A pane is displayed above other panes and one of its edges extends beyond one side of the screen, like a bottom sheet

<!-- /m3-spec:row -->

In Compose, the [Navigation 3](https://developer.android.com/guide/navigation/navigation-3) library allows multiple destinations to be shown on screen at the same time, and enables layouts to adapt seamlessly across window sizes and screens.

Video: A video demonstrating how navigation destinations remain consistent across screen sizes using the Navigation 3 library. — 2048×1110, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmsz6rtgu-Layout%20-%20Adaptive%20Design%20-%20IA%20-%20v01.mp4?alt=media>

Navigation destinations remain consistent regardless of screen sizes with Navigation 3

#### Adapting components

Components can adapt in appearance, placement, and behavior based on factors like:

- Where components are placed in relation to their containers, content, and pane boundaries
- How components use space
- How components enable usage across different device and input types

Most Material components respond using three main strategies: resizing, showing and hiding, and presentation changes.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

##### Resizing

Components should resize in response to their content and their placement in a layout.

For example, [buttons](../../components/buttons.md#overview) may scale along with their parent container, or hug their contents and maintain a left or right alignment.

<!-- m3-spec:cell {"share":2} -->

![A card with a button that spans the full width, and a card with a button that’s start-aligned and hugs its contents.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp3xf0z5-05.png?alt=media>) — 2704×1200, `just m3-spec-images foundations/layout/layout-overview` → `.m3-spec-cache/images/foundations/layout/layout-overview/adaptive-design-8.png`

Buttons can hug their contents or span their containers based on context

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

##### Showing & hiding

Components should show and hide information, or collapse and expand to selectively reveal content that best suits the space.

For example, [list](../../components/lists.md#overview) items may reveal descriptions or other additional information as their parent container scales.

<!-- m3-spec:cell {"share":2} -->

![A list on mobile and on tablet. List items show additional text on tablet.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp3xgph2-06.png?alt=media>) — 4056×1692, `just m3-spec-images foundations/layout/layout-overview` → `.m3-spec-cache/images/foundations/layout/layout-overview/adaptive-design-9.png`

List items can reveal more text on a tablet

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

##### Presentation changes

Presentation changes include the orientation of elements and changes to specific properties, like color, type, and shape.

Components can also change configurations. For example, when a window size increases, a [FAB](../../components/floating-action-button.md#overview) can change to an extended FAB, and [navigation rails](../../components/navigation-rail.md#overview) can be automatically expanded.

<!-- m3-spec:cell {"share":2} -->

![A large desktop window with an extended FAB. A smaller window shows a standard FAB.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp3xiwiu-07.png?alt=media>) — 4056×1856, `just m3-spec-images foundations/layout/layout-overview` → `.m3-spec-cache/images/foundations/layout/layout-overview/adaptive-design-10.png`

The extended FAB can change to a standard FAB when the window is smaller

<!-- /m3-spec:row -->
