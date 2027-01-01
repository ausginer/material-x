# Divider

This is a copy. The official page wins wherever this copy differs. Official pages:

- Overview: <https://m3.material.io/components/divider/overview>
- Specs: <https://m3.material.io/components/divider/specs>
- Guidelines: <https://m3.material.io/components/divider/guidelines>
- Accessibility: <https://m3.material.io/components/divider/accessibility>

Material Design 3 content by Google LLC, from the official pages above, under CC BY 4.0 (<https://creativecommons.org/licenses/by/4.0/>). Modified: converted to Markdown, without the site's chrome, images and baseline content, and with token values from tproc's store at its release ⟨2026-12-01_23-50-07⟩. This project isn't affiliated with, sponsored by or endorsed by Google. Page release 2026-12-17_12-20-16, pulled on 2026-12-30.

## Overview

- Make dividers visible but not bold
- Only use dividers if items can’t be grouped with open space
- Use dividers to group things, not separate individual items

![A mobile app with a list of 5 podcasts, each separated by a divider.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmx7p9wy0-01.png?alt=media>) — 2048×658, `just m3-spec-images components/divider` → `.m3-spec-cache/images/components/divider/overview-1.png`

Dividers organize content in a list for easy scanning

### Availability & resources

The status of this component on each platform is on the official page: <https://m3.material.io/components/divider/overview>.

### Differences from M2

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

- Color: New color mappings and compatibility with [dynamic color](../styles/color/dynamic.md#choosing-a-source)
- Configurations: Ability to have vertical dividers

<!-- m3-spec:cell {"share":2} -->

![Inbox with 3 emails, separated by GM3 dividers.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmx7pas95-02.png?alt=media>) — 1352×600, `just m3-spec-images components/divider` → `.m3-spec-cache/images/components/divider/overview-2.png`

Dividers have new color mappings

<!-- /m3-spec:row -->

## Specs

![Diagram of divider set on horizontal line.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmx7qwdr0-01-3P.png?alt=media>) — 2048×600, `just m3-spec-images components/divider` → `.m3-spec-cache/images/components/divider/specs-1.png`

1. Divider

### Tokens & specs

Browse the component elements, attributes, tokens, and their values.

<!-- m3-spec:tokens {"type":"TOKEN_TABLE","componentId":"77f7657eb270e53d"} -->
Token values from tproc's store at release 2026-12-01_23-50-07, in the rendered context.

**Divider** (`md.comp.divider`)

| Token | Value |
| --- | --- |
| `md.comp.divider.color` | md.sys.color.outline-variant |
| `md.comp.divider.thickness` | 1px |
<!-- /m3-spec:tokens -->

### Color

Color values are implemented through design tokens. For design, this means working with color values that correspond with tokens. For implementation, a color value will be a token that references a value. [Learn more about design tokens](https://m3.material.io/m3/pages/design-tokens/overview/825906c9-6eed-47d1-8812-450910c1356e)

![2 dividers, in light and dark themes.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmx7qyij4-02-3P.png?alt=media>) — 2048×600, `just m3-spec-images components/divider` → `.m3-spec-cache/images/components/divider/specs-2.png`

Divider color role in light and dark themes:

1. Outline variant

### Measurements

![Measurement diagram of a divider with 1dp thickness and flexible width.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmx7qzuym-03-3P.png?alt=media>) — 2048×600, `just m3-spec-images components/divider` → `.m3-spec-cache/images/components/divider/specs-3.png`

A divider can be any width

| Attribute | Value |
| --- | --- |
| Divider full width | 100% |
| Divider inset leading margin | 16dp |
| Divider inset trailing margin | 0dp |
| Divider middle-inset leading margin | 16dp |
| Divider middle-inset trailing margin | 16dp |
| Space between divider & supporting text | 4dp |
| Divider top margin | 8dp |
| Divider bottom margin | 8dp |

## Guidelines

![Inbox app using full-width dividers to separate messages.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmx7ptvb0-01.png?alt=media>) — 2048×800, `just m3-spec-images components/divider` → `.m3-spec-cache/images/components/divider/guidelines-1.png`

Full-width dividers

### Usage

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Dividers are one way to visually group components and create hierarchy. They can also be used to imply nested parent and child relationships.  
The divider can be used in two ways:

1. Full width
2. Inset

<!-- m3-spec:cell {"share":1} -->

![Inbox app using full-width dividers to separate messages.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmx7pv37i-02.png?alt=media>) — 656×600, `just m3-spec-images components/divider` → `.m3-spec-cache/images/components/divider/guidelines-2.png`

Full-width dividers

<!-- m3-spec:cell {"share":1} -->

![Music app using inset dividers to separate songs in a playlist.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmx7pvhkr-03.png?alt=media>) — 656×600, `just m3-spec-images components/divider` → `.m3-spec-cache/images/components/divider/guidelines-3.png`

Inset dividers

<!-- /m3-spec:row -->

### Anatomy

A divider is a simple line.

![Illustration of a divider.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmx7pw244-04.png?alt=media>) — 2048×658, `just m3-spec-images components/divider` → `.m3-spec-cache/images/components/divider/guidelines-4.png`

1. Divider

### Full-width dividers

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Use full-width dividers to separate larger sections of unrelated content. They can be used directly on a surface or inside other components like [cards](cards.md#overview) or [lists](lists.md#overview).  
Full-width dividers can also separate interactive areas from non-interactive areas.  
They are used to group visual elements together, and indicate when elements are related to each other from an interaction perspective.

<!-- m3-spec:cell {"share":2} -->

![Inbox messages visually separated by full-width dividers for improved readability.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmx7pxccs-05.png?alt=media>) — 1352×640, `just m3-spec-images components/divider` → `.m3-spec-cache/images/components/divider/guidelines-5.png`

Use full-width dividers to visually separate unrelated content

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Non-interactive information on a card and a clickable read more link separated by a full-width divider.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmx7q07er-06-do.png?alt=media>) — 1004×600, `just m3-spec-images components/divider` → `.m3-spec-cache/images/components/divider/guidelines-6.png`

**Do**

Use full-width divider lines to separate interactive and non-interactive areas of a container such as a card

<!-- m3-spec:cell {"share":1} -->

![Full-width dividers used after every piece of content on a page.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmx7q0n5j-07-caution.png?alt=media>) — 1004×600, `just m3-spec-images components/divider` → `.m3-spec-cache/images/components/divider/guidelines-7.png`

**Caution**

Use full-width dividers sparingly. Too many divider lines will make an interface look cluttered.

<!-- /m3-spec:row -->

### Inset dividers

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Use inset dividers to separate related content within a section.  
Inset dividers are equally indented from both sides of the screen by default.

<!-- m3-spec:cell {"share":2} -->

![2 different content sections separated by an inset divider.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmx7q2acx-08.png?alt=media>) — 1352×660, `just m3-spec-images components/divider` → `.m3-spec-cache/images/components/divider/guidelines-8.png`

Inset dividers separate related content, such as emails in a list. They should be used with anchoring elements such as icons or avatars, and align with the leading edge of the screen.

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![3 types of related content separated by inset dividers on a mobile screen.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmx7q3lmy-09.png?alt=media>) — 1004×600, `just m3-spec-images components/divider` → `.m3-spec-cache/images/components/divider/guidelines-9.png`

Inset dividers in a list of related items

<!-- m3-spec:cell {"share":1} -->

![Inset divider separating body text and selection chips.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmx7q3vvz-10.png?alt=media>) — 1004×600, `just m3-spec-images components/divider` → `.m3-spec-cache/images/components/divider/guidelines-10.png`

Inset dividers can be placed in the middle of a layout to separate elements such as body text from selection chips

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Using dividers both ways on the same screen

If dividers are used both ways in a UI, they must reinforce the hierarchy of information within different sections.

1. To separate a different kind of content, use a full-width divider
2. To separate nested content items, use inset dividers

<!-- m3-spec:cell {"share":2} -->

![Dividers used to show content hierarchy: full-width for sections, inset for related items.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmx7q501h-11-do.png?alt=media>) — 1352×600, `just m3-spec-images components/divider` → `.m3-spec-cache/images/components/divider/guidelines-11.png`

**Do**

Use a combination of inset and full-width dividers to reflect the hierarchy of information

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

[List](lists.md#overview) items with repetitive formats may not require an inset divider. Using only the [margin](../styles/spacing.md#overview) between items is acceptable.

<!-- m3-spec:cell {"share":2} -->

![List with repetitive item formats. Visual separation achieved through margins only.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmx7q7i2m-12-do.png?alt=media>) — 1352×600, `just m3-spec-images components/divider` → `.m3-spec-cache/images/components/divider/guidelines-12.png`

**Do**

Content may not require a divider line

<!-- /m3-spec:row -->

### Vertical divider

A vertical divider can be used to arrange content on a larger screen, such as separating paragraph text from video or imagery media.

![Image and text side-by-side, separated by a vertical divider on a large screen.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmx7q98ha-13.png?alt=media>) — 2048×800, `just m3-spec-images components/divider` → `.m3-spec-cache/images/components/divider/guidelines-13.png`

Vertical divider in a large screen context

## Accessibility

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Dividers are decorative elements, which have no contrast minimums.

<!-- m3-spec:cell {"share":2} -->

![Divider separating messages in an inbox that are already separated with type styles and spacing is annotated as decorative.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmx7qcal0-01.png?alt=media>) — 1352×600, `just m3-spec-images components/divider` → `.m3-spec-cache/images/components/divider/accessibility-1.png`

Decorative elements have no contrast minimums

<!-- /m3-spec:row -->
