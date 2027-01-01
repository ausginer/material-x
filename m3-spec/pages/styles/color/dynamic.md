# Dynamic color schemes

This is a copy. The official page wins wherever this copy differs. Official pages:

- Choosing a source: <https://m3.material.io/styles/color/dynamic/choosing-a-source>
- User-generated source: <https://m3.material.io/styles/color/dynamic/user-generated-source>
- Content-based source: <https://m3.material.io/styles/color/dynamic/content-based-source>

Material Design 3 content by Google LLC, from the official pages above, under CC BY 4.0 (<https://creativecommons.org/licenses/by/4.0/>). Modified: converted to Markdown, without the site's chrome, images and baseline content, and with token values from tproc's store at its release ⟨2026-12-17_12-20-16⟩. This project isn't affiliated with, sponsored by or endorsed by Google. Page release 2026-12-17_12-20-16, pulled on 2026-12-30.

Dynamic color can change a color palette to match user settings, like wallpapers, or in-product content

## Choosing a source

There are two ways your product can get a source color:

1. **User-generated color** from a user's wallpaper
2. **Content-based color** from in-app content like a music album or book cover

[Learn how dynamic color works](system.md#how-the-system-works)

Both types of dynamic color are accessible and personalized, so deciding which type to use is based on what's most important in the product: content or user preference.

### User-generated color

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Choose a user-generated color source if:

- Your users would benefit from a personalized experience that's tested well
- You want your product to showcase the latest and greatest Material features

[More on user-generated color](dynamic.md#user-generated-source)

<!-- m3-spec:cell {"share":1} -->

![Thumbnail of a floral red wallpaper with a line pointing to an app screen with a red color scheme.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flnc8u840-01.png?alt=media>) — 1004×1208, `just m3-spec-images styles/color/dynamic` → `.m3-spec-cache/images/styles/color/dynamic/choosing-a-source-1.png`

An app colored with a dynamic user-generated scheme sourced from the user's red wallpaper.

<!-- /m3-spec:row -->

### Content-based color

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Choose a content-based color source if:

- Content is front-and-center in your product
- Your team can do a bit of advanced customization
- Content-based color would support usability of specific features like media players
- Content-based color is best used for contained screen elements adjacent to the source image, though the source image is not always visible.

[More on content-based color](dynamic.md#content-based-source)

<!-- m3-spec:cell {"share":1} -->

![A thumbnail of a teal album art with a line pointing to an app screen with a teal color scheme.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgm3sandbox%2Fimages%2Fln4j2i04-02.png?alt=media>) — 1004×1208, `just m3-spec-images styles/color/dynamic` → `.m3-spec-cache/images/styles/color/dynamic/choosing-a-source-2.png`

An app colored with a dynamic content-based scheme sourced from the in-app album art.

<!-- /m3-spec:row -->

### Multiple color sources

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Choose to use multiple color sources if:

- Your product requirements meet multiple criteria above
- You don't mind doing a bit of advanced customization

<!-- m3-spec:cell {"share":1} -->

![Thumbnail of green plants with a line (1) indicating green edit buttons in a photo app. Thumbnail of red wallpaper with a line (2) indicating red share buttons in the same photo app.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgm3sandbox%2Fimages%2Fln4j3qu9-03.png?alt=media>) — 1004×1208, `just m3-spec-images styles/color/dynamic` → `.m3-spec-cache/images/styles/color/dynamic/choosing-a-source-3.png`

An app colored with schemes from multiple sources.

1. Content-based color sourced from the in-app photo
2. User-generated color sourced from the user's wallpaper

<!-- /m3-spec:row -->

## User-generated source

**User-generated color** comes from an Android user's personal wallpaper. The wallpaper is digitally analyzed, a single color is selected as the source color, and tones are chosen and assigned to each color role.

**With a dynamic user-generated color scheme, end-users see**

- Their apps and system UI change to a color pulled from their device wallpaper
- A product that looks personalized

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Mobile screenshot of Google Photos](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm4k2c1o5-4.png?alt=media>) — 656×1230, `just m3-spec-images styles/color/dynamic` → `.m3-spec-cache/images/styles/color/dynamic/user-generated-source-1.png`

Dynamic color in a work app

<!-- m3-spec:cell {"share":1} -->

![Mobile screenshot of Gmail in light theme.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm4k2c5u0-5.png?alt=media>) — 656×1230, `just m3-spec-images styles/color/dynamic` → `.m3-spec-cache/images/styles/color/dynamic/user-generated-source-2.png`

Dynamic color in a work app

<!-- m3-spec:cell {"share":1} -->

![Mobile screenshot of Gmail.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm4k2caip-6.png?alt=media>) — 656×1230, `just m3-spec-images styles/color/dynamic` → `.m3-spec-cache/images/styles/color/dynamic/user-generated-source-3.png`

Dynamic color in a work app

<!-- /m3-spec:row -->

### Design with user-generated color

Because the final colors will be dynamically generated on each user's personal device, **it's more important to understand and apply the system's [color roles](roles.md) in your designs** rather than use a particular hex value.

The easiest way to do this is by using a color scheme generated by the [Material Theme Builder](https://www.figma.com/community/plugin/1034969338659738588/material-theme-builder) and focus on applying the color roles to your designs instead of particular hex values. Then you can use the Material Theme Builder to test how well the design functions across potential user-generated color options.

#### Use Material color roles in new design files

**First, get the color roles by creating a new theme with the Material Theme Builder**

1. Open your Figma file. Select the **Resources** button in the Figma toolbar
2. Find the [Material Theme Builder plugin](https://www.figma.com/community/plugin/1034969338659738588/material-theme-builder) and select **Run**. This will open a plugin dialog showing the default color scheme, including Core colors and Extended colors.
3. Open the plugin's **Settings** (gear icon at lower right of dialog) and select the checkboxes for both **New theme color diagram** and **Generate State Layers**. This will create a handy visualization of your branded color scheme and also generate state layers essential for designing interactions. [Learn more about state layers](../../foundations/interaction/states.md#state-layers)
4. Navigate out of settings
5. Open the Current Theme dropdown at the top of the dialog and select **+ ADD NEW THEME**
6. Give your theme a short name (this name will become the prefix of your color roles in Figma)
7. Select **ADD THEME**
8. With **Custom** selected, select **Primary**. This opens a dialog prompting you to select a custom source color.
9. Enter the Hex value for a color and hit **Apply**. This will generate a full color scheme.
10. With the Current Theme dropdown at the top of the dialog, select your theme
11. Select the frames or components in your file and then hit **Swap** in the bottom right of the dialog. This will automatically update the colors for any M3 Design Kit components.

#### Apply color roles to an existing file or M3 Design Kit components

**First, get the color roles into your file**

1. Copy your preferred scheme's color diagram from your [Material Theme Builder](https://www.figma.com/community/plugin/1034969338659738588/material-theme-builder) file and paste it into your file (this makes the color roles available in the Design panel on the right of the screen as part of your local styles)

**Swap colors in M3 Design Kit components for your preferred colors**

1. Select the **Resources** button in the Figma toolbar.
2. Find the [Material Theme Builder plugin](https://www.figma.com/community/plugin/1034969338659738588/material-theme-builder) and select **Run**. This will open a plugin dialog showing the default color scheme, including Core colors and Extended colors.
3. In the Current Theme dropdown at the top of the dialog, select your color scheme
4. Select the frames or M3 Design Kit components in your file that need a color update and then hit **Swap** in the bottom right of the dialog. This will automatically update their colors from baseline colors to your selected scheme colors

**Then, update any remaining non-color-role-based colors**

1. Manually change any hex values or non-color-role-based color styles by selecting all and looking through the Selection colors in the Design panel on the right of the screen
2. Any colors that don't start with your selected scheme name need to be replaced with a corresponding color role
3. Hover on a non-color-role-based color row in the Design panel and select the **Style** icon (four dots). This opens a selection dialog.
4. Search for your scheme name to see the color roles
5. Select the color-role-based color that most closely matches that color's use case (see [Color roles](roles.md) for more information on what color to use where) and select **Use style** to apply it to the selected objects
6. Repeat until all non-color-role-based colors in the file have been replaced with color roles

#### Try out how your designs will look with dynamic color

1. Select the **Resources** button in the Figma toolbar.
2. Find the [Material Theme Builder plugin](https://www.figma.com/community/plugin/1034969338659738588/material-theme-builder) and select **Run**. This will open a plugin dialog showing the default color scheme, including Core colors and Extended colors.
3. Select Dynamic
4. Add an image, or select the **Shuffle** icon to get a random source color
5. Select the frames or components in your file that you want to see with dynamic color and then hit **Swap** in the bottom right of the dialog. This will automatically update their colors to the user-generated dynamic colors.
6. Repeat with a range of colors to get a sense of how your product will appear across different users' devices

**Need to make adjustments to the scheme? Check out [Advanced customizations](advanced.md#overview)**

### Develop with user-generated color

- [Android Views (MDC-Android) – Color docs](https://github.com/material-components/material-components-android/blob/master/docs/theming/Color.md)

## Content-based source

**Content-based color** comes from in-app content, such as an album thumbnail image, logo, or video preview.

Like user-generated color, the image is digitally analyzed through quantization, a single color selected as the source color, and tones are chosen and assigned to each color role.

With a dynamic content-based color scheme, end-users see:

- The product (and possibly system UI) change to a color corresponding to on-screen imagery
- A product that looks "smart"

![Screenshot of a messaging app on a tablet screen.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Flnoncne7-04.png?alt=media>) — 2048×1200, `just m3-spec-images styles/color/dynamic` → `.m3-spec-cache/images/styles/color/dynamic/content-based-source-1.png`

Messaging app with content-based color

### Resources

| Type | Resource | Status |
| --- | --- | --- |
| Design | [Material Theme Builder](https://www.figma.com/community/plugin/1034969338659738588/material-theme-builder) (Figma plugin) | Available |
| Implementation | [MDC-Android: Content-based dynamic color](https://github.com/material-components/material-components-android/blob/master/docs/theming/Color.md#content-based-dynamic-colors) | Available |

### Design with content-based color

- Apply content color in apps and areas where it can enhance brand identity and convey the GM3 spirit of personalization.
- For example, a music app might derive color from a specific album’s artwork to build upon the personal connection to a music library. For a news feed, content-based color may be applied from a given publication to differentiate brands and help users navigate the platform.
- In-app content provides a color source for any content-based color scheme, and can be applied within a specified area of an app, such as a set of components or a particular screen.
- Use the color tokens and roles built into the [Material Theme Builder.](https://www.figma.com/community/plugin/1034969338659738588/material-theme-builder) Check that the preferred scheme is selected when using the theme builder to create color schemes from images.

Need to make adjustments to the scheme? [Check out advanced customizations](advanced.md#overview)

### Develop with content-based color

- MDC-Android: [Content-based dynamic color](https://github.com/material-components/material-components-android/blob/master/docs/theming/Color.md#content-based-dynamic-colors)
