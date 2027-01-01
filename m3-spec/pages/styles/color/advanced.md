# Advanced customizations

This is a copy. The official page wins wherever this copy differs. Official pages:

- Overview: <https://m3.material.io/styles/color/advanced/overview>
- Apply colors: <https://m3.material.io/styles/color/advanced/apply-colors>
- Define new colors: <https://m3.material.io/styles/color/advanced/define-new-colors>
- Adjust existing colors: <https://m3.material.io/styles/color/advanced/adjust-existing-colors>

Material Design 3 content by Google LLC, from the official pages above, under CC BY 4.0 (<https://creativecommons.org/licenses/by/4.0/>). Modified: converted to Markdown, without the site's chrome, images and baseline content, and with token values from tproc's store at its release ⟨2026-12-17_12-20-16⟩. This project isn't affiliated with, sponsored by or endorsed by Google. Page release 2026-12-17_12-20-16, pulled on 2026-12-30.

Apply, define, or adjust colors to create a fine-tuned, unique color experience

## Overview

From changing a component’s default color mapping to creating additional color roles, advanced customizations fall within one of three general actions: applying, defining, or adjusting colors.

![Collage of purple primary color mapped to a custom volume component; a custom teal tertiary color role applied to a weather widget; a custom orange caution color; and an illustration of an avatar in yellow, red, and green color themes.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmx6a40p8-01.png?alt=media>) — 2048×1152, `just m3-spec-images styles/color/advanced` → `.m3-spec-cache/images/styles/color/advanced/overview-1.png`

Advanced customizations include the ability to remap colors on components, define new colors in addition to the scheme, define custom color roles, and apply dynamic color to imagery

### Apply colors

You can apply colors in places or ways that aren’t provided by default.

[Combine multiple color schemes](advanced.md#apply-colors)  
Use multiple color schemes in the same app experience, such as a baseline scheme combined with a dynamic content-based scheme.

[Map or remap colors onto UI elements](advanced.md#apply-colors)  
Change a component’s default color mapping, or apply colors to your own custom components.

### Define new colors

You can add colors to your color scheme, extending the default color roles.

[Define static colors](advanced.md#define-new-colors) (formerly known as custom colors)  
Add colors to a dynamic color scheme that stay static, which are useful for semantic colors.

[Define custom color roles](advanced.md#define-new-colors)  
Create new color roles to use alongside the 26+ standard color roles.

### Adjust existing colors

You can control the color algorithm’s output to adjust the appearance of dynamic colors.

[Define your own baseline scheme](advanced.md#adjust-existing-colors)  
You can input colors to define your own baseline scheme.

[Define your own dynamic scheme](advanced.md#adjust-existing-colors)  
You can define color algorithm rules to produce your own custom dynamic scheme.

[Use color fidelity](advanced.md#adjust-existing-colors)  
You can apply color fidelity to make scheme colors better match your input colors.

## Apply colors

You can apply colors in places or ways that aren’t provided by default.

### Combine multiple color schemes

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Use multiple color schemes in the same app experience, such as a baseline scheme combined with a dynamic content-based scheme.

<!-- m3-spec:cell {"share":2} -->

![Smart home control screen showing media controls, light controls, and wifi and thermostat controls. Annotation 1 points to the media controls, which are colored in a teal scheme. Annotation 2 points to the remaining controls, colored in a red scheme.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmx6agknp-01.png?alt=media>) — 1352×1152, `just m3-spec-images styles/color/advanced` → `.m3-spec-cache/images/styles/color/advanced/apply-colors-1.png`

This smart home control screen combines two color schemes:

1. A teal content-based color scheme from the local album art, applied to media controls
2. A red user-generated color scheme from the user's wallpaper, applied to the rest of the UI

<!-- /m3-spec:row -->

#### Why

If your app features content-rich moments, such as a media player, it can enhance a person’s experience by applying local color based on that content.

#### How

- Start from a [baseline](https://m3.material.io/m3/pages/static/baseline/33b8?edit=true) or [user-generated dynamic](https://m3.material.io/m3/pages/dynamic/user-generated-source/8dbf?edit=true) scheme to create a consistent color foundation in your app.
- On top of this foundation, [map content-based color roles to contained spaces](https://m3.material.io/m3/pages/dynamic/content-based-source/8dbf?edit=true) to emphasize or celebrate content. For example, a music app might derive color from a specific album’s artwork to build upon the personal connection to a music library.

#### Best practices

- **Consider where content exists in the UI and where content-based color can enhance a person’s experience:** Your existing app structure can suggest contained areas for content-based color to live.
- **Build hierarchy & direct attention:** When many types of information and actions share a screen, use content-based color to add hierarchy and draw attention to the content.
- **Link and associate content on a screen:** In [lists](../../components/lists.md#overview) and collections of repeated items that benefit from differentiation, content-based color can help associate related elements. This helps people quickly distinguish and pair related information, such as a list item and its associated action.
- **Immerse users in content color:** Full-screen content-based color moments can orient a person within a content-driven experience, such as a media control or a purchase flow.
- **Pair content-based color with its source content:** Keep the source for content-based color visible on a screen using the content color. This way people are shown where a content-based color originates. Avoid applying content-based color in spaces where the content itself isn’t visible.
- **Limit the number of color source types per screen:** Limit a screen to two color schemes from different source types. Too many color schemes on the same screen may lead to confusion and visual disarray. For example, a baseline or user-generated color scheme can be combined with one type of on-screen content, such as album art.
- **Don’t replace semantic colors:** Use caution when applying content-based color in places where a semantic color or conventional color meaning is important for usability. For example, a common red error message or a common green positive action shouldn’t be replaced with dynamic content-based color because it may interfere with someone’s understanding.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Photo options screen in a red theme. Photo editing controls are displayed underneath the photo, and are colored in a teal scheme sourced from the photo.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmx6auo86-02.png?alt=media>) — 656×1056, `just m3-spec-images styles/color/advanced` → `.m3-spec-cache/images/styles/color/advanced/apply-colors-2.png`

When many types of information and actions share a screen, use content-based color to add hierarchy and draw attention to the content. This screen uses a content-based scheme sourced from the photo to draw attention to the photo editing controls.

<!-- m3-spec:cell {"share":1} -->

![A feed of cards listing different activities. The first card shows an image of a yellow tape cassette, and its UI is colored in a yellow scheme. The second card shows an image of a green plant, and its UI is colored in a green scheme.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmx6aux5h-03.png?alt=media>) — 656×1056, `just m3-spec-images styles/color/advanced` → `.m3-spec-cache/images/styles/color/advanced/apply-colors-3.png`

In lists and collections of repeated items that benefit from differentiation, content-based color can help associate related elements. This helps people quickly distinguish and pair related information, such as a list item and its associated action. In this list of activities, each card is colored with a scheme sourced from its main image.

<!-- m3-spec:cell {"share":1} -->

![Media control screen where a podcast called Early Aughts is playing. The screen displays a teal colored album art for the podcast. The entire screen is colored in a teal scheme.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmx6avh6w-04.png?alt=media>) — 656×1056, `just m3-spec-images styles/color/advanced` → `.m3-spec-cache/images/styles/color/advanced/apply-colors-4.png`

Full-screen content-based color moments can orient users within a content-driven experience, such as a media control or a purchase flow. This media control screen is colored entirely in a scheme sourced from the in-context album art.

<!-- /m3-spec:row -->

### Map or remap colors on UI elements

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

You can change a component’s default color mapping, or apply colors to your own custom components.

<!-- m3-spec:cell {"share":2} -->

![A custom volume slider component next to a design software UI palette displaying a list of color roles. The primary color role is linked to the mute button on the volume slider.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmx6azcoy-06.png?alt=media>) — 1352×1152, `just m3-spec-images styles/color/advanced` → `.m3-spec-cache/images/styles/color/advanced/apply-colors-5.png`

Colors can be remapped on existing Material components, or can be mapped as desired to custom-built components, such as this unique volume slider

<!-- /m3-spec:row -->

#### Why

You want to map colors to a custom-built component or change a Material component’s default color mapping to improve its function, such as visual contrast, or style.

#### How

Choose an appropriate [color role](roles.md) based on how the color is used and how well the role supports your intended design expression.

##### Design

- In Figma, select the component or element you want to remap so that you see its colors in the **Design** panel on the right of the screen
- To remap a color, hover on the color row in the **Design** panel and select the **Style** icon (four dots). This opens a selection dialog.
- Search for your theme name to see the available color roles
- Select the color role that most closely matches that color's use case in the component. For example, the background color of a component could be replaced with the **surface** color role, and the color for text or icons could be **on surface**. [See color roles](roles.md) for more information on what color to use where.
- Select **Use style** to apply that color to the selected objects
- Repeat until all colors in the component have been replaced with color roles from your scheme

#### Best practices

- Make sure to use color roles that support Material's contrast requirements for the component. Any color roles starting with "on-" are guaranteed to have sufficient contrast with the corresponding color role. Other color role pairs may not meet the 4.5:1 (small text) and 3:1 (large text) Material contrast requirements.
- If you’re applying a dynamic scheme, test how the color on the component appears under different themes (such as light and dark; red, yellow, green, and blue) to ensure it looks as desired in dynamic color
- Always apply color roles rather than static values or tonal palette values, as these colors will break with light and dark themes, contrast control, and other features. If the color in a role does not meet your needs, you can define new colors or adjust existing colors.

## Define new colors

You can add colors to your scheme to extend the color roles provided by Material out of the box.

### Define static colors

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

_Formerly known as custom colors_

You can define additional colors in your scheme that stay static even when other colors dynamically change. When you input a desired reference color, Material will return four derived color roles that align with the design of existing roles in the color scheme.

<!-- m3-spec:cell {"share":2} -->

![Diagram showing (1) a green circle, with an arrow leading from it to (2) a set of 4 color chips named Success, On Success, Success Container, and On Success Container. Below (3 and 4), the green Success colors are applied to a home control UI.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmx6cgwzu-1.png?alt=media>) — 1352×1150, `just m3-spec-images styles/color/advanced` → `.m3-spec-cache/images/styles/color/advanced/define-new-colors-1.png`

In this example, a static green color called **Success** is defined in addition to the scheme, and applied to a UI to indicate a success state:

1. Green source color used to generate color values for four new color roles
2. A set of new **Success** color roles derived from the source color
3. **On success container** color applied to the label text
4. **Success container** color applied to a card container

<!-- /m3-spec:row -->

#### Why

You may need to apply static colors in your app for brand expression or to communicate semantic meaning, like a green success state. By defining these colors using the Material system, they'll work with existing Material colors and support features like dynamic color and user-controlled contrast.

#### How

Use the [Material Theme Builder](https://www.figma.com/community/plugin/1034969338659738588/material-theme-builder) to input a custom color. Material will return four color roles derived from that reference color. The main color, on-main color, container color, and on-container color all follow the conventions of the accent colors in the main scheme, and can be applied to your UI according to the same relationships. [See map or remap colors on UI elements](advanced.md#apply-colors) for more information.

#### Best practices

- If the colors provided back from your input color appear differently than expected, you can enable or disable color fidelity. [Color fidelity](advanced.md#adjust-existing-colors) is a feature that adjusts color tones to match that of your input color.
- Material provides the red **Error** color out of the box as an example of a static color, so you don't need to define your own static color for a semantic red color.
- If you're using static colors in a dynamic scheme, you can choose to [harmonize your static colors](advanced.md#adjust-existing-colors) to the scheme’s primary color. This will shift your static colors’ hues slightly warmer or cooler for a more harmonious overall appearance, while retaining the semantic meaning associated with the colors’ hue range.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Green card in a home control UI shown under 3 different color schemes: purple, red, and yellow. In each scheme, the green card color appears slightly shifted to look more harmonious with the overall color.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmx6cq5uf-2.png?alt=media>) — 1004×600, `just m3-spec-images styles/color/advanced` → `.m3-spec-cache/images/styles/color/advanced/define-new-colors-2.png`

Static colors can be harmonized with dynamic color to appear harmonious with the overall color scheme

<!-- m3-spec:cell {"share":1} -->

![Transit app UI with orange, green, and red color-coded subway lines and icons. The same screen is shown under a purple, red, and yellow scheme. In each screen, the subway line colors appear the same.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmx6cqdrs-3.png?alt=media>) — 1004×600, `just m3-spec-images styles/color/advanced` → `.m3-spec-cache/images/styles/color/advanced/define-new-colors-3.png`

Colors can stay completely static and forgo harmonization if their values are tied to literal sources, such as brand colors or real-world signage

<!-- /m3-spec:row -->

### Define custom color roles

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

You can define custom color roles in addition to those already existing in the color scheme. By defining these roles the same way Material does (specifying a reference palette, starting tones, and contrast requirements), these roles can achieve colors more specific to your needs while working seamlessly with features such as user-controlled contrast.

<!-- m3-spec:cell {"share":2} -->

![(1) a palette of Primary color chips in tones labeled 0 to 100, with tone 50 circled. (2) The chosen color against the primary container color, with 3:1 labeled on the border. (3) The chosen color applied to a large weather icon in a weather widget.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmx6ctbq3-4.png?alt=media>) — 1352×1146, `just m3-spec-images styles/color/advanced` → `.m3-spec-cache/images/styles/color/advanced/define-new-colors-4.png`

Example of creating a custom color role:

1. The primary tonal palette, with tone 50 specified as the **primary graphic** default value
2. Color swatch showing an accessible 3:1 contrast between **primary graphic** and **primary container**
3. The **primary graphic** color role is applied in a weather widget against the **primary container**

<!-- /m3-spec:row -->

#### Why

You may need to define your own custom color roles if the scheme’s existing colors or additional static colors don’t meet your product’s needs. In particular, you should create them within the Material system to respect dynamic colors and unlock other features like user-controlled contrast.

#### How

Abstract your new color into a color role by specifying the following criteria:

- **Palettes and reference tones:** For each color role, you must assign its value from a Material palette (primary, secondary, tertiary, neutral, neutralVariant, error) and a reference tone (for example: primary70, primary80, primary90…) for both light and dark themes
- **Color pairings:** You must specify any visual relationships in your design, such as color pairs that are used together as foreground and background, or which should retain a tone delta between them, such as difference in lightness or darkness
- **Contrast:** Confirm that custom foreground and background color pairings meet [Material's contrast minimums](../../foundations/designing.md#color-contrast)

Once the above criteria are known, you can define the new color roles in your own dynamic color object. For each color role, you may then call [Material Color Utilities](https://github.com/material-foundation/material-color-utilities) (MCU) to generate the color value dynamically, according to different conditions such as user theming or contrast level.

#### Best practices

Defining custom color roles should be considered only if you can't achieve your desired colors with other Material color solutions.

## Adjust existing colors

You can control the color algorithm’s output to adjust the appearance of colors within the roles provided by default.

### Define your own baseline scheme

You can input colors to define your own baseline scheme.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Why

You may want to define your own baseline scheme so your app’s colors stay static, such as to reflect your brand colors. By providing your own custom input colors for the primary, secondary, tertiary, and neutral colors in the scheme, Material will provide back the scheme’s regular color roles with values derived from your reference colors.

<!-- m3-spec:cell {"share":2} -->

![Above, a logo of 2 trees featuring dark green, orange, and pale blue colors. Below, each of those colors is show as a circle, with an arrow pointing to a set of chips showing color roles produced from the original color.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmx6d5sk6-01.png?alt=media>) — 1352×1300, `just m3-spec-images styles/color/advanced` → `.m3-spec-cache/images/styles/color/advanced/adjust-existing-colors-1.png`

You can input your own colors to produce a static baseline scheme. In this example, colors from the logo are inputted to produce primary, secondary, and tertiary colors.

<!-- /m3-spec:row -->

#### How

Using the [Material Theme Builder](https://www.figma.com/community/plugin/1034969338659738588/material-theme-builder), input your own colors for primary, secondary, tertiary, neutral, and neutral variant. The theme builder will generate a color scheme with values based on your inputs, and the given color roles can be used in the same manner as those from any other Material scheme.

#### Best practices

- Conventionally, primary and tertiary colors are the most visually prominent in the scheme, with tertiary appearing complementary to primary by changing its hue. Secondary, neutral variant, and neutral colors match primary in hue, but are progressively less chromatic in that order. Input your colors into the appropriate category to maintain similar relationships as designed by Material, and ensure expected and visually pleasing results when those colors are mapped to components.
- If the colors provided back from your input color appear differently than expected, you can enable or disable [color fidelity](advanced.md#adjust-existing-colors). Color fidelity is a feature that adjusts colors’ tones to match that of your input color.
- If the 26+ standard color roles don't meet your needs, you may need to [define custom color roles](advanced.md#define-new-colors).

### Define your own dynamic scheme

You can define color algorithm rules to produce your own dynamic scheme.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Why

Control the appearance of your app’s colors while respecting dynamic color. For example, you may want your app to match a person's wallpaper theme, but appear more vibrant than the default dynamic theme colors.

<!-- m3-spec:cell {"share":2} -->

![Thumbnail of a red floral wallpaper with 2 arrows leading out of it. 1 leads to a set of red colors chips produced from the wallpaper. 2 points to another set of red color chips, which appear more vibrant than the first.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmx6dd275-02.png?alt=media>) — 1352×816, `just m3-spec-images styles/color/advanced` → `.m3-spec-cache/images/styles/color/advanced/adjust-existing-colors-2.png`

You can define your own dynamic scheme to reflect a person's wallpaper but control other aspects such as the colors' vibrancy:

1. Colors produced dynamically from a red wallpaper following default specs
2. Colors produced dynamically from the same wallpaper following custom-defined specs

<!-- /m3-spec:row -->

#### How

- Material generates the color scheme by following hue and chroma values specified for each group of colors: primary, secondary, tertiary, neutral, and neutral variant. For more information, [see how the system works](system.md#how-the-system-works). To adjust the appearance of these colors and produce your own dynamic scheme, you must provide your own hue and chroma values for each of these color groups.
- Once these values are known, you may define your own scheme variant and call [Material Color Utilities (MCU)](https://github.com/material-foundation/material-color-utilities) to dynamically generate the scheme and provide color values for each role in the scheme.

#### Best practices

- Defining custom color roles should be considered only if you can't achieve your desired colors with other Material color solutions.
- If the colors provided back from your input color appear differently than intended, you can enable or disable [color fidelity](advanced.md#adjust-existing-colors). Color fidelity is a feature that adjusts colors’ tones to match that of your input color.
- If the color roles provided by Material out of the box don't meet your needs, you may need to [define custom color roles](advanced.md#define-new-colors) for greater control over their appearance.

### Use color fidelity

You can apply color fidelity to make scheme colors better match your input colors.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Why

Material scheme colors are mapped to tones (lightness or darkness) to achieve visually accessible color pairings with sufficient contrast between foreground and background elements. In some cases, these tones can prevent colors from appearing as intended, such as when a color is too light to appear vibrant. Color fidelity is a feature that adjusts tones in these cases to produce the intended visual results without harming visual contrast.

<!-- m3-spec:cell {"share":2} -->

![Above, a dark purple circle with an arrow labeled 1 pointing to a set of color chips, whose colors appear similarly dark. Below, a dark purple circle with an arrow labeled 2 pointing to a set of color chips, whose colors appear lighter.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmx6dk1b9-03.png?alt=media>) — 1352×702, `just m3-spec-images styles/color/advanced` → `.m3-spec-cache/images/styles/color/advanced/adjust-existing-colors-3.png`

Color fidelity adjusts tones in color roles to produce the closest match to your input color. In this example, colors are produced from a dark purple input with and without color fidelity:

1. Color roles produced with color fidelity
2. Color roles produced without color fidelity

<!-- /m3-spec:row -->

#### How

- In the [Material Theme Builder](https://www.figma.com/community/plugin/1034969338659738588/material-theme-builder), you can toggle the **match color** option on your input color to enable or disable fidelity. By default, fidelity is enabled when you use the theme builder to [create a custom baseline scheme](advanced.md#adjust-existing-colors) or [define static colors](advanced.md#define-new-colors).
- In code, you can flag color roles in your scheme with a boolean which will enable or disable fidelity for those colors

#### Best practices

- When producing a custom baseline scheme or defining static colors, you may wish to toggle fidelity on and off to determine which setting better suits your desired design
- Because color fidelity adjusts tones (lightness or darkness of colors) to ensure accessible contrast, remember to pair appropriate [color roles](roles.md) together, such as a background color with its corresponding foreground “on” color

### Harmonize colors

In dynamic schemes, you can automatically adjust the hue of static colors so they look better alongside the scheme’s primary color.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Why

[Static colors](static.md#baseline) may visually clash with a scheme’s dynamically changing colors. To improve visual harmony, Material provides an optional harmonize function that slightly adjusts static colors to look better in dynamic schemes.

Colors that are closer in [hue](system.md#how-the-system-works) appear more pleasing together than colors with hues farther apart. Based on this principle, harmonization adjusts the hue of static colors, making them closer to the hue of the scheme’s primary color.

<!-- m3-spec:cell {"share":2} -->

![Diagram comparing static colors in an app to harmonized static colors.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmx6duicp-04.png?alt=media>) — 1352×1240, `just m3-spec-images styles/color/advanced` → `.m3-spec-cache/images/styles/color/advanced/adjust-existing-colors-4.png`

1. In this example, the color scheme has:
  1. Green as the primary color
  2. Static blue
  3. Static orange
2. When harmonized, those static colors change hue, moving closer to the primary color on the color wheel. The resulting colors appear more visually pleasing together because they are closer in hue.

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

To preserve the semantic meaning of static colors, such as a red to communicate errors, harmonization limits the amount that a color’s hue can change. Harmonized colors will become warmer or cooler in hue without appearing like another type of color.

<!-- m3-spec:cell {"share":2} -->

![Diagram showing the limited range of harmonized hues.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmx6dwvln-05.png?alt=media>) — 1352×416, `just m3-spec-images styles/color/advanced` → `.m3-spec-cache/images/styles/color/advanced/adjust-existing-colors-5.png`

To preserve the semantic meaning of colors, harmonization limits the amount that a color’s hue can change. For example, a red color (1) can become cooler (2) or warmer (3) in hue, but will not appear purple or orange.

<!-- /m3-spec:row -->

#### How

- In the [Material Theme Builder](https://www.figma.com/community/plugin/1034969338659738588/material-theme-builder), you can toggle harmonization on and off within the overflow menu for each static color you've added to the scheme
- In code, use the **blend** function from [Material Color Utilities](https://github.com/material-foundation/material-color-utilities) to harmonize colors

#### Best practices

- Harmonization will adjust a static color differently depending on the scheme’s primary color, so check the results under a variety of schemes to see the range of how they can appear in dynamic color
- Don’t harmonize colors whose appearance should stay absolutely consistent, such as brand colors
