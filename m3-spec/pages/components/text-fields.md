# Text fields

This is a copy. The official page wins wherever this copy differs. Official pages:

- Overview: <https://m3.material.io/components/text-fields/overview>
- Specs: <https://m3.material.io/components/text-fields/specs>
- Guidelines: <https://m3.material.io/components/text-fields/guidelines>
- Accessibility: <https://m3.material.io/components/text-fields/accessibility>

Material Design 3 content by Google LLC, from the official pages above, under CC BY 4.0 (<https://creativecommons.org/licenses/by/4.0/>). Modified: converted to Markdown, without the site's chrome, images and baseline content, and with token values from tproc's store at its release ⟨2026-12-17_12-20-16⟩. This project isn't affiliated with, sponsored by or endorsed by Google. Page release 2026-12-17_12-20-16, pulled on 2026-12-30.

Left out of this copy:

- "Differences from M2 to M3 baseline" and its parts, Overview tab, a heading with the word baseline — <https://m3.material.io/components/text-fields/overview#e0ad92c3-25cb-4afb-9d95-9680fb3d5fe5>
- "Baseline variants" and its parts, Specs tab, a heading with the word baseline — <https://m3.material.io/components/text-fields/specs#b9e85f9d-8474-4632-9e2f-b99351324d21>
- "Baseline text fields" and its parts, Specs tab, a heading with the word baseline — <https://m3.material.io/components/text-fields/specs#2eefa57b-bf5f-4018-a0b3-68cce9b1f2be>

## Overview

- Text fields commonly appear in forms and [dialogs](dialogs.md#overview)
- Two variants: [filled](text-fields.md#overview) and [outlined](text-fields.md#overview)
- The text field’s [state](../foundations/interaction/states.md#overview) (empty, populated, error) should be visible at a glance
- Keep labels and error messages brief and actionable

![Expressive, filled text fields in connected and standard arrangements.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmvtgaxtq-01.png?alt=media>) — 2048×1096, `just m3-spec-images components/text-fields` → `.m3-spec-cache/images/components/text-fields/overview-1.png`

Text fields have an updated color and rounded shape that aligns with expressive

### Availability & resources

The status of this component on each platform is on the official page: <https://m3.material.io/components/text-fields/overview>.

### M3 Expressive update

The expressive update changed the color, layout, and shape of filled and outlined text fields, and removed the active indicator. [More on M3 Expressive](https://m3.material.io/blog/building-with-m3-expressive)

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

**June 2026**

Variants and naming:

- Updated **filled text field** and **outlined text field** with expressive styles

Expressive styles:

- Removed active indicator
- Updated to fully-round shape from square shape
- Moved label on **outlined text field** to match filled text field placement
- Label text changed from **primary** to **on surface variant**. Filled surface container changed from **container** to **surface container**.

<!-- m3-spec:cell {"share":2} -->

![Expressive filled and outlined text fields.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmvtgkypo-02.png?alt=media>) — 1352×600, `just m3-spec-images components/text-fields` → `.m3-spec-cache/images/components/text-fields/overview-2.png`

1. Filled text field
2. Outlined text field

<!-- /m3-spec:row -->

## Specs

### Variants

Filled and outlined text fields have an expressive style with rounded corners, updated colors, and a compact design.

![Empty and populated filled and outlined expressive text fields.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmxf4qfgh-01-3P.png?alt=media>) — 2048×848, `just m3-spec-images components/text-fields` → `.m3-spec-cache/images/components/text-fields/specs-1.png`

1. Filled
2. Outlined

### Tokens & specs

Select a component variant below to see its elements, attributes, tokens, and their values. [Learn about design tokens](../foundations/design-tokens.md#overview)

<!-- m3-spec:tokens {"type":"TOKEN_TABLE","componentId":"60990dd98dea0998","sets":["Text fields"]} -->
Token values from tproc's store at release 2026-12-17_12-20-16, in the rendered context.

**Text fields** (`md.comp.text-fields`)

| Token | Value |
| --- | --- |
| `md.comp.text-fields.error.label-text.color` | md.sys.color.error |
| `md.comp.text-fields.error.input-text.color` | md.sys.color.on-surface |
| `md.comp.text-fields.error.leading-icon.color` | md.sys.color.on-surface-variant |
| `md.comp.text-fields.error.supporting-text.color` | md.sys.color.error |
| `md.comp.text-fields.error.trailing-icon.color` | md.sys.color.error |
| `md.comp.text-fields.error.input-text.placeholder.color` | md.sys.color.on-surface-variant |
| `md.comp.text-fields.error.caret.color` | md.sys.color.error |
| `md.comp.text-fields.error.state-layer.color` | md.sys.color.on-error |
| `md.comp.text-fields.error.container.color` | md.sys.color.error-container |
| `md.comp.text-fields.error.container.outline` | md.sys.color.error |
| `md.comp.text-fields.focused.indicator.color` | md.sys.color.primary |
| `md.comp.text-fields.focused.indicator.thickness` | md.sys.state.focus-indicator.thickness |
| `md.comp.text-fields.focused.indicator.outline.offset` | md.sys.state.focus-indicator.inner-offset |
| `md.comp.text-fields.focused.state-layer.opacity` | md.sys.state.focus.state-layer-opacity |
| `md.comp.text-fields.leading-icon.color` | md.sys.color.on-surface-variant |
| `md.comp.text-fields.input-text.prefix.color` | md.sys.color.on-surface |
| `md.comp.text-fields.container.shape` | md.sys.shape.corner.medium |
| `md.comp.text-fields.label-text.color` | md.sys.color.on-surface-variant |
| `md.comp.text-fields.caret.color` | md.sys.color.primary |
| `md.comp.text-fields.supporting-text.color` | md.sys.color.on-surface-variant |
| `md.comp.text-fields.input-text.placeholder.color` | md.sys.color.on-surface-variant |
| `md.comp.text-fields.input-text.suffix.color` | md.sys.color.on-surface |
| `md.comp.text-fields.input-text.color` | md.sys.color.on-surface |
| `md.comp.text-fields.trailing-icon.color` | md.sys.color.on-surface-variant |
| `md.comp.text-fields.state-layer.color` | md.sys.color.on-surface |
| `md.comp.text-fields.outline.width` | 1px |
| `md.comp.text-fields.filled.container.color` | md.sys.color.surface-container |
| `md.comp.text-fields.outline.color` | md.sys.color.outline-variant |
| `md.comp.text-fields.with-input-text.padding.vertical` | md.sys.measurement.space200 |
| `md.comp.text-fields.supporting-text.padding.horizontal` | md.sys.measurement.space200 |
| `md.comp.text-fields.gap.container-supporting-text` | md.sys.measurement.space25 |
| `md.comp.text-fields.padding.horizontal` | md.sys.measurement.space200 |
| `md.comp.text-fields.gap.horizontal` | md.sys.measurement.space200 |
| `md.comp.text-fields.supporting-text.gap.horizontal` | md.sys.measurement.space200 |
| `md.comp.text-fields.hovered.state-layer.opacity` | md.sys.state.hover.state-layer-opacity |
| `md.comp.text-fields.disabled.container.opacity` | 0.1 |
| `md.comp.text-fields.disabled.input-text.opacity` | md.sys.state.disabled.state-layer-opacity |
| `md.comp.text-fields.disabled.active-indicator.opacity` | md.sys.state.disabled.state-layer-opacity |
| `md.comp.text-fields.disabled.leading-icon.opacity` | md.sys.state.disabled.state-layer-opacity |
| `md.comp.text-fields.disabled.supporting-text.opacity` | md.sys.state.disabled.state-layer-opacity |
| `md.comp.text-fields.disabled.label-text.opacity` | md.sys.state.disabled.state-layer-opacity |
| `md.comp.text-fields.disabled.trailing-icon.opacity` | md.sys.state.disabled.state-layer-opacity |
| `md.comp.text-fields.trailing-icon.size` | 24px |
| `md.comp.text-fields.container.min-height` | 56px |
| `md.comp.text-fields.label-text.without-placeholder.type` | md.sys.typescale.body-large |
| `md.comp.text-fields.label-text.type` | md.sys.typescale.label-small |
| `md.comp.text-fields.supporting-text.type` | md.sys.typescale.label-small |
| `md.comp.text-fields.input-text.type` | md.sys.typescale.body-large |
| `md.comp.text-fields.leading-icon.size` | 24px |
| `md.comp.text-fields.padding.vertical` | md.sys.measurement.space100 |
<!-- /m3-spec:tokens -->

### Anatomy

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Diagram labeling the 10 parts of a filled expressive text field’s anatomy.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmwxl73xf-03-3P.png?alt=media>) — 1004×1000, `just m3-spec-images components/text-fields` → `.m3-spec-cache/images/components/text-fields/specs-2.png`

1. Container
2. Leading icon (optional)
3. Label text in empty field
4. Trailing icon (optional)
5. Supporting text (optional)
6. Suffix (optional)
7. Input text in populated field
8. Caret
9. Label text in populated field
10. Prefix (optional)

<!-- m3-spec:cell {"share":1} -->

![Diagram labeling the 10 parts of an outlined expressive text field’s anatomy.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmwxl7efm-04-3P.png?alt=media>) — 1004×1000, `just m3-spec-images components/text-fields` → `.m3-spec-cache/images/components/text-fields/specs-3.png`

1. Outline
2. Leading icon (optional)
3. Label text in empty field
4. Trailing icon (optional)
5. Supporting text (optional)
6. Suffix (optional)
7. Input text in populated field
8. Caret
9. Label text in populated field
10. Prefix (optional)

<!-- /m3-spec:row -->

#### Optional anatomy & layout

![7 different arrangements of optional anatomy and layouts for empty and populated filled text fields, expressive version.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmwxl8szc-05-3P.png?alt=media>) — 2048×1758, `just m3-spec-images components/text-fields` → `.m3-spec-cache/images/components/text-fields/specs-4.png`

Empty and populated filled text fields with:

1. Supporting text
2. Trailing icon
3. Leading icon
4. Leading and trailing icons
5. Prefix
6. Suffix
7. Multi-line text field

### Color

Color values are implemented through [design tokens](../foundations/design-tokens.md#overview). For design, this means working with color values that correspond with tokens. For implementation, a color value will be a token that references a value. [Learn more about design tokens](../foundations/design-tokens.md#overview)

![Diagrams of empty and populated expressive text fields, filled and outlined variants, showing 9 color mappings in light and dark themes.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmxf4seow-06-3P.png?alt=media>) — 2048×1060, `just m3-spec-images components/text-fields` → `.m3-spec-cache/images/components/text-fields/specs-5.png`

Filled and outlined text field color roles used for light and dark themes:

1. Surface container
2. On surface variant
3. On surface variant
4. On surface variant
5. On surface variant
6. On surface variant
7. On surface
8. Outline
9. Primary

### States

States are visual representations used to communicate the status of a component or interactive element. [Learn more about interaction states](../foundations/interaction/states.md#overview)

#### Filled text field

![Empty and populated expressive, filled text fields showing enabled, focused, hovered, error, and disabled states.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmxgbznt8-07-3P.png?alt=media>) — 2048×880, `just m3-spec-images components/text-fields` → `.m3-spec-cache/images/components/text-fields/specs-6.png`

1. Enabled (empty)
2. Focused (empty)
3. Hovered (empty)
4. Error (empty)
5. Disabled (empty)
6. Enabled (populated)
7. Focused (populated)
8. Hovered (populated)
9. Error (populated)
10. Disabled (populated)

#### Outlined text field

![Empty and populated expressive, outlined text fields, showing enabled, focused, hovered, error, and disabled states.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmxgbeb2d-08-3P%20(1).png?alt=media>) — 2048×880, `just m3-spec-images components/text-fields` → `.m3-spec-cache/images/components/text-fields/specs-7.png`

1. Enabled (empty)
2. Focused (empty)
3. Hovered (empty)
4. Error (empty)
5. Disabled (empty)
6. Enabled (populated)
7. Focused (populated)
8. Hovered (populated)
9. Error (populated)
10. Disabled (populated)

### Measurements

![2 diagrams showing layout values and padding for filled and outlined expressive text fields.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmxf4yoea-09-3P.png?alt=media>) — 2048×1040, `just m3-spec-images components/text-fields` → `.m3-spec-cache/images/components/text-fields/specs-8.png`

1. Padding and size measurements for filled expressive text fields
2. Padding and size measurements for outlined expressive text fields

#### Customizing text fields

Grouping together related fields can be achieved by adjusting text field corner radius and reducing spacing between text fields.

![2 diagrams showing corner radii and spacing for standard and connected layouts for filled text fields.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fm3%2Fimages%2Fmwxlbp4o-10-3P.png?alt=media>) — 2048×880, `just m3-spec-images components/text-fields` → `.m3-spec-cache/images/components/text-fields/specs-9.png`

1. Corner radius specifications and spacing for connected fields
2. Corner radius specifications and spacing for standard fields

## Guidelines

![2 UIs showing forms with expressive filled text fields in connected and standard arrangements.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmvujxlqf-01.png?alt=media>) — 2048×1092, `just m3-spec-images components/text-fields` → `.m3-spec-cache/images/components/text-fields/guidelines-1.png`

Text fields can be standalone or grouped depending on the complexity of the page

### Usage

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Use a text field for entering text into a UI, such as contact or payment information.  
Ideal text field width will vary depending on window size. They should only span full-width on compact windows. Use multiple panes on large and extra-large windows to shorten the fields.

<!-- m3-spec:cell {"share":2} -->

![Mobile UI of contact form with several text fields.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmvujzpn0-02.png?alt=media>) — 1352×778, `just m3-spec-images components/text-fields` → `.m3-spec-cache/images/components/text-fields/guidelines-2.png`

A text field can be used to enter personal information in a contact form

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Filled has a container fill. Outlined has no container fill.  
Filled text fields should be used by default. Only use outlined text fields when filled text fields have low contrast.  
Use only one kind of text field variant per form.

<!-- m3-spec:cell {"share":1} -->

![Side by side view of a populated and unpopulated filled text field.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmvuk27qf-03.png?alt=media>) — 656×600, `just m3-spec-images components/text-fields` → `.m3-spec-cache/images/components/text-fields/guidelines-3.png`

Filled text fields have a set container color

<!-- m3-spec:cell {"share":1} -->

![Side by side view of a populated and unpopulated outlined text field.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmvuk30xg-04.png?alt=media>) — 656×600, `just m3-spec-images components/text-fields` → `.m3-spec-cache/images/components/text-fields/guidelines-4.png`

Outlined text fields have no fill color

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Filled text field with insufficient contrast with container.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmwlcwnih-05_dont.png?alt=media>) — 656×852, `just m3-spec-images components/text-fields` → `.m3-spec-cache/images/components/text-fields/guidelines-5.png`

**Don't**

Don’t use a filled text field when the background surface is too similar to the container

<!-- m3-spec:cell {"share":1} -->

![Outlined text field that gives correct contrast with container.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmwlcxkds-06_dont.png?alt=media>) — 656×852, `just m3-spec-images components/text-fields` → `.m3-spec-cache/images/components/text-fields/guidelines-6.png`

**Do**

Use an outlined text field when sharper contrast is needed

<!-- m3-spec:cell {"share":1} -->

![Filled text fields with one outlined text field on the same form.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmvukj4ub-07_dont.png?alt=media>) — 656×852, `just m3-spec-images components/text-fields` → `.m3-spec-cache/images/components/text-fields/guidelines-7.png`

**Don't**

Don’t use a mix of filled and outlined text fields in the same page

<!-- /m3-spec:row -->

### Layout

A text field can display input text in different layouts:

- **Single-line text** scrolls horizontally as text reaches the edge. Don't use when a long response is needed.
- **Multi-line text** grows vertically as text is entered. Use to keep initial layouts compact while adapting to changing size.
- **Fixed-height text** maintains an expanded vertical length. On web, use instead of multi-line fields to encourage longer responses.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Video: Text field with very long input text that scrolls sideways. — 656×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmwbcilzf-GM3%20-%20Text%20fields%20-%20Guidelines%2019%20-%20v1%20(1).mp4?alt=media>

**Single-line** allows the text string to continue horizontally without adding vertical length

<!-- m3-spec:cell {"share":1} -->

Video: Text field with very long input text that wraps into a second line, expanding the text field container. — 656×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmwbciz64-GM3%20-%20Text%20fields%20-%20Guidelines%2020%20-%20v1.mp4?alt=media>

**Multi-line** adds vertical length as needed

<!-- m3-spec:cell {"share":1} -->

Video: Text area with enough space to allow a very long input text to wrap into a second line without the need to expand the container. — 656×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmwbcj9mg-GM3%20-%20Text%20fields%20-%20Guidelines%2021%20-%20v1.mp4?alt=media>

**Fixed height** maintains longer vertical length, and scrolls as needed

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Space for text between standard fields

Spacing between standard text fields should be consistent and balanced. The minimum space of 20dp allows for error messages and supporting text without shifting surrounding content.

<!-- m3-spec:cell {"share":2} -->

![Standard text fields with 20dp spacing between each field.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmvukrq5x-11.png?alt=media>) — 1352×924, `just m3-spec-images components/text-fields` → `.m3-spec-cache/images/components/text-fields/guidelines-8.png`

The 20dp space between fields leaves room for necessary text

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Label text

Text fields need label text to inform people what information is requested. Don’t truncate label text or wrap it to multiple lines.  
Label text should:

- Always be visible
- Align with the input text
- Be short and clear
- Sit vertically centered
- Move to the top of the container when focused or filled

<!-- m3-spec:cell {"share":2} -->

Video: Animation of 2 text fields’ label text changing position when empty and populated. — 1352×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmwbckf3s-GM3%20-%20Text%20fields%20-%20Guidelines%2013%20-%20v1.mp4?alt=media>

Label text should always be visible. When the field is selected, the label text moves from the middle of the text field to the top on both filled and outlined.

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Text field label text that’s too long to fully display inside the text field container.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmvuli8q2-13_dont.png?alt=media>) — 1004×600, `just m3-spec-images components/text-fields` → `.m3-spec-cache/images/components/text-fields/guidelines-9.png`

**Don't**

Don’t truncate label text. Keep it short, clear, and fully visible.

<!-- m3-spec:cell {"share":1} -->

![Text field with very long label text split into 2 lines.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmvuljl3g-14_dont.png?alt=media>) — 1004×600, `just m3-spec-images components/text-fields` → `.m3-spec-cache/images/components/text-fields/guidelines-10.png`

**Don't**

Don’t allow label text to extend multiple lines

<!-- /m3-spec:row -->

#### Indicating required text fields

All required fields must be clearly identified. This can be accomplished by:

- A note explaining all fields are required or optional
- "Required" or “Optional” as supporting text
- Adding an asterisk to required fields, and an explanation of the asterisk, ideally in the same color

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Mobile UI of a contact form showing supporting text below the text field, indicating an input is required.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmvuloarg-15.png?alt=media>) — 1004×1012, `just m3-spec-images components/text-fields` → `.m3-spec-cache/images/components/text-fields/guidelines-11.png`

When most text fields in a form are required, indicate optional fields using supporting text

<!-- m3-spec:cell {"share":1} -->

![A text field listing apartment or suite as required through use of supporting text.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmvulpe60-16.png?alt=media>) — 1004×1012, `just m3-spec-images components/text-fields` → `.m3-spec-cache/images/components/text-fields/guidelines-12.png`

Supporting text can mark required fields

<!-- /m3-spec:row -->

#### Prefix & suffix text

Use prefix and suffix text to show entry limits and what kind of information is required. Input text can be right aligned when using a suffix.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Text field with a currency prefix before the input text.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmvultvey-17.png?alt=media>) — 656×600, `just m3-spec-images components/text-fields` → `.m3-spec-cache/images/components/text-fields/guidelines-13.png`

Prefix text can include icons, like a currency symbol

<!-- m3-spec:cell {"share":1} -->

![Text field with a suffix after the input text indicating a maximum input of 100.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmvulup06-18.png?alt=media>) — 656×600, `just m3-spec-images components/text-fields` → `.m3-spec-cache/images/components/text-fields/guidelines-14.png`

Suffix text can show units of measure, like a maximum allowable amount

<!-- m3-spec:cell {"share":1} -->

![Text field with a suffix after the input text indicating an email address.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmvulvoot-19.png?alt=media>) — 656×600, `just m3-spec-images components/text-fields` → `.m3-spec-cache/images/components/text-fields/guidelines-15.png`

Suffix text can display fixed details after input text, like an email domain

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Supporting text & counters

Supporting text should ideally be one line, but can wrap to multiple lines. It should always be visible.  
Use character or word counters when text fields have length limits.

<!-- m3-spec:cell {"share":2} -->

![A text field with supporting text on the leading edge and a character counter aligned on the trailing edge.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmvulz603-20.png?alt=media>) — 1352×818, `just m3-spec-images components/text-fields` → `.m3-spec-cache/images/components/text-fields/guidelines-16.png`

Length limits should appear as character or word counters

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Read-only fields

Read-only text fields display pre-filled text that can’t be edited.  
Use supporting text to mark as read-only.

<!-- m3-spec:cell {"share":2} -->

![Read-only filled text field.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmvum6ghu-21.png?alt=media>) — 1352×600, `just m3-spec-images components/text-fields` → `.m3-spec-cache/images/components/text-fields/guidelines-17.png`

A read-only text field can’t be altered

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Error text

Replace supporting text with error text when a text field is invalid. This maintains layout height without pushing content down.  
When adding error text:

- If only one error is possible, error text should describe how to fix it
- If multiple errors are possible in the same field, error text should describe how to fix the most likely error

<!-- m3-spec:cell {"share":2} -->

Video: Mobile UI of a sign up form indicating an invalid entry, and a hint on how to resolve appearing as supporting text below the container. — 1352×600, <https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmwbclree-GM3%20-%20Text%20fields%20-%20Guidelines%2026%20-%20v1.mp4?alt=media>

Error text replaces supporting text, explaining how to fix the entry

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Mobile UI of a sign up form with an invalid text field entry. The regular supporting text remains above the error message.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmvunfk3x-23_dont.png?alt=media>) — 1004×820, `just m3-spec-images components/text-fields` → `.m3-spec-cache/images/components/text-fields/guidelines-18.png`

**Don't**

Don't add error text in addition to supporting text, as it shifts content

<!-- m3-spec:cell {"share":1} -->

![Mobile UI of a sign up form with an invalid text field entry. The error message wraps to 2 lines.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmvungpa4-24_caution.png?alt=media>) — 1004×820, `just m3-spec-images components/text-fields` → `.m3-spec-cache/images/components/text-fields/guidelines-19.png`

**Caution**

Longer errors can wrap to multiple lines as long as spacing between fields adjusts automatically. Avoid very long errors.

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Error icon

Use an error icon when showing an error state. This provides an additional indicator.

<!-- m3-spec:cell {"share":2} -->

![Filled text field with error message and trailing error icon.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmvunl78v-25.png?alt=media>) — 1352×600, `just m3-spec-images components/text-fields` → `.m3-spec-cache/images/components/text-fields/guidelines-20.png`

The error icon can serve as a second visual indicator for errors

<!-- /m3-spec:row -->

#### Icons & images

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Icons, buttons, and images can be added to text fields. Common use cases:

1. **Icon button**
  Text fields can have nested icon buttons for actions like date pickers or microphone input. Make sure the button and text field both meet minimum tap targets.
2. **Success and error icons**
3. **Clear text**
  A clear icon button is part of the text field by default.
4. **Start voice input**
  A microphone icon indicates voice input is available.
5. **Dropdown arrow for a menu**
  A dropdown arrow indicates that a text field has a nested [selection](../foundations/interaction/selection.md) menu.
6. **Image**
  An image can help contextualize the required input, such as a credit card type. Images must be 24dp in height, allowing for optimal top and bottom padding within the field.

<!-- m3-spec:cell {"share":2} -->

![Side by side view of text fields with different icons and images as leading and trailing elements within the container.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmvunrb1d-26.png?alt=media>) — 1352×920, `just m3-spec-images components/text-fields` → `.m3-spec-cache/images/components/text-fields/guidelines-21.png`

1. Icon signifier
2. Success or error icon
3. Clear icon
4. Voice input icon
5. Dropdown arrow icon
6. Image

<!-- /m3-spec:row -->

### Adaptive design

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Large screen layouts

Text fields shouldn’t span the full width of expanded, large, or extra-large breakpoints, as it impacts readability.  
Instead, consider using columns, multi-pane layouts, or containers to limit the maximum width of the text field.

<!-- m3-spec:cell {"share":2} -->

![Large breakpoint with text fields spanning the complete width of the screen.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmvuo0uqk-27-dont.png?alt=media>) — 1352×902, `just m3-spec-images components/text-fields` → `.m3-spec-cache/images/components/text-fields/guidelines-22.png`

**Don't**

At expanded or larger breakpoints, avoid long, full-width text fields

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![Compact UI for creating a new album with text fields spanning the entire width.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmvuo52mk-28_do.png?alt=media>) — 1004×982, `just m3-spec-images components/text-fields` → `.m3-spec-cache/images/components/text-fields/guidelines-23.png`

**Do**

At compact breakpoints, text fields can span the full width of a window

<!-- m3-spec:cell {"share":1} -->

![Larger breakpoint showing text fields bordered by image to contain width.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmvuo6fuy-29_do.png?alt=media>) — 1004×982, `just m3-spec-images components/text-fields` → `.m3-spec-cache/images/components/text-fields/guidelines-24.png`

**Do**

For medium and expanded breakpoints, text fields should be bound by flexible margins, containers, or placed alongside other elements

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### RTL languages

All elements of the text field, including text entry and icon placement, should be reversed in right-to-left (RTL) languages.  
Only reverse icon symbols according to the [bidirectionality & RTL guidelines](../foundations/layout/bidirectionality-rtl.md).

<!-- m3-spec:cell {"share":2} -->

![A RTL text field with icon and supporting text flipped in position.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmvuo9g06-30.png?alt=media>) — 1352×600, `just m3-spec-images components/text-fields` → `.m3-spec-cache/images/components/text-fields/guidelines-25.png`

In RTL languages, text should input from the right, and icon placement should be flipped. Shown in English as an example.

<!-- /m3-spec:row -->

### Connected text fields

Text fields can be customized to group a small number of related text fields together, making content easier to digest.

Note: This behavior is not built into the component itself. It must be set for each use.

![2 UIs showing sign-in and account creation forms using connected text fields to group personal information.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmvuodieu-31.png?alt=media>) — 2048×1074, `just m3-spec-images components/text-fields` → `.m3-spec-cache/images/components/text-fields/guidelines-26.png`

Connected fields create relationships between similar kinds of content

Only group three text fields or fewer. If more fields are needed, use drop down fields for additional options.

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

![3 connected text fields with related information.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmvuonqk1-32_do.png?alt=media>) — 1004×600, `just m3-spec-images components/text-fields` → `.m3-spec-cache/images/components/text-fields/guidelines-27.png`

**Do**

Group three or fewer text fields together

<!-- m3-spec:cell {"share":1} -->

![A contact form with 5 connected text fields.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmvuooqun-33_dont.png?alt=media>) — 1004×600, `just m3-spec-images components/text-fields` → `.m3-spec-cache/images/components/text-fields/guidelines-28.png`

**Don't**

Avoid grouping more than three text fields

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Don’t group error text for multiple connected fields

Error text on connected fields should appear below the impacted text field, pushing down the next connected field.

Once the error is resolved, the text fields should reconnect.

<!-- m3-spec:cell {"share":2} -->

![Connected text fields with error text pushing apart two rows of fields.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmvuotlxe-34.png?alt=media>) — 1352×652, `just m3-spec-images components/text-fields` → `.m3-spec-cache/images/components/text-fields/guidelines-29.png`

Errors in connected fields still appear beneath each field

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Connected text fields only have one line of error text

Error text on connected text fields must be one line only.

If the error text looks like it may wrap to a second line, use standard text fields instead.

<!-- m3-spec:cell {"share":2} -->

![Error text on a connected field incorrectly wraps to a second line.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmvuowe98-35-dont.png?alt=media>) — 1352×652, `just m3-spec-images components/text-fields` → `.m3-spec-cache/images/components/text-fields/guidelines-30.png`

**Don't**

If a second line of error text is needed, don’t connect the text fields

<!-- /m3-spec:row -->

## Accessibility

### Use cases

People should be able to use assistive technology to:

- Navigate to and activate a text field
- Input information into a text field
- Receive and understand supporting text and error messages
- Navigate to and select interactive icons

### Interaction & style

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

An active state is shown by:

- Cursor and cancel icon appearing
- Label moving upward

<!-- m3-spec:cell {"share":2} -->

![2 filled text fields both empty and populated, with label position, cancel icon, and cursor indicating active states.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmvyto9gy-01.png?alt=media>) — 1352×600, `just m3-spec-images components/text-fields` → `.m3-spec-cache/images/components/text-fields/accessibility-1.png`

For both filled (1) and outlined (2), the label moves to the edge of the container when active

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

Label and input text must provide at least 4:5:1 contrast with the background and container color. Icons must provide at least 3:1 contrast.

<!-- m3-spec:cell {"share":1} -->

![A filled text field with label text that passes the minimum contrast of 4:5:1 for text, and 3:1 for icons.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmvytzmr7-02_do.png?alt=media>) — 656×600, `just m3-spec-images components/text-fields` → `.m3-spec-cache/images/components/text-fields/accessibility-2.png`

**Do**

Make sure the label text has a minimum contrast of 4:5:1 with the background, and icons have a minimum contrast of 3:1

<!-- m3-spec:cell {"share":1} -->

![A filled text field with label text that fails the minimum contrast of 4:5:1 for text, and 3:1 for icons.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmvyu0sah-03_dont.png?alt=media>) — 656×600, `just m3-spec-images components/text-fields` → `.m3-spec-cache/images/components/text-fields/accessibility-3.png`

**Don't**

Don't choose colors that won't pass Material's minimum contrast of 4:5:1 for label text, or 3:1 for icons

<!-- /m3-spec:row -->

### Keyboard navigation

| Keys | Actions |
| --- | --- |
| **Tab** | Focus lands on leading icon button, if present, then text field. Skips focus if disabled. |

### Labeling elements

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

The [accessibility](../foundations/overview.md#principles) label for a text field is the same as the text field label text. The role is **Input field**.

<!-- m3-spec:cell {"share":2} -->

![The text field and accessibility label are both “email,” with “input field” as role.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmvyu47id-04.png?alt=media>) — 1352×712, `just m3-spec-images components/text-fields` → `.m3-spec-cache/images/components/text-fields/accessibility-4.png`

A text field’s label should include its UI text

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Icons & buttons

Icon button labels should explain the action, like **Show password**, or **Hide password**.

When an icon isn’t a button, label the status or intent, like **Error**.

<!-- m3-spec:cell {"share":2} -->

![The trailing icon’s accessibility label is “show password.” The role is “button.”](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmvyuancy-05.png?alt=media>) — 1352×712, `just m3-spec-images components/text-fields` → `.m3-spec-cache/images/components/text-fields/accessibility-5.png`

When a text field’s trailing icon acts as a button, the accessibility label should clarify its function, while the role explains the component type

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Supporting text

Supporting text should be included as helper text description, like the **aria-describedby** field on web.

As a fallback, the main label can contain both label text and supporting text.

<!-- m3-spec:cell {"share":2} -->

![A text field’s accessibility label reads has “contact email,” for label, “input field” for role, and “enter a company email address” for description.](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmvyu9xfi-06.png?alt=media>) — 1352×712, `just m3-spec-images components/text-fields` → `.m3-spec-cache/images/components/text-fields/accessibility-6.png`

Include a text field’s supporting text in a separate accessibility label

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Errors

When there’s an error, the role is **Alert**, and supporting text is replaced by an error message.

<!-- m3-spec:cell {"share":2} -->

![The text field accessibility label is: UI text “Enter a 5-digit zip code.” The role is “Alert.”](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmvyum5l4-07.png?alt=media>) — 1352×712, `just m3-spec-images components/text-fields` → `.m3-spec-cache/images/components/text-fields/accessibility-7.png`

Text field error messages should use an **Alert** role

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Counters

The character counter's accessibility label tells people how many characters they can enter into the text field.

<!-- m3-spec:cell {"share":2} -->

![A character counter's accessibility label reads: “Character count, 148 of 200 characters entered.”](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmvyuodoh-08.png?alt=media>) — 1352×712, `just m3-spec-images components/text-fields` → `.m3-spec-cache/images/components/text-fields/accessibility-8.png`

The character counter’s label should include current characters and total allowable characters

<!-- /m3-spec:row -->

<!-- m3-spec:row -->

<!-- m3-spec:cell {"share":1} -->

#### Asterisks in required fields

Asterisks can be used to mark required fields.

When using an asterisk in the label text, include it in the accessibility label.

<!-- m3-spec:cell {"share":2} -->

![Accessibility label reads: “Username.” The role is “input field.”](<https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Fmvyur89y-09.png?alt=media>) — 1352×712, `just m3-spec-images components/text-fields` → `.m3-spec-cache/images/components/text-fields/accessibility-9.png`

Include an asterisk in accessibility label if it’s included in the label text

<!-- /m3-spec:row -->
