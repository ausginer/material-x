# Bidirectionality & RTL

This is a copy. The official page wins wherever this copy differs. Official page: <https://m3.material.io/foundations/layout/bidirectionality-rtl>

Material Design 3 content by Google LLC, from the official pages above, under CC BY 4.0 (<https://creativecommons.org/licenses/by/4.0/>). Modified: converted to Markdown, without the site's chrome, images and baseline content, and with token values from tproc's store at its release ⟨2026-11-19_06-20-01⟩. This project isn't affiliated with, sponsored by or endorsed by Google. Page release 2026-11-19_06-20-01, pulled on 2026-12-02.

Design products that adapt to languages that read right-to-left (RTL)

[Over 2 billion people](https://www.w3.org/International/questions/qa-scripts.en.html) read and write in right-to-left (RTL) languages like Arabic, Hebrew, Farsi, and Urdu. Layouts should support both left-to-right (LTR) and RTL languages through mirroring and other best practices to ensure content is easy for global audiences to understand and navigate. Consider the holistic experience including [global writing](../content-design/global-writing.md#overview), localizing voice and [design principles for culturally appropriate icons](../../styles/icons.md#designing-icons).

Material's components are built to support RTL, such as naming elements and tokens as "leading" and "trailing." However, extra configuration may be needed to achieve specific RTL situations.

### Mirroring

When a layout is changed from LTR to RTL (or vice-versa), or flipped horizontally, it’s often called mirroring. UI elements and text that typically appear on the left in LTR aligns to the right. Reading flow starts from the top right corner, instead of the top left.

Not all elements mirror with RTL languages. For example, graphs and charts maintain a LTR directionality for Persian and Urdu.

![Layout in LTR and mirrored for RTL language.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmsftouf7-01.png?alt=media>) — 2704×1200, `just m3-spec-images foundations/layout/bidirectionality-rtl` → `.m3-spec-cache/images/foundations/layout/bidirectionality-rtl/tab-1-1.png`

A mirrored layout in an RTL language reverses the alignment and ordering of elements

### Text rendering

Correct text rendering is foundational for a great user experience, and it’s critical for readability and usability. Text rendering has two parts:

1. Alignment: How the edges of the text box are placed alongside other elements
2. Directionality: How text and other elements flow within a text box, like left-to-right or right-to-left

In RTL languages, text is usually right-aligned, and elements flow from right-to-left.

Common issues with RTL language rendering are text entry, cursor position, punctuation, phone numbers, and URLs.

Improperly rendering text in RTL languages can create cognitive overload and negatively impact user sentiment and trust.

![Text field incorrectly displaying the word order of an email address and cursor placement.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmsftq4kx-02-dont.png?alt=media>) — 1312×1200, `just m3-spec-images foundations/layout/bidirectionality-rtl` → `.m3-spec-cache/images/foundations/layout/bidirectionality-rtl/tab-1-2.png`

**Don't**

Don't reverse the order of the email username and domain (@google.com). The domain should always be to the right of the username. Usernames can still be written RTL, with the cursor moving to the left.

Note: This example isn’t translated to illustrate a common issue with text rendering.

![Dialog window incorrectly displaying word order decreasing readability.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmsftrw89-03-dont.png?alt=media>) — 1312×1200, `just m3-spec-images foundations/layout/bidirectionality-rtl` → `.m3-spec-cache/images/foundations/layout/bidirectionality-rtl/tab-1-3.png`

**Don't**

Don’t apply LTR directionality to RTL content, because it may scramble word order. To ensure readability across all languages, the content should have both RTL alignment and directionality.

Note: This example isn’t translated to illustrate a common issue with text rendering.

### Icons & symbols

In RTL languages, directional UI icons, like back and forward, should be mirrored. However, in Hebrew, timelines and media controls on a page should retain left-to-right directionality.

The meaning of icons and symbols can vary significantly across cultures. For additional guidance, refer to [design principles for icons](../../styles/icons.md#designing-icons).

![Back and forward icons in LTR and RTL.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmsftt2b2-04.png?alt=media>) — 1312×1200, `just m3-spec-images foundations/layout/bidirectionality-rtl` → `.m3-spec-cache/images/foundations/layout/bidirectionality-rtl/tab-1-4.png`

Back and foward icons are mirrored in RTL

![Send and question mark icons in LTR and RTL.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmsftts4z-05.png?alt=media>) — 1312×1200, `just m3-spec-images foundations/layout/bidirectionality-rtl` → `.m3-spec-cache/images/foundations/layout/bidirectionality-rtl/tab-1-5.png`

Send buttons are mirrored in RTL. Help icons are mirrored in some RTL languages, like Urdu and Persian.

### Time

Linear representations of time are often mirrored in RTL language experiences.

Linear progress indicators should move from right to left for most RTL languages, except Hebrew where it should remain LTR.

Circular representations of time remain the same.

![RTL linear progress indicator filling from right to left and circular progress indicator filling clockwise.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmsftutz2-06.png?alt=media>) — 1352×600, `just m3-spec-images foundations/layout/bidirectionality-rtl` → `.m3-spec-cache/images/foundations/layout/bidirectionality-rtl/tab-1-6.png`

1. RTL linear progress indicator starts to fill progress from the right
2. Circular progress indicators move clockwise

#### Media players

Media controls for video or audio players are always LTR.

![Media player with control and progress in LTR and all other content is RTL.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmsfu1nlp-07.png?alt=media>) — 1352×1476, `just m3-spec-images foundations/layout/bidirectionality-rtl` → `.m3-spec-cache/images/foundations/layout/bidirectionality-rtl/tab-1-7.png`

In Urdu, controls and progress for media and a podcast title are shown in LTR, while all other content is RTL

#### Clocks

For RTL languages, the directionality of time remains LTR, and clocks still turn clockwise. However, the AM/PM symbols for 12h clocks should be placed to the left. The 24-hour clock is often used in countries where the primary language isn’t English.

Clock icons, circular refresh icons, and progress indicators with arrows pointing clockwise shouldn’t be mirrored.

![24-hour clock in RTL.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmsfu311j-08.png?alt=media>) — 1312×1224, `just m3-spec-images foundations/layout/bidirectionality-rtl` → `.m3-spec-cache/images/foundations/layout/bidirectionality-rtl/tab-1-8.png`

24-hour clocks in RTL move clockwise, but mirror elements such as buttons

![12-hour clock in RTL.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmsfu4524-09.png?alt=media>) — 1312×1224, `just m3-spec-images foundations/layout/bidirectionality-rtl` → `.m3-spec-cache/images/foundations/layout/bidirectionality-rtl/tab-1-9.png`

12-hour clocks in RTL move clockwise, but mirror UI elements such as AM/PM and buttons

### Canonical layout examples

#### List-detail

The [list-detail layout](canonical-examples.md#list-detail):

- Is a single-pane at compact [breakpoints](breakpoints.md), switching between list and detail views
- Divides the window into two side-by-side panes on large screens
- Is mirrored in RTL

![RTL list layout on mobile.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmsfu5hg5-10.png?alt=media>) — 1352×1000, `just m3-spec-images foundations/layout/bidirectionality-rtl` → `.m3-spec-cache/images/foundations/layout/bidirectionality-rtl/tab-1-10.png`

List-detail mirrored for RTL, where text and other elements are aligned to the right and flow from right to left

#### Feed

Use a [feed layout](canonical-examples.md#feed) to arrange content elements like cards in a configurable grid for quick, convenient viewing of a large amount of content. The feed layout is mirrored in RTL.

![RTL feed layout.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmsfu84eb-11.png?alt=media>) — 1352×684, `just m3-spec-images foundations/layout/bidirectionality-rtl` → `.m3-spec-cache/images/foundations/layout/bidirectionality-rtl/tab-1-11.png`

Feed layout mirrored for RTL, where the order of text, grid, and other elements align to the right and flow from right to left

#### Supporting pane

Use the [supporting pane layout](canonical-examples.md#supporting-pane) to organize content into primary and secondary display areas. The supporting pane layout is mirrored in RTL.

![RTL supporting pane in an RTL language.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmsfu93jo-12.png?alt=media>) — 1352×600, `just m3-spec-images foundations/layout/bidirectionality-rtl` → `.m3-spec-cache/images/foundations/layout/bidirectionality-rtl/tab-1-12.png`

Supporting pane to the left of the primary content. Text and other elements within the pane are aligned to the right and flow from right to left.

### Component examples

#### Badges

Change the position and alignment of [badges](../../components/badges.md#overview) for RTL languages.

![Small badge on the top left of a folder icon.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmsfuadi8-13.png?alt=media>) — 656×600, `just m3-spec-images foundations/layout/bidirectionality-rtl` → `.m3-spec-cache/images/foundations/layout/bidirectionality-rtl/tab-1-13.png`

Small badge appears on the top left of the icon

![Large badge on the top left of an image icon.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmsfub9sg-14.png?alt=media>) — 656×600, `just m3-spec-images foundations/layout/bidirectionality-rtl` → `.m3-spec-cache/images/foundations/layout/bidirectionality-rtl/tab-1-14.png`

Large badge appears on the top left of the icon

#### Toolbars

[Toolbars](../../components/toolbars.md#overview) provide actions related to the current page. For RTL languages, mirror the order of the tools.

![RTL floating toolbar.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmsfucmb1-15.png?alt=media>) — 1352×600, `just m3-spec-images foundations/layout/bidirectionality-rtl` → `.m3-spec-cache/images/foundations/layout/bidirectionality-rtl/tab-1-15.png`

Mirrored floating toolbar, where the FAB appears on the left

#### App bars

[App bars](../../components/app-bars.md#overview) are placed at the top of the screen to help people navigate through a product:

- Mirror an app bar’s layout in RTL
- Flip appropriate icons, such as arrows

![4 app bars in RTL.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmsfue0zv-16.png?alt=media>) — 1352×1200, `just m3-spec-images foundations/layout/bidirectionality-rtl` → `.m3-spec-cache/images/foundations/layout/bidirectionality-rtl/tab-1-16.png`

1. RTL center-aligned, small app bars
2. RTL medium, flexible app bar
3. RTL large, flexible app bar

#### Navigation rail

The [navigation rail](../../components/navigation-rail.md#overview) is placed on the leading edge of the screen, on the left side for LTR, and on the right for RTL.

![Nav rail on the right side for an RTL language, and left side for LTR.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmsfufptj-18.png?alt=media>) — 1352×840, `just m3-spec-images foundations/layout/bidirectionality-rtl` → `.m3-spec-cache/images/foundations/layout/bidirectionality-rtl/tab-1-17.png`

Based on the language, a navigation rail is set on a screen’s leading edge:

- Right side for RTL languages
- Left side for LTR languages

#### Expanded navigation rail

Expanded navigation rails that open from the side are always placed on the leading edge of the screen, on the left for LTR languages, and on the right for RTL.

![RTL expanded navigation rail, including mirrored icons.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmsfugr2m-17.png?alt=media>) — 1352×1196, `just m3-spec-images foundations/layout/bidirectionality-rtl` → `.m3-spec-cache/images/foundations/layout/bidirectionality-rtl/tab-1-18.png`

RTL expanded navigation rails open from the leading edge and should include mirrored icons

#### Text fields

Icons in [text fields](../../components/text-fields.md#guidelines) are optional. Leading and trailing icons change their position based on LTR or RTL contexts.

![Text fields in RTL with leading and trailing icons.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmsfuhyps-19.png?alt=media>) — 1352×640, `just m3-spec-images foundations/layout/bidirectionality-rtl` → `.m3-spec-cache/images/foundations/layout/bidirectionality-rtl/tab-1-19.png`

Icons, symbols, and label text for RTL:

1. Icon signifier
2. Valid or error icon
3. Clear icon
4. Voice input icon
5. Dropdown icon
6. Image

#### Chips

The leading icon of input chips can be an icon, logo, or circular image.

The trailing icon is always aligned to the end side of the container. It’s placed on the right for LTR and on the left for RTL.

![Filter chips with checkmark icons in RTL layout.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmsfuiwrg-20.png?alt=media>) — 1352×720, `just m3-spec-images foundations/layout/bidirectionality-rtl` → `.m3-spec-cache/images/foundations/layout/bidirectionality-rtl/tab-1-20.png`

Filter chips shown in an RTL layout. Note: This example is not translated to help illustrate mirroring.

### Swipe gestures

Gestures are the ways people interact with UI elements using touch or body motion.

People can navigate horizontally between peer views like tabs and to complete actions.

RTL swiping and gestures should mirror their counterparts in LTR. If a product includes a delete icon revealed when swiped from the right for LTR languages, the same should be possible on the left for RTL languages.

![RTL list layout with swipe gesture revealing additional actions.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmsfumeds-21.png?alt=media>) — 1352×936, `just m3-spec-images foundations/layout/bidirectionality-rtl` → `.m3-spec-cache/images/foundations/layout/bidirectionality-rtl/tab-1-21.png`

Swiping reveals additional action in RTL list layout

On Android, [predictive back](https://github.com/material-components/material-components-android/blob/master/docs/foundations/PredictiveBack.md) allows people to swipe left or right on the screen to go back or dismiss modal components.

RTL predictive back features should mirror those found in a LTR context.

Video: Back swipe for RTL languages. The back swipe on a bottom sheet takes person back to previous screen of a photo feed. — 1352×2072, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmp3l3v9p-GM3_Bidirectionality_Interaction%20Gestures_6_IA_v02.mp4?alt=media>

The predictive back gesture should adjust for RTL languages
