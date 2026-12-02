# Tabs

This is a copy. The official page wins wherever this copy differs. Official pages:

- Overview: <https://m3.material.io/components/tabs/overview>
- Specs: <https://m3.material.io/components/tabs/specs>
- Guidelines: <https://m3.material.io/components/tabs/guidelines>
- Accessibility: <https://m3.material.io/components/tabs/accessibility>

Material Design 3 content by Google LLC, from the official pages above, under CC BY 4.0 (<https://creativecommons.org/licenses/by/4.0/>). Modified: converted to Markdown, without the site's chrome, images and baseline content, and with token values from tproc's store at its release ⟨2026-11-19_06-20-01⟩. This project isn't affiliated with, sponsored by or endorsed by Google. Page release 2026-11-19_06-20-01, pulled on 2026-12-02.

## Overview

- Use tabs to group content into helpful categories
- Two variants: primary and secondary
- Tabs can horizontally scroll, so a UI can have as many tabs as needed
- Place tabs next to each other as peers

![A bar of primary tabs with destinations labeled Flights, Trips, and Explore. And a bar of secondary tabs with destinations labeled Overview and Specifications](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm2kfqg9k-1.png?alt=media>) — 2048×600, `just m3-spec-images components/tabs` → `.m3-spec-cache/images/components/tabs/overview-1.png`

1. Primary tabs
2. Secondary tabs

### Availability & resources

The status of this component on each platform is on the official page: <https://m3.material.io/components/tabs/overview>.

### Differences from M2

- Color: New color mappings and compatibility with [dynamic color](../styles/color/dynamic.md#choosing-a-source)
- Layout: Icons and labels are now vertically centered within the container

![Bar of primary tabs with destinations labeled Flights, Trips, and Explore](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm2k3okei-2.png?alt=media>) — 1352×600, `just m3-spec-images components/tabs` → `.m3-spec-cache/images/components/tabs/overview-2.png`

Tab icons and labels are positioned in the vertical center of the container

## Specs

### Tokens and specs

Select a component variant below to see its elements, attributes, tokens, and their values.

<!-- m3-spec:tokens {"type":"TOKEN_TABLE","componentId":"6039f0080a95df1e","sets":["Tabs - Primary navigation","Tabs - Secondary navigation"]} -->
Token values from tproc's store at release 2026-11-19_06-20-01, in the rendered context.

**Tabs - Primary navigation** (`md.comp.primary-navigation-tab`)

| Token | Value |
| --- | --- |
| `md.comp.primary-navigation-tab.focus.indicator.outline.offset` | md.sys.state.focus-indicator.inner-offset |
| `md.comp.primary-navigation-tab.focus.indicator.thickness` | md.sys.state.focus-indicator.thickness |
| `md.comp.primary-navigation-tab.focus.indicator.color` | md.sys.color.secondary |
| `md.comp.primary-navigation-tab.with-label-text.inactive.label-text.color` | md.sys.color.on-surface-variant |
| `md.comp.primary-navigation-tab.with-label-text.active.label-text.color` | md.sys.color.primary |
| `md.comp.primary-navigation-tab.with-label-text.label-text.type` | font-name: md.comp.primary-navigation-tab.with-label-text.label-text.font; font-weight: md.comp.primary-navigation-tab.with-label-text.label-text.weight; font-size: md.comp.primary-navigation-tab.with-label-text.label-text.size; font-tracking: md.comp.primary-navigation-tab.with-label-text.label-text.tracking; line-height: md.comp.primary-navigation-tab.with-label-text.label-text.line-height |
| `md.comp.primary-navigation-tab.with-label-text.label-text.font` | md.sys.typescale.title-small.font |
| `md.comp.primary-navigation-tab.with-label-text.label-text.weight` | md.sys.typescale.title-small.weight |
| `md.comp.primary-navigation-tab.with-label-text.label-text.size` | md.sys.typescale.title-small.size |
| `md.comp.primary-navigation-tab.with-label-text.label-text.line-height` | md.sys.typescale.title-small.line-height |
| `md.comp.primary-navigation-tab.with-label-text.label-text.tracking` | md.sys.typescale.title-small.tracking |
| `md.comp.primary-navigation-tab.with-label-text.inactive.focus.label-text.color` | md.sys.color.on-surface |
| `md.comp.primary-navigation-tab.with-label-text.active.focus.label-text.color` | md.sys.color.primary |
| `md.comp.primary-navigation-tab.with-icon.inactive.focus.icon.color` | md.sys.color.on-surface |
| `md.comp.primary-navigation-tab.with-icon.active.focus.icon.color` | md.sys.color.primary |
| `md.comp.primary-navigation-tab.inactive.focus.state-layer.opacity` | md.sys.state.focus.state-layer-opacity |
| `md.comp.primary-navigation-tab.inactive.focus.state-layer.color` | md.sys.color.on-surface |
| `md.comp.primary-navigation-tab.active.focus.state-layer.opacity` | md.sys.state.focus.state-layer-opacity |
| `md.comp.primary-navigation-tab.active.focus.state-layer.color` | md.sys.color.primary |
| `md.comp.primary-navigation-tab.with-label-text.inactive.hover.label-text.color` | md.sys.color.on-surface |
| `md.comp.primary-navigation-tab.with-label-text.active.hover.label-text.color` | md.sys.color.primary |
| `md.comp.primary-navigation-tab.with-icon.inactive.hover.icon.color` | md.sys.color.on-surface |
| `md.comp.primary-navigation-tab.with-icon.active.hover.icon.color` | md.sys.color.primary |
| `md.comp.primary-navigation-tab.inactive.hover.state-layer.opacity` | md.sys.state.hover.state-layer-opacity |
| `md.comp.primary-navigation-tab.inactive.hover.state-layer.color` | md.sys.color.on-surface |
| `md.comp.primary-navigation-tab.active.hover.state-layer.opacity` | md.sys.state.hover.state-layer-opacity |
| `md.comp.primary-navigation-tab.active.hover.state-layer.color` | md.sys.color.primary |
| `md.comp.primary-navigation-tab.active-indicator.shape` | 3px |
| `md.comp.primary-navigation-tab.active-indicator.height` | 3px |
| `md.comp.primary-navigation-tab.active-indicator.color` | md.sys.color.primary |
| `md.comp.primary-navigation-tab.with-icon.inactive.icon.color` | md.sys.color.on-surface-variant |
| `md.comp.primary-navigation-tab.with-icon.active.icon.color` | md.sys.color.primary |
| `md.comp.primary-navigation-tab.with-icon.icon.size` | 24px |
| `md.comp.primary-navigation-tab.container.elevation` | md.sys.elevation.level0 |
| `md.comp.primary-navigation-tab.with-icon-and-label-text.container.height` | 64px |
| `md.comp.primary-navigation-tab.container.height` | 48px |
| `md.comp.primary-navigation-tab.container.shape` | md.sys.shape.corner.none |
| `md.comp.primary-navigation-tab.container.color` | md.sys.color.surface |
| `md.comp.primary-navigation-tab.with-label-text.inactive.pressed.label-text.color` | md.sys.color.on-surface |
| `md.comp.primary-navigation-tab.with-label-text.active.pressed.label-text.color` | md.sys.color.primary |
| `md.comp.primary-navigation-tab.with-icon.inactive.pressed.icon.color` | md.sys.color.on-surface |
| `md.comp.primary-navigation-tab.with-icon.active.pressed.icon.color` | md.sys.color.primary |
| `md.comp.primary-navigation-tab.inactive.pressed.state-layer.opacity` | md.sys.state.pressed.state-layer-opacity |
| `md.comp.primary-navigation-tab.inactive.pressed.state-layer.color` | md.sys.color.primary |
| `md.comp.primary-navigation-tab.active.pressed.state-layer.opacity` | md.sys.state.pressed.state-layer-opacity |
| `md.comp.primary-navigation-tab.active.pressed.state-layer.color` | md.sys.color.primary |

Left out of this table, deprecated: `md.comp.primary-navigation-tab.divider.height`, `md.comp.primary-navigation-tab.divider.color`.

**Tabs - Secondary navigation** (`md.comp.secondary-navigation-tab`)

| Token | Value |
| --- | --- |
| `md.comp.secondary-navigation-tab.focus.indicator.outline.offset` | md.sys.state.focus-indicator.inner-offset |
| `md.comp.secondary-navigation-tab.focus.indicator.thickness` | md.sys.state.focus-indicator.thickness |
| `md.comp.secondary-navigation-tab.focus.indicator.color` | md.sys.color.secondary |
| `md.comp.secondary-navigation-tab.active-indicator.height` | 2px |
| `md.comp.secondary-navigation-tab.active-indicator.color` | md.sys.color.primary |
| `md.comp.secondary-navigation-tab.with-icon.pressed.icon.color` | md.sys.color.on-surface |
| `md.comp.secondary-navigation-tab.with-icon.focus.icon.color` | md.sys.color.on-surface |
| `md.comp.secondary-navigation-tab.with-icon.hover.icon.color` | md.sys.color.on-surface |
| `md.comp.secondary-navigation-tab.with-icon.inactive.icon.color` | md.sys.color.on-surface-variant |
| `md.comp.secondary-navigation-tab.with-icon.active.icon.color` | md.sys.color.on-surface |
| `md.comp.secondary-navigation-tab.with-icon.icon.size` | 24px |
| `md.comp.secondary-navigation-tab.inactive.label-text.color` | md.sys.color.on-surface-variant |
| `md.comp.secondary-navigation-tab.active.label-text.color` | md.sys.color.on-surface |
| `md.comp.secondary-navigation-tab.label-text.type` | font-name: md.comp.secondary-navigation-tab.label-text.font; font-weight: md.comp.secondary-navigation-tab.label-text.weight; font-size: md.comp.secondary-navigation-tab.label-text.size; font-tracking: md.comp.secondary-navigation-tab.label-text.tracking; line-height: md.comp.secondary-navigation-tab.label-text.line-height |
| `md.comp.secondary-navigation-tab.label-text.font` | md.sys.typescale.title-small.font |
| `md.comp.secondary-navigation-tab.label-text.weight` | md.sys.typescale.title-small.weight |
| `md.comp.secondary-navigation-tab.label-text.size` | md.sys.typescale.title-small.size |
| `md.comp.secondary-navigation-tab.label-text.line-height` | md.sys.typescale.title-small.line-height |
| `md.comp.secondary-navigation-tab.label-text.tracking` | md.sys.typescale.title-small.tracking |
| `md.comp.secondary-navigation-tab.focus.label-text.color` | md.sys.color.on-surface |
| `md.comp.secondary-navigation-tab.focus.state-layer.opacity` | md.sys.state.focus.state-layer-opacity |
| `md.comp.secondary-navigation-tab.focus.state-layer.color` | md.sys.color.on-surface |
| `md.comp.secondary-navigation-tab.hover.label-text.color` | md.sys.color.on-surface |
| `md.comp.secondary-navigation-tab.hover.state-layer.opacity` | md.sys.state.hover.state-layer-opacity |
| `md.comp.secondary-navigation-tab.hover.state-layer.color` | md.sys.color.on-surface |
| `md.comp.secondary-navigation-tab.container.shadow-color` | md.sys.color.shadow |
| `md.comp.secondary-navigation-tab.container.elevation` | md.sys.elevation.level0 |
| `md.comp.secondary-navigation-tab.container.height` | 48px |
| `md.comp.secondary-navigation-tab.container.shape` | md.sys.shape.corner.none |
| `md.comp.secondary-navigation-tab.container.color` | md.sys.color.surface |
| `md.comp.secondary-navigation-tab.pressed.label-text.color` | md.sys.color.on-surface |
| `md.comp.secondary-navigation-tab.pressed.state-layer.opacity` | md.sys.state.pressed.state-layer-opacity |
| `md.comp.secondary-navigation-tab.pressed.state-layer.color` | md.sys.color.on-surface |

Left out of this table, deprecated: `md.comp.secondary-navigation-tab.divider.height`, `md.comp.secondary-navigation-tab.divider.color`.
<!-- /m3-spec:tokens -->

### Primary tabs

![6 elements of primary tabs.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm2lequcy-1.png?alt=media>) — 2048×600, `just m3-spec-images components/tabs` → `.m3-spec-cache/images/components/tabs/specs-1.png`

1. Container
2. Badge (optional)
3. Icon (optional)
4. Label
5. Divider
6. Active indicator

#### Primary tabs color

Color values are implemented through [design tokens](../foundations/design-tokens.md#overview). For design, this means working with color values that correspond with tokens. For implementation, a color value will be a token that references a value. [Learn more about design tokens](../foundations/design-tokens.md#overview)

![7 color roles applied to primary tabs in light and dark themes.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm2lerpx7-2.png?alt=media>) — 2048×1200, `just m3-spec-images components/tabs` → `.m3-spec-cache/images/components/tabs/specs-2.png`

Primary tab color roles used for light and dark schemes:

1. Surface
2. Primary
3. Primary
4. On surface variant
5. On surface variant
6. Outline variant
7. Primary

#### Primary tabs states

![Diagram of all primary tab states in both light and dark mode](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm8t9w5tr-03-3P.png?alt=media>) — size not given, `just m3-spec-images components/tabs` → `.m3-spec-cache/images/components/tabs/specs-3.png`

1. Enabled (active destination)
2. Hover (active destination)
3. Focused (active destination)
4. Pressed (active destination)
5. Enabled (inactive destination)
6. Hover (inactive destination)
7. Focused (inactive destination)
8. Pressed (inactive destination)

### Secondary tabs

![5 elements of secondary tabs.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm2letsf5-4.png?alt=media>) — 2048×600, `just m3-spec-images components/tabs` → `.m3-spec-cache/images/components/tabs/specs-4.png`

1. Container
2. Badge (optional)
3. Label
4. Divider
5. Active indicator

#### Secondary tabs color

Color values are implemented through [design tokens](../foundations/design-tokens.md#overview). For design, this means working with color values that correspond with tokens. For implementation, a color value will be a token that references a value. [Learn more about design tokens](../foundations/design-tokens.md#overview)

![5 color roles applied to secondary tabs in light and dark themes.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm2leuvo3-5.png?alt=media>) — 2048×1200, `just m3-spec-images components/tabs` → `.m3-spec-cache/images/components/tabs/specs-5.png`

Secondary tab color roles used for light and dark schemes:

1. Surface
2. On surface
3. On surface variant
4. Outline variant
5. Primary

#### Secondary tabs states

![Diagram of all secondary tab states in both light and dark mode](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm8t9wue2-06-3P.png?alt=media>) — size not given, `just m3-spec-images components/tabs` → `.m3-spec-cache/images/components/tabs/specs-6.png`

1. Enabled (active destination)
2. Hover (active destination)
3. Focused (active destination)
4. Pressed (active destination)
5. Enabled (inactive destination)
6. Hover (inactive destination)
7. Focused (inactive destination)
8. Pressed (inactive destination)

### Measurements

![Diagram of measurements for four and two tabs per container, including icon and label placement.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm92tisv3-07-3P.png?alt=media>) — size not given, `just m3-spec-images components/tabs` → `.m3-spec-cache/images/components/tabs/specs-7.png`

Tabs are divided into equal sections, with labels and icons positioned vertically centered. The divider is included in the height, placed inside the container.

![Diagram of Primary tab active indicator measurements.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm92thj1h-08-3P.png?alt=media>) — size not given, `just m3-spec-images components/tabs` → `.m3-spec-cache/images/components/tabs/specs-8.png`

Primary tab active indicators are inset 2dp on each side, have a fully rounded corner radius, and a minimum length of 24dp.

| Attribute | Value |
| --- | --- |
| Container height (label text only) | 48dp |
| Container height (icon and label text) | 64dp |
| Icon size | 24dp |
| Divider height | 1dp |
| Primary active indicator height | 3dp |
| Secondary active indicator height | 2dp |
| Active indicator shape | 3, 3, 0, 0 |
| Active indicator minimum length | 24dp |
| Padding between inline icon and text | 8dp |
| Padding between inline text and badge | 4dp |
| Overlap of badge on stacked icon | 6dp |

## Guidelines

### Usage

Tabs organize groups of related content that are at the same level of hierarchy.

![Mobile screen with 3 tabs: video, photos and audio. Each tab has an an icon and text.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm2k0hhto-1.png?alt=media>) — 1352×600, `just m3-spec-images components/tabs` → `.m3-spec-cache/images/components/tabs/guidelines-1.png`

Tab labels can include icons and text. Text labels should be short.

There are two variants of tabs:

1. Primary tabs
2. Secondary tabs

Primary tabs are placed at the top of the content [pane](https://m3.material.io/m3/pages/understanding-layout/parts-of-layout#667b32c0-56e2-4fc2-a618-4066c79a894e) under an [app bar](app-bars.md#overview). They display the main content destinations.  
Secondary tabs are used within a content area to further separate related content and establish hierarchy.

![3 primary tabs above 3 secondary tabs.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm2neyv4z-2.png?alt=media>) — 1352×600, `just m3-spec-images components/tabs` → `.m3-spec-cache/images/components/tabs/guidelines-2.png`

1. Primary tabs
2. Secondary tabs

#### Related content

Use tabs to group related content, not _sequential_ content.

![Scrolling up and down through content, then swiping left through tabs.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm2k0jkg6-3.png?alt=media>) — 656×600, `just m3-spec-images components/tabs` → `.m3-spec-cache/images/components/tabs/guidelines-3.png`

**Do**

Utilize tabs to categorize related groups of content into clearly defined sets

![Mobile screen with scrollable tabs of sequential content: Chapter 1, Chapter 2, Chapter 3 and Chapter 4.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm2k0jyu3-4.png?alt=media>) — 656×600, `just m3-spec-images components/tabs` → `.m3-spec-cache/images/components/tabs/guidelines-4.png`

**Don't**

Don’t use tabs to move through sequential content that needs to be read in a particular order. Instead, create hierarchy within the content using techniques like typography style and open space.

### Anatomy

![Six components of tabs.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm2k0lum1-5.png?alt=media>) — 2048×600, `just m3-spec-images components/tabs` → `.m3-spec-cache/images/components/tabs/guidelines-5.png`

1. Container
2. Icon (optional)
3. Badge (optional)
4. Label
5. Divider
6. Active indicator

#### Container

The container holds multiple tabs. Its contents can be fixed or scrollable.  
The container should always extend the full width of the window and be divided into equal sections, one for each tab.  
The container is defined by a [divider](divider.md#overview) on the bottom edge to separate it from the content below. Content may scroll under the container.

![Mobile screen with fixed tabs with a dotted border to illustrate the container area.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm2k0mdfv-6.png?alt=media>) — 1352×600, `just m3-spec-images components/tabs` → `.m3-spec-cache/images/components/tabs/guidelines-6.png`

The container is the area that contains the tabs directly under the title above

#### Icon (optional)

Icons communicate the kind of content within a tab. Icons should be simple and recognizable.

![Mobile screen with tabs that use both icons and labels.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm2k0o3dw-7.png?alt=media>) — 1352×600, `just m3-spec-images components/tabs` → `.m3-spec-cache/images/components/tabs/guidelines-7.png`

Tabs can use a combination of labels and icons

Icons alone aren’t as effective as text labels at communicating complex content.  
Use caution when representing tab content with icons alone, as an icon’s meaning may not be clear.

![Mobile screen with tabs represented by icons for “wishlist” and “location”.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm2k0sbsy-8.png?alt=media>) — 656×600, `just m3-spec-images components/tabs` → `.m3-spec-cache/images/components/tabs/guidelines-8.png`

**Do**

Use icons that are globally recognized when using icons alone

![Mobile screen where "purchases” tab has text only and “wishlist” tab has text and icon.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm2k0t3i6-9.png?alt=media>) — 656×600, `just m3-spec-images components/tabs` → `.m3-spec-cache/images/components/tabs/guidelines-9.png`

**Don't**

Don’t use tabs with both icons and text labels on only some tabs, but not others

#### Label

Text labels should clearly and succinctly describe the content within the tab.  
Tab labels appear in a single row. Labels can use a second line if needed, with truncated text. Alternatively, scrollable tabs can allow room for longer titles.

![Mobile screen with scrollable tabs in a single row.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm2k1942z-10.png?alt=media>) — 1352×600, `just m3-spec-images components/tabs` → `.m3-spec-cache/images/components/tabs/guidelines-10.png`

Tab labels should be short and succinct. There should be a clear relationship to the title above.

When using scrollable tabs, the first visible tab should be offset by 52dp from the left side of the device for both web and mobile. The width of each tab is defined by the length of its text label.

Avoid using inconsistent padding on each tab.

![Screen with scrollable tabs offset from the leading edge by 52dp.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm2k19jjz-11.png?alt=media>) — 656×600, `just m3-spec-images components/tabs` → `.m3-spec-cache/images/components/tabs/guidelines-11.png`

**Do**

Offset the first scrollable tab 52dp from the leading edge so it's clear that more content is available

![Screen with scrollable tabs, 2 of which are truncated to “Australian” showing how truncation can confuse users.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm2k1a0sc-12.png?alt=media>) — 656×600, `just m3-spec-images components/tabs` → `.m3-spec-cache/images/components/tabs/guidelines-12.png`

**Don't**

Don’t truncate labels unless required, as truncated text can impede comprehension

#### Badges (optional)

[Badges](badges.md#overview) can be used on primary or secondary tabs to show notifications or updates related to a specific tab. Limit badge content to four characters, including a "+".

Once the user views the relevant content in the tab, the badge value should update or the badge should disappear entirely.

Small and large badges can both be used with tabs. Read the [badge guidance](badges.md#overview) for more details.

![Mobile screen with tabs that use both icons and labels.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm2k1yl6w-13.png?alt=media>) — 1352×600, `just m3-spec-images components/tabs` → `.m3-spec-cache/images/components/tabs/guidelines-13.png`

Badges are used to highlight notifications related to tab specific content

#### Active indicator

To differentiate an active tab from an inactive tab, apply an underline and color change to the active tab’s text and icon.

Video: Selecting a tab creates an underline below the icon and text, both which have changed color to show the tab is active. — 1352×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm60drx93-GM3-Components-Tabs-Guidelines-1-v01.mp4?alt=media>

An underline and color change differentiate an active tab from the inactive ones

### Choosing the tab variant

Primary tabs should be used when just one set of tabs are needed.

Secondary tabs are necessary when a screen requires more than one level of tabs. These tabs use a simpler style of indicator, but their function is identical to primary tabs.

![Mobile screen with primary tabs near the top of the screen.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm2k20o4c-15.png?alt=media>) — 1352×600, `just m3-spec-images components/tabs` → `.m3-spec-cache/images/components/tabs/guidelines-14.png`

Tabs can be joined with components like app bars, embedded in a specific UI region, or nested within components like cards and sheets. Tabs control the UI region displayed below them.

### Placement

Tabs are displayed in a single row, with each tab connected to the content it represents. As a set, all tabs are unified by a shared topic.  
Secondary tabs should always be placed below primary tabs.

![Mobile screen with secondary tabs below the primary tabs.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm2k217y6-16.png?alt=media>) — 1352×600, `just m3-spec-images components/tabs` → `.m3-spec-cache/images/components/tabs/guidelines-15.png`

Secondary tabs are found within other content to assist users with greater detail

### Responsive layout

For fixed tabs, the maximum width for each tab should be determined by the width of the widest tab. The group of tabs should use a fluid [margin](https://m3.material.io/m3/pages/understanding-layout/spacing#38a538d7-991f-4c39-8449-195d32caf397) and align to the center or leading edge of the body region.

Avoid using more than four tabs at once. At five or more tabs, the container becomes cramped.

![Four fixed tabs spaced to match one another.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm6fa9q27-17.png?alt=media>) — 1352×600, `just m3-spec-images components/tabs` → `.m3-spec-cache/images/components/tabs/guidelines-16.png`

Tabs can grow in width in relation to the number of items contained within

### Behavior

#### States

By default, tabs inherit [enabled](../foundations/interaction/states.md#applying-states) [states](../foundations/interaction/states.md#overview) with one active state.The inactive and active states of a tab can inherit a [hover](../foundations/interaction/states.md#applying-states), [focus](../foundations/interaction/states.md#applying-states), and [pressed](../foundations/interaction/states.md#applying-states) states.

![Four states of a tab.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm2k2312r-18.png?alt=media>) — 1352×600, `just m3-spec-images components/tabs` → `.m3-spec-cache/images/components/tabs/guidelines-17.png`

Active, hover, focused, and pressed states

#### Fixed tabs

Fixed tabs display all tabs in a set simultaneously. They are best for switching between related content quickly, such as between transportation methods in a map. To navigate between fixed tabs, tap an individual tab, or swipe left or right in the content area.

Video: Mobile screen with fixed tabs, text only. — 1352×952, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm60dtw9m-GM3-Components-Tabs-Guidelines-2-v01.mp4?alt=media>

Fixed tabs allow users to see all possible kinds of content available

##### Tap a tab

Navigate to a tab by tapping on it.

Video: Tapping a tab selects it. — 1352×952, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm60duq4j-GM3-Components-Tabs-Guidelines-3-v01.mp4?alt=media>

Tapping on a tab directly

##### Swipe within the content area

To navigate between tabs, users can swipe left or right within the content area.

Video: Swiping left or right on the content area moves the focus between fixed tabs. — 1352×952, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm60dvuo4-GM3-Components-Tabs-Guidelines-4-v01.mp4?alt=media>

Users can swipe between fixed tabs to see related content quickly

Use caution when placing other swipeable content (such as interactive maps or [list](lists.md#overview) items) in the content area.

Video: Scrolling up and down through content, then swiping left through tabs. — 658×984, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm60dwpex-GM3-Components-Tabs-Guidelines-5.1-v01.mp4?alt=media>

**Do**

Use different gesture directions when using tabs

Video: Swiping to change tabs accidentally swipes to delete a list item in the UI instead. — 658×984, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm60dxhwe-GM3-Components-Tabs-Guidelines-5.2-v01.mp4?alt=media>

**Don't**

Avoid placing swipeable items in the content area of a UI that has tabs, as the user may mistakenly swipe the wrong component

#### Scrollable tabs

When a set of tabs cannot fit on screen, use scrollable tabs. Scrollable tabs can use longer text labels and a larger number of tabs. They are best used for browsing on touch interfaces.

Video: Scrolling left and right on scrollable tabs. — 1352×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm60dygta-GM3-Components-Tabs-Guidelines-6-v01.mp4?alt=media>

Padding should remain the same when using scrolllable tabs and long labels

#### Scrolling content

When a screen scrolls up and down through content, tabs can either be fixed to the top of the screen, or scroll off the screen. If they scroll off the screen, they will return when the user scrolls upward.

Video: Scrolling through content with fixed tabs at top of the screen. — 1352×952, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm60dz0ae-GM3-Components-Tabs-Guidelines-7-v01.mp4?alt=media>

Tabs can be use to create elevation

Video: When scrolling up through content, tabs scroll off screen, then reappear when scrolling back down. — 656×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm60dztv7-GM3-Components-Tabs-Guidelines-8.1.mp4?alt=media>

**Do**

Tabs can scroll offscreen on scroll, and reappear when the page is scrolled up

Video: When scrolling up through content, tabs scroll behind the app bar then reappear when scrolling back down. — 656×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm60e0d2q-GM3-Components-Tabs-Guidelines-8.2.mp4?alt=media>

**Don't**

Don’t scroll tabs behind an app bar. When tabs are attached to a component, they should appear and move as a single unit.

## Accessibility

### Use cases

Users should be able to:

- Undertake actions or invoke navigation to a new destination with assistive tech
- Select an action or destination from an off screen tab with assistive tech
- Maintain access of primary actions when the content is in a scrolled [state](../foundations/interaction/states.md#overview)

### Interaction & style

**Touch**

- When a user taps on an [icon button](icon-buttons.md#overview), a touch ripple appears, indicating interaction feedback
- The selected indicator becomes active and shifts into position once the touch has been engaged

Video: The ripple effect resulting from tapping on an action item. — 1352×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm60bkpen-GM3-Components-Tabs-Accessibility-1-v01.mp4?alt=media>

Touch: Tap

**Scrollable**

- When a set of tabs cannot fit on screen, scrollable tabs are used. They are best used for browsing on touch interfaces.
- To navigate between scrollable tabs, users swipe the set left or right. Users can also use arrow/tab to navigate through.
- It's **not recommended** to loop a tab set where it scrolls infinitely. This can trap users who are navigating linearly with a screen reader.
- To select an individual tab, users tap or press space/enter.
- Horizontal scrolling tabs meet accessibility requirements because they need to increase in width to respond to label text without affecting the layout, and horizontal scrolling is necessary to view those labels.

Video: Swiping right and left scrolls through tabs when scrolling is enabled. — 1352×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm60bllqp-GM3-Components-Tabs-Accessibility-2-v01.mp4?alt=media>

Scrollable: Scrollable Tabs

**Cursor**

- When hovered, the [hover state](../foundations/interaction/states.md#applying-states) appears, providing a visual cue that the [icon button](icon-buttons.md#overview) is interactive. When clicked (in both active and inactive states), a ripple appears and the indicator shifts into position, showing the user feedback.

Video: Hover state appears when hovering over tabs, clicking on them changes the state to active. — 1352×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm60bmbt7-GM3-Components-Tabs-Accessibility-3-v01.mp4?alt=media>

Cursor: Hover, Click

**Keyboard/Switch**

- When tabbed, a focus indicator appears, providing a visual cue to the user that the destination is now selected
- When the user engages with the selected tab via Space/Enter in active [states](../foundations/interaction/states.md#overview), the user is taken to a new destination
- Within the tab menu, the user is able to arrow/tab through the menu items, Space/Enter to select an item, or tab to exit the active state

Video: Tabbing through navigation items. The focus indicator appears when an item is selected. — 1352×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm60bmwk8-GM3-Components-Tabs-Accessibility-4-v01.mp4?alt=media>

Keyboard/Switch: Tab, Space/Enter, Arrow

#### Avoid applying density by default

Don't apply density to tabs by default — this lowers their targets below our best practice of 48x48 CSS pixels. Instead, give people a way to choose a higher density, like selecting a denser layout or changing the theme.

To ensure that this density setting can be easily reverted when it's active, keep all the targets to change it at minimum 48x48 CSS pixels each.

### Initial focus

On arrow/tab in a tab [menu](menus.md#overview), the active indicator appears on the first interactive element, providing feedback to the user that it is selected. The user is then able to tab to additional interactive elements until all available items are complete within the tab menu.

Video: Arrow or Tab being used to navigate through a tab menu. — 656×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm60bo0sa-GM3-Components-Tabs-Accessibility-5.1-v01.mp4?alt=media>

**Do**

Use Arrow/Tab to navigate through items

Video: Space or Enter being used to navigate through a tab menu. — 656×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fm60bot9i-GM3-Components-Tabs-Accessibility-5.2-v01.mp4?alt=media>

**Don't**

Don't use Space/Enter for navigating tabs. Space/Enter is only used for completing actions.

### Keyboard navigation

| Keys | Actions |
| --- | --- |
| Arrow | Focus lands on the next available navigation destination |
| Space / Enter | Activates the [focused](../foundations/interaction/states.md#applying-states) navigation destination |
| Arrow | Allows navigation through [menu](menus.md#overview) items |

### Labeling elements

When the visible UI text is ambiguous, or there is no visible UI text, [accessibility](../foundations/overview.md) labels need to be more descriptive. For example, an [icon button](icon-buttons.md#overview) that visually represents a “video camera” requires additional information in its accessibility label to clarify the icon’s intent.

![Small device screen with the tab highlighted and the label and role illustrated.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fm2k3h2mn-7.png?alt=media>) — 1352×632, `just m3-spec-images components/tabs` → `.m3-spec-cache/images/components/tabs/accessibility-1.png`

While the icon visually represents a “Video camera,” the accessibility label for this tab clarifies its function: “Video format media content”
