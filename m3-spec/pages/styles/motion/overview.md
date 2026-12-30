# Motion physics system

This is a copy. The official page wins wherever this copy differs. Official pages:

- How it works: <https://m3.material.io/styles/motion/overview/how-it-works>
- Specs: <https://m3.material.io/styles/motion/overview/specs>

Material Design 3 content by Google LLC, from the official pages above, under CC BY 4.0 (<https://creativecommons.org/licenses/by/4.0/>). Modified: converted to Markdown, without the site's chrome, images and baseline content, and with token values from tproc's store at its release ⟨2026-12-01_23-50-07⟩. This project isn't affiliated with, sponsored by or endorsed by Google. Page release 2026-12-17_12-20-16, pulled on 2026-12-30.

The motion physics system makes a UI expressive and easy to use

## How it works

Video: Showcase of expressive components and motion curves. — 2048×1048, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm9d3dbjl-00_Hero%20Expressive%20New_Export.mp4?alt=media>



### A motion system designed for expression

**May 2025**

Material introduced the **motion physics system** with M3 Expressive. This new physics-based system makes interactions and transitions feel more alive, fluid, and natural. It represents a new motion language for Google products, and is easier to implement and customize than ever before.

The physics system is replacing the previous system based on [easing and duration](https://m3.material.io/styles/motion/easing-and-duration/applying-easing-and-duration).

[More on M3 Expressive](https://m3.material.io/blog/building-with-m3-expressive)

### Availability & resources

| **Type** | **Link** | **Status** |
| --- | --- | --- |
| Implementation | [Android Views (MDC-Android)](https://github.com/material-components/material-components-android/blob/master/docs/theming/Motion.md) | Available. Not added to components. [See specs](overview.md#specs) |
| Implementation | Flutter | Unavailable |
| Implementation | [Jetpack Compose](https://developer.android.com/reference/kotlin/androidx/compose/material3/MotionScheme) | Available |
| Implementation | Web | Compatible with Compose springs. [See specs](overview.md#specs) |

### The basics: Motion schemes

The physics system has two preset motion schemes: **expressive** and **standard**. The motion scheme you choose defines how your product feels. While most motion in a product should use the same scheme, products can make [advanced customizations](overview.md#how-it-works) to swap the scheme to emphasize key moments.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

**Expressive** is Material’s opinionated motion scheme, and should be used for most situations, particularly hero moments and key interactions.

<!-- m3-spec:cell {"share":2} -->

Video: A circle moves across the screen with expressive motion. It has a trail showing the level of bounce applied. — 1352×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0g74buu-00_Scheme_Spring%20Expressive%20Export.mp4?alt=media>

The expressive motion scheme overshoots the final values to add bounce

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

**Standard** feels more functional with minimal bounce, and should be used for utilitarian products.

<!-- m3-spec:cell {"share":2} -->

Video: A circle moves across the screen with standard motion. It has a trail showing the lack of bounce applied. — 1352×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0g75t7b-00_Scheme_Spring%20Standard%20Export.mp4?alt=media>

The standard motion scheme eases into the final values

<!-- /m3-spec:row -->

Need something other than the preset schemes? [Create your own!](overview.md#how-it-works) The physics system makes it easy to create custom motion schemes beyond expressive and standard, while still leveraging theming. Schemes can be easily switched between expressive, standard, or custom as needed.

### How it works: Springs

Motion schemes use **springs**. A spring is a combination of three attributes which control all motion behavior: stiffness, damping, and initial velocity.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

**Springs are versatile**. One spring can apply to many situations, such as transitions, button effects, or gestures. This makes the motion and expression feel consistent throughout the product.

**Springs feel natural**. Springs are designed to be predictable, like how objects move and bounce. They handle gestures, interruptions, and retargeting animations seamlessly.

<!-- m3-spec:cell {"share":2} -->

Video: Buttons, FAB menus, and toolbars moving with expressive motion springs. — 1352×800, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0g79o8z-00_Versatile%20Export.mp4?alt=media>

All component motion is driven by two tokens: expressive fast spatial and expressive fast effects

<!-- /m3-spec:row -->

### Spring tokens

On Jetpack Compose and Android Views (MDC-Android), these springs are available as [spring tokens](overview.md#specs)**.** Use tokens to easily apply motion to any element, making all motion feel predictable and consistent across multiple platforms. See [specs](overview.md#specs) for how to convert springs to other platforms like Web.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

There are tokens for **spatial** movement and **effects**, with three durations each: **default**, **fast**, and **slow**.

For example, to apply fast, spatial, expressive motion, call the "expressive" motion scheme, then use the token: `md.sys.motion.spring.fast.spatial` ⟨store 2026-12-01_23-50-07: no CSS value⟩.

Notice that the "expressive" scheme isn't part of the token itself. Rather, it's called at the product level and applied to all tokens. This makes it easier to swap schemes without changing assigned tokens.

<!-- m3-spec:cell {"share":2} -->

![A chart of the token structure. A scheme has 3 speeds. Each speed has a spatial token and an effects token.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm8or28vc-5.png?alt=media>) — size not given, `just m3-spec-images styles/motion/overview` → `.m3-spec-cache/images/styles/motion/overview/how-it-works-1.png`

Each scheme (expressive, standard) has three speeds (fast, default, slow) for two types of movement (spatial, effects)

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Style

**Spatial** spring tokens are used for animations that move something on screen, for example the x and y position, rotation, size, rounded corners. This spring overshoots the final value and bounces into place.

<!-- m3-spec:cell {"share":1} -->

Video: A moving shape bounces into place. — 656×656, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0g7et1l-00_Tokens%20Spatial%20Pos%20Export.mp4?alt=media>

Spatial springs apply to movement

<!-- m3-spec:cell {"share":1} -->

Video: A spinning shape bounces into place. — 656×656, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0g8hvpt-00_Tokens%20Spatial%20Rotation%20Export.mp4?alt=media>

Spatial springs apply to rotation

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

**Effects** spring tokens are used to animate properties such as color and opacity animations, where there shouldn’t be any overshoot.

<!-- m3-spec:cell {"share":1} -->

Video: A shape fades in and eases into view. — 656×656, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0g8j35o-00_Tokens%20Effects%20Opacity%20Export.mp4?alt=media>

Effects springs applied to opacity

<!-- m3-spec:cell {"share":1} -->

Video: A shape changes color and eases into the final result. — 656×656, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0g8k2bk-00_Tokens%20Effects%20Color%20Export.mp4?alt=media>

Effects springs applied to color

<!-- /m3-spec:row -->

#### Speed

Spatial and effect spring tokens come in three speeds: **default**, **fast**, and **slow**. Most motion should use the default speed, while smaller elements may use fast and larger elements may use slow.

| Speed | Spatial example | Effects example |
| --- | --- | --- |
| Default | Animations that partially cover the screen, such as [bottom sheet](../../components/bottom-sheets.md#overview) and expanded navigation rail | Opacity of the content within a [navigation rail](../../components/navigation-rail.md#overview) |
| Fast | Small components, such as [switches](../../components/switch.md#overview) and [buttons](../../components/buttons.md#overview) | Color change of the [switch](../../components/switch.md#overview) handle |
| Slow | Full-screen animations | Full-screen content refresh |

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Video: Effects motion in fast, default, and slow speeds — 1004×1024, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0g8v98f-00_AllSpeeds_Expressive%20Export.mp4?alt=media>

Spatial motion in fast, default, and slow speeds

<!-- m3-spec:cell {"share":1} -->

Video: Spatial motion in fast, default, and slow speeds — 1004×1024, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0g8u69a-00_AllSpeeds_Standard%20Export.mp4?alt=media>

Effects motion in fast, default, and slow speeds

<!-- /m3-spec:row -->

Spring tokens work across devices. For example, the spatial fast token will always be faster than default or slow, but the exact values of each token differ depending on if the device is a wearable, phone, or tablet. This ensures the movement feels fast in the context of the device.

### Application

#### Components

On Jetpack Compose, 21 Material components use the motion physics system by default. Android Views (MDC-Android) support is coming soon. To add the motion physics system to other components, including custom-built components, use spring tokens. [View full specs](overview.md#specs)

Video: A collection of expressive components in motion. — 2048×920, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0g8ypfu-00_Components%20Export.mp4?alt=media>

Material components use the physics motion system to feel more expressive

### Advanced customizations

There are a few different levels for applying motion. Choose the level that applies best to your product or specific component.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Level 1: Use a default motion scheme

The expressive and standard schemes should be sufficient for all motion needs. On Jetpack Compose, components use these schemes by default.

<!-- m3-spec:cell {"share":1} -->

Video: Switch using the expressive motion scheme. — 656×656, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0g90urt-00_Customization%20Switch%20Expressive%20Export.mp4?alt=media>

Switch using the expressive motion scheme

<!-- m3-spec:cell {"share":1} -->

Video: Switch using the standard motion scheme. — 656×656, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0qp1jmp-00_Customization%20Switch%20Standard%20Export.mp4?alt=media>

Switch using the standard motion scheme

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Level 2: Create a custom motion scheme

On Jetpack Compose, to change the default motion scheme that all components and transitions use, create a custom MotionScheme object, and return different AnimationSpec for each property of the motion scheme.

<!-- m3-spec:cell {"share":1} -->

Video: FAB menu with an extra stiff custom scheme. — 656×656, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0g93afq-00_Customization%20Fab%20Instant%20Export.mp4?alt=media>

FAB menu with an extra stiff custom scheme

<!-- m3-spec:cell {"share":1} -->

Video: FAB menu with a minimally stiff custom scheme. — 656×656, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0g946r2-00_Customization%20Fab%20Soft%20Export.mp4?alt=media>

FAB menu with very low stiffness custom scheme

<!-- /m3-spec:row -->

#### Level 3: Swap the default motion scheme per element

Why use just one scheme when you can use multiple? On Jetpack Compose, to use one scheme for most of the product, such as **expressive**, but on certain elements swap it for another scheme, like **standard**, override the CompositionLocal for that particular composable, screen, or element.

## Specs

### Cross-platform experiences

The motion physics system is available on Jetpack Compose and Android Views (MDC-Android), and can be easily adapted to other platforms.

| Platform | Status | How to apply |
| --- | --- | --- |
| Jetpack Compose | Available | Use built-in components and spring tokens. |
| Android Views (MDC-Android) | Available. Not added to components. | Use built-in spring tokens. |
| Web | Compatible | Use springs when possible, otherwise use curves that mimic the springs for animations without interruptions or gestures. [View web conversion table](overview.md#specs) |

### Tokens and specs

The **spring composite** tokens are used in the motion physics system. These composites combine two **spring** tokens (damping and stiffness) into a single token for ease of use. The **easing**, **duration**, and **path** tokens are used by the legacy system, so can be ignored.

<!-- m3-spec:tokens {"type":"TOKEN_TYPE_UNSPECIFIED","componentId":"20543ce18892f7d9","sets":["Motion"]} -->
Token values from tproc's store at release 2026-12-01_23-50-07, in the rendered context.

**Motion** (`md.sys.motion`)

| Token | Value |
| --- | --- |
| `md.sys.motion.spring.slow.effects` | no CSS value |
| `md.sys.motion.spring.slow.effects.damping` | 1 |
| `md.sys.motion.spring.slow.effects.stiffness` | 800 |
| `md.sys.motion.spring.slow.spatial` | no CSS value |
| `md.sys.motion.spring.slow.spatial.damping` | 0.8 |
| `md.sys.motion.spring.slow.spatial.stiffness` | 200 |
| `md.sys.motion.spring.default.effects` | no CSS value |
| `md.sys.motion.spring.default.effects.damping` | 1 |
| `md.sys.motion.spring.default.effects.stiffness` | 1600 |
| `md.sys.motion.spring.default.spatial` | no CSS value |
| `md.sys.motion.spring.default.spatial.damping` | 0.8 |
| `md.sys.motion.spring.default.spatial.stiffness` | 380 |
| `md.sys.motion.spring.fast.spatial` | no CSS value |
| `md.sys.motion.spring.fast.spatial.damping` | 0.6 |
| `md.sys.motion.spring.fast.spatial.stiffness` | 800 |
| `md.sys.motion.spring.fast.effects` | no CSS value |
| `md.sys.motion.spring.fast.effects.damping` | 1 |
| `md.sys.motion.spring.fast.effects.stiffness` | 3800 |
| `md.sys.motion.easing.linear` | cubic-bezier(0, 0, 1, 1) |
| `md.sys.motion.easing.legacy` | cubic-bezier(0.4, 0, 0.2, 1) |
| `md.sys.motion.duration.medium2` | 300ms |
| `md.sys.motion.path` | linear |
| `md.sys.motion.easing.emphasized.accelerate` | cubic-bezier(0.3, 0, 0.8, 0.15) |
| `md.sys.motion.easing.standard.decelerate` | cubic-bezier(0, 0, 0, 1) |
| `md.sys.motion.duration.long3` | 550ms |
| `md.sys.motion.duration.short4` | 200ms |
| `md.sys.motion.duration.short1` | 50ms |
| `md.sys.motion.duration.short2` | 100ms |
| `md.sys.motion.duration.extra-long4` | 1000ms |
| `md.sys.motion.duration.extra-long1` | 700ms |
| `md.sys.motion.duration.long4` | 600ms |
| `md.sys.motion.duration.long1` | 450ms |
| `md.sys.motion.easing.standard` | cubic-bezier(0.2, 0, 0, 1) |
| `md.sys.motion.easing.legacy.accelerate` | cubic-bezier(0.4, 0, 1, 1) |
| `md.sys.motion.easing.legacy.decelerate` | cubic-bezier(0, 0, 0.2, 1) |
| `md.sys.motion.duration.extra-long3` | 900ms |
| `md.sys.motion.easing.standard.accelerate` | cubic-bezier(0.3, 0, 1, 1) |
| `md.sys.motion.duration.short3` | 150ms |
| `md.sys.motion.duration.extra-long2` | 800ms |
| `md.sys.motion.duration.medium3` | 350ms |
| `md.sys.motion.duration.long2` | 500ms |
| `md.sys.motion.easing.emphasized` | md.sys.motion.easing.standard |
| `md.sys.motion.easing.emphasized.decelerate` | cubic-bezier(0.05, 0.7, 0.1, 1) |
| `md.sys.motion.duration.medium1` | 250ms |
| `md.sys.motion.duration.medium4` | 400ms |
<!-- /m3-spec:tokens -->

### Web: Convert springs to curves

| Spring | Curve |
| --- | --- |
| Expressive fast spatial | 0.42, 1.67, 0.21, 0.90. Duration = 350ms |
| Expressive default spatial | 0.38, 1.21, 0.22, 1.00. Duration = 500ms |
| Expressive slow spatial | 0.39, 1.29, 0.35, 0.98. Duration = 650ms |
| Expressive fast effects | 0.31, 0.94, 0.34, 1.00. Duration = 150ms |
| Expressive default effects | 0.34, 0.80, 0.34, 1.00. Duration = 200ms |
| Expressive slow effects | 0.34, 0.88, 0.34, 1.00. Duration = 300ms |
| Standard fast spatial | 0.27, 1.06, 0.18, 1.00. Duration = 350ms |
| Standard default spatial | 0.27, 1.06, 0.18, 1.00. Duration = 500ms |
| Standard slow spatial | 0.27, 1.06, 0.18, 1.00. Duration = 750ms |
| Standard fast effects | 0.31, 0.94, 0.34, 1.00. Duration = 150ms |
| Standard default effects | 0.34, 0.80, 0.34, 1.00. Duration = 200ms |
| Standard slow effects | 0.34, 0.88, 0.34, 1.00. Duration = 300ms |

### Easing and duration

The original easing and duration tokens are still available to use as a fallback, and are currently used for animating transitions. [View easing and duration system](https://m3.material.io/styles/motion/easing-and-duration/applying-easing-and-duration)
