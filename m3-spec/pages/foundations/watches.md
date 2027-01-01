# Design for watches

This is a copy. The official page wins wherever this copy differs. Official pages:

- Overview: <https://m3.material.io/foundations/watches/overview>
- Foundations: <https://m3.material.io/foundations/watches/foundations>
- Styles: <https://m3.material.io/foundations/watches/styles>
- Layout: <https://m3.material.io/foundations/watches/layout>

Material Design 3 content by Google LLC, from the official pages above, under CC BY 4.0 (<https://creativecommons.org/licenses/by/4.0/>). Modified: converted to Markdown, without the site's chrome, images and baseline content, and with token values from tproc's store at its release ⟨2026-12-17_12-20-16⟩. This project isn't affiliated with, sponsored by or endorsed by Google. Page release 2026-12-17_12-20-16, pulled on 2026-12-30.

Watches have special design considerations and interaction patterns

## Overview

### Resources

| Type | Resource |
| --- | --- |
| Design | [About M3 Expressive](https://m3.material.io/) |
| Design | [M3 Expressive on Wear OS](https://developer.android.com/design/ui/wear/guides/get-started) |
| Design | [Figma Design Kits for Wear OS](https://developer.android.com/design/ui/wear/guides/get-started/design-kits) |
| Implementation | [Android Developers: Wear OS](https://developer.android.com/training/wearables) |
| Implementation | [Jetpack Compose for Wear OS](https://developer.android.com/training/wearables/compose?version=3) |

### New in GM3 Expressive

Design expressive layouts for watches with harmonious shape, animation, color, and typography treatments. All examples shown here are based on Material for Wear OS. [More on M3 Expressive on Wear OS](https://developer.android.com/design/ui/wear/guides/get-started)

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Designed for round screens

A new shape system with edge-hugging containers and buttons creates variety and visual balance on round screens.

[More on shape system for Wear OS](https://developer.android.com/design/ui/wear/guides/get-started/apply)

<!-- m3-spec:cell {"share":2} -->

![Watch screenshots using rounded buttons, progress bars, and page indicators.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp4amaej-01.png?alt=media>) — 1004×600, `just m3-spec-images foundations/watches` → `.m3-spec-cache/images/foundations/watches/overview-1.png`

Controls for smartwatches can adapt to the form factor

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Expressive motion & springs

A new physics-based system makes interactions and transitions feel more alive, fluid, and natural.  
[More on M3 motion physics](../styles/motion/overview.md#how-it-works)

<!-- m3-spec:cell {"share":2} -->

Video: A settings screen scrolling through options. — 1004×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmq5i6utk-Platforms%20-%20WearOS%20-%20Overview%2002%20-%20IA%20-V01.mp4?alt=media>

Use motion to make interactions intuitive

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Shape morphing

With shape morphing, controls respond to show interaction. Containers change corner radius.  
[More on M3 shape morphing](../styles/shape.md#shape-morph)

<!-- m3-spec:cell {"share":2} -->

Video: A number pad with buttons morphing from rounded to squared as they are pressed. — 1004×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmq5i6n4r-Platforms%20-%20WearOS%20-%20Overview%2001%20-%20IA%20-%20v01.mp4?alt=media>

Selected buttons change shape to show interaction

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Rich color

Dynamic color and deep tonal palettes are applied in a system of [color roles](../styles/color/roles.md) to create depth and variety.

[More on color for Wear OS](https://developer.android.com/design/ui/wear/guides/styles/color)

<!-- m3-spec:cell {"share":2} -->

![A media player on a smartwatch displaying a song title, artist, and playback controls.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp4aosfu-04%20alt.png?alt=media>) — 1004×600, `just m3-spec-images foundations/watches` → `.m3-spec-cache/images/foundations/watches/overview-2.png`

The color system includes three main colors and specific color roles to create depth and variety

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### New type roles

Along with an updated and optimized [type scale](https://developer.android.com/design/ui/wear/guides/styles/typography/type-scale-tokens), new styles serve specific use cases for watches:

- [Arc](https://developer.android.com/design/ui/wear/guides/styles/typography/apply#arc-styles) text for curved titles
- [Numeral](https://developer.android.com/design/ui/wear/guides/styles/typography/apply#numeral-styles) text for bigger, stylized text

[More on typography for Wear OS](https://developer.android.com/design/ui/wear/guides/styles/typography)

<!-- m3-spec:cell {"share":2} -->

![3 smartwatch screens showing a fitness tracker, a timer, and a calendar notification using Roboto Flex.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp4antdv-05.png?alt=media>) — 1004×600, `just m3-spec-images foundations/watches` → `.m3-spec-cache/images/foundations/watches/overview-3.png`

The baseline type scale is optimized for round screens to keep text legible in a compact space

<!-- /m3-spec:row -->

## Foundations

### Resources

| Type | Resource |
| --- | --- |
| Design | [Get Started with M3 Expressive](https://m3.material.io/get-started) |
| Design | [UI Design for Wear OS](https://developer.android.com/design/ui/wear/guides/get-started/design-for-wearables) |
| Design | [Figma Design Kits for Wear OS](https://developer.android.com/design/ui/wear/guides/get-started/design-kits) |
| Implementation | [Android Developers: Wear OS](https://developer.android.com/training/wearables) |
| Implementation | [Jetpack Compose for Wear OS](https://developer.android.com/training/wearables/compose?version=3) |

### Anatomy

#### The watch face

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Watch faces display the time, as well as other information and can provide access to other functions through apps and tiles.  
They can also include complications, self-contained details that can show contextual info like heart rate or progress.  
Ongoing activities on the watch face show in-progress actions, like a stopwatch countdown or a workout timer.

<!-- m3-spec:cell {"share":1} -->

![A watch face with hands showing analog time readout, and complications showing the date in a calendar, heart rate, water consumption, and weather.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp4b8pnm-01.png?alt=media>) — 656×656, `just m3-spec-images foundations/watches` → `.m3-spec-cache/images/foundations/watches/foundations-1.png`

**Complications** are details on the watch face that can be customized for style or function

<!-- m3-spec:cell {"share":1} -->

![A watch face with an entry point for an ongoing exercise activity.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp4b9kvw-02.png?alt=media>) — 656×656, `just m3-spec-images foundations/watches` → `.m3-spec-cache/images/foundations/watches/foundations-2.png`

**1. Ongoing activities**, like timers, media players, or workouts, can be accessed from the watch face

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Physical buttons

Wearable devices can have a variety input surfaces, which include physical buttons and controls.

<!-- m3-spec:cell {"share":2} -->

![3 watch faces with indications showing the locations of a rotating side button, system button, and multifuction button.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp4bb056-04.png?alt=media>) — 1352×656, `just m3-spec-images foundations/watches` → `.m3-spec-cache/images/foundations/watches/foundations-3.png`

1. Rotating side buttons: Used for volume control, or to scroll through options or lists
2. System buttons: Dedicated to OS functions like powering on and off, and cannot be customized
3. Multifunction buttons: Used by apps for custom actions like starting and stopping a stopwatch

<!-- /m3-spec:row -->

### Design principles

- Tailor layouts for different screen sizes with [adaptive design](https://developer.android.com/design/ui/wear/guides/foundations/adaptive-design)
- Design for short interactions to conserve battery
- Focus on one or two tasks at a time rather than a full app experience
- Test designs in situations that involve movement to make sure the design is usable at a glance

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Calendar screen with date, time of dentist appointment, and more button.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp4bcxbd-05-do.png?alt=media>) — 1004×600, `just m3-spec-images foundations/watches` → `.m3-spec-cache/images/foundations/watches/foundations-4.png`

**Do**

At-a-glance views allow people to quickly see calendar events

<!-- m3-spec:cell {"share":1} -->

![3 columns with times, dates, and appointment names cut off.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp4bdrul-06-dont.png?alt=media>) — 1004×600, `just m3-spec-images foundations/watches` → `.m3-spec-cache/images/foundations/watches/foundations-5.png`

**Don't**

Don't create complex and detailed apps such as a calendar grid

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Always relevant

Watches are always with people. Consider how to update app content based on context, such as time, place, and activity.

<!-- m3-spec:cell {"share":2} -->

![A map search for a garden’s location on a watch and on a phone.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp4befpv-07.png?alt=media>) — 1352×600, `just m3-spec-images foundations/watches` → `.m3-spec-cache/images/foundations/watches/foundations-6.png`

Navigation on a watch complements the experience on a phone

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Works offline

Design for slow connections and offline use, such as exercising and commuting.

<!-- m3-spec:cell {"share":2} -->

![2 watches: 1 with offline music downloads list. 1 with a dialog about no internet connection with dismiss and accept buttons.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp4bf7c4-08.png?alt=media>) — 1352×636, `just m3-spec-images foundations/watches` → `.m3-spec-cache/images/foundations/watches/foundations-7.png`

The network state can be communicated through:

1. An offline icon
2. A dialog

<!-- /m3-spec:row -->

### Interaction patterns

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Cross-device experiences

Watches are often dependent on connected phones for functionality or complex interactions. In some cases, a watch and a phone are used together to accomplish different parts of the same task.

Consider how experiences can be consistent and complement the strengths of each device.

[More on multidevice development for Android](https://developer.android.com/multi-device-development)

<!-- m3-spec:cell {"share":2} -->

![A contact entry shown on a phone and a watch, with options to call or message.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp4bg988-09-do.png?alt=media>) — 1352×600, `just m3-spec-images foundations/watches` → `.m3-spec-cache/images/foundations/watches/foundations-8.png`

**Do**

Consider which actions are appropriate for each device

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Always on displays

Watches can have always on displays, which allow ambient content to be shown when the watch isn’t in use.

This are especially helpful for ongoing experiences like a timer or a workout that should remain in view. Because they remain on the screen for long time periods, consider limiting the number of pixels that are illuminated.

[More on always-on apps and system ambient mode in Wear OS](https://developer.android.com/training/wearables/always-on)

<!-- m3-spec:cell {"share":2} -->

![A watch face showing progress through a task and the current time.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp4bgxlg-10.png?alt=media>) — 1004×600, `just m3-spec-images foundations/watches` → `.m3-spec-cache/images/foundations/watches/foundations-9.png`

Limit the number of illuminated pixels for a display that's always on

<!-- /m3-spec:row -->

## Styles

### Resources

| Type | Resource |
| --- | --- |
| Design | [M3 Expressive on Wear OS](https://developer.android.com/design/ui/wear/guides/get-started) |
| Design | [Typography for Wear OS](https://developer.android.com/design/ui/wear/guides/styles/typography) |
| Design | [Color for Wear OS](https://developer.android.com/design/ui/wear/guides/styles/color) |
| Design | [Motion for Wear OS](https://developer.android.com/design/ui/wear/guides/get-started/apply#shape-motion) |
| Implementation | [Android Developers: Wear OS](https://developer.android.com/training/wearables) |
| Implementation | [Jetpack Compose for Wear OS](https://developer.android.com/training/wearables/compose?version=3) |

### Typography

GM3 Expressive adds two type styles specially designed for watches. [More on the type scale for Wear OS](https://developer.android.com/design/ui/wear/guides/styles/typography/type-scale-tokens)

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Numerals

Numeral text styles display numbers, usually only a few digits at a time. This text can take on more expressive properties at larger display sizes without the accommodations usually required by text that must be localized.

<!-- m3-spec:cell {"share":2} -->

![A watch face with an indication for the numeral text style used to show the time.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp4bxhlf-22.png?alt=media>) — 1004×600, `just m3-spec-images foundations/watches` → `.m3-spec-cache/images/foundations/watches/styles-1.png`

1. Numeral Large

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Arc text

Arc text is specially designed for text following a curved path on a round screen, such as page titles, confirmation overlays, or a call to action. It optimizes character spacing for text displayed along a curve at the top or bottom of a round screen.

<!-- m3-spec:cell {"share":2} -->

![A close-up of a watch face with arc text showing “check your phone” hugging the bottom bevel of a round screen.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp4byceo-23.png?alt=media>) — 1004×600, `just m3-spec-images foundations/watches` → `.m3-spec-cache/images/foundations/watches/styles-2.png`

1. Arc Large

<!-- /m3-spec:row -->

### Color

Material for Wear OS provides a custom [color system](https://developer.android.com/design/ui/wear/guides/styles/color/system) to create vibrant experiences and clear visual hierarchy.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Build from black

Watches are designed with a black background, instead of the tinted background that phones use.

<!-- m3-spec:cell {"share":2} -->

![2 watch screens showing sleeping app and a number picker.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp4bz1nw-1.png?alt=media>) — 1352×600, `just m3-spec-images foundations/watches` → `.m3-spec-cache/images/foundations/watches/styles-3.png`

Watches use a black background to conserve battery

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Color roles

Since watches are used throughout the day, color [tokens](design-tokens.md#overview) for Wear OS are specifically tailored for dark themes in low-light environments and light themes for daylight environments.

[More on color roles for Wear OS](https://developer.android.com/design/ui/wear/guides/styles/color/roles-tokens)

<!-- m3-spec:cell {"share":1} -->

![3 examples of “Accept” and “Decline” buttons that are legible.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp4bzy9c-21.png?alt=media>) — 656×600, `just m3-spec-images foundations/watches` → `.m3-spec-cache/images/foundations/watches/styles-4.png`

**Do**

Buttons with (2) **on primary** on (1) **primary** and (4) **on** **primary container** on (3) **primary container** stay legible as the contrast level changes

<!-- m3-spec:cell {"share":1} -->

![Buttons with (2) primary dim on (1) primary or (4) primary dim on (3) primary container become illegible as contrast levels shift](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp4c1f7y-22.png?alt=media>) — 656×600, `just m3-spec-images foundations/watches` → `.m3-spec-cache/images/foundations/watches/styles-5.png`

**Don't**

Buttons with (2) **primary dim** on (1) **primary** or (4) **primary dim** on (3) **primary container** become illegible as contrast levels shift

<!-- /m3-spec:row -->

#### Recommended color combinations for Wear OS

Below are some common color pairings that can help establish priority, function, and elevation.

- Use **primary dim** to highlight important elements and **tertiary** to provide standout feedback, such as tap responses
- When the main action isn't clear, use **tertiary** and **primary** for main actions and **secondary container** for complementary actions
- Use **secondary** and **primary container** to show two equally important options or containers, while maintaining contrast

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Three buttons, with the center one in Primary and side ones in Primary Dim.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp4c3ekq-23.png?alt=media>) — 656×600, `just m3-spec-images foundations/watches` → `.m3-spec-cache/images/foundations/watches/styles-6.png`

1. Primary
2. Primary dim

<!-- m3-spec:cell {"share":1} -->

![A number pad with most keys in Primary Dim and the pressed key in Tertiary.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp4c4fsb-24.png?alt=media>) — 656×600, `just m3-spec-images foundations/watches` → `.m3-spec-cache/images/foundations/watches/styles-7.png`

1. Primary dim
2. Tertiary

<!-- m3-spec:cell {"share":1} -->

![Call button in tertiary color, open button in primary color and open on phone button in secondary-container.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp4c72hg-28.png?alt=media>) — 656×600, `just m3-spec-images foundations/watches` → `.m3-spec-cache/images/foundations/watches/styles-8.png`

1. Tertiary
2. Primary
3. Secondary container

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![accept button in primary and delete button in primary container.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp4c6oau-30.png?alt=media>) — 656×600, `just m3-spec-images foundations/watches` → `.m3-spec-cache/images/foundations/watches/styles-9.png`

1. Primary
2. Tertiary
3. Primary container

<!-- m3-spec:cell {"share":1} -->

![Plus button in primary color, date button is in tertiary color and appointment summary is in primary container color.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp4cam7e-27.png?alt=media>) — 656×600, `just m3-spec-images foundations/watches` → `.m3-spec-cache/images/foundations/watches/styles-10.png`

1. Primary dim
2. Tertiary dim

<!-- m3-spec:cell {"share":1} -->

![Bicycle button in primary, weight button in tertiary dim.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp4c7zvn-31.png?alt=media>) — 656×600, `just m3-spec-images foundations/watches` → `.m3-spec-cache/images/foundations/watches/styles-11.png`

1. Primary
2. Tertiary dim

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

### Motion and transitions

Expressive motion makes interactions feel more alive, fluid, and natural. Use transitions give intuitive feedback to show how an app works, such as standard patterns for changes in state or hierarchy.  
[More on shape and motion for Wear OS](https://developer.android.com/design/ui/wear/guides/get-started/apply#shape-motion)

<!-- m3-spec:cell {"share":1} -->

Video: A settings screen scrolling through options. — 1004×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmq5ib9cq-Platforms%20-%20WearOS%20-%20Overview%2002%20-%20IA%20-V01.mp4?alt=media>

Use expressive motion to show items selected

<!-- /m3-spec:row -->

### Haptics

Haptics are tactile effects used to grab a person’s attention for something important, or add emphasis to an interaction on the screen. You can use haptics to provide responsive feedback to scrolling and selecting items from a list, or controlling volume.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Use system-defined patterns and tokens (when available) to reinforce interaction expectations. Synchronize haptics with UI motion and sound to provide richer feedback.

- Use stronger haptics for key interactions, such as a payment confirmation
- Use subtler haptics for precision interactions, such as scrolling through a list

[More on haptics for Wear OS](https://developer.android.com/develop/ui/views/haptics/haptics-principles)

<!-- m3-spec:cell {"share":2} -->

![2 watch faces with lines indicating haptics for a payment being accepted and scrolling through notifications.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp4c8vp7-x.png?alt=media>) — 1352×600, `just m3-spec-images foundations/watches` → `.m3-spec-cache/images/foundations/watches/styles-12.png`

Use stronger haptics for key interactions and subtler feedback for precision interactions

<!-- /m3-spec:row -->

## Layout

### Resources

| Type | Resource |
| --- | --- |
| Design | [Wear OS common design layouts](https://developer.android.com/design/ui/wear/guides/foundations/common-layouts) |
| Design | [Adaptive layout for Wear OS](https://developer.android.com/design/ui/wear/guides/foundations/adaptive-design) |
| Design | [Figma Design Kit for Wear OS Apps](https://www.figma.com/community/file/1506418396052412186) |
| Design | [Figma Design Kit for Wear OS Tiles](https://www.figma.com/community/file/1507852095734722321/m3-wear-os-tiles-design-kit?fuid=1348995927136540612) |
| Implementation | [Android Developers: Wear OS](https://developer.android.com/training/wearables) |

### Layout principles

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![A social networking scrolling screen showing Followers, sorting and search.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp4d4yba-01.png?alt=media>) — 656×600, `just m3-spec-images foundations/watches` → `.m3-spec-cache/images/foundations/watches/layout-1.png`

**Prioritize content**

Place the most important information at the top of the screen.

<!-- m3-spec:cell {"share":1} -->

![An audio interface showing headphones are connected with volume indicator and controls.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp4d5pli-02.png?alt=media>) — 656×600, `just m3-spec-images foundations/watches` → `.m3-spec-cache/images/foundations/watches/layout-2.png`

**Limit choices**

Reduce the number of actions to prevent decision fatigue. Focus on critical tasks to help people get things done within seconds.

<!-- m3-spec:cell {"share":1} -->

![A dialog confirming device access to call log and contacts.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp4d6ew9-03.png?alt=media>) — 656×600, `just m3-spec-images foundations/watches` → `.m3-spec-cache/images/foundations/watches/layout-3.png`

**Simplify navigation**

Use a clear, shallow hierarchy so people don't get lost in complex menus. Aim to display content and navigation inline.

<!-- /m3-spec:row -->

### Standard layouts

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

For scrolling and non-scrolling apps:

- The time is shown on most app screens
- Edge-hugging buttons are used for round screens
- Show an indicator if more content is available on a scrolling apps

Wear OS offers [Figma Design Kits](https://developer.android.com/design/ui/wear/guides/get-started/design-kits) for standard layouts, with components, styles, and variables.

<!-- m3-spec:cell {"share":2} -->

![A watch screen showing a social media app and a watch screen showing a timer with element indicators.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp4d7u52-04.png?alt=media>) — 1352×600, `just m3-spec-images foundations/watches` → `.m3-spec-cache/images/foundations/watches/layout-4.png`

1. Time text
2. Page title
3. Scroll indicator
4. Action button

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Non-scrolling layouts

Non-scrolling layouts are for focused tasks or single-screen interactions where all content fits within the display, such as:

- Media players
- Pickers and switchers
- Fitness tracking screens
- Confirmation dialogs

[More on non-scrolling layouts for Wear OS](https://developer.android.com/design/ui/wear/guides/surfaces/apps/layouts/scrolling)

<!-- m3-spec:cell {"share":1} -->

![A non-scrollable timer with current time 9:30, timer set for 00:25:52, and a start button.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp4d8mdi-05.png?alt=media>) — 1004×600, `just m3-spec-images foundations/watches` → `.m3-spec-cache/images/foundations/watches/layout-5.png`

Use non-scrolling layouts for focused tasks like a timer

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Scrolling layouts

Scrolling layouts can show content that exceeds the screen height, such as lists or dialogs. These might include:

- Message threads
- Contact lists
- Menu options

[More on scrolling layouts for Wear OS](https://developer.android.com/design/ui/wear/guides/surfaces/apps/layouts/scrolling)

<!-- m3-spec:cell {"share":1} -->

![A scrollable layout with current time, search button, 1st follower and avatar on screen, and two followers off screen.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp4d98d6-06.png?alt=media>) — 1004×600, `just m3-spec-images foundations/watches` → `.m3-spec-cache/images/foundations/watches/layout-6.png`

Lists use scrolling layouts to show additional options

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Tiles

Tiles (or widgets) are designed for glanceability. Use them to show timely updates or to help people perform frequent tasks quickly, such as checking progress towards a goal or viewing the weather.

Tiles are accessible with a swipe from the watch face. They have a fixed screen height and don't scroll.

[More on tiles for Wear OS](https://developer.android.com/design/ui/wear/guides/foundations/common-layouts/tiles)

<!-- m3-spec:cell {"share":1} -->

![Icon buttons for meditation, running, cycling, and a More button](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp4dbada-07.png?alt=media>) — 1004×600, `just m3-spec-images foundations/watches` → `.m3-spec-cache/images/foundations/watches/layout-7.png`

Use tiles for quick access to to a few key options

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Notifications

Notifications can be expanded to offer more interactions, such as replying to a message, opening a location on a map, or playing a song.

Wear OS provides notification templates for instant messaging and calendar events.

[More on notifications for Wear OS](https://developer.android.com/training/wearables/notifications)

<!-- m3-spec:cell {"share":1} -->

![A message notification shown in a drawer with dimmed notifications above and below.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp4dbzlj-08.png?alt=media>) — 1004×600, `just m3-spec-images foundations/watches` → `.m3-spec-cache/images/foundations/watches/layout-8.png`

Notifications should offer easy access to more interactions

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Adaptive layout

Adaptive design allows apps to adapt to different screen sizes and device contexts. On Wear OS, this means apps scale and reorganize to maximize the available space on both small and large round displays. [The Material 3 Compose component library](https://developer.android.com/jetpack/androidx/releases/compose-material3) has built-in adaptive behavior.

- Design for small screens first: Start by designing for the smallest common screen size
- Use percentages: Define margins and padding using percentages rather than fixed pixel values. This prevents clipping and ensures content remains centered and proportional as the screen size increases.
- Add value on larger screens: Use the extra space on screens larger to show more content, such as additional buttons, text lines, or data visualizations
- Test all font sizes: Font scaling and accessibility settings such as bold text may cause changes in the size of UI elements

[More on adaptive layout for Wear OS](https://developer.android.com/design/ui/wear/guides/foundations/adaptive-design)

<!-- m3-spec:cell {"share":1} -->

![5, 10, and 15 minute alarm buttons plus an edge-hugging more button.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp4dcvb2-09.png?alt=media>) — 1004×600, `just m3-spec-images foundations/watches` → `.m3-spec-cache/images/foundations/watches/layout-9.png`

Design for small screens first, starting with a 192dp size watch

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

<!-- m3-spec:cell {"share":1} -->

![5, 10, 15, 20 & 30 minute alarm buttons plus an edge-hugging more button.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp4dg8dm-10.png?alt=media>) — 1004×600, `just m3-spec-images foundations/watches` → `.m3-spec-cache/images/foundations/watches/layout-10.png`

Show more content on devices that are larger than 225dp

<!-- /m3-spec:row -->
