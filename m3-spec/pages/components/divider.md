# Divider

This is a copy. The official page wins wherever this copy differs. Official pages:

- Overview: <https://m3.material.io/components/divider/overview>
- Specs: <https://m3.material.io/components/divider/specs>
- Guidelines: <https://m3.material.io/components/divider/guidelines>
- Accessibility: <https://m3.material.io/components/divider/accessibility>

Material Design 3 content by Google LLC, from the official pages above, under CC BY 4.0 (<https://creativecommons.org/licenses/by/4.0/>). Modified: converted to Markdown, without the site's chrome, images and baseline content, and with token values from tproc's store at its release ⟨2026-11-19_06-20-01⟩. This project isn't affiliated with, sponsored by or endorsed by Google. Page release 2026-11-19_06-20-01, pulled on 2026-12-02.

## Overview

- Make dividers visible but not bold
- Only use dividers if items can’t be grouped with open space
- Use dividers to group things, not separate individual items

![Screen shot of five stacked dividers](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Flv6aebbf-1.png?alt=media>) — 2048×658, `just m3-spec-images components/divider` → `.m3-spec-cache/images/components/divider/overview-1.png`

Dividers separating items in a list

### Availability & resources

The status of this component on each platform is on the official page: <https://m3.material.io/components/divider/overview>.

### Differences from M2

- Color: New color mappings and compatibility with dynamic color
- Configurations: Ability to have vertical dividers

![Screen shot of three dividers](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Flv6afl2u-2.png?alt=media>) — 1352×600, `just m3-spec-images components/divider` → `.m3-spec-cache/images/components/divider/overview-2.png`

Dividers have new color mappings

## Specs

![Diagram of divider set on horizontal line](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Flvdgvb10-1.png?alt=media>) — 2048×600, `just m3-spec-images components/divider` → `.m3-spec-cache/images/components/divider/specs-1.png`

1. Divider

### Tokens and specs

Browse the component elements, attributes, tokens, and their values.

<!-- m3-spec:tokens {"type":"TOKEN_TABLE","componentId":"77f7657eb270e53d"} -->
Token values from tproc's store at release 2026-11-19_06-20-01, in the rendered context.

**Divider** (`md.comp.divider`)

| Token | Value |
| --- | --- |
| `md.comp.divider.color` | md.sys.color.outline-variant |
| `md.comp.divider.thickness` | 1px |
<!-- /m3-spec:tokens -->

### Color

Color values are implemented through design tokens. For design, this means working with color values that correspond with tokens. For implementation, a color value will be a token that references a value. [Learn more about design tokens](https://m3.material.io/m3/pages/design-tokens/overview/825906c9-6eed-47d1-8812-450910c1356e)

![Divider on light background and dark background.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Flvdgvshh-2.png?alt=media>) — 2048×600, `just m3-spec-images components/divider` → `.m3-spec-cache/images/components/divider/specs-2.png`

Divider color roles used for light and dark schemes:

1. Outline variant

### Measurements

![Divider's measurement.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Flvdgwerz-3.png?alt=media>) — 2048×600, `just m3-spec-images components/divider` → `.m3-spec-cache/images/components/divider/specs-3.png`

Measurements

| Attribute | Value |
| --- | --- |
| Divider full-width | 100% |
| Divider inset left margin | 16dp |
| Divider inset right margin | 0dp |
| Divider middle-inset left margin | 16dp |
| Divider middle-inset right margin | 16dp |
| Space between divider & supporting-text | 4dp |
| Divider right margin | 8dp |
| Divider bottom margin | 8dp |

## Guidelines

![Inbox app using full-width dividers to separate messages.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Flv6awcxp-1.png?alt=media>) — 2048×800, `just m3-spec-images components/divider` → `.m3-spec-cache/images/components/divider/guidelines-1.png`

Full-width dividers

### Usage

Dividers are one way to visually group components and create hierarchy. They can also be used to imply nested parent/child relationships.  
The divider can be used in two ways:

1. Full width
2. Inset

![Inbox app using full-width dividers to separate messages.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Flv6ax8hs-2.png?alt=media>) — 656×600, `just m3-spec-images components/divider` → `.m3-spec-cache/images/components/divider/guidelines-2.png`

Full-width divider

![Music app using inset dividers to separate songs in a playlist.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Flv6axm30-3.png?alt=media>) — 656×600, `just m3-spec-images components/divider` → `.m3-spec-cache/images/components/divider/guidelines-3.png`

Inset divider

### Anatomy

A divider is a simple line.

![Illustration of a divider.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Flv6ayhl6-4.png?alt=media>) — 2048×658, `just m3-spec-images components/divider` → `.m3-spec-cache/images/components/divider/guidelines-4.png`

1. Divider

### Full-width dividers

Use full-width dividers to separate larger sections of unrelated content. They can be used directly on a surface or inside other components like cards or lists.  
Full-width dividers can also separate interactive areas from non-interactive areas.  
They are used to group visual elements together, and indicate when elements are related to each other from an interaction perspective.

![Inbox messages visually separated by full-width dividers for improved readability.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Flv6az64p-5.png?alt=media>) — 1352×640, `just m3-spec-images components/divider` → `.m3-spec-cache/images/components/divider/guidelines-5.png`

Full-width dividers to indicate separation of content

![Non-interactive information on a card and a clickable read more link separated by a full-width divider.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Flv6azny5-6-do.png?alt=media>) — 1004×600, `just m3-spec-images components/divider` → `.m3-spec-cache/images/components/divider/guidelines-6.png`

**Do**

Use full-width divider lines to separate interactive and non-interactive areas of a container such as a card

![Full-width dividers used after every piece of content on a page.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Flv6b0986-7-caution.png?alt=media>) — 1004×600, `just m3-spec-images components/divider` → `.m3-spec-cache/images/components/divider/guidelines-7.png`

**Caution**

Use full-width dividers sparingly. Too many divider lines will make an interface look cluttered.

### Inset dividers

Use inset dividers to separate related content within a section.  
Inset dividers are equally indented from both sides of the screen by default.

![2 different content sections separated by an inset divider.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Flv6b0tzg-8.png?alt=media>) — 1352×660, `just m3-spec-images components/divider` → `.m3-spec-cache/images/components/divider/guidelines-8.png`

Inset dividers separate related content, such as emails in a list. They should be used with anchoring elements such as icons or avatars, and align with the leading edge of the screen.

![3 types of related content separated by inset dividers on a mobile screen.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Flv6b1g5j-9.png?alt=media>) — 1004×600, `just m3-spec-images components/divider` → `.m3-spec-cache/images/components/divider/guidelines-9.png`

Inset dividers in a list of related items

![Inset divider separating body text and selection chips.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Flv6b1yh0-10.png?alt=media>) — 1004×600, `just m3-spec-images components/divider` → `.m3-spec-cache/images/components/divider/guidelines-10.png`

Inset dividers can be placed in the middle of a layout to separate elements such as body text from selection chips

#### Using dividers both ways on the same screen

If dividers are used both ways in a UI, they must reinforce the hierarchy of information within different sections.

1. To separate a different kind of content, use a full-width divider
2. To separate nested content items, use inset dividers

![Dividers used to show content hierarchy: full-width for sections, inset for related items.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Flv6b2hjo-11-do.png?alt=media>) — 1352×600, `just m3-spec-images components/divider` → `.m3-spec-cache/images/components/divider/guidelines-11.png`

**Do**

Use a combination of inset and full-width dividers to reflect the hierarchy of information

List items with repetitive formats may not require an inset divider, in which using only the margin between items is acceptable.

![List with repetitive item formats. Visual separation achieved through margins only.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Flv6b329x-12-do.png?alt=media>) — 1352×600, `just m3-spec-images components/divider` → `.m3-spec-cache/images/components/divider/guidelines-12.png`

**Do**

Content may not require a divider line

### Vertical divider

A vertical divider can be used to arrange content on a larger screen, such as separating paragraph text from video or imagery media.

![Image and text side-by-side, separated by a vertical divider on a large screen.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Flv6b3p0d-13.png?alt=media>) — 2048×800, `just m3-spec-images components/divider` → `.m3-spec-cache/images/components/divider/guidelines-13.png`

Vertical divider in a large screen context

## Accessibility

Dividers are decorative elements, which have no contrast minimums.

![Divider separating messages in an inbox that are already separated with type styles and spacing is annotated as decorative.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Flv6b63ho-1.png?alt=media>) — 1352×600, `just m3-spec-images components/divider` → `.m3-spec-cache/images/components/divider/accessibility-1.png`

Decorative elements have no contrast minimums
