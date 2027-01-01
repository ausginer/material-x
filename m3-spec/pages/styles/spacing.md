# Spacing

This is a copy. The official page wins wherever this copy differs. Official pages:

- Overview: <https://m3.material.io/styles/spacing/overview>
- Applying spacing: <https://m3.material.io/styles/spacing/applying-spacing>
- Tokens: <https://m3.material.io/styles/spacing/tokens>

Material Design 3 content by Google LLC, from the official pages above, under CC BY 4.0 (<https://creativecommons.org/licenses/by/4.0/>). Modified: converted to Markdown, without the site's chrome, images and baseline content, and with token values from tproc's store at its release ⟨2026-12-01_23-50-07⟩. This project isn't affiliated with, sponsored by or endorsed by Google. Page release 2026-12-17_12-20-16, pulled on 2026-12-30.

Spacing is the distance around and between component and layout elements

## Overview

- Apply spacing tokens to the margins, padding, and gaps of a component, UI element, or layout
- Adapt spacing to different values based on context, like mobile vs desktop, or density settings
- The spacing system is measured on an 8dp scale, where **space100 = 8dp**
- Spacing is applied to the flow of elements (horizontal, vertical), or in relation to the elements (leading, trailing, top, bottom, gap)
- [More details on grid & spacing design principles](../foundations/layout/grids-spacing.md)

![Bottom padding of small and large buttons is space200 and space400. Leading padding is space300 and space600.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp45pjnu-01.png?alt=media>) — 2048×600, `just m3-spec-images styles/spacing` → `.m3-spec-cache/images/styles/spacing/overview-1.png`

Spacing should adapt to component size, layout, form factor, and other contexts

### Availability & resources

| Type | Resource | Status |
| --- | --- | --- |
| Implementation | Android Views (MDC-Android) | Unavailable |
| Implementation | Jetpack Compose | Available |
| Implementation | Web | Unavailable |
| Implementation |   |   |

### Spacing units

Spacing units follow an 8dp scale. Rather than defining every value, Material only defines the most recommended spacing unit values on the scale. The system can be extended to add more spacing units and patterns as needed. [More on spacing tokens](spacing.md#tokens)

![A spacing scale shows 2, 4, 6, and 8 at the bottom range and 48, 56, 64, and 72 at the top of the range.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp46hu30-02.png?alt=media>) — 2048×600, `just m3-spec-images styles/spacing` → `.m3-spec-cache/images/styles/spacing/overview-2.png`

Spacing units are are created as a multiplier from the baseline unit of 8dp, which is space100

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Component layouts

In **components**, spacing units define the padding and gaps between individual elements of a component, such as text, icons, and controls.

<!-- m3-spec:cell {"share":2} -->

![Padding and gaps applied to a mobile layout and 2 components.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp46iygv-03.png?alt=media>) — 1352×1000, `just m3-spec-images styles/spacing` → `.m3-spec-cache/images/styles/spacing/overview-3.png`

Spacing concepts for components:

1. Vertical padding (top & bottom)
2. Vertical gap
3. Horizontal padding (leading & trailing)
4. Horizontal gap

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Page layouts

In **layouts**, spacing units standardize the overall composition of the page, like where text, UI elements, and components go.  
Layouts use:

- [Panes](https://m3.material.io/m3/pages/understanding-layout/parts-of-layout#667b32c0-56e2-4fc2-a618-4066c79a894e), [spacers](../foundations/layout/grids-spacing.md#spacing), and margins to structure the page
- Padding and gaps to organize content within the panes.

<!-- m3-spec:cell {"share":2} -->

![Padding and gaps applied to a mobile layout and 2 components.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp46qg1t-04.png?alt=media>) — 1352×900, `just m3-spec-images styles/spacing` → `.m3-spec-cache/images/styles/spacing/overview-4.png`

Spacing concepts for layouts:

1. Margin
2. Top padding
3. Horizontal padding (leading & trailing)
4. Spacer (gap)
5. Vertical gap

<!-- /m3-spec:row -->

### Parts of spacing

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Spacing has three categories: **padding**, **gaps**, and **margins**.

- Padding: Space inside an element
- Gap: Space between elements in a grid or container
- Margins: Space outside an element

The position of the spacing can be **vertical**, **top**, **bottom**, **horizontal**, **leading**, or **trailing**.

- **Leading** and **trailing** edges swap sides in right-to-left (RTL) languages. [More on RTL layout design](../foundations/layout/bidirectionality-rtl.md)

For example, the [search](../components/search.md#specs) container has:

- 8dp vertical padding
- 8dp horizontal gaps
- 24dp horizontal margins (12dp when focused)

<!-- m3-spec:cell {"share":1} -->

![Default search spacing.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp46u5o7-05.png?alt=media>) — 656×600, `just m3-spec-images styles/spacing` → `.m3-spec-cache/images/styles/spacing/overview-5.png`

Search horizontal margins are 24dp by default to ensure accurate placement from the screen edge

<!-- m3-spec:cell {"share":1} -->

![Active search spacing.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp46ujx2-06.png?alt=media>) — 656×600, `just m3-spec-images styles/spacing` → `.m3-spec-cache/images/styles/spacing/overview-6.png`

Search margins change to 12dp when focused, while the container padding and horizontal gaps remain the same

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Padding

Padding is the spacing inside an element. It adds a buffer from the container edge to the content, like text and icons.

<!-- m3-spec:cell {"share":2} -->

![Examples of each possible padding value.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmpcmizsr-07.png?alt=media>) — 1352×600, `just m3-spec-images styles/spacing` → `.m3-spec-cache/images/styles/spacing/overview-7.png`

Padding can be horizontal or vertical, or on a specific edge: leading, trailing, top, or bottom

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Gaps

Gaps are the spaces between elements in a grid or container. Horizontal gaps are between side-by-side elements, and vertical gaps are between stacked elements.

Use a **horizontal gap** and **vertical gap** for simple components where gaps are always the same size.

Complex components with many different gaps should define them by the elements on each side, like an **icon-label gap.**

<!-- m3-spec:cell {"share":2} -->

![Examples of each possible gap value.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp46wxwi-08.png?alt=media>) — 1352×670, `just m3-spec-images styles/spacing` → `.m3-spec-cache/images/styles/spacing/overview-8.png`

Gaps can be horizontal, vertical, or defined by the elements around it

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Margins

Margins are the spacing outside an element. They add a buffer between the element and the parent container or screen edge.

**Use padding & gaps before using margins:**

- Material rarely uses margins in components; padding and gaps tend to apply spacing in a more uniform way
- Only use margins to apply further spacing beyond the parent container’s padding, or in layouts

<!-- m3-spec:cell {"share":2} -->

![Examples of each possible margin value.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp46ywq1-09.png?alt=media>) — 1352×600, `just m3-spec-images styles/spacing` → `.m3-spec-cache/images/styles/spacing/overview-9.png`

Margins can be horizontal or vertical, or on a specific edge: leading, trailing, top, or bottom

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Button with uniform container horizontal padding.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp46yjrr-10.png?alt=media>) — 1004×600, `just m3-spec-images styles/spacing` → `.m3-spec-cache/images/styles/spacing/overview-10.png`

**Do**

Define padding and gaps on the parent container to organize all elements inside

<!-- m3-spec:cell {"share":1} -->

![Button icon with different leading and trailing margin values.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp46z9b3-11.png?alt=media>) — 1004×600, `just m3-spec-images styles/spacing` → `.m3-spec-cache/images/styles/spacing/overview-11.png`

**Don't**

Avoid defining margins on child elements as they usually aren’t uniform, and require more tokens

<!-- /m3-spec:row -->

## Applying spacing

Material’s spacing system is intentionally designed to be a simple linear scale. Unlike the color system, which adjusts light and dark theme logic across all components at once, tailored spacing logic is built within each component.

![Component and system token mapping for the leading padding of three different icon buttons.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp472g1b-01.png?alt=media>) — 2048×890, `just m3-spec-images styles/spacing` → `.m3-spec-cache/images/styles/spacing/applying-spacing-1.png`

Components have padding tokens that map to system tokens, which resolve to final values

### What to use

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Pre-tokenized components

Some Material components map to spacing system tokens out of the box. This mapping can be customized by products to adapt to form factor or density.

Note: Work is ongoing to hook up all Material components to spacing tokens.

#### System tokens

Spacing system tokens define the recommended values. Apply these to your product’s custom components and layouts, replacing any hardcoded values.

If the right system token doesn’t exist, [customize the system](spacing.md#applying-spacing) and add your own.

<!-- m3-spec:cell {"share":1} -->

![Button with spacing tokens for all padding and gaps.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp475gv4-02.png?alt=media>) — 656×632, `just m3-spec-images styles/spacing` → `.m3-spec-cache/images/styles/spacing/applying-spacing-2.png`

Many Material components map to spacing system tokens

<!-- m3-spec:cell {"share":1} -->

![A list of spacing system tokens from 100 to 400.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp475tmf-03.png?alt=media>) — 656×632, `just m3-spec-images styles/spacing` → `.m3-spec-cache/images/styles/spacing/applying-spacing-3.png`

System tokens define all spacing values recommended by Material

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Spacing complements text scaling

When text is scaled up to 200%, the same spacing should be preserved by default.

<!-- m3-spec:cell {"share":2} -->

![A button with text scaled to 200% uses the same spacing tokens as an unscaled button.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp4783qn-04.png?alt=media>) — 1352×600, `just m3-spec-images styles/spacing` → `.m3-spec-cache/images/styles/spacing/applying-spacing-4.png`

Keep the same spacing when text scales

<!-- /m3-spec:row -->

### Customizing the system

The spacing system is meant to capture Material’s design intent, but customization is expected and often necessary. How you customize the system depends on your needs:

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Customize Material’s existing component spacing

Use this approach to customize how the base component appears across the entire product.

- For example, change the “button top padding” mapping from **space125** to **space200** for a taller default button.

<!-- m3-spec:cell {"share":2} -->

![A button’s vertical padding is changed from space125 to space200.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp47e5lm-08.png?alt=media>) — 1352×700, `just m3-spec-images styles/spacing` → `.m3-spec-cache/images/styles/spacing/applying-spacing-5.png`

Customize component spacing to change it across the entire product

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Add custom system spacing & patterns

Use this approach when you need spacing units beyond what Material provides, or have common adaptive spacing patterns in your product.

- Follow the multiplier pattern for new space tokens, so **space225 = 18dp** (8dp x 2.25).
- Spacing patterns unique to your product can be tokenized.
- For example, if cards and sheets adapt horizontal content padding the same way, you could create a **surface content horizontal padding** token for that pattern.

<!-- m3-spec:cell {"share":2} -->

![An outlined card and a bottom sheet both use the surface-content.padding.horizontal spacing pattern token.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp47j8c0-09.png?alt=media>) — 1352×700, `just m3-spec-images styles/spacing` → `.m3-spec-cache/images/styles/spacing/applying-spacing-6.png`

For products that adapt spacing the exact same way, consider creating a token for that pattern

<!-- /m3-spec:row -->

#### Add adaptive layout & density

Use this approach when you want the same core component, but want it to appear differently in specific situations, like screen sizes and density settings.

- Adaptive layout: Map the spacing to different system tokens for each device type, such as mobile or desktop
- Density: Adapt vertical padding to different spacing values for each setting

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Video: A button’s spacing changes based on if it’s on mobile, desktop, cars, XR, or TVs. — 1004×950, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp47k75s-GM3%20-%20Spacing%20-%20Applying%2001%20-%20%20IA%20-%20v01.mp4?alt=media>

Components can be customized to adapt spacing to each form factor

<!-- m3-spec:cell {"share":1} -->

Video: A list item’s spacing changes based on density settings of 0 to -4. — 1004×950, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp47kp67-GM3%20-%20Spacing%20-%20Applying%2002%20-%20%20IA%20-%20v01.mp4?alt=media>

Components can be customized to adapt spacing to density settings

<!-- /m3-spec:row -->

## Tokens

> **Note:** The spacing system tokens are only used on Jetpack Compose.

### System spacing tokens

<!-- m3-spec:tokens {"type":"MEASUREMENT","componentId":"20543ce18892f7d9","sets":["Spacing"]} -->
Token values from tproc's store at release 2026-12-01_23-50-07, in the rendered context.

Gap: "Spacing", which matches 0 sets of the store.
<!-- /m3-spec:tokens -->

System spacing tokens are a linear range of spacing values recommended by Material. They’re intended to cover the majority of spacing needs within the design system. The base unit of measurement **`md.sys.measurement.space100` ⟨store 2026-12-01_23-50-07: 8px⟩** is **8dp**. [Learn more about design tokens](../foundations/design-tokens.md#overview)

![The spacing system tokens, built from 8dp (1x). The range covers 0x to 9x.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp47oayx-01.png?alt=media>) — 2048×600, `just m3-spec-images styles/spacing` → `.m3-spec-cache/images/styles/spacing/tokens-1.png`

The main spacing units are multiples of 8dp

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Nested units

Values other than multiples of 8 are also used in layouts and Material components, like 2dp, 4dp, 6dp, and 10dp. Material only defines the most recommended nested units.

<!-- m3-spec:cell {"share":2} -->

![The spacing system defines tokens for 0.25x, 0.5x, 0.75x. 1.25x nested units.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp47p71x-01.png?alt=media>) — 1352×600, `just m3-spec-images styles/spacing` → `.m3-spec-cache/images/styles/spacing/tokens-2.png`

Material only defines nested units that are actively used in common layouts or Material components

<!-- /m3-spec:row -->

### Component spacing

Most Material component spacing attributes will map to system spacing tokens. Spacing logic, like adaptive design or density, should be applied to the component attribute.

Component attributes follow a new naming strategy:

- Going forward, all component spacing attributes will use **padding**, **margin**, and **gap**, and positional language: **horizontal**, **vertical**, **leading**, **trailing**, **top**, and **bottom**
  - Example: “Medium button: leading padding”

- Past component spacing tokens use “**space**” to describe all padding, gaps, and margins, like **leading-space**, **trailing-space**, **top-space**, **bottom-space**, and **between-space**.
  - Example: “Medium button: leading space”
