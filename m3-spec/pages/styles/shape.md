# Shape

This is a copy. The official page wins wherever this copy differs. Official pages:

- Overview & principles: <https://m3.material.io/styles/shape/overview-principles>
- Corner radius scale: <https://m3.material.io/styles/shape/corner-radius-scale>
- Shape morph: <https://m3.material.io/styles/shape/shape-morph>

Material Design 3 content by Google LLC, from the official pages above, under CC BY 4.0 (<https://creativecommons.org/licenses/by/4.0/>). Modified: converted to Markdown, without the site's chrome, images and baseline content, and with token values from tproc's store at its release ⟨2026-12-17_12-20-16⟩. This project isn't affiliated with, sponsored by or endorsed by Google. Page release 2026-12-17_12-20-16, pulled on 2026-12-30.

The M3 shape system includes original shapes, a corner radius scale, and built-in shape morphing

## Overview & principles

- Use abstract shapes thoughtfully to add emphasis and decorative flair
- Leverage Material shapes for built-in shape morphing
- Rectangular shapes are fully rounded in all corners by default
- Individual corners can be adjusted to create asymmetrical rectangular shapes

![Illustration of range of irregular shapes.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0c35amt-1.png?alt=media>) — 2048×1152, `just m3-spec-images styles/shape` → `.m3-spec-cache/images/styles/shape/overview-principles-1.png`

Abstract shapes can help people express themselves

### Availability & resources

| Type | Resource | Status |
| --- | --- | --- |
| Design | [Shape library](http://figma.com/community/file/1035203688168086460/material-3-design-kit) (Figma Design Kit) | Available |
| Implementation | [Jetpack Compose](https://developer.android.com/reference/kotlin/androidx/compose/material3/MaterialShapes) (Shape Library) | Available |
| Implementation | [Android Views (MDC-Android)](https://github.com/material-components/material-components-android/blob/master/docs/theming/Shape.md) | Available |

### M3 Expressive update

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

**May 2025**

Added 35 **new shapes** and **shape morphing** to [Material Shape Library](https://www.figma.com/community/file/1035203688168086460) (Figma Design Kit) and [Jetpack Compose](https://developer.android.com/reference/kotlin/androidx/compose/material3/MaterialShapes).

Added new shape principles and a refreshed art direction.

Added corner radii tokens:

- Large increased (20dp)
- Extra large increased (32dp)
- Extra extra large (48dp)
- Updated fully rounded corners to use **full**. Previously, this was defined using 50% of the component size.

[More on M3 Expressive](https://m3.material.io/blog/building-with-m3-expressive)

<!-- m3-spec:cell {"share":2} -->

Video: Animation of available Material shapes. — 1354×876, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm8q813wo-01%20-%20shape-Overview%20%26%20principles%202.mp4?alt=media>

Overview of Material shapes

<!-- /m3-spec:row -->

### Shape library

![35 shapes in the shape set.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0c3rf47-3.png?alt=media>) — 2048×3528, `just m3-spec-images styles/shape` → `.m3-spec-cache/images/styles/shape/overview-principles-2.png`

M3 has 35 shapes to easily apply to designs

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

### Use shapes and text in harmony

Shapes are expressive elements of Material 3 that echo key visual attributes of [M3 typography](typography.md#overview).

Use shape and type together for products to feel cohesive and polished.

<!-- m3-spec:cell {"share":2} -->

![Fonts and mock UI screens showing a wide range of square, round, thin, and thick shapes.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm7pa01q8-4.png?alt=media>) — 1352×950, `just m3-spec-images styles/shape` → `.m3-spec-cache/images/styles/shape/overview-principles-3.png`

M3 shapes and Google Sans Flex share roundness visual attributes

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Video: While a person taps water and squeezes a soft cube, a button in the middle responds similarly. — 1004×700, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0fc1aun-03%20-%20shape-Overview%20%26%20principles-5.mp4?alt=media>

Shape morphing should respond to user interaction

<!-- m3-spec:cell {"share":1} -->

### Morph shapes to connect function and feeling

Shapes should morph to improve understanding and add moments of delight. Use shape morph to better communicate:

- Interaction states, like when a button is selected
- Actions in progress, like a friend typing, or a page loading
- Changes in the environment, like sound, temperature, or time of day

Think about how shapes could react to different interactions, such as tapping, swiping, scrolling, releasing, and long pressing.

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

### Be bold and dare to embrace tension

Tension happens when the shape story changes unexpectedly, such as when contrasting shapes are used. This can be created using both square and rounded shapes, unconventional shapes, and other contrasting elements.

Material historically focused on rounded shapes. However, using sharp shapes, thereby adding tension, creates more dynamic design, one that’s more memorable and expressive.

This tension can be used in many ways, like conveying states, drawing attention to an element, or to improve the visual aesthetic.

<!-- m3-spec:cell {"share":2} -->

![Round and square shape side-by-side.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0fc4dnp-6.png?alt=media>) — 1352×1044, `just m3-spec-images styles/shape` → `.m3-spec-cache/images/styles/shape/overview-principles-4.png`

Create tension by using a combination of round and square shapes

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Video: Use different types of shape in loading indicators to show progress. — 1004×1052, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm7p9sea1-GM3_Expressive_Shape_Overview%20and%20Principles_7_v17.mp4?alt=media>

Shapes and motion can communicate actions in progress

<!-- m3-spec:cell {"share":1} -->

### Shape is versatile, not semantic

Avoid making shapes literal or assigning a specific function or meaning to a single shape.

For example, the [loading indicator](../components/loading-indicator.md#overview) can be wavy, but the waveform is not a strict symbol of progression. Progress could just as easily be shown using rotating shapes or shape morph.  
Plus, waveforms could be used in other places unrelated to progress, like button containers.

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

### Use abstract shapes sparingly

Be intentional when using shapes in product UI. Don’t compromise clarity for the sake of visual design.

When incorporating diverse shapes, think about how they fit into the overall design and consider how they balance with the entire composition. Ensure that shapes resonate with the product's narrative. Consider the 'why' behind their inclusion and the value they contribute to the overall user experience.

<!-- m3-spec:cell {"share":2} -->

![8 shapes with icons.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0c73wle-8.png?alt=media>) — 1352×736, `just m3-spec-images styles/shape` → `.m3-spec-cache/images/styles/shape/overview-principles-5.png`

**Caution**

Shapes without clear meaning behind why they’re different can add more visual clutter than delight

<!-- /m3-spec:row -->

Video: Shapes morphing to indicate different states. — 2048×1548, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm7pa308e-GM3_Expressive_Shape_Overview%20and%20Principles_9_v17%20(1).mp4?alt=media>

Essential shapes can use shape morph to communicate change

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Video: Shapes being applied as masks on photos to make them more interesting. — 2008×1904, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm7pa3b28-GM3_Expressive_Shape_Overview%20and%20Principles_10_4x_V03.mp4?alt=media>

Use abstract shapes on imagery and decorative UI

<!-- m3-spec:cell {"share":1} -->

### Emphasize aesthetic moments with shape

Get creative when using shape in graphics, for photography cropping, personalized avatar masking, and other non-interactive elements.

Decorative moments offer the most flexible and creative uses of shape.

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

### Shape can be 2.5D

When effectively used, shape and motion can make 2D visuals feel 3D. They provide the illusion of depth and volume, making visuals more eye-catching and natural.

<!-- m3-spec:cell {"share":2} -->

Video: Shapes spinning and a weather icon transforming into the current temperature. — 1352×1044, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmnxek75a-GM3%20-%20Shape%20-%20Overview%2012%20-%20v12.mp4?alt=media>

Apply motion and shape differently on each layer to give it the illusion of depth

<!-- /m3-spec:row -->

## Corner radius scale

Material components use a corner radius scale to define all rectangular shapes, such as buttons, carousels, and dialogs.

![Illustration of range of shapes.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0c80f7i-1.png?alt=media>) — 2048×800, `just m3-spec-images styles/shape` → `.m3-spec-cache/images/styles/shape/corner-radius-scale-1.png`

M3 defines corner radii using a shape scale. This can be used to create both uniform and asymmetrical shapes.

### Shape tokens

Material has shape corner tokens to define all corners, and corner-value tokens for individual corners. [Learn more about design tokens](../foundations/design-tokens.md#overview)

<!-- m3-spec:tokens {"type":"TOKEN_TYPE_UNSPECIFIED","componentId":"20543ce18892f7d9","sets":["Shape"]} -->
Token values from tproc's store at release 2026-12-17_12-20-16, in the rendered context.

**Shape** (`md.sys.shape`)

| Token | Value |
| --- | --- |
| `md.sys.shape.corner-value.extra-extra-large` | 48px |
| `md.sys.shape.corner-value.extra-large-increased` | 32px |
| `md.sys.shape.corner-value.extra-large` | 28px |
| `md.sys.shape.corner-value.large-increased` | 20px |
| `md.sys.shape.corner-value.large` | 16px |
| `md.sys.shape.corner-value.medium` | 12px |
| `md.sys.shape.corner-value.small` | 8px |
| `md.sys.shape.corner-value.none` | 0px |
| `md.sys.shape.corner-value.extra-small` | 4px |
| `md.sys.shape.corner.large-increased` | 20px |
| `md.sys.shape.corner.extra-large-increased` | 32px |
| `md.sys.shape.corner.extra-extra-large` | 48px |
| `md.sys.shape.corner.extra-small.top` | top-left: 4px; top-right: 4px; bottom-right: 0px; bottom-left: 0px |
| `md.sys.shape.corner.extra-small` | 4px |
| `md.sys.shape.corner.large` | 16px |
| `md.sys.shape.corner.none` | top-left: 0px; top-right: 0px; bottom-right: 0px; bottom-left: 0px |
| `md.sys.shape.corner.large.start` | top-left: 16px; top-right: 0px; bottom-right: 0px; bottom-left: 16px |
| `md.sys.shape.corner.medium` | 12px |
| `md.sys.shape.corner.small` | 8px |
| `md.sys.shape.corner.large.end` | top-left: 0px; top-right: 16px; bottom-right: 16px; bottom-left: 0px |
| `md.sys.shape.corner.large.top` | top-left: 16px; top-right: 16px; bottom-right: 0px; bottom-left: 0px |
| `md.sys.shape.corner.extra-large` | 28px |
| `md.sys.shape.corner.extra-large.top` | top-left: 28px; top-right: 28px; bottom-right: 0px; bottom-left: 0px |
| `md.sys.shape.corner.full` | full |
<!-- /m3-spec:tokens -->

#### Corner radius scale

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The Material 3 shape system uses a size-based scale with ten styles. Styles are assigned to components based on the desired amount of roundedness.

1. None - 0dp
2. Extra small - 4dp
3. Small - 8dp
4. Medium - 12dp
5. Large - 16dp
6. Large increased - 20dp
7. Extra large - 28dp
8. Extra large increased - 32dp
9. Extra extra large - 48dp
10. Full - fully rounded corners

[Apply shape styles using tokens](../foundations/design-tokens.md#overview)

<!-- m3-spec:cell {"share":2} -->

![10 corner radii styles.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0c881mj-1.png?alt=media>) — 1352×2784, `just m3-spec-images styles/shape` → `.m3-spec-cache/images/styles/shape/corner-radius-scale-2.png`

Steps on the scale are named for the amount of roundedness applied to the corner

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Components illustrating the old 3-level shape scale.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0fc5xxg-3.png?alt=media>) — 1004×2416, `just m3-spec-images styles/shape` → `.m3-spec-cache/images/styles/shape/corner-radius-scale-3.png`

M2: Three-level shape scale based on the size of the component container

<!-- m3-spec:cell {"share":1} -->

![Components illustrating the new 10-level shape scale.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0fc5nak-4.png?alt=media>) — 1004×2420, `just m3-spec-images styles/shape` → `.m3-spec-cache/images/styles/shape/corner-radius-scale-4.png`

M3: Ten-level shape scale based on the roundedness of shape corners

<!-- /m3-spec:row -->

### Symmetry

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Components can have either symmetric or asymmetric corner shapes. Symmetric shapes have the same values for all corners, while asymmetric shapes can have corners with different values.

Both symmetric and asymmetric shapes use the same 10-step scale.

Asymmetrical shapes are used in M3 components with closely-grouped items, such as menus and split buttons. These are called **inner corners**.

<!-- m3-spec:cell {"share":2} -->

![3 shapes illustrating symmetrical and asymmetrical styles.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0c8fgh9-2.png?alt=media>) — 1352×1048, `just m3-spec-images styles/shape` → `.m3-spec-cache/images/styles/shape/corner-radius-scale-5.png`

**Inner corner** component tokens always map to individual corner shape tokens

<!-- /m3-spec:row -->

### Customizing shapes

Generally, products should consistently use the Material 3 shape styles. However, customization is sometimes necessary, and even encouraged, for hero moments or custom components. Shapes can be customized at the **style** or **component** level.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Style changes

The corner radius shape style, like **medium**, can be customized to be a different size.

This applies the change to all components mapped to that shape style, unless they have an override.

<!-- m3-spec:cell {"share":2} -->

Video: Shapes with different corner radii. — 1352×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0fbcwaf-08%20-%20Shape%20-%20Corner%20Radius%20Scale%206.mp4?alt=media>

Customizing the corner size of the **medium** style applies the change to all components using this style, such as cards and small FABs

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Component changes

The style of a specific component, such as a button, can be changed by customizing which corner radius shape style it maps to.

For example, by default, buttons are mapped to the **full** corner radius shape style. If your product needs a less rounded shape, remap the token to another style in the shape scale, such as **small** or **medium**.

<!-- m3-spec:cell {"share":2} -->

Video: Components with different corner radii. — 1352×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0fbdqeg-09%20-%20Diagram%20Corner%20Rounding.mp4?alt=media>

Remapping the shape for a component to a different style applies the change to just that component across the UI

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The shape style family can be customized from **rounded** to **cut**. This makes the corner a straight line instead of curved.

Add extra padding to avoid cutting off content in information-dense components.

For example, a large cut corner on a card will clip content and images in the area more than a rounded corner of the same size.

<!-- m3-spec:cell {"share":2} -->

Video: Card with text and full corners. — 1352×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fma463q2b-10%20-%20shape%20-%20Corner%20Radius%20Scale%208.mp4?alt=media>

**Caution**

Be careful not to apply large or full corners to information-dense components, such as cards

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Carousel with images with rounded corners.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0c9cdvx-8.png?alt=media>) — 1004×600, `just m3-spec-images styles/shape` → `.m3-spec-cache/images/styles/shape/corner-radius-scale-6.png`

**Do**

Shapes can be intentionally rounder to add more visual variety

<!-- m3-spec:cell {"share":1} -->

![Carousel with full rounded shapes.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0c9bsb5-9.png?alt=media>) — 1004×600, `just m3-spec-images styles/shape` → `.m3-spec-cache/images/styles/shape/corner-radius-scale-7.png`

**Do**

Add unexpected moments by switching between square and fully rounded shapes

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Adjust for optical roundness

When nesting rounded objects, avoid using the same corner radii for both objects. This can make the corners look unbalanced.

Instead, adjust the corner radii to be proportional to each other; this is called optical roundness. To calculate optical roundness:

- Outer radius - padding = inner radius
- For example: 48dp - 14dp = 34dp

<!-- m3-spec:cell {"share":2} -->

![3 parts of corner radii to adjust.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0c9fged-6-1.png?alt=media>) — 1352×600, `just m3-spec-images styles/shape` → `.m3-spec-cache/images/styles/shape/corner-radius-scale-8.png`

1. Padding
2. Outer radius
3. Inner radius

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

<!-- m3-spec:cell {"share":1} -->

![Nested carousel with optical roundness.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0c9h8uv-6.png?alt=media>) — 656×600, `just m3-spec-images styles/shape` → `.m3-spec-cache/images/styles/shape/corner-radius-scale-9.png`

**Do**

Use different corner radii values for nested components so they have optical roundness

<!-- m3-spec:cell {"share":1} -->

![Nested radii with the same roundness as its container.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0c9j8dt-7.png?alt=media>) — 656×600, `just m3-spec-images styles/shape` → `.m3-spec-cache/images/styles/shape/corner-radius-scale-10.png`

**Don't**

Avoid using the same corner radius value for nested objects

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Using the shape library

The Material 3 shape library can be used to create more interesting containers. Use the shape library for mostly visual elements. Avoid applying unconventional shapes to text-heavy containers.

Shapes should be used sparingly to provide a stronger emphasis and moments of delight.

<!-- m3-spec:cell {"share":2} -->

![Unexpected shapes in carousel.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0c9mtiu-Frame%202134280407.png?alt=media>) — 1352×600, `just m3-spec-images styles/shape` → `.m3-spec-cache/images/styles/shape/corner-radius-scale-11.png`

Leverage the Material shape library for moments of delight

<!-- /m3-spec:row -->

## Shape morph

The Material shape library supports easy transitioning, or morphing, between shapes. Shape morph is leveraged in the [standard button group](../components/button-groups.md#overview) and [loading indicator](../components/loading-indicator.md#overview) components.

### Using shape morph

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Access to the Material shape library and the shape morph functionality are available through a platform-specific API.

- For Android, use the [Shapes in Compose API](https://developer.android.com/reference/kotlin/androidx/compose/material3/MaterialShapes)
- Web is not currently available

Shape morphing uses the [expressive motion scheme](motion/overview.md#how-it-works) by default. This can be switched to the standard motion scheme as needed.

<!-- m3-spec:cell {"share":2} -->

Video: Shapes available in the shape morph API library. — 1292×1124, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0f9yqna-11-shape_Shape%20morph%201.mp4?alt=media>

The Material shape library contains many types of shapes that can all morph seamlessly into each other

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Material uses shape morphing in the [standard button group](../components/button-groups.md#overview)and [loading indicator](../components/loading-indicator.md#overview) components.

<!-- m3-spec:cell {"share":2} -->

Video: Morphing buttons react to user clicking. — 1350×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0fa2ql9-12%20-%20Shape%20Morph%202.mp4?alt=media>

The standard button group uses shape morph to show interaction

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

<!-- m3-spec:cell {"share":2} -->

Video: Loading indicator with shape morph. — 1352×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0faip5r-13%20-%20Shape%20Morph%203.mp4?alt=media>

The loading indicator uses shape morph to show progress

<!-- /m3-spec:row -->
