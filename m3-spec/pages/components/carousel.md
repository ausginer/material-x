# Carousel

This is a copy. The official page wins wherever this copy differs. Official pages:

- Overview: <https://m3.material.io/components/carousel/overview>
- Specs: <https://m3.material.io/components/carousel/specs>
- Guidelines: <https://m3.material.io/components/carousel/guidelines>
- Accessibility: <https://m3.material.io/components/carousel/accessibility>

Material Design 3 content by Google LLC, from the official pages above, under CC BY 4.0 (<https://creativecommons.org/licenses/by/4.0/>). Modified: converted to Markdown, without the site's chrome, images and baseline content, and with token values from tproc's store at its release ⟨2026-12-17_12-20-16⟩. This project isn't affiliated with, sponsored by or endorsed by Google. Page release 2026-12-17_12-20-16, pulled on 2026-12-30.

## Overview

- Contain visual items like images or video, along with optional label text
- Six layouts: Multi-browse, uncontained, uncontained multi-aspect ratio, hero, center-aligned hero and full-screen
- Layouts can be start-aligned or center-aligned
- Item visuals have a parallax effect when scrolled
- Items change size as they move through the carousel

Video: A carousel being scrolled horizontally. Each carousel item changes shape as it scrolls. — 2048×912, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwuthdnj-GM3-Components-Carousel-Overview-1-v01.mp4?alt=media>

Carousels can show items of various sizes

### Availability & resources

The status of this component on each platform is on the official page: <https://m3.material.io/components/carousel/overview>.

### Updates

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

**November 2025**

New carousel layout:

- Uncontained multi-aspect ratio

**2023**

Additional layouts and configurations:

- Uncontained
- Full-screen
- Centered carousels
- Hero carousel layout
- Multi-browse layout

<!-- m3-spec:cell {"share":2} -->

![Items of different widths in an uncontained multi-aspect ratio layout.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmljue787-02.png?alt=media>) — 1352×820, `just m3-spec-images components/carousel` → `.m3-spec-cache/images/components/carousel/overview-1.png`

New carousel layout: uncontained multi-aspect ratio

<!-- /m3-spec:row -->

### Differences from M2

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

This component is new in Material 3.

- **Shape**: Dynamic carousel items change shape when scrolled
- **Motion**: Carousel items move at a different speed than their content, creating a parallax effect
- **Interaction**: When scrolled, carousel items snap into place to maintain the same layout. Hero carousels swipe through one item at a time. Multi-browse carousels scroll through many items at once.

<!-- m3-spec:cell {"share":2} -->

![Carousel in a contained layout with a large item and a small item.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwur4ddz-3.png?alt=media>) — 1352×820, `just m3-spec-images components/carousel` → `.m3-spec-cache/images/components/carousel/overview-2.png`

Hero carousels scroll through one large item at a time

<!-- /m3-spec:row -->

### Research

The Material Research Team conducted two studies (quantitative and qualitative) with over 200 participants to understand their perspectives of five different carousel designs. The studies measured their understanding of how to interact with each carousel, their expectations of the number of items in each design, and how they expected carousels to be used.

**Summary of findings:**

- Participants thought carousels were a good way to explore many different kinds of content
- A previewed or squished item strongly indicated that there was more content to swipe through
- Participants expected around 10 items in a carousel that scrolled multiple items at once
- While some contexts were considered better for some carousel designs, all designs were considered similarly usable

## Specs

![4 elements of a carousel.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Flyr7cydt-1.png?alt=media>) — 2048×760, `just m3-spec-images components/carousel` → `.m3-spec-cache/images/components/carousel/specs-1.png`

1. Container
2. Large carousel item
3. Medium carousel item
4. Small carousel item

### Tokens & specs

Browse the component elements, attributes, tokens, and their values.

<!-- m3-spec:tokens {"type":"TOKEN_TABLE","componentId":"43a124d2adc8a2ef"} -->
Token values from tproc's store at release 2026-12-17_12-20-16, in the rendered context.

**Carousel item** (`md.comp.carousel-item`)

| Token | Value |
| --- | --- |
| `md.comp.carousel-item.focus.indicator.outline.offset` | md.sys.state.focus-indicator.outer-offset |
| `md.comp.carousel-item.focus.indicator.thickness` | md.sys.state.focus-indicator.thickness |
| `md.comp.carousel-item.focus.indicator.color` | md.sys.color.secondary |
| `md.comp.carousel-item.with-outline.disabled.outline.opacity` | 0.12 |
| `md.comp.carousel-item.with-outline.disabled.outline.color` | md.sys.color.outline |
| `md.comp.carousel-item.with-outline.pressed.outline.color` | md.sys.color.outline |
| `md.comp.carousel-item.with-outline.focus.outline.color` | md.sys.color.on-surface |
| `md.comp.carousel-item.with-outline.outline.color` | md.sys.color.outline |
| `md.comp.carousel-item.with-outline.outline.width` | 1 |
| `md.comp.carousel-item.with-outline.hover.outline.color` | md.sys.color.outline |
| `md.comp.carousel-item.container.shape` | md.sys.shape.corner.extra-large |
| `md.comp.carousel-item.container.shadow-color` | md.sys.color.shadow |
| `md.comp.carousel-item.container.elevation` | md.sys.elevation.level0 |
| `md.comp.carousel-item.container.color` | md.sys.color.surface |
| `md.comp.carousel-item.hover.state-layer.color` | md.sys.color.on-surface |
| `md.comp.carousel-item.hover.state-layer.opacity` | md.sys.state.hover.state-layer-opacity |
| `md.comp.carousel-item.hover.container.elevation` | md.sys.elevation.level1 |
| `md.comp.carousel-item.focus.state-layer.color` | md.sys.color.on-surface |
| `md.comp.carousel-item.focus.state-layer.opacity` | md.sys.state.focus.state-layer-opacity |
| `md.comp.carousel-item.focus.container.elevation` | md.sys.elevation.level0 |
| `md.comp.carousel-item.pressed.state-layer.opacity` | md.sys.state.pressed.state-layer-opacity |
| `md.comp.carousel-item.pressed.state-layer.color` | md.sys.color.on-surface |
| `md.comp.carousel-item.pressed.container.elevation` | md.sys.elevation.level0 |
| `md.comp.carousel-item.disabled.container.elevation` | md.sys.elevation.level0 |
| `md.comp.carousel-item.disabled.container.color` | md.sys.color.surface |
| `md.comp.carousel-item.disabled.container.opacity` | 0.38 |

Left out of this table, deprecated: `md.comp.carousel-item.container.surface-tint-layer.color`.
<!-- /m3-spec:tokens -->

### Color

Color values are implemented through [design tokens](../foundations/design-tokens.md#overview). For design, this means working with color values that correspond with tokens. For implementation, a color value will be a token that references a value. [Learn more about design tokens](../foundations/design-tokens.md#overview)

![2 color roles of a carousel.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Flyr7dtgs-2.png?alt=media>) — 2048×760, `just m3-spec-images components/carousel` → `.m3-spec-cache/images/components/carousel/specs-2.png`

Carousel color roles used for light and dark schemes:

1. Container
2. Surface

### States

[States](../foundations/interaction/states.md#overview) are visual representations used to communicate the status of a component or interactive element. [Learn more about interaction states](../foundations/interaction/states.md#overview)

![5 states of a carousel in light and dark schemes.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm8tafq6c-3.png?alt=media>) — size not given, `just m3-spec-images components/carousel` → `.m3-spec-cache/images/components/carousel/specs-3.png`

1. Enabled
2. Hovered
3. Focused
4. Pressed
5. Disabled

### Carousel item dynamic widths

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

All kinds of carousel items dynamically adapt to the width of the container.

Large items have a customizable maximum width that's used to optimally fit carousel items into the available space.

Small carousel items have a minimum width of 40dp and a maximum width of 56dp.

Items change size as they move through the carousel layout.

<!-- m3-spec:cell {"share":2} -->

![Measurements for a small carousel item.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmi9mff4k-04-3P.png?alt=media>) — 1352×760, `just m3-spec-images components/carousel` → `.m3-spec-cache/images/components/carousel/specs-4.png`

Small carousel items have a minimum and maximum width

<!-- /m3-spec:row -->

### Multi-browse

The multi-browse layout shows at least one large, medium, and small carousel item.

![4 elements of a multi-browse carousel layout.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Flyr7hu8z-5.png?alt=media>) — 2048×760, `just m3-spec-images components/carousel` → `.m3-spec-cache/images/components/carousel/specs-5.png`

1. Container
2. Large carousel item
3. Medium carousel item
4. Small carousel item

#### Measurements

![Measurements of a multi-browse carousel layout.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmi9meptr-06-3P.png?alt=media>) — 2048×760, `just m3-spec-images components/carousel` → `.m3-spec-cache/images/components/carousel/specs-6.png`

Multi-browse carousels have padding on both sides of the container

| Attribute | Value |
| --- | --- |
| Alignment | Vertically centered |
| Leading/trailing padding | 16dp |
| Top/bottom padding | 8dp |
| Padding between elements | 8dp |
| Large item width | Dynamic, or user-set |
| Medium item width | Dynamic |
| Small item width | 40–56dp, dynamic |
| Item corner radius | 28dp |

### Uncontained

The uncontained layout shows items that scroll to the edge of the container.

![4 elements of an uncontained carousel layout.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Flyr7jh4c-7.png?alt=media>) — 2048×760, `just m3-spec-images components/carousel` → `.m3-spec-cache/images/components/carousel/specs-7.png`

1. Container
2. Large carousel item

#### Measurements

![Measurements of an uncontained carousel layout.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmi9mdco2-08-3P.png?alt=media>) — 2048×760, `just m3-spec-images components/carousel` → `.m3-spec-cache/images/components/carousel/specs-8.png`

Uncontained carousel items bleed over the padding on each side when scrolling

| Attribute | Value |
| --- | --- |
| Alignment | Vertically centered |
| Leading padding | 16dp |
| Top/bottom padding | 8dp |
| Padding between elements | 8dp |
| Item corner radius | 28dp |

### Uncontained mutli-aspect ratio

The uncontained multi-aspect ratio layout shows carousel items of various widths.

![4 elements of an uncontained carousel layout](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmi9lyvnk-09-3P.png?alt=media>) — 2048×760, `just m3-spec-images components/carousel` → `.m3-spec-cache/images/components/carousel/specs-9.png`

1. Container
2. Carousel item (16:9)
3. Carousel item (9:16)
4. Carousel item (1:1)
5. Carousel item (3:4)

#### Measurements

![](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmi9m4p2v-10-3P.png?alt=media>) — 2048×760, `just m3-spec-images components/carousel` → `.m3-spec-cache/images/components/carousel/specs-10.png`

Uncontained multi-aspect ratio carousels only have leading padding, with 8dp of padding between items.

| Attribute | Value |
| --- | --- |
| Alignment | Vertically centered |
| Leading padding | 16dp |
| Top/bottom padding | 8dp |
| Padding between elements | 8dp |
| Item corner radius | 28dp |

### Hero

The hero layout shows at least one large item and one small item.

![3 elements of a hero carousel layout.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Flyr7l425-9.png?alt=media>) — 2048×760, `just m3-spec-images components/carousel` → `.m3-spec-cache/images/components/carousel/specs-11.png`

1. Container
2. Large carousel item
3. Small carousel item

#### Measurements

![Measurements of a hero carousel layout.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmi9macpj-12-3P.png?alt=media>) — 2048×760, `just m3-spec-images components/carousel` → `.m3-spec-cache/images/components/carousel/specs-12.png`

Hero carousels have padding on both sides of the container

| Attribute | Value |
| --- | --- |
| Alignment | Vertically centered |
| Leading/Trailing padding | 16dp |
| Top/bottom padding | 8dp |
| Padding between elements | 8dp |
| Large item width | Dynamic |
| Small item width | 40-56dp, dynamic |
| Item corner radius | 28dp |

### Center-aligned hero

The center-aligned hero layout shows at least one large item and two small items.

![3 elements of a center-aligned hero carousel layout.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Flyr7mksj-11.png?alt=media>) — 2048×760, `just m3-spec-images components/carousel` → `.m3-spec-cache/images/components/carousel/specs-13.png`

1. Container
2. Large carousel item
3. Small carousel item

#### Measurements

![Measurements of a center-aligned hero carousel layout.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmi9mb8nd-14-3P.png?alt=media>) — 2048×760, `just m3-spec-images components/carousel` → `.m3-spec-cache/images/components/carousel/specs-14.png`

Center-aligned hero carousels have padding on both sides of the container

| Attribute | Value |
| --- | --- |
| Alignment | Vertically centered |
| Leading/Trailing padding | 16dp |
| Top/bottom padding | 8dp |
| Padding between elements | 8dp |
| Large item width | Dynamic |
| Small item width | 40-56dp, dynamic |
| Item corner radius | 28dp |

### Full-screen

The full-screen layout shows one edge-to-edge large item.

![2 elements of a full-screen carousel layout.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Flyr7o850-13.png?alt=media>) — 2048×2120, `just m3-spec-images components/carousel` → `.m3-spec-cache/images/components/carousel/specs-15.png`

1. Container
2. Large carousel item

#### Measurements

![Measurements of a full-screen carousel layout.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmi9mbqt5-16-3P.png?alt=media>) — 2048×2120, `just m3-spec-images components/carousel` → `.m3-spec-cache/images/components/carousel/specs-16.png`

Full-screen carousels fill the window edge-to-edge

| Attribute | Value |
| --- | --- |
| Alignment | Centered |
| Leading/Trailing padding | 0dp |
| Top/bottom padding | 0dp |
| Padding between elements | 16dp |

## Guidelines

![Carousel items adapting dynamically to device size by shrinking and reducing in number.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwusb1kq-1.png?alt=media>) — 2048×810, `just m3-spec-images components/carousel` → `.m3-spec-cache/images/components/carousel/guidelines-1.png`

Carousel items adapt dynamically based on breakpoint

### Usage

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Carousels display a scrollable list of items. Carousel items emphasize visuals, but can also contain brief text that adapts to the item size.

There are four carousel layouts:

- Multi-browse
- Uncontained
- Hero
- Full-screen

All of these layouts can be centered, though center-aligned hero is the most common centered carousel.

Carousels can scroll in two ways:

- **Default**: Standard scrolling. Recommended for uncontained layouts.
- **Snap-scrolling**: Scrolled items snap to the carousel's layout. Recommended for multi-browse, hero, and full-screen layouts

<!-- m3-spec:cell {"share":2} -->

![Contained carousel with a large, medium, and small item. Text is hidden on the small item.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwusbuoo-2.png?alt=media>) — 1352×818, `just m3-spec-images components/carousel` → `.m3-spec-cache/images/components/carousel/guidelines-2.png`

A carousel can contain different sized items

<!-- /m3-spec:row -->

Choose the best carousel layout for your product. Some layouts are more visual-focused, while others are more customizable.

| Layout | Best used for |
| --- | --- |
| [Multi-browse](carousel.md#guidelines) | Browsing many visual items at once (like photos), dynamic designs |
| [Uncontained](carousel.md#guidelines) | Highly-customized or text-heavy carousels, stacked imaged and text, traditional carousel behavior |
| [Hero](carousel.md#guidelines) | Spotlighting very large visual items (like a movie or featured app) |
| [Center-aligned hero](carousel.md#guidelines) | Centered, large visual items |
| [Full-screen](carousel.md#guidelines) | Vertically-scrolling video or image feeds, immersive experiences |

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Carousel items must be fully visible on-screen (except for the uncontained layout). When scrolled, items automatically change size and snap into place to maintain the same layout.

<!-- m3-spec:cell {"share":1} -->

![Multi-browse carousel with all images and text easily legible.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwuscosc-3-do.png?alt=media>) — 656×500, `just m3-spec-images components/carousel` → `.m3-spec-cache/images/components/carousel/guidelines-3.png`

**Do**

Set the large carousel item size to ensure the images and text are easy to read and recognize

<!-- m3-spec:cell {"share":1} -->

![Multi-browse carousel with a very thin small item, making the image unrecognizable.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwusd3wu-3-don't.png?alt=media>) — 656×500, `just m3-spec-images components/carousel` → `.m3-spec-cache/images/components/carousel/guidelines-4.png`

**Don't**

Avoid setting carousel items so small that the image isn't recognizable

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Accessibility requirements on scrolling pages

On vertically-scrolling pages, carousels require an accessible way to view all the items without horizontally scrolling. (This requirement doesn't apply to full-screen carousels.)

Material recommends adding a **Show all** button below the carousel, which opens a dedicated vertically-scrolling page of all carousel items.

If the carousel has a header, you can use an arrow icon button instead.

View the [accessibility tab](carousel.md#accessibility) for more details and alternate solutions.

<!-- m3-spec:cell {"share":2} -->

Video: Carousel on mobile has a "show all" button that opens a page with all carousel items. — 1352×2120, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwutlc75-GM3-Components-Carousel-Guidelines-1-v01.mp4?alt=media>

Make sure users can scroll vertically through all carousel items

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Multi-browse

The multi-browse layout is best for browsing many items at once, like photos or event feeds. Snap-scrolling is recommended to ensure items are recognizable and consistently sized.

On larger screens, more large and medium items are visible in this layout.

Avoid using this layout if the carousel items need lots of text or have complicated imagery.

<!-- m3-spec:cell {"share":2} -->

Video: Swiping a multi-browse carousel with snap-scrolling. Items adjust size to fit the layout. — 1352×820, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwutm3x8-GM3-Components-Carousel-Guidelines-2-v01.mp4?alt=media>

A multi-browse layout has different sized items within the carousel

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

At [compact breakpoints](../foundations/layout/breakpoints.md#compact), only show up to three carousel items if they have text.

If you need to show more than three items, make sure the images and content are easy to understand and recognize.

<!-- m3-spec:cell {"share":2} -->

![Carousel on a phone. 2 large, 1 medium, and 1 small item are fully visible but thin. The items don't have text.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwusga4v-6.png?alt=media>) — 1352×820, `just m3-spec-images components/carousel` → `.m3-spec-cache/images/components/carousel/guidelines-5.png`

**Caution**

At compact breakpoints, only show more than three items if the items are easy to understand and recognize

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Uncontained

The uncontained layout is most similar to a traditional carousel, where items are a single size and flow past the edge of the screen.

Both default scrolling and snap-scrolling work well with this layout.

Since items don't change size, this layout can be customized to show more text or other UI above or below each item without the text being masked or cropped.

<!-- m3-spec:cell {"share":2} -->

Video: Swiping an uncontained carousel with default scrolling. Items scroll to the edge and can stop anywhere. — 1352×820, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwutpwf6-GM3-Components-Carousel-Guidelines-3-v01.mp4?alt=media>

Carousel items are all the same size in an uncontained layout

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Uncontained multi-aspect ratio

The uncontained multi-aspect ratio carousel has the same layout as the uncontained carousel but contains items of various sizes.

Item widths can range anywhere between 9:16 for min width size to 16:9 for max width.

Only use this carousel layout if the items have various widths.

<!-- m3-spec:cell {"share":2} -->

Video: Swiping an uncontained carousel with default scrolling. Items scroll to the edge and can stop anywhere. — size not given, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmgtvndn1-GM3_Expressive_Carousel_Guidelines%2008_IA_v02.mp4?alt=media>

Carousel items are of various sizes in an uncontained multi-aspect ratio layout

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Hero

The hero layout is best for spotlighting content that needs more attention, like movie, shows, or other media thumbnails. It highlights one large image to focus on, while providing a sneak peek of what’s next.

On larger screens, more large items are visible.

Use snap-scrolling so users can easily cycle through items one at a time.

<!-- m3-spec:cell {"share":2} -->

Video: Swiping a hero carousel with snap-scrolling. Items adjust size to fit the layout. — 1352×820, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwutqti0-GM3-Components-Carousel-Guidelines-4-v01.mp4?alt=media>

A hero carousel at a compact breakpoint should show one large item and one small item

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Center-aligned hero

When the hero layout is center-aligned, it adds an additional previewed item on the leading edge, making the large carousel item centered.

<!-- m3-spec:cell {"share":2} -->

Video: Swiping a center-aligned hero carousel with snap-scrolling. Items adjust size to fit the layout. — 1352×820, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwuts7ja-GM3-Components-Carousel-Guidelines-5-v01.mp4?alt=media>

A centered hero carousel has two small carousel items, with a large item centered

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Full-screen

The full-screen layout is best used for immersive experiences like video articles, featured headlines, or items that are visually rich. It can contain text and other UI elements on top of the image.

This layout works best with content that is taller than it is wide, and scrolls vertically. It only works in portrait orientation in compact and [medium breakpoints](../foundations/layout/breakpoints.md#medium). Don't use this layout in landscape orientation.

Use snap-scrolling for full-screen layouts. Don't use default scrolling.

<!-- m3-spec:cell {"share":2} -->

Video: Vertically swiping a full-screen carousel with snap-scrolling. Items fit edge-to-edge. — 1352×2144, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwutt19y-GM3-Components-Carousel-Guidelines-6-v01.mp4?alt=media>

Full-screen carousels fill the entire content area of the screen

<!-- /m3-spec:row -->

### Anatomy

![4 elements of a carousel.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwushw0z-11.png?alt=media>) — 2048×760, `just m3-spec-images components/carousel` → `.m3-spec-cache/images/components/carousel/guidelines-6.png`

Multi-browse carousel (left) and hero carousel (right):

1. Container
2. Large carousel item
3. Medium carousel item
4. Small carousel item

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Container

The carousel container holds all carousel items. The number of carousel items visible in the container can change based on the carousel [layout](../foundations/layout/layout-overview.md#overview) and [breakpoint](../foundations/layout/breakpoints.md).

<!-- m3-spec:cell {"share":2} -->

![An empty rectangle representing a carousel container.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwusikhn-12.png?alt=media>) — 1352×760, `just m3-spec-images components/carousel` → `.m3-spec-cache/images/components/carousel/guidelines-7.png`

The carousel container is a rectangle. It can be used in many ways and stretched to any size.

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Carousel items

Carousel items hold content. A carousel item has no fixed width; it changes width depending on the breakpoint or its position in the carousel's layout. There are three dynamic widths an item can be: **large**, **medium**, and **small**.

<!-- m3-spec:cell {"share":2} -->

![3 sizes of carousel items.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwusj1ii-13.png?alt=media>) — 1352×760, `just m3-spec-images components/carousel` → `.m3-spec-cache/images/components/carousel/guidelines-8.png`

1. Large carousel item
2. Medium carousel item
3. Small carousel item

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Large items have a max width that can be adjusted. This changes how all other large, medium, and small carousel items fit on screen. Large items must remain big enough to be easy to understand and recognize.

Medium items adjust width dynamically to the carousel size and available space.

Small items have a width range of 40–56dp.

<!-- m3-spec:cell {"share":2} -->

![2 sizes of carousel items for hero layouts.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwusjjti-14.png?alt=media>) — 1352×760, `just m3-spec-images components/carousel` → `.m3-spec-cache/images/components/carousel/guidelines-9.png`

1. Large item
2. Small item

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

When the large item's max width is narrow enough, more items can be shown on screen at once. At compact breakpoints, this is only recommended for carousels with simple imagery.

<!-- m3-spec:cell {"share":2} -->

![3 sizes of carousel items for multi-browse layouts. 2 large items are visible.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwuslefr-15.png?alt=media>) — 1352×760, `just m3-spec-images components/carousel` → `.m3-spec-cache/images/components/carousel/guidelines-10.png`

1. Large item
2. Medium item
3. Small item

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Item text (optional)

Carousel items are primarily visual. Item text is optional and should be brief.

If your carousel items require a lot of text, consider using the **uncontained layout**, which can show more information, or use a series of [cards](cards.md#overview) instead.

<!-- m3-spec:cell {"share":2} -->

![Contained carousel items with 5 lines of content: a title, a description, and a label.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwusmns4-16.png?alt=media>) — 1352×760, `just m3-spec-images components/carousel` → `.m3-spec-cache/images/components/carousel/guidelines-11.png`

**Caution**

Avoid exceeding two lines of text in carousel items at compact breakpoints unless the background is simple, like a single color

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Content within a carousel item can adapt dynamically based on the container and breakpoint.

Text should always be understandable at each size. Consider adapting the text to use brief labels on smaller carousel items.

<!-- m3-spec:cell {"share":2} -->

![A carousel item at 3 different sizes to show how text changes at each size.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwusqbrm-17.png?alt=media>) — 1352×760, `just m3-spec-images components/carousel` → `.m3-spec-cache/images/components/carousel/guidelines-12.png`

1. Large carousel item with the full title and label text
2. Medium carousel item hiding the title text
3. Small carousel item abbreviating the label text

<!-- /m3-spec:row -->

### Adaptive design

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

As the carousel container size increases, so do the number of carousel items visible at a time.

At [compact breakpoints](../foundations/layout/breakpoints.md#compact), carousels can comfortably show up to three carousel items at once.

At larger breakpoints, more carousel items are added and scale in size.

Full-screen carousels only ever show one item at once.

<!-- m3-spec:cell {"share":2} -->

![8 carousel items visible at once on a tablet in landscape orientation.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwuso0q8-18.png?alt=media>) — 1352×500, `just m3-spec-images components/carousel` → `.m3-spec-cache/images/components/carousel/guidelines-13.png`

Carousels can show more items at once on larger screens

<!-- /m3-spec:row -->

### Behavior

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Scrolling

Carousel items have a parallax effect when they're scrolled.

The **default** scrolling behavior doesn't snap items to a layout grid. They can stop anywhere in the container. Only use this for the uncontained layout.

The **snap-scrolling** behavior aligns carousel items to the layout grid after they're scrolled. Items snap to the grid when released. Use this for multi-browse, hero, and full-screen layouts.

<!-- m3-spec:cell {"share":2} -->

Video: Multi-browse carousel with snap-scrolling. Items slot into the layout once scrolled. — 1352×760, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwutupr4-GM3-Components-Carousel-Guidelines-7-v01.mp4?alt=media>

Carousel items with snap-scrolling maintain the same layout when released

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

In full-screen layouts, make sure the carousel items snap to the edges of the carousel container. Avoid letting them scroll freely or stop halfway.

Full-screen layouts must use snap-scrolling.

<!-- m3-spec:cell {"share":2} -->

![Full-screen carousel with items stopping halfway off screen once scrolled.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwuspl2g-20-don't.png?alt=media>) — 1352×1000, `just m3-spec-images components/carousel` → `.m3-spec-cache/images/components/carousel/guidelines-14.png`

**Don't**

Avoid scrolling freely on full-screen carousels

<!-- /m3-spec:row -->

## Accessibility

### Use cases

Users should be able to do the following with assistive technology:

- Navigate to the carousel container
- Navigate between different carousel items
- Activate a carousel item
- Skip over the carousel items

### Requirements on scrolling pages

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

On vertically-scrolling pages, carousels require an accessible way to view all the items without horizontally scrolling. (This requirement doesn't apply to full-screen carousels.)

Material recommends adding a **Show all** button below the carousel, which opens a dedicated vertically-scrolling page of all carousel items.

<!-- m3-spec:cell {"share":2} -->

Video: Carousel on mobile has a "show all" button that opens a page with all carousel items. — 1352×2120, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwutxg2r-GM3-Components-Carousel-Accesibility-1-v01.mp4?alt=media>

Carousels without headers should use a **Show all** button to view all carousel items

<!-- /m3-spec:row -->

![Measurements of a "show all" button added below a carousel.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwut0q8v-2.png?alt=media>) — 2048×760, `just m3-spec-images components/carousel` → `.m3-spec-cache/images/components/carousel/accessibility-1.png`

The **Show all** button should have a padding of 4dp

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

If the carousel has a header, you can use an arrow icon button instead. Place the arrow icon directly next to the header or in the same row.

Make sure the header is also displayed on the page of all carousel items.

<!-- m3-spec:cell {"share":2} -->

Video: Carousels in a list on mobile with headers have an arrow icon that opens a page with all carousel items. — 1352×2120, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwutykt0-GM3-Components-Carousel-Accesibility-2-v01.mp4?alt=media>

Carousels with headers should use an arrow to view all carousel items

<!-- /m3-spec:row -->

![Measurements of an arrow icon button added next to a carousel header.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwut172a-4.png?alt=media>) — 2048×760, `just m3-spec-images components/carousel` → `.m3-spec-cache/images/components/carousel/accessibility-2.png`

Headers should align with the leading edge, and the arrow icon should have a size of 48dp

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Avoid customizing the accessibility solution when possible. However, if your product needs an alternative solution, consider adding a **Show all** button in nearby navigation, or add alternative control buttons close to the carousel.

Avoid adding UI elements, like arrows or other icons, within or beside the carousel.

<!-- m3-spec:cell {"share":1} -->

![Arrow icons on the left and right of the carousel, reducing container width.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwykx1vc-5a-don't.png?alt=media>) — 656×480, `just m3-spec-images components/carousel` → `.m3-spec-cache/images/components/carousel/accessibility-3.png`

**Don't**

Avoid adding buttons into the carousel container or beside it. Place any buttons above or below the carousel.

<!-- m3-spec:cell {"share":1} -->

![Arrow icons floating on top of the carousel edge, concealing items.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwykxhsn-5b-don't.png?alt=media>) — 656×480, `just m3-spec-images components/carousel` → `.m3-spec-cache/images/components/carousel/accessibility-4.png`

**Don't**

Don't cover the carousel with buttons or other UI

<!-- /m3-spec:row -->

### Interaction & style

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Touch

Tapping on a carousel item changes the shape slightly, and creates a touch ripple for interaction feedback.

<!-- m3-spec:cell {"share":2} -->

Video: Carousel providing a ripple feedback when being tapped. — 1352×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwuu2jae-GM3-Components-Carousel-Accesibility-3-v01.mp4?alt=media>

Touch: Tap

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Cursor

The [hover state](../foundations/interaction/states.md#applying-states) provides a visual cue that the carousel item is interactive.

When the carousel item is clicked (in both active and inactive states), a ripple appears for interaction feedback.

<!-- m3-spec:cell {"share":2} -->

Video: Carousel changing state when hovered. — 1352×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwuu32xk-GM3-Components-Carousel-Accesibility-4-v02.mp4?alt=media>

Cursor: Hover, click

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Initial focus

When navigating to a carousel using assistive technology, use **Tab** to place initial focus on the first carousel item. Then, use **Tab** or the arrow keys to navigate the carousel items.

Use the up and down arrow keys to leave the carousel and focus on the next element on the page, like the **Show all** button.

<!-- m3-spec:cell {"share":2} -->

![Diagram of how to navigate a carousel using assistive technology.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwut9phs-8.png?alt=media>) — 1352×960, `just m3-spec-images components/carousel` → `.m3-spec-cache/images/components/carousel/accessibility-5.png`

**Do**

Set initial focus on the first carousel item, and use arrows to navigate items

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

<!-- m3-spec:cell {"share":2} -->

![Diagram of how not to navigate a carousel using assistive technology.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwuta5uo-9.png?alt=media>) — 1352×880, `just m3-spec-images components/carousel` → `.m3-spec-cache/images/components/carousel/accessibility-6.png`

**Don't**

Avoid focusing on the carousel container

<!-- /m3-spec:row -->

### Keyboard navigation

| Keys | Actions |
| --- | --- |
| **Tab** or **Arrows** | Moves to the previous or next carousel item |
| **Space** or **Enter** | Activates the [focused](../foundations/interaction/states.md#applying-states) carousel item |

### Labeling elements

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The carousel container has the **container** role.

<!-- m3-spec:cell {"share":2} -->

![Accessibility labels of a carousel.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwutav24-10.png?alt=media>) — 1352×760, `just m3-spec-images components/carousel` → `.m3-spec-cache/images/components/carousel/accessibility-7.png`

The carousel container is labelled appropriately and has the **container** role

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Each carousel may have a different number of items, so the label reads out the total amount of items and the current item in focus.

<!-- m3-spec:cell {"share":2} -->

![Accessibility labels of a carousel item.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwutbdy7-11.png?alt=media>) — 1352×760, `just m3-spec-images components/carousel` → `.m3-spec-cache/images/components/carousel/accessibility-8.png`

The carousel item label indicates the current item in focus and the total number of items

<!-- /m3-spec:row -->

### Reduced motion

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

When reduced motion settings are turned on, the parallax effect should be removed and carousel items should no longer expand as they come into view. All items are the same size.

Make sure carousels with reduced motion reach the edges of the window to avoid clipping visuals.

<!-- m3-spec:cell {"share":2} -->

Video: Comparison of a multi-browse carousel with the reduced motion setting off and on. — 1352×500, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwuu4mjv-GM3-Components-Carousel-Accesibility-5-v01.mp4?alt=media>

1. Default carousel for multi-scroll
2. Carousel with reduced motion settings turned on

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

For hero carousels with reduced motion, the small carousel item is only partially shown on screen.

<!-- m3-spec:cell {"share":2} -->

Video: Comparison of a hero carousel with the reduced motion setting off and on. — 1352×500, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwuu5ddb-GM3-Components-Carousel-Accesibility-6-v01.mp4?alt=media>

1. Default carousel for single-scroll
2. Carousel with reduced motion settings turned on

<!-- /m3-spec:row -->
