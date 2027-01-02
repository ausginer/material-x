# Designing

This is a copy. The official page wins wherever this copy differs. Official pages:

- Overview: <https://m3.material.io/foundations/designing/overview>
- Color contrast: <https://m3.material.io/foundations/designing/color-contrast>
- Structure: <https://m3.material.io/foundations/designing/structure>
- Flow: <https://m3.material.io/foundations/designing/flow>
- Elements: <https://m3.material.io/foundations/designing/elements>

Material Design 3 content by Google LLC, from the official pages above, under CC BY 4.0 (<https://creativecommons.org/licenses/by/4.0/>). Modified: converted to Markdown, without the site's chrome, images and baseline content, and with token values from tproc's store at its release ⟨2026-12-17_12-20-16⟩. This project isn't affiliated with, sponsored by or endorsed by Google. Page release 2026-12-17_12-20-16, pulled on 2026-12-30.

Implement intuitive, accessible layouts, considering structure, color, and flow

## Overview

Designing and implementing accessible product experiences involve a range of considerations. The framework Material uses draws on WCAG standards and industry best practices.

The three stages described in these tabs help **translate a visual UI into a text-based, linear user experience that maps to code**. Color and contrast also support accessible navigation.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Accessibility markup

Accessibility markup is an integral part of creating documentation for design specs.

<!-- m3-spec:cell {"share":2} -->

![Diagram of switches showing the Tab key changing the focus to the second switch and Space/Enter corresponding to changing the state of the switch.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwj3q0f4-1.png?alt=media>) — 1352×600, `just m3-spec-images foundations/designing` → `.m3-spec-cache/images/foundations/designing/overview-1.png`

> 1. Switch in the on state with visible focus

> 2. Switch in the off state with visible focus

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Implementing accessibility

By using standard platform controls and semantic HTML (on the web), apps automatically contain the markup and code needed to work well with a platform’s assistive technology. Meeting each platform's accessibility standards and supporting its assistive technology (including shortcuts and structure) gives users an efficient experience.

<!-- m3-spec:cell {"share":1} -->

![A dialog in a UI screen requesting user confirmation to discard calendar event](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwj3qgpa-12.png?alt=media>) — 656×600, `just m3-spec-images foundations/designing` → `.m3-spec-cache/images/foundations/designing/overview-2.png`

**Do**

Use native elements, such as the standard platform dialog

<!-- m3-spec:cell {"share":1} -->

![A banner requesting user confirmation to discard a calendar event](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwj3qva4-13.png?alt=media>) — 656×600, `just m3-spec-images foundations/designing` → `.m3-spec-cache/images/foundations/designing/overview-3.png`

**Don't**

Be wary of using non-standard elements, such as a non-standard platform dialog to perform a standard dialog task. It requires extra testing to work well with assistive technology.

<!-- /m3-spec:row -->

## Color contrast

### Color & contrast

Color and contrast can be used to help users see and interpret your app’s content, interact with the right elements, and understand actions.

Color can help communicate mood, tone, and critical information. Primary, secondary, and accent colors can be selected to support usability. Sufficient color contrast between elements can help users with low vision see and use your app.

![two colors applied to button container and UI surface with contrast that passes 3:1 minimum](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0quwwby-1.png?alt=media>) — 1352×376, `just m3-spec-images foundations/designing` → `.m3-spec-cache/images/foundations/designing/color-contrast-1.png`

#### Contrast ratios

Color contrast is important for users to distinguish various text and non-text elements. Higher contrast makes the imagery easier to see, while low-contrast images may be difficult for some users to differentiate in bright or low light conditions, such as on a very sunny day or at night.

Contrast ratios represent how different one color is from another color, commonly written as 1:1 or 21:1. The greater the difference is between the two numbers in the ratio, the greater the difference in relative luminance between the colors. The contrast ratio between a color and its background ranges from 1-21 based on its luminance (the intensity of light emitted) according to the World Wide Web Consortium (W3C).

**The W3C recommends the following contrasts for body text and image text**

| Text type | Color contrast ratio |
| --- | --- |
| Large text (at 14 pt bold/18 pt regular and up) and graphics | At least 3:1 against the background |
| Small text | At least 4.5:1 against the background |

Disabled states do not need to meet contrast requirements.

#### Clustering elements

Some non-text elements, such as button containers, should meet a contrast ratio of 3:1 between their container color and the color of their background. Consider the following patterns for combining elements and tones, which are grounded in Material's research into contrast and functional changes when elements are combined.

[Learn more about color contrast for accessibility](../styles/color/system.md#how-the-system-works)

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Elements that are clustered with others, such as a group of buttons, require the user to distinguish each one from the group.

These elements benefit from 3:1 contrast between themselves and the background.

<!-- m3-spec:cell {"share":1} -->

![Two colors applied to button container and UI surface with contrast that fails 3:1 minimum.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0qux0kv-2.png?alt=media>) — 656×748, `just m3-spec-images foundations/designing` → `.m3-spec-cache/images/foundations/designing/color-contrast-2.png`

The contrast of the button container color against the background color is less than Material's required contrast of 3:1

<!-- m3-spec:cell {"share":1} -->

![Two colors applied to button container and UI surface with contrast that passes 3:1 minimum.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0qux3pf-3.png?alt=media>) — 656×748, `just m3-spec-images foundations/designing` → `.m3-spec-cache/images/foundations/designing/color-contrast-3.png`

The container color exceeds Material's required minimum contrast of 3:1 against background color

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Elements that stand on their own and apart from other elements on the screen, such as a FAB, are already distinguishable to users because of their prominence. These elements don’t benefit from 3:1 contrast between themselves and the background.

<!-- m3-spec:cell {"share":2} -->

![Two colors applied to the FAB container and UI surface that fail the minimum contrast of 3:1.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0qux82l-4.png?alt=media>) — 1352×436, `just m3-spec-images foundations/designing` → `.m3-spec-cache/images/foundations/designing/color-contrast-4.png`

Standalone components, such as FABs, don’t need to meet Material's minimum contrast of 3:1 between the container and background colors because of their prominence

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

When placing components together in a cluster, use components or types of components that each achieve at least 3:1 contrast between themselves and the background.

<!-- m3-spec:cell {"share":1} -->

![A cluster of three buttons with the same container color that fails the minimum contrast of 3:1 with the UI surface.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwj3vo5t-5.png?alt=media>) — 656×588, `just m3-spec-images foundations/designing` → `.m3-spec-cache/images/foundations/designing/color-contrast-5.png`

Each button's container color has less than Material's required minimum contrast of 3:1 against the UI background, leading to poor contrast support for users with low vision

<!-- m3-spec:cell {"share":1} -->

![A cluster of three buttons with the same container color that passes the minimum contrast of 3:1 with the UI surface.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwj3vxr1-6.png?alt=media>) — 656×588, `just m3-spec-images foundations/designing` → `.m3-spec-cache/images/foundations/designing/color-contrast-6.png`

Each button's container color has contrast of at least 3:1 against the UI background, leading to better contrast support for users with low vision

<!-- /m3-spec:row -->

## Structure

### Hierarchy

When navigation is easy, users understand where they are in your app and what’s important. To emphasize which information is important, multiple visual and textual cues like color, shape, text, and motion add clarity.

#### Types of feedback

Visual feedback (such as labels, colors, and icons) and touch feedback show users what is available in the UI.

#### Navigation

Navigation can have clear task flows with minimal steps, easy-to-locate controls and clear labeling. Focus control, or the ability to control keyboard and reading focus, can be implemented for frequently used tasks.

Every added button, image, and line of text increases the complexity of a UI. **You can simplify how your UI is understood by using:**

- Clearly visible elements
- Sufficient contrast and size
- A clear hierarchy of importance
- Key information that is discernable at a glance

#### Levels of importance

**To convey an item’s relative level of importance:**

- Place important actions at the top or bottom of the screen (reachable with shortcuts)
- Place related items of a similar hierarchy next to each other

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Visual hierarchy

To enable the screen reader to read out content in the intended order, it’s important for designers to collaborate with developers – both for writing out the HTML in the correct order, and understanding how screen readers will interpret designs.

While CSS determines the layout and appearance of a page, screen readers rely on the top-down structure of HTML on any platform (mobile or web). This structure creates a map for the screen reader to follow when reading the content.

<!-- m3-spec:cell {"share":1} -->

![Example of a mobile app using 4 content cards in a 2 by 2 grid. They reading order is top left, to top right, then bottom left, then bottom right.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwj3y443-1.png?alt=media>) — 1004×960, `just m3-spec-images foundations/designing` → `.m3-spec-cache/images/foundations/designing/structure-1.png`

An example of how content hierarchy in a screen can be identified in a logical reading order to optimize for the ways assistive tech, such as screen readers, may interpret information

<!-- /m3-spec:row -->

### Web landmarks and headings

**Define content and UI layout to improve navigation and comprehension.**

Assistive technologies (AT) rely on clear, delineated structures to process page information, navigating primarily through the use of headings and landmarks. Many assistive technologies, such as screen readers, translate a design into a linear experience, which means that many users interact with content in hierarchical, predetermined order. Therefore, thinking through structural decisions in advance can improve the accessibility of a product.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

**For web only**: Landmarks and headings help assistive-technology users orient themselves to a web page and allow for easy navigation and traversal across large sections of a document or page.

By **classifying and labeling sections of a page**, structural information that is conveyed visually through layout design can also be represented in code.

<!-- m3-spec:cell {"share":2} -->

![Diagram of a website, showing different regions and their associated landmarks and headings.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwj3ys8l-2.png?alt=media>) — 1352×800, `just m3-spec-images foundations/designing` → `.m3-spec-cache/images/foundations/designing/structure-2.png`

Example of a page diagram mapping the areas for a UI in order to consider the relative landmarks and headings

<!-- /m3-spec:row -->

#### Identifying landmarks and headings

##### **1. Define landmarks**

Landmarks are large blocks of content that establish the high-level structure of your layout. They're a set of Accessible Rich Internet Applications (ARIA) roles that provide easy access to, and important meaning for, common content areas of a web page.

There are eight landmark roles: **navigation, search, main, banner, complementary, contentinfo, region, and form**.

The eight landmark roles in the W3C ARIA guidelines include:

1. **Navigation**: Contains lists of navigation links (there can be multiple, in which case you should differentiate in label)
2. **Search**: A search field
3. **Main**: The main content area as defined by UX. There should be only one.
4. **Banner**: Typically the header; content repeated from page to page, often contains navigation and toolbars. There should be only one.
5. **Complementary**: A sidebar or aside to main content that can stand alone without the main content
6. **Contentinfo**: Typically the footer; contains information describing the site and its content (for example, copyright). There should be only one.
7. **Region**: Content regions are important content blocks. They can be nested inside the “main” landmark. Regions should be labeled with names that make the purpose of that region clear.
8. **Form**: Takes and stores user info.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

##### **Add accessibility labels**

Add **clear and specific labels** to any landmark roles that appear multiple times (regions or navigation typically). This will help users differentiate information.

Labels should be added to **all regions**, as well as any landmark where a label will enhance meaning. For example, explaining the contents or purpose of a sidebar.

**Don't repeat the landmark role within a label**.

<!-- m3-spec:cell {"share":2} -->

![Diagram labeling two regions with a navigation role with the labels primary and pagination](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwj3z6py-3.png?alt=media>) — 1352×800, `just m3-spec-images foundations/designing` → `.m3-spec-cache/images/foundations/designing/structure-3.png`

This layout has two areas assigned the navigation role. Each landmark should get a unique label to help users tell the difference between elements.

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

##### **2. Define headings**

Assistive technology users often navigate web pages with the help of headings. They create a clear hierarchy to help users navigate and take action.

- Identify headings based on content hierarchy, rather than visual styling
- Headings should not skip a level, for example, don't go from H2 to H4 without using an H3
- Map content on your pages to headings (H1–H6) in sequential order based on the hierarchy of your content
- A single H1 for the page title is recommended

<!-- m3-spec:cell {"share":2} -->

![Diagram labeling different headings](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwj3znk9-4.png?alt=media>) — 1352×800, `just m3-spec-images foundations/designing` → `.m3-spec-cache/images/foundations/designing/structure-4.png`

Example of headings marked up in code

<!-- /m3-spec:row -->

##### **Consider hierarchy in addition to style**

**Ensure that headings correspond with meaningful titles**. If they don't, consider changing the titles in the UI to benefit the experience of all users or adding a label for assistive tech.

Heading levels are informed by the layout's information architecture—the structural hierarchy that’s applied to a set of items. The page’s visual styling does not need to match the heading levels in terms of prominence and visual hierarchy.

### Target sizes

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Material Design’s target guidelines can help users who aren’t able to see the screen, or who have difficulty with small touch targets, to tap elements in your app.

<!-- m3-spec:cell {"share":2} -->

![Target guidelines on buttons for easy accessibility.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwj401i4-2.png?alt=media>) — 1352×600, `just m3-spec-images foundations/designing` → `.m3-spec-cache/images/foundations/designing/structure-5.png`

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Touch and pointer target sizes

Touch targets are the parts of the screen that respond to user input, extending beyond the visual bounds of an element. For example, an icon may appear to be 24 x 24dp, but the padding surrounding it comprises the full 48 x 48dp touch target.

For most platforms, consider making touch targets at least 48 x 48dp. A touch target this size results in a physical size of about 9mm, regardless of screen size. The recommended target size for touchscreen elements is 7-10mm. It may be appropriate to use larger touch targets to accommodate a larger spectrum of users.

Note: iOS recommends 44 x 44dp targets.

<!-- m3-spec:cell {"share":2} -->

![A row of four 24dp icons and one 40dp icon](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0qv75bo-3-3p.png?alt=media>) — 1352×600, `just m3-spec-images foundations/designing` → `.m3-spec-cache/images/foundations/designing/structure-6.png`

Icons: 24dp

Star icon: 40dp

Touch target on both: 48dp

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Pointer targets

Pointer targets are similar to touch targets, but are implemented by motion-tracking pointer devices such as a mouse or a stylus.

Consider making pointer targets minimums 44 x 44dp.

<!-- m3-spec:cell {"share":2} -->

![A row of four icon buttons in the bottom app bar.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0qv7adh-5.png?alt=media>) — 1352×600, `just m3-spec-images foundations/designing` → `.m3-spec-cache/images/foundations/designing/structure-7.png`

Recommended target size for pointers: 44dp

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Target spacing

In most cases, targets separated by 8dp of space or more promote balanced information density and usability.

<!-- m3-spec:cell {"share":2} -->

![Three icons in a row with 48dp touch target size and three icons in a row with 8dp padding between icons.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0qv7efk-6.png?alt=media>) — 1352×600, `just m3-spec-images foundations/designing` → `.m3-spec-cache/images/foundations/designing/structure-8.png`

Two groups of icons showing their overall spacing and the spacing between each other

Touch target size: 48dp

Padding: 8dp

<!-- /m3-spec:row -->

## Flow

### Focus order & key traversal

People should be able to navigate and interact with your app without the use of a traditional mouse or touch screen. To support navigation by keyboard, screen reader, or other assistive technology, goals should be achievable by using **tab**, **arrow**, **and other common navigation keys**.

Simplify your flows by:

- strategically ordering tab stops
- reducing overall page complexity

#### Use defaults

Avoid adding more work for yourself by using **predefined tab ordering,** unless a user journey needs special tailoring. The **default order follows the DOM** (the order of content as it's written in the source code) and **generally flows from left to right**; **top to bottom**. Keyboard navigation (key traversal) may be pre-defined within common components. Use the defaults unless you have a UX pattern or custom component that breaks from the default pattern.

#### Determining user flows

##### **1. Group product use cases**

Group product use cases into primary and secondary user journeys. The priority of your use cases should influence the decisions you make about the priority of user flows.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

##### **2. Define initial focus and component-level focus**

Focus refers to which control is currently the active target of user interactions, such as mouse clicks or keyboard taps. Generally, the **tab** key moves focus between interactive elements.

Define the **initial focus** when a user loads a screen, as well as initial focus for components with multiple interactive elements, like a complex card or a dialog.

<!-- m3-spec:cell {"share":2} -->

![A Google home screen showing the initial focus on the search bar.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0qvgj8o-5.png?alt=media>) — 1352×880, `just m3-spec-images foundations/designing` → `.m3-spec-cache/images/foundations/designing/flow-1.png`

In the case of the Google homepage, even though there are links and buttons above and surrounding the search field on the page, it makes sense to put the user's initial focus on the element that supports the most common user goal

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Focus is particularly important when an element is activated by the user or the user changes context.

For example, when a dialog is triggered, check for the following:

- Focus is set to the dialog component, likely to a specific interactive element within the dialog such as a text input field or edit button
- When the user closes or cancels the dialog, focus returns to the interactive element that initiated the action

<!-- m3-spec:cell {"share":2} -->

![Diagram showing changing points of focus as a user opens and closes a calendar card.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwj43qm4-6.png?alt=media>) — 1352×800, `just m3-spec-images foundations/designing` → `.m3-spec-cache/images/foundations/designing/flow-2.png`

1. Define initial focus and component-level focus

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

##### **3. Define any atypical key traversal through the page and components**

Users should be able to complete the primary and secondary user journeys using tab, arrow keys, and other keyboard shortcuts.

<!-- m3-spec:cell {"share":2} -->

![Card with three interactive elements in the top right corner.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwj441r3-7.png?alt=media>) — 1352×800, `just m3-spec-images foundations/designing` → `.m3-spec-cache/images/foundations/designing/flow-3.png`

Navigating the interactive elements on a card via tab

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

**Tab** typically moves focus between interactive elements and is often used as primary navigation. **Tab +** **Shift** reverses direction.

**Arrow keys** are typically used to navigate within components (for example, moving between cells in a form or traversing items in a menu.)

**Enter** activates a link or button, or sends a form when a form item has focus.

<!-- m3-spec:cell {"share":2} -->

![Diagram showing a group of three sub-elements, with navigation within the group assigned to arrow keys.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwj44h3h-8.png?alt=media>) — 1352×1042, `just m3-spec-images foundations/designing` → `.m3-spec-cache/images/foundations/designing/flow-4.png`

In the case of unique layouts and use cases, it can help to group a collection of interactive elements as one tab stop, and use arrow keys to traverse sub-elements

1. Using Tab navigation to focus group
2. Using arrrow key to traverse sub-elements

<!-- /m3-spec:row -->

### Keyboard shortcuts

Keyboard shortcuts help users access menus and app functions without using a mouse on desktop apps and websites.

#### Requirements

These requirements are important for helping speech users avoid activating multiple shortcuts at once and for keyboard-only users to minimize unwanted actions.

- Keyboard shortcuts should use a combination of two or more keys by default.
- Include a tutorial, list, or help center page of all custom keyboard shortcuts in your product. For example, Cmd+Z (Ctrl+Z) to undo deleting an event in Google Calendar.
- If a keyboard shortcut is activated with a single key, provide users with a way to take at least one of these actions:
  - **(Most preferred)** Remap the shortcut to include one or more non-printable keyboard keys.
  - **(Preferred)** Activate the shortcut only when a relevant component is focused.
  - **(Not preferred, only use as a temporary solution)** Turn off the keyboard shortcut.

## Elements

### Labeling elements

Elements can be defined and labeled to enhance understanding of their function and reduce confusion for those navigating with assistive technology. Add accessibility labels to define roles and indicate decorative elements.

#### Visual elements that need labels

- Interactive icons or buttons with no visible text or not enough context in the text (for example, an edit button with a pencil icon)
- Interactive images
- Visual cues (including progress bars and error handling)
- Meaningful icons (such as status icons)
- Meaningful images (for example, diagrams, substantive photos, and illustrations)

#### Text elements need labels to add additional context

- Generic links (for example, "Learn more")
- Buttons with generic text (for example, "Save" when there are multiple such buttons on a page)

#### Elements that do not need labels

- Non-interactive UI text, as this will be automatically read by the screen reader
- Buttons with sufficient text (for example, "Download image")

#### Do not include the element name in labels

Do not use an element role (for example, button or menu) in your label. This identifier is automatically added when the element is assigned its proper role, typically by a developer.

#### Label language style

This article uses the general term accessibility label to refer to several different types, including ARIA labels and alt tags. When accessibility labels are implemented in code, they'll be translated to the appropriate type for the intended platform. Additionally, the term **role** is used to cover both general component control types and ARIA roles for web apps. [Learn more about writing alt text](content-design/alt-text.md)

#### How to add labels

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

##### **1. Label elements**

[Accessibility labels](content-design/alt-text.md) assist users who cannot rely on a product's visual interface. Thoughtful labels help make the text-based experience as usable as the visual experience. Labels should concisely describe an element's content, purpose and behavior.

<!-- m3-spec:cell {"share":2} -->

![Diagram showing the labels and roles assigned to on-screen icon buttons.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm5r5d64m-9%20(1).png?alt=media>) — 1352×800, `just m3-spec-images foundations/designing` → `.m3-spec-cache/images/foundations/designing/elements-1.png`

Example: The accessibility labels for these icons describe their purpose—NOT what the icon looks like (for example, "magnifying glass")

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

##### **2. Add labels for meaningful images and interactive elements**

Add labels to visuals that convey meaning or enhance content.

**Labels should be concise, descriptive, and convey the content and context of the image.**

This applies to infographics and other instructive images found in support docs.

<!-- m3-spec:cell {"share":1} -->

![A microphone icon with the accessibility label "Voice Search."](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm5r5dvfi-10%20(1).png?alt=media>) — 656×600, `just m3-spec-images foundations/designing` → `.m3-spec-cache/images/foundations/designing/elements-2.png`

**Do**

The label “voice search” describes the user task (search) paired with the input method (voice)

<!-- m3-spec:cell {"share":1} -->

![A microphone icon with the accessibility label "Microphone."](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwj47jj9-11.png?alt=media>) — 656×600, `just m3-spec-images foundations/designing` → `.m3-spec-cache/images/foundations/designing/elements-3.png`

**Don't**

Don't include the element type (button, menu, etc.) in your label. This will automatically be added by assigning the element the proper role.

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

##### **Hiding images**

Decorative icons and images that don't enhance the experience for a visually-impaired user should be annotated as decorative in order to hide them in code.

<!-- m3-spec:cell {"share":2} -->

![Group of icons in a menu collectively described by the accessibility label N/A Hide Images.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm5r5epn6-12.png?alt=media>) — 1352×800, `just m3-spec-images foundations/designing` → `.m3-spec-cache/images/foundations/designing/elements-4.png`

Mark decorative visual elements to "hide"

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":2} -->

##### **3. Assign a role to interactive elements**

ARIA roles apply to web apps and specify how to increase the accessibility of web pages on top of HTML.

- For web, assign ARIA roles for all interactive elements
- For non-web, assign roles based on your design system components (button, slider, menu, etc.)

Assign ARIA roles (web) or component type (mobile) to communicate desired interaction patterns into engineering action. Note that some visual elements may look the same, but are intended to behave differently.

Defining an interactive element's category by assigning it a role helps users of assistive technology establish expectations for how to interact with that element and anticipate what is likely to happen upon interaction.

<!-- m3-spec:cell {"share":1} -->

![Element with the label "Got it button" and the role "Button."](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwkb4332-13.png?alt=media>) — 656×600, `just m3-spec-images foundations/designing` → `.m3-spec-cache/images/foundations/designing/elements-5.png`

**Don't**

Don't include the control type in the label. Screen readers automatically add the control, so you’d be having it repeat (for example, “Got it button button”).

<!-- /m3-spec:row -->
