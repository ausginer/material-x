# Usability

This is a copy. The official page wins wherever this copy differs. Official pages:

- Overview: <https://m3.material.io/foundations/usability/overview>
- Applying M3 Expressive: <https://m3.material.io/foundations/usability/applying-m3-expressive>

Material Design 3 content by Google LLC, from the official pages above, under CC BY 4.0 (<https://creativecommons.org/licenses/by/4.0/>). Modified: converted to Markdown, without the site's chrome, images and baseline content, and with token values from tproc's store at its release ⟨2026-12-17_12-20-16⟩. This project isn't affiliated with, sponsored by or endorsed by Google. Page release 2026-12-17_12-20-16, pulled on 2026-12-30.

Usability focuses on making products intuitive and easy to understand for everyone

## Overview

### Key takeaways

- Emphasize key actions to create effective visual hierarchy
- Leverage [expressive design tactics](https://m3.material.io/blog/building-with-m3-expressive#what-rsquo-s-in-the-update) to improve usability
- Don't overwhelm the user with too much visual information
- Test and iterate to validate designs

Usability helps create digital products that are easy to use and engaging. By leveraging M3 Expressive [design tactics](https://m3.material.io/blog/building-with-m3-expressive#what-rsquo-s-in-the-update) like containment, size, shape, color, and typography, designers can guide users through experiences and emphasize key actions to create intuitive, usable products.

![](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmejie2v2-Hero%20image.png?alt=media>) — size not given, `just m3-spec-images foundations/usability` → `.m3-spec-cache/images/foundations/usability/overview-1.png`

### What is usability?

The [Nielsen Norman Group](https://www.nngroup.com/articles/usability-101-introduction-to-usability/) defines usability by how effectively users interact with a product through five aspects:

| Aspect | Definition |
| --- | --- |
| Efficiency | Users can efficiently complete tasks and goals |
| Errors | Proper design reduces the likelihood of mistakes, and users can easily correct any errors that do occur |
| Learnability | New users learn to use the product and complete tasks easily, even if it’s the first time they’re using it |
| Memorability | When users come back to a product, they remember how to use it |
| Satisfaction | Users are satisfied with the designed experience |

#### How is usability different from accessibility?

**Accessibility** focuses on making products accessible for people with disabilities. Accessible experiences are perceivable, operable, understandable and robust, and support people who use assistive technology. [More on accessibility](overview.md#principles)

**Usability** focuses on making products intuitive and easy to understand for everyone.

### Usability design tactics

There are many ways to design for usability; not all design tactics need to be combined at the same time. An effective combination of design tactics can:

- Make a product easily understood, learnable, and memorable
- Help people quickly identify what do to next
- Minimize distractions to focus on the task

Start by creating a strong visual hierarchy to emphasize important information by using color, size, spacing, placement, containment, and other [tactics](https://m3.material.io/blog/building-with-m3-expressive#what-rsquo-s-in-the-update). Then add unique emphasis to celebrate success or progress, by adding illustrations, scale, shapes, and shape morph.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Color & color contrast

Use eye-catching primary and secondary colors to create hierarchy and emphasize key actions. Instead of similar colors, try using contrasting colors, like purple and green. Colors should always follow [basic accessibility guidelines](designing.md#color-contrast).

Tip: Material Design’s dynamic [color roles](../styles/color/roles.md) automatically create color palettes with proper emphasis and accessible contrast ratios.

More on [Color](../styles/color/system.md#overview) & [color contrast](designing.md#color-contrast)

<!-- m3-spec:cell {"share":1} -->

![Light purple, dark purple, yellow and dark green colors on a light purple background](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmejighrd-Contrast.png?alt=media>) — size not given, `just m3-spec-images foundations/usability` → `.m3-spec-cache/images/foundations/usability/overview-2.png`

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Containment & grouping content

Group related elements in subtle containers to make them easier to understand. Break content into manageable sections using containment, [spacing](layout/grids-spacing.md#spacing), and headings.

<!-- m3-spec:cell {"share":1} -->

![Four different rectangular shapes with round or rounded corners](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmejiivyt-Visual%20Hierarchy.png?alt=media>) — size not given, `just m3-spec-images foundations/usability` → `.m3-spec-cache/images/foundations/usability/overview-3.png`

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### [Motion](../styles/motion/overview.md#how-it-works)

Motion emphasizes key moments or unique experiences. However, use it sparingly since motion can be distracting.

<!-- m3-spec:cell {"share":1} -->

Video: The flower expands and contracts — size not given, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmhjgvjyu-GM3_Usability_Aura%20app%20Flower%20only_IA_v01.mp4?alt=media>

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Shape & shape morph

The [Material shape library](../styles/shape.md#overview--principles) has 35 shapes to apply to designs. Shapes are often used to mask imagery or fill empty space.

Shape:

- Adds emphasis and delight
- Guides focus
- Differentiates containers, buttons and animations
- Signals interaction
- Sets emotional tone

Every shape can morph into another in the set. Shape morph is also applied when interacting with components like [buttons](../components/buttons.md#specs). Shape morph:

- Communicates interaction states, like selected, tap, swipe, scroll, release, long press
- Emphasize actions in progress

More on [shape](../styles/shape.md#overview--principles) & [shape morph](../styles/shape.md#shape-morph)

<!-- m3-spec:cell {"share":1} -->

![Five shapes from the Material Shape set](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmejiksvb-Shape.png?alt=media>) — size not given, `just m3-spec-images foundations/usability` → `.m3-spec-cache/images/foundations/usability/overview-4.png`

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Size

The size and scale of elements shows their level of importance. The most important action or the main call to action (CTA) should be the largest element.

Using larger sizes for key actions dramatically increases usability and makes products more efficient. Users are satisfied, they make fewer errors, and find the products to be more learnable.

<!-- m3-spec:cell {"share":1} -->

![Small, medium, and large soft burst](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmejimbjk-Size.png?alt=media>) — size not given, `just m3-spec-images foundations/usability` → `.m3-spec-cache/images/foundations/usability/overview-5.png`

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Typography

Type can separate different hierarchies of information. More important information might use one font and less important or supplemental content might use another.

- The largest, most legible text on the screen could signal a primary action
- Smaller text signals secondary or tertiary action
- Group similar content by using the same font style

[More on typography](../styles/typography.md#overview)

<!-- m3-spec:cell {"share":1} -->

![Different weights and width of letters](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmejin9xv-Typography.png?alt=media>) — size not given, `just m3-spec-images foundations/usability` → `.m3-spec-cache/images/foundations/usability/overview-6.png`

<!-- /m3-spec:row -->

### Design based on primary goals

Primary goals are the main tasks to use a product successfully, like starting a process or making decisions, so they need the strongest emphasis. Secondary and tertiary goals add to the experience of the product but aren’t required, like viewing statuses or settings. Identify primary, secondary, and tertiary goals by considering product needs and user satisfaction.

To guide people to the primary goal while ensuring that other goals are still discoverable, try:

- Creating a strong visual hierarchy with size, color, and other design tactics
- Simplifying to one primary task on each page, leveraging empty space to focus attention
- Making core actions recognizable and easily reachable, like using large buttons for the most frequent actions
- Designing a harmonious experience that is aesthetically pleasing and easy to understand
- Not using too many expressive tactics at the same time as they can be distracting

### Iterate

Test, iterate, and gather feedback early and often from a range of users and contexts to validate design choices and minimize errors. User testing offers valuable insights into how users perceive and interact with the usability of the product experience.

## Applying M3 Expressive

### Aura: An example app showcasing usability with M3 Expressive

![Four key screens of the breathing app.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmhjgyvci-Core%20Flow.png?alt=media>) — size not given, `just m3-spec-images foundations/usability` → `.m3-spec-cache/images/foundations/usability/applying-m3-expressive-1.png`

The four goals in the Aura breathing app:

1. Start a breathing session
2. Experience and complete a breathing session
3. View the breathing session results
4. Check progress towards personal goals

Aura is a conceptual breathing app that illustrates how [Material 3 (M3) Expressive design tactics](https://m3.material.io/blog/building-with-m3-expressive#what-rsquo-s-in-the-update) can make an app more usable and draw the user’s attention to the most important actions. It’s used with a smart watch to measure heart rate. It was created based on the [eye tracking and focus group research](https://design.google/library/expressive-material-design-google-research) that played a key role in the creation of M3 Expressive. Research showed that participants were able to spot key UI elements up to **four times faster** in the M3 Expressive designs compared to other designs.

Examples include:

- Using scale, color, and containment to guide people to start a breathing session
- Using shape, color, and empty space to guide people to breathe slowly and with intention
- Minimizing cognitive load by using empty space and fewer actions, so people can stay focused on their breath
- Balancing primary tasks with supportive data to show progress and impact of a session

### Example 1: Start a breathing session

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Starting the session is the primary goal when opening the app. Size, placement, color, and contrast guide the user to the **Start breathing** button. The button’s large size and low placement makes it easy to reach when holding a phone.

The **settings** use a secondary color to draw attention, but they’re not as emphasized as the button.

The **daily message** is the least emphasized, but uses large containment and type to draw attention.

Expressive components used:

- [Extra large button](../components/buttons.md#overview)
- [Button groups](../components/button-groups.md#overview)
- [Switch](../components/switch.md#overview)
- [Navigation bar](../components/navigation-bar.md#overview)

<!-- m3-spec:cell {"share":1} -->

![3 elements of the landing page of a breathing app.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmejir1iw-Visual%20Hierarchy%20(1).png?alt=media>) — size not given, `just m3-spec-images foundations/usability` → `.m3-spec-cache/images/foundations/usability/applying-m3-expressive-2.png`

App elements in order of emphasis:

1. The **Start breathing** button is the primary goal of the app
2. Breathing session settings
3. Daily welcome message

<!-- /m3-spec:row -->

#### Usability design tactics

| Color & contrast | The prominent dark purple **Start breathing** button (1) on a soft light purple background uses [Material primary color roles](../styles/color/roles.md) to create high contrast, making the button easy to find and remember. |
| --- | --- |
| Hierarchy | The main goal is to tap the large **Start breathing** button (1). The daily message (3) and settings (2) are in lighter colors and in subtle containers because they are supportive actions, but not required. |
| Placement | The button (1) is close to the bottom so it’s easy to reach. It’s the final, most prominent element in the vertical flow, naturally guiding the eye down the screen without competing with other content. |
| Shape | The rounded button form reinforces it as a distinct, touchable control. |
| Size | The button (1) is extra large to make it the most emphasized element on the screen. |
| Spacing | Generous spacing separates the button (1) from the message (3) and settings (2). |
| Typography | The button (1) has larger text to emphasize the primary action. |
| Visual harmony & hierarchy | The daily message is placed at the top in a soft blue container with medium sized text, setting a reflective tone without drawing too much focus.<br>The hierarchy guides the user from the daily message (3) to settings (2) and finally to the **Start breathing** button (1). |

### Example 2: Breathing session (inhale & exhale)

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The guided breathing exercise is the [hero moment](https://m3.material.io/blog/building-with-m3-expressive). A large central flower expands and contracts, serving as the visual guide for each breath, while a countdown shows remaining seconds for inhaling, exhaling, and holding the breath.

The **pause** and **stop** buttons are less prominent than the flower to encourage people to focus on the session. The buttons are placed at the bottom so they’re easy to reach.

Expressive components and styles used:

- [Large buttons](../components/buttons.md#overview) in a [button group](../components/button-groups.md#overview)
- [Material shape library](../styles/shape.md#overview--principles) (“flower” and “sunny”)
- [Emphasized typography](../styles/typography.md#type-scale--tokens)

<!-- m3-spec:cell {"share":1} -->

Video: A flower shape getting larger as a user inhales, and smaller as they exhale. — size not given, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmhjh7by4-GM3_Usability_Aura%20app_Hold%20included_IA_v02.mp4?alt=media>

The flower’s shape, size, and movement guide the user to inhale, exhale, and hold the breath.

<!-- /m3-spec:row -->

#### Usability design tactics

| Color & contrast | The vibrant yellow appears when inhaling to contrast the soft purple background and be obvious. |
| --- | --- |
| Motion | The flower expands and contracts to guide the pace of the breath. The motion uses[Material Spring Motion Tokens](https://figma.com/community/plugin/1397759704974764283/material-motion). |
| Placement | The **pause** and **stop** buttons are at the bottom, spaced away from the flower, but easy to reach. The navigation bar hides during the breathing journey. |
| Shape | The flower uses the “flower” and “sunny” [Material shapes](../styles/shape.md#overview--principles) to draw attention and clearly stand apart from the simple **pause** and **stop** buttons. |
| Size | The size of the animating, breathing flower dominates the screen to draw attention. |
| Typography | The countdown numbers are very large in comparison to the **inhale**, **hold**, and **exhale** text to focus attention on the exercise. This provides strong visual contrast, while still keeping the instructions associated with the countdown. |

### Example 3: Breathing report

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The breathing report comes after the breathing exercise. It’s the secondary goal in the app, not the primary hero moment, so it uses fewer design tactics to reduce cognitive load.

It draws attention to each data point on the page using shapes and decreasing size. The button is less emphasized than the **Start breathing** button on the landing page.

Expressive components and elements used:

- [Medium button](../components/buttons.md#overview)
- [Material shape library](../styles/shape.md#overview--principles)
- [Emphasized typography](../styles/typography.md#type-scale--tokens)

<!-- m3-spec:cell {"share":1} -->

![The breathing report provides data (total breaths taken, exercise duration, heart rate/beats per minute (BPM), and breaths per minute) from the user’s breathing session.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmejiz13p-Breathing%20Report%20Do.png?alt=media>) — size not given, `just m3-spec-images foundations/usability` → `.m3-spec-cache/images/foundations/usability/applying-m3-expressive-3.png`

Shapes and smaller sizes emphasize key information and draw attention down the screen to the **Finish** button

<!-- /m3-spec:row -->

#### Usability design tactics

| Color & contrast | Dark text on the light flower shapes creates a strong contrast, making each metric easy to read at a glance.<br>The solid, dark purple **Finish** button stands out clearly against the light purple background, guiding users to the next step. |
| --- | --- |
| Placement | The metrics are spread out across the screen in a loose cluster, guiding the user from one to the next.<br>The **Finish** button is centered at the bottom so it’s easy to reach. |
| Shape | The metrics are inside Material flower shapes, making achievements stand out. The use of flower shapes make the design look consistent. |
| Size & typography | Key numbers like **18** and **3min** are larger and use emphasized styles, making it easy to scan the most important data. |
| Spacing & grouping | Ample spacing around each metric avoids clutter, while making the layout tide any scannable.<br>Playful Material shapes serve as clear containers, making the grouping feel lively. |

### Example 4: Check progress

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The progress report is a tertiary goal in the app to track statistics and see progress over a monthly view. Since it’s not a primary goal or hero moment, it uses more subtle design tactics to make the app usable and draw more attention.

The key data is dark on a light background to draw attention, while the yellow shapes on the calendar highlight completed sessions.

Expressive components and elements used:

- [App bar](../components/app-bars.md)
- [Progress indicator](../components/progress-indicators.md#overview)
- [Medium button](../components/buttons.md#overview)
- [Navigation bar](../components/navigation-bar.md#overview)
- [Material shape library](../styles/shape.md#overview--principles)
- [Emphasized typography](../styles/typography.md#type-scale--tokens)

<!-- m3-spec:cell {"share":1} -->

![A progress screen shows data in dark primary colors, then statuses in secondary yellow colors in a progress bar and calendar view.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmejj1yj5-Progress%20-%20WIP.png?alt=media>) — size not given, `just m3-spec-images foundations/usability` → `.m3-spec-cache/images/foundations/usability/applying-m3-expressive-4.png`

Large text and colorful completed sessions draw attention to the key progress information

<!-- /m3-spec:row -->

#### Usability design tactics

| Color & contrast | The data uses the **primary** role to be darker than all other elements and draw attention.<br>The yellow accents on the daily goal bar and calendar use the **secondary** roles to highlight progress. |
| --- | --- |
| Grouping & spacing | The metrics (days, breaths, and minutes) are grouped together. The equal vertical spacing between elements makes it easy to scan data. |
| Shape | The rounded Material flower shape on the highlighted days in the calendar makes data more expressive.<br>The flower shapes remind the user of the breathing exercise visualization. |
| Size | Custom-scaled numbers for key statistics such as days, breaths, and minutes are large enough to scan, but they don’t dominate the screen. |

### Testing & iteration improves the experience

By testing the experience with users, it’s easy to identify usability issues and address them. From version 1 to 2, the design shifts from cluttered to calm and simplified.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![A button to start breathing followed by loosely-grouped settings for duration, sound, and haptics, all with their own styles.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmejj3nr8-Home%20Caution%20Uglyfied.png?alt=media>) — size not given, `just m3-spec-images foundations/usability` → `.m3-spec-cache/images/foundations/usability/applying-m3-expressive-5.png`

Version 1: No containment, similar sizes, and inconsistent colors

<!-- m3-spec:cell {"share":1} -->

![A list of settings consistently styled followed by an extra large button to start breathing.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmejj4ua6-Home%20Right.png?alt=media>) — size not given, `just m3-spec-images foundations/usability` → `.m3-spec-cache/images/foundations/usability/applying-m3-expressive-6.png`

Version 2: Neatly grouped settings, an extra large button, and consistent secondary color usage

<!-- /m3-spec:row -->

Version 1 loaded the screen with settings for duration, sound, and haptics all fighting for attention, creating unnecessary complexity. In Version 2, these options are neatly grouped as list items above the main action. The focus stays on starting the breathing session.

By carefully using hierarchy, containment, shape, and color, the final design is easier to follow and more intuitive. Exploring different design refinements can result in an experience that feels intuitive and easy for the user to follow.

### Best practices for applying usability design tactics

#### Use clear scale and placement

Avoid crowding the screen with too many large or equally prominent elements. Scale and placement create a clear focal point.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![The aura app home page with similar-sized elements competing for attention.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmejj6t5h-Home%20Caution%20Uglyfied%20Deux.png?alt=media>) — size not given, `just m3-spec-images foundations/usability` → `.m3-spec-cache/images/foundations/usability/applying-m3-expressive-7.png`

**Before**

- All the elements were large and competed for attention
- The visual hierarchy was unclear
- The settings weren’t grouped together

<!-- m3-spec:cell {"share":1} -->

![The aura app home page with a clear visual hierarchy and appropriate emphasis per element.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmejj8ce1-Frame%202147228808.png?alt=media>) — size not given, `just m3-spec-images foundations/usability` → `.m3-spec-cache/images/foundations/usability/applying-m3-expressive-8.png`

**After**

- The large **Start breathing** button is a strong visual focal point
- The supporting controls are clear, but less prominent than the **Start breathing** button

<!-- /m3-spec:row -->

#### Reinforce with consistent color roles

Use different color roles for actions and data to create a visual hierarchy that makes it simple for users to identify what they can do.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![3 color roles incorrectly used in the aura app.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmejjaaz6-BEFORE%20Primary%20Secondary%20roles.png?alt=media>) — size not given, `just m3-spec-images foundations/usability` → `.m3-spec-cache/images/foundations/usability/applying-m3-expressive-9.png`

**Before**

- The same color roles, primary (1, 2) and primary container (3), are used for all actions and data

<!-- m3-spec:cell {"share":1} -->

![3 color roles used in the aura app.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmejjb7xf-AFTER%20Primary%20Secondary%20roles.png?alt=media>) — size not given, `just m3-spec-images foundations/usability` → `.m3-spec-cache/images/foundations/usability/applying-m3-expressive-10.png`

**After**

- The primary color role (1) makes the button clear and prominent
- The secondary color on selected settings (2) and secondary container color on the dates (3) contrast with the background and primary colors

<!-- /m3-spec:row -->

#### Create calm, balanced layouts

Use uniform shapes and sizes. Add space between shapes and data to make it simple to compare data. Create gentle visual rhythm by aligning elements in a consistent flow to support a serene, focused experience.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Breathing report statistics in containers that overlap each other.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmejjcz6i-Breathing%20Report%20Caution.png?alt=media>) — size not given, `just m3-spec-images foundations/usability` → `.m3-spec-cache/images/foundations/usability/applying-m3-expressive-11.png`

**Before**

- The shapes have different forms and sizes
- The shapes overlap

<!-- m3-spec:cell {"share":1} -->

![Breathing reports statistics in containers neatly organized on the page.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmejjk8lk-Breathing%20Report%20Do%20(1).png?alt=media>) — size not given, `just m3-spec-images foundations/usability` → `.m3-spec-cache/images/foundations/usability/applying-m3-expressive-12.png`

**After**

- There’s more even spacing between shapes
- The shapes are uniform

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Video: Arrows, countdown numbers and text move along with the purple and yellow flower that opens and compresses. — size not given, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmhjhu4pj-GM3_Usability_Aura%20app%20Caution_IA_v01.mp4?alt=media>

**Caution**

- The text shifts from very condensed (inhale) and expanded (exhale) while the large arrows animate at the same time as the moving flower

<!-- m3-spec:cell {"share":1} -->

Video: The purple and yellow flower expands and contracts, numbers appear for the exhale, hold and inhale — size not given, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmhjhxmxp-GM3_Usability_Aura%20app%20Do_IA_v02.mp4?alt=media>

**Do**

- The text spacing is consistent so the user can focus on the flower’s pulsating and morphing shape guiding the pace of breathing

<!-- /m3-spec:row -->
