# Color roles

This is a copy. The official page wins wherever this copy differs. Official page: <https://m3.material.io/styles/color/roles>

Material Design 3 content by Google LLC, from the official pages above, under CC BY 4.0 (<https://creativecommons.org/licenses/by/4.0/>). Modified: converted to Markdown, without the site's chrome, images and baseline content, and with token values from tproc's store at its release ⟨2026-12-17_12-20-16⟩. This project isn't affiliated with, sponsored by or endorsed by Google. Page release 2026-12-17_12-20-16, pulled on 2026-12-30.

There are 26 standard color roles organized into six groups: primary, secondary, tertiary, error, surface, and outline

### What are color roles?

Color roles are like the "numbers" in a paint-by-number canvas. They're the connective tissue between elements of the UI and what color goes where.

- **Color roles are mapped to Material Components**
  You'll use these color roles whether you're using the static [baseline scheme](static.md#baseline) or [dynamic color](dynamic.md#choosing-a-source). If your product contains custom components, they'll need to be properly mapped to this set of color roles.
- **Color roles ensure accessibility**
  The color system is built on [accessible color pairings](system.md#how-the-system-works). These color pairs provide an accessible minimum 3:1 contrast.
- **Color roles are tokenized**
  Roles are implemented in design and code through tokens. A [design token](../../foundations/design-tokens.md#overview) represents a small, reusable design decision that’s part of a design system's visual style.

![Example color swatches for all 45 color roles including Primary, Secondary, Tertiary, Error, Surfaces, Inverse roles, Scrim and Shadow roles.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fly2ms4t2-1.png?alt=media>) — 2048×1290, `just m3-spec-images styles/color/roles` → `.m3-spec-cache/images/styles/color/roles/tab-1-1.png`

Diagram of all Material color roles, including optional add-on roles for surface colors and fixed accent colors

### General concepts

Here are helpful-to-know words you'll see in the names of color roles:

- **Surface** – A role used for backgrounds and large, low-emphasis areas of the screen.
- **Primary, Secondary, Tertiary** – Accent color roles used to emphasize or de-emphasize foreground elements.
- **Container** – Roles used as a fill color for foreground elements like buttons. They should not be used for text or icons.
- **On** – Roles starting with this term indicate a color for text or icons _on top_ of its paired parent color. For example, **on primary** is used for text and icons against the **primary** fill color.
- **Variant** – Roles ending with this term offer a lower emphasis alternative to its non-variant pair. For example, **outline variant** is a less emphasized version of the **outline** color.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Pairing and layering colors

To ensure accessible visual contrast in your app, apply colors only in the intended pairs or layering orders described in the following sections.

Combining colors improperly may break contrast necessary for visual accessibility, particularly when colors are adjusted through [dynamic color](dynamic.md#choosing-a-source) features such as [user-controlled contrast](system.md#how-the-system-works).

<!-- m3-spec:cell {"share":1} -->

![Pair of buttons shown at three different contrast levels. At every level, the text on the button is legible because the color roles are properly applied to the buttons.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fly2msstb-2.png?alt=media>) — 656×866, `just m3-spec-images styles/color/roles` → `.m3-spec-cache/images/styles/color/roles/tab-1-2.png`

**Do**

Pair and layer color roles as intended to ensure expected visual results and accessibility. In this example, the two buttons mapped with (1) **primary**, (2) **on primary**, (3) **secondary container**, and (4) **on secondary container** stay legible as the contrast level changes.

<!-- m3-spec:cell {"share":1} -->

![Pair of buttons shown at 3 different contrast levels. The text on the button becomes illegible because the color roles are improperly applied to the buttons.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fly2mt0z5-3.png?alt=media>) — 656×866, `just m3-spec-images styles/color/roles` → `.m3-spec-cache/images/styles/color/roles/tab-1-3.png`

**Don't**

Improper color mappings can produce unintended visual results and break accessibility. In this example, the two buttons mapped with (1) **primary**, (2) **primary container**, (3) **secondary container**, and (4) **on surface** become illegible as the contrast level changes.

<!-- /m3-spec:row -->

### Accent color roles

Accent color roles include primary, secondary, and tertiary. Assign them to elements in the UI based on importance and needed emphasis. Use caution when changing color roles for visual effect.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

- **Primary roles** are for important actions and elements needing the most emphasis, like a FAB to start a new message.
- **Secondary roles** are for elements that don’t need immediate attention and don’t need emphasis, like the selected state of a navigation icon or a dismissive button.
- **Tertiary roles** are for smaller elements that need special emphasis but don't require immediate attention, such as a badge or notification.

<!-- m3-spec:cell {"share":2} -->

![A mail app showing a mix of primary, secondary, and tertiary accent colors used across the screen.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm7atpmau-04.png?alt=media>) — 1352×1096, `just m3-spec-images styles/color/roles` → `.m3-spec-cache/images/styles/color/roles/tab-1-4.png`

1. Primary colors are used for the most important elements, like a starred message and FAB to start a new message
2. Tertiary colors are used for smaller emphasized elements, like a badge suggesting a follow up
3. Secondary colors are used for less urgent elements, like the background of an inactive star icon and the selection state of an inbox icon

<!-- /m3-spec:row -->

### Primary

Use primary roles for the most prominent components across the UI, such as the FAB, high-emphasis buttons, and active states.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

- **Primary:** High-emphasis fills, texts, and icons against surface
- **On primary:** Text and icons against primary
- **Primary container:** Standout fill color against surface, for key components like FAB
- **On primary container:** Text and icons against primary container

<!-- m3-spec:cell {"share":1} -->

![4 color swatches: primary, on primary, primary container and on primary container.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fly2mtbil-4.png?alt=media>) — 1004×420, `just m3-spec-images styles/color/roles` → `.m3-spec-cache/images/styles/color/roles/tab-1-5.png`

Primary color roles include **primary** and **primary container**, with their respective “On” colors

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Primary color used for filled button, and "on primary" color used for the text within that button.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fly2muo2k-5.png?alt=media>) — 1004×800, `just m3-spec-images styles/color/roles` → `.m3-spec-cache/images/styles/color/roles/tab-1-6.png`

1. On primary
2. Primary

<!-- m3-spec:cell {"share":1} -->

!["Primary container" color used for FAB and "on primary container" color used for the text and icon within.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm2kwfth2-6.png?alt=media>) — 1004×800, `just m3-spec-images styles/color/roles` → `.m3-spec-cache/images/styles/color/roles/tab-1-7.png`

1. On primary container
2. Primary container

<!-- /m3-spec:row -->

### Secondary

Use secondary roles for less prominent components in the UI such as filter chips.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

There are four secondary roles:

- **Secondary:** Less prominent fills, text, and icons against surface
- **On secondary:** Text and icons against secondary
- **Secondary container:** Less prominent fill color against surface, for recessive components like tonal buttons
- **On secondary container:** Text and icons against secondary container

<!-- m3-spec:cell {"share":1} -->

![4 color swatches: secondary, on secondary, secondary container, and on secondary container.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fly2mvccz-7.png?alt=media>) — 1004×420, `just m3-spec-images styles/color/roles` → `.m3-spec-cache/images/styles/color/roles/tab-1-8.png`

Secondary color roles include **secondary** and **secondary container**, with their respective "On" colors

<!-- /m3-spec:row -->

![An icon button using "secondary container" color, and an icon using "on secondary color."](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fly2mvlj0-8.png?alt=media>) — 2048×800, `just m3-spec-images styles/color/roles` → `.m3-spec-cache/images/styles/color/roles/tab-1-9.png`

1. Icon: On secondary container
2. Button: Secondary container

### Tertiary

Use tertiary roles for contrasting accents that balance primary and secondary colors or bring heightened attention to an element such as an input field.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

There are four tertiary roles:

- **Tertiary:** Complementary fills, text, and icons against surface
- **On tertiary:** Text and icons against tertiary
- **Tertiary container:** Complementary container color against surface, for components like input fields
- **On tertiary container:** Text and icons against tertiary container

<!-- m3-spec:cell {"share":1} -->

![4 color swatches: tertiary, on tertiary, tertiary container, and on tertiary container.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fly2mzjt8-9.png?alt=media>) — 1004×420, `just m3-spec-images styles/color/roles` → `.m3-spec-cache/images/styles/color/roles/tab-1-10.png`

Tertiary color roles include **tertiary** and **tertiary container**, with their respective "On" colors

<!-- /m3-spec:row -->

The tertiary color roles can be applied at the designer's discretion. They're intended to support broader color expression.

![A selected element using Tertiary Container as a background color and On Tertiary Container for text.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fly2n0pba-10.png?alt=media>) — 2048×800, `just m3-spec-images styles/color/roles` → `.m3-spec-cache/images/styles/color/roles/tab-1-11.png`

1. On tertiary container
2. Tertiary container

### Error

Use error roles to communicate error states, such as an incorrect password entered into a text field.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

There are four error roles:

- **Error:** Attention-grabbing color against surface for fills, icons, and text, indicating urgency
- **On error:** Text and icons against error
- **Error container:** Attention-grabbing fill color against surface
- **On error container:** Text and icons against error container

Error is an example of a static color (it doesn't change even in dynamic color schemes). Error color roles are made static by default with any dynamic color scheme. They still adapt to light and dark theme.

<!-- m3-spec:cell {"share":1} -->

![4 color swatches: Error, On error, Error container and On error container roles.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fly2n10jv-11.png?alt=media>) — 1004×420, `just m3-spec-images styles/color/roles` → `.m3-spec-cache/images/styles/color/roles/tab-1-12.png`

Error color roles include **error** and **error container** with their respective "On" colors.

<!-- /m3-spec:row -->

### Surface

Use surface roles for more neutral backgrounds, and container colors for components like cards, sheets, and dialogs.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

There are three surface roles:

- **Surface:** Default color for backgrounds
- **On surface:** Text and icons against any **surface** or **surface container** color
- **On surface variant:** Lower-emphasis color for text and icons against any **surface** or **surface container** color

<!-- m3-spec:cell {"share":1} -->

![3 color swatches: Surface, On surface and On surface variant.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fly2n1cbu-12.png?alt=media>) — 1004×524, `just m3-spec-images styles/color/roles` → `.m3-spec-cache/images/styles/color/roles/tab-1-13.png`

**Surface** and **on surface** roles in light theme

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

There are also five surface container roles named based on their level of emphasis:

- **Surface container lowest:** Lowest-emphasis container color
- **Surface container low:** Low-emphasis container color
- **Surface container:** Default container color
- **Surface container high:** High-emphasis container color
- **Surface container highest:** Highest-emphasis container color

**Surface container** is the default role, but the others are especially helpful for creating hierarchy and nested containers in [layouts for expanded screens](../../foundations/layout/breakpoints.md#expanded).

<!-- m3-spec:cell {"share":1} -->

Video: 4 color swatches in light and dark theme: Surface container lowest, Surface container low, Surface container, Surface container high and Surface container highest. — 1004×900, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fly2njabe-GM3-Styles-Color-Color_roles-1-v01.mp4?alt=media>

The five **surface container** roles, shown in light and dark theme

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The most common combination of surface roles uses **surface** for a background area and **surface container** for a navigation area.

Text and icons typically use **on surface** and **on surface variant** on all types of surfaces.

<!-- m3-spec:cell {"share":2} -->

![Email app using Surface for the main background color and Surface Container for the navigation bar background](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fly2n20l4-14.png?alt=media>) — 1352×800, `just m3-spec-images styles/color/roles` → `.m3-spec-cache/images/styles/color/roles/tab-1-14.png`

1. Surface
2. Surface container

<!-- /m3-spec:row -->

All color mappings – but especially surface colors – should remain the same for layout regions across [breakpoints](../../foundations/layout/breakpoints.md). For example, the body area will use the **surface** color and the navigation area will use the **surface container** color on both mobile and tablet.

![Mobile and tablet screens both using Surface for main background and surface container for navigation background.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fly2n2btl-15.png?alt=media>) — 2048×1004, `just m3-spec-images styles/color/roles` → `.m3-spec-cache/images/styles/color/roles/tab-1-15.png`

1. Surface
2. Surface container

Depending on necessary hierarchy, feature area, and design logic, you can use [add-on surface colors](roles.md) in larger window class sizes as long as colors are consistently applied.

Video: Mobile, foldable, and tablet screens showing how the body and navigation regions have the same color roles across window sizes. — 2048×1000, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fly2nit0j-GM3-Styles-Color-Color_roles-2-v01.mp4?alt=media>

In this example, the body and navigation regions have the same color roles across breakpoints (**surface** and **surface container**, respectively) with the addition of other surface container colors at larger sizes.

By default, neutral-colored components such as navigation bars, menus, or dialogs are mapped to specific surface container roles, but these [roles can be remapped](advanced.md#overview) by makers to suit user needs.

![Surface container low applied to an elevated button and card, surface container applied to the top and bottom bar, surface container high applied to the FAB and basic dialog, surface container highest applied to an input label and off switch.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fly2n2wcp-17.png?alt=media>) — 2048×960, `just m3-spec-images styles/color/roles` → `.m3-spec-cache/images/styles/color/roles/tab-1-16.png`

Default surface container roles applied to components:

1. **Surface container low**
2. **Surface container**
3. **Surface container high**
4. **Surface container highest**

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Inverse colors

Inverse roles are applied selectively to components to achieve colors that are the reverse of those in the surrounding UI, creating a contrasting effect.

- **Inverse surface:** Background fills for elements which contrast against surface
- **Inverse on surface:** Text and icons against inverse surface
- **Inverse primary:** Actionable elements, such as text buttons, against inverse surface

<!-- m3-spec:cell {"share":1} -->

![3 color swatches: Inverse surface, inverse on surface and inverse primary roles.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fly2n4uvc-24.png?alt=media>) — 656×600, `just m3-spec-images styles/color/roles` → `.m3-spec-cache/images/styles/color/roles/tab-1-17.png`

**Inverse surface**, **inverse on surface**, and **inverse primary** roles in the color scheme, shown in light theme

<!-- m3-spec:cell {"share":1} -->

![Snackbar component using inverse surface for its background, inverse on surface for its text and inverse primary of its text button, shown in light theme](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fly2n6f78-25.png?alt=media>) — 656×600, `just m3-spec-images styles/color/roles` → `.m3-spec-cache/images/styles/color/roles/tab-1-18.png`

A snackbar which uses:

1. **Inverse surface** for its background
2. **Inverse on surface** for its text
3. **Inverse primary** for its text button

<!-- /m3-spec:row -->

### Outline

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

There are two outline colors to be used against a surface:

- **Outline:** Important boundaries, such as a text field outline
- **Outline variant:** Decorative elements, such as dividers, and when other elements provide 4.5:1 contrast

<!-- m3-spec:cell {"share":1} -->

![2 color swatches: Outline and outline variant](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fly2n6s89-18.png?alt=media>) — 656×600, `just m3-spec-images styles/color/roles` → `.m3-spec-cache/images/styles/color/roles/tab-1-19.png`

**Outline** and **outline variant** roles in the color scheme, shown in light theme

<!-- m3-spec:cell {"share":1} -->

![Diagram comparing used of outline and outline variant.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fly2n7081-19.png?alt=media>) — 656×600, `just m3-spec-images styles/color/roles` → `.m3-spec-cache/images/styles/color/roles/tab-1-20.png`

1. A text field which uses **outline** for its container border
2. A list item which uses **outline variant** for its divider line

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Outline color incorrectly used for dividers](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fly2n7i8q-20_dont.png?alt=media>) — 1004×600, `just m3-spec-images styles/color/roles` → `.m3-spec-cache/images/styles/color/roles/tab-1-21.png`

**Don't**

Don’t use the **outline** color for dividers since they have different contrast requirements. Instead, use **outline variant**.

<!-- m3-spec:cell {"share":1} -->

![Outline color incorrectly used for cards.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fly2n7yd0-21_dont.png?alt=media>) — 1004×600, `just m3-spec-images styles/color/roles` → `.m3-spec-cache/images/styles/color/roles/tab-1-22.png`

**Don't**

Don’t use the **outline** color for components that contain multiple elements, such as cards. Instead, use **outline variant**.

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Outline variant color incorrectly used for input and filter chips.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm38uvq2h-23_dont.png?alt=media>) — 1004×600, `just m3-spec-images styles/color/roles` → `.m3-spec-cache/images/styles/color/roles/tab-1-23.png`

**Don't**

Don’t use the **outline variant** color to create visual hierarchy or define the visual boundary of targets. Instead, use the **outline** color or another color providing 3:1 contrast with the surface color.

<!-- m3-spec:cell {"share":1} -->

![Outline variant incorrectly color used for chips.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm4iofvjf-23_caution.png?alt=media>) — 1004×600, `just m3-spec-images styles/color/roles` → `.m3-spec-cache/images/styles/color/roles/tab-1-24.png`

**Caution**

The **outline variant** color can be used for the border of targets like chips and buttons, provided that those targets contain elements inside them that provide visual contrast. In this example of chips and buttons, the icons and text inside the targets meet 4.5:1 contrast.

<!-- /m3-spec:row -->

### Add-on color roles

Most products won't need to use these add-on color roles. However, some products require the greater flexibility and control that add-on roles provide. If you aren't sure whether your product should use the add-on roles, it probably shouldn't and you can ignore them.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Fixed accent colors

**Primary fixed, secondary fixed,** and **tertiary fixed** are fill colors used against surface. These colors maintain the same tone in light and dark themes, as opposed to regular container colors, which change in tone between these themes. The fixed color role may be used instead of the equivalent container role in situations where such fixed behavior is desired.

The **primary fixed dim**, **secondary fixed dim**, and **tertiary fixed dim** roles provide a stronger, more emphasized tone relative to the equivalent fixed color. They may be used where a deeper color but the same fixed behavior is desired.

<!-- m3-spec:cell {"share":2} -->

![6 color swatches: Primary, secondary and tertiary fixed swatches, along with their darker Dim counterparts, shown in both light and dark theme.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fly2n8qum-26.png?alt=media>) — 1352×640, `just m3-spec-images styles/color/roles` → `.m3-spec-cache/images/styles/color/roles/tab-1-25.png`

**Fixed** and **fixed dim** color roles for the **primary**, **secondary**, and **tertiary** color groups, shown in both light and dark themes. Note how the colors stay the same between themes.

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![FAB in light and dark theme, using the primary fixed role for its container fill color.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fly2n922v-27.png?alt=media>) — 1004×680, `just m3-spec-images styles/color/roles` → `.m3-spec-cache/images/styles/color/roles/tab-1-26.png`

A FAB which uses **primary fixed** (1) for its container fill color, shown in light and dark themes. Note how the container color stays the same between themes.

<!-- m3-spec:cell {"share":1} -->

![FAB in light and dark theme, using the primary container role for its container fill color.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fly2n9b76-28.png?alt=media>) — 1004×680, `just m3-spec-images styles/color/roles` → `.m3-spec-cache/images/styles/color/roles/tab-1-27.png`

For comparison, a FAB which uses **primary container** (2) for its container fill color, shown in light and dark themes. Note how the container color changes tone between themes.

<!-- /m3-spec:row -->

![2 email app screens using primary fixed and primary fixed dim.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fly2n9m0g-29.png?alt=media>) — 2048×500, `just m3-spec-images styles/color/roles` → `.m3-spec-cache/images/styles/color/roles/tab-1-28.png`

Examples of fixed and fixed dim colors in use:

1. **Primary fixed** for a FAB container color
2. **Primary fixed dim** for an icon button container

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Permissions screen with Surface used for the background and Primary Fixed incorrectly used for the button fill.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fly2n9vnb-30_dont.png?alt=media>) — 1004×572, `just m3-spec-images styles/color/roles` → `.m3-spec-cache/images/styles/color/roles/tab-1-29.png`

**Don't**

Fixed colors don't change based on light or dark theme, so they're likely to cause contrast issues. Avoid using them where contrast is necessary.

<!-- m3-spec:cell {"share":1} -->

![Permissions screen with Surface used for the background and Primary correctly used for the button fill.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fly2na1i9-31_do.png?alt=media>) — 1004×572, `just m3-spec-images styles/color/roles` → `.m3-spec-cache/images/styles/color/roles/tab-1-30.png`

**Do**

Use **primary**, **secondary**, and **tertiary** roles for accent colors where contrast is needed

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### On fixed accent colors

**On fixed** colors are used for text and icons which sit on top of the corresponding Fixed color. For example, **on** **primary fixed** is used for text and icons against the **primary fixed** color. The same usage applies for the equivalent secondary and tertiary colors.

**On fixed variant** colors are used for text and icons needing lower emphasis against the corresponding fixed color. For example, **on primary fixed variant** is used for low emphasis text and icons against the **primary fixed** color. The same usage applies for the equivalent secondary and tertiary colors.

<!-- m3-spec:cell {"share":2} -->

![6 color swatches for on fixed and on fixed variant](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fly2nacto-32.png?alt=media>) — 1352×656, `just m3-spec-images styles/color/roles` → `.m3-spec-cache/images/styles/color/roles/tab-1-31.png`

**On fixed** and **on fixed variant** color roles for the **primary**, **secondary**, and **tertiary** accent groups, shown in both light and dark themes

<!-- /m3-spec:row -->

![Banner in a news app using on primary fixed variant and on primary fixed](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fly2nappf-33.png?alt=media>) — 2048×600, `just m3-spec-images styles/color/roles` → `.m3-spec-cache/images/styles/color/roles/tab-1-32.png`

A customized banner which uses **on primary fixed variant** (1) for its deemphasized text and (2) **on primary fixed** for its emphasized text

#### Bright and dim surface roles

There are two add-on surface roles:

- **Surface dim:** Dimmest surface color in light and dark themes
- **Surface bright:** Brightest surface color in light and dark themes

![3 color swatches: Surface dim, surface, and surface bright](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fly2nb208-34.png?alt=media>) — 2048×600, `just m3-spec-images styles/color/roles` → `.m3-spec-cache/images/styles/color/roles/tab-1-33.png`

**Surface dim**, **surface**, and **surface bright** in light theme

![3 color swatches: Surface dim, surface, and surface bright](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fly2nbbzl-35.png?alt=media>) — 2048×600, `just m3-spec-images styles/color/roles` → `.m3-spec-cache/images/styles/color/roles/tab-1-34.png`

**Surface dim**, **surface**, and **surface bright** in dark theme

While the default **surface** color automatically inverts between light and dark themes (it’s a light color in light theme and it flips to a dark color in dark theme), the **surface bright** and **surface dim** colors invert in a slightly different way. More precisely, they keep their relative brightness across both light and dark theme.

For example, in an interface using the default **surface** role, the mapped area is the brightest in light theme and the dimmest in dark theme. In an interface using the **surface bright** role, the mapped area is the brightest in both light and dark theme.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![UI with surface role applied to the body area and surface container applied to the navigation area, shown in light theme.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fly2nf2l7-36.png?alt=media>) — 1004×1004, `just m3-spec-images styles/color/roles` → `.m3-spec-cache/images/styles/color/roles/tab-1-35.png`

Light theme

1. **Surface**
2. **Surface container**

<!-- m3-spec:cell {"share":1} -->

![UI with surface role applied to the body area and surface container applied to the navigation area, shown in dark theme.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fly2nfaia-37.png?alt=media>) — 1004×1004, `just m3-spec-images styles/color/roles` → `.m3-spec-cache/images/styles/color/roles/tab-1-36.png`

Dark theme

1. **Surface**
2. **Surface container**

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![UI with surface bright role applied to the body area and surface container applied to the navigation area, shown in light theme.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fly2nfhyc-38.png?alt=media>) — 1004×1004, `just m3-spec-images styles/color/roles` → `.m3-spec-cache/images/styles/color/roles/tab-1-37.png`

Light theme

1. **Surface bright**
2. **Surface container**

<!-- m3-spec:cell {"share":1} -->

![UI with surface bright role applied to the body area and surface container applied to the navigation area, shown in dark theme.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fly2nep5x-39.png?alt=media>) — 1004×1004, `just m3-spec-images styles/color/roles` → `.m3-spec-cache/images/styles/color/roles/tab-1-38.png`

Dark theme

1. **Surface bright**
2. **Surface container**

<!-- /m3-spec:row -->

![Large screen chat UI. The surface dim role is applied to the left navigation rail and the surface bright role is applied to the chat window.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fly2nfqah-40.png?alt=media>) — 4096×1720, `just m3-spec-images styles/color/roles` → `.m3-spec-cache/images/styles/color/roles/tab-1-39.png`

1. Navigation rail with **surface dim** background
2. Chat window with **surface bright** background
