# Design tokens

This is a copy. The official page wins wherever this copy differs. Official pages:

- Overview: <https://m3.material.io/foundations/design-tokens/overview>
- How to use tokens: <https://m3.material.io/foundations/design-tokens/how-to-use-tokens>

Material Design 3 content by Google LLC, from the official pages above, under CC BY 4.0 (<https://creativecommons.org/licenses/by/4.0/>). Modified: converted to Markdown, without the site's chrome, images and baseline content, and with token values from tproc's store at its release ⟨2026-12-17_12-20-16⟩. This project isn't affiliated with, sponsored by or endorsed by Google. Page release 2026-12-17_12-20-16, pulled on 2026-12-30.

Design tokens are the building blocks of all UI elements. The same tokens are used in designs, tools, and code.

## Overview

- Tokens point to style values like colors, fonts, and measurements
- Use design tokens instead of hardcoded values
- Each token is named for how or where it’s used (for example, **`md.comp.fab.primary.container.color` ⟨store 2026-12-17_12-20-16: md.sys.color.primary⟩** sets the container color for a FAB)
- Even if a token’s end value is changed, its name and use remain the same
- Material Design has three classes of tokens: [reference](design-tokens.md#overview), [system](design-tokens.md#overview), and [component](design-tokens.md#overview)

![FAB container color token in a design mock, code, and product](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmihjfljt-tokens-overview-01-3P.png?alt=media>) — 2048×812, `just m3-spec-images foundations/design-tokens` → `.m3-spec-cache/images/foundations/design-tokens/overview-1.png`

Using design tokens instead of hardcoded values can streamline the work of building, maintaining, and scaling products with a design system

### Resources

| Type | Link | Status |
| --- | --- | --- |
| Design | [Design Kit](http://goo.gle/m3-design-kit) (Figma) | Available |
| Design | [Material Theme Builder Figma plugin](https://goo.gle/material-theme-builder-figma) | Available |
| Implementation | [Material baseline theme and tokens](https://github.com/material-foundation/material-tokens) (DSP) | Available |

### What’s a design token?

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Design tokens are small, reusable design decisions that make up a design system's visual style. Tokens replace static values with self-explanatory names.

A design token consists of 2 things:

1. A code-like name, such as **`md.ref.palette.secondary90` ⟨store 2026-12-17_12-20-16: #e8def8⟩**
2. An associated value, such as **#E8DEF8**

The token's value can be one of several things: A color, typeface, measurement, or even another token.

<!-- m3-spec:cell {"share":2} -->

![Token `md.ref.palette.secondary90` ⟨store 2026-12-17_12-20-16: #e8def8⟩ with arrow pointing to lilac color swatch #E8DEF8.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm2bj1kfh-tokens-what-are-tokens.png?alt=media>) — 1352×600, `just m3-spec-images foundations/design-tokens` → `.m3-spec-cache/images/foundations/design-tokens/overview-2.png`

Example of a reference token and its color value

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Design tokens meaningfully connect style choices that would otherwise lack a clear relationship.

For example, if a designer's mock-ups and an engineer's implementation both reference the same token for the “secondary container color,” then they can be confident that the same color is being used in both places. This applies even if the hex value assigned to that token gets updated.

<!-- m3-spec:cell {"share":2} -->

![Diagram of FAB indicating system tokens: Secondary for surface color and on secondary for icon color](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm2bj3fdz-tokens-what-are-tokens-2.png?alt=media>) — 1352×600, `just m3-spec-images foundations/design-tokens` → `.m3-spec-cache/images/foundations/design-tokens/overview-3.png`

Example of tokens assigned to the secondary and on secondary color roles of a FAB’s container and icon, respectively

<!-- /m3-spec:row -->

### Why are tokens important?

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Tokens make it possible for a design system to have a single source of truth – a repository where style choices are recorded and changes can be tracked.  
Because tokens are reusable and purpose-driven, they can define system-wide updates to themes and contexts. For example, you can use tokens to systematically apply a high-contrast color palette for improved visibility, or change the typographic scale to ensure that text is legible on a TV screen.  
By using tokens for design and implementation, style updates propagate consistently through an entire product or suite of products. They also help designers and engineers "speak the same language,” reducing confusion during handoff from design to implementation.

<!-- m3-spec:cell {"share":2} -->

![Diagram of how changing the value of a token cascades from design system into a product area and 3 products](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fkudi7oge-kpzr9qtu-tokens-why-importan%20(1).gif?alt=media>) — 1352×800, `just m3-spec-images foundations/design-tokens` → `.m3-spec-cache/images/foundations/design-tokens/overview-4.gif`

As design systems evolve, certain values will change. With design tokens, we can track changes and ensure consistency across our products.

<!-- /m3-spec:row -->

### Deciding if tokens are right for you

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

##### **Tokens will be most helpful if:**

- You plan to update the design of your product or are building a product from scratch
- Your design system is applied across a suite of products or platforms
- You want to make it easy to maintain or update styles in the future
- You want to get the most out of the Material Design system, including features like dynamic color

<!-- m3-spec:cell {"share":1} -->

##### **Tokens will be less helpful if:**

- You have an existing app using hard-coded values that is unlikely to change in the next year or two
- Your product does not have a design system

<!-- /m3-spec:row -->

### Tokens & Material Design

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

In the past, Material styles were communicated through guidelines, design files, tools, and platform-specific component libraries.  
With design tokens, you can now download, customize, and apply Material styles and integrate them across your design and development process.  
Tokens allow decisions to be documented in a platform-agnostic and shareable format.

<!-- m3-spec:cell {"share":2} -->

![Diagram of design token connected to design tool and platform code](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm2bj3wia-tokens-ref.png?alt=media>) — 1352×600, `just m3-spec-images foundations/design-tokens` → `.m3-spec-cache/images/foundations/design-tokens/overview-5.png`

Design tokens provide a central repository for design choices, with a variety of integration points for engineers and designers

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

On this site, you’ll see tokens listed in interactive modules.  
These modules let you quickly look up the default baseline value stored by tokens for color, font, font size, font weight, etc. They also show the relationship between a role, its system token, reference token, and stored pre-set value.

<!-- m3-spec:cell {"share":2} -->

![A token module for the color system with 4 color swatches for the primary color set.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm2a7ufbh-token-tables_1.png?alt=media>) — 1352×902, `just m3-spec-images foundations/design-tokens` → `.m3-spec-cache/images/foundations/design-tokens/overview-6.png`

Example of a token module

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

You’ll also see tokens in the specs tabs of component articles.  
Tokens are first grouped by **state** (enabled, disabled, hover, etc) and then by **element**, which is the part of the component that a token or value applies to, such as the container or label text.  
Columns include:

- **Name** – The component style aspect that the token applies to, such as color or font
- **Token ID** – The token defining the component style aspect
- **Description** – Optional descriptive info
- **Context/value** – The value stored in the token for a given context

<!-- m3-spec:cell {"share":2} -->

![A token module for an elevated button organized by state (enabled, disabled, etc), then element (container, label text).](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm2a7upc5-token-tables_2.png?alt=media>) — 1352×1286, `just m3-spec-images foundations/design-tokens` → `.m3-spec-cache/images/foundations/design-tokens/overview-7.png`

The diagram and token module for elevated button

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### How to use token modules

Let's say you need to verify the color role for a filled button's label text.

Navigate to Common buttons \> Specs, find the token module for filled buttons, and search for the "label text" tokens under elements.

Copy the color token and paste it in code, or compare it to the color role in Figma.

<!-- m3-spec:cell {"share":2} -->

![How to find the label text color token.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm2jdnd1z-Using-token-tables.png?alt=media>) — 1352×2354, `just m3-spec-images foundations/design-tokens` → `.m3-spec-cache/images/foundations/design-tokens/overview-8.png`

Diagram and token table for filled button label color

<!-- /m3-spec:row -->

### Parts of a token name

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The parts of a token name are separated by periods and proceed from the most general information ("md") to the most specific ("on-secondary").

1. All token names in a design system start with the system name (such as “md” for Material Design)
2. An abbreviation for the token class: “ref” for reference tokens, “sys” for system tokens, and “comp” for component tokens
3. The token ends with descriptive words communicating the token’s role

<!-- m3-spec:cell {"share":2} -->

![Diagram of the 3 parts of a design token name: system prefix, token type, and role description](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm4mwzkye-tokens-naming-convention.png?alt=media>) — 1352×600, `just m3-spec-images foundations/design-tokens` → `.m3-spec-cache/images/foundations/design-tokens/overview-9.png`

1. Communicates design system
2. Communicates token class
3. Communicates token’s purpose

<!-- /m3-spec:row -->

### Classes of tokens

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

There are three classes of tokens in Material:

1. Reference tokens
  All available tokens with associated values.
2. System tokens
  Decisions and roles that give the design system its character, from color and typography, to elevation and shape.
3. Component tokens
  The design properties assigned to elements in a component, such as the color of a button icon.

With three classes of tokens, teams can update design decisions globally or apply a change to a single component.

<!-- m3-spec:cell {"share":2} -->

![Color value stored in reference token stored in system token, stored in component token, appearing as the container color of a FAB](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm2a7vmvv-tokens-types.png?alt=media>) — 1352×800, `just m3-spec-images foundations/design-tokens` → `.m3-spec-cache/images/foundations/design-tokens/overview-10.png`

A button that receives its container color through a system of three tokens that define scalable color values. The color tokens point to a specific hex value that can easily change without impacting the token syntax.

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Reference tokens

These tokens make up all of the style options available in a design system.

They usually point to a static value – such as a color hex code or font size – but can also point to other reference tokens. Reference tokens don't change based on context.

By providing a list of options, reference tokens give your team a starting point of approved colors, typography, measurements, etc.

All reference tokens start with the prefix **ref**.

<!-- m3-spec:cell {"share":2} -->

![Token `md.ref.palette.secondary90` ⟨store 2026-12-17_12-20-16: #e8def8⟩ pointing to #E8DEF8. Toke `md.ref.typeface.plain-medium` ⟨store 2026-12-17_12-20-16: not a token of the store⟩ pointing to Roboto Medium](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm2a7whio-tokens-ref.png?alt=media>) — 1352×600, `just m3-spec-images foundations/design-tokens` → `.m3-spec-cache/images/foundations/design-tokens/overview-11.png`

Color and typography reference tokens and their values

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### System tokens

These are the decisions that systematize the design language for a specific theme or context.

System tokens define the purpose a reference token serves in the UI.

This is where theming occurs. The system token can point to different reference tokens depending on the context, such as a light or dark theme.

Whenever possible, system tokens should point to reference tokens rather than static values.

All system tokens start with the prefix **sys**.

<!-- m3-spec:cell {"share":2} -->

![System token `md.sys.color.secondary-container` ⟨store 2026-12-17_12-20-16: md.ref.palette.secondary90⟩ pointing to token `md.ref.palette.secondary90` ⟨store 2026-12-17_12-20-16: #e8def8⟩ pointing to #E8DEF8. System token `md.sys.typescale.label-medium.font` ⟨store 2026-12-17_12-20-16: md.ref.typeface.plain⟩ pointing to token `md.ref.typeface.plain-medium` ⟨store 2026-12-17_12-20-16: not a token of the store⟩ pointing to Roboto Medium](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm2a7wqsm-tokens-sys.png?alt=media>) — 1352×800, `just m3-spec-images foundations/design-tokens` → `.m3-spec-cache/images/foundations/design-tokens/overview-12.png`

System tokens, reference tokens, and their values

<!-- /m3-spec:row -->

#### Component tokens (in development)

These represent the elements required to compose a component, such as containers, label text, icons, states, and their values such as size, shape, color, or elevation.

Whenever possible, component tokens should point to a system or reference token, and not contain hardcoded values such as hex codes.

Not every stylistic choice of a component will be able to be expressed as a token, but whenever a design choice applies to multiple components of similar intent, a token should be used.

All component tokens start with the prefix **comp**.

![Extended FAB component tokens for container color and label text pointing to system tokens, pointing to reference tokens, pointing to resolved values](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm2a7xj0c-tokens-comp.png?alt=media>) — 2048×960, `just m3-spec-images foundations/design-tokens` → `.m3-spec-cache/images/foundations/design-tokens/overview-13.png`

Component tokens, system tokens, reference tokens, and their values

### Contexts

Tokens can point to different values depending on a set of conditions. These conditions are called contexts and their resulting values are called contextual values.  
Examples of different contexts include: device form factors, dark theme, dense layouts, and right-to-left writing systems.  
You can think of a context as a kind of tag. If a token value is tagged with dark theme then it will override the default token value in a dark theme context.

![Diagram of system token for background color pointing to different values depending on the theme context](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm2a7xyeq-tokens-contexs.png?alt=media>) — 2048×1200, `just m3-spec-images foundations/design-tokens` → `.m3-spec-cache/images/foundations/design-tokens/overview-14.png`

The same system token for background color can point to different reference tokens depending on the context: Light theme or dark theme

## How to use tokens

### Download Material baseline tokens

Material Design’s baseline theme includes design tokens and default values. [Download the theme](http://github.com/material-foundation/material-tokens) as a Design System Package (DSP) to customize, collaborate on, and use in your own designs and product code. [Learn about the DSP JSON format](https://github.com/AdobeXD/design-system-package-dsp)

### Use tokens in Figma

To begin, install the [Material Theme Builder](https://goo.gle/material-theme-builder-figma) Figma plugin from the community page.

#### Generate tokens

1. Open Figma and navigate to: **Plugins** \> **Material Theme Builder** \> **Open Plugin**
2. Select **Get started**, this will create **material-theme** with baseline values by default. Color and text styles will begin populating the right hand design panel. When your tokens are fully generated, your artboard will contain tonal palettes for light and dark color schemes, as well as a default type scale.
3. Your tokens are now represented as [Figma styles](https://help.figma.com/hc/en-us/articles/360039238753-Styles-in-Figma) that can be used throughout your designs

#### Update token values

##### Using the Material Theme Builder Figma plugin (updates colors only)

1. Open Figma and navigate to: **Plugins** \> **Material Theme Builder** \> **Open Plugin**
2. Choose the colors. Updated color and text styles will begin populating the right hand design panel.
3. Your updated tokens are now represented as [Figma styles](https://help.figma.com/hc/en-us/articles/360039238753-Styles-in-Figma) that can be used throughout your designs

##### Using Figma styles

1. In Figma, navigate to the file in which the tokenized style is defined. Shortcut: right click the style in the right hand sidebar and select **Go to style definition.**
2. In the right hand sidebar, hover over the style you want to update and **select the adjust icon when it appears**. Or, right click the style in the style picker and select **Edit style**.
3. Make your changes to the token name, description, properties, etc. using the **Edit style panel**. Close the panel when finished.

#### Use tokens in product mock-ups

1. Instead of manually setting the color or typography for elements in a layout, apply the [Figma styles](https://help.figma.com/hc/en-us/articles/360039238753-Styles-in-Figma) representing your design tokens. This helps ensure that developers will correctly understand and apply your design choices.

#### Use tokens with the Material Design Kit

1. Duplicate the Material Design Kit in Figma
2. Navigate to **Plugins** \> **Material Theme Builder** \> **Open plugin**
3. With components selected, **select swap**. This will swap the baseline Material token style values with your own generated token style values.

#### Export tokens

1. Open Figma and navigate to: **Plugins** \> **Material Theme Builder** \> **Open Plugin**
2. Navigate to the **Export tab**. Select the format you want to export for (Android, Jetpack Compose)
3. Name your .zip file and select **Save**

Your tokens are ready to share!
