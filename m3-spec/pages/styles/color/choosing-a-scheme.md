# Choosing a scheme

This is a copy. The official page wins wherever this copy differs. Official page: <https://m3.material.io/styles/color/choosing-a-scheme>

Material Design 3 content by Google LLC, from the official pages above, under CC BY 4.0 (<https://creativecommons.org/licenses/by/4.0/>). Modified: converted to Markdown, without the site's chrome, images and baseline content, and with token values from tproc's store at its release ⟨2026-12-01_23-50-07⟩. This project isn't affiliated with, sponsored by or endorsed by Google. Page release 2026-12-17_12-20-16, pulled on 2026-12-30.

Static color schemes emphasize brand and uniformity, while dynamic schemes emphasize content or user settings to make products feel more personal

A **color scheme** describes all of a product's colors, color roles, and color relationships across light and dark themes.

There are two kinds of color schemes in Material:

1. [Static](choosing-a-scheme.md)
2. [Dynamic](choosing-a-scheme.md)

Video: Types of color schemes in Material Design 3. — 1920×1080, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgm3sandbox%2Fimages%2Flinbzkgu-MAT020.05-v2%20Internal.mp4?alt=media>

Discover when and how to use different color schemes, including static baseline, dynamic user-generated, and dynamic content-based color schemes

### Static color

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Working with static color will be the most like other color workflows you may have used. Static colors won't ever change based on user input or in-app content.

Material provides a static baseline color scheme including default color assignments and mappings.

<!-- m3-spec:cell {"share":2} -->

![Email UI in blue baseline scheme, shown in dark and light theme.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm4ad7ppb-2.png?alt=media>) — 1352×1088, `just m3-spec-images styles/color/choosing-a-scheme` → `.m3-spec-cache/images/styles/color/choosing-a-scheme/tab-1-1.png`

Colors are static in the baseline color scheme

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

**What you get:**

✓ Accessible colors  
✓ Pre-made baseline color scheme  
✓ Colors that won't break an M2 app  
✓ Ability to easily update to dynamic color in the future

<!-- m3-spec:cell {"share":1} -->

**What you _don't_ get:**

✗ Personalized colors  
✗ Colors that change based on user's wallpaper or in-app content  
✗ User-controlled contrast settings

<!-- /m3-spec:row -->

#### **Use static (baseline) color if**

- You're not ready to implement dynamic color (though it'll be easy to switch when you are)
- Your product is migrating from M2 and you want to get M3 features without breaking your app
- Your product is for enterprise users who wouldn't benefit from personalized color or user-controlled contrast settings
- Your product is built for iOS

**Choosing baseline?** [**Start designing with the baseline colors**](static.md#baseline)

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

### Dynamic color

Dynamic color will automatically create an accessible color scheme based on a specific source color.

Because the UI could end up with any number of different source colors, it's best to initially design it using the baseline color scheme so you can ensure the right color roles are mapped to the right components in your product. You'll use the [Material Theme Builder](https://www.figma.com/community/plugin/1034969338659738588/material-theme-builder) to see how your UI mocks look across a range of source colors and adjust it as-needed.

<!-- m3-spec:cell {"share":2} -->

![Email UI changing from yellow, to red, to green color schemes, shown in light and dark theme.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgm3sandbox%2Fimages%2Flmb3ofmk-dynamic-color-animation.gif?alt=media>) — 1352×1088, `just m3-spec-images styles/color/choosing-a-scheme` → `.m3-spec-cache/images/styles/color/choosing-a-scheme/tab-1-2.gif`

While the actual colors may change, the color role mappings remain the same across dynamic color schemes

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

**What you get:**

✓ Accessible colors  
✓ Personalized colors that change based on a user's wallpaper or in-app content  
✓ Ability to use advanced customizations like chroma fidelity to alter the dynamic color output  
✓ User-controlled contrast settings

<!-- m3-spec:cell {"share":1} -->

**What you _don't_ get:**

✗ Exact same UI colors across all devices

<!-- /m3-spec:row -->

#### **Use dynamic color if**

- You want your product to showcase personalization
- You want the colors to change base on a user's wallpaper or in-app content
- You want your product to offer user-controlled contrast settings
- You aren't sure if you'll need to also use a mix of dynamic and static colors (you can customize your color scheme to include static colors as your work progresses)

**Choosing dynamic color? Next** [**pick a dynamic color source**](dynamic.md#choosing-a-source)
