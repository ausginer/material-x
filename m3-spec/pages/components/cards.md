# Cards

This is a copy. The official page wins wherever this copy differs. Official pages:

- Overview: <https://m3.material.io/components/cards/overview>
- Specs: <https://m3.material.io/components/cards/specs>
- Guidelines: <https://m3.material.io/components/cards/guidelines>
- Accessibility: <https://m3.material.io/components/cards/accessibility>

Material Design 3 content by Google LLC, from the official pages above, under CC BY 4.0 (<https://creativecommons.org/licenses/by/4.0/>). Modified: converted to Markdown, without the site's chrome, images and baseline content, and with token values from tproc's store at its release ⟨2026-12-01_23-50-07⟩. This project isn't affiliated with, sponsored by or endorsed by Google. Page release 2026-12-17_12-20-16, pulled on 2026-12-30.

## Overview

- Use cards to contain related elements
- Three variants: elevated, filled, outlined
- Contents can include anything from images to headlines, supporting text, [buttons](buttons.md#overview), and [lists](lists.md#overview)
- Can also contain other components
- Cards have flexible [layouts](https://m3.material.io/m3/pages/understanding-layout/overview) and dimensions based on their contents

![3 variants of cards](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwuilyza-1.png?alt=media>) — 2048×600, `just m3-spec-images components/cards` → `.m3-spec-cache/images/components/cards/overview-1.png`

1. Elevated card
2. Filled card
3. Outlined card

### Availability & resources

The status of this component on each platform is on the official page: <https://m3.material.io/components/cards/overview>.

### Differences from M2

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

- Color: New color mappings and compatibility with [dynamic color](https://m3.material.io/m3/pages/dynamic-color/overview)
- Elevation: Lower elevation and no shadow by default
- Variants: Three official card variants – elevated, filled, and outlined

<!-- m3-spec:cell {"share":2} -->

![M3-style card](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwuimnd8-2.png?alt=media>) — 1352×600, `just m3-spec-images components/cards` → `.m3-spec-cache/images/components/cards/overview-2.png`

Cards have updated colors, elevation, and variants

<!-- /m3-spec:row -->

## Specs

### Tokens & specs

Select a component variant below to see its elements, attributes, tokens, and their values.

<!-- m3-spec:tokens {"type":"TOKEN_TABLE","componentId":"100ebfb4332adab1","sets":["Card - Elevated","Card - Filled","Card - Outlined"]} -->
Token values from tproc's store at release 2026-12-01_23-50-07, in the rendered context.

**Card - Elevated** (`md.comp.elevated-card`)

| Token | Value |
| --- | --- |
| `md.comp.elevated-card.focus.indicator.outline.offset` | md.sys.state.focus-indicator.outer-offset |
| `md.comp.elevated-card.focus.indicator.thickness` | md.sys.state.focus-indicator.thickness |
| `md.comp.elevated-card.focus.indicator.color` | md.sys.color.secondary |
| `md.comp.elevated-card.disabled.container.color` | md.sys.color.surface |
| `md.comp.elevated-card.disabled.container.opacity` | 0.38 |
| `md.comp.elevated-card.disabled.container.elevation` | md.sys.elevation.level1 |
| `md.comp.elevated-card.icon.size` | 24px |
| `md.comp.elevated-card.icon.color` | md.sys.color.primary |
| `md.comp.elevated-card.container.shadow-color` | md.sys.color.shadow |
| `md.comp.elevated-card.focus.state-layer.opacity` | md.sys.state.focus.state-layer-opacity |
| `md.comp.elevated-card.focus.state-layer.color` | md.sys.color.on-surface |
| `md.comp.elevated-card.focus.container.elevation` | md.sys.elevation.level1 |
| `md.comp.elevated-card.hover.state-layer.opacity` | md.sys.state.hover.state-layer-opacity |
| `md.comp.elevated-card.hover.state-layer.color` | md.sys.color.on-surface |
| `md.comp.elevated-card.hover.container.elevation` | md.sys.elevation.level2 |
| `md.comp.elevated-card.container.shape` | md.sys.shape.corner.medium |
| `md.comp.elevated-card.container.elevation` | md.sys.elevation.level1 |
| `md.comp.elevated-card.container.color` | md.sys.color.surface-container-low |
| `md.comp.elevated-card.dragged.state-layer.opacity` | md.sys.state.dragged.state-layer-opacity |
| `md.comp.elevated-card.dragged.state-layer.color` | md.sys.color.on-surface |
| `md.comp.elevated-card.dragged.container.elevation` | md.sys.elevation.level4 |
| `md.comp.elevated-card.pressed.state-layer.opacity` | md.sys.state.pressed.state-layer-opacity |
| `md.comp.elevated-card.pressed.state-layer.color` | md.sys.color.on-surface |
| `md.comp.elevated-card.pressed.container.elevation` | md.sys.elevation.level1 |

Left out of this table, deprecated: `md.comp.elevated-card.container.surface-tint-layer.color`.

**Card - Filled** (`md.comp.filled-card`)

| Token | Value |
| --- | --- |
| `md.comp.filled-card.focus.indicator.outline.offset` | md.sys.state.focus-indicator.outer-offset |
| `md.comp.filled-card.focus.indicator.thickness` | md.sys.state.focus-indicator.thickness |
| `md.comp.filled-card.focus.indicator.color` | md.sys.color.secondary |
| `md.comp.filled-card.disabled.container.color` | md.sys.color.on-surface |
| `md.comp.filled-card.disabled.container.opacity` | 0.38 |
| `md.comp.filled-card.disabled.container.elevation` | md.sys.elevation.level0 |
| `md.comp.filled-card.container.shadow-color` | md.sys.color.shadow |
| `md.comp.filled-card.container.shape` | md.sys.shape.corner.medium |
| `md.comp.filled-card.icon.size` | 24px |
| `md.comp.filled-card.icon.color` | md.sys.color.primary |
| `md.comp.filled-card.focus.state-layer.opacity` | md.sys.state.focus.state-layer-opacity |
| `md.comp.filled-card.focus.state-layer.color` | md.sys.color.on-surface |
| `md.comp.filled-card.focus.container.elevation` | md.sys.elevation.level0 |
| `md.comp.filled-card.hover.state-layer.opacity` | md.sys.state.hover.state-layer-opacity |
| `md.comp.filled-card.hover.state-layer.color` | md.sys.color.on-surface |
| `md.comp.filled-card.hover.container.elevation` | md.sys.elevation.level1 |
| `md.comp.filled-card.container.elevation` | md.sys.elevation.level0 |
| `md.comp.filled-card.container.color` | md.sys.color.surface-container-highest |
| `md.comp.filled-card.dragged.state-layer.opacity` | md.sys.state.dragged.state-layer-opacity |
| `md.comp.filled-card.dragged.state-layer.color` | md.sys.color.on-surface |
| `md.comp.filled-card.dragged.container.elevation` | md.sys.elevation.level3 |
| `md.comp.filled-card.pressed.state-layer.opacity` | md.sys.state.pressed.state-layer-opacity |
| `md.comp.filled-card.pressed.state-layer.color` | md.sys.color.on-surface |
| `md.comp.filled-card.pressed.container.elevation` | md.sys.elevation.level0 |

Left out of this table, deprecated: `md.comp.filled-card.container.surface-tint-layer.color`.

**Card - Outlined** (`md.comp.outlined-card`)

| Token | Value |
| --- | --- |
| `md.comp.outlined-card.focus.indicator.outline.offset` | md.sys.state.focus-indicator.outer-offset |
| `md.comp.outlined-card.focus.indicator.thickness` | md.sys.state.focus-indicator.thickness |
| `md.comp.outlined-card.focus.indicator.color` | md.sys.color.secondary |
| `md.comp.outlined-card.disabled.outline.opacity` | 0.12 |
| `md.comp.outlined-card.disabled.outline.color` | md.sys.color.outline |
| `md.comp.outlined-card.disabled.container.elevation` | md.sys.elevation.level0 |
| `md.comp.outlined-card.pressed.container.elevation` | md.sys.elevation.level0 |
| `md.comp.outlined-card.focus.container.elevation` | md.sys.elevation.level0 |
| `md.comp.outlined-card.hover.container.elevation` | md.sys.elevation.level1 |
| `md.comp.outlined-card.icon.size` | 24px |
| `md.comp.outlined-card.icon.color` | md.sys.color.primary |
| `md.comp.outlined-card.outline.color` | md.sys.color.outline-variant |
| `md.comp.outlined-card.outline.width` | 1px |
| `md.comp.outlined-card.container.shadow-color` | md.sys.color.shadow |
| `md.comp.outlined-card.focus.state-layer.opacity` | md.sys.state.focus.state-layer-opacity |
| `md.comp.outlined-card.focus.state-layer.color` | md.sys.color.on-surface |
| `md.comp.outlined-card.focus.outline.color` | md.sys.color.on-surface |
| `md.comp.outlined-card.hover.state-layer.opacity` | md.sys.state.hover.state-layer-opacity |
| `md.comp.outlined-card.hover.state-layer.color` | md.sys.color.on-surface |
| `md.comp.outlined-card.hover.outline.color` | md.sys.color.outline-variant |
| `md.comp.outlined-card.container.shape` | md.sys.shape.corner.medium |
| `md.comp.outlined-card.container.elevation` | md.sys.elevation.level0 |
| `md.comp.outlined-card.container.color` | md.sys.color.surface |
| `md.comp.outlined-card.dragged.state-layer.opacity` | md.sys.state.dragged.state-layer-opacity |
| `md.comp.outlined-card.dragged.state-layer.color` | md.sys.color.on-surface |
| `md.comp.outlined-card.dragged.outline.color` | md.sys.color.outline-variant |
| `md.comp.outlined-card.dragged.container.elevation` | md.sys.elevation.level3 |
| `md.comp.outlined-card.pressed.state-layer.opacity` | md.sys.state.pressed.state-layer-opacity |
| `md.comp.outlined-card.pressed.state-layer.color` | md.sys.color.on-surface |
| `md.comp.outlined-card.pressed.outline.color` | md.sys.color.outline-variant |

Left out of this table, deprecated: `md.comp.outlined-card.container.surface-tint-layer.color`.
<!-- /m3-spec:tokens -->

### Elevated card

![Diagram indicating elevated card container.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Flx8i6cjo-1.png?alt=media>) — 2048×600, `just m3-spec-images components/cards` → `.m3-spec-cache/images/components/cards/specs-1.png`

1. Container

#### Elevated card color

Color values are implemented through design tokens. For design, this means working with color values that correspond with tokens. For implementation, a color value will be a token that references a value. [Learn more about design tokens](../foundations/design-tokens.md#overview)

![Color diagram indicating elevated card surface color.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Flx8i798w-2.png?alt=media>) — 2048×600, `just m3-spec-images components/cards` → `.m3-spec-cache/images/components/cards/specs-2.png`

Elevated card color roles used for light and dark themes:

1. Surface container low

#### Elevated card states

States are visual representations used to communicate the status of a component or interactive element. [Learn more about interaction states](../foundations/interaction/states.md)

![Diagram of 5 elevated card states.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm8tathzk-3.png?alt=media>) — 2048×1200, `just m3-spec-images components/cards` → `.m3-spec-cache/images/components/cards/specs-3.png`

Elevated card states:

1. Hovered
2. Focused
3. Pressed
4. Dragged
5. Disabled

### Filled card

![Diagram indicating filled card container.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Flx8i88xc-4.png?alt=media>) — 2048×600, `just m3-spec-images components/cards` → `.m3-spec-cache/images/components/cards/specs-4.png`

1. Container

#### Filled card color

Color values are implemented through design tokens. For design, this means working with color values that correspond with tokens. For implementation, a color value will be a token that references a value. [Learn more about design tokens](../foundations/design-tokens.md#overview)

![Color diagram indicating filled card surface color.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Flx8i8kna-5.png?alt=media>) — 2048×600, `just m3-spec-images components/cards` → `.m3-spec-cache/images/components/cards/specs-5.png`

Filled card color roles used for light and dark themes:

1. Surface container highest

#### Filled card states

States are visual representations used to communicate the status of a component or interactive element. [Learn more about interaction states](../foundations/interaction/states.md)

![Diagram of 5 filled card states.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm8taswqd-7.png?alt=media>) — 2048×1200, `just m3-spec-images components/cards` → `.m3-spec-cache/images/components/cards/specs-6.png`

Filled card states:

1. Hovered
2. Focused
3. Pressed
4. Dragged
5. Disabled

### Outlined card

![Diagram indicating outlined card container and outline.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Flx8ia1sc-8.png?alt=media>) — 2048×600, `just m3-spec-images components/cards` → `.m3-spec-cache/images/components/cards/specs-7.png`

1. Container
2. Outline

#### Outlined card color

Color values are implemented through design tokens. For design, this means working with color values that correspond with tokens. For implementation, a color value will be a token that references a value. [Learn more about design tokens](../foundations/design-tokens.md#overview)

![Outlined card color roles in light and dark themes.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Flx8iah38-9.png?alt=media>) — 2048×600, `just m3-spec-images components/cards` → `.m3-spec-cache/images/components/cards/specs-8.png`

Outlined card color roles used for light and dark themes:

1. Surface
2. Outline variant

#### Outlined card states

States are visual representations used to communicate the status of a component or interactive element. [Learn more about interaction states](../foundations/interaction/states.md)

![Diagram of 5 outlined card states.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm8taue2l-10.png?alt=media>) — 2048×1200, `just m3-spec-images components/cards` → `.m3-spec-cache/images/components/cards/specs-9.png`

Outlined card states:

1. Hovered
2. Focused
3. Pressed
4. Dragged
5. Disabled

### Measurements

![Diagram with card layout measurements.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Flx8ibavc-11.png?alt=media>) — 2048×736, `just m3-spec-images components/cards` → `.m3-spec-cache/images/components/cards/specs-10.png`

Card padding and size measurements

| Attribute | Value |
| --- | --- |
| Shape | 12dp corner radius |
| Left/right padding | 16dp |
| Padding between cards | 8dp max |
| Label text alignment | Start-aligned |

## Guidelines

![3 variants of cards: elevated, filled, and outlined.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwujy207-1.png?alt=media>) — 2048×600, `just m3-spec-images components/cards` → `.m3-spec-cache/images/components/cards/guidelines-1.png`

### Usage

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Use a card to display content and actions on a single topic.

Cards should be easy to scan for relevant and actionable information.

Elements like text and images should be placed on cards in a way that clearly indicates hierarchy.

<!-- m3-spec:cell {"share":2} -->

![Example card containing an image, title, text, and button.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwujyk5p-2.png?alt=media>) — 1352×880, `just m3-spec-images components/cards` → `.m3-spec-cache/images/components/cards/guidelines-2.png`

Cards can display content and actions on a single topic

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Cards can serve as entry points into deeper levels of detail or navigation, such as a music album or details on an upcoming vacation.

<!-- m3-spec:cell {"share":1} -->

![Example world tour card.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwujz8zw-3.png?alt=media>) — 656×554, `just m3-spec-images components/cards` → `.m3-spec-cache/images/components/cards/guidelines-3.png`

Card text and image show a clear hierarchy

<!-- m3-spec:cell {"share":1} -->

![Card displaying connected details about a world tour.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwujzmmd-4.png?alt=media>) — 656×554, `just m3-spec-images components/cards` → `.m3-spec-cache/images/components/cards/guidelines-4.png`

Use cards to display related information on a single subject

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Cards can be displayed together in a grid, vertical list, or [carousel](carousel.md#overview).

<!-- m3-spec:cell {"share":1} -->

![4 cards together in a grid layout.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwuk08jk-5.png?alt=media>) — 656×554, `just m3-spec-images components/cards` → `.m3-spec-cache/images/components/cards/guidelines-5.png`

**Do**

Cards can be shown together

<!-- m3-spec:cell {"share":1} -->

![5 albums in a vertical list of cards.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwuk0pob-6.png?alt=media>) — 656×554, `just m3-spec-images components/cards` → `.m3-spec-cache/images/components/cards/guidelines-6.png`

**Don't**

Don't force content into cards when spacing, headlines, or dividers would create a simpler visual hierarchy

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

There are three card variants:

- Elevated
- Filled
- Outlined

Each provides the same legibility and functionality, so the variant you use depends on style alone.

<!-- m3-spec:cell {"share":2} -->

![3 variants of cards.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwuk16p3-7.png?alt=media>) — 1352×694, `just m3-spec-images components/cards` → `.m3-spec-cache/images/components/cards/guidelines-7.png`

1. Elevated card
2. Filled card
3. Outlined card

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Example elevated card.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwuk25nc-8.png?alt=media>) — 656×1162, `just m3-spec-images components/cards` → `.m3-spec-cache/images/components/cards/guidelines-8.png`

Elevated cards have a drop shadow, providing more separation from the background than filled cards, but less than outlined cards

<!-- m3-spec:cell {"share":1} -->

![Example filled card.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwuk2m44-9.png?alt=media>) — 656×1162, `just m3-spec-images components/cards` → `.m3-spec-cache/images/components/cards/guidelines-9.png`

Filled cards provide subtle separation from the background. This has less emphasis than elevated or outlined cards.

<!-- m3-spec:cell {"share":1} -->

![Example outlined card.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwuk337j-10.png?alt=media>) — 656×1162, `just m3-spec-images components/cards` → `.m3-spec-cache/images/components/cards/guidelines-10.png`

Outlined cards have a visual boundary around the container. This can provide greater emphasis than the other variants.

<!-- /m3-spec:row -->

### Anatomy

The card container is the only required element in a card. Card layouts can vary to support the kinds of content they contain. Below is a common configuration of elements.

![Diagram labeling the 6 parts of card anatomy.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmk6jnfqn-11.png?alt=media>) — 2048×1300, `just m3-spec-images components/cards` → `.m3-spec-cache/images/components/cards/guidelines-11.png`

1. Container
2. Image
3. Button
4. Supporting text
5. Subhead
6. Headline

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Container

Card containers hold all card elements. Their size is determined by the space those elements occupy. Card elevation is expressed by the container.

The card container is the only required element of a card. All other elements are optional.

<!-- m3-spec:cell {"share":2} -->

![3 card containers with various elements: 1 with all elements except a button. 1 with a container, headline, supporting text, button. 1 with a container, headline, supporting text, 2 buttons.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwuk4ddn-12.png?alt=media>) — 1352×850, `just m3-spec-images components/cards` → `.m3-spec-cache/images/components/cards/guidelines-12.png`

Card size is determined by the elements it contains

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Content blocks

Card contents are grouped into blocks. Content can have different levels of visual emphasis depending on importance.

Card layouts vary to support the kinds of content they contain.

<!-- m3-spec:cell {"share":2} -->

![Diagram of card content blocks.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwuk4w24-13.png?alt=media>) — 1352×1002, `just m3-spec-images components/cards` → `.m3-spec-cache/images/components/cards/guidelines-13.png`

Cards can contain a headline, subhead, supporting text, media, and actions

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Dividers

[Dividers](divider.md#specs) can separate regions in cards or indicate areas of a card that can expand.

<!-- m3-spec:cell {"share":1} -->

![A divider running the entire width of the card.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwuk5dl8-14.png?alt=media>) — 656×772, `just m3-spec-images components/cards` → `.m3-spec-cache/images/components/cards/guidelines-14.png`

1. Use full-width dividers for content that can be expanded

<!-- m3-spec:cell {"share":1} -->

![An inset divider indented from the edge of card.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwuk5r9g-15.png?alt=media>) — 656×772, `just m3-spec-images components/cards` → `.m3-spec-cache/images/components/cards/guidelines-15.png`

1. Use inset dividers, which don’t run the full width of a card, to separate related content

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Media

**Thumbnail**  
Cards can include thumbnails for an avatar or logo.

**Image**  
Cards can include photos, illustrations, and other graphics, such as weather icons.

**Video**  
Cards can include video.

<!-- m3-spec:cell {"share":2} -->

![A mobile chat app with: 5 cards with images, 1 card with a thumbnail avatar, and 1 card with a video.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwuk7ixf-16.png?alt=media>) — 1352×684, `just m3-spec-images components/cards` → `.m3-spec-cache/images/components/cards/guidelines-16.png`

Cards can contain thumbnails, images, and video

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Text

**Headline**  
Headline text often communicates the subject of the card, such as the name of a photo album or article.

**Subhead**  
Subheads are smaller text elements, such as an article byline or a tagged location.

**Supporting text**  
Supporting text includes body content, such as an article summary or a restaurant description.

<!-- m3-spec:cell {"share":2} -->

![card container with several elementsA tablet email app with an email summary card with multiple text elements.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwukrum6-17.png?alt=media>) — 1352×816, `just m3-spec-images components/cards` → `.m3-spec-cache/images/components/cards/guidelines-17.png`

Headline, subhead, and supporting text in a card

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

##### Layering text, icons, and images

It isn’t recommended to place text or icons on images. If it’s necessary, ensure the background image provides sufficient contrast for the text to meet [accessibility](cards.md#accessibility) standards.

Add a translucent scrim or bounding shape beneath the text or icon to help ensure proper contrast.

<!-- m3-spec:cell {"share":1} -->

![Layered text contrasts with the background image.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwuke2rr-18.png?alt=media>) — 656×664, `just m3-spec-images components/cards` → `.m3-spec-cache/images/components/cards/guidelines-18.png`

**Caution**

Ensure that text on images meets accessible contrast standards

<!-- m3-spec:cell {"share":1} -->

![Icon within a bounding shape, placed on an image.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwukejwa-19.png?alt=media>) — 656×664, `just m3-spec-images components/cards` → `.m3-spec-cache/images/components/cards/guidelines-19.png`

**Caution**

When placing text or icons on images, consider using a bounding shape to ensure proper contrast

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Actions

##### **Primary action area**

Cards can be one large touch target triggering an expanded detail screen.

<!-- m3-spec:cell {"share":2} -->

![The action area of a card contains rich media and supporting text.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwukf67i-20.png?alt=media>) — 1352×696, `just m3-spec-images components/cards` → `.m3-spec-cache/images/components/cards/guidelines-20.png`

Cards can include a primary action area that expands into a full-screen view

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

**Buttons**  
Cards can include [buttons](buttons.md#overview) for actions such as **Learn more** or **Add to cart**.

**Icon buttons**  
Cards can include [icon buttons](icon-buttons.md#overview) for actions such as **Save**, **Heart**, or **Leave a 4-star review**.

**Selection controls**  
Cards can also include [chips](chips.md#overview), [sliders](sliders.md#overview), [checkboxes](checkbox.md#overview), and other selection controls.

**Linked text**  
There can be a link in the supporting text on a card.

<!-- m3-spec:cell {"share":2} -->

![Supplemental text and actions at the top and bottom of the card.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwukfjtw-21.png?alt=media>) — 1352×950, `just m3-spec-images components/cards` → `.m3-spec-cache/images/components/cards/guidelines-21.png`

Cards can include multiple action areas containing buttons, links, and other controls

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Album card with an option to give a star rating.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwukg62l-22.png?alt=media>) — 656×600, `just m3-spec-images components/cards` → `.m3-spec-cache/images/components/cards/guidelines-22.png`

Cards can contain icon buttons like stars to rate content

<!-- m3-spec:cell {"share":1} -->

![Card to purchase tickets with choice chips for 3 event times.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwukgix5-23.png?alt=media>) — 656×600, `just m3-spec-images components/cards` → `.m3-spec-cache/images/components/cards/guidelines-23.png`

Cards can contain choice chips in the action area

<!-- m3-spec:cell {"share":1} -->

![Card with slider to control a song’s volume.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwukgu3i-24.png?alt=media>) — 656×600, `just m3-spec-images components/cards` → `.m3-spec-cache/images/components/cards/guidelines-24.png`

Cards can contain a slider control in the action area

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

**Overflow menu**  
Overflow menus contain related actions. They are typically placed in the upper-right or lower-right corner of a card.

<!-- m3-spec:cell {"share":2} -->

![2 cards: 1 with an overflow menu in the upper-right corner, the other with it in the lower right.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwukh83p-25.png?alt=media>) — 1352×878, `just m3-spec-images components/cards` → `.m3-spec-cache/images/components/cards/guidelines-25.png`

Overflow menus are usually located in the upper-right or lower-right corner of a card

<!-- /m3-spec:row -->

### Cards in a collection

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Multiple cards can be grouped together into collections displayed in a grid, [list](lists.md#overview), or [carousel](carousel.md#overview).

By default, cards in a collection are coplanar. They share the same resting elevation unless they're picked up or [dragged](../foundations/interaction/states.md#applying-states).

<!-- m3-spec:cell {"share":2} -->

![9 cards in a grid layout.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwukhv18-26.png?alt=media>) — 1352×940, `just m3-spec-images components/cards` → `.m3-spec-cache/images/components/cards/guidelines-26.png`

Multiple cards can be grouped into collections with a shared resting elevation

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

##### Filtering and sorting

Card collections can be filtered in a variety of ways, including by date or alphabetical order. If a collection can be filtered, the filter must apply to each card in the collection.

Filter or sorting options should be placed outside of the card collection.

<!-- m3-spec:cell {"share":2} -->

![A sort-by-date option placed above a card collection.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwukig38-27.png?alt=media>) — 1352×668, `just m3-spec-images components/cards` → `.m3-spec-cache/images/components/cards/guidelines-27.png`

Card collections can be filtered in a variety of ways, including by date:  
1. A sort-by-date option is placed outside of the card collection

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Organize card collections so that they'e easy to use. Their [layout](https://m3.material.io/m3/pages/understanding-layout/overview) affects how they are perceived.

<!-- m3-spec:cell {"share":2} -->

![A template for an 8-card collection layout.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwukiwuu-28.png?alt=media>) — 1352×1230, `just m3-spec-images components/cards` → `.m3-spec-cache/images/components/cards/guidelines-28.png`

Place cards in a collection in a straightforward, easy-to-use manner

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Grid

Cards can be displayed together in a grid.

<!-- m3-spec:cell {"share":2} -->

Video: A set of 4 cards in a grid. — 1352×874, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwumleea-GM3-Components-Cards-Guidelines-1-v01.mp4?alt=media>

Cards displayed in a grid

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The default grid can be customized in code to show cards in staggered or mosaic grids.

<!-- m3-spec:cell {"share":1} -->

![5 menu item cards in a mosaic grid.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwukjfiq-30.png?alt=media>) — 656×822, `just m3-spec-images components/cards` → `.m3-spec-cache/images/components/cards/guidelines-29.png`

Custom mosaic grid

<!-- m3-spec:cell {"share":1} -->

![4 menu item cards in a staggered grid.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwukk75c-31.png?alt=media>) — 656×822, `just m3-spec-images components/cards` → `.m3-spec-cache/images/components/cards/guidelines-30.png`

Custom staggered grid

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Vertical list

Cards can be displayed together in a vertical list.

<!-- m3-spec:cell {"share":2} -->

Video: 3 cards in vertical list. — 1352×874, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwummhcq-GM3-Components-Cards-Guidelines-2-v01.mp4?alt=media>

Cards can be shown in a vertical list

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Carousel

Cards can be displayed together in a horizontal row or [carousel](carousel.md#overview).

<!-- m3-spec:cell {"share":2} -->

Video: 3 event reservation cards in a horizontal row. — 1352×874, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwumodmh-GM3-Components-Cards-Guidelines-3-v01.mp4?alt=media>

Cards displayed together in a horizontal row or carousel

<!-- /m3-spec:row -->

### Adaptive design

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

As cards scale to adapt to different [breakpoints](../foundations/layout/breakpoints.md), their position and alignment can also change.

Cards and their elements can align left, right, or center as the layout scales.

<!-- m3-spec:cell {"share":2} -->

![2 cards on a mobile screen row expand to 4 cards on a tablet screen row.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwukkvy8-34.png?alt=media>) — 1352×558, `just m3-spec-images components/cards` → `.m3-spec-cache/images/components/cards/guidelines-31.png`

Card position and alignment changes as the screen size changes

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Ergonomics

Adjust the [layout](https://m3.material.io/m3/pages/understanding-layout/overview) of cards to meet the ergonomic needs of large screens.  
For example, a horizontally-oriented card in a [compact breakpoint](../foundations/layout/breakpoints.md#compact) may become a larger, vertically-oriented card in an [expanded breakpoint](../foundations/layout/breakpoints.md#expanded), with more space for images and text on the larger screen.

<!-- m3-spec:cell {"share":2} -->

![Card sizes change from mobile to tablet, with larger images in the tablet layout.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwuklb57-35.png?alt=media>) — 1352×558, `just m3-spec-images components/cards` → `.m3-spec-cache/images/components/cards/guidelines-32.png`

Adjust the card layout so content remains the main focus on large screens

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Visual presentation

To adjust the presentation of content-focused components, begin with spacing.

Allow components like [lists](lists.md#overview), cards, and images to optimize space while filling the region of a screen that suits a device breakpoint’s ergonomic needs.

<!-- m3-spec:cell {"share":2} -->

![2 cards with optimized space: 1 narrow rectangle, 1 wide square.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwukluzj-36.png?alt=media>) — 1352×792, `just m3-spec-images components/cards` → `.m3-spec-cache/images/components/cards/guidelines-33.png`

Spacing adjusts for components such as cards, lists, and images

<!-- /m3-spec:row -->

![2 examples of the same card: 1 vertical with an image at the top, 1 horizontal with an image on the left.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwukmfqz-37.png?alt=media>) — 2048×810, `just m3-spec-images components/cards` → `.m3-spec-cache/images/components/cards/guidelines-34.png`

Example of the same card with two different orientations and element positioning

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Column-based layouts

In mobile layouts, components such as [lists](lists.md#overview) or cards are stretched to fit the full width of the screen without compromising visual quality or user experience. When designing for large screens with an [expanded breakpoint](../foundations/layout/breakpoints.md#expanded), use multiple columns to display content.

Avoid extending UI elements across the screen when possible. On larger screens, rearrange groups of related cards into horizontal rows or [carousels](carousel.md#overview), to allow for better content organization.

<!-- m3-spec:cell {"share":2} -->

![3 related cards in a carousel.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwukn6ma-38.png?alt=media>) — 1352×680, `just m3-spec-images components/cards` → `.m3-spec-cache/images/components/cards/guidelines-35.png`

When designing for large screens, use multiple columns to display content

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Small screens

On smaller screens with the [compact breakpoint](../foundations/layout/breakpoints.md#compact), consider swapping cards for [lists](lists.md#overview), which can display images and text in a more compact form.

Make sure that controls, actions, and other component-specific elements are maintained.

<!-- m3-spec:cell {"share":2} -->

Video: Cards on a large screen adapt to a list on a small mobile screen. — 1352×800, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwumrs3a-GM3-Components-Cards-Guidelines-4-v01.mp4?alt=media>

Certain devices or user contexts require different components to meet platform expectations

<!-- /m3-spec:row -->

### Behavior

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Expanding

Cards can use a [container transform](https://m3.material.io/styles/motion/transitions/transition-patterns#b67cba74-6240-4663-a423-d537b6d21187) transition pattern to reveal additional content. Reserve this pattern for hero moments that are meant to be expressive.

<!-- m3-spec:cell {"share":2} -->

Video: An album card expands to fill the screen and shows additional related content. — 1352×936, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwunn86t-GM3-Components-Cards-Guidelines-6-v01.mp4?alt=media>

A card expands to fill the full screen using a parent-child transition

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Video: A card expands, showing all content at once. — 1004×930, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwumvwvk-GM3-Components-Cards-Guidelines-7-1-v01.mp4?alt=media>

**Do**

Expand a card to reveal information

<!-- m3-spec:cell {"share":1} -->

Video: A card expands, internally scrolling to only show some information. — 1004×930, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwumwjkp-GM3-Components-Cards-Guidelines-7-2-v01.mp4?alt=media>

**Don't**

Don’t scroll within a card to reveal information

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Navigation

Cards can use a [forward and backward](https://m3.material.io/styles/motion/transitions/transition-patterns#df9c7d76-1454-47f3-ad1c-268a31f58bad) transition pattern to navigate between screens at consecutive levels of hierarchy. This pattern has a simpler motion style compared to container transform, which makes it suitable for common navigation transitions.

<!-- m3-spec:cell {"share":2} -->

Video: Card interaction transitioning to full screen. — 1352×936, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwumxklj-GM3-Components-Cards-Guidelines-8-v01.mp4?alt=media>

Cards can use a forward and backward transition pattern to navigate between screens

<!-- /m3-spec:row -->

#### Gestures

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

##### Swipe

A swipe [gesture](../foundations/interaction/gestures.md) can be performed on a single card at a time, anywhere on that card.

It can be used to:

- Dismiss a card
- Change the [state](../foundations/interaction/states.md#overview) of a card, such as flagging or archiving it

<!-- m3-spec:cell {"share":1} -->

Video: A card with 1 assigned swipe: to heart the entire card. — 656×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwumypwh-GM3-Components-Cards-Guidelines-9-1-v01.mp4?alt=media>

**Do**

A card should only have one swipe action assigned to it

<!-- m3-spec:cell {"share":1} -->

Video: A card with an image carousel and a swipe motion to heart only the bottom text on the card. — 656×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwumzbld-GM3-Components-Cards-Guidelines-9-2-v01.mp4?alt=media>

**Don't**

Cards shouldn’t contain content that can be swiped, such as an image carousel or pagination. Also, swipe gestures shouldn’t cause portions of cards to detach upon swiping.

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

##### Pick up & move

The pick-up-and-move [gesture](../foundations/interaction/gestures.md) allows users to move and reorder cards in a collection.

<!-- m3-spec:cell {"share":1} -->

Video: A card is elevated above all other cards when moved. — 656×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwun0601-GM3-Components-Cards-Guidelines-10-1-v01.mp4?alt=media>

**Do**

When moving a card, increase its elevation

<!-- m3-spec:cell {"share":1} -->

Video: A moved card bumps other cards around, and isn’t elevated above them. — 656×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwun0v03-GM3-Components-Cards-Guidelines-10-2-v01.mp4?alt=media>

**Don't**

Don’t let cards bump other elements out of the way. When a card is picked up, it appears in front of all elements, except app bars and navigation.

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

##### Scrolling

Card content that’s taller than the maximum card height is truncated and doesn’t scroll, but can be displayed by expanding the height of a card.  
A card can expand beyond the maximum height of the screen, in which case the card scrolls within the screen.

<!-- m3-spec:cell {"share":1} -->

Video: Scrolling a page with an expanded card. — 656×1264, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwun21j4-GM3-Components-Cards-Guidelines-11-1-v01.mp4?alt=media>

**Do**

On a mobile device, cards can expand to reveal more content, scrolling within the screen. Content within cards doesn’t scroll.

<!-- m3-spec:cell {"share":1} -->

Video: Expanded card on mobile with internal scrolling. — 656×1264, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwun2kqe-GM3-Components-Cards-Guidelines-11-2-v01.mp4?alt=media>

**Don't**

On a mobile device, cards can't internally scroll, as it could cause two scroll bars to be displayed

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

##### Scrolling on desktop

On a desktop device, card content can expand and scroll within a card.

<!-- m3-spec:cell {"share":2} -->

Video: Expanded card on desktop with internal scrolling. — 1352×1090, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwun3hn1-GM3-Components-Cards-Guidelines-12-v01.mp4?alt=media>

On a desktop, content can expand and scroll within a card

<!-- /m3-spec:row -->

## Accessibility

### Use cases

People should be able to do the following using assistive technology:

- Navigate to a card and the elements within a card
- Get appropriate feedback based on input type documented under [Interaction & style](cards.md#accessibility)

### Interaction & style

A card can be a non-actionable container that holds actions like [buttons](buttons.md#overview) and links, or it can be directly actionable without any buttons or links. This is to avoid stacking actionable elements. An action shouldn’t be placed on an actionable surface.

![2 possible card interaction behaviors.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwuobzmz-1.png?alt=media>) — 2048×1038, `just m3-spec-images components/cards` → `.m3-spec-cache/images/components/cards/accessibility-1.png`

1. Non-actionable card with buttons
2. Directly actionable card with no buttons

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Touch

When a user taps on a directly actionable card, a touch ripple appears across the card, indicating feedback.

Non-actionable cards don’t ripple.

<!-- m3-spec:cell {"share":2} -->

Video: Ripple effect created when tapping on a card. — 1352×816, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwuonrmp-GM3-Components-Cards-Accessibility-1-v01%203.21.14%E2%80%AFPM.mp4?alt=media>

Touch: Tap

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Dragging and dismissing

To meet Material's accessibility standards, any dragging and swiping interactions need a single-pointer alternative, like selecting the same actions from a menu.  
For example, tapping a card, or pressing and holding, should open a menu to change its position in a list. That menu could also contain an action to delete the card.

<!-- m3-spec:cell {"share":2} -->

Video: A list of cards has its order reshuffled using a single-pointer option. — 1352×2034, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm6gok77f-Components-Cards-Accessibility-1-v01%20(1).mp4?alt=media>

Use containers like bottom sheets or menus to show single-pointer options

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

It isn’t recommended to place menus on top of the card on the draggable state. If doing so is necessary, ensure that the interaction can be completed.

<!-- m3-spec:cell {"share":2} -->

![A menu over a card that doesn't totally obscure the card.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm4ivybyo-3-a.png?alt=media>) — 1352×932, `just m3-spec-images components/cards` → `.m3-spec-cache/images/components/cards/accessibility-2.png`

**Caution**

Ensure that the menu doesn't cover the card

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Cursor

When a directly actionable card is hovered, the [hover state](../foundations/interaction/states.md#applying-states) provides a visual cue to the person that the element is interactive. Non-actionable cards don’t have a hover state.

When a directly actionable card is clicked, a ripple appears, providing feedback.

<!-- m3-spec:cell {"share":2} -->

Video: Hover state and touch ripple effect of a card. — 1352×816, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwuoolew-GM3-Components-Cards-Accessibility-2-v01%203.24.03%E2%80%AFPM.mp4?alt=media>

Cursor: Hover, Click

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Keyboard

A focus indicator appears around actionable elements when tabbing through cards. This provides a visual cue to a person that the destination is now [focused](../foundations/interaction/states.md#applying-states) and an action can be taken.

A person can **Tab** to navigate between actionable elements of the cards. If the cards are non-actionable, **Tab** navigates directly to the actionable [buttons](buttons.md#overview) or links within the cards.

When engaging with a focused actionable card or element using the **Space** or **Enter** key, an action is performed or a secondary action is available, such as a [menu](menus.md#overview).

Within the menu, a person is able to **Arrow** through the menu items, **Space** or **Enter** to select an item, or **Tab** to exit.

<!-- m3-spec:cell {"share":2} -->

Video: Navigating cards with a keyboard. — 1352×816, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwuop9fg-GM3-Components-Cards-Accessibility-3-v01.mp4?alt=media>

Keyboard: Tab, Arrows

<!-- /m3-spec:row -->

### Focus

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

All interactive elements of cards need a tab stop so they can be [focused](../foundations/interaction/states.md#applying-states). Directly actionable cards are tab stops.

For non-actionable cards, the card itself is not a tab stop. However, every actionable element in the card is a tab stop so they’re all visited before focus navigates to the next card.

<!-- m3-spec:cell {"share":2} -->

![The focus areas of a card with interactive elements.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwuodgu3-5.png?alt=media>) — 1352×1112, `just m3-spec-images components/cards` → `.m3-spec-cache/images/components/cards/accessibility-3.png`

Use **Tab** to navigate through all buttons in a card

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

<!-- m3-spec:cell {"share":2} -->

![Cards forming a list on mobile and cards forming a gallery on tablet.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwuoeob6-6.png?alt=media>) — 1352×558, `just m3-spec-images components/cards` → `.m3-spec-cache/images/components/cards/accessibility-4.png`

Card layouts can change on different devices

<!-- /m3-spec:row -->

### Keyboard navigation

| Keys | Actions |
| --- | --- |
| **Tab** | Move to the next actionable element<br>**Directly actionable cards:** Move to next card container<br>**Non-actionable cards with actionable elements:** Move to next actionable element |
| **Space** or **Enter** | Confirm action |

### Labeling elements

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The informative contents of a card are verbalized when navigating to them using a screen reader. If an image in a card is purely decorative, hide it from screen readers. All actionable elements must receive both screen reader and keyboard focus.

Directly actionable cards can have the **button** or **link** role, depending on how they’re used.

Non-actionable cards are purely containers, so they don’t need a role.

<!-- m3-spec:cell {"share":2} -->

![Card elements annotated in the order that a screen reader tabs through them.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmk6jw3io-09.png?alt=media>) — 1352×1818, `just m3-spec-images components/cards` → `.m3-spec-cache/images/components/cards/accessibility-5.png`

Non-actionable card elements are navigable, focused in order, and verbalized when in focus. In this example, the order is:

1. Heading
2. Image
3. Body text
4. Primary button
5. Secondary button

<!-- /m3-spec:row -->
