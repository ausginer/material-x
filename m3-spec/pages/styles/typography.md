# Typography

This is a copy. The official page wins wherever this copy differs. Official pages:

- Overview: <https://m3.material.io/styles/typography/overview>
- Fonts: <https://m3.material.io/styles/typography/fonts>
- Type scale & tokens: <https://m3.material.io/styles/typography/type-scale-tokens>
- Applying type: <https://m3.material.io/styles/typography/applying-type>
- Editorial treatments: <https://m3.material.io/styles/typography/editorial-treatments>

Material Design 3 content by Google LLC, from the official pages above, under CC BY 4.0 (<https://creativecommons.org/licenses/by/4.0/>). Modified: converted to Markdown, without the site's chrome, images and baseline content, and with token values from tproc's store at its release ⟨2026-12-17_12-20-16⟩. This project isn't affiliated with, sponsored by or endorsed by Google. Page release 2026-12-17_12-20-16, pulled on 2026-12-30.

Use typography to make content readable and beautiful

## Overview

- M3 type scale has 30 type styles: 15 baseline and 15 emphasized
- Use variable fonts for more control over expression in editorial treatments
- Use Material tokens to easily define font, line height, size, tracking, weight, and more

![Type at different scales.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmac4t99d-1.png?alt=media>) — 2048×928, `just m3-spec-images styles/typography` → `.m3-spec-cache/images/styles/typography/overview-1.png`

### Availability & resources

This shows where the type scale is available and implemented into Material components.

| Type | Link | Status |
| --- | --- | --- |
| Design | [Design Kit](https://goo.gle/m3-design-kit) | Available |
| Design | [Google Fonts](https://fonts.google.com/) | Available |
| Implementation | [Flutter](https://api.flutter.dev/flutter/material/Typography/Typography.material2021.html) | Available |
| Implementation | [Jetpack Compose](https://developer.android.com/develop/ui/compose/designsystems/material3#typography) | Available |
| Implementation | [Jetpack Compose: Expressive](https://developer.android.com/reference/kotlin/androidx/compose/material3/Typography) | Available |
| Implementation | [Android Views (MDC-Android)](https://github.com/material-components/material-components-android/blob/master/docs/theming/Typography.md) | Available |
| Implementation | [Android Views (MDC-Android): Expressive](https://github.com/material-components/material-components-android/blob/master/docs/theming/Typography.md) | Available |
| Implementation | [Web](https://github.com/material-components/material-web/blob/main/docs/theming/typography.md) | Available |
| Implementation | Web: Expressive | Unavailable |

### Updates

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

**Aug 2026**

#### Language script height support

Material’s type scale can adapt line height automatically based on language script height category: small, medium, large, and extra large.

Components can then adapt their size based on these language heights.

[More on language height](typography.md#type-scale--tokens)

<!-- m3-spec:cell {"share":2} -->

![Different line heights produced by different languages using Roboto Flex.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmsnchyy9-07-3p.png?alt=media>) — 1352×600, `just m3-spec-images styles/typography` → `.m3-spec-cache/images/styles/typography/overview-2.png`

Line heights for styles like display large can automatically adapt to language height

<!-- /m3-spec:row -->

### M3 Expressive update

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

**May 2025**

#### Updated M3 type scale with emphasized styles

Material’s type scale includes fifteen **baseline** type styles, the same as before, and fifteen new **emphasized** type styles.

The emphasized type styles add more expression to highlighted moments.

Roboto Flex can be used on its own to show a range of emotional states, but is not yet part of the M3 typescale.

[More on how to use emphasized styles](typography.md#type-scale--tokens)

[More on M3 Expressive](https://m3.material.io/blog/building-with-m3-expressive)

<!-- m3-spec:cell {"share":2} -->

![Type scale showing roles for “display”, “headline,” “title,” “label,” and “body.”](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmac5g88o-2.png?alt=media>) — 1353×968, `just m3-spec-images styles/typography` → `.m3-spec-cache/images/styles/typography/overview-3.png`

The expressive type scale includes fifteen baseline type styles and fifteen emphasized type styles

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Emphasized type style tokens

Design tokens offer an improved way to define typography in products by assigning an element's type style by a configurable value, rather than a set value.

Emphasized tokens allow for clearer hierarchies and prioritized components within a layout.

Type roles describe size—such as small, medium, and large—enabling them to adapt and respond to the device or context.

<!-- m3-spec:cell {"share":2} -->

![Close crop of markdown text showing type scales referenced as “display-large” and “display-large-emphasized.”](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmac5las9-3.png?alt=media>) — 1353×704, `just m3-spec-images styles/typography` → `.m3-spec-cache/images/styles/typography/overview-4.png`

Typography tokens describe scalable size that adapts to devices or settings, including updating the style on boldness

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Google Design: Making Google Sans Flex

Learn how seven design problems shaped Google’s iconic typeface — from inception to going open-source.  
[Read the article on design.google](https://design.google/library/google-sans-flex-font)

<!-- m3-spec:cell {"share":2} -->

Video: Animation with different Google Sans Flex font styles. — 1920×1080, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmphesmyk-01_GSF-Hero-Light-mode--16x9%205%20(1).mp4?alt=media>

Google Sans Flex can morph into an impressive range of styles, powered by its six variable axes

<!-- /m3-spec:row -->

### Previous updates

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Variable fonts

**Roboto Flex, Roboto Serif, & Roboto Mono**

Updated considerations for using variable fonts and different combinations of their customizable [axes](https://fonts.google.com/knowledge/introducing_type/introducing_variable_fonts), including grade, width, weight, slant, and optical size.

<!-- m3-spec:cell {"share":2} -->

![Roboto Flex, Roboto Mono, and Roboto Serif type rendered in different weights.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmac5s4nr-4.png?alt=media>) — 1353×732, `just m3-spec-images styles/typography` → `.m3-spec-cache/images/styles/typography/overview-5.png`

Roboto Flex, Roboto Serif, and Roboto Mono have a fluid range of axes, like weight, across all optical sizes

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Style roles

Type styles are defined by five roles: display, headline, title, body, and label.

These names are more descriptive, allowing for easier matching of type style to use case.

<!-- m3-spec:cell {"share":2} -->

![Different examples of Roboto scaled to their respective roles: display, headline, title, body, and label.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmac5vn8t-5.png?alt=media>) — 1353×808, `just m3-spec-images styles/typography` → `.m3-spec-cache/images/styles/typography/overview-6.png`

M3 has five distinct type styles: display, headline, title, body, and label

<!-- /m3-spec:row -->

## Fonts

Static fonts like [Roboto](https://fonts.google.com/specimen/Roboto) are currently applied by default to all Material 3 components. [Variable fonts](https://fonts.google.com/knowledge/introducing_type/introducing_variable_fonts) like [Roboto Flex](https://fonts.google.com/specimen/Roboto+Flex) have many more axes for expression, but aren't yet part of the M3 typescale.

### Default typefaces

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Roboto

[Roboto](https://fonts.google.com/specimen/Roboto) is the default typeface for Android, and is used in the [M3 typescale](typography.md#type-scale--tokens).

Roboto includes over 3,300 glyphs for representing hundreds of languages around the world.

<!-- m3-spec:cell {"share":2} -->

![A type specimen of Roboto.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmac6ta60-1.png?alt=media>) — 1352×872, `just m3-spec-images styles/typography` → `.m3-spec-cache/images/styles/typography/fonts-1.png`

Roboto is the default typeface in Android and Material 3

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Roboto Flex

[Roboto Flex](https://fonts.google.com/specimen/Roboto+Flex) is a variable font which adds more flexibility to typography. It has an extended range of weights, widths, and additional customizable attributes (like size-specific designs), and includes over 900 glyphs with support for Latin, Greek, and Cyrillic.

[Roboto Flex is available](https://fonts.google.com/specimen/Roboto+Flex) as a standalone font.

<!-- m3-spec:cell {"share":2} -->

![A type specimen of Roboto Flex.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmac6xqph-2.png?alt=media>) — 1352×872, `just m3-spec-images styles/typography` → `.m3-spec-cache/images/styles/typography/fonts-2.png`

Roboto Flex includes the styles of Roboto plus many more weights and widths optimized for larger and smaller sizes

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Roboto Serif

[Roboto Serif](https://fonts.google.com/specimen/Roboto+Serif) is another variable font family, designed to create a comfortable reading experience. Minimal and highly functional, it can be used anywhere (even in app interfaces) due to its extensive set of weights and widths across a broad range of sizes.

<!-- m3-spec:cell {"share":2} -->

![A type specimen of Roboto Serif.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmac73g8d-3.png?alt=media>) — 1352×872, `just m3-spec-images styles/typography` → `.m3-spec-cache/images/styles/typography/fonts-3.png`

Roboto Serif offers a functional set of weights and widths

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Roboto Mono

[Roboto Mono](https://fonts.google.com/specimen/Roboto+Mono?query=roboto) is a monospaced version of the classic Roboto design. Being monospaced means each letter has equal space, and letterforms are adjusted to properly fill the space.

Monospaced fonts are easier to scan vertically, so are particularly useful for code and keeping numbers aligned. [Learn more about monospaced numbers](typography.md#applying-type)

<!-- m3-spec:cell {"share":2} -->

![A type specimen of Roboto Mono.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmaca32t3-4.png?alt=media>) — 1352×872, `just m3-spec-images styles/typography` → `.m3-spec-cache/images/styles/typography/fonts-4.png`

Equal sizing for each character keeps uniformity of spacing

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Noto Sans

[Noto Sans](https://fonts.google.com/noto/specimen/Noto+Sans) is a global font collection for all modern and ancient languages.

Each Noto Sans family is compatible with Roboto and Noto Sans supports more than 150 scripts and thousands of languages. It is used as a “fallback” font, when a language is unsupported.

[Learn more about typography language considerations](https://m2.material.io/design/typography/language-support.html#language-considerations)

<!-- m3-spec:cell {"share":2} -->

![A type specimen of several Noto Sans fonts.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmaca7fj8-5.png?alt=media>) — 1352×872, `just m3-spec-images styles/typography` → `.m3-spec-cache/images/styles/typography/fonts-5.png`

Several Noto Sans fonts for different writing systems

<!-- /m3-spec:row -->

| Variable font | Available axes |
| --- | --- |
| Roboto Flex | Slant, Width, Weight, Grade, Optical Size.<br>**Advanced axes:** Thick stroke (XOPQ), thin stroke (YOPQ), counter width (XTRA), uppercase height (YTUC), lowercase height (YTLC), ascender height (YTAS), descender depth (YTDE), figure height (YTFI) |
| Roboto Mono | Weight, Italic |
| Noto Sans | Width, Weight, Italic |

### Fallback protection with variable fonts

Font fallback is when a similar font is used as a replacement when the current font doesn't support the text's characters.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

For example, products using the variable font Roboto Flex should apply font fallback in the following order:

1. Roboto Flex
2. Roboto
3. Noto Sans font collection

This ensures that text will have a consistent visual style regardless of font support. Designers should connect with their product and engineering partners to confirm that font fallback is available.

<!-- m3-spec:cell {"share":2} -->

![Text examples from Roboto Flex, Roboto, and Noto Sans all show similar styling.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmacamced-6.png?alt=media>) — 1352×600, `just m3-spec-images styles/typography` → `.m3-spec-cache/images/styles/typography/fonts-6.png`

Font branding is preserved when moving from Roboto Flex to Roboto to Noto Sans Japanese

<!-- /m3-spec:row -->

## Type scale & tokens

### Type scale

A **type scale** is a selection of type styles used across a product to ensure consistency.

#### M3 type scale

Material 3 has one **type scale** containing two sets of **type styles: 15 baseline** and **15 emphasized**. Both of these style sets follow the same scale from Display Large to Label Small.

The **emphasized** styles were added in the [expressive update](https://m3.material.io/blog/building-with-m3-expressive). They have a higher weight and other minor adjustments compared to the baseline styles, and are best applied to bold, selection, and other areas of emphasis. Baseline and emphasized styles are meant to be used together.

![Diagram of the M3 type scale.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmacb26zl-1.png?alt=media>) — 2048×1466, `just m3-spec-images styles/typography` → `.m3-spec-cache/images/styles/typography/type-scale-tokens-1.png`

The scale is a range of contrasting styles that support the needs of various product contexts and content. No single product will use all the styles. Instead, select styles from the scale that are most appropriate.

### Type scale tokens

Each of the 30 styles has a single [token](../foundations/design-tokens.md#overview) that captures all the default properties. Tokens are separated into the **baseline** and **emphasized** sets. Each axis and property, such as font, line height, size, tracking, and weight, also has an individual token for greater customization. [Learn more about design tokens](../foundations/design-tokens.md#overview)

#### Baseline type style tokens

<!-- m3-spec:tokens {"type":"TYPOGRAPHY","componentId":"20543ce18892f7d9","sets":["Type scale"]} -->
Token values from tproc's store at release 2026-12-17_12-20-16, in the rendered context.

**Type scale** (`md.sys.typescale`)

| Token | Value |
| --- | --- |
| `md.sys.typescale.display-large.font` | md.ref.typeface.brand |
| `md.sys.typescale.display-large` | font-name: md.sys.typescale.display-large.font; font-weight: md.sys.typescale.display-large.weight; font-size: md.sys.typescale.display-large.size; font-tracking: md.sys.typescale.display-large.tracking; line-height: md.sys.typescale.display-large.line-height |
| `md.sys.typescale.display-large.weight` | md.ref.typeface.weight-regular |
| `md.sys.typescale.display-large.size` | 57px |
| `md.sys.typescale.display-large.line-height` | 64px |
| `md.sys.typescale.display-large.tracking` | -0.25px |
| `md.sys.typescale.display-large.wdth` | 100 |
| `md.sys.typescale.display-large.wght` | 400 |
| `md.sys.typescale.display-large.slnt` | 0 |
| `md.sys.typescale.display-large.opsz` | 57 |
| `md.sys.typescale.display-large.grad` | 0 |
| `md.sys.typescale.display-large.rond` | 0 |
| `md.sys.typescale.display-large.crsv` | 0 |
| `md.sys.typescale.display-large.hexp` | 0 |
| `md.sys.typescale.display-large.fill` | 0 |
| `md.sys.typescale.display-medium` | font-name: md.sys.typescale.display-medium.font; font-weight: md.sys.typescale.display-medium.weight; font-size: md.sys.typescale.display-medium.size; font-tracking: md.sys.typescale.display-medium.tracking; line-height: md.sys.typescale.display-medium.line-height |
| `md.sys.typescale.display-medium.font` | md.ref.typeface.brand |
| `md.sys.typescale.display-medium.weight` | md.ref.typeface.weight-regular |
| `md.sys.typescale.display-medium.size` | 45px |
| `md.sys.typescale.display-medium.line-height` | 52px |
| `md.sys.typescale.display-medium.tracking` | 0px |
| `md.sys.typescale.display-medium.wdth` | 100 |
| `md.sys.typescale.display-medium.wght` | 400 |
| `md.sys.typescale.display-medium.grad` | 0 |
| `md.sys.typescale.display-medium.hexp` | 0 |
| `md.sys.typescale.display-medium.slnt` | 0 |
| `md.sys.typescale.display-medium.opsz` | 45 |
| `md.sys.typescale.display-medium.rond` | 0 |
| `md.sys.typescale.display-medium.crsv` | 0 |
| `md.sys.typescale.display-medium.fill` | 0 |
| `md.sys.typescale.display-small` | font-name: md.sys.typescale.display-small.font; font-weight: md.sys.typescale.display-small.weight; font-size: md.sys.typescale.display-small.size; font-tracking: md.sys.typescale.display-small.tracking; line-height: md.sys.typescale.display-small.line-height |
| `md.sys.typescale.display-small.font` | md.ref.typeface.brand |
| `md.sys.typescale.display-small.weight` | md.ref.typeface.weight-regular |
| `md.sys.typescale.display-small.size` | 36px |
| `md.sys.typescale.display-small.line-height` | 44px |
| `md.sys.typescale.display-small.tracking` | 0px |
| `md.sys.typescale.display-small.wdth` | 100 |
| `md.sys.typescale.display-small.wght` | 400 |
| `md.sys.typescale.display-small.slnt` | 0 |
| `md.sys.typescale.display-small.opsz` | 36 |
| `md.sys.typescale.display-small.rond` | 0 |
| `md.sys.typescale.display-small.grad` | 0 |
| `md.sys.typescale.display-small.crsv` | 0 |
| `md.sys.typescale.display-small.hexp` | 0 |
| `md.sys.typescale.display-small.fill` | 0 |
| `md.sys.typescale.headline-large` | font-name: md.sys.typescale.headline-large.font; font-weight: md.sys.typescale.headline-large.weight; font-size: md.sys.typescale.headline-large.size; font-tracking: md.sys.typescale.headline-large.tracking; line-height: md.sys.typescale.headline-large.line-height |
| `md.sys.typescale.headline-large.font` | md.ref.typeface.brand |
| `md.sys.typescale.headline-large.weight` | md.ref.typeface.weight-regular |
| `md.sys.typescale.headline-large.size` | 32px |
| `md.sys.typescale.headline-large.line-height` | 40px |
| `md.sys.typescale.headline-large.tracking` | 0px |
| `md.sys.typescale.headline-large.wdth` | 100 |
| `md.sys.typescale.headline-large.wght` | 400 |
| `md.sys.typescale.headline-large.slnt` | 0 |
| `md.sys.typescale.headline-large.opsz` | 32 |
| `md.sys.typescale.headline-large.grad` | 0 |
| `md.sys.typescale.headline-large.rond` | 0 |
| `md.sys.typescale.headline-large.crsv` | 0 |
| `md.sys.typescale.headline-large.hexp` | 0 |
| `md.sys.typescale.headline-large.fill` | 0 |
| `md.sys.typescale.headline-medium` | font-name: md.sys.typescale.headline-medium.font; font-weight: md.sys.typescale.headline-medium.weight; font-size: md.sys.typescale.headline-medium.size; font-tracking: md.sys.typescale.headline-medium.tracking; line-height: md.sys.typescale.headline-medium.line-height |
| `md.sys.typescale.headline-medium.font` | md.ref.typeface.brand |
| `md.sys.typescale.headline-medium.weight` | md.ref.typeface.weight-regular |
| `md.sys.typescale.headline-medium.size` | 28px |
| `md.sys.typescale.headline-medium.line-height` | 36px |
| `md.sys.typescale.headline-medium.tracking` | 0px |
| `md.sys.typescale.headline-medium.wdth` | 100 |
| `md.sys.typescale.headline-medium.wght` | 400 |
| `md.sys.typescale.headline-medium.slnt` | 0 |
| `md.sys.typescale.headline-medium.opsz` | 28 |
| `md.sys.typescale.headline-medium.grad` | 0 |
| `md.sys.typescale.headline-medium.rond` | 0 |
| `md.sys.typescale.headline-medium.crsv` | 0 |
| `md.sys.typescale.headline-medium.hexp` | 0 |
| `md.sys.typescale.headline-medium.fill` | 0 |
| `md.sys.typescale.headline-small` | font-name: md.sys.typescale.headline-small.font; font-weight: md.sys.typescale.headline-small.weight; font-size: md.sys.typescale.headline-small.size; font-tracking: md.sys.typescale.headline-small.tracking; line-height: md.sys.typescale.headline-small.line-height |
| `md.sys.typescale.headline-small.font` | md.ref.typeface.brand |
| `md.sys.typescale.headline-small.weight` | md.ref.typeface.weight-regular |
| `md.sys.typescale.headline-small.size` | 24px |
| `md.sys.typescale.headline-small.line-height` | 32px |
| `md.sys.typescale.headline-small.tracking` | 0px |
| `md.sys.typescale.headline-small.crsv` | 0 |
| `md.sys.typescale.headline-small.wdth` | 100 |
| `md.sys.typescale.headline-small.wght` | 400 |
| `md.sys.typescale.headline-small.slnt` | 0 |
| `md.sys.typescale.headline-small.opsz` | 24 |
| `md.sys.typescale.headline-small.grad` | 0 |
| `md.sys.typescale.headline-small.rond` | 0 |
| `md.sys.typescale.headline-small.hexp` | 0 |
| `md.sys.typescale.headline-small.fill` | 0 |
| `md.sys.typescale.title-medium` | font-name: md.sys.typescale.title-medium.font; font-weight: md.sys.typescale.title-medium.weight; font-size: md.sys.typescale.title-medium.size; font-tracking: md.sys.typescale.title-medium.tracking; line-height: md.sys.typescale.title-medium.line-height |
| `md.sys.typescale.title-medium.font` | md.ref.typeface.plain |
| `md.sys.typescale.title-medium.weight` | md.ref.typeface.weight-medium |
| `md.sys.typescale.title-medium.size` | 16px |
| `md.sys.typescale.title-medium.line-height` | 24px |
| `md.sys.typescale.title-medium.tracking` | 0.15px |
| `md.sys.typescale.title-medium.wdth` | 100 |
| `md.sys.typescale.title-medium.wght` | 500 |
| `md.sys.typescale.title-medium.slnt` | 0 |
| `md.sys.typescale.title-medium.opsz` | 16 |
| `md.sys.typescale.title-medium.grad` | 0 |
| `md.sys.typescale.title-medium.rond` | 0 |
| `md.sys.typescale.title-medium.crsv` | 0 |
| `md.sys.typescale.title-medium.hexp` | 0 |
| `md.sys.typescale.title-medium.fill` | 0 |
| `md.sys.typescale.title-small` | font-name: md.sys.typescale.title-small.font; font-weight: md.sys.typescale.title-small.weight; font-size: md.sys.typescale.title-small.size; font-tracking: md.sys.typescale.title-small.tracking; line-height: md.sys.typescale.title-small.line-height |
| `md.sys.typescale.title-small.font` | md.ref.typeface.plain |
| `md.sys.typescale.title-small.weight` | md.ref.typeface.weight-medium |
| `md.sys.typescale.title-small.size` | 14px |
| `md.sys.typescale.title-small.line-height` | 20px |
| `md.sys.typescale.title-small.tracking` | 0.1px |
| `md.sys.typescale.title-small.wdth` | 100 |
| `md.sys.typescale.title-small.wght` | 500 |
| `md.sys.typescale.title-small.slnt` | 0 |
| `md.sys.typescale.title-small.opsz` | 14 |
| `md.sys.typescale.title-small.grad` | 0 |
| `md.sys.typescale.title-small.rond` | 0 |
| `md.sys.typescale.title-small.crsv` | 0 |
| `md.sys.typescale.title-small.hexp` | 0 |
| `md.sys.typescale.title-small.fill` | 0 |
| `md.sys.typescale.body-large` | font-name: md.sys.typescale.body-large.font; font-weight: md.sys.typescale.body-large.weight; font-size: md.sys.typescale.body-large.size; font-tracking: md.sys.typescale.body-large.tracking; line-height: md.sys.typescale.body-large.line-height |
| `md.sys.typescale.body-large.font` | md.ref.typeface.plain |
| `md.sys.typescale.body-large.weight` | md.ref.typeface.weight-regular |
| `md.sys.typescale.body-large.size` | 16px |
| `md.sys.typescale.body-large.line-height` | 24px |
| `md.sys.typescale.body-large.tracking` | 0.5px |
| `md.sys.typescale.body-large.wdth` | 100 |
| `md.sys.typescale.body-large.wght` | 400 |
| `md.sys.typescale.body-large.slnt` | 0 |
| `md.sys.typescale.body-large.opsz` | 16 |
| `md.sys.typescale.body-large.grad` | 0 |
| `md.sys.typescale.body-large.rond` | 0 |
| `md.sys.typescale.body-large.crsv` | 0 |
| `md.sys.typescale.body-large.hexp` | 0 |
| `md.sys.typescale.body-large.fill` | 0 |
| `md.sys.typescale.body-medium` | font-name: md.sys.typescale.body-medium.font; font-weight: md.sys.typescale.body-medium.weight; font-size: md.sys.typescale.body-medium.size; font-tracking: md.sys.typescale.body-medium.tracking; line-height: md.sys.typescale.body-medium.line-height |
| `md.sys.typescale.body-medium.font` | md.ref.typeface.plain |
| `md.sys.typescale.body-medium.weight` | md.ref.typeface.weight-regular |
| `md.sys.typescale.body-medium.size` | 14px |
| `md.sys.typescale.body-medium.line-height` | 20px |
| `md.sys.typescale.body-medium.tracking` | 0.25px |
| `md.sys.typescale.body-medium.wdth` | 100 |
| `md.sys.typescale.body-medium.wght` | 400 |
| `md.sys.typescale.body-medium.slnt` | 0 |
| `md.sys.typescale.body-medium.opsz` | 14 |
| `md.sys.typescale.body-medium.grad` | 0 |
| `md.sys.typescale.body-medium.rond` | 0 |
| `md.sys.typescale.body-medium.crsv` | 0 |
| `md.sys.typescale.body-medium.hexp` | 0 |
| `md.sys.typescale.body-medium.fill` | 0 |
| `md.sys.typescale.body-small` | font-name: md.sys.typescale.body-small.font; font-weight: md.sys.typescale.body-small.weight; font-size: md.sys.typescale.body-small.size; font-tracking: md.sys.typescale.body-small.tracking; line-height: md.sys.typescale.body-small.line-height |
| `md.sys.typescale.body-small.font` | md.ref.typeface.plain |
| `md.sys.typescale.body-small.weight` | md.ref.typeface.weight-regular |
| `md.sys.typescale.body-small.size` | 12px |
| `md.sys.typescale.body-small.line-height` | 16px |
| `md.sys.typescale.body-small.tracking` | 0.4px |
| `md.sys.typescale.body-small.wdth` | 100 |
| `md.sys.typescale.body-small.wght` | 400 |
| `md.sys.typescale.body-small.slnt` | 0 |
| `md.sys.typescale.body-small.opsz` | 12 |
| `md.sys.typescale.body-small.grad` | 0 |
| `md.sys.typescale.body-small.rond` | 0 |
| `md.sys.typescale.body-small.crsv` | 0 |
| `md.sys.typescale.body-small.hexp` | 0 |
| `md.sys.typescale.body-small.fill` | 0 |
| `md.sys.typescale.label-large.font` | md.ref.typeface.plain |
| `md.sys.typescale.label-large.size` | 14px |
| `md.sys.typescale.label-large.tracking` | 0.1px |
| `md.sys.typescale.label-large.line-height` | 20px |
| `md.sys.typescale.label-large.weight` | md.ref.typeface.weight-medium |
| `md.sys.typescale.label-medium` | font-name: md.sys.typescale.label-medium.font; font-weight: md.sys.typescale.label-medium.weight; font-size: md.sys.typescale.label-medium.size; font-tracking: md.sys.typescale.label-medium.tracking; line-height: md.sys.typescale.label-medium.line-height |
| `md.sys.typescale.label-medium.font` | md.ref.typeface.plain |
| `md.sys.typescale.label-medium.weight` | md.ref.typeface.weight-medium |
| `md.sys.typescale.label-medium.size` | 12px |
| `md.sys.typescale.label-medium.line-height` | 16px |
| `md.sys.typescale.label-medium.tracking` | 0.5px |
| `md.sys.typescale.label-medium.wdth` | 100 |
| `md.sys.typescale.label-medium.wght` | 500 |
| `md.sys.typescale.label-medium.slnt` | 0 |
| `md.sys.typescale.label-medium.opsz` | 12 |
| `md.sys.typescale.label-medium.grad` | 0 |
| `md.sys.typescale.label-medium.rond` | 0 |
| `md.sys.typescale.label-medium.crsv` | 0 |
| `md.sys.typescale.label-medium.hexp` | 0 |
| `md.sys.typescale.label-medium.fill` | 0 |
| `md.sys.typescale.label-small` | font-name: md.sys.typescale.label-small.font; font-weight: md.sys.typescale.label-small.weight; font-size: md.sys.typescale.label-small.size; font-tracking: md.sys.typescale.label-small.tracking; line-height: md.sys.typescale.label-small.line-height |
| `md.sys.typescale.label-small.font` | md.ref.typeface.plain |
| `md.sys.typescale.label-small.weight` | md.ref.typeface.weight-medium |
| `md.sys.typescale.label-small.size` | 11px |
| `md.sys.typescale.label-small.line-height` | 16px |
| `md.sys.typescale.label-small.tracking` | 0.5px |
| `md.sys.typescale.label-small.wdth` | 100 |
| `md.sys.typescale.label-small.wght` | 500 |
| `md.sys.typescale.label-small.slnt` | 0 |
| `md.sys.typescale.label-small.opsz` | 11 |
| `md.sys.typescale.label-small.grad` | 0 |
| `md.sys.typescale.label-small.rond` | 0 |
| `md.sys.typescale.label-small.crsv` | 0 |
| `md.sys.typescale.label-small.hexp` | 0 |
| `md.sys.typescale.label-small.fill` | 0 |
| `md.sys.typescale.title-large.line-height` | 28px |
| `md.sys.typescale.title-large` | font-name: md.sys.typescale.title-large.font; font-weight: md.sys.typescale.title-large.weight; font-size: md.sys.typescale.title-large.size; font-tracking: md.sys.typescale.title-large.tracking; line-height: md.sys.typescale.title-large.line-height |
| `md.sys.typescale.title-large.font` | md.ref.typeface.brand |
| `md.sys.typescale.title-large.weight` | md.ref.typeface.weight-regular |
| `md.sys.typescale.title-large.size` | 22px |
| `md.sys.typescale.title-large.tracking` | 0px |
| `md.sys.typescale.title-large.wdth` | 100 |
| `md.sys.typescale.title-large.wght` | 400 |
| `md.sys.typescale.title-large.slnt` | 0 |
| `md.sys.typescale.title-large.opsz` | 22 |
| `md.sys.typescale.title-large.grad` | 0 |
| `md.sys.typescale.title-large.rond` | 0 |
| `md.sys.typescale.title-large.crsv` | 0 |
| `md.sys.typescale.title-large.hexp` | 0 |
| `md.sys.typescale.title-large.fill` | 0 |
| `md.sys.typescale.label-large` | font-name: md.sys.typescale.label-large.font; font-weight: md.sys.typescale.label-large.weight; font-size: md.sys.typescale.label-large.size; font-tracking: md.sys.typescale.label-large.tracking; line-height: md.sys.typescale.label-large.line-height |
| `md.sys.typescale.label-large.wdth` | 100 |
| `md.sys.typescale.label-large.wght` | 500 |
| `md.sys.typescale.label-large.slnt` | 0 |
| `md.sys.typescale.label-large.opsz` | 14 |
| `md.sys.typescale.label-large.grad` | 0 |
| `md.sys.typescale.label-large.rond` | 0 |
| `md.sys.typescale.label-large.crsv` | 0 |
| `md.sys.typescale.label-large.hexp` | 0 |
| `md.sys.typescale.label-large-fill` | 0 |

Left out of this table, deprecated: `md.sys.typescale.label-medium.text-transform`, `md.sys.typescale.label-large.weight.prominent`, `md.sys.typescale.label-medium.weight.prominent`.
<!-- /m3-spec:tokens -->

### Emphasized type styles

The M3 type scale has 15 emphasized type styles. Use both baseline and emphasized type styles together to achieve expressive experiences. Material recommends using emphasized styles for selection, actions, headlines, and other [editorial treatments](typography.md#editorial-treatments).

#### Emphasized type style tokens

<!-- m3-spec:tokens {"type":"TYPOGRAPHY","componentId":"20543ce18892f7d9","sets":["Type scale - Emphasized "]} -->
Token values from tproc's store at release 2026-12-17_12-20-16, in the rendered context.

**Type scale - Emphasized ** (`md.sys.typescale.emphasized`)

| Token | Value |
| --- | --- |
| `md.sys.typescale.emphasized.display-small` | font-name: md.sys.typescale.emphasized.display-small.font; font-weight: md.sys.typescale.emphasized.display-small.weight; font-size: md.sys.typescale.emphasized.display-small.size; font-tracking: md.sys.typescale.emphasized.display-small.tracking; line-height: md.sys.typescale.emphasized.display-small.line-height |
| `md.sys.typescale.emphasized.display-small.font` | md.ref.typeface.brand |
| `md.sys.typescale.emphasized.display-small.weight` | md.ref.typeface.weight-medium |
| `md.sys.typescale.emphasized.display-small.size` | 36px |
| `md.sys.typescale.emphasized.display-small.line-height` | 44px |
| `md.sys.typescale.emphasized.display-small.tracking` | 0px |
| `md.sys.typescale.emphasized.display-small.wdth` | 100 |
| `md.sys.typescale.emphasized.display-small.fill` | 0 |
| `md.sys.typescale.emphasized.display-small.wght` | 500 |
| `md.sys.typescale.emphasized.display-small.slnt` | 0 |
| `md.sys.typescale.emphasized.display-small.opsz` | 36 |
| `md.sys.typescale.emphasized.display-small.grad` | 0 |
| `md.sys.typescale.emphasized.display-small.rond` | 0 |
| `md.sys.typescale.emphasized.display-small.crsv` | 0 |
| `md.sys.typescale.emphasized.display-small.hexp` | 0 |
| `md.sys.typescale.emphasized.headline-large` | font-name: md.sys.typescale.emphasized.headline-large.font; font-weight: md.sys.typescale.emphasized.headline-large.weight; font-size: md.sys.typescale.emphasized.headline-large.size; font-tracking: md.sys.typescale.emphasized.headline-large.tracking; line-height: md.sys.typescale.emphasized.headline-large.line-height |
| `md.sys.typescale.emphasized.headline-large.font` | md.ref.typeface.brand |
| `md.sys.typescale.emphasized.headline-large.weight` | md.ref.typeface.weight-medium |
| `md.sys.typescale.emphasized.headline-large.size` | 32px |
| `md.sys.typescale.emphasized.headline-large.line-height` | 40px |
| `md.sys.typescale.emphasized.headline-large.tracking` | 0px |
| `md.sys.typescale.emphasized.headline-large.wdth` | 100 |
| `md.sys.typescale.emphasized.headline-large.fill` | 0 |
| `md.sys.typescale.emphasized.headline-large.grad` | 0 |
| `md.sys.typescale.emphasized.headline-large.wght` | 500 |
| `md.sys.typescale.emphasized.headline-large.rond` | 0 |
| `md.sys.typescale.emphasized.headline-large.slnt` | 0 |
| `md.sys.typescale.emphasized.headline-large.opsz` | 32 |
| `md.sys.typescale.emphasized.headline-large.crsv` | 0 |
| `md.sys.typescale.emphasized.headline-large.hexp` | 0 |
| `md.sys.typescale.emphasized.headline-medium` | font-name: md.sys.typescale.emphasized.headline-medium.font; font-weight: md.sys.typescale.emphasized.headline-medium.weight; font-size: md.sys.typescale.emphasized.headline-medium.size; font-tracking: md.sys.typescale.emphasized.headline-medium.tracking; line-height: md.sys.typescale.emphasized.headline-medium.line-height |
| `md.sys.typescale.emphasized.headline-medium.font` | md.ref.typeface.brand |
| `md.sys.typescale.emphasized.headline-medium.weight` | md.ref.typeface.weight-medium |
| `md.sys.typescale.emphasized.headline-medium.size` | 28px |
| `md.sys.typescale.emphasized.headline-medium.line-height` | 36px |
| `md.sys.typescale.emphasized.headline-medium.tracking` | 0px |
| `md.sys.typescale.emphasized.headline-medium.wdth` | 100 |
| `md.sys.typescale.emphasized.headline-medium.wght` | 500 |
| `md.sys.typescale.emphasized.headline-medium.slnt` | 0 |
| `md.sys.typescale.emphasized.headline-medium.opsz` | 28 |
| `md.sys.typescale.emphasized.headline-medium.grad` | 0 |
| `md.sys.typescale.emphasized.headline-medium.rond` | 0 |
| `md.sys.typescale.emphasized.headline-medium.crsv` | 0 |
| `md.sys.typescale.emphasized.headline-medium.hexp` | 0 |
| `md.sys.typescale.emphasized.headline-medium.fill` | 0 |
| `md.sys.typescale.emphasized.title-large` | font-name: md.sys.typescale.emphasized.title-large.font; font-weight: md.sys.typescale.emphasized.title-large.weight; font-size: md.sys.typescale.emphasized.title-large.size; font-tracking: md.sys.typescale.emphasized.title-large.tracking; line-height: md.sys.typescale.emphasized.title-large.line-height |
| `md.sys.typescale.emphasized.title-large.font` | md.ref.typeface.brand |
| `md.sys.typescale.emphasized.title-large.weight` | md.ref.typeface.weight-medium |
| `md.sys.typescale.emphasized.title-large.size` | 22px |
| `md.sys.typescale.emphasized.title-large.line-height` | 28px |
| `md.sys.typescale.emphasized.title-large.tracking` | 0px |
| `md.sys.typescale.emphasized.title-large.wdth` | 100 |
| `md.sys.typescale.emphasized.title-large.wght` | 500 |
| `md.sys.typescale.emphasized.title-large.slnt` | 0 |
| `md.sys.typescale.emphasized.title-large.opsz` | 22 |
| `md.sys.typescale.emphasized.title-large.grad` | 0 |
| `md.sys.typescale.emphasized.title-large.rond` | 0 |
| `md.sys.typescale.emphasized.title-large.crsv` | 0 |
| `md.sys.typescale.emphasized.title-large.hexp` | 0 |
| `md.sys.typescale.emphasized.title-large.fill` | 0 |
| `md.sys.typescale.emphasized.title-medium` | font-name: md.sys.typescale.emphasized.title-medium.font; font-weight: md.sys.typescale.emphasized.title-medium.weight; font-size: md.sys.typescale.emphasized.title-medium.size; font-tracking: md.sys.typescale.emphasized.title-medium.tracking; line-height: md.sys.typescale.emphasized.title-medium.line-height |
| `md.sys.typescale.emphasized.title-medium.font` | md.ref.typeface.plain |
| `md.sys.typescale.emphasized.title-medium.weight` | md.ref.typeface.weight-bold |
| `md.sys.typescale.emphasized.title-medium.size` | 16px |
| `md.sys.typescale.emphasized.title-medium.line-height` | 24px |
| `md.sys.typescale.emphasized.title-medium.tracking` | 0.15px |
| `md.sys.typescale.emphasized.title-medium.wdth` | 100 |
| `md.sys.typescale.emphasized.title-medium.wght` | 600 |
| `md.sys.typescale.emphasized.title-medium.slnt` | 0 |
| `md.sys.typescale.emphasized.title-medium.opsz` | 16 |
| `md.sys.typescale.emphasized.title-medium.grad` | 0 |
| `md.sys.typescale.emphasized.title-medium.rond` | 0 |
| `md.sys.typescale.emphasized.title-medium.crsv` | 0 |
| `md.sys.typescale.emphasized.title-medium.hexp` | 0 |
| `md.sys.typescale.emphasized.title-medium.fill` | 0 |
| `md.sys.typescale.emphasized.title-small` | font-name: md.sys.typescale.emphasized.title-small.font; font-weight: md.sys.typescale.emphasized.title-small.weight; font-size: md.sys.typescale.emphasized.title-small.size; font-tracking: md.sys.typescale.emphasized.title-small.tracking; line-height: md.sys.typescale.emphasized.title-small.line-height |
| `md.sys.typescale.emphasized.title-small.font` | md.ref.typeface.plain |
| `md.sys.typescale.emphasized.title-small.weight` | md.ref.typeface.weight-bold |
| `md.sys.typescale.emphasized.title-small.size` | 14px |
| `md.sys.typescale.emphasized.title-small.line-height` | 20px |
| `md.sys.typescale.emphasized.title-small.tracking` | 0.1px |
| `md.sys.typescale.emphasized.title-small.wdth` | 100 |
| `md.sys.typescale.emphasized.title-small.wght` | 600 |
| `md.sys.typescale.emphasized.title-small.slnt` | 0 |
| `md.sys.typescale.emphasized.title-small.opsz` | 14 |
| `md.sys.typescale.emphasized.title-small.grad` | 0 |
| `md.sys.typescale.emphasized.title-small.rond` | 0 |
| `md.sys.typescale.emphasized.title-small.crsv` | 0 |
| `md.sys.typescale.emphasized.title-small.hexp` | 0 |
| `md.sys.typescale.emphasized.title-small.fill` | 0 |
| `md.sys.typescale.emphasized.body-large` | font-name: md.sys.typescale.emphasized.body-large.font; font-weight: md.sys.typescale.emphasized.body-large.weight; font-size: md.sys.typescale.emphasized.body-large.size; font-tracking: md.sys.typescale.emphasized.body-large.tracking; line-height: md.sys.typescale.emphasized.body-large.line-height |
| `md.sys.typescale.emphasized.body-large.font` | md.ref.typeface.plain |
| `md.sys.typescale.emphasized.body-large.weight` | md.ref.typeface.weight-medium |
| `md.sys.typescale.emphasized.body-large.size` | 16px |
| `md.sys.typescale.emphasized.body-large.line-height` | 24px |
| `md.sys.typescale.emphasized.body-large.tracking` | 0.5px |
| `md.sys.typescale.emphasized.body-large.wdth` | 100 |
| `md.sys.typescale.emphasized.body-large.wght` | 500 |
| `md.sys.typescale.emphasized.body-large.slnt` | 0 |
| `md.sys.typescale.emphasized.body-large.opsz` | 16 |
| `md.sys.typescale.emphasized.body-large.grad` | 0 |
| `md.sys.typescale.emphasized.body-large.rond` | 0 |
| `md.sys.typescale.emphasized.body-large.crsv` | 0 |
| `md.sys.typescale.emphasized.body-large.hexp` | 0 |
| `md.sys.typescale.emphasized.body-large.fill` | 0 |
| `md.sys.typescale.emphasized.body-medium` | font-name: md.sys.typescale.emphasized.body-medium.font; font-weight: md.sys.typescale.emphasized.body-medium.weight; font-size: md.sys.typescale.emphasized.body-medium.size; font-tracking: md.sys.typescale.emphasized.body-medium.tracking; line-height: md.sys.typescale.emphasized.body-medium.line-height |
| `md.sys.typescale.emphasized.body-medium.font` | md.ref.typeface.plain |
| `md.sys.typescale.emphasized.body-medium.weight` | md.ref.typeface.weight-medium |
| `md.sys.typescale.emphasized.body-medium.size` | 14px |
| `md.sys.typescale.emphasized.body-medium.line-height` | 20px |
| `md.sys.typescale.emphasized.body-medium.tracking` | 0.25px |
| `md.sys.typescale.emphasized.body-medium.wdth` | 100 |
| `md.sys.typescale.emphasized.body-medium.wght` | 500 |
| `md.sys.typescale.emphasized.body-medium.slnt` | 0 |
| `md.sys.typescale.emphasized.body-medium.opsz` | 14 |
| `md.sys.typescale.emphasized.body-medium.grad` | 0 |
| `md.sys.typescale.emphasized.body-medium.rond` | 0 |
| `md.sys.typescale.emphasized.body-medium.crsv` | 0 |
| `md.sys.typescale.emphasized.body-medium.hexp` | 0 |
| `md.sys.typescale.emphasized.body-medium.fill` | 0 |
| `md.sys.typescale.emphasized.label-large` | font-name: md.sys.typescale.emphasized.label-large.font; font-weight: md.sys.typescale.emphasized.label-large.weight; font-size: md.sys.typescale.emphasized.label-large.size; font-tracking: md.sys.typescale.emphasized.label-large.tracking; line-height: md.sys.typescale.emphasized.label-large.line-height |
| `md.sys.typescale.emphasized.label-large.font` | md.ref.typeface.plain |
| `md.sys.typescale.emphasized.label-large.weight` | md.ref.typeface.weight-bold |
| `md.sys.typescale.emphasized.label-large.size` | 14px |
| `md.sys.typescale.emphasized.label-large.line-height` | 20px |
| `md.sys.typescale.emphasized.label-large.tracking` | 0.1px |
| `md.sys.typescale.emphasized.label-large.wdth` | 100 |
| `md.sys.typescale.emphasized.label-large.wght` | 600 |
| `md.sys.typescale.emphasized.label-large.slnt` | 0 |
| `md.sys.typescale.emphasized.label-large.opsz` | 14 |
| `md.sys.typescale.emphasized.label-large.grad` | 0 |
| `md.sys.typescale.emphasized.label-large.rond` | 0 |
| `md.sys.typescale.emphasized.label-large.crsv` | 0 |
| `md.sys.typescale.emphasized.label-large.hexp` | 0 |
| `md.sys.typescale.emphasized.label-large.fill` | 0 |
| `md.sys.typescale.emphasized.body-small` | font-name: md.sys.typescale.emphasized.body-small.font; font-weight: md.sys.typescale.emphasized.body-small.weight; font-size: md.sys.typescale.emphasized.body-small.size; font-tracking: md.sys.typescale.emphasized.body-small.tracking; line-height: md.sys.typescale.emphasized.body-small.line-height |
| `md.sys.typescale.emphasized.body-small.font` | md.ref.typeface.plain |
| `md.sys.typescale.emphasized.body-small.weight` | md.ref.typeface.weight-medium |
| `md.sys.typescale.emphasized.body-small.size` | 12px |
| `md.sys.typescale.emphasized.body-small.line-height` | 16px |
| `md.sys.typescale.emphasized.body-small.tracking` | 0.4px |
| `md.sys.typescale.emphasized.body-small.wdth` | 100 |
| `md.sys.typescale.emphasized.body-small.wght` | 500 |
| `md.sys.typescale.emphasized.body-small.slnt` | 0 |
| `md.sys.typescale.emphasized.body-small.opsz` | 12 |
| `md.sys.typescale.emphasized.body-small.grad` | 0 |
| `md.sys.typescale.emphasized.body-small.rond` | 0 |
| `md.sys.typescale.emphasized.body-small.crsv` | 0 |
| `md.sys.typescale.emphasized.body-small.hexp` | 0 |
| `md.sys.typescale.emphasized.body-small.fill` | 0 |
| `md.sys.typescale.emphasized.label-medium` | font-name: md.sys.typescale.emphasized.label-medium.font; font-weight: md.sys.typescale.emphasized.label-medium.weight; font-size: md.sys.typescale.emphasized.label-medium.size; font-tracking: md.sys.typescale.emphasized.label-medium.tracking; line-height: md.sys.typescale.emphasized.label-medium.line-height |
| `md.sys.typescale.emphasized.label-medium.font` | md.ref.typeface.plain |
| `md.sys.typescale.emphasized.label-medium.weight` | md.ref.typeface.weight-bold |
| `md.sys.typescale.emphasized.label-medium.size` | 12px |
| `md.sys.typescale.emphasized.label-medium.line-height` | 16px |
| `md.sys.typescale.emphasized.label-medium.tracking` | 0.5px |
| `md.sys.typescale.emphasized.label-medium.wdth` | 100 |
| `md.sys.typescale.emphasized.label-medium.wght` | 600 |
| `md.sys.typescale.emphasized.label-medium.slnt` | 0 |
| `md.sys.typescale.emphasized.label-medium.opsz` | 12 |
| `md.sys.typescale.emphasized.label-medium.grad` | 0 |
| `md.sys.typescale.emphasized.label-medium.rond` | 0 |
| `md.sys.typescale.emphasized.label-medium.crsv` | 0 |
| `md.sys.typescale.emphasized.label-medium.hexp` | 0 |
| `md.sys.typescale.emphasized.label-medium.fill` | 0 |
| `md.sys.typescale.emphasized.label-small` | font-name: md.sys.typescale.emphasized.label-small.font; font-weight: md.sys.typescale.emphasized.label-small.weight; font-size: md.sys.typescale.emphasized.label-small.size; font-tracking: md.sys.typescale.emphasized.label-small.tracking; line-height: md.sys.typescale.emphasized.label-small.line-height |
| `md.sys.typescale.emphasized.label-small.font` | md.ref.typeface.plain |
| `md.sys.typescale.emphasized.label-small.weight` | md.ref.typeface.weight-bold |
| `md.sys.typescale.emphasized.label-small.size` | 11px |
| `md.sys.typescale.emphasized.label-small.line-height` | 16px |
| `md.sys.typescale.emphasized.label-small.tracking` | 0.5px |
| `md.sys.typescale.emphasized.label-small.wdth` | 100 |
| `md.sys.typescale.emphasized.label-small.wght` | 600 |
| `md.sys.typescale.emphasized.label-small.slnt` | 0 |
| `md.sys.typescale.emphasized.label-small.opsz` | 11 |
| `md.sys.typescale.emphasized.label-small.grad` | 0 |
| `md.sys.typescale.emphasized.label-small.rond` | 0 |
| `md.sys.typescale.emphasized.label-small.crsv` | 0 |
| `md.sys.typescale.emphasized.label-small.hexp` | 0 |
| `md.sys.typescale.emphasized.label-small.fill` | 0 |
| `md.sys.typescale.emphasized.display-large` | font-name: md.sys.typescale.emphasized.display-large.font; font-weight: md.sys.typescale.emphasized.display-large.weight; font-size: md.sys.typescale.emphasized.display-large.size; font-tracking: md.sys.typescale.emphasized.display-large.tracking; line-height: md.sys.typescale.emphasized.display-large.line-height |
| `md.sys.typescale.emphasized.display-large.font` | md.ref.typeface.brand |
| `md.sys.typescale.emphasized.display-large.weight` | md.ref.typeface.weight-medium |
| `md.sys.typescale.emphasized.display-large.size` | 57px |
| `md.sys.typescale.emphasized.display-large.line-height` | 64px |
| `md.sys.typescale.emphasized.display-large.tracking` | -0.25px |
| `md.sys.typescale.emphasized.display-large.wdth` | 100 |
| `md.sys.typescale.emphasized.display-large.fill` | 0 |
| `md.sys.typescale.emphasized.display-large.wght` | 500 |
| `md.sys.typescale.emphasized.display-large.slnt` | 0 |
| `md.sys.typescale.emphasized.display-large.rond` | 0 |
| `md.sys.typescale.emphasized.display-large.opsz` | 57 |
| `md.sys.typescale.emphasized.display-large.grad` | 0 |
| `md.sys.typescale.emphasized.display-large.crsv` | 0 |
| `md.sys.typescale.emphasized.display-large.hexp` | 0 |
| `md.sys.typescale.emphasized.display-medium` | font-name: md.sys.typescale.emphasized.display-medium.font; font-weight: md.sys.typescale.emphasized.display-medium.weight; font-size: md.sys.typescale.emphasized.display-medium.size; font-tracking: md.sys.typescale.emphasized.display-medium.tracking; line-height: md.sys.typescale.emphasized.display-medium.line-height |
| `md.sys.typescale.emphasized.display-medium.font` | md.ref.typeface.brand |
| `md.sys.typescale.emphasized.display-medium.weight` | md.ref.typeface.weight-medium |
| `md.sys.typescale.emphasized.display-medium.size` | 45px |
| `md.sys.typescale.emphasized.display-medium.line-height` | 52px |
| `md.sys.typescale.emphasized.display-medium.tracking` | 0px |
| `md.sys.typescale.emphasized.display-medium.wdth` | 100 |
| `md.sys.typescale.emphasized.display-medium.fill` | 0 |
| `md.sys.typescale.emphasized.display-medium.wght` | 500 |
| `md.sys.typescale.emphasized.display-medium.slnt` | 0 |
| `md.sys.typescale.emphasized.display-medium.rond` | 0 |
| `md.sys.typescale.emphasized.display-medium.opsz` | 45 |
| `md.sys.typescale.emphasized.display-medium.grad` | 0 |
| `md.sys.typescale.emphasized.display-medium.hexp` | 0 |
| `md.sys.typescale.emphasized.display-medium.crsv` | 0 |
| `md.sys.typescale.emphasized.headline-small` | font-name: md.sys.typescale.emphasized.headline-small.font; font-weight: md.sys.typescale.emphasized.headline-small.weight; font-size: md.sys.typescale.emphasized.headline-small.size; font-tracking: md.sys.typescale.emphasized.headline-small.tracking; line-height: md.sys.typescale.emphasized.headline-small.line-height |
| `md.sys.typescale.emphasized.headline-small.font` | md.ref.typeface.brand |
| `md.sys.typescale.emphasized.headline-small.weight` | md.ref.typeface.weight-medium |
| `md.sys.typescale.emphasized.headline-small.size` | 24px |
| `md.sys.typescale.emphasized.headline-small.line-height` | 32px |
| `md.sys.typescale.emphasized.headline-small.tracking` | 0px |
| `md.sys.typescale.emphasized.headline-small.wdth` | 100 |
| `md.sys.typescale.emphasized.headline-small.wght` | 500 |
| `md.sys.typescale.emphasized.headline-small.slnt` | 0 |
| `md.sys.typescale.emphasized.headline-small.opsz` | 24 |
| `md.sys.typescale.emphasized.headline-small.grad` | 0 |
| `md.sys.typescale.emphasized.headline-small.rond` | 0 |
| `md.sys.typescale.emphasized.headline-small.crsv` | 0 |
| `md.sys.typescale.emphasized.headline-small.hexp` | 0 |
| `md.sys.typescale.emphasized.headline-small.fill` | 0 |
<!-- /m3-spec:tokens -->

### Where emphasized styles can be used

#### Components

When used in components, emphasized type styles can communicate hierarchy or importance, such as an active or selected component, or an unread message. The emphasized styles work well with:

- Badges
- Buttons (for primary actions)
- Extended FAB
- Selected list items
- Selected menu items

Material components don’t use emphasized type styles by default. To use an emphasized type style, swap the baseline token for the emphasized token of the same style. For example:

- Baseline: `md.sys.typescale.display-large` ⟨store 2026-12-17_12-20-16: font-name: md.sys.typescale.display-large.font; font-weight: md.sys.typescale.display-large.weight; font-size: md.sys.typescale.display-large.size; font-tracking: md.sys.typescale.display-large.tracking; line-height: md.sys.typescale.display-large.line-height⟩
- Emphasized: `md.sys.typescale` ⟨store 2026-12-17_12-20-16: not a token of the store⟩.**emphasized**.display-large

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Weight

Use the emphasized styles on text that already uses weight (such as medium, bold) to communicate hierarchy.

#### Context

Use emphasized styles to draw attention to specifics aspects of components, such as selected states, unread messages, or key interactions.

Emphasized context and weight can be used at the same time.

<!-- m3-spec:cell {"share":2} -->

![Diagram showing emphasized styles being applied in and UI of an active call with live translation turned on.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmacdkln0-2.png?alt=media>) — 1352×1440, `just m3-spec-images styles/typography` → `.m3-spec-cache/images/styles/typography/type-scale-tokens-2.png`

1. Weight: Apply emphasized styles to text already bolded for an expressive style
2. Context: Apply emphasized styles to text in selective places to better communicate hierarchy or state

<!-- /m3-spec:row -->

### Customize the typeface

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The M3 type scale has the option to set different typefaces at different sizes.

- The **brand** typeface is used for larger type styles, like Headline and Display, to focus on expression.
- The **plain** typeface is used for smaller type styles, like Body and Label, to focus on readability.
- Roboto is the default for both typefaces.

Consider replacing Roboto with different typefaces to boost brand expression in your product. On emphasized styles, this can help important text stand out even more.

<!-- m3-spec:cell {"share":2} -->

![Diagram showing emphasized styles being applied in a UI of an active call with live translation turned on.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmace0z70-3.png?alt=media>) — 1352×1440, `just m3-spec-images styles/typography` → `.m3-spec-cache/images/styles/typography/type-scale-tokens-3.png`

Roboto can be replaced with another font, like Roboto Flex

<!-- /m3-spec:row -->

#### Brand and plain typeface tokens

<!-- m3-spec:tokens {"type":"TYPOGRAPHY","componentId":"20543ce18892f7d9","sets":["Fonts & weights"]} -->
Token values from tproc's store at release 2026-12-17_12-20-16, in the rendered context.

**Fonts & weights** (`md.ref.typeface`)

| Token | Value |
| --- | --- |
| `md.ref.typeface.body-small.line-height` | 16px |
| `md.ref.typeface.body-medium.line-height` | 20px |
| `md.ref.typeface.body-large.line-height` | 24px |
| `md.ref.typeface.label-small.line-height` | 16px |
| `md.ref.typeface.label-medium.line-height` | 16px |
| `md.ref.typeface.label-large.line-height` | 20px |
| `md.ref.typeface.title-small.line-height` | 20px |
| `md.ref.typeface.title-medium.line-height` | 24px |
| `md.ref.typeface.title-large.line-height` | 28px |
| `md.ref.typeface.headline-small.line-height` | 32px |
| `md.ref.typeface.headline-medium.line-height` | 36px |
| `md.ref.typeface.headline-large.line-height` | 40px |
| `md.ref.typeface.display-small.line-height` | 44px |
| `md.ref.typeface.display-medium.line-height` | 52px |
| `md.ref.typeface.display-large.line-height` | 64px |
| `md.ref.typeface.variable.wght-medium` | 500 |
| `md.ref.typeface.variable.wght-regular` | 400 |
| `md.ref.typeface.emphasized.rond` | 0 |
| `md.ref.typeface.weight-bold` | 700 |
| `md.ref.typeface.weight-semibold` | 600 |
| `md.ref.typeface.variable.wght-bold` | 700 |
| `md.ref.typeface.variable.wght-semibold` | 600 |
| `md.ref.typeface.weight-medium` | 500 |
| `md.ref.typeface.weight-regular` | 400 |
| `md.ref.typeface.variable.plain` | "Roboto Flex" |
| `md.ref.typeface.variable.brand` | "Roboto Flex" |
| `md.ref.typeface.brand` | "Roboto" |
| `md.ref.typeface.plain` | "Roboto" |
<!-- /m3-spec:tokens -->

### Language height support

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The type scale can adapt line height automatically based on language height category: small, medium, large, and extra large.

Development considerations:

- It’s recommended to default to **medium language height**, as most languages fall in that category, and switch to other sizes based on detected language.
- Material components that use **vertical padding** should adapt to language height automatically. Components with fixed heights are built for **small** values and may not adapt by default.
- Ignoring language height can lead to overlapping text and broken UI elements, leading to major internationalization issues and failing readability standards.

<!-- m3-spec:cell {"share":2} -->

![Different font stylings produced by Google Sans Flex.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmsnco8tv-07-3p.png?alt=media>) — 1352×600, `just m3-spec-images styles/typography` → `.m3-spec-cache/images/styles/typography/type-scale-tokens-4.png`

Line heights for styles like **display large** can automatically adapt to language height category

<!-- /m3-spec:row -->

#### Language script categories

- **Small (base)**: Cyrillic, Greek, Hebrew, Latin-based languages (except Vietnamese)
- **Medium (~7% taller)**: Amharic, Arabic, Armenian, Bangla, Chinese, Gujarati, Hindi, Japanese, Kannada, Khmer, Korean, Lao, Malayalam, Odia, Punjabi, Sinhala, Tamil, Thai, Vietnamese, most other languages.
- **Large (~30% taller)**: Burmese, Telugu
- **Extra large (~100% taller)**: Nastaliq

#### Language height tokens

To view the language height tokens:

- Open the line height folder (Note: Other tokens like fonts and weights are in the same token set)
- Change the language height context at the top of the token module

<!-- m3-spec:tokens {"type":"TYPOGRAPHY","componentId":"20543ce18892f7d9","sets":["Fonts & weights"]} -->
Token values from tproc's store at release 2026-12-17_12-20-16, in the rendered context.

**Fonts & weights** (`md.ref.typeface`)

| Token | Value |
| --- | --- |
| `md.ref.typeface.body-small.line-height` | 16px |
| `md.ref.typeface.body-medium.line-height` | 20px |
| `md.ref.typeface.body-large.line-height` | 24px |
| `md.ref.typeface.label-small.line-height` | 16px |
| `md.ref.typeface.label-medium.line-height` | 16px |
| `md.ref.typeface.label-large.line-height` | 20px |
| `md.ref.typeface.title-small.line-height` | 20px |
| `md.ref.typeface.title-medium.line-height` | 24px |
| `md.ref.typeface.title-large.line-height` | 28px |
| `md.ref.typeface.headline-small.line-height` | 32px |
| `md.ref.typeface.headline-medium.line-height` | 36px |
| `md.ref.typeface.headline-large.line-height` | 40px |
| `md.ref.typeface.display-small.line-height` | 44px |
| `md.ref.typeface.display-medium.line-height` | 52px |
| `md.ref.typeface.display-large.line-height` | 64px |
| `md.ref.typeface.variable.wght-medium` | 500 |
| `md.ref.typeface.variable.wght-regular` | 400 |
| `md.ref.typeface.emphasized.rond` | 0 |
| `md.ref.typeface.weight-bold` | 700 |
| `md.ref.typeface.weight-semibold` | 600 |
| `md.ref.typeface.variable.wght-bold` | 700 |
| `md.ref.typeface.variable.wght-semibold` | 600 |
| `md.ref.typeface.weight-medium` | 500 |
| `md.ref.typeface.weight-regular` | 400 |
| `md.ref.typeface.variable.plain` | "Roboto Flex" |
| `md.ref.typeface.variable.brand` | "Roboto Flex" |
| `md.ref.typeface.brand` | "Roboto" |
| `md.ref.typeface.plain` | "Roboto" |
<!-- /m3-spec:tokens -->

### Customizing type styles

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

To customize existing type styles, follow these steps:

1. If using a different typeface, change the **brand** and **plain** typeface tokens.
2. Adjust properties like line height and letter spacing to refine the appearance. Avoid changing the type size; this can affect how components render and reflow.
3. Repeat for both baseline and emphasized type styles. Try to keep emphasized styles visually consistent, like all wider than baseline.

Heavier fonts may require wider letter spacing, while fonts with long ascenders and descenders will require different line heights. Axes can be further adjusted as necessary.

**Note:** Customizing the M3 type scale or individual styles may prevent you from receiving typography token updates from Material.

<!-- m3-spec:cell {"share":2} -->

![Example type scales with custom typefaces and weights.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmace6o98-4.png?alt=media>) — 1352×760, `just m3-spec-images styles/typography` → `.m3-spec-cache/images/styles/typography/type-scale-tokens-5.png`

Adjust variable axes, like weight and width, to customize fonts like Roboto Flex

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Different typefaces can be used for baseline and emphasized type styles.

<!-- m3-spec:cell {"share":2} -->

![Example type scales with custom typefaces and weights.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmaceaanz-5.png?alt=media>) — 1352×761, `just m3-spec-images styles/typography` → `.m3-spec-cache/images/styles/typography/type-scale-tokens-6.png`

Custom typefaces can be used together, like Baskervville and Jacquard

<!-- /m3-spec:row -->

### Customizing your type scale

When different sizes from the defaults are needed, such as for different devices, you can customize the **type scale** by adding or removing styles, and even swapping out Roboto for a font of your choice.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Material Design uses the [Major Second](https://cieden.com/book/sub-atomic/typography/different-type-scale-types#:~:text=with%2520dense%2520content.-,Major%2520Second%2520(1.125),-The%2520Major%2520Second) type scale with 14 as its key base size. This anchors to the most essential style used most often for typesetting body text.

<!-- m3-spec:cell {"share":2} -->

![Material Design’s default type scale; showing display, headline, and title sizes shown next to the Major Second type scale.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmaceu8zs-6.png?alt=media>) — 1352×1351, `just m3-spec-images styles/typography` → `.m3-spec-cache/images/styles/typography/type-scale-tokens-7.png`

The Material Design type scale uses the Major Second scale (1.125)

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Sizes on the rendered type scale should aim to provide impactful contrast between sizes by avoiding small differences.

<!-- m3-spec:cell {"share":2} -->

![Material Design’s default type scale; showing display, headline, and title sizes shown next to the Major Second type scale](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmafu03rn-7.png?alt=media>) — size not given, `just m3-spec-images styles/typography` → `.m3-spec-cache/images/styles/typography/type-scale-tokens-8.png`

Material’s default typescale of 15 styles allows distinction between each

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Display, headline, and title sizes shown next to the Major Second type scale.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmafu0asd-8.png?alt=media>) — size not given, `just m3-spec-images styles/typography` → `.m3-spec-cache/images/styles/typography/type-scale-tokens-9.png`

Your product likely will not need all 15 default styles from the Material Design type scale. In this example, five sizes are chosen for a reduced set while the rest are removed.

<!-- m3-spec:cell {"share":1} -->

![A size modification of Material Design’s default type scale where display medium is a larger size than the original scale.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmafu0fju-9.png?alt=media>) — size not given, `just m3-spec-images styles/typography` → `.m3-spec-cache/images/styles/typography/type-scale-tokens-10.png`

If the default sizes from the Material Design type scale do not meet your needs, values can be changed instead. Here the default size of display medium is adjusted to another size from the Major Second type scale.

<!-- /m3-spec:row -->

#### Font size units

The following units are used to express font size on Android and the web.

| Platform | Android | Web |
| --- | --- | --- |
| Font size unit | sp | rem |
| Conversion ratio | 1.0 | 0.0625 |

Web browsers calculate the REM (the root em size) based on the root element size. The default for modern web browsers is 16px, so the conversion is SP\_SIZE/16 = rem.

##### Example conversions

| Android | Web |
| --- | --- |
| 10sp | 0.625rem |
| 12sp | 0.75rem |
| 24sp | 1.5rem |
| 60sp | 3.75rem |

#### Letter spacing units

The following units are for spacing letters in a UI.

| Platform | Android | Web |
| --- | --- | --- |
| Letter spacing unit | em | rem |
| Conversion ratio | (Tracking value in px / font size in sp) = letter spacing | (Tracking value in px / font size in sp) = letter spacing |

##### Letter spacing examples

| Android | Web |
| --- | --- |
| (.2 tracking / 16sp font size) = 0.0125 em | (.2 tracking / 16px font size) = 0.0125 rem |

## Applying type

### Applying type

The Material 3 type scale organizes styles into five roles that are named to describe their purposes: display, headline, title, label, body. Each role has three sizes: large, medium, and small. These roles and sizes create clear page hierarchy and work across many devices.

### Roles

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Display

There are three display styles in the default type scale: Large, medium, and small. As the largest text on the screen, display styles are reserved for short, important text or numerals. They work best on large screens.

For display type, consider choosing a more expressive font, such as a handwritten or script style.

If available, set the appropriate optical size to your usage.

<!-- m3-spec:cell {"share":2} -->

![Example display typeface.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmacjmd1h-01.png?alt=media>) — 1353×600, `just m3-spec-images styles/typography` → `.m3-spec-cache/images/styles/typography/applying-type-1.png`

An expressive typeface can be used for display styles, as shown here with Bagel Fat One

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Card featuring display size font.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmacjqddd-02.png?alt=media>) — 1005×600, `just m3-spec-images styles/typography` → `.m3-spec-cache/images/styles/typography/applying-type-2.png`

A card using a display size

<!-- m3-spec:cell {"share":1} -->

![Large expressive typeface set above text.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmacjwt1d-03.png?alt=media>) — 1005×601, `just m3-spec-images styles/typography` → `.m3-spec-cache/images/styles/typography/applying-type-3.png`

An expressive typeface can entice readers to engage with an eye-catching design, as shown here with Anton

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Headline

Headlines are best-suited for short, high-emphasis text on smaller screens. These styles can be good for marking primary passages of text or important regions of content.

Headlines can also make use of expressive typefaces, provided that appropriate line height and letter spacing is also integrated to maintain readability.

<!-- m3-spec:cell {"share":2} -->

![Example expressive headline typeface on phone screen.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmacjyz7x-04.png?alt=media>) — 1353×601, `just m3-spec-images styles/typography` → `.m3-spec-cache/images/styles/typography/applying-type-4.png`

Expressive typefaces can be used for headlines styles as well, as shown here with Anton

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![The name Ana Russo in headline style in a contact card.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmack0w9r-05.png?alt=media>) — 1005×601, `just m3-spec-images styles/typography` → `.m3-spec-cache/images/styles/typography/applying-type-5.png`

Headline style used for short text on a small screen

<!-- m3-spec:cell {"share":1} -->

![Headline style set above body text.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmack28hn-06.png?alt=media>) — 1005×601, `just m3-spec-images styles/typography` → `.m3-spec-cache/images/styles/typography/applying-type-6.png`

Dialog using a headline style

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Title

Titles are smaller than headline styles, and should be used for medium-emphasis text that remains relatively short. For example, consider using title styles to divide secondary passages of text or secondary regions of content.

For titles, use caution when using expressive fonts, including display, handwritten, and script styles.

<!-- m3-spec:cell {"share":2} -->

![An article card using title style for the article title.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmack408c-07.png?alt=media>) — 1353×600, `just m3-spec-images styles/typography` → `.m3-spec-cache/images/styles/typography/applying-type-7.png`

A news article title using the title style to capture attention, as shown here with Bebas Neue

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Top app bar using title style for the contact name, Aki Aro.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmack6viy-08.png?alt=media>) — 1005×601, `just m3-spec-images styles/typography` → `.m3-spec-cache/images/styles/typography/applying-type-8.png`

App bar using title style

<!-- m3-spec:cell {"share":1} -->

![Title style stating ‘Top News’ above headlines.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmack8igb-09.png?alt=media>) — 1005×601, `just m3-spec-images styles/typography` → `.m3-spec-cache/images/styles/typography/applying-type-9.png`

Example of title style applied to a category header: Top News

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Body

Body styles are used for longer passages of text in your app.

Use typefaces intended for body styles, which are readable at smaller sizes and can be comfortably read in longer passages.

Avoid expressive or decorative fonts for body text because these can be harder to read at small sizes.

<!-- m3-spec:cell {"share":2} -->

![Body-style typeface.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmackbvpu-10.png?alt=media>) — 1353×600, `just m3-spec-images styles/typography` → `.m3-spec-cache/images/styles/typography/applying-type-10.png`

Body styles must be readable for long passages

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Body style text in article.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmackfzlx-11.png?alt=media>) — 1005×600, `just m3-spec-images styles/typography` → `.m3-spec-cache/images/styles/typography/applying-type-11.png`

Body style used throughout an article about pesto

<!-- m3-spec:cell {"share":1} -->

![Three stacked examples of body style in app setup flow.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmackjtaf-12.png?alt=media>) — 1005×600, `just m3-spec-images styles/typography` → `.m3-spec-cache/images/styles/typography/applying-type-12.png`

Example of body style used throughout a setup flow

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Label

Label styles are smaller, utilitarian styles, used for things like the text inside components or for very small text in the content body, such as captions.

Buttons, for example, use the label large style.

<!-- m3-spec:cell {"share":2} -->

![Several label-style buttons on compact window.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm845h3dq-13-3P.png?alt=media>) — 1352×600, `just m3-spec-images styles/typography` → `.m3-spec-cache/images/styles/typography/applying-type-13.png`

Label styles should enable quick reading at small sizes, such as in buttons

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Music player timecode featuring label style.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmackqp3j-14.png?alt=media>) — 1005×601, `just m3-spec-images styles/typography` → `.m3-spec-cache/images/styles/typography/applying-type-14.png`

A music player using label style for the timecode

<!-- m3-spec:cell {"share":1} -->

![Five labels set horizontally across the navigation bar.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmafuf50h-15.png?alt=media>) — size not given, `just m3-spec-images styles/typography` → `.m3-spec-cache/images/styles/typography/applying-type-15.png`

A navigation bar using label style for the destination text

<!-- /m3-spec:row -->

### Typesetting

Vertical typesetting relies on padding, bounding boxes, and baselines to ensure text legibility at any size.

Take engineering considerations and the conventions of your platform into account when making decisions for typesetting, text resizing, density, and using text in adaptive layouts.

#### Using padding and bounding boxes

Use this method for web products, and iOS products, where applicable. Note that some design tools also use bounding boxes for typesetting, but their methods vary and will need to be reconciled with the engineering implementation.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

In web UIs, the line height and bounding box height are the same. Text is vertically centered within the bounding box, following the “[half-leading](https://www.w3.org/TR/css-inline-3/#leading-trim)” behavior established by CSS.

The vertical position of the text isn’t controlled directly, but through the combination of the bounding box and font metrics.

<!-- m3-spec:cell {"share":2} -->

![Diagram of bounding box equaling line height.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmackyuk9-16.png?alt=media>) — 1353×600, `just m3-spec-images styles/typography` → `.m3-spec-cache/images/styles/typography/applying-type-16.png`

The bounding box height is defined by the line height specified, with equal space placed above and below the text

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Padding is the space between UI elements, such as between an image and a bounding box, or between the inner edge of the bounding box and the text.

<!-- m3-spec:cell {"share":2} -->

![Diagram of 20 dp padding above text.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmacl0ia5-17.png?alt=media>) — 1353×600, `just m3-spec-images styles/typography` → `.m3-spec-cache/images/styles/typography/applying-type-17.png`

The padding surrounding the text bounding box

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Specify the distance of UI elements from fixed reference points, such as the container edge. For the web, automate this calculation using Sass or CSS.

<!-- m3-spec:cell {"share":2} -->

![Measurements of label text padding.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmacl33y5-18.png?alt=media>) — 1353×600, `just m3-spec-images styles/typography` → `.m3-spec-cache/images/styles/typography/applying-type-18.png`

**Do**

Use line-height, padding, and container measurements for setting typography on the web and iOS

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Vertical alignment using padding and bounding boxes:

1. **Line height**
  Measure the height of the bounding box.
2. **Centering**
  Ensure equal top and bottom padding around the inner edge of the bounding box by using center align
3. **Spacing**
  Use the height of the bounding box, and top and bottom padding to determine spacing

<!-- m3-spec:cell {"share":2} -->

![Diagram of using padding and bounding boxes to measure line height, alignment, and spacing,](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmacl7cnr-19.png?alt=media>) — 1353×640, `just m3-spec-images styles/typography` → `.m3-spec-cache/images/styles/typography/applying-type-19.png`



<!-- /m3-spec:row -->

#### Using the baseline

Use this method for Android products or platform-agnostic specs.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The baseline is the invisible line upon which a line of text rests. In Material Design, the baseline is an important specification in measuring the vertical distance between text and an element.

<!-- m3-spec:cell {"share":2} -->

![Diagram indicating the baseline of text.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmacldncz-20.png?alt=media>) — 1353×600, `just m3-spec-images styles/typography` → `.m3-spec-cache/images/styles/typography/applying-type-20.png`

A line of text rests on the invisible baseline

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

For Android, specifying distances relative to baseline enables accurate implementation.

The baseline can also be used to communicate text position between designers in a way that's agnostic to the platform or design tool.

<!-- m3-spec:cell {"share":2} -->

![Diagram of the distances between overline and container edge, plus subhead, overline, and caption text.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmafug7pc-21.png?alt=media>) — size not given, `just m3-spec-images styles/typography` → `.m3-spec-cache/images/styles/typography/applying-type-21.png`

**Do**

Android screens rely on distance to baselines for spacing

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Vertical alignment using the baseline:

1. **Line height**
  Measure distance from the text baseline of one line to the text baseline of the next line
2. **Centering**
  Specify center alignment as a reference instead of measuring the distance to the text baseline
3. **Spacing**
  Use the distance from a reference point to the text baseline

<!-- m3-spec:cell {"share":2} -->

![Diagram of using distance to baseline to measure line height, alignment, and spacing.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmacln6jx-22.png?alt=media>) — 1353×640, `just m3-spec-images styles/typography` → `.m3-spec-cache/images/styles/typography/applying-type-22.png`



<!-- /m3-spec:row -->

### Ensuring readability

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

**Line height**

Line height is the space between each line of text and is directly connected to type size.

Material’s type tokens are optimized for intended size and use.

<!-- m3-spec:cell {"share":2} -->

![An example of larger type with a line height ratio of 1.2](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmacludjq-23.png?alt=media>) — 1353×720, `just m3-spec-images styles/typography` → `.m3-spec-cache/images/styles/typography/applying-type-23.png`

For larger type legibility using styles like title, headline, and display, we recommend a line height ratio of 1.2 times the type size

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

<!-- m3-spec:cell {"share":2} -->

![An example of body type with a line height ratio of 1.5.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmaclv7q4-24.png?alt=media>) — 1353×720, `just m3-spec-images styles/typography` → `.m3-spec-cache/images/styles/typography/applying-type-24.png`

For smaller body copy using styles like body and label, we recommend a line height ratio around 1.5 times the type size. If your line height is too tight, you’ll undermine the flow of the text. Too loose, and the lines won’t feel cohesive.

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

**Tabular numbers**

Use tabular figures (also known as monospaced numbers) rather than proportional digits in tables or places where values may change often, such as clocks.

Use monospaced tabular numbers to keep values optically aligned for better scanning.

<!-- m3-spec:cell {"share":1} -->

![Vertical view showing the spacing variation in proportional numbers versus monospacing of tabular numbers.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmacly990-25.png?alt=media>) — 657×600, `just m3-spec-images styles/typography` → `.m3-spec-cache/images/styles/typography/applying-type-25.png`

1. Proportional numbers
2. Monospaced tabular numbers

<!-- m3-spec:cell {"share":1} -->

![Times displayed in tabular numbers.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmaclzivd-26.png?alt=media>) — 985×900, `just m3-spec-images styles/typography` → `.m3-spec-cache/images/styles/typography/applying-type-26.png`

Use tabular numbers to prevent layout shifting when values change, such as in a clock UI

<!-- /m3-spec:row -->

### Using Material Symbols with typography

Properly aligning typography with Material Symbols can improve cohesion and unity in your product. [Learn more about matching icons and text](icons.md#applying-icons)

### Accessibility

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Color & contrast

Support visual accessibility by choosing the appropriate **color contrast** between your product’s text and background. Contrast is the perceived difference between the lightness or darkness of two colors, and is quantified by a **contrast ratio**.

<!-- m3-spec:cell {"share":2} -->

![Contrast between two colors, quantified by a contrast ratio, supports visual accessibility.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmadkak1u-27.png?alt=media>) — 1353×596, `just m3-spec-images styles/typography` → `.m3-spec-cache/images/styles/typography/applying-type-27.png`

Label styles should enable quick reading at small sizes, such as in buttons

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Text should achieve sufficient contrast between its color and that of its background.

Material aims for two main text contrast levels:

- 3:1 for large text
- 4.5:1 for small text

[Learn more about contrast ratios](../foundations/designing.md#color-contrast)

<!-- m3-spec:cell {"share":1} -->

![Large text should achieve a contrast ratio of 3:1.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmadpdpks-28.png?alt=media>) — 657×728, `just m3-spec-images styles/typography` → `.m3-spec-cache/images/styles/typography/applying-type-28.png`

Large text should achieve a contrast ratio of 3:1

<!-- m3-spec:cell {"share":1} -->

![Small text should achieve a contrast ratio of 4.5:1.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmadpf3uf-29.png?alt=media>) — 657×728, `just m3-spec-images styles/typography` → `.m3-spec-cache/images/styles/typography/applying-type-29.png`

Small text should achieve a contrast ratio of 4.5:1

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The default color for typography is **on surface**, although **on surface variant** is a strong alternative.

<!-- m3-spec:cell {"share":2} -->

![Diagram showing the default color for text is "on surface."](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmadpks74-30.png?alt=media>) — 1353×600, `just m3-spec-images styles/typography` → `.m3-spec-cache/images/styles/typography/applying-type-30.png`

Default typography colors

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

For hyperlinked text appearing on top of a surface color, use primary. However, tertiary can be used to make links less prominent.

Hyperlinked text must also be underlined.

<!-- m3-spec:cell {"share":2} -->

![In a paragraph, `md.sys.color.primary` ⟨store 2026-12-17_12-20-16: md.ref.palette.primary40⟩ color is applied to an underlined hyperlink.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmadprtta-31.png?alt=media>) — 1353×600, `just m3-spec-images styles/typography` → `.m3-spec-cache/images/styles/typography/applying-type-31.png`

Hyperlinks should be underlined and use primary or tertiary color

<!-- /m3-spec:row -->

## Editorial treatments

### Editorial treatments

Editorial treatments are standalone, showcase moments driven by type. They involve dynamic, attention-grabbing use of custom sizes, which can involve larger display type or a blockier look and feel. They should depart from purely functional layouts or basic stages in a user flow.

In the expressive system, editorial treatments can be combined with elements such as motion, shape, or color, to create product-wide hero moments.

![A series of editorial moments making dynamic use of type, including a calculator, lock screen, and temperature.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmadq1nd5-01type.png?alt=media>) — 2048×1466, `just m3-spec-images styles/typography` → `.m3-spec-cache/images/styles/typography/editorial-treatments-1.png`

In editorial treatments, type can freely dominate the screen

### Examples of editorial treatments

Use editorial treatments in three key ways: to celebrate content, to highlight the voice of the user, or to draw attention to bespoke functionality within the product.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Celebrating content

Editorial treatments can dramatically take over the screen to mark a particular user action, memory, or preference.

Try matching the text to the tone of the product or a strong emotion, like a narrow, thin style for serenity, or a bolder, italicized style for liveliness.

<!-- m3-spec:cell {"share":2} -->

![Large type reading “Mesa Verde National Park” with a hiker in the foreground.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmadq59l2-02.png?alt=media>) — 1352×1546, `just m3-spec-images styles/typography` → `.m3-spec-cache/images/styles/typography/editorial-treatments-2.png`

Use an exuberant cover image for a photo album, here shown with Roboto Flex

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Voice of the user

Express the voice of the user by letting them personalize the appearance of typography or by adjusting text based on their input.

Use customization selectively to frame a user’s mood and make it stand out.

<!-- m3-spec:cell {"share":2} -->

![A text exchange in which one party is responding enthusiastically in extremely large letters.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmadq8d7w-03.png?alt=media>) — 1352×1182, `just m3-spec-images styles/typography` → `.m3-spec-cache/images/styles/typography/editorial-treatments-3.png`

A response with the right type treatment can convey ecstatic emotion. Here, the text is shown in Roboto Flex and PT Serif Caption.

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Bespoke functionality

Editorial treatments can also be used to help express moments of unique functionality within the product experience.

<!-- m3-spec:cell {"share":2} -->

![A slider to adjust bedroom lights. The characters increase in width and weight as the brightness is increased.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmadqb4ho-04.png?alt=media>) — 1352×600, `just m3-spec-images styles/typography` → `.m3-spec-cache/images/styles/typography/editorial-treatments-4.png`

The increase in the bedroom light brightness prompts an algorithmic response in the width and weight axes

<!-- /m3-spec:row -->

### Editorial treatment best practices

As there is intentionally much room for choice in developing editorial treatments, there are a few guard rails that will prevent inconsistency, illegibility, or distracting design.

These best practices include:

- Ensuring consistency between similar-looking editorial moments, creating tokens for each where needed
- Matching the emotional tone of text to the task at hand
- Not mixing multiple or clashing styles in the same layout
- Not mimicking personalization theming

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![A UI showing two instances of editorial treatments with consistent styling.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmadqewpk-05.png?alt=media>) — 1004×601, `just m3-spec-images styles/typography` → `.m3-spec-cache/images/styles/typography/editorial-treatments-5.png`

**Do**

Create tokens for editorial treatments to apply them consistently in your product

<!-- m3-spec:cell {"share":1} -->

![A UI featuring a name in which the first is using a different custom type treatment than the last.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmaeb01ji-06.png?alt=media>) — 1004×601, `just m3-spec-images styles/typography` → `.m3-spec-cache/images/styles/typography/editorial-treatments-6.png`

**Caution**

Use caution when mixing different editorial treatments in the same layout. Try to keep them consistent.

<!-- /m3-spec:row -->

### Use variable axes to make editorial treatments

Adjust variable font axes like weight, grade, width, and optical size to match the font to the feeling. Baseline and emphasized type styles can still be used. Though, editorial treatments shouldn’t be used in labels or just to give information.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Weight

Weight is the primary attribute that defines the overall thickness of a typeface’s strokes in any given font. The most common weights are regular and bold, but weights can cover extremes from the very light to the very heavy.

If the typeface is variable, it provides a full, continuous range of stroke thicknesses, making the number of weights effectively unlimited.

[Learn more about weight on Google Fonts](https://fonts.google.com/knowledge/choosing_type/exploring_typefaces_with_multiple_weights_or_grades)

<!-- m3-spec:cell {"share":2} -->

![Many examples of Roboto Flex weights.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmaeb490s-07.png?alt=media>) — 1352×600, `just m3-spec-images styles/typography` → `.m3-spec-cache/images/styles/typography/editorial-treatments-7.png`

A variable font, Roboto Flex offers a fluid range of weights

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Light text in use as body text.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmadqr5nh-08.png?alt=media>) — 1004×600, `just m3-spec-images styles/typography` → `.m3-spec-cache/images/styles/typography/editorial-treatments-8.png`

**Caution**

Be careful when using very light weight for body text. Lower-resolution displays can struggle to show thin typography, especially at small sizes. Instead, consider lighter weights at larger font sizes, such as display type.

<!-- m3-spec:cell {"share":1} -->

![Navigation bar using bold typography for label text, making it challenging to read.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmaebxgxh-09.png?alt=media>) — 1004×600, `just m3-spec-images styles/typography` → `.m3-spec-cache/images/styles/typography/editorial-treatments-9.png`

**Caution**

Excessive weight at smaller sizes can make text harder to read

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Grade

Grade is a secondary modifier of a typeface’s optical weight, independent of the weight axis. Both weight and grade axes affect a letter’s thickness, but adjustments with grade are much more granular and don’t change any letter widths or line breaks.

[Learn more about grade on Google Fonts](https://fonts.google.com/knowledge/choosing_type/exploring_typefaces_with_multiple_weights_or_grades)

<!-- m3-spec:cell {"share":2} -->

![Three ampersands set in Roboto Flex without grade over Roboto Flex with 150 grade.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmadqz6gm-11.png?alt=media>) — 1352×600, `just m3-spec-images styles/typography` → `.m3-spec-cache/images/styles/typography/editorial-treatments-10.png`

Roboto Flex offers a positive grade of 150 and a negative grade of 200

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![A light and dark screen each showing the letter B.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmadr3fuu-12.png?alt=media>) — 1004×600, `just m3-spec-images styles/typography` → `.m3-spec-cache/images/styles/typography/editorial-treatments-11.png`

When switching between dark and light mode, the same text may appear heavier despite having the same settings. Consider using a negative grade to counteract this.

<!-- m3-spec:cell {"share":1} -->

![A list of amenities where the filter chip for “Elevator” and “Cats OK” are selected and have a heavier grade applied.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmaec8aam-13.png?alt=media>) — 1004×600, `just m3-spec-images styles/typography` → `.m3-spec-cache/images/styles/typography/editorial-treatments-12.png`

Grade can change the emphasis without reflowing text

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Width

Width is the result of how much horizontal space is taken up by a typeface’s characters.

A narrow width allows more characters to fit per line while a wider width may offer more personality.

[Learn more about width on Google Fonts](https://fonts.google.com/knowledge/glossary/width)

<!-- m3-spec:cell {"share":2} -->

![The letter ‘N’, set in Roboto Flex, rendered in varying widths.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmaecbedx-14.png?alt=media>) — 1352×600, `just m3-spec-images styles/typography` → `.m3-spec-cache/images/styles/typography/editorial-treatments-13.png`

Roboto Flex offers a fluid range of widths, from 25 to 150

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![A bottom navigation bar with four icons using narrow label text under the icons.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmadrfrnd-15.png?alt=media>) — 1004×600, `just m3-spec-images styles/typography` → `.m3-spec-cache/images/styles/typography/editorial-treatments-14.png`

**Do**

A thinner width can allow for more characters to fit at small sizes, such as in a label

<!-- m3-spec:cell {"share":1} -->

![Top app bar with the title best thrift stores in wide type next to three icons.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmaecc80f-16.png?alt=media>) — 1004×600, `just m3-spec-images styles/typography` → `.m3-spec-cache/images/styles/typography/editorial-treatments-15.png`

**Don't**

Since wider styles take up more space, avoid using them for areas with limited space, such as in a top app bar

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Optical size

Optical sizes are different versions of a typeface optimized for use at different sizes.

Small size designs focus on enhancing readability, while large size designs can show off the intricacies of the letter forms and offer many more weights and widths.

[Learn about choosing typefaces that have optical sizes.](https://fonts.google.com/knowledge/choosing_type/choosing_typefaces_that_have_optical_sizes)

<!-- m3-spec:cell {"share":2} -->

![The word hello at a small optical size overlaid over the word hello at a large optical size.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmaecgvtl-17.png?alt=media>) — 1352×600, `just m3-spec-images styles/typography` → `.m3-spec-cache/images/styles/typography/editorial-treatments-16.png`

The typeface Literata has a continuous range of optical size, from 7pt to 72pt

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![The words “massive” and “tiny” with optical sizes that match their type size.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmadru5uv-18.png?alt=media>) — 1004×600, `just m3-spec-images styles/typography` → `.m3-spec-cache/images/styles/typography/editorial-treatments-17.png`

**Do**

Use an optical size that matches your type size

<!-- m3-spec:cell {"share":1} -->

![Two paragraphs of text set with an optical size larger than the type size.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmaechab8-19.png?alt=media>) — 1004×600, `just m3-spec-images styles/typography` → `.m3-spec-cache/images/styles/typography/editorial-treatments-18.png`

**Don't**

Don’t use large optical type sizes at small sizes. Instead use a smaller optical size, if available.

<!-- /m3-spec:row -->
