# Grids & spacing

This is a copy. The official page wins wherever this copy differs. Official pages:

- Overview: <https://m3.material.io/foundations/layout/grids-spacing/overview>
- Grids: <https://m3.material.io/foundations/layout/grids-spacing/grids>
- Spacing: <https://m3.material.io/foundations/layout/grids-spacing/spacing>
- Density: <https://m3.material.io/foundations/layout/grids-spacing/density>

Material Design 3 content by Google LLC, from the official pages above, under CC BY 4.0 (<https://creativecommons.org/licenses/by/4.0/>). Modified: converted to Markdown, without the site's chrome, images and baseline content, and with token values from tproc's store at its release ⟨2026-12-17_12-20-16⟩. This project isn't affiliated with, sponsored by or endorsed by Google. Page release 2026-12-17_12-20-16, pulled on 2026-12-30.

Grids and spacing organize content and actions for any layout

## Overview

- Grids create a consistent foundation and adapt across [breakpoints](breakpoints.md#overview) (previously window size classes)
- Use spacing to group related information and direct people’s attention to key actions
- Density helps people see and compare more information in data-heavy views

![Mobile and desktop UIs with grid lines.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp4if1f9-01.png?alt=media>) — 2048×1280, `just m3-spec-images foundations/layout/grids-spacing` → `.m3-spec-cache/images/foundations/layout/grids-spacing/overview-1.png`

Layouts in Material are based on a grid that adapts across all screen sizes

### Availability & resources

| Type | Resource | Status |
| --- | --- | --- |
| Design | [M3 Design Kit (Figma)](https://www.figma.com/community/file/1035203688168086460) | Available |
| Design | [Spacing system & tokens](../../styles/spacing.md#overview) | Available |
| Implementation | [Jetpack Compose: Rulers](https://developer.android.com/reference/kotlin/androidx/compose/ui/layout/Ruler) | Available |

### What’s new

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

###### **May 2026**

- How to use grids and rulers to adapt layouts across devices
- Expressive spacing guidelines

<!-- m3-spec:cell {"share":2} -->

![Tablet with content divided into 8 columns. Each pane of content is 4 columns wide.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp4int8e-02.png?alt=media>) — 1004×600, `just m3-spec-images foundations/layout/grids-spacing` → `.m3-spec-cache/images/foundations/layout/grids-spacing/overview-2.png`

As screen size increases, additional columns allow for a richer layout

<!-- /m3-spec:row -->

## Grids

- Layouts in Material are based on a grid that adapts across all [breakpoints](breakpoints.md) (previously window size classes)
- Parts of the layout [scaffold](scaffold.md) like rails and panes are positioned on this grid to create consistent adaptive layouts
- The structure and spacing values used in a grid can add personality to a product’s layout

### How to use grids

#### Start with placing grid columns

Grids adapt across [breakpoints](breakpoints.md). As the size increases, column count, width, and spacing change as well.

![A mockup of grid columns, showing compact, medium/expanded, and large/extra-large breakpoints.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp54500h-03.png?alt=media>) — 2048×824, `just m3-spec-images foundations/layout/grids-spacing` → `.m3-spec-cache/images/foundations/layout/grids-spacing/grids-1.png`

The number and size of columns changes based on breakpoints

When moving between sizes, column count may increase to show more content or controls.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![A course listing on a compact screen, with 4 columns.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp54dby8-04.png?alt=media>) — 1004×600, `just m3-spec-images foundations/layout/grids-spacing` → `.m3-spec-cache/images/foundations/layout/grids-spacing/grids-2.png`

On compact screens, fewer columns are used to create a focused layout

<!-- m3-spec:cell {"share":1} -->

![A course listing on a foldable screen, with 8 columns.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp54ejyh-05.png?alt=media>) — 1004×600, `just m3-spec-images foundations/layout/grids-spacing` → `.m3-spec-cache/images/foundations/layout/grids-spacing/grids-3.png`

As screen size increases, for example when a foldable screen is unfolded, additional columns allow for a richer layout

<!-- /m3-spec:row -->

#### Place bars & rails

Populate regions of the layout [scaffold](scaffold.md) that are closest to the edges of the screen’s usable space first. This may include:

- Bars like the [navigation bar](../../components/navigation-bar.md#overview) and [rail](../../components/navigation-rail.md#overview)
- Components like [toolbars](../../components/toolbars.md#overview) and [app bars](../../components/app-bars.md#overview)

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![A compact screen with a toolbar highlighted.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp55v0r6-06.png?alt=media>) — 1004×600, `just m3-spec-images foundations/layout/grids-spacing` → `.m3-spec-cache/images/foundations/layout/grids-spacing/grids-4.png`

The bar region can contain a toolbar

<!-- m3-spec:cell {"share":1} -->

![A large screen with a leading navigation rail highlighted.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp55w2g9-07.png?alt=media>) — 1004×600, `just m3-spec-images foundations/layout/grids-spacing` → `.m3-spec-cache/images/foundations/layout/grids-spacing/grids-5.png`

The rail region on larger screens usually contains a navigation rail

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Place panes

Next, populate the main region of the screen with panes with content and components, based on available space and structure.

See the [canonical layout examples](canonical-examples.md) for ideas on which panes are appropriate for a product.

<!-- m3-spec:cell {"share":2} -->

![Mobile UI with 1 pane. Foldable UI with 2 panes in a supporting pane layout.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp55yqda-08.png?alt=media>) — 1352×600, `just m3-spec-images foundations/layout/grids-spacing` → `.m3-spec-cache/images/foundations/layout/grids-spacing/grids-6.png`

1. Primary pane
2. Supporting pane

<!-- /m3-spec:row -->

### Rulers & alignment

Rulers are a set of recommended global alignment lines that help create consistent focal points in a product, while keeping content and components consistently aligned.

[How to implement rulers in Compose](https://developer.android.com/reference/kotlin/androidx/compose/ui/layout/Ruler)

![1 compact and 1 desktop UI mapping rulers.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp56n0pg-09.png?alt=media>) — 2048×1280, `just m3-spec-images foundations/layout/grids-spacing` → `.m3-spec-cache/images/foundations/layout/grids-spacing/grids-7.png`

1. Margin
2. Bar or safety region
3. Title
4. Content 1
5. Content 2
6. Content 3
7. Content 4
8. Bar or safety region
9. Rail

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Bar & safety rulers

Bar and safety rulers reserve space for [system UI](https://developer.android.com/training/system-ui) elements like the status bar and gesture navigation.

They ensure actionable content like [app bars](../../components/app-bars.md#overview) aren’t covered by system UI.

<!-- m3-spec:cell {"share":2} -->

![2 mobile UIs showing bar and safety rulers at the top and bottom.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp573btr-10.png?alt=media>) — 1352×600, `just m3-spec-images foundations/layout/grids-spacing` → `.m3-spec-cache/images/foundations/layout/grids-spacing/grids-8.png`

Bar and safety rulers align to the edges of a screen’s usable space, providing a reference for where system UI like the status bar or gesture navigation appear

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Title rulers

The title ruler creates consistency for the screen’s title, aligning the text, icons, and other components in an app bar.

<!-- m3-spec:cell {"share":2} -->

Video: 1 mobile and 1 desktop UI showing title rulers. — 1352×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmxnidymt-Gm3%20-%20Layout%20-%20Grid%20%26%20Spacing%2011%20-%20IA%20-v01.mp4?alt=media>

The title ruler aligns with the title in an app bar

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Content rulers

Use content rulers to align and anchor key content, such as headlines and [carousels](../../components/carousel.md#overview).

- First content ruler: Emphasizes major blocks like hero images, headlines, or primary components
- Secondary rulers: Determine where supplementary text or actions begin

<!-- m3-spec:cell {"share":2} -->

Video: 1 mobile and 1 desktop UI showing content rulers. — 1352×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmxnifjnf-Gm3%20-%20Layout%20-%20Grid%20%26%20Spacing%2012%20-%20IA%20-v02.mp4?alt=media>

Content rulers offer flexible alignment options to help create a consistent layout across a product

<!-- /m3-spec:row -->

Video: Carousel and text resizing to align with content rulers, creating a structured layout. — 2048×1280, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp5778zb-GM3%20-Layout%20-%20Grids%20%20-%20Spacing%20-13%20-%20Ruler%20Hero%20-%20IA%20-%20v02.mp4?alt=media>

Realigning primary components or content to a content ruler can create strong hierarchy and visual rhythm across a product

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Ruler options

Margin rulers come with some wiggle room to determine how tight or loose a product’s content feels on-screen. The standard ruler can be adjusted to the left or right.

Choosing a narrower or wider margin can create or remove negative space, or create expressive moments in a content-forward product.

<!-- m3-spec:cell {"share":2} -->

Video: Mobile UI showing a recipe layout where text margins narrow while the hero photo expands. — 1352×800, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp578joa-GM3%20-Layout%20-%20Grids%20%20-%20Spacing%20-14%20-%20Ruler%20Options%20-%20IA%20-%20v02.mp4?alt=media>

Margin rulers can adjust to create more or less negative space

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Rulers can also be used to create more immersive experiences. For example, a photo grid can take the full width of the screen, while components like [search](../../components/search.md#overview) use wider margins.

<!-- m3-spec:cell {"share":2} -->

![Mobile UI for a photo app showing a full-width image grid and a search bar with wide margins.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp579mwo-15.png?alt=media>) — 1352×800, `just m3-spec-images foundations/layout/grids-spacing` → `.m3-spec-cache/images/foundations/layout/grids-spacing/grids-9.png`

Rulers allow components and media to use different margin widths

<!-- /m3-spec:row -->

## Spacing

- Spacing helps group content, direct attention, and shape the personality of a product
- A denser layout can feel more serious and focused, while a more spacious layout can feel calm and open
- Material’s spacing system can adapt to [breakpoints](breakpoints.md) and density settings. [More on the spacing system](../../styles/spacing.md#overview)

![2 screens: 1 mobile with tight spacing, 1 desktop with wider spacing.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp51ef8p-01.png?alt=media>) — 2048×1280, `just m3-spec-images foundations/layout/grids-spacing` → `.m3-spec-cache/images/foundations/layout/grids-spacing/spacing-1.png`

Desktop layouts can use more generous spacing than mobile layouts

### Spacing to group content

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Grouping connects related elements that share context, such as an image and its caption. Use spacing to visually tie elements together and establish boundaries between unrelated items.

<!-- m3-spec:cell {"share":2} -->

![Photo of dumplings with a caption reading “restaurants in the area”.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp51khdt-02.png?alt=media>) — 1352×600, `just m3-spec-images foundations/layout/grids-spacing` → `.m3-spec-cache/images/foundations/layout/grids-spacing/spacing-2.png`

Placing a caption under an image creates an implicit group

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

**Explicit grouping** uses visual boundaries like outlines, dividers, and shadows to group related elements in an enclosed area.

It can also indicate that an item is interactive, such as:

- List items between dividers
- A card displaying an image and its caption

<!-- m3-spec:cell {"share":2} -->

![A contact grouped in an outlined card with a photo and caption.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp5334mv-03.png?alt=media>) — 1352×652, `just m3-spec-images foundations/layout/grids-spacing` → `.m3-spec-cache/images/foundations/layout/grids-spacing/spacing-3.png`

Outlines define clear boundaries to explicitly group elements

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

**Implicit grouping** uses close proximity and open space (rather than lines and shadows) to group related items.

For example, the items in a carousel are placed close together, with space around the composition to separate them from other content.

<!-- m3-spec:cell {"share":2} -->

![Carousel of food-related photos.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp5346br-04.png?alt=media>) — 1352×614, `just m3-spec-images foundations/layout/grids-spacing` → `.m3-spec-cache/images/foundations/layout/grids-spacing/spacing-4.png`

Close spacing implicitly groups carousel images

<!-- /m3-spec:row -->

### Spacing to direct attention

Use rhythm, similarity, and other grouping principles to distinguish and highlight important elements.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Rhythm

Consistent spacing between related elements or groups makes them easier to navigate with the eye.

<!-- m3-spec:cell {"share":2} -->

![4 art courses in a row of cards with consistent horizontal spacing and different heights.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp53c1l8-05.png?alt=media>) — 1352×600, `just m3-spec-images foundations/layout/grids-spacing` → `.m3-spec-cache/images/foundations/layout/grids-spacing/spacing-5.png`

Cards should maintain consistent horizontal spacing to establish a strong rhythm when their height varies

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Similarity

Similar elements should have the same spacing and sizing in a layout to show they’re related.

Leading elements like thumbnails, avatars, or icons should always be aligned.

<!-- m3-spec:cell {"share":2} -->

![3 shopping basket list items with the same thumbnail sizes and text styles.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp53g651-06.png?alt=media>) — 1352×600, `just m3-spec-images foundations/layout/grids-spacing` → `.m3-spec-cache/images/foundations/layout/grids-spacing/spacing-6.png`

Thumbnails in a shopping basket should use identical sizes and styles to signal that each one represents a product, even if the original photos have different aspect ratios

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Proximity

Place components near each other to create cohesive groups. This helps people understand the relationships between information and actions.

For example, buttons should be close to the content they’re affecting.

<!-- m3-spec:cell {"share":2} -->

![Email message with Reply and Reply all buttons positioned close together.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp71sefu-07.png?alt=media>) — 1352×600, `just m3-spec-images foundations/layout/grids-spacing` → `.m3-spec-cache/images/foundations/layout/grids-spacing/spacing-7.png`

Placing two buttons as a group near content implies they’ll both affect it in similar ways

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Continuity

Place related elements in a container, row, or column to establish a clear group or relationship.

<!-- m3-spec:cell {"share":2} -->

![Clothing product page with a horizontal row of size chips, with 6 selected.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp53i2w6-08.png?alt=media>) — 1352×600, `just m3-spec-images foundations/layout/grids-spacing` → `.m3-spec-cache/images/foundations/layout/grids-spacing/spacing-8.png`

Use a row of chips to signal a single, unified control

<!-- /m3-spec:row -->

### Spacing as expression

Give the most important content, tasks, or actions visual prominence with generous spacing and the brightest surfaces.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Focal points

Consistent placement of key actions and information helps build recognizable focal points across a product.

<!-- m3-spec:cell {"share":2} -->

![2 mobile screens showing carousels with identical layouts and title placement.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp53roq5-09.png?alt=media>) — 1352×600, `just m3-spec-images foundations/layout/grids-spacing` → `.m3-spec-cache/images/foundations/layout/grids-spacing/spacing-9.png`

Carousel images, categories, and titles should appear in a consistent location across pages

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Negative space

Allow negative space to give form and meaning to elements on screen. Framing important actions or content with generous spacing creates emphasis.

<!-- m3-spec:cell {"share":2} -->

![A mobile screen shows generous negative space around carousel images.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp53ttu6-10.png?alt=media>) — 1352×600, `just m3-spec-images foundations/layout/grids-spacing` → `.m3-spec-cache/images/foundations/layout/grids-spacing/spacing-10.png`

Negative space gives shape and emphasis to the course header

<!-- /m3-spec:row -->

## Density

- Information density is the consideration of the amount of information visible on the screen
- The default target size should be at least 48x48 CSS pixels
- People can change density as long as the density controls are accessible
- Apply density thoughtfully; not every layout needs it
- Layout and component scaling (component adaptation or component density) can allow people to scan, view, or compare more information at once

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Video: A website design with a denser arrangement of text and graphics. — 2892×1600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp5c4fqq-m6fec25z-GM3-Components-Density-2-v03.mp4?alt=media>

Information density can change based on context and preference

<!-- m3-spec:cell {"share":1} -->

Video: 5 components scaling with multiple size examples. — 1004×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp5c5sj5-m6fedlg1-GM3-Components-Density-1-v02.mp4?alt=media>

Consider whether components should scale

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

**Information density**

- Information density can be achieved through layout and design decisions without using component scaling
- Some people may not benefit from increased density

<!-- m3-spec:cell {"share":1} -->

**Component scaling**

- Components can adapt and change dimensions to help people scan, view, or compare different amounts of information
- Don't apply component scaling by default if it would result in a target below 48x48 CSS pixels

<!-- /m3-spec:row -->

Video: An email app with “Appearance settings” open to change information density between cozy, comfortable, and compact. — 2892×1600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp5but2k-m6feg3jn-GM3-Components-Density-3-v02.mp4?alt=media>

Information density and component scaling can be used together to provide more information and additional user control

### Information density

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Information density refers to the amount of content (such as text, images, or videos) in a given space.

A layout’s spacing dimensions, including margins, spacers, and padding, can change to increase or decrease its information density. High density layouts are useful when people need to scan, view, or compare a lot of information, such as in a data table. Increasing the layout density of lists, tables, and long forms makes more content available on-screen.

Consider density settings in the context of a device. Although a person may prefer a denser layout for desktop, they may not for mobile. Density shouldn’t automatically change across [breakpoints](breakpoints.md) or orientation unless a person changes it.

<!-- m3-spec:cell {"share":2} -->

![2 layouts: 1 with low density and 1 with high density.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp5bjd4j-03.png?alt=media>) — 1352×838, `just m3-spec-images foundations/layout/grids-spacing` → `.m3-spec-cache/images/foundations/layout/grids-spacing/density-1.png`

**Do**

Consider using higher density information design when people need to scan lots of information

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![News website on desktop displaying a high information density.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp5bh69d-04.png?alt=media>) — 1004×600, `just m3-spec-images foundations/layout/grids-spacing` → `.m3-spec-cache/images/foundations/layout/grids-spacing/density-2.png`

Consider the amount and priority of information on-screen. Higher density can be useful for data-rich products where people expect to scan lots of information quickly. Examples: News, financial portals, dashboards

<!-- m3-spec:cell {"share":1} -->

![News website on desktop displaying a low information density.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp5bi6cs-05.png?alt=media>) — 1004×600, `just m3-spec-images foundations/layout/grids-spacing` → `.m3-spec-cache/images/foundations/layout/grids-spacing/density-3.png`

Lower density can be better for sites prioritizing aesthetics, a focused message, less information, or easier navigation

<!-- /m3-spec:row -->

### Component scaling

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The component density scale controls the internal spacing of individual components.

The density scale is numbered, starting at 0 for a component’s default density. The scale moves to negative numbers (-1, -2, -3) as space decreases, creating higher density.

Higher density is typically applied by decreasing the top and bottom padding or overall height by 4dp.

<!-- m3-spec:cell {"share":2} -->

![3 buttons with densities of 0, -1, -2.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp5b9chq-07.png?alt=media>) — 1352×632, `just m3-spec-images foundations/layout/grids-spacing` → `.m3-spec-cache/images/foundations/layout/grids-spacing/density-4.png`

Apply component density based on the needs and layout of a design

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Center the grouped element within the component container.

Text size shouldn’t change as the container size scales.

<!-- m3-spec:cell {"share":1} -->

![Text field showing 20dp between label and input](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp5b68d4-08.png?alt=media>) — 656×600, `just m3-spec-images foundations/layout/grids-spacing` → `.m3-spec-cache/images/foundations/layout/grids-spacing/density-5.png`

The measurement between the label and input is 20dp

<!-- m3-spec:cell {"share":1} -->

![Parent container showing label above input.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp5b7f5f-09.png?alt=media>) — 656×600, `just m3-spec-images foundations/layout/grids-spacing` → `.m3-spec-cache/images/foundations/layout/grids-spacing/density-6.png`

The label and input are centered within their parent container

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Dropdown menu with high density items and selectable space height of 38dp.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp5b2pqp-10-dont.png?alt=media>) — 1004×600, `just m3-spec-images foundations/layout/grids-spacing` → `.m3-spec-cache/images/foundations/layout/grids-spacing/density-7.png`

**Don't**

Don’t increase density in UIs that involve focused tasks, such as selecting from a menu. It reduces usability by limiting selectable space.

<!-- m3-spec:cell {"share":1} -->

![Single-line snackbar with high density.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp5b47ji-11-dont.png?alt=media>) — 1004×600, `just m3-spec-images foundations/layout/grids-spacing` → `.m3-spec-cache/images/foundations/layout/grids-spacing/density-8.png`

**Don't**

Don't increase the density in components that alert a person of changes, such as snackbars or dialogs

<!-- /m3-spec:row -->

#### Avoid applying component scaling by default

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

People should be able to **opt in** to dense layouts and components.

To ensure density settings can be easily reverted, settings interactions must use default target sizes (48x48 CSS pixels).

Don't scale layouts below 48x48dp by default.

<!-- m3-spec:cell {"share":2} -->

Video: A density menu with large, medium, and small options to customize the screen layout of a table on desktop. — 2048×1038, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmxnic7lk-Gm3%20-%20Layout%20-%20Density%20-%20IA%20-v02.mp4?alt=media>

People can opt in to dense layouts in settings

<!-- /m3-spec:row -->

### Targets

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Dense components can be less accessible because interactive elements are smaller, so use caution when increasing information density.

<!-- m3-spec:cell {"share":2} -->

![Selectable target of only 40dp.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp58kiob-13-caution.png?alt=media>) — 1352×600, `just m3-spec-images foundations/layout/grids-spacing` → `.m3-spec-cache/images/foundations/layout/grids-spacing/density-9.png`

**Caution**

Use caution when applying component scaling where selectable targets will be reduced to less than 48x48dp. Only apply density where it provides a better experience.

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Use caution when applying density to interaction targets. Accessible targets should retain a minimum of 48x48dp, even if the visual element, such as an icon, is smaller.

<!-- m3-spec:cell {"share":1} -->

![Settings button icon is 24x24dp, but has interaction target of 48x48dp.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp58gdij-14.png?alt=media>) — 656×600, `just m3-spec-images foundations/layout/grids-spacing` → `.m3-spec-cache/images/foundations/layout/grids-spacing/density-10.png`

The target should remain 48x48dp, even if the icon is smaller

<!-- m3-spec:cell {"share":1} -->

![Button with height of 36dp and interaction target of 48dp.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp58i79t-15.png?alt=media>) — 656×600, `just m3-spec-images foundations/layout/grids-spacing` → `.m3-spec-cache/images/foundations/layout/grids-spacing/density-11.png`

The interaction target of a common button can be larger, as long as it meets the 48x48dp minimum size

<!-- /m3-spec:row -->

### Pixel density

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Pixel density is the number of pixels per inch. High-density screens have more pixels per inch than low-density ones. Elements with the same pixel dimensions appear larger on low-density screens and smaller on high-density screens.

To calculate pixel density:

Pixel density = Screen width (or height) in pixels / Screen width (or height) in inches

<!-- m3-spec:cell {"share":1} -->

![Magnified UI element showing a high number of pixels in the focus area.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp586kzq-16.png?alt=media>) — 656×600, `just m3-spec-images foundations/layout/grids-spacing` → `.m3-spec-cache/images/foundations/layout/grids-spacing/density-12.png`

High-density elements have more pixels per inch

<!-- m3-spec:cell {"share":1} -->

![Magnified UI element showing a low number of pixels in the focus area.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp587qzn-17.png?alt=media>) — 656×600, `just m3-spec-images foundations/layout/grids-spacing` → `.m3-spec-cache/images/foundations/layout/grids-spacing/density-13.png`

Low-density elements have fewer pixels per inch

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Density-independent pixels

Density-independent pixels, written as dp, are flexible units that scale to have uniform dimensions on any screen. They provide a flexible way to accommodate a design across devices. The Material design system uses density-independent pixels to display elements consistently on screens with different densities.

A dp is equal to one physical pixel on a screen with a density of 160.

To calculate dp:  
dp = (width in pixels \* 160) / screen density

<!-- m3-spec:cell {"share":1} -->

![Screen with grid representing a low number of pixels.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp57upl7-18.png?alt=media>) — 656×600, `just m3-spec-images foundations/layout/grids-spacing` → `.m3-spec-cache/images/foundations/layout/grids-spacing/density-14.png`

Low-density screen displayed with density independence

<!-- m3-spec:cell {"share":1} -->

![Screen with grid representing a high number of pixels.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp57w9fy-19.png?alt=media>) — 656×600, `just m3-spec-images foundations/layout/grids-spacing` → `.m3-spec-cache/images/foundations/layout/grids-spacing/density-15.png`

High-density screen displayed with density independence

<!-- /m3-spec:row -->

| Screen physical width | Screen density | Screen width in pixels | Screen width in dps |
| --- | --- | --- | --- |
| 1.5 in | 120 | 180 px | 240dp |
| 1.5 in | 160 | 240 px | 240dp |
| 1.5 in | 240 | 360 px | 240dp |
