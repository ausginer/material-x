# Loading indicator

This is a copy. The official page wins wherever this copy differs. Official pages:

- Overview: <https://m3.material.io/components/loading-indicator/overview>
- Specs: <https://m3.material.io/components/loading-indicator/specs>
- Guidelines: <https://m3.material.io/components/loading-indicator/guidelines>
- Accessibility: <https://m3.material.io/components/loading-indicator/accessibility>

Material Design 3 content by Google LLC, from the official pages above, under CC BY 4.0 (<https://creativecommons.org/licenses/by/4.0/>). Modified: converted to Markdown, without the site's chrome, images and baseline content, and with token values from tproc's store at its release ⟨2026-12-01_23-50-07⟩. This project isn't affiliated with, sponsored by or endorsed by Google. Page release 2026-12-17_12-20-16, pulled on 2026-12-30.

Left out of this copy:

- the M3 column of a variant table, Specs tab, an M3 and an M3 Expressive column — <https://m3.material.io/components/loading-indicator/specs#82cdb332-5a5b-4982-95f1-2b616c33745a>
- the M3 column of a variant table, Specs tab, an M3 and an M3 Expressive column — <https://m3.material.io/components/loading-indicator/specs#63bdc2fc-399e-4912-953a-33c7dac91a37>

## Overview

- Recommended as a replacement for indeterminate [circular progress indicators](progress-indicators.md#guidelines)
- Always reflect an ongoing process and are never simply decorative
- Used for pull-to-refresh interactions
- Not used for processes that transition from indeterminate to determinate
- Capture attention through motion

Video: A looping sequence of morphs between 7 different shapes in a darker color, sitting on a circular background container in lighter color. — 2048×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0fcl84h-Loading-Indicator-Overview-A-Sync.mp4?alt=media>

1. Loading indicator
2. Contained loading indicator

### Availability & resources

The status of this component on each platform is on the official page: <https://m3.material.io/components/loading-indicator/overview>.

### M3 Expressive update

**May 2025**

The loading indicator is designed to show progress that loads in under five seconds. It should replace most uses of the indeterminate circular progress indicator. [More on M3 Expressive](https://m3.material.io/blog/building-with-m3-expressive)

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

New component added to catalog.

Loading indicators:

- Are used in pull-to-refresh functionality
- Can be contained or uncontained
- Use shape and motion to capture attention
- Can scale in size

<!-- m3-spec:cell {"share":2} -->

Video: Loading indicator in news app with pull-to-refresh. — 1352×800, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0fcq8u9-Loading-Indicator-Overview-B.mp4?alt=media>

Loading indicators are used in the pull-to-refresh behavior

<!-- /m3-spec:row -->

## Specs

### Variants

![2 elements of a loading indicator.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fma6gd1jj-1-3P.png?alt=media>) — size not given, `just m3-spec-images components/loading-indicator` → `.m3-spec-cache/images/components/loading-indicator/specs-1.png`

1. Loading indicator

| Variant | M3 Expressive |
| --- | --- |
| Loading indicator | Available |

### Configurations

![2 configurations of loading indicators.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fma6gdew8-2-3P.png?alt=media>) — size not given, `just m3-spec-images components/loading-indicator` → `.m3-spec-cache/images/components/loading-indicator/specs-2.png`

1. Default
2. Contained

| Category | Configuration | M3 Expressive |
| --- | --- | --- |
| Containment | Default | Available |
| Containment | Contained | Available |

### Tokens & specs

Loading indicators have a single token set.

<!-- m3-spec:tokens {"type":"TOKEN_TABLE","componentId":"68895be451a51c31"} -->
Token values from tproc's store at release 2026-12-01_23-50-07, in the rendered context.

**Loading indicator** (`md.comp.loading-indicator`)

| Token | Value |
| --- | --- |
| `md.comp.loading-indicator.active-indicator.color` | md.sys.color.primary |
| `md.comp.loading-indicator.active-indicator.size` | 38px |
| `md.comp.loading-indicator.container.height` | 48px |
| `md.comp.loading-indicator.container.width` | 48px |
| `md.comp.loading-indicator.container.shape` | md.sys.shape.corner.full |
| `md.comp.loading-indicator.contained.container.color` | md.sys.color.primary-container |
| `md.comp.loading-indicator.contained.active-indicator.color` | md.sys.color.on-primary-container |

Left out of this table, deprecated: `md.comp.loading-indicator.container.color`.
<!-- /m3-spec:tokens -->

### Anatomy

![2 elements of a loading indicator.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fma6ge8q8-3-3P.png?alt=media>) — size not given, `just m3-spec-images components/loading-indicator` → `.m3-spec-cache/images/components/loading-indicator/specs-3.png`

1. Active indicator
2. Container

### Color

#### Default

Color values are implemented through [design tokens](../foundations/design-tokens.md#overview). For designers, this means working with color values that correspond with tokens; in implementation, a color value will be a token that references a value.

![2 color roles of a loading progress indicator in light and dark themes.: the active indicator is primary and the container is secondary container.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fma6geonn-4-3P.png?alt=media>) — size not given, `just m3-spec-images components/loading-indicator` → `.m3-spec-cache/images/components/loading-indicator/specs-4.png`

Loading indicator color roles used for light and dark schemes:

1. Primary

#### Contained

![2 color roles of a loading progress indicator in light and dark themes. The active indicator is primary and the container is secondary container.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fma6gf51h-5-3P.png?alt=media>) — 2048×600, `just m3-spec-images components/loading-indicator` → `.m3-spec-cache/images/components/loading-indicator/specs-5.png`

Contained loading indicator color roles used for light and dark schemes:

1. On primary container
2. Primary container

### Measurements

![Loading progress indicator measurements.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fma6gfgvp-6-3P.png?alt=media>) — 2048×600, `just m3-spec-images components/loading-indicator` → `.m3-spec-cache/images/components/loading-indicator/specs-6.png`

To ensure sufficient margins, the size is 48dp while the shape container is 38dp

## Guidelines

Video: Loading indicator on media player. — 2048×1000, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm41ke7ak-Loading_Indicator-A2.mp4?alt=media>

Loading indicators are best for indicating a short, indeterminate wait time

### Usage

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Loading indicators use animation to grab attention, mitigate perceived latency, and indicate that an activity is in progress.  
They should be used when progress isn’t detectable, or when it’s not necessary to indicate how long an activity will take.  
While similar in function to circular progress indicators, loading indicators are a better alternative for short processes between 200ms and 5s.

<!-- m3-spec:cell {"share":2} -->

Video: Loading indicator in loading state with “Getting your device ready...”. — 1352×800, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0fd0ml7-Loading_Indicator-B.mp4?alt=media>

Use a loading indicator when a background process is running

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Choose a loading or [progress indicator](progress-indicators.md#overview) that corresponds to the expected wait time and type of process.  
If the wait is very long, consider allowing users to navigate away from the page while the process finishes up.

<!-- m3-spec:cell {"share":2} -->

| Expected wait time | Recommendation |
| --- | --- |
| Instant (under 200ms) | No indicator |
| Short (between 200ms and 5s) | Loading indicator |
| Long (Over 5s) | Progress indicator |

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Video: Content appearing on a screen quickly without a loading indicator. — 656×740, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0fd16y4-Loading_Indicator-C.mp4?alt=media>

**Instant (under 200ms):** Display the content immediately

<!-- m3-spec:cell {"share":1} -->

Video: Content appearing on a screen with a slight lag and a loading indicator. — 656×740, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0fd1o64-Loading_Indicator-D.mp4?alt=media>

**Short (between 200ms and 5s):** Use a loading indicator

<!-- m3-spec:cell {"share":1} -->

Video: Content appearing on a screen with a long lag and a progress indicator. — 656×740, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0fd27h6-Loading-Indicator-E.mp4?alt=media>

**Long (over 5s):** Use a progress indicator

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

When a process can transition from indeterminate (unknown progress) to determinate (known remaining progress), transition between the corresponding progress indicators.  
Don’t transition a loading indicator into a progress indicator.

<!-- m3-spec:cell {"share":1} -->

Video: A screen transitioning from an indeterminate progress indicator to a determinate progress indicator. — 656×740, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm5l84tah-Loading-Indicator-F3.mp4?alt=media>

**Do**

Transition from an indeterminate progress indicator to a determinate progress indicator

<!-- m3-spec:cell {"share":1} -->

Video: A screen transitioning from a loading indicator to a determinate progress indicator. — 656×740, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm5l855gf-Loading-Indicator-G2.mp4?alt=media>

**Don't**

Avoid transitioning from a loading indicator to a determinate progress indicator

<!-- /m3-spec:row -->

### Anatomy

![2 parts of an active indicator.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0cads86-7.png?alt=media>) — 2048×600, `just m3-spec-images components/loading-indicator` → `.m3-spec-cache/images/components/loading-indicator/guidelines-1.png`

1. Active indicator
2. Container (optional)

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Active indicator

The active indicator is a looping shape morph sequence composed of seven unique Material 3 shapes.  
[More about the Material shape library](../styles/shape.md#overview--principles)

<!-- m3-spec:cell {"share":2} -->

![Active indicator with shape morph.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0cafeiy-8.png?alt=media>) — 1352×600, `just m3-spec-images components/loading-indicator` → `.m3-spec-cache/images/components/loading-indicator/guidelines-2.png`

The active indicator morphs shape to capture attention

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Container (optional)

When the container is visible, the active indicator should change color from **primary** to **on-primary-container**.  
The container should be visible when the loading indicator is placed over other content. This helps it stand out better by giving it a stronger contrast. It’s not needed when the loading indicator is placed directly on a surface.  
The container should be used with pull-to-refresh behavior.

<!-- m3-spec:cell {"share":2} -->

![Active indicator with container.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0caha9b-9.png?alt=media>) — 1352×600, `just m3-spec-images components/loading-indicator` → `.m3-spec-cache/images/components/loading-indicator/guidelines-3.png`

The container is a circle that provides extra contrast from body content

<!-- /m3-spec:row -->

### Placement

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

While loading a page or container, the loading indicator should be centered on the element.

<!-- m3-spec:cell {"share":2} -->

Video: Active indicator with shape morph centered on a screen. — 1352×1000, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm41keuij-Loading-Indicator-H2.mp4?alt=media>

Center the loading indicator in the middle of the page or container

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

When loading more items on a page with existing content, place the loading indicator in the empty space where the new content will appear. Avoid overlapping existing content.

<!-- m3-spec:cell {"share":2} -->

Video: Loading indicator with shape morph underneath photos in a photo app. — 1352×960, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0fd4yi5-Loading-Indicator-I.mp4?alt=media>

Center the loading indicator in the empty space where content will appear

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Loading indicators can be placed within other components, such as [buttons](buttons.md#overview), to indicate that the action is ongoing, such as validating a form or checking for updates.

<!-- m3-spec:cell {"share":1} -->

Video: Loading indicator in a button. — 656×740, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0fd5yv7-Loading-Indicator-J.mp4?alt=media>

Loading indicators can be placed in buttons that take a few seconds to take effect

<!-- m3-spec:cell {"share":1} -->

Video: Loading indicator as the icon in a tab. — 656×740, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0fd65dd-Loading-Indicator-K.mp4?alt=media>

Use loading indicators to show progress without taking up much space

<!-- /m3-spec:row -->

### Responsive layout

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Loading indicators default to 48dp, but the size is flexible. It should be between 24dp to 240dp, depending on the placement and the breakpoint. Avoid exceeding the minimum and maximum sizes.  
The ratio between the container and the active indicator stays the same when resizing the loading indicator.  
Reserve very large progress indicators for large and extra-large windows, like desktop.

<!-- m3-spec:cell {"share":2} -->

![Loading indicators can range from 24dps to 240dps.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0caprda-12.png?alt=media>) — 1352×600, `just m3-spec-images components/loading-indicator` → `.m3-spec-cache/images/components/loading-indicator/guidelines-4.png`

Loading indicators can range in size from 24–240dp

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Larger windows

As the pane or window size grows, consider scaling the loading indicator as well, so it remains proportional in size to the empty space around it. The loading indicator shouldn’t exceed 240dp.

<!-- m3-spec:cell {"share":2} -->

Video: Loading indicator on mobile and tablet screens. — 1352×1000, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmbf4z7li-GM3_Expressive_Loading-Indicator_Guidelines_16_IA_v01.mp4?alt=media>

The loading indicator’s default size is ideal for mobile and other compact windows. The loading indicator should scale up in larger windows.

<!-- /m3-spec:row -->

### Behavior

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Pull-to-refresh

The loading indicator is used in [pull-to-refresh](https://developer.android.com/develop/ui/compose/components/pull-to-refresh) on Jetpack Compose only.  
Pull-to-refresh is an Android system feature that manually refreshes screen content with an action or gesture. It’s used at the beginning of lists, grid lists, and card collections where the most recent content appears.  
It’s best to use pull-to-refresh with dynamic content that can have frequent updates, where people have a high chance of seeing new content after refreshing.

<!-- m3-spec:cell {"share":2} -->

Video: A loading indicator can appear above content in pull-to-refresh. — 1352×800, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0fdewmr-Loading-Indicator-M.mp4?alt=media>

The loading indicator for pull-to-refresh can appear on top of the content or adjacent to it

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Threshold requirements

To ensure intentional usage of the pull-to-refresh gesture, the loading indicator must pass a threshold before the app will refresh.

<!-- m3-spec:cell {"share":1} -->

Video: Loading indicator with screen refresh after threshold time has passed. — 656×740, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0fdfatx-Loading-Indicator-N.mp4?alt=media>

After passing the threshold, completing the gesture initiates a refresh

<!-- m3-spec:cell {"share":1} -->

Video: Loading indicator reversed can cancel refresh action. — 656×740, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0fdfhyq-Loading-Indicator-O.mp4?alt=media>

Reversing the gesture past the threshold will cancel the refresh action

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The loading indicator remains visible until the refresh activity completes and any new content is visible, or someone navigates away from the refreshing content.

<!-- m3-spec:cell {"share":1} -->

Video: A loading indicator at the top of a screen, which appears until content loads. — 656×740, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0fdfwxf-Loading-Indicator-P.mp4?alt=media>

**Do**

Keep the loading indicator in view until the activity is completed to provide status of the refresh activity

<!-- m3-spec:cell {"share":1} -->

Video: A loading indicator that scrolls off screen. — 656×740, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0fdg3wa-Loading-Indicator-Q.mp4?alt=media>

**Don't**

Don’t scroll the loading indicator off-screen, as it hides the status of the refresh activity. It could imply that the refresh activity is associated with a specific component, such as a card, instead of the entire screen.

<!-- /m3-spec:row -->

## Accessibility

### Use cases

People should be able to do the following with assistive technology:

- Navigate to the loading indicator
- Understand what progress the indicator is communicating
- Initiate a content refresh without relying on a gesture

### Interaction & style

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The active indicator, which displays progress, provides visual contrast of at least 3:1 against most container and surface colors.  
The indicator itself must have 3:1 contrast with the background, but the container does not.

<!-- m3-spec:cell {"share":2} -->

![Loading indicator with 3:1 color contrast.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmagv3srk-1.png?alt=media>) — size not given, `just m3-spec-images components/loading-indicator` → `.m3-spec-cache/images/components/loading-indicator/accessibility-1.png`

The loading indicator provides visual contrast of at least 3:1 against most background colors

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

When integrated into another component, such as a button, make sure that the active indicator provides a visual contrast of at least 3:1 against the other component.

<!-- m3-spec:cell {"share":1} -->

![Loading indicator with correct color contrast.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmaguuv6h-2_do.png?alt=media>) — size not given, `just m3-spec-images components/loading-indicator` → `.m3-spec-cache/images/components/loading-indicator/accessibility-2.png`

**Do**

Ensure at least 3:1 contrast between the indicator and the surface it's on

<!-- m3-spec:cell {"share":1} -->

![Loading indicator with incorrect color contrast.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmaguuziu-3_dont.png?alt=media>) — 656×514, `just m3-spec-images components/loading-indicator` → `.m3-spec-cache/images/components/loading-indicator/accessibility-3.png`

**Don't**

Avoid using when the contrast is under 3:1

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Pull-to-refresh interactions can’t be accessible by just swiping. Provide an alternate way to refresh the content with a single pointer, such as placing a refresh button in a menu or directly alongside the content.

<!-- m3-spec:cell {"share":2} -->

Video: Refreshing content initiated by an app bar action. — 1352×760, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmbf509tn-GM3_Expressive_Loading-Indicator_Accesibility_16_04_v01.mp4?alt=media>

The refresh action can be in an app bar

<!-- /m3-spec:row -->

### Labeling elements

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Since the loading indicator is a visual cue, it needs an accessibility label to assist people who can't rely on visuals.  
It should use the **progress bar** accessibility role. Write a label describing the purpose of the loading indicator, such as **loading news article** or **refreshing page**.

<!-- m3-spec:cell {"share":2} -->

![Loading indicator accessibility label and role.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0cb8rsa-5.png?alt=media>) — 1352×696, `just m3-spec-images components/loading-indicator` → `.m3-spec-cache/images/components/loading-indicator/accessibility-4.png`

Loading indicator labels should explain which items are loading

<!-- /m3-spec:row -->
