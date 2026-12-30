# Canonical layout examples

This is a copy. The official page wins wherever this copy differs. Official pages:

- Overview: <https://m3.material.io/foundations/layout/canonical-examples/overview>
- Feed: <https://m3.material.io/foundations/layout/canonical-examples/feed>
- List-detail: <https://m3.material.io/foundations/layout/canonical-examples/list-detail>
- Supporting pane: <https://m3.material.io/foundations/layout/canonical-examples/supporting-pane>

Material Design 3 content by Google LLC, from the official pages above, under CC BY 4.0 (<https://creativecommons.org/licenses/by/4.0/>). Modified: converted to Markdown, without the site's chrome, images and baseline content, and with token values from tproc's store at its release ⟨2026-12-01_23-50-07⟩. This project isn't affiliated with, sponsored by or endorsed by Google. Page release 2026-12-17_12-20-16, pulled on 2026-12-30.

Canonical layout examples are designs for common screen layouts across all breakpoints

## Overview

Canonical layout examples demonstrate how to implement the layout [scaffold](scaffold.md). They’re also available in code to provide a strong starting point for your product.

Each layout example considers common use cases and components to address expectations and user needs for how products adapt across [breakpoints](breakpoints.md) (previously window size classes).

![A messaging app on desktop mapping bar, rail, and pane regions.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp72kkvb-LD%20adapt%20C.png?alt=media>) — 2048×1200, `just m3-spec-images foundations/layout/canonical-examples` → `.m3-spec-cache/images/foundations/layout/canonical-examples/overview-1.png`

A layout scaffold can include bar, rail, and pane regions

### Availability & resources

| Type | Resource | Status |
| --- | --- | --- |
| Design | [M3 Design Kit (Figma)](https://www.figma.com/community/file/1035203688168086460) | Available |
| Implementation | [Jetpack Compose: Canonical layouts](https://developer.android.com/develop/ui/compose/layouts/adaptive/canonical-layouts) | Available |
| Implementation | [Android Views (MDC-Android): Canonical layouts](https://github.com/android/user-interface-samples/tree/main/CanonicalLayouts) | Available |
| Implementation |   |   |

### Examples

There are three canonical layout examples: feed, list-detail, and supporting pane. Each example has configurations for compact, medium, and expanded breakpoints.

Use these canonical examples as a starting point to create layouts for a product.

#### Feed

Use a feed layout to arrange elements like cards in a configurable grid for a quick, convenient view of a large amount of content.

[More on feed layouts](canonical-examples.md#feed)

![A course list in a feed layout at a medium breakpoint. 8 cards in a single pane, with bar above and leading rail.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp72yab6-Feed%20adapt%20B.png?alt=media>) — 2048×1200, `just m3-spec-images foundations/layout/canonical-examples` → `.m3-spec-cache/images/foundations/layout/canonical-examples/overview-2.png`

#### List-detail

Use a list-detail layout to display explorable lists of items alongside each item’s details. This layout divides the window into two side-by-side panes.

[More on list-detail layouts](canonical-examples.md#list-detail)

![List-detail layout of a messaging app. Pane 1 lists all conversations. Pane 2 shows the selected message.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp72ypkq-LD%20adapt%20B.png?alt=media>) — 2048×1200, `just m3-spec-images foundations/layout/canonical-examples` → `.m3-spec-cache/images/foundations/layout/canonical-examples/overview-3.png`



#### Supporting pane

Use a supporting pane layout to organize content into primary and secondary sections:

- Primary display area: Contains the main content and occupies the majority of the window (typically about two-thirds)
- Secondary display area: Presents supporting content in a panel that takes up the remainder of the space

[More on supporting pane layouts](canonical-examples.md#supporting-pane)

![Supporting pane layout. The primary pane shows course details. The secondary pane lists “Lessons in this course”.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp72z1no-SP%20adapt%20B.png?alt=media>) — 2048×1200, `just m3-spec-images foundations/layout/canonical-examples` → `.m3-spec-cache/images/foundations/layout/canonical-examples/overview-4.png`

### Advanced custom layouts

To create a custom layout, build on top of canonical layouts or layer [scaffold](scaffold.md) elements.

#### Layering

Use the [levitate](scaffold.md#panes) adaptive strategy to create a layered layout. Layering panes above other content can create a focused, task-oriented experience such as:

- Reviewing a shopping basket
- Responding to comments
- Creating a calendar event

![Custom layout. A shopping basket floats above a clothing product page.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp731djr-ACL%20Adapt%20B2.png?alt=media>) — 2048×1200, `just m3-spec-images foundations/layout/canonical-examples` → `.m3-spec-cache/images/foundations/layout/canonical-examples/overview-5.png`

Layering panes helps people focus on a specific task

## Feed

A feed layout uses a grid composition to enable quick content browsing and discovery. Key use cases include news, photos, and social media.

![Education app using a feed layout.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp736am6-Feed%20adapt%20hero.png?alt=media>) — 2028×1100, `just m3-spec-images foundations/layout/canonical-examples` → `.m3-spec-cache/images/foundations/layout/canonical-examples/feed-1.png`

Feed layouts help people quickly browse and discover content

### Usage

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Use a feed layout to show different pieces of content through cards and lists.  
Feeds support displays of almost any size as grids can adapt from single to multi-column.

<!-- m3-spec:cell {"share":2} -->

![An education app has 2 columns on mobile, and 4 columns on a tablet.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp51zufq-02.png?alt=media>) — 2704×1200, `just m3-spec-images foundations/layout/canonical-examples` → `.m3-spec-cache/images/foundations/layout/canonical-examples/feed-2.png`

Feed layouts can adapt the number of columns across breakpoints

<!-- /m3-spec:row -->

### Dividing space

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

A feed composition is flexible enough to allow for content with varying proportions and sizing.

<!-- m3-spec:cell {"share":2} -->

![Feed layout in a medium window with 2 panes. 1 pane has 2 columns of small cards and the other has 1 large card.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp521zfz-03.png?alt=media>) — 2704×1200, `just m3-spec-images foundations/layout/canonical-examples` → `.m3-spec-cache/images/foundations/layout/canonical-examples/feed-3.png`

Feeds can organize content of different sizes, like using small and large cards

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Use size and position to establish relationships among content elements.

Feed items should reflow when the amount of available space changes like:

- Rotating or unfolding a device
- Entering multi-window mode

The order of items is determined by their position.

[More on adaptive design for cards](../../components/cards.md#guidelines)

<!-- m3-spec:cell {"share":2} -->

![Lead article image is prominent in a 2-pane news feed.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp528i2s-04.png?alt=media>) — 2704×1200, `just m3-spec-images foundations/layout/canonical-examples` → `.m3-spec-cache/images/foundations/layout/canonical-examples/feed-4.png`

Feed items can change size to group content

<!-- /m3-spec:row -->

### Across breakpoints

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Compact

A feed layout should stack vertically, like a list of cards with individual items filling the width of the pane.

<!-- m3-spec:cell {"share":2} -->

![Cards in 2 feed layouts, compact and expanded.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp52hmfv-05.png?alt=media>) — 2704×1200, `just m3-spec-images foundations/layout/canonical-examples` → `.m3-spec-cache/images/foundations/layout/canonical-examples/feed-5.png`

In compact windows, the cards in a feed stack vertically, filling the full width:

1. Compact breakpoint
2. Expanded breakpoint

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Medium

A feed layout can support components with different widths and be split across multiple columns.

<!-- m3-spec:cell {"share":2} -->

![In a medium window, 4 equal-width columns of cards in a feed layout.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp52jmhc-06.png?alt=media>) — 2704×1200, `just m3-spec-images foundations/layout/canonical-examples` → `.m3-spec-cache/images/foundations/layout/canonical-examples/feed-6.png`

Feed layouts can add columns in a medium window

<!-- /m3-spec:row -->

#### Expanded, large, & extra-large

A feed layout can support components with different widths and be split across multiple columns. The number of columns should usually increase at expanded breakpoints.

![Expanded window has wider columns than a compact window.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp52lhar-07.png?alt=media>) — 4096×1200, `just m3-spec-images foundations/layout/canonical-examples` → `.m3-spec-cache/images/foundations/layout/canonical-examples/feed-7.png`

Column width can increase at larger breakpoints

## List-detail

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Many layouts can be split into a list view and a detail view.

Key use cases for this layout include parent-child pairings of information like:

- Text message + conversation
- File browser + open folder
- Musical artist + album detail
- Settings + category detail
- Email inbox + selected email

<!-- m3-spec:cell {"share":2} -->

![An email app in a list-detail layout at a medium breakpoint.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp7394ub-LD%20adapt%20C.png?alt=media>) — 1352×793, `just m3-spec-images foundations/layout/canonical-examples` → `.m3-spec-cache/images/foundations/layout/canonical-examples/list-detail-1.png`

1. List
2. Detail

<!-- /m3-spec:row -->

### Usage

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Use the list-detail layout for quickly accessing details of an item from a long list of content.

Examples include:

- Showing a series of conversations and a text message
- Browsing files and seeing their details
- Browsing multiple albums and seeing individual track information

<!-- m3-spec:cell {"share":2} -->

![Several stacked cards make up the list area on the left pane, while the detail area is a single section on the right pane.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp52v68p-02.png?alt=media>) — 2704×1200, `just m3-spec-images foundations/layout/canonical-examples` → `.m3-spec-cache/images/foundations/layout/canonical-examples/list-detail-2.png`

Simplified diagram of:

1. List area
2. Detail area

<!-- /m3-spec:row -->

#### Dividing space

![Compact windows have 1 pane, while medium and expanded windows can have 2 panes for list-detailed views.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp52wfuu-03.png?alt=media>) — 4096×1200, `just m3-spec-images foundations/layout/canonical-examples` → `.m3-spec-cache/images/foundations/layout/canonical-examples/list-detail-3.png`

The most basic list-detail views for compact, medium, and expanded layouts

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

A list-detail layout uses two panes. Depending on the breakpoint, the two panes may appear together in the same layout or across separate layouts.

List-detail layouts use the same pane guidance as all single and two-pane layouts, including special behavior for foldables.

<!-- m3-spec:cell {"share":2} -->

| **Breakpoint (dp)** | **Visible panes** |
| --- | --- |
| Compact (0-599) | 1 pane |
| Medium (600-839) | 1 (recommended) or 2 panes |
| Expanded (840+) | 2 panes |
| Large (1200-1599) | 2 panes |
| Extra-large (1600+) | 2 panes |

<!-- /m3-spec:row -->

### Across breakpoints

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Compact

- Use a single-pane layout
- Only one view is visible at a time, either list or detail

<!-- m3-spec:cell {"share":2} -->

![Single-pane layout on 3 devices at compact breakpoints.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp533vzf-04.png?alt=media>) — 2704×1200, `just m3-spec-images foundations/layout/canonical-examples` → `.m3-spec-cache/images/foundations/layout/canonical-examples/list-detail-4.png`

1. Phone in portrait orientation
2. Closed foldable
3. Tablet in split-screen mode

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Medium

- Use a single-pane layout for information-dense content or deep focus

<!-- m3-spec:cell {"share":2} -->

![Single-pane layout on a foldable open flat and a tablet in portrait orientation.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp535cbt-05.png?alt=media>) — 2704×1200, `just m3-spec-images foundations/layout/canonical-examples` → `.m3-spec-cache/images/foundations/layout/canonical-examples/list-detail-5.png`

1. Foldable open flat
2. Tablet in portrait orientation

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

- Use a two-pane layout to browse collections and switch between items quickly
- To maximize horizontal space for two-pane layouts, use a bottom [navigation bar](../../components/navigation-bar.md#overview) or modal [navigation rail](../../components/navigation-rail.md#overview)

<!-- m3-spec:cell {"share":2} -->

![2-pane layout on a foldable open flat and a tablet in portrait orientation.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp537scf-06.png?alt=media>) — 2704×1900, `just m3-spec-images foundations/layout/canonical-examples` → `.m3-spec-cache/images/foundations/layout/canonical-examples/list-detail-6.png`

1. Foldable open flat
2. Tablet in portrait orientation

<!-- /m3-spec:row -->

#### Expanded, large, & extra-large

- Use a two-pane layout

![2-pane layout on a phone and tablet, both in landscape orientation.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp538uu5-07.png?alt=media>) — 4096×1200, `just m3-spec-images foundations/layout/canonical-examples` → `.m3-spec-cache/images/foundations/layout/canonical-examples/list-detail-7.png`

1. Phone in landscape orientation
2. Tablet in landscape orientation

### Behavior

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Single vs two-pane

- Back button: Appears in detail view only for single-pane layouts
- Selected state: Appears only in list view for two-pane layouts
- Visual focus: Use [explicit and implicit grouping](grids-spacing.md#spacing) to direct focus in two-pane layouts

<!-- m3-spec:cell {"share":2} -->

![A 2-pane layout shows a selected list item. A single-pane layout uses a Back button to return to the list.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp53b085-08.png?alt=media>) — 2704×1200, `just m3-spec-images foundations/layout/canonical-examples` → `.m3-spec-cache/images/foundations/layout/canonical-examples/list-detail-8.png`

1. Use a selection state in two-pane layouts only
2. Use a back button in single-pane layouts only

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Transitioning between layouts

The amount of available space is dynamic and changes based on how someone uses a device, such as rotating or unfolding it, or entering multi-window mode.

<!-- m3-spec:cell {"share":2} -->

Video: Device rotating from landscape to portrait mode, reducing layout panes from 2 to 1. — 2704×2094, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp53duna-lxygxf8i-Canonical_List-Detail_1.mp4?alt=media>

A two-pane layout adapts to a single-pane layout when a device rotates from an expanded to medium breakpoint

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

##### No selected list item

A single-pane layout shows a list view, while a two-pane layout shows placeholder content in the detail pane.

In some cases, such as multi-select, the most recently used pane should stay visible when switching to single-pane layout.

<!-- m3-spec:cell {"share":2} -->

Video: No item selected on a folded device. When unfolded, the detail pane is empty. — 2704×2094, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flxyh497r-Canonical_List-Detail_2.mp4?alt=media>

If no item is selected when a foldable opens, the detail pane displays an empty state

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

##### Selected list item

When switching from a single- to two-pane layout, both panes should be shown and the selected item’s details are visible.

When going from a two- to single-pane layout, the view depends on the product:

- The detail pane should typically show in a single-pane layout, and an app bar appears
- If the product supports selection without deep navigation, like multi-select, the list view can show with the item selected
- Consistency is key: If a layout showed the list view previously, it should return to that view when returning to a single pane

<!-- m3-spec:cell {"share":2} -->

Video: Item selected on a folded device. When unfolded, the detail view shows the item. — 2704×2094, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp54burn-lxyh80t8-Canonical_List-Detail_3.mp4?alt=media>

If an item is selected when a foldable opens, the detail pane shows that item

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

<!-- m3-spec:cell {"share":2} -->

Video: Item selected on an unfolded device. When folded, only the detail view shows. — 2704×2094, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flxyhcqmk-Canonical_List-Detail_4.mp4?alt=media>

When a foldable closes with an item selected, the single pane shows the detail view

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

##### Persistent states

In most cases, a state should be saved when navigating between detail views. This includes read and unread content.

<!-- m3-spec:cell {"share":2} -->

Video: Scroll position is kept after folding or unfolding the device. — 2704×2094, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp54fy4m-lxyhgczm-Canonical_List-Detail_5.mp4?alt=media>

Detail views should retain their scroll position when navigating to other items

<!-- /m3-spec:row -->

## Supporting pane

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The supporting pane layout organizes content into primary and secondary areas.

The primary area contains the main content and occupies the majority of the space. The secondary area contains supporting content.

Key use cases for supporting pane layouts include:

- Productivity
- Document editing and commenting
- Content and media browsing

<!-- m3-spec:cell {"share":2} -->

![A video app has the main content in the primary area and “up next” content is listed in the secondary area.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp54jbnh-01.png?alt=media>) — 2704×1200, `just m3-spec-images foundations/layout/canonical-examples` → `.m3-spec-cache/images/foundations/layout/canonical-examples/supporting-pane-1.png`

Supporting pane layouts organize content into primary and secondary areas

<!-- /m3-spec:row -->

### Usage

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Use the supporting pane layout when the secondary content is only meaningful in relation to the primary content.

For content with a parent-child relationship, use a [list-detail layout](https://m3.material.io/m3/pages/canonical-layouts/list-detail/) instead.

<!-- m3-spec:cell {"share":2} -->

![The supporting pane has vertically stacked cards.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp54n3m1-02.png?alt=media>) — 2704×1200, `just m3-spec-images foundations/layout/canonical-examples` → `.m3-spec-cache/images/foundations/layout/canonical-examples/supporting-pane-2.png`

Supporting panes provide contextual info for the primary area

<!-- /m3-spec:row -->

### Dividing space

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The window is divided between a focus pane and a supporting pane.

Depending on the breakpoint, the supporting pane may appear below or beside the focus pane.

<!-- m3-spec:cell {"share":2} -->

![The cards of a supporting pane scroll horizontally across the bottom of the screen.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp54omgc-03.png?alt=media>) — 2704×1200, `just m3-spec-images foundations/layout/canonical-examples` → `.m3-spec-cache/images/foundations/layout/canonical-examples/supporting-pane-3.png`

Supporting panes can appear beside or below the primary area

<!-- /m3-spec:row -->

| Supporting pane placement | Pane width | Breakpoint |
| --- | --- | --- |
| Below | Flexible | Compact or Medium |
| Leading or trailing | Fixed (360 dp) | Expanded |

### Across breakpoints

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Compact

The supporting pane should appear below the focus pane.  
A bottom sheet can be useful for keeping focus on the primary pane while providing access to supporting information.

<!-- m3-spec:cell {"share":2} -->

![2 layouts showing bottom sheets at a compact breakpoint.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp73c5cw-04.png?alt=media>) — 1352×600, `just m3-spec-images foundations/layout/canonical-examples` → `.m3-spec-cache/images/foundations/layout/canonical-examples/supporting-pane-4.png`

Bottom sheets can provide supporting information in compact windows

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Medium

The supporting pane should appear below the focus pane.

<!-- m3-spec:cell {"share":2} -->

![3 cards in a supporting pane are horizontal across the bottom of a tablet.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp54tfu7-05.png?alt=media>) — 2704×1200, `just m3-spec-images foundations/layout/canonical-examples` → `.m3-spec-cache/images/foundations/layout/canonical-examples/supporting-pane-5.png`

Supporting panes appear below the focus pane in medium windows

<!-- /m3-spec:row -->

#### Expanded

The supporting pane should appear on the leading or trailing side of the focus pane.

![The supporting pane is to the right of the primary focus pane on 2 screens.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp73dr78-6.png?alt=media>) — 2048×600, `just m3-spec-images foundations/layout/canonical-examples` → `.m3-spec-cache/images/foundations/layout/canonical-examples/supporting-pane-6.png`

Supporting panes appear beside the focus pane in expanded windows
