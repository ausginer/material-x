# Progress indicators

This is a copy. The official page wins wherever this copy differs. Official pages:

- Overview: <https://m3.material.io/components/progress-indicators/overview>
- Specs: <https://m3.material.io/components/progress-indicators/specs>
- Guidelines: <https://m3.material.io/components/progress-indicators/guidelines>
- Accessibility: <https://m3.material.io/components/progress-indicators/accessibility>

Material Design 3 content by Google LLC, from the official pages above, under CC BY 4.0 (<https://creativecommons.org/licenses/by/4.0/>). Modified: converted to Markdown, without the site's chrome, images and baseline content, and with token values from tproc's store at its release ⟨2026-12-17_12-20-16⟩. This project isn't affiliated with, sponsored by or endorsed by Google. Page release 2026-12-17_12-20-16, pulled on 2026-12-30.

Left out of this copy:

- "Baseline tokens" and its parts, Specs tab, a heading with the word baseline — <https://m3.material.io/components/progress-indicators/specs#c6f484b0-2bc6-4d37-bd75-f859a35a3594>
- the M3 column of a variant table, Specs tab, an M3 and an M3 Expressive column — <https://m3.material.io/components/progress-indicators/specs#c754bd2e-8ce0-44f6-b940-1268976420ff>
- the M3 column of a variant table, Specs tab, an M3 and an M3 Expressive column — <https://m3.material.io/components/progress-indicators/specs#51d9e57d-dc20-4950-b1e5-92df80e4fd7f>

## Overview

- Two variants: linear and circular
- Use the same configuration for all instances of a process (like loading)
- They capture attention through motion
- Option to apply a wave to the active track for use cases that would benefit from increased expressiveness

![8 progress indicators configured to show different thickness and shape.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmleotj2q-01.png?alt=media>) — 2048×820, `just m3-spec-images components/progress-indicators` → `.m3-spec-cache/images/components/progress-indicators/overview-1.png`

Linear and circular progress indicators have visual configurations for shape and thickness

### Availability & resources

The status of this component on each platform is on the official page: <https://m3.material.io/components/progress-indicators/overview>.

### M3 Expressive update

**Aug 2024**

The progress indicators have configurations for height and wavy shape. Choose the visual style that best fits your product. [More on M3 Expressive](https://m3.material.io/blog/building-with-m3-expressive)

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

- Track height: Configurable
- Shape: Wavy

<!-- m3-spec:cell {"share":2} -->

Video: Progress indicators used when loading a page and for processing a payment. — 2048×1040, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0qvxgu6-Progress-Indicator-Overview.mp4?alt=media>

Progress indicators have a new rounded, colorful style, and more configurations to choose from, including a wavy shape and variable track height

<!-- /m3-spec:row -->

### Previous updates

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

**Dec 2023: Non-text contrast (NTC)**

- Anatomy: Added an end stop indicator to improve accessibility
- Contrast: Higher contrast between track and active indicator to enhance the perception of progress
- Motion: New motion behavior
- Shape: Rounded corners

<!-- m3-spec:cell {"share":2} -->

![GM3 linear and circular progress indicators](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmleov4bo-03.png?alt=media>) — 1352×600, `just m3-spec-images components/progress-indicators` → `.m3-spec-cache/images/components/progress-indicators/overview-2.png`

Progress indicators have a new rounded, colorful style

<!-- /m3-spec:row -->

### Differences from M2

**July 2022: Added to Material 3**

- **Color:** New color mappings and compatibility with dynamic color

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![M2 linear and circular progress indicators.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0c2if7i-04.png?alt=media>) — 1004×600, `just m3-spec-images components/progress-indicators` → `.m3-spec-cache/images/components/progress-indicators/overview-3.png`

M2: Progress indicators have a boxier, neutral style

<!-- m3-spec:cell {"share":1} -->

![M3 linear and circular progress indicators.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0c2jf26-05.png?alt=media>) — 1004×600, `just m3-spec-images components/progress-indicators` → `.m3-spec-cache/images/components/progress-indicators/overview-4.png`

M3: Progress indicators are compatible with dynamic color

<!-- /m3-spec:row -->

## Specs

### Variants

![2 variant of progress indicators.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmloz0082-01-3P.png?alt=media>) — 2048×600, `just m3-spec-images components/progress-indicators` → `.m3-spec-cache/images/components/progress-indicators/specs-1.png`

1. Linear progress indicator
2. Circular progress indicator

| Variant | M3 Expressive |
| --- | --- |
| Linear progress indicator | Available |
| Circular progress indicator | Available |

### Configurations

![4 configurations of the linear determinate progress indicator.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmloz0zuq-02-3P.png?alt=media>) — 2048×1440, `just m3-spec-images components/progress-indicators` → `.m3-spec-cache/images/components/progress-indicators/specs-2.png`

1. Behavior: Determinate and indeterminate
2. Thickness: Default (4dp) and variable
3. Shape: Flat and wavy

| Category | Configuration | M3 Expressive |
| --- | --- | --- |
| Behavior | Determinate (default), Indeterminate | Available |
| Track thickness | Fixed (4dp) | Available |
| Track thickness | Configurable | Available |
| Shape | Flat (default) | Available |
| Shape | Wavy | Available |

### Tokens & specs

Browse the component elements, attributes, tokens, and their values. [View baseline tokens](progress-indicators.md#specs)

<!-- m3-spec:tokens {"type":"TOKEN_TABLE","componentId":"6f51f7ab7775a392","sets":["Progress Indicator - Common","Progress indicator - Linear","Progress indicator - Circular"]} -->
Token values from tproc's store at release 2026-12-17_12-20-16, in the rendered context.

**Progress Indicator - Common** (`md.comp.progress-indicator`)

| Token | Value |
| --- | --- |
| `md.comp.progress-indicator.active-indicator.color` | md.sys.color.primary |
| `md.comp.progress-indicator.track.color` | md.sys.color.secondary-container |
| `md.comp.progress-indicator.stop-indicator.color` | md.sys.color.primary |
| `md.comp.progress-indicator.active-indicator.shape` | md.sys.shape.corner.full |
| `md.comp.progress-indicator.track.shape` | md.sys.shape.corner.full |
| `md.comp.progress-indicator.stop-indicator.shape` | md.sys.shape.corner.full |

Left out of this table, deprecated: `md.comp.progress-indicator.active-indicator.thickness`, `md.comp.progress-indicator.track.thickness`, `md.comp.progress-indicator.stop-indicator.size`, `md.comp.progress-indicator.active-indicator-track-space`.

**Progress indicator - Linear** (`md.comp.progress-indicator.linear`)

| Token | Value |
| --- | --- |
| `md.comp.progress-indicator.linear.indeterminate.active-indicator.wave.wavelength` | 20px |
| `md.comp.progress-indicator.linear.height` | 4px |
| `md.comp.progress-indicator.linear.with-wave.height` | 10px |
| `md.comp.progress-indicator.linear.active-indicator.thickness` | 4px |
| `md.comp.progress-indicator.linear.track.thickness` | 4px |
| `md.comp.progress-indicator.linear.stop-indicator.size` | 4px |
| `md.comp.progress-indicator.linear.stop-indicator.trailing-space` | md.sys.measurement.space0 |
| `md.comp.progress-indicator.linear.active-indicator.wave.amplitude` | 3px |
| `md.comp.progress-indicator.linear.active-indicator.wave.wavelength` | 40px |
| `md.comp.progress-indicator.linear.track-active-indicator-space` | md.sys.measurement.space50 |

Left out of this table, deprecated: `md.comp.progress-indicator.linear.thick.height`, `md.comp.progress-indicator.linear.thick.with-wave.height`, `md.comp.progress-indicator.linear.thick.active-indicator.thickness`, `md.comp.progress-indicator.linear.thick.track.thickness`, `md.comp.progress-indicator.linear.thick.stop-indicator.size`, `md.comp.progress-indicator.linear.thick.track-active-indicator-space`, `md.comp.progress-indicator.linear.thick.stop-indicator.trailing-space`.

**Progress indicator - Circular** (`md.comp.progress-indicator.circular`)

| Token | Value |
| --- | --- |
| `md.comp.progress-indicator.circular.size` | 40px |
| `md.comp.progress-indicator.circular.active-indicator.thickness` | 4px |
| `md.comp.progress-indicator.circular.active-indicator.wave.amplitude` | 1.6px |
| `md.comp.progress-indicator.circular.active-indicator.wave.wavelength` | 15px |
| `md.comp.progress-indicator.circular.track-active-indicator-space` | md.sys.measurement.space50 |
| `md.comp.progress-indicator.circular.track.thickness` | 4px |
| `md.comp.progress-indicator.circular.with-wave.size` | 48px |

Left out of this table, deprecated: `md.comp.progress-indicator.circular.thick.size`, `md.comp.progress-indicator.circular.thick.active-indicator.thickness`, `md.comp.progress-indicator.circular.thick.track.thickness`, `md.comp.progress-indicator.circular.thick.track-active-indicator-space`.
<!-- /m3-spec:tokens -->

### Anatomy

![3 elements of a progress indicator.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmloz1qik-03-3P.png?alt=media>) — 2048×600, `just m3-spec-images components/progress-indicators` → `.m3-spec-cache/images/components/progress-indicators/specs-3.png`

1. Active indicator
2. Track
3. Stop indicator

### Color

![2 color roles of a linear progress indicator in light and dark themes: the active indicator and stop indicator are primary and the track is secondary container.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmloz2lzv-04-3P.png?alt=media>) — 2048×600, `just m3-spec-images components/progress-indicators` → `.m3-spec-cache/images/components/progress-indicators/specs-4.png`

Progress indicator color roles used for light and dark schemes:

1. Primary
2. Secondary container

### Measurements

Wavy indicators use **amplitude** and **wavelength** to determine the shape of the wave. The height is the overall container height.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Definitions of wave measurements for height and amplitude.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmloz3iks-05-3P.png?alt=media>) — 1004×600, `just m3-spec-images components/progress-indicators` → `.m3-spec-cache/images/components/progress-indicators/specs-5.png`

**Amplitude** measures from the center of the resting position to the center of the peak

<!-- m3-spec:cell {"share":1} -->

![Definitions of wave measurements for wavelength.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmloz3ss3-06-3P.png?alt=media>) — 1004×600, `just m3-spec-images components/progress-indicators` → `.m3-spec-cache/images/components/progress-indicators/specs-6.png`

**Wavelength** measures the distance between two adjacent peaks

<!-- /m3-spec:row -->

![Linear progress indicator measurements.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmloz4e98-07-3P.png?alt=media>) — 2048×1000, `just m3-spec-images components/progress-indicators` → `.m3-spec-cache/images/components/progress-indicators/specs-7.png`

Size measurements for linear progress indicators. The thicker variants are provided as sample measurement for makers to adjust the default version based on their use cases.

![Circular progress indicator measurements.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmloz4zbx-08-3P.png?alt=media>) — 2048×1000, `just m3-spec-images components/progress-indicators` → `.m3-spec-cache/images/components/progress-indicators/specs-8.png`

Size measurements for circular progress indicators. The thicker variants are provided as sample measurement for makers to adjust the default version based on their use cases.

![4dp padding on the left and right of the linear progress indicator.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmloz5p1v-09-3P.png?alt=media>) — 2048×600, `just m3-spec-images components/progress-indicators` → `.m3-spec-cache/images/components/progress-indicators/specs-9.png`

The linear progress indicator is inset from the edge of the screen by 4dp

## Guidelines

Video: Primary colored horizontal line fills a contrasting track from left to right and reaches the end when the app is loaded. — 2048×1000, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm37ri5xn-Progress-Indicator-A_1.mp4?alt=media>

Progress indicators communicate the status of an ongoing process

### Usage

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Use progress indicators to show the status of ongoing processes, such as loading an app, submitting a form, or saving updates.

When multiple items are loading, use a single progress indicator to show progress for the group. Don’t add progress indicators to every activity.

<!-- m3-spec:cell {"share":1} -->

Video: One progress indicator showing the loading progress for a page of podcasts. — 656×740, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0h3mssg-Progress-Indicator-B.mp4?alt=media>

**Do**

Indicate overall progress of a group of items

<!-- m3-spec:cell {"share":1} -->

Video: Two progress indicators showing the loading progress of two podcasts. — 656×740, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0h3n5x5-Progress-Indicator-C.mp4?alt=media>

**Don't**

Don’t show the progress of each activity in a group

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Choose a [loading](loading-indicator.md#overview) or [progress indicator](progress-indicators.md#overview) that corresponds to the expected wait time and kind of process.

If the wait is very long, consider allowing people to navigate away from the page while the process finishes up.

<!-- m3-spec:cell {"share":2} -->

| **Expected wait time** | **Recommendation** |
| --- | --- |
| Instant (under 200ms) | No indicator |
| Short (between 200ms and 5s) | Loading indicator |
| Long (Over 5s) | Progress indicator |

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Video: Screen without latency without progress indicator. — 656×740, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0h3nu79-Progress_Indicator-C.mp4?alt=media>

**Instant (under 200ms):** Display the content immediately

<!-- m3-spec:cell {"share":1} -->

Video: Screen with slight lag with loading indicator. — 656×740, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0h3o5um-Progress_Indicator-D.mp4?alt=media>

**Short (between 200ms and 5s):** Use a loading indicator

<!-- m3-spec:cell {"share":1} -->

Video: Screen with long lag and progress indicator. — 656×740, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm37rcxcs-Loading-Indicator-E_2.mp4?alt=media>

**Long (over 5s):** Use a progress indicator

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

There are two variants of progress indicators:

1. Linear
2. Circular

**Linear** indicators are best when placed on the edge of a container.

**Circular** indicators are best when centered in an element.

A process should be represented by the same variant of progress indicator throughout the product. For example, if refreshing uses a circular indicator in one place, it should use circular indicators everywhere.

<!-- m3-spec:cell {"share":2} -->

![1. A primary colored horizontal line fills a contrasting track from left to right. 2. A circle appears from 0 to 360 degrees.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlep5ivu-07.png?alt=media>) — 1352×600, `just m3-spec-images components/progress-indicators` → `.m3-spec-cache/images/components/progress-indicators/guidelines-1.png`

1. Linear indicator
2. Circular indicator

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Progress indicators behave differently based on the time of progress being tracked:

- **Determinate**: Known progress and wait time
- **Indeterminate**: Unknown progress and wait time

When using a **determinate** indicator, the indicator must accurately represent the progress of what it's measuring.

Use **indeterminate** indicators to show that a process is happening, but the wait time is unknown.

<!-- m3-spec:cell {"share":2} -->

Video: Linear and circular progress indicators show both determinate and indeterminate progress. — 1352×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0qw0hzu-Progress-Indicator-G.mp4?alt=media>

1. Determinate progress indicators fill from 0% to 100%
2. Indeterminate progress indicators move along a fixed track, growing and shrinking in size

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

As more information about a process becomes available, a progress indicator should change from **indeterminate** to **determinate**.

<!-- m3-spec:cell {"share":2} -->

Video: On a track, a contrasting primary-colored horizontal line grows and shrinks, then fills it from left to right as app loads. — 1352×890, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0qw2h3o-Progress-Indicator-K.mp4?alt=media>

A linear progress indicator changes from indeterminate to determinate while loading a screen

<!-- /m3-spec:row -->

### Anatomy

Video: 1. The track is a horizontal line. 2. A primary colored line over the contrasting colored track is the progress indicator. — 2048×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0qw333o-Progress-Indicator-H.mp4?alt=media>

1. Active indicator
2. Track
3. Stop indicator

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Active indicator

The active indicator shows the progress that has been made so far.

In indeterminate processes, it grows and shrinks along the track repeatedly.

<!-- m3-spec:cell {"share":2} -->

Video: A primary colored horizontal line fills a contrasting line from left to right. — 1352×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0qw3uto-Progress-Indicator-I.mp4?alt=media>

Linear indicators animate from the leading to the trailing edge along the track. Circular indicators animate from the top of the track, clockwise by default.

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The active indicator appears as soon as progress begins. At low percentages where space is limited, this should appear as a dot to help people understand that there’s progress underway.

<!-- m3-spec:cell {"share":2} -->

![A linear and circular progress indicator at 1% progress, where the active indicator has only just appeared.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlep6b3j-12.png?alt=media>) — 1352×620, `just m3-spec-images components/progress-indicators` → `.m3-spec-cache/images/components/progress-indicators/guidelines-2.png`

When progress first begins, the active indicator appears as a dot

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The active indicator has two shape options: **flat** and **wavy**. Use the shape that best fits the product’s tone.

The wavy shape can make longer processes feel less static and is best used when a more expressive style is appropriate.

When using the wavy shape, the overall height of the component changes. At very small sizes, the wavy shape may not be as visible.

<!-- m3-spec:cell {"share":2} -->

Video: Examples of flat and wavy active indicator. — 1352×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0qw4l6g-Progress-Indicator-J.mp4?alt=media>

Wavy linear indicators increase the height of the overall container

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Stop indicator

The stop indicator is a 4dp circle that marks the end of a linear determinate progress indicator to meet Material's accessibility standards.

It's not used for indeterminate or circular progress indicators.

The stop indicator is required if the track has a contrast below 3:1 with its container or the surface behind the container.

<!-- m3-spec:cell {"share":1} -->

![A primary colored horizontal line fills a contrasting line from left to right.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlep7pxt-16.png?alt=media>) — 1312×1200, `just m3-spec-images components/progress-indicators` → `.m3-spec-cache/images/components/progress-indicators/guidelines-3.png`

**Do**

Use a stop indicator when placing the progress indicator inside a container with low contrast

<!-- m3-spec:cell {"share":1} -->

![An invisible circular track fills with color from 0 to 360 degrees.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlep87pn-17.png?alt=media>) — 1312×1200, `just m3-spec-images components/progress-indicators` → `.m3-spec-cache/images/components/progress-indicators/guidelines-4.png`

**Caution**

Only remove the end stop indicator if there's a visual contrast of at least 3:1 with surrounding surfaces

<!-- /m3-spec:row -->

### Placement

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Place a linear progress indicator along the edge of a container that’s loading. If the container changes shape, place it on the edge that animates. It can also be placed in the middle of a container.

Use a single progress indicator at the top of a page to show progress of the whole group. Don’t add one for every element unless they’re activated independently.

<!-- m3-spec:cell {"share":1} -->

Video: Progress indicator at top of screen, indicating page content is loading. — 656×760, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0qw57zf-Progress-Indicator-L.mp4?alt=media>

When at the top of a screen, a progress indicator shows that all of the page content is loading

<!-- m3-spec:cell {"share":1} -->

Video: Progress indicator on a card, indicating that the card's content is loading. — 656×760, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0qw6vq0-Progress-Indicator-M.mp4?alt=media>

When attached to a card, a progress indicator shows that just the card content is loading

<!-- /m3-spec:row -->

Video: Linear indicator shows the loading progress of a selected news article in a list. — 2048×970, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm37rivp2-Progress-Indicator-N_1.mp4?alt=media>

A progress indicator on the expanding edge of a card shows that the edge may expand to show the loaded content

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Circular progress indicators should be centered directly on the container or page that's loading, such as a button or card.

When loading more items on a page, place the circular progress indicator in the empty space where the new content will appear, not overlapping existing content.

However, if the content does not take long to load, consider using a loading indicator instead.

<!-- m3-spec:cell {"share":1} -->

Video: As content loads, the screen is blank except for a circular progress indicator. — 656×892, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0qw7zgb-Progress-Indicator-O.mp4?alt=media>

A circular progress indicator can show that the page is loading

<!-- m3-spec:cell {"share":1} -->

Video: As container content loads, the container is blank except for a circular progress indicator. — 656×892, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0qw8fla-Progress-Indicator-P.mp4?alt=media>

A circular progress indicator can show where new items will appear on a page. A loading indicator also works well in this space.

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Progress indicators in buttons

A circular indicator can be placed in a button to show that the button’s action is currently in progress.

In very small buttons, use the flat shape since the wavy shape is not as visible at that size.

To ensure a minimum 3:1 contrast ratio, change the active indicator color to be the same color as the button’s icon or label text, and remove the track.

<!-- m3-spec:cell {"share":1} -->

Video: Determinate circular indicator active for 2 seconds after download button is selected, reflecting download progress. — 656×514, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0qwbhkm-Progress-Indicator-Q.mp4?alt=media>

**Do**

Use circular indicators for short, indeterminate activities under 5 seconds

<!-- m3-spec:cell {"share":1} -->

Video: Shows idea of indeterminate circular indicators active on multiple buttons as cluttered and confusing. — 656×514, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm0qwbvqt-Progress-Indicator-R.mp4?alt=media>

**Don't**

Avoid applying progress indicators to every button in a list

<!-- /m3-spec:row -->

### Responsive layout

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Right-to-left languages

Linear progress indicators should be mirrored horizontally for products using right-to-left (RTL) languages.

Circular progress indicators don’t need to be mirrored.

<!-- m3-spec:cell {"share":2} -->

![Mirrored right-to-left progress indicator.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlep96rs-25.png?alt=media>) — 1352×600, `just m3-spec-images components/progress-indicators` → `.m3-spec-cache/images/components/progress-indicators/guidelines-5.png`

Linear progress indicators can flow from right to left in right-to-left (RTL) languages

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Large screens

Circular progress indicators have flexible sizes. They can range from 24dp to 240dp, depending on the placement and the breakpoint. Avoid exceeding the minimum and maximum sizes.

Reserve very large progress indicators for large and extra-large windows, such as desktop.

<!-- m3-spec:cell {"share":2} -->

![Circular progress indicators can range in size from 24dps to 240dps.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlep9qg1-26.png?alt=media>) — 1352×600, `just m3-spec-images components/progress-indicators` → `.m3-spec-cache/images/components/progress-indicators/guidelines-6.png`

The waveform should scale with the size so the proportions look the same across sizes

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Linear progress indicators dynamically adjust to fit the width of the window or element they’re placed within, such as a card. They shouldn’t be used in any elements smaller than 40dp.

The padding on each end should be 4dp minimum, but can be modified.

<!-- m3-spec:cell {"share":2} -->

![Linear progress indicators can dynamically adjust to any width.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlepa8w9-27.png?alt=media>) — 1352×600, `just m3-spec-images components/progress-indicators` → `.m3-spec-cache/images/components/progress-indicators/guidelines-7.png`

The linear progress indicator should always span the width of the UI element it’s placed within

<!-- /m3-spec:row -->

## Accessibility

### Use cases

People should be able to do the following using the assistive technology:

- Navigate to the progress indicator
- Understand what progress the indicator is communicating

### Interaction & style

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The active indicator, which displays progress, provides visual contrast of at least 3:1 against most background colors.

<!-- m3-spec:cell {"share":2} -->

![Dark line of progress indicator stands out against the lighter colored track.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlepc1r2-01.png?alt=media>) — 1352×748, `just m3-spec-images components/progress-indicators` → `.m3-spec-cache/images/components/progress-indicators/accessibility-1.png`

The progress indicator and stop indicator provide visual contrast of at least 3:1 against most background colors

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

When integrated into another component, such as a button, make sure that the active indicator provides visual contrast of at least 3:1 against the other component.

For the active indicator, use the same color as the label text or icon. The track should be removed.

<!-- m3-spec:cell {"share":1} -->

![Circular indicator on button passes 3 to 1 contrast test.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlepcmau-02.png?alt=media>) — 656×600, `just m3-spec-images components/progress-indicators` → `.m3-spec-cache/images/components/progress-indicators/accessibility-2.png`

**Do**

Ensure the indicator’s color provides at least 3:1 contrast against the surface it's on

<!-- m3-spec:cell {"share":1} -->

![Circular indicator on button fails 3 to 1 contrast test.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlepd6dk-03.png?alt=media>) — 656×600, `just m3-spec-images components/progress-indicators` → `.m3-spec-cache/images/components/progress-indicators/accessibility-3.png`

**Don't**

Avoid using a color below 3:1 contrast

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

For linear progress indicators, the stop indicator is required if the track has a contrast below 3:1 with its container or the surface behind the container.

Essentially, the end of the track must be easy to identify.

<!-- m3-spec:cell {"share":1} -->

![Bright container holding the progress bar is on a dark surface, passing the 3:1 color contrast.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlepdozy-04.png?alt=media>) — 656×600, `just m3-spec-images components/progress-indicators` → `.m3-spec-cache/images/components/progress-indicators/accessibility-4.png`

**Do**

Only remove the stop indicator when the linear progress indicator has at least a 3:1 color contrast with surrounding containers and surfaces

<!-- m3-spec:cell {"share":1} -->

![Bright container holding progress indicator is on a bright surface, failing the 3:1 color contrast.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlepe18t-05.png?alt=media>) — 656×600, `just m3-spec-images components/progress-indicators` → `.m3-spec-cache/images/components/progress-indicators/accessibility-5.png`

**Don't**

Avoid removing the stop indicator if any adjacent containers or surfaces are below the 3:1 color contrast

<!-- /m3-spec:row -->

### Labeling elements

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Since the progress indicator is a visual cue, it needs an accessibility label to describe the kind and amount of progress made.

Use the **progress bar** accessibility role, and write an accessibility label that describes the purpose of the progress indicator. The label should include the process, such as "loading,” and the affected content, such as a page, article, or episode. For example: "Loading news article" or "Refreshing page."

<!-- m3-spec:cell {"share":2} -->

![Determinate linear progress indicator has an accessibility label of “loading news article” and role of “progressbar”.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlepereg-06.png?alt=media>) — 1352×748, `just m3-spec-images components/progress-indicators` → `.m3-spec-cache/images/components/progress-indicators/accessibility-6.png`

Progress indicator labels should explain which items are loading

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

<!-- m3-spec:cell {"share":2} -->

![Indeterminate linear progress indicator has an accessibility label of “loading my episodes” and role of “progressbar.”](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmlepf1vr-07.png?alt=media>) — 1352×696, `just m3-spec-images components/progress-indicators` → `.m3-spec-cache/images/components/progress-indicators/accessibility-7.png`

A label on an intedeterminate progress indicator on a screen which is loading a set of podcast episodes

<!-- /m3-spec:row -->
