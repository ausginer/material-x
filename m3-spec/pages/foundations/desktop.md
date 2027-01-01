# Design for desktop

This is a copy. The official page wins wherever this copy differs. Official pages:

- Overview: <https://m3.material.io/foundations/desktop/overview>
- Layout: <https://m3.material.io/foundations/desktop/layout>
- Components: <https://m3.material.io/foundations/desktop/components>
- Interaction: <https://m3.material.io/foundations/desktop/interaction>

Material Design 3 content by Google LLC, from the official pages above, under CC BY 4.0 (<https://creativecommons.org/licenses/by/4.0/>). Modified: converted to Markdown, without the site's chrome, images and baseline content, and with token values from tproc's store at its release ⟨2026-12-17_12-20-16⟩. This project isn't affiliated with, sponsored by or endorsed by Google. Page release 2026-12-17_12-20-16, pulled on 2026-12-30.

Create desktop experiences with adaptive layouts and multiple inputs

## Overview

- People can use any Android app in a desktop environment by opening it on a Chromebook or Googlebook, docking a tablet to a folio, or connecting a phone to an external monitor
- Design apps so they’re easy to use on desktop, rather than feeling like a stretched mobile app
- Take advantage of the expanded space and longer viewing distances, and consider denser layouts that show more information at once
- Use adaptive [components](desktop.md#components) and [layouts](layout/layout-overview.md#adaptive-design) so apps scale smoothly across [breakpoints](layout/breakpoints.md)
- Support external devices for efficient navigation across every input type, including mice, trackpads, and physical keyboards

### Availability & resources

| Type | Resource | Status |
| --- | --- | --- |
| Design | [M3 Design Kit](https://www.figma.com/community/file/1035203688168086460) (Figma) | Available |
| Design | [Android design guidelines](https://developer.android.com/design/ui/desktop) | Available |
| Design | [Material layout guidelines](layout/layout-overview.md#overview) | Available |
| Implementation | [Android large screen dev docs](https://developer.android.com/guide/topics/large-screens) | Available |
| Implementation | [Jetpack Compose](https://developer.android.com/jetpack/androidx/releases/compose-material3) | Available |
| Implementation | [Android media query API](https://developer.android.com/develop/adaptive-apps/guides/mediaquery) | Available |

### Design principles

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Adaptive from the start

Adapting an app to the desktop experience shouldn’t be an afterthought. Design an app's layout and information hierarchy in a flexible and modular way, so it can seamlessly adapt from mobile to a larger screen.

[More on adaptive design](layout/layout-overview.md#adaptive-design)

<!-- m3-spec:cell {"share":2} -->

![4 devices: tablet, mobile, laptop, and desktop.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmvpre9e5-01_VQA.png?alt=media>) — 2048×976, `just m3-spec-images foundations/desktop` → `.m3-spec-cache/images/foundations/desktop/overview-1.png`

Design layouts to adapt seamlessly from mobile to expanded windows

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### More screen, more done

Use the expanded window to show more information in a denser layout. Don’t simply scale elements to fill empty space.  
[More on desktop layouts](desktop.md#layout)

<!-- m3-spec:cell {"share":2} -->

![Desktop document editor showing full-page text beside an open comments side panel in a single expanded window.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmvprefje-02_VQA.png?alt=media>) — 1352×600, `just m3-spec-images foundations/desktop` → `.m3-spec-cache/images/foundations/desktop/overview-2.png`

On desktop, use dense layouts to take advantage of the large screen

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Refine the motion

Desktop transitions can be faster with small elements and short distances because the screen is unobstructed. When moving large elements across long distances, slow down or simplify transitions to prevent visual overwhelm.

<!-- m3-spec:cell {"share":2} -->

Video: In mobile and desktop email views, a navigation rail collapses and expands at different speeds. — 4096×1952, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmvjpxskt-GM3%20-%20Desktop%20-%20Overview%20-%20Refine%20motion%20-%20IA%20-%20v06.mp4?alt=media>

Motion duration should adjust based on distance and element size

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Multitasking at the core

People expect to work on more than one thing at a time on desktop. While the multi-window OS supports working across apps, allow people to multitask within an app too.

<!-- m3-spec:cell {"share":2} -->

![Overlapping desktop windows showing a multi-pane email app and a video playing in the left corner.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmvpremlj-04%20-%20static_VQA.png?alt=media>) — 5408×2400, `just m3-spec-images foundations/desktop` → `.m3-spec-cache/images/foundations/desktop/overview-3.png`

In-app panels and multi-window views support concurrent workflows

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Balance efficiency with simplicity

While mobile design focuses on simplicity, people expect to accomplish more in fewer steps on desktop.

Balance shorter task flows with clear layouts to avoid overwhelming people with information.

<!-- m3-spec:cell {"share":2} -->

![Desktop photo app with a collapsed navigation rail, organized multi-column image grid in the primary pane, and item details in a supporting pane.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmvpretu4-05_VQA.png?alt=media>) — 5408×2400, `just m3-spec-images foundations/desktop` → `.m3-spec-cache/images/foundations/desktop/overview-4.png`

Desktop workflows should balance density with visual clarity

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### All input types are equally important

People frequently switch between touch, pointer, and physical keyboard inputs while on desktop. Support pointer and keyboard interactions to ensure efficient navigation across every input type.  
[More on desktop interactions](desktop.md#interaction)

<!-- m3-spec:cell {"share":2} -->

![3 inputs: hands using touch on a screen, typing on a physical keyboard, and controlling a mouse.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmvprf1h8-06_VQA.png?alt=media>) — 2048×976, `just m3-spec-images foundations/desktop` → `.m3-spec-cache/images/foundations/desktop/overview-5.png`

Support all input types, including touch, keyboard, and pointer

<!-- /m3-spec:row -->

## Layout

### Adaptive desktop layouts

Desktop apps typically open at medium or large [breakpoints](layout/breakpoints.md) and can expand to extra-large. The quality bar is higher because of the larger window sizes and people’s expectation for greater information density. Make sure the app makes good use of the expanded space.  
Use these guidelines to scale a mobile app to a desktop layout.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Use adaptive pane layouts

Consider using multi-column or multi-pane layouts for [medium](layout/breakpoints.md#medium), [large](layout/breakpoints.md#large--extra-large), and [extra-large breakpoints](layout/breakpoints.md#large--extra-large) to show more content at once.

If keeping a single pane on desktop, cap and center the content width to avoid looking like a stretched phone UI.

[More on pane layouts](layout/scaffold.md#panes)

<!-- m3-spec:cell {"share":2} -->

![A mobile app shown on desktop is capped and centered on the screen.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmvprmd1n-01.png?alt=media>) — 5204×2480, `just m3-spec-images foundations/desktop` → `.m3-spec-cache/images/foundations/desktop/layout-1.png`

Cap and center content in single-pane layouts to avoid stretched views

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Consider navigation & usability

Start with Material canonical layouts to automatically adapt mobile layouts to fill the available space on desktop. These make app navigation simple and predictable:

- [Feed](layout/canonical-examples.md#feed): For long scrolling pages of content
- [List-detail](layout/canonical-examples.md#list-detail): For selecting and opening an item, like chat or email
- [Supporting pane](layout/canonical-examples.md#supporting-pane): For showing additional tools or supporting information

[More canonical layout examples](layout/canonical-examples.md#overview)

<!-- m3-spec:cell {"share":2} -->

![A desktop app has an expanded navigation rail and a supporting pane with a list of “Lessons in this course.”](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmvprmjek-02.png?alt=media>) — 5408×2400, `just m3-spec-images foundations/desktop` → `.m3-spec-cache/images/foundations/desktop/layout-2.png`

Add columns or panes to support faster navigation and richer workflows

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Adapt components

Material components can adapt their layout across breakpoints to optimize space and support mouse and keyboard inputs.

For example, at medium and larger breakpoints, changing the [navigation bar](../components/navigation-bar.md#overview) to a [navigation rail](../components/navigation-rail.md#overview) gives more vertical space to the content.

[More on adapting components for desktop](desktop.md#components)

<!-- m3-spec:cell {"share":2} -->

![A clock timer mobile UI has a navigation bar which switches to a navigation rail on a tablet.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmvprmpsb-03_VQA.png?alt=media>) — 1352×1164, `just m3-spec-images foundations/desktop` → `.m3-spec-cache/images/foundations/desktop/layout-3.png`

A navigation bar on mobile should adapt to a navigation rail in larger windows

<!-- /m3-spec:row -->

## Components

### Adapt components for desktop experiences

Components like [navigation rails](../components/navigation-rail.md#overview), [menus](../components/menus.md#overview), [side sheets](../components/side-sheets.md#overview), [dialogs](../components/dialogs.md#overview), and [carousels](../components/carousel.md#overview) are optimized for larger screens and desktop inputs.

#### Don’t overstretch components

While full-width [buttons](../components/buttons.md#overview) and [text fields](../components/text-fields.md#overview) work well on mobile, they can feel imprecise on large screens. On desktop, maintain default component widths and padding, and don’t stretch these components to fill the pane.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Use navigation rails

If a mobile app uses a [navigation bar](../components/navigation-bar.md#overview), switch to a navigation rail at [medium breakpoints](layout/breakpoints.md#medium) and above.

At [extra-large breakpoints](layout/breakpoints.md#large--extra-large), consider expanding the navigation rail by default to improve label readability.

<!-- m3-spec:cell {"share":2} -->

Video: A collapsed navigation rail in a clock app expands and shows more menu items. — 1352×1164, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmvjtxssk-GM3_Expressive_Nav-Rail_Guidelines_27_IA_V07.mp4?alt=media>

Use navigation rails at medium breakpoints and above, and consider expanding them by default at extra-large breakpoints

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Replace bottom sheets

On mobile, [bottom sheets](../components/bottom-sheets.md#overview) are easy to reach, and their attachment to the device edge and scrim creates an immersive view.

However, on desktop, bottom sheets often require excessive cursor travel and can obstruct primary content. For an improved desktop experience, consider replacing bottom sheets with:

- Context menus
- Side sheets
- Dialogs

If using a bottom sheet on desktop, it must be detached from the bottom edge of the window.

<!-- m3-spec:cell {"share":2} -->

![Mobile map UI with a bottom sheet anchored to the bottom edge with 6 actions.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmvjtyb09-03.png?alt=media>) — 1352×920, `just m3-spec-images foundations/desktop` → `.m3-spec-cache/images/foundations/desktop/components-1.png`

Bottom sheets provide an easy-to-reach view on mobile devices

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

##### Context menus

Use right-click [context menus](../components/menus.md#overview) when replacing bottom sheets triggered by press-and-hold or overflow actions on mobile.

<!-- m3-spec:cell {"share":2} -->

![Satellite map on desktop with a context menu with 5 actions next to a pointer cursor.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmvl2iup2-04.png?alt=media>) — 1352×600, `just m3-spec-images foundations/desktop` → `.m3-spec-cache/images/foundations/desktop/components-2.png`

Replace press-and-hold bottom sheets with right-click context menus on desktop

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

##### Side sheets

Use a [side sheet](../components/side-sheets.md#overview) with no scrim to show complex tools or configuration panels on desktop without obstructing the main content.

<!-- m3-spec:cell {"share":2} -->

![Satellite map on desktop with a side sheet with 6 location options.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmvl2j87m-05.png?alt=media>) — 1352×600, `just m3-spec-images foundations/desktop` → `.m3-spec-cache/images/foundations/desktop/components-3.png`

On desktop, use side sheets to display tools or configuration panels alongside the main content

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

##### Dialogs

Use a [dialog](../components/dialogs.md#overview) when replacing modal bottom sheets that require a decision, since attention on desktop is focused higher on the screen.

<!-- m3-spec:cell {"share":2} -->

![Satellite map on desktop with a centered dialog displaying pin coordinates and 2 action buttons.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmvl2jobv-06.png?alt=media>) — 1352×600, `just m3-spec-images foundations/desktop` → `.m3-spec-cache/images/foundations/desktop/components-4.png`

On desktop, use a dialog to keep important decisions in the person's line of sight

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Ensure carousels work with desktop inputs

For better cursor and keyboard interaction control, [carousels](../components/carousel.md#overview) can display direct targets for navigation when [hovered](interaction/states.md#applying-states).  
Only hero carousels have built-in next and previous actions. If adding these buttons to other carousels, they should appear when the carousel is hovered or focused.  
Consider adding a **Show all** button near the carousel to give people a persistent way to view all items.

<!-- m3-spec:cell {"share":2} -->

Video: Photo carousel on desktop that scrolls horizontally. When a pointer hovers on it, previous and next buttons appear at the leading and trailing edges. — 1352×1166, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmvju3y1g-GM3-%20Desktop%20-%20Components%20-%20Carousel%20-%20IA%20-%20V02.mp4?alt=media>

When hovered, a multi-browse carousel can show next and previous buttons

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Hero and full-screen carousels can also include pagination dots for quicker navigation.

<!-- m3-spec:cell {"share":2} -->

![Photo carousel on desktop with a hero-centered item and dot pagination showing 5 total items.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmvju2q8t-08.png?alt=media>) — 1352×1166, `just m3-spec-images foundations/desktop` → `.m3-spec-cache/images/foundations/desktop/components-5.png`

A hero-centered carousel can show dot pagination

<!-- /m3-spec:row -->

##### Scrolling carousels on desktop

People can use a mouse wheel to scroll vertical hero carousels, or hold **Shift** to scroll horizontal carousels. On touchpad, people can scroll using a two-finger swipe. A single-pointer alternative is also required.

## Interaction

### Support desktop interactions & inputs

People navigate desktop apps using touch, pointer devices, and physical keyboards. To make sure interactions like drag and drop, zoom, and refresh work across inputs:

- Provide single-click controls
- Support keyboard shortcuts
- Show clear hover and focus states

### Drag & drop

Drag and drop allows people to quickly move or copy files, text, [cards](../components/cards.md#overview), [list](../components/lists.md#overview) items, or [input chips](../components/chips.md#overview).

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Provide clear visual feedback

Use Material [states](interaction/states.md#overview) to give clear feedback throughout a drag-and-drop interaction:

- When dragging starts, apply the [dragged state](interaction/states.md#applying-states) and [elevation](../styles/elevation.md#overview) to create depth and focus
- Make the dragged item translucent so drop targets are visible beneath it
- Highlight valid drop targets with a border or insertion point when an item hovers above them

All drag-and-drop actions should include a single-click alternative, like a + [icon button](../components/icon-buttons.md#overview) that opens a [menu](../components/menus.md#overview) to upload an image without dragging.

<!-- m3-spec:cell {"share":2} -->

![Laptop with photo and chat apps open. A hand cursor drags a semi-transparent photo tile into the chat attachment field.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmvps4r9t-01_VQA.png?alt=media>) — 2900×1382, `just m3-spec-images foundations/desktop` → `.m3-spec-cache/images/foundations/desktop/interaction-1.png`

Represent dragged items with translucent images to keep drop targets visible

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Show clear error states

Display a prohibitive cursor symbol when hovering over invalid drop targets.

If an item is dropped where the action can't be completed, it should return to its original location or visually dissolve.

<!-- m3-spec:cell {"share":2} -->

![A cursor with a red blocked badge drags a photo tile over a read-only pane in a desktop photo app.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmvps8nfj-02.png?alt=media>) — 1390×662, `just m3-spec-images foundations/desktop` → `.m3-spec-cache/images/foundations/desktop/interaction-2.png`

Display a prohibitive cursor symbol over invalid drop targets

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Make pointer dragging instant

Pointer dragging should be instantaneous, unlike touch interactions that often require a long press.

<!-- m3-spec:cell {"share":2} -->

Video: On a laptop, a clock app time is dragged and dropped instantly into a new location, compared to a long press on mobile. — 4096×1952, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmvjutkyl-GM3%20-%20Desktop%20-%20Interaction%20-%20Pointer%20efficientcy%20-%20IA%20-v05.mp4?alt=media>

Pointer drag interactions should be performed instantly

<!-- /m3-spec:row -->

### Zooming & panning

Support zooming and panning across pointer, keyboard, and touch inputs so people can efficiently navigate large-scale content.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Provide multiple ways to zoom

On desktop, people should be able to zoom with keyboard shortcuts, scroll actions, and touch gestures:

- Zoom-first content: Scroll to zoom in and out on a map
- Pan-first content: Hold **Control** or **Cmd** while scrolling a canvas
- Single-pointer control: Include dedicated + and - icon buttons
- Touchpads: Support a two-finger pinch-to-zoom gesture

<!-- m3-spec:cell {"share":2} -->

![Satellite map window with a location card, and trailing zoom + and - icon buttons.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmvps8wx6-04.png?alt=media>) — 2900×1382, `just m3-spec-images foundations/desktop` → `.m3-spec-cache/images/foundations/desktop/interaction-3.png`

Include dedicated **+** and **-** buttons as an accessible single-pointer zoom alternative

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Adapt panning interactions

For zoom-first content, people should be able to pan by clicking and dragging with a mouse or touchpad once zoomed in.

For pan-first content, people should be able to pan by:

- Scrolling vertically, or holding **Shift** and scrolling horizontally
- Swiping with two fingers on a touchpad

<!-- m3-spec:cell {"share":2} -->

Video: Satellite map window showing a pointer over alpine terrain. The map is zoomed in then pans. — 2900×1382, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmvjv5650-GM3%20-%20Desktop%20-%20Interaction%20-%20Panning%20-%20IA%20-v02.mp4?alt=media>

People should be able to swipe, scroll, or click and drag to pan zoomed-in content

<!-- /m3-spec:row -->

### Secondary actions

To save screen space and reduce visual complexity on desktop, consider hiding secondary actions and revealing them only when necessary.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Use context menus

A [context menu](../components/menus.md#overview) helps people maintain focus in the main window during element-specific tasks, like copy and paste.

Context menus should open with a secondary click, a long press, or an overflow icon button.

<!-- m3-spec:cell {"share":2} -->

![Satellite map window showing a floating menu of 6 actions beside the pointer and a trailing location card.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmvps9gug-06.png?alt=media>) — 2900×1382, `just m3-spec-images foundations/desktop` → `.m3-spec-cache/images/foundations/desktop/interaction-4.png`

Context menus open with a secondary click, a long press, or an overflow icon

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Reveal actions on hover

Secondary actions can also appear when a cursor or stylus hovers over an area.

Don’t use hover as the only way to access these actions.

<!-- m3-spec:cell {"share":2} -->

![On a satellite map, a hand cursor hovers over Tremorgio Lake to reveal a location card with a "Save to atlas" button.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmvps9nla-07.png?alt=media>) — 2900×1382, `just m3-spec-images foundations/desktop` → `.m3-spec-cache/images/foundations/desktop/interaction-5.png`

Secondary actions can appear on hover

<!-- /m3-spec:row -->

### Making multiple selections

Multi-select helps people complete bulk actions.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

On desktop, people can use the following pointer and keyboard interactions to select multiple items:

- Select one-by-one: **Control** + click. or **Cmd** + click (Mac)
- Select a range: **Shift** + click
- Select a group: Click + drag
- Select all: **Control** + A, or **Cmd** + A (Mac)

<!-- m3-spec:cell {"share":2} -->

![Desktop journal app with 3 items selected.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmvps9ueq-08.png?alt=media>) — 2900×1382, `just m3-spec-images foundations/desktop` → `.m3-spec-cache/images/foundations/desktop/interaction-6.png`

People can select multiple items using **Shift** + click

<!-- /m3-spec:row -->

### Refreshing

When designing a refresh action, make sure to consider all input types.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

On desktop, people can refresh a page by pressing **Control** + R, or **Cmd** + R on Mac.

Include a dedicated button so people using non-touch pointer devices or assistive technologies can refresh content with a single click.

<!-- m3-spec:cell {"share":2} -->

![Browser window showing a course page with a selected reload icon in the search bar.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmvpsa34l-09.png?alt=media>) — 2900×1382, `just m3-spec-images foundations/desktop` → `.m3-spec-cache/images/foundations/desktop/interaction-7.png`

Include a dedicated button for people to refresh content

<!-- /m3-spec:row -->
