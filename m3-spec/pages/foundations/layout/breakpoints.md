# Breakpoints

This is a copy. The official page wins wherever this copy differs. Official pages:

- Overview: <https://m3.material.io/foundations/layout/breakpoints/overview>
- Compact: <https://m3.material.io/foundations/layout/breakpoints/compact>
- Medium: <https://m3.material.io/foundations/layout/breakpoints/medium>
- Expanded: <https://m3.material.io/foundations/layout/breakpoints/expanded>
- Large & extra-large: <https://m3.material.io/foundations/layout/breakpoints/large-extra-large>

Material Design 3 content by Google LLC, from the official pages above, under CC BY 4.0 (<https://creativecommons.org/licenses/by/4.0/>). Modified: converted to Markdown, without the site's chrome, images and baseline content, and with token values from tproc's store at its release ⟨2026-12-17_12-20-16⟩. This project isn't affiliated with, sponsored by or endorsed by Google. Page release 2026-12-17_12-20-16, pulled on 2026-12-30.

Breakpoints ensure layouts work across a wide range of devices

## Overview

Material uses breakpoints to create adaptive designs that work across devices:

- There are five main [breakpoints](breakpoints.md): compact, medium, expanded, large, and extra-large
- Layouts typically transition from a single pane to two or three panes as window size increases
- When moving across breakpoints, decide which elements to reveal, divide, resize, reposition, or swap

### Breakpoints overview

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

A breakpoint (previously window size class) is the window size at which a layout needs to change to match available space, device conventions, and ergonomics. These apply to Android and web.

All devices fall into one of five Material breakpoints:

- Compact
- Medium
- Expanded
- Large
- Extra-large

Rather than designing for an ever-increasing number of display states, focusing on breakpoints ensures layouts work across a wide range of devices.

<!-- m3-spec:cell {"share":2} -->

![3 breakpoints from small to expanded.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp3zlnnl-01.png?alt=media>) — 2704×1200, `just m3-spec-images foundations/layout/breakpoints` → `.m3-spec-cache/images/foundations/layout/breakpoints/overview-1.png`

1. Compact
2. Medium
3. Expanded

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Large and extra-large breakpoints are used on devices like laptops, desktops, and external monitors.

<!-- m3-spec:cell {"share":2} -->

![2 devices with large and extra-large breakpoints.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp3zmg9g-02.png?alt=media>) — 2704×1200, `just m3-spec-images foundations/layout/breakpoints` → `.m3-spec-cache/images/foundations/layout/breakpoints/overview-2.png`

1. Large
2. Extra-large

<!-- /m3-spec:row -->

**Design for breakpoints instead of specific devices because:**

- The amount of available window space is dynamic and changes based on user behavior, such as multi-window modes or unfolding a foldable device
- Devices fall into different breakpoints based on orientation

| Breakpoint | Width (dp) | Common devices |
| --- | --- | --- |
| Compact | Under 600dp | Phone in portrait |
| Medium | 600–839dp | Tablet in portrait<br>Foldable in portrait (unfolded) |
| Expanded | 840–1199dp | Phone in landscape<br>Tablet in landscape<br>Foldable in landscape (unfolded)<br>Desktop |
| Large | 1200–1599dp | Desktop |
| Extra-large | 1600dp+ | Desktop<br>Ultra-wide monitors |

#### Height breakpoints

On Android, compact, medium, and expanded breakpoints are also available for [height](https://developer.android.com/develop/ui/compose/layouts/adaptive/support-different-display-sizes#window_size_classes). These can be used to adjust the layout when available vertical space is unusually small or large. However, since most layouts contain vertically scrolling content, it's rare that layouts need to adjust to available height.

### Designing across breakpoints

Video: An email app shown at 3 breakpoints: compact, medium, and expanded. — 2704×1792, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmxng2dgy-GM3_Applaying%20Layout_Expanded_07_IA_v01%20(1).mp4?alt=media>

Products should automatically adapt to any breakpoint

Video: 2 screens at large and extra-large breakpoints. — 4080×2176, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmxng82ex-GM3%20-%20Layout%20-%20Breaking%20Point%202%20-%20IA%20-%20v01%20%20(1).mp4?alt=media>

A product’s layout should adjust to fit each breakpoint. For example, a large window can have two panes, while an extra-large window can have three.

Each product view should have a layout for the breakpoints most appropriate for your platform and users.

Different components are recommended for performing the same function across the five layouts.

| Breakpoint | Panes | Navigation | Communication | Action |
| --- | --- | --- | --- | --- |
| Compact | 1 | Navigation bar, modal expanded<br>navigation rail | Simple dialog<br>Full-screen dialog | Bottom sheet |
| Medium | 1 (recommended) or 2 | Navigation bar, modal expanded<br>navigation rail | Simple dialog | Menu |
| Expanded | 1 or 2 (recommended) | Modal or standard expanded<br>navigation rail | Simple dialog | Menu |
| Large | 1 or 2 (recommended) | Modal or standard expanded<br>navigation rail | Simple dialog | Menu |
| Extra-large | 1 to 3 (recommended) | Modal or standard expanded<br>navigation rail | Simple dialog | Menu |

Start by designing for one breakpoint, then adjust the layout for the next size by asking these five questions:

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### 1. What should be revealed?

Parts of the UI that are hidden on smaller devices can be revealed in larger layouts.

For example:

- On mobile, the navigation rail is collapsed by default
- On an expanded device, the navigation rail can be open by default, revealing more actions and features

<!-- m3-spec:cell {"share":2} -->

![Email app layouts in compact and expanded windows.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp3zwt8a-05.png?alt=media>) — 2704×1324, `just m3-spec-images foundations/layout/breakpoints` → `.m3-spec-cache/images/foundations/layout/breakpoints/overview-3.png`

A product’s navigation rail can be revealed in an expanded layout

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The same can be applied to [panes](scaffold.md#panes). Larger layouts can simultaneously display an inbox pane and a pane containing a selected conversation. Additional space doesn’t just mean making the same thing bigger.

<!-- m3-spec:cell {"share":2} -->

![Messaging app layouts in compact and expanded windows.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp3zxlki-06.png?alt=media>) — 2704×1324, `just m3-spec-images foundations/layout/breakpoints` → `.m3-spec-cache/images/foundations/layout/breakpoints/overview-4.png`

An expanded layout for a messaging app reveals a second pane with the selected conversation

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### 2. How should a screen be divided?

When dividing a screen into layout panes, consider the breakpoint:

- Compact and medium breakpoints: A single pane works best
- Expanded and large breakpoints: Two panes are recommended
- Extra-large breakpoints: Consider using three panes

<!-- m3-spec:cell {"share":2} -->

![A compact and medium window have a single pane. A larger window has 2 panes.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp3zyjaf-07.png?alt=media>) — 2704×2384, `just m3-spec-images foundations/layout/breakpoints` → `.m3-spec-cache/images/foundations/layout/breakpoints/overview-5.png`

Compact and medium breakpoints should use a single pane, while larger breakpoints can use two

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

At medium breakpoints, two panes are useful when they contain low-density content with clear actions.

Don’t use two panes in medium layouts with high information density, as it can reduce usability.

<!-- m3-spec:cell {"share":2} -->

![Medium window with 2 panes with low-density content: an email setting menu and a list of setting switches.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmwl650ga-08.png?alt=media>) — 2704×2300, `just m3-spec-images foundations/layout/breakpoints` → `.m3-spec-cache/images/foundations/layout/breakpoints/overview-6.png`

A settings view with low-density content and quick actions is a good use of two panes in a medium layout

<!-- /m3-spec:row -->

![Video app in a medium window has 1 pane in portrait layout and 2 in landscape.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmwl67fop-09.png?alt=media>) — 4096×2184, `just m3-spec-images foundations/layout/breakpoints` → `.m3-spec-cache/images/foundations/layout/breakpoints/overview-7.png`

Rotating a device often changes the breakpoint. A layout can have two panes in landscape orientation, and one pane in portrait.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Single-pane layouts can focus attention on one action or view, creating a distraction-free environment for a specific goal such as:

- Playing a game
- Watching a movie
- Video calls
- Creative applications

<!-- m3-spec:cell {"share":2} -->

![Video app in a single-pane landscape layout at an expanded breakpoint.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp401fhs-10.png?alt=media>) — 2704×1924, `just m3-spec-images foundations/layout/breakpoints` → `.m3-spec-cache/images/foundations/layout/breakpoints/overview-8.png`

Consider using an immersive single-pane layout for video calls

<!-- /m3-spec:row -->

#### 3. What should be resized?

UI elements that are small on compact screens can grow as breakpoints increase. Panes can also expand to rearrange elements and make better use of space.

Consider resizing:

- Cards
- Feeds
- Lists
- Panes

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Resizing can highlight imagery and improve text readability. This type of adaptation affects the scale of content and the relationship between objects on screen. For example, a vertical card on mobile can adjust its margins, orientation, text size, and density to better fit a tablet.

Across all breakpoints, adjust margins and type styles to keep text between 40–60 characters per line.

<!-- m3-spec:cell {"share":2} -->

![2 cards in compact and medium layouts. The image and text are rearranged and resized to be more legible in the medium layout.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp402bv2-11.png?alt=media>) — 2704×1200, `just m3-spec-images foundations/layout/breakpoints` → `.m3-spec-cache/images/foundations/layout/breakpoints/overview-9.png`

A small card in a compact layout can be resized larger in a medium or expanded layout

<!-- /m3-spec:row -->

#### 4. What should be repositioned?

A UI and its components can reflow or reposition to make use of additional space on expanded screens and in resized panes. Repositioning is also a way to match the ergonomic and input needs that change across device sizes, such as shifting actions from the bottom of a compact window to the leading edge of medium and expanded windows. This method is similar to responsive design on the web.

Consider:

- Repositioning cards
- Adding a second column of content
- Creating a more complex layout of photos
- Introducing more negative space
- Ensuring reachability for navigation and interactive elements

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Internal elements can be anchored to the left, right, or center as a parent container scales. Internal elements can also maintain fixed positions, such as a floating action button (FAB) in a navigation rail.

<!-- m3-spec:cell {"share":2} -->

![Comparison of compact and medium breakpoints with tabs anchored to the middle of each layout.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp40fx5f-12.png?alt=media>) — 2704×1200, `just m3-spec-images foundations/layout/breakpoints` → `.m3-spec-cache/images/foundations/layout/breakpoints/overview-10.png`

Tabs can remain anchored to the middle of a layout at both compact and medium breakpoints

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

In the case of a button, the icon and text label within the button container can remain anchored to each other, staying centered as the button container scales horizontally.

<!-- m3-spec:cell {"share":2} -->

![Label text remains the same size and centered as button size increases.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp40h750-13.png?alt=media>) — 1352×600, `just m3-spec-images foundations/layout/breakpoints` → `.m3-spec-cache/images/foundations/layout/breakpoints/overview-11.png`

Button icons and label text can remain anchored to each other no matter the width

<!-- /m3-spec:row -->

#### 5. What should be swapped?

As a layout changes across breakpoints, components with similar functions can also be exchanged. This makes it possible to adjust a layout for large-scale changes to the ergonomic and functional qualities of an interface.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

For example, a bottom navigation bar in a compact layout can be swapped with a navigation rail in a medium layout.

<!-- m3-spec:cell {"share":2} -->

![A compact layout’s navigation bar becomes a navigation rail in an expanded layout.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp40iha0-14.png?alt=media>) — 2704×1200, `just m3-spec-images foundations/layout/breakpoints` → `.m3-spec-cache/images/foundations/layout/breakpoints/overview-12.png`

**Do**

Swap a navigation bar in a compact layout for a navigation rail in a medium or expanded layout

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Likewise, a navigation rail can swap from collapsed to expanded at larger breakpoints.

Use caution when swapping components. Make sure:

- The interchangeable components are functionally equivalent
- The component swap serves a functional and ergonomic purpose

Don’t swap a button for a chip. Be careful when changing between list items and cards.

<!-- m3-spec:cell {"share":2} -->

![A compact layout’s navigation rail expands in an extra-large layout.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp40ja5v-15.png?alt=media>) — 2704×1200, `just m3-spec-images foundations/layout/breakpoints` → `.m3-spec-cache/images/foundations/layout/breakpoints/overview-13.png`

**Do**

A collapsed navigation rail in medium or expanded layouts can become an expanded navigation rail in large or extra-large layouts

<!-- /m3-spec:row -->

![A button is swapped out for a menu in a food delivery app.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp4067x5-16.png?alt=media>) — 2048×1000, `just m3-spec-images foundations/layout/breakpoints` → `.m3-spec-cache/images/foundations/layout/breakpoints/overview-14.png`

**Don't**

Don’t arbitrarily swap components that aren’t functionally equivalent, such as swapping a button with a menu

#### Common swappable components

| Component type | Compact | Medium | Expanded |
| --- | --- | --- | --- |
| Navigation | [Navigation bar](../../components/navigation-bar.md#overview) | [Collapsed navigation rail](../../components/navigation-rail.md#overview) | [Collapsed navigation rail](../../components/navigation-rail.md#overview) |
| Navigation | Modal [expanded navigation rail](../../components/navigation-rail.md#overview) | Modal [expanded navigation rail](../../components/navigation-rail.md#overview) | Standard [expanded navigation rail](../../components/navigation-rail.md#overview) |
| Communication | Basic or [full-screen dialog](../../components/dialogs.md#overview) | [Basic dialog](../../components/dialogs.md#overview) | [Basic dialog](../../components/dialogs.md#overview) |
| Supplemental selection | [Bottom sheet](../../components/bottom-sheets.md#overview) | [Menu](../../components/menus.md#overview) | [Menu](../../components/menus.md#overview) |

## Compact

Layouts for compact [breakpoints](breakpoints.md) are for **screen widths smaller than 600dp.**

![Messaging app at a compact breakpoint.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp40sit1-01.png?alt=media>) — 4096×2184, `just m3-spec-images foundations/layout/breakpoints` → `.m3-spec-cache/images/foundations/layout/breakpoints/compact-1.png`

A compact breakpoint focuses on a single view

### Navigation

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Use a navigation bar or modal expanded navigation rail.

Place navigation components close to the edge of the screen where they’re easier to reach.

<!-- m3-spec:cell {"share":2} -->

![Navigation bar and FAB are close to the bottom of a mobile app in a compact window.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp40u2kw-02.png?alt=media>) — 2704×1200, `just m3-spec-images foundations/layout/breakpoints` → `.m3-spec-cache/images/foundations/layout/breakpoints/compact-2.png`

Place navigation elements near the bottom of a compact window so they’re easy to reach

<!-- /m3-spec:row -->

### Panes

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Use a single pane in compact layouts.

<!-- m3-spec:cell {"share":2} -->

![The single pane consumes most of the area in a compact window.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp40uzbp-03.png?alt=media>) — 2704×2016, `just m3-spec-images foundations/layout/breakpoints` → `.m3-spec-cache/images/foundations/layout/breakpoints/compact-3.png`

1. Single-pane layouts work best for compact breakpoints

<!-- /m3-spec:row -->

### Spacing

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Margins are 16dp from the leading and trailing edge of the window.

<!-- m3-spec:cell {"share":2} -->

![The left and right margins of a compact window pane are 16dp.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp40vzj4-04.png?alt=media>) — 2704×1200, `just m3-spec-images foundations/layout/breakpoints` → `.m3-spec-cache/images/foundations/layout/breakpoints/compact-4.png`

In compact layouts, use 16dp margins

<!-- /m3-spec:row -->

### Special considerations

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

A compact layout will need to transition dynamically to a medium or expanded layout when:

- A foldable device is unfolded
- A mobile device is rotated from portrait to landscape
- A tablet exits split-screen mode
- A product is resized to be larger in multi-window mode
- A free-form window is resized

<!-- m3-spec:cell {"share":2} -->

![2 mobile layouts showing a messaging app with a 1-pane list and an expanded navigation rail.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp40wssg-05.png?alt=media>) — 2704×1324, `just m3-spec-images foundations/layout/breakpoints` → `.m3-spec-cache/images/foundations/layout/breakpoints/compact-5.png`

Compact layouts should dynamically transition to larger layouts when a device is unfolded or rotated

<!-- /m3-spec:row -->

## Medium

Layouts for medium [breakpoints](breakpoints.md) are for **screen widths from 600dp to 839dp.**

![A medium breakpoint with a video call app in full-screen mode.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp413hn4-01.png?alt=media>) — 4096×2184, `just m3-spec-images foundations/layout/breakpoints` → `.m3-spec-cache/images/foundations/layout/breakpoints/medium-1.png`

Single-pane layouts can focus attention on one action or view, such as a video call

### Navigation

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Place navigation components close to edges of the window where they’re easier to reach:

- Single-pane layouts: [Navigation rail](../../components/navigation-rail.md#overview)
- Two-pane layouts: [Navigation bar](../../components/navigation-bar.md#overview)

The navigation rail can be hidden in secondary destinations as long as the primary destination can still be accessed using a back button.

<!-- m3-spec:cell {"share":2} -->

![The navigation area of a medium breakpoint is a vertical bar at the leading edge, beside a single pane.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp414ag3-02.png?alt=media>) — 2704×1200, `just m3-spec-images foundations/layout/breakpoints` → `.m3-spec-cache/images/foundations/layout/breakpoints/medium-2.png`

1. Navigation area
2. Single pane

<!-- /m3-spec:row -->

### Panes

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Single-pane layout

In a medium layout, a single pane is recommended because of limited screen width.

<!-- m3-spec:cell {"share":2} -->

![A single pane uses most of the space in a medium window.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp417y7j-03.png?alt=media>) — 2704×1200, `just m3-spec-images foundations/layout/breakpoints` → `.m3-spec-cache/images/foundations/layout/breakpoints/medium-3.png`

1. A single-pane layout is recommended for medium breakpoints

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Two-pane layout

Limit use of two panes for content with lower information density, such as a settings screen.

Each pane in a two-pane layout should take up 50% of the window width. Avoid setting custom widths. A drag handle can be used to expand or collapse panes to be 100% of the window width.

<!-- m3-spec:cell {"share":2} -->

![2-pane layout in a medium window. Both panes fit 50% of the window width by default.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp418umv-04.png?alt=media>) — 2704×1200, `just m3-spec-images foundations/layout/breakpoints` → `.m3-spec-cache/images/foundations/layout/breakpoints/medium-4.png`

Two-pane layouts should use 50% widths for each pane by default

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

When adding navigation to a two-pane layout, use a navigation bar. This allows the panes to fully use the available window width.

<!-- m3-spec:cell {"share":2} -->

![A navigation bar extends over 2 panes at the bottom of a medium window.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp419dq9-05.png?alt=media>) — 2704×1220, `just m3-spec-images foundations/layout/breakpoints` → `.m3-spec-cache/images/foundations/layout/breakpoints/medium-5.png`

Two-pane layout with:

1. Navigation bar

<!-- /m3-spec:row -->

### Spacing

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Medium layouts have margins of 24dp.

The spacer between panes is also 24dp.

<!-- m3-spec:cell {"share":2} -->

![2 pane layout with 24dp margins and 24dp space between panes.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp41ahko-06.png?alt=media>) — 2704×1200, `just m3-spec-images foundations/layout/breakpoints` → `.m3-spec-cache/images/foundations/layout/breakpoints/medium-6.png`

Use 24dp for margins and spacer in a medium layout

<!-- /m3-spec:row -->

### Special considerations

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

A medium layout will need to transition dynamically to a compact or expanded layout when:

- A foldable device is folded
- A tablet is rotated from portrait to landscape
- A product goes from full-screen to split-screen
- Multi-window mode is initiated
- A free-form window is resized

<!-- m3-spec:cell {"share":2} -->

![Email app with 2 panes at a medium breakpoint.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp5kr0vt-07.png?alt=media>) — 1352×1200, `just m3-spec-images foundations/layout/breakpoints` → `.m3-spec-cache/images/foundations/layout/breakpoints/medium-7.png`

Think of how a medium layout should change to a compact or expanded layout

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Reachability

For horizontal tablets and unfolded foldables, the top 25% of the screen is likely out of reach, unless the grip is adjusted. To accommodate device and hand sizes, limit the amount of interactions that are placed in the upper 25% of the screen.

<!-- m3-spec:cell {"share":2} -->

![The hard-to-reach top quarter of a medium breakpoint in landscape mode.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp41cohr-08.png?alt=media>) — 2704×2400, `just m3-spec-images foundations/layout/breakpoints` → `.m3-spec-cache/images/foundations/layout/breakpoints/medium-8.png`

1. Limit interactions in the upper quarter of a screen, as they can be hard to reach

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Avoid placing essential interactive elements too close to the bottom edge of the screen. Some users, particularly those with larger hands, might struggle to reach this area.

Specify interactions in a layout with these ergonomic regions in mind:

1. Users can reach this area by extending their fingers, which makes it inconvenient
2. Users can reach this area comfortably
3. Reaching this area is challenging when holding the device

<!-- m3-spec:cell {"share":2} -->

![The 3 ergonomic regions of a medium breakpoint.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp41dv1l-09.png?alt=media>) — 2704×2400, `just m3-spec-images foundations/layout/breakpoints` → `.m3-spec-cache/images/foundations/layout/breakpoints/medium-9.png`

Medium breakpoint ergonomic regions:

1. Inconvenient
2. Comfortable
3. Challenging

<!-- /m3-spec:row -->

## Expanded

Layouts for expanded [breakpoints](breakpoints.md) are for **screen widths from 840dp to 1199dp.**

![Supporting pane layout of a video app. The large, primary pane has the video, title, and actions. The secondary pane has queued videos.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmxngl37q-01.png?alt=media>) — 4096×1848, `just m3-spec-images foundations/layout/breakpoints` → `.m3-spec-cache/images/foundations/layout/breakpoints/expanded-1.png`

Two-pane layouts are often best for expanded breakpoints

### Navigation

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Place navigation components close to edges of the window where they’re easier to reach. Use a [navigation rail](../../components/navigation-rail.md#overview), either collapsed or expanded.

The navigation rail can be hidden in secondary destinations as long as the primary destination can still be accessed using a back button.

For sorting, filtering, or secondary navigation, use tabs or other components directly in the pane.

<!-- m3-spec:cell {"share":2} -->

![The navigation area is a vertical bar at the left of the screen. To its right, the body pane fills the rest of the window.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp41iro5-02.png?alt=media>) — 2704×1200, `just m3-spec-images foundations/layout/breakpoints` → `.m3-spec-cache/images/foundations/layout/breakpoints/expanded-2.png`

1. Navigation area
2. Single pane

<!-- /m3-spec:row -->

### Panes

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Use a single-pane or two-pane layout.

A two-pane layout is often best for expanded breakpoints. However, a single-pane layout can work when displaying visually- or information-dense content, such as videos.

<!-- m3-spec:cell {"share":2} -->

![A single pane covers most of the expanded screen except for the navigation area and margins.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp41jkb5-03.png?alt=media>) — 2704×1200, `just m3-spec-images foundations/layout/breakpoints` → `.m3-spec-cache/images/foundations/layout/breakpoints/expanded-3.png`

At an expanded breakpoint, reserve single-pane layouts for information-dense content

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

When using a [fixed-and-flexible](https://carbon.corp.google.com/m3/pages/scaffold/panes#92371c3b-587d-4c6f-8105-05b69dcec81a) layout, the fixed pane should have a width of 360dp by default.

<!-- m3-spec:cell {"share":2} -->

Video: A 2-pane layout at an expanded breakpoint. The fixed pane starts at 360dp, then expands to a single-pane layout. — 2704×1200, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmxngqmjk-GM3%20-%20Applaying%20Layout%20-%20Undestanding%20Part%2010%20-%20v02%20(1).mp4?alt=media>

In a fixed-and-flexible layout, the fixed pane is 360dp by default

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

A [split-pane layout](scaffold.md#panes) uses two flexible panes and visually centers the spacer by default.

<!-- m3-spec:cell {"share":2} -->

Video: A nav rail and a pane fill 50% of the window. A second pane fills the remaining 50%. — 2704×796, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmxngtcqo-ly7433ph-GM3-Styles-Foundations-Layout-ApplyingLayout-2-v01%20(1).mp4?alt=media>

The navigation and first pane are 50% of the window width to keep the spacer visually centered

<!-- /m3-spec:row -->

### Spacing

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Expanded layouts have a leading and trailing margin of 24dp.

The spacer between panes is 24dp.

<!-- m3-spec:cell {"share":2} -->

![2 pane layout with 24dp margins and 24dp space between panes.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp5l3xgt-06.png?alt=media>) — 1352×600, `just m3-spec-images foundations/layout/breakpoints` → `.m3-spec-cache/images/foundations/layout/breakpoints/expanded-4.png`

Use 24dp for margins and spacer in an expanded layout

<!-- /m3-spec:row -->

### Special considerations

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

An expanded layout will need to transition dynamically to a compact or medium layout when:

- A foldable device is folded
- A tablet is rotated from landscape to portrait
- The app goes from full-screen to split-screen
- Multi-window mode is initiated
- A free-form window is resized

<!-- m3-spec:cell {"share":2} -->

Video: Email app moves from 2-pane expanded layout to medium to 1-pane small layout. — 2704×1792, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmxngwyz6-GM3_Applaying%20Layout_Expanded_07_IA_v01%20(2).mp4?alt=media>

Consider how an expanded layout should change at medium and compact breakpoints

<!-- /m3-spec:row -->

## Large & extra-large

These breakpoints are most useful for creating web experiences tailored to laptop and desktop devices. Some products may not need large and extra-large breakpoints. Consider your platform’s conventions and users when making decisions on which breakpoints to design for.

- Layouts for large [breakpoints](breakpoints.md) are for screen widths **from 1200dp to 1599dp**
- Layouts for extra-large breakpoints are for screen widths of **1600dp and larger**

![Large window with a video app in 2 pane layout.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmxngmb61-01.png?alt=media>) — 4096×2184, `just m3-spec-images foundations/layout/breakpoints` → `.m3-spec-cache/images/foundations/layout/breakpoints/large-extra-large-1.png`

A two-pane layout is recommended for large and extra-large breakpoints

### Navigation

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Use a [navigation rail](../../components/navigation-rail.md#overview), either collapsed or expanded, depending on the amount of content.

For sorting, filtering, or secondary navigation, use tabs or other components directly in the pane.

<!-- m3-spec:cell {"share":2} -->

![Large web browser with a small navigation area on the leading edge with 1 pane filling the rest of the window.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp41w5ix-02.png?alt=media>) — 2704×1200, `just m3-spec-images foundations/layout/breakpoints` → `.m3-spec-cache/images/foundations/layout/breakpoints/large-extra-large-2.png`

1. Collapsed navigation area
2. Single-pane layout

<!-- /m3-spec:row -->

An expanded navigation rail is best suited for extra-large windows, where there's still plenty of room for content. Consider collapsing the navigation rail when space is needed, or when on pages deeper in the page hierarchy.

![Extra-large web browser with an expanded navigation area and 1 pane filling the rest of the window.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp41xhwl-03.png?alt=media>) — 4096×1200, `just m3-spec-images foundations/layout/breakpoints` → `.m3-spec-cache/images/foundations/layout/breakpoints/large-extra-large-3.png`

1. Expanded navigation area
2. Single-pane layout

### Panes

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

A two-pane layout is often best for large and extra-large breakpoints.

However, a single-pane layout can work when displaying visually- or information-dense content, such as videos.

<!-- m3-spec:cell {"share":2} -->

![The single pane covers most of a large screen except for the navigation area and margins.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp41y2za-04.png?alt=media>) — 2704×1200, `just m3-spec-images foundations/layout/breakpoints` → `.m3-spec-cache/images/foundations/layout/breakpoints/large-extra-large-4.png`

Only use a single-pane layout for dense content or media

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

When using a [fixed-and-flexible](scaffold.md#panes) layout, the fixed pane should have a width of 412dp by default.

<!-- m3-spec:cell {"share":2} -->

![A 2-pane layout with 1 pane fixed at 412dp.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp41yyza-05.png?alt=media>) — 2704×1200, `just m3-spec-images foundations/layout/breakpoints` → `.m3-spec-cache/images/foundations/layout/breakpoints/large-extra-large-5.png`

Fixed panes should be 412dp in large and extra-large layouts

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

When using a [split-pane layout](scaffold.md#panes), the spacer should be visually centered by default, even when using an expanded navigation rail.

<!-- m3-spec:cell {"share":2} -->

![An expanded nav rail and the first pane take up 50% of the window, and the second pane takes up 50%.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp41zo3h-06.png?alt=media>) — 2704×1200, `just m3-spec-images foundations/layout/breakpoints` → `.m3-spec-cache/images/foundations/layout/breakpoints/large-extra-large-6.png`

In split-pane layouts, navigation components shrink the leading pane, so the spacer remains centered

<!-- /m3-spec:row -->

### Additional panes

The extra-large breakpoint supports using a [standard side sheet](../../components/side-sheets.md#overview) as a third pane. When the side sheet is present, the navigation rail can remain visible, collapse, or hide completely. Don't use more than three panes.

Note: Fixed panes in this window size are recommended to be 412dp, but side sheets have a default maximum width of 400dp.

![Extra-large window with 2 panes and a side sheet acting as a third pane.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp420iqc-07.png?alt=media>) — 4096×1200, `just m3-spec-images foundations/layout/breakpoints` → `.m3-spec-cache/images/foundations/layout/breakpoints/large-extra-large-7.png`

1. Standard side sheet (third pane)

### Spacing

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Large and extra-large layouts have a leading and trailing margin of 24dp.

The spacer between panes is 24dp.

<!-- m3-spec:cell {"share":2} -->

![2 pane layout with 24dp margins and 24dp space between panes.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp5lfdh0-08.png?alt=media>) — 1352×600, `just m3-spec-images foundations/layout/breakpoints` → `.m3-spec-cache/images/foundations/layout/breakpoints/large-extra-large-8.png`

Use 24dp for margins and spacers in large and extra-large layouts

<!-- /m3-spec:row -->

### Special considerations

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Large and extra-large layouts will need to transition dynamically to a smaller layout when:

- The app goes from full-screen to split-screen
- Multi-window mode is initiated
- A free-form window is resized

Pay attention to typographic elements such as line length to ensure readability on large and extra-large layouts.

<!-- m3-spec:cell {"share":2} -->

![An email app with 2 panes in a large layout.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp42206a-09.png?alt=media>) — 2704×2400, `just m3-spec-images foundations/layout/breakpoints` → `.m3-spec-cache/images/foundations/layout/breakpoints/large-extra-large-9.png`

Consider how a large layout should change at smaller breakpoints

<!-- /m3-spec:row -->
