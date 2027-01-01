# Badges

This is a copy. The official page wins wherever this copy differs. Official pages:

- Overview: <https://m3.material.io/components/badges/overview>
- Specs: <https://m3.material.io/components/badges/specs>
- Guidelines: <https://m3.material.io/components/badges/guidelines>
- Accessibility: <https://m3.material.io/components/badges/accessibility>

Material Design 3 content by Google LLC, from the official pages above, under CC BY 4.0 (<https://creativecommons.org/licenses/by/4.0/>). Modified: converted to Markdown, without the site's chrome, images and baseline content, and with token values from tproc's store at its release ⟨2026-12-01_23-50-07⟩. This project isn't affiliated with, sponsored by or endorsed by Google. Page release 2026-12-17_12-20-16, pulled on 2026-12-30.

## Overview

- Can contain labels or numbers
- Two variants: small and large
- Anchor badges inside the icon bounding box, at the upper trailing edge of the icon
- Limit content to four characters, including a **+**
- Keep the default color mapping

![3 icons with badges. 1 is a small dot. 2 is a larger circle with a 1 digit number. 3 is an oval with a 4 digit number.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fme8hopxl-01.png?alt=media>) — 2048×600, `just m3-spec-images components/badges` → `.m3-spec-cache/images/components/badges/overview-1.png`

1. Small badge on a navigation item
2. Large badge on a navigation item
3. Large badge with max characters on a navigation item

### Availability & resources

The status of this component on each platform is on the official page: <https://m3.material.io/components/badges/overview>.

### Differences from M2

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

- Color: New color mappings and compatibility with [dynamic color](../styles/color/dynamic.md#choosing-a-source)

<!-- m3-spec:cell {"share":2} -->

![Navigation bar showing 4 icons with different badge variants in a bright red color.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fme8hz0r2-02.png?alt=media>) — 1352×600, `just m3-spec-images components/badges` → `.m3-spec-cache/images/components/badges/overview-2.png`

Badges have new color mappings

<!-- /m3-spec:row -->

## Specs

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![5 aspects of badge anatomy on a navigation bar.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmamlcpos-1-3P.png?alt=media>) — 1004×600, `just m3-spec-images components/badges` → `.m3-spec-cache/images/components/badges/specs-1.png`

Navigation bar

1. Small badge
2. Large badge container
3. Large badge label
4. Large badge maximum character count container
5. Large badge maximum character count label

<!-- m3-spec:cell {"share":1} -->

![5 aspects of badge anatomy on a navigation rail.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmamlee0o-2-3P.png?alt=media>) — 1004×600, `just m3-spec-images components/badges` → `.m3-spec-cache/images/components/badges/specs-2.png`

Navigation rail

1. Small badge
2. Large badge container
3. Large badge label
4. Large badge maximum character count container
5. Large badge maximum character count label

<!-- /m3-spec:row -->

### Tokens & specs

Browse the component elements, attributes, tokens, and their values.

<!-- m3-spec:tokens {"type":"TOKEN_TABLE","componentId":"59a1b3a9a90ca8b3"} -->
Token values from tproc's store at release 2026-12-01_23-50-07, in the rendered context.

**Badges** (`md.comp.badge`)

| Token | Value |
| --- | --- |
| `md.comp.badge.large.label-text.type` | font-name: md.comp.badge.large.label-text.font; font-weight: md.comp.badge.large.label-text.weight; font-size: md.comp.badge.large.label-text.size; font-tracking: md.comp.badge.large.label-text.tracking; line-height: md.comp.badge.large.label-text.line-height |
| `md.comp.badge.large.label-text.font` | md.sys.typescale.label-small.font |
| `md.comp.badge.large.label-text.weight` | md.sys.typescale.label-small.weight |
| `md.comp.badge.large.label-text.size` | md.sys.typescale.label-small.size |
| `md.comp.badge.large.label-text.line-height` | md.sys.typescale.label-small.line-height |
| `md.comp.badge.large.label-text.tracking` | md.sys.typescale.label-small.tracking |
| `md.comp.badge.large.label-text.color` | md.sys.color.on-error |
| `md.comp.badge.large.size` | 16px |
| `md.comp.badge.large.shape` | md.sys.shape.corner.full |
| `md.comp.badge.large.color` | md.sys.color.error |
| `md.comp.badge.size` | 6px |
| `md.comp.badge.shape` | md.sys.shape.corner.full |
| `md.comp.badge.color` | md.sys.color.error |
<!-- /m3-spec:tokens -->

### Color

Color values are implemented through [design tokens](../foundations/design-tokens.md#overview). For design, this means working with color values that correspond with tokens. For implementation, a color value will be a token that references a value. [Learn more about design tokens](../foundations/design-tokens.md#overview)

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![5 applications of badge color on light and dark theme navigation bars.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmg0yc68n-03-3P.png?alt=media>) — size not given, `just m3-spec-images components/badges` → `.m3-spec-cache/images/components/badges/specs-3.png`

Badge color roles used for light and dark schemes in navigation bar:

1. Error
2. Error
3. On error
4. On error
5. Error

<!-- m3-spec:cell {"share":1} -->

![5 applications of badge color on light and dark theme navigation rails.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Flz9ep1tz-4.png?alt=media>) — 1004×1200, `just m3-spec-images components/badges` → `.m3-spec-cache/images/components/badges/specs-4.png`

Badge color roles used for light and dark schemes in navigation rail:

1. Error
2. On error
3. Error
4. On error
5. Error

<!-- /m3-spec:row -->

### Measurements

![Annotation of badge sizes, padding, and measurements from the corner of the icon to the badge opposite corner.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Flz9eqf8f-badge_layout-correct.png?alt=media>) — 2048×668, `just m3-spec-images components/badges` → `.m3-spec-cache/images/components/badges/specs-5.png`

Badge padding and size measurements

| Attribute | Value |
| --- | --- |
| Small badge shape | 3dp corner radius |
| Small badge size (HxW) | 6dp |
| Large badge shape | 8dp corner radius |
| Large badge one digit size (HxW) | 16dp |
| Large badge max character count size (HxW) | 16x34dp |
| Small badge: distance from top trailing icon corner to bottom leading badge corner (HxW) | 6x6dp |
| Large badge: distance from top trailing icon corner to bottom leading badge corner (HxW) | 14x12dp |
| Large badge padding between badge and text container | 4dp |

### Configuration

Different badges are shown on navigation destinations in various [states.](../foundations/interaction/states.md#overview)

![Diagram of 3 badge variations shown on navigation destinations in various states.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Flz9eqsps-6.png?alt=media>) — 2048×1174, `just m3-spec-images components/badges` → `.m3-spec-cache/images/components/badges/specs-6.png`

1. Inactive with label - small badge
2. Inactive with label - large badge
3. Inactive with label - large badge max character count
4. Inactive - small badge
5. Inactive - large badge
6. Inactive - large badge max character count
7. Active with label - small badge
8. Active with label - large badge
9. Active with label - large badge max character count
10. Active nav bar no label - small badge
11. Active nav bar no label - large badge
12. Active nav bar no label - large badge max character count
13. Active nav rail no label - small badge
14. Active nav rail no label - large badge
15. Active nav rail no label - large badge max character count

## Guidelines

![Diagram of 4 badges in different configurations on a navigation bar's destination icons.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmg0wmkr4-01.png?alt=media>) — size not given, `just m3-spec-images components/badges` → `.m3-spec-cache/images/components/badges/guidelines-1.png`

Large badges and a small badge in a navigation bar

### Usage

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Badges are used to indicate a notification, item count, or other information relating to a navigation destination. They are placed on the ending edge of icons, typically within other components.

There are two variants:

1. Small badge
2. Large badge

<!-- m3-spec:cell {"share":2} -->

![Diagram of 4 badges in different configurations on a navigation bar's destination icons.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmg0wmphl-02.png?alt=media>) — size not given, `just m3-spec-images components/badges` → `.m3-spec-cache/images/components/badges/guidelines-2.png`

Navigation bar with four badges

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

A **small badge** is a simple circle, used to indicate an unread notification.

A **large badge** contains label text communicating item count information.

<!-- m3-spec:cell {"share":1} -->

![A small badge is a circle with no characters.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmi46ui92-03.png?alt=media>) — 656×600, `just m3-spec-images components/badges` → `.m3-spec-cache/images/components/badges/guidelines-3.png`

Small badge

<!-- m3-spec:cell {"share":1} -->

![A large badge holds 4 characters and expands its container's width but not height.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmi46uzu8-04.png?alt=media>) — 656×600, `just m3-spec-images components/badges` → `.m3-spec-cache/images/components/badges/guidelines-4.png`

Large badge

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### With other components

Badges are most commonly used within other components, such as [navigation bar](navigation-bar.md#overview), [navigation rail](navigation-rail.md#overview), [app bars](app-bars.md#overview), and [tabs](tabs.md#overview).

<!-- m3-spec:cell {"share":2} -->

![Navigation bar with 3 icon buttons. 2 icons buttons have badges and 1 doesn't.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flvm8dp3k-5.png?alt=media>) — 1352×600, `just m3-spec-images components/badges` → `.m3-spec-cache/images/components/badges/guidelines-5.png`

In navigation bars, hide the badge once the destination has been selected

<!-- /m3-spec:row -->

### Anatomy

![Small and large badges on 2 icon buttons.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flvm8fkil-7.png?alt=media>) — 2048×600, `just m3-spec-images components/badges` → `.m3-spec-cache/images/components/badges/guidelines-6.png`

1. Small badge
2. Large badge container
3. Large badge label

### Container

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

There are two container options for the badge:

- Small badge with no text
- Large badge with text

<!-- m3-spec:cell {"share":1} -->

![A small badge on a navigation item.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmg0womos-07.png?alt=media>) — size not given, `just m3-spec-images components/badges` → `.m3-spec-cache/images/components/badges/guidelines-7.png`

A small badge uses only shape to indicate a status change or new notification

<!-- m3-spec:cell {"share":1} -->

![Number 10 displayed within large badge on a navigation item.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fme8jybps-08.png?alt=media>) — 656×600, `just m3-spec-images components/badges` → `.m3-spec-cache/images/components/badges/guidelines-8.png`

A large badge displays a number within a container to indicate a quantifiable status change related to a destination

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Badge containers are anchored inside the icon bounding box. As the number count increases for large badges, their width expands, but keeps the same placement.

Badges use a color intended to stand out against labels, icons, and navigation elements. Use the default color mapping to avoid color conflict issues.

<!-- m3-spec:cell {"share":1} -->

![Small and large badges on the left side of 2 navigation items in a right-to-left language.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fme8k2962-9-do.png?alt=media>) — 656×600, `just m3-spec-images components/badges` → `.m3-spec-cache/images/components/badges/guidelines-9.png`

**Do**

Change the position of the badge for right-to-left languages

<!-- m3-spec:cell {"share":1} -->

![Small and large badges at random positions on 3 icon buttons on a navigation rail.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fme8k2vet-10-dont.png?alt=media>) — 656×600, `just m3-spec-images components/badges` → `.m3-spec-cache/images/components/badges/guidelines-10.png`

**Don't**

Badges have fixed positions. Don’t change the position of the badge arbitrarily or place the badge over the icon.

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Small and large badges in default red color on 3 navigation items.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmg0wr0gz-11_do.png?alt=media>) — size not given, `just m3-spec-images components/badges` → `.m3-spec-cache/images/components/badges/guidelines-11.png`

**Do**

Use the default badge color

<!-- m3-spec:cell {"share":1} -->

![Small and large badges in custom colors on 3 navigation items.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmg0wr4mw-12_dont.png?alt=media>) — size not given, `just m3-spec-images components/badges` → `.m3-spec-cache/images/components/badges/guidelines-12.png`

**Don't**

Avoid using custom color roles for the badge container and label text. If custom roles are necessary, make sure they have contrast of at least 3:1.

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Label text

Label large badges with counts or a status. The maximum number of characters within large badge label text is four, including a + to indicate more.

<!-- m3-spec:cell {"share":2} -->

![4 icons with increasing number badges. The badges represent quantities, using a "+" symbol for quantities over 999.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fme8ks60f-13.png?alt=media>) — 1352×600, `just m3-spec-images components/badges` → `.m3-spec-cache/images/components/badges/guidelines-13.png`

Large badges with one to four characters

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Use the recommended maximum character count to ensure labels don’t extend beyond the badge container.

<!-- m3-spec:cell {"share":1} -->

![4-digit numbers condensed to a 3-digit badge with "+" to fit the badge container's width.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmg0wrqi2-14_do.png?alt=media>) — size not given, `just m3-spec-images components/badges` → `.m3-spec-cache/images/components/badges/guidelines-14.png`

**Do**

Truncate badge labels as needed

<!-- m3-spec:cell {"share":1} -->

![4-digit and 5-digit number badges on navigation items exceed the badge container's width and get cut off at the edge.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmg0wru4w-15_dont.png?alt=media>) — size not given, `just m3-spec-images components/badges` → `.m3-spec-cache/images/components/badges/guidelines-15.png`

**Don't**

Don’t let the badge get cut off or collide with another element

<!-- /m3-spec:row -->

### Placement

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Large badge to the right of a navigation rail item.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmg0wsl1o-16_do.png?alt=media>) — size not given, `just m3-spec-images components/badges` → `.m3-spec-cache/images/components/badges/guidelines-16.png`

**Do**

Use a large badge to show count information when visual collisions aren’t an issue, such as in a navigation rail

<!-- m3-spec:cell {"share":1} -->

![Small badge on an icon button in an app bar.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fme8kxkle-17_caution.png?alt=media>) — 1004×600, `just m3-spec-images components/badges` → `.m3-spec-cache/images/components/badges/guidelines-17.png`

**Caution**

Use a small badge when spaces are tightly constrained, such as app bars. Small badges won’t run into the edge of the screen.

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Large badge placed at the end of a tab.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fme8kyp7i-18_do.png?alt=media>) — 1004×600, `just m3-spec-images components/badges` → `.m3-spec-cache/images/components/badges/guidelines-18.png`

**Do**

When an icon with a badge is followed by text or another element, place a large badge at the trailing edge

<!-- m3-spec:cell {"share":1} -->

![Large badge overlapping the icon and text in a tab.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fme8kzbcm-19_dont.png?alt=media>) — 1004×600, `just m3-spec-images components/badges` → `.m3-spec-cache/images/components/badges/guidelines-19.png`

**Don't**

Avoid using a large badge when it might overlap with a trailing element. Either place it at the trailing edge or use a small badge instead.

<!-- /m3-spec:row -->

## Accessibility

### Use cases

People should be able to use assistive technology to:

- Understand the dynamic information conveyed in badges, such as counts or labels
- Address badge announcements by selecting corresponding navigation destinations

### Interaction & style

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Badges are most commonly used within other components, such as [navigation bar](navigation-bar.md#overview), [navigation rail](navigation-rail.md#overview), [app bars](app-bars.md#overview), and [tabs](tabs.md#overview).  
When a badge is used to indicate an unread notification, the badge gets hidden once it's selected.

<!-- m3-spec:cell {"share":2} -->

Video: An animation of a badge disappearing once it's tapped. — 1352×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flvp03lg1-GM3-Components-Badges-Accessibility-1-v01.mp4?alt=media>

<!-- /m3-spec:row -->

### Visual indicators

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Badges use a color intended to stand out against labels, icons, and navigation elements. Use the default color mapping to avoid color conflict issues.

<!-- m3-spec:cell {"share":1} -->

![Diagram of large and small badges showing that they need to pass 3 to 1 contrast.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmg0x2h51-02_do.png?alt=media>) — size not given, `just m3-spec-images components/badges` → `.m3-spec-cache/images/components/badges/accessibility-1.png`

**Do**

Badges must use default color with at least 3:1 contrast

<!-- m3-spec:cell {"share":1} -->

![Diagram of large and small badges not passing 3 to 1 contrast.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmg0x2kti-03_dont.png?alt=media>) — size not given, `just m3-spec-images components/badges` → `.m3-spec-cache/images/components/badges/accessibility-2.png`

**Don't**

Avoid using custom color roles for the badge container and label text. If custom roles are necessary, make sure they have contrast of at least 3:1.

<!-- /m3-spec:row -->

### Labeling elements

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The [accessibility](../foundations/overview.md#principles) label for a badge item will be read after its navigation destination. Any numerical badges will have their number read, while non-counting badges will simply announce **New notification**.

<!-- m3-spec:cell {"share":2} -->

![Navigation bar highlighting numerical badge.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fme8l8lhl-04.png?alt=media>) — 1352×632, `just m3-spec-images components/badges` → `.m3-spec-cache/images/components/badges/accessibility-3.png`

Numerical badges will have their number read

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

<!-- m3-spec:cell {"share":2} -->

![Navigation bar highlighting non-counting badge.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fme8l9na6-05.png?alt=media>) — 1352×632, `just m3-spec-images components/badges` → `.m3-spec-cache/images/components/badges/accessibility-4.png`

Non-counting badges will simply announce **New notification**

<!-- /m3-spec:row -->
