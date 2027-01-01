# Scaffold

This is a copy. The official page wins wherever this copy differs. Official pages:

- Overview: <https://m3.material.io/foundations/layout/scaffold/overview>
- Bars: <https://m3.material.io/foundations/layout/scaffold/bars>
- Rails: <https://m3.material.io/foundations/layout/scaffold/rails>
- Panes: <https://m3.material.io/foundations/layout/scaffold/panes>

Material Design 3 content by Google LLC, from the official pages above, under CC BY 4.0 (<https://creativecommons.org/licenses/by/4.0/>). Modified: converted to Markdown, without the site's chrome, images and baseline content, and with token values from tproc's store at its release ⟨2026-12-01_23-50-07⟩. This project isn't affiliated with, sponsored by or endorsed by Google. Page release 2026-12-17_12-20-16, pulled on 2026-12-30.

A fundamental UI design structure that provides a standard platform for assembling key components

## Overview

- The layout scaffold structures every piece of an adaptive layout into bars, rails, and [panes](scaffold.md#panes)
- Bars can frame the page to help people navigate through a product
- Rails create the perimeter space surrounding panes, creating space for elements like navigation and toolbars
- Panes hold a product’s primary content, adapting to [breakpoints](breakpoints.md) (previously window size classes) and other conditions

### Availability & resources

| Type | Resource | Status |
| --- | --- | --- |
| Design | [M3 Design Kit (Figma)](https://www.figma.com/community/file/1035203688168086460) | Available |
|   | [Spacing system & tokens](../../styles/spacing.md) | Available |
| Implementation | [Jetpack Compose: Rulers](https://developer.android.com/reference/kotlin/androidx/compose/ui/layout/Ruler) | Available |

![2 diagrams of mobile and desktop layouts, identifying the parts of a scaffold.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp3n7x8n-01.png?alt=media>) — 2672×2004, `just m3-spec-images foundations/layout/scaffold` → `.m3-spec-cache/images/foundations/layout/scaffold/overview-1.png`

1. Safety region
2. Bar
3. Pane
4. Rail

## Bars

### Bars

Bars frame the screen to help people navigate through a product. They typically contain an [app bar](../../components/app-bars.md#overview) or bottom [navigation bar](../../components/navigation-bar.md#overview).

Bars can span a single pane or across the full width of a window.

![Navigation bar on mobile and app bar on desktop.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp3nck82-01.png?alt=media>) — 2048×600, `just m3-spec-images foundations/layout/scaffold` → `.m3-spec-cache/images/foundations/layout/scaffold/bars-1.png`

1. A navigation bar occupies the bottom bar region on mobile
2. An app bar occupies the top bar region on the web

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

App bars are placed at the top of the screen to help people navigate, providing a title and 1–2 essential actions like search or back.

<!-- m3-spec:cell {"share":2} -->

![A photo app with an app bar below the safety region and above a grid of photos.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp3nejq3-02.png?alt=media>) — 1352×600, `just m3-spec-images foundations/layout/scaffold` → `.m3-spec-cache/images/foundations/layout/scaffold/bars-2.png`

1. The app bar sits at the top of the screen, outside of the safety region

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Navigation bars let people switch between 3–5 primary UI views at [compact](breakpoints.md#compact) or [medium](breakpoints.md#medium) breakpoints.

<!-- m3-spec:cell {"share":2} -->

![A photo app with a navigation bar below a grid of photos.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp3ng1v5-03.png?alt=media>) — 1352×600, `just m3-spec-images foundations/layout/scaffold` → `.m3-spec-cache/images/foundations/layout/scaffold/bars-3.png`

1. The navigation bar sits at the bottom of the screen, above the safety region

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Safety region

Bars are placed adjacent to the safety regions, which contain [system UI](https://developer.android.com/develop/ui/compose/system/system-bars) elements.

The safety region shouldn’t contain primary content.

<!-- m3-spec:cell {"share":2} -->

![A photo app with a safety region above an app bar and grid of photos.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp3nk11i-04.png?alt=media>) — 1352×600, `just m3-spec-images foundations/layout/scaffold` → `.m3-spec-cache/images/foundations/layout/scaffold/bars-4.png`

1. The safety region—at the top and bottom edges of the screen on compact devices—protect system UI elements

<!-- /m3-spec:row -->

## Rails

### Rails

Rails are the next level in layout after bars, filling the perimeter space surrounding panes or floating above them.

![Rail regions highlighted, a bottom toolbar on mobile, and a leading and trailing rail on desktop.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp3nmktk-01.png?alt=media>) — 2048×600, `just m3-spec-images foundations/layout/scaffold` → `.m3-spec-cache/images/foundations/layout/scaffold/rails-1.png`

Rails occupy the spaces immediately adjacent to bars:

1. A toolbar sits above the navigation bar
2. A navigation rail and companion rail occupy the leading and trailing sides of a large window

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

On compact screens, the top and bottom rail regions can be used for components like:

- [Toolbars](../../components/toolbars.md#overview)
- Chat inputs
- [FABs](../../components/floating-action-button.md#overview)
- Other primary controls related to an individual screen

<!-- m3-spec:cell {"share":2} -->

![A mobile photo app highlighting a toolbar above a navigation bar.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp3nowjr-02.png?alt=media>) — 1352×600, `just m3-spec-images foundations/layout/scaffold` → `.m3-spec-cache/images/foundations/layout/scaffold/rails-2.png`

1. On mobile, a toolbar can float in the rail region

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

On larger screens, there are rails on the sides of the screen (as well as top and bottom). The leading side rail region commonly holds the [navigation rail](../../components/navigation-rail.md#overview).

<!-- m3-spec:cell {"share":2} -->

![A photo app on desktop, highlighting an expanded navigation rail.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp3thuiz-03.png?alt=media>) — 1352×1352, `just m3-spec-images foundations/layout/scaffold` → `.m3-spec-cache/images/foundations/layout/scaffold/rails-3.png`

At larger breakpoints, the leading rail region can be occupied by an expanded navigation rail

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The rail region on the trailing side of a large screen can hold supporting controls or actions that modify or relate to the content in a pane.

<!-- m3-spec:cell {"share":2} -->

![A photo app on desktop, highlighting a trailing vertical toolbar.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp3nu4r2-04.png?alt=media>) — 1352×1352, `just m3-spec-images foundations/layout/scaffold` → `.m3-spec-cache/images/foundations/layout/scaffold/rails-4.png`

The rail region can also be occupied by a vertical toolbar or other controls

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

In [XR](../xr/design.md#overview), rail components can become [orbiters](https://developer.android.com/design/ui/xr/guides/spatial-ui#orbiters), which float outside the visible content area.

<!-- m3-spec:cell {"share":2} -->

![A photo app in immersive XR, with a navigation rail floating outside the pane.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp3nvyg3-05.png?alt=media>) — 1352×1352, `just m3-spec-images foundations/layout/scaffold` → `.m3-spec-cache/images/foundations/layout/scaffold/rails-5.png`

In full space, an XR navigation rail can float outside the main content as an orbiter

<!-- /m3-spec:row -->

## Panes

### Panes

All layouts are made up of 1–3 panes. The type of layout and amount of panes you choose should depend on the [breakpoint](breakpoints.md) (previously window size classes) and the type of product being built.

![A two-pane layout on desktop.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp3nyytv-13-key01.png?alt=media>) — 2048×796, `just m3-spec-images foundations/layout/scaffold` → `.m3-spec-cache/images/foundations/layout/scaffold/panes-1.png`

Layouts often include multiple panes that work together

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

All layouts are made up of 1–3 visible panes. The type of layout and amount of panes you choose should depend on the [breakpoint](breakpoints.md) and the type of product you're building.

<!-- m3-spec:cell {"share":2} -->

| Breakpoint | Recommended pane total | Other pane totals |
| --- | --- | --- |
| Compact | 1 | -- |
| Medium | 1 | 2 |
| Expanded | 2 | 1 |
| Large | 2 | 1 |
| Extra-large | 2 | 1, 3 |

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Panes can be:

- Fixed: Width doesn’t change based on available space
- Flexible: Width changes based on available space, and can grow and shrink

All layouts need at least one flexible pane.

<!-- m3-spec:cell {"share":2} -->

![A device with 2 panes: 1 fixed and 1 flexible.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp3o5axo-01.png?alt=media>) — 2704×1200, `just m3-spec-images foundations/layout/scaffold` → `.m3-spec-cache/images/foundations/layout/scaffold/panes-2.png`

1. Fixed pane
2. Flexible pane

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Panes can be permanent or temporary. Temporary panes can appear and be dismissed when necessary, affecting the layout and size of other panes.

<!-- m3-spec:cell {"share":1} -->

![2 permanent panes.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp3o6q96-02.png?alt=media>) — 2624×2624, `just m3-spec-images foundations/layout/scaffold` → `.m3-spec-cache/images/foundations/layout/scaffold/panes-3.png`

Panes can be displayed permanently side by side

<!-- m3-spec:cell {"share":1} -->

Video: Right pane with a close button being dismissed. The left pane fills the available space. — 2624×2624, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp3o8609-GM3_Applying%20Layouts_Co-planar%20semi-permanent%2006_IA_v01.mp4?alt=media>

Temporary panes can be dismissed

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Single-pane layouts

Single-pane layouts use one flexible pane that extends to fit the available space in a layout’s width. They can be used at any [breakpoint](breakpoints.md), but are recommended for [compact](breakpoints.md#compact) and [medium](breakpoints.md#medium).

<!-- m3-spec:cell {"share":2} -->

![A mobile screen with 1 flexible pane.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp3oanue-04.png?alt=media>) — 2704×1200, `just m3-spec-images foundations/layout/scaffold` → `.m3-spec-cache/images/foundations/layout/scaffold/panes-4.png`

A single flexible pane adapts to fit any breakpoint

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Two-pane layouts

**Split-pane layout**

A split-pane layout keeps the spacer visually centered. It’s best for foldable devices and dynamic layouts.

When a [navigation rail](../../components/navigation-rail.md#overview) or [drawer](https://m3.material.io/components/navigation-drawer/overview) is present, it only reduces the size of one pane. The other pane remains at 50% of the window width.

<!-- m3-spec:cell {"share":2} -->

![2 flexible panes in a split-pane layout.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp3ocqkb-05.png?alt=media>) — 2704×1200, `just m3-spec-images foundations/layout/scaffold` → `.m3-spec-cache/images/foundations/layout/scaffold/panes-5.png`

The navigation and first pane should be 50% of the window width to keep the spacer centered

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

With a [navigation bar](../../components/navigation-bar.md#overview), or no navigation, both panes span 50% of the window width by default.

<!-- m3-spec:cell {"share":2} -->

![2 flexible panes at 50% width, with a navigation bar below them spanning the whole window.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp3oeb3e-06.png?alt=media>) — 2704×1200, `just m3-spec-images foundations/layout/scaffold` → `.m3-spec-cache/images/foundations/layout/scaffold/panes-6.png`

With no navigation rail visible, split-pane layouts set each pane to 50% width by default

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

**Fixed-and-flexible layout**

This layout is common for [expanded](breakpoints.md#expanded), [large](breakpoints.md#large--extra-large), and [extra-large](breakpoints.md#large--extra-large) breakpoints. The fixed-and-flexible panes can appear in whichever order is best for the content.

The fixed pane is often temporary, and used for side sheets or lists with light information density.

<!-- m3-spec:cell {"share":2} -->

![Fixed and flexible panes arranged 2 different ways.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp3ogbeu-07.png?alt=media>) — 2704×1364, `just m3-spec-images foundations/layout/scaffold` → `.m3-spec-cache/images/foundations/layout/scaffold/panes-7.png`

1. Fixed pane
2. Flexible pane

<!-- /m3-spec:row -->

#### Three-pane layouts

While less common, the extra-large breakpoint supports using a standard [side sheet](../../components/side-sheets.md#overview) as a third pane. When the side sheet is present, the expanded navigation rail can remain visible, change into a collapsed navigation rail, or hide completely. Don't use more than three panes.

Note: Fixed panes at this breakpoint are recommended to be 412dp, but side sheets have a default maximum width of 400dp.

![Extra large breakpoint with 2 panes and a side sheet acting as a third pane.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp3ojkaq-08.png?alt=media>) — 4096×1200, `just m3-spec-images foundations/layout/scaffold` → `.m3-spec-cache/images/foundations/layout/scaffold/panes-8.png`

1. A standard side sheet can be used as a third pane

### Pane expansion & resizing

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Panes can be resized, expanded, and collapsed using [drag handles](layout-overview.md#parts-of-layout).

- In a split-pane layout, both flexible panes can be freely adjusted, or can snap to certain widths.
- In a fixed-and-flexible layout, the drag handle can fully collapse and expand the fixed pane. This makes it easy to switch between a single-pane and two-pane layout.

The drag handle should also toggle between layout sizes when selected. This can be a tap, double tap, or long press.

<!-- m3-spec:cell {"share":2} -->

Video: A drag handle is used to collapse a two-pane layout into a single-pane layout. — 2704×1200, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp3omlsl-GM3_Applaying%20Layout_Understanding_Part_09_IA_v01.mp4?alt=media>

Drag handles can adjust pane size in a list-detail layout

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

At expanded, large, and extra-large breakpoints, two-pane layouts can be customized to snap to set widths when resized.

The recommended custom widths are:

- 360dp
- 412dp
- Split-pane with spacer centered visually

<!-- m3-spec:cell {"share":2} -->

Video: A drag handle adjusts the panes to recommended custom widths. — 2704×1200, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp3ooyrc-GM3_Applaying%20Layout_Understanding_Part_10_IA_v01.mp4?alt=media>

Panes can snap to custom widths when releasing the drag handle

<!-- /m3-spec:row -->

#### Persistent pane resizing

The persistent resizing behavior remembers a person's pane width preference. Use this for most resizable layouts.

Video: Resizing the panes and then resetting the app preserves the set width. — 2704×1200, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp3org16-GM3_Applaying%20Layout_Understanding_Part_11_IA_v01.mp4?alt=media>

Pane widths persist even after a person closes the app

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The width persists even after a [breakpoint](breakpoints.md) change. This means that if a two-pane layout is collapsed to one pane at any size, it’ll remain collapsed even when changing breakpoints.

<!-- m3-spec:cell {"share":2} -->

Video: Resizing the panes and then rotating a tablet back and forth preserves the set width. — 2704×1200, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp3otau7-GM3_Applaying%20Layout_Understanding_Part_12_IA_v02.mp4?alt=media>

When a two-pane layout is resized to a single full-width pane, that pane should remain at full-width after switching breakpoints

<!-- /m3-spec:row -->

#### Temporary pane resizing

The temporary resizing behavior doesn't remember a person’s preferences for pane width. This is primarily used in supporting pane layouts where resizing is uncommon.

Video: Resizing the panes and then closing the second pane resets the set width when expanded again. — 4096×1592, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp5bgps3-GM3_Applaying%20Layout_Understanding_Part_13_IA_v01.mp4?alt=media>

Supporting pane layouts can have a pane drag handle to temporarily resize the secondary content

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

With temporary resizing, panes should always return to the default layout after the pane or product is closed and reopened. This ensures content is a suitable size for most interactions.

<!-- m3-spec:cell {"share":2} -->

Video: Layouts with temporary resizing reset any custom widths to the default. — 2048×796, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp5bk7hu-lxx28ijn-GM3-Styles-Foundations-Layout-UnderstandingLayout-Parts-6-v02.mp4?alt=media>

The pane width can be temporarily adjusted using the drag handle, but will return to the default layout

<!-- /m3-spec:row -->

### Displaying multiple panes

Multiple panes can be displayed in three ways: co-planar, floating, or docked. The layout depends on breakpoint, what the pane does, and how people interact with it:

- Co-planar: Two side-by-side panes. To stay accessible, persistent utilities like tool panels should be co-planar with primary content.
- Floating: A small pane displays above larger panes. Temporary tasks should remain floating regardless of breakpoint, such as a dialog.
- Docked: A small pane pinned to the edge of a window. For example, a [bottom sheet](../../components/bottom-sheets.md#overview) can be docked to show additional actions.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![A foldable open screen with 2 co-planar panes displayed side by side.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp3ow4kk-15.png?alt=media>) — 2624×2624, `just m3-spec-images foundations/layout/scaffold` → `.m3-spec-cache/images/foundations/layout/scaffold/panes-9.png`

Co-planar: Panes are displayed side by side

<!-- m3-spec:cell {"share":1} -->

![A foldable open screen with a floating pane displayed above other elements.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp3oxadg-16.png?alt=media>) — 2624×2624, `just m3-spec-images foundations/layout/scaffold` → `.m3-spec-cache/images/foundations/layout/scaffold/panes-10.png`

Floating: A pane is displayed above other panes or content, like a dialog

<!-- m3-spec:cell {"share":1} -->

![A foldable open screen with a docked pane to the bottom of the screen displayed above other elements.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp3oxtwa-17.png?alt=media>) — 2624×2624, `just m3-spec-images foundations/layout/scaffold` → `.m3-spec-cache/images/foundations/layout/scaffold/panes-11.png`

Docked: A pane is displayed above other panes and one of its edges extends beyond one side of the screen, like a bottom sheet

<!-- /m3-spec:row -->

### How panes adapt

Pane layouts can adapt using three strategies: **show and hide, levitate,** or **reflow**. When a window is resized or changes orientation, these strategies allow panes to reorganize themselves to preserve context and meaning.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Show and hide

As the [breakpoint](breakpoints.md) size or orientation changes, panes can enter and exit the screen or appear next to one another.

<!-- m3-spec:cell {"share":2} -->

Video: 1 pane animates off-screen when the device is vertical, then reappears when horizontal. — 2704×2704, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp3p0wwo-GM3_Applying%20Layouts_Understanding_Parts_Reflow_17_IA_V01.mp4?alt=media>

A pane can be shown or hidden depending on the available space and orientation

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Levitate

Panes can be elevated above other content as **floating** or **docked** panes. This strategy helps panes appear relative to their triggers.

Floating panes:

- Appear in front of the body content
- Can be customized to be dragged or resized

When adding controls that resize or move a floating pane, provide accessible controls.

<!-- m3-spec:cell {"share":2} -->

Video: 1 pane floats on top of the other when the device changes to a vertical orientation. — 2704×2704, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp3p3knn-GM3_Applying%20Layouts_Understanding_Parts_Reflow_18_IA_v01.mp4?alt=media>

A co-planar pane can float when switching breakpoint or orientation

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

On large screens:

- Floating panes are the default
- The scrim behind a floating pane is optional

<!-- m3-spec:cell {"share":2} -->

![2 ways of showing floating panes on large screens, with and without a scrim.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp3p9uz9-20.png?alt=media>) — 4096×2704, `just m3-spec-images foundations/layout/scaffold` → `.m3-spec-cache/images/foundations/layout/scaffold/panes-12.png`

1. Floating pane with a scrim
2. Floating pane without a scrim

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Docked panes are usually at the bottom of the window, like a [bottom sheet](../../components/bottom-sheets.md#overview).

At [medium](breakpoints.md#medium) and [expanded breakpoints](breakpoints.md#expanded), docked panes can adapt into floating panes.

<!-- m3-spec:cell {"share":2} -->

Video: A docked pane on mobile turning into a floating pane on desktop. — 2704×2704, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp3rcrfk-GM3_Applying%20Layouts_Understanding_Parts_Bottom%20Sheet%20to%20Floating%20Pane_19_IA_v01.mp4?alt=media>

A docked pane can adapt into a floating pane at medium and expanded breakpoints

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Alternatively, at medium and expanded breakpoints, a docked pane can adapt into a co-planar pane.

<!-- m3-spec:cell {"share":2} -->

Video: A docked pane on the lower half of a mobile screen changes to a co-planar pane on a larger screen. — 2704×2704, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp3rfkvn-GM3_Applying%20Layouts_Understanding_Parts_Bottom%20Sheet%20to%20Co-planar%20Pane_20_IA_v01.mp4?alt=media>

A docked pane can also adapt into a co-planar pane at medium and expanded breakpoints

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

On large screens, consider changing docked panes into co-planar panes.

<!-- m3-spec:cell {"share":2} -->

![A docked pane on mobile and a co-planar pane on a tablet.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp3riptw-23.png?alt=media>) — 4096×2704, `just m3-spec-images foundations/layout/scaffold` → `.m3-spec-cache/images/foundations/layout/scaffold/panes-13.png`

1. A compact screen can have a docked pane
2. On a large screen, it should change to a co-planar pane

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Reflow

Panes can be reorganized on screen as the breakpoint or orientation changes, also known as reflow.

For example, in a vertical orientation, the supporting pane can move underneath the primary pane.

<!-- m3-spec:cell {"share":2} -->

Video: A supporting pane changes orientation and location as the screen changes orientation. — 2704×2704, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp3skf28-GM3_Applying%20Layouts_Understanding_Parts_Reflow_23_IA_v01.mp4?alt=media>

In a vertical orientation, the supporting pane can move below the primary pane

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Reflow also applies to breakpoints. When there’s not enough horizontal space for panes, they can stack vertically instead.

<!-- m3-spec:cell {"share":2} -->

Video: A supporting pane on the right side of a large horizontal screen moves to the bottom of a vertical small screen. — 2704×2704, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp3smk3l-GM3_Applying%20Layouts_Understanding_Parts_Reflow%20wsc%20Change%2024_%20IA_v01.mp4?alt=media>

Panes can change size, location, and orientation when switching screen sizes

<!-- /m3-spec:row -->

### Spatial panels

On XR devices, pane layouts can be presented in disconnected [spatial panels](https://developer.android.com/design/ui/xr/guides/spatial-ui#spatial-panels). These panels must have clear containment to make them easy to see on any background.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The content in a spatial panel can use [implicit grouping](grids-spacing.md#spacing) when the pane has an explicit container to distinguish it from the environment.

<!-- m3-spec:cell {"share":2} -->

![2-pane layout in XR with implicit content grouping and a virtual reality background.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp3sp9gc-07-key01.png?alt=media>) — 4096×2400, `just m3-spec-images foundations/layout/scaffold` → `.m3-spec-cache/images/foundations/layout/scaffold/panes-14.png`

When a pane uses explicit containment, content can use implicit grouping

<!-- /m3-spec:row -->

### Accessibility considerations

**Coplanar panes**

- The focus order should match the visual arrangement of the panes on screen

**Floating panes**

Modal floating pane:

- When active, the elements behind it can’t be interacted with
- Focus moves automatically to the first element in the pane, and when the pane is closed, focus moves back to the element that triggered it, like a dialog
- If triggered automatically, focus should still move to it, but when it’s closed, focus should go to the next most logical element on screen
- It disappears when a person interacts with something behind it.

Non-modal floating pane:

- When open, other parts of a product can be interacted with
- Focus should be able to move to and from the pane
- The pane should be available in a logical reading order of the screen

**Docked panes**

- Have the same focus requirements as modal and non-modal panes
- The focus order should match the visual arrangement of the panes on screen
