# Readings: Material's changes of 2026-12-17 against the components

**Read 2026-12-30 by the architect,** at `08b75af5a`, for [the list](../m3-changes-list.md). The change of Material's text is `git diff 9ea1ff4ea^ 9ea1ff4ea -- m3-spec`, the pull before the copy got its row marks. [The pull's report](../../spec-rows-1/checks/pull-report.md) lists the 14 pages. Line numbers are of `m3-spec/pages/components/` at `08b75af5a`.

## The new token set

Read from the site's release `2026-12-17_12-20-16`, database 42.1.24, published 2026-12-04. A scratch script fetched each table that `packages/tproc/tokens/manifest.json` lists and passed them to `convert()` and `report()` of `packages/tproc/scripts/`, in memory. Nothing in the store changed.

- **The conversion passes:** 183 sets, 0 conflicts.
- **Against the store** (release `2026-12-01_23-50-07`, database 42.0.1): 50 tokens added, all in `md.comp.text-fields`; 0 removed; 0 deprecations added; 0 selected values changed.
- So the sets of the chips, the bottom sheet, the tabs and the select are the store's, unchanged.

The set's tokens, each with the token that it references. The value is the first of its contexts:

| Token | References | Value |
| --- | --- | --- |
| `error.label-text.color` | `md.sys.color.error` | a color |
| `error.input-text.color` | `md.sys.color.on-surface` | a color |
| `error.leading-icon.color` | `md.sys.color.on-surface-variant` | a color |
| `error.supporting-text.color` | `md.sys.color.error` | a color |
| `error.trailing-icon.color` | `md.sys.color.error` | a color |
| `error.input-text.placeholder.color` | `md.sys.color.on-surface-variant` | a color |
| `error.caret.color` | `md.sys.color.error` | a color |
| `error.state-layer.color` | `md.sys.color.on-error` | a color |
| `error.container.color` | `md.sys.color.error-container` | a color |
| `error.container.outline` | `md.sys.color.error` | a color |
| `focused.indicator.color` | `md.sys.color.primary` | a color |
| `focused.indicator.thickness` | `md.sys.state.focus-indicator.thickness` | 3px |
| `focused.indicator.outline.offset` | `md.sys.state.focus-indicator.inner-offset` | -3px |
| `focused.state-layer.opacity` | `md.sys.state.focus.state-layer-opacity` | 0.1 |
| `leading-icon.color` | `md.sys.color.on-surface-variant` | a color |
| `input-text.prefix.color` | `md.sys.color.on-surface` | a color |
| `container.shape` | `md.sys.shape.corner.medium` | 12px |
| `label-text.color` | `md.sys.color.on-surface-variant` | a color |
| `caret.color` | `md.sys.color.primary` | a color |
| `supporting-text.color` | `md.sys.color.on-surface-variant` | a color |
| `input-text.placeholder.color` | `md.sys.color.on-surface-variant` | a color |
| `input-text.suffix.color` | `md.sys.color.on-surface` | a color |
| `input-text.color` | `md.sys.color.on-surface` | a color |
| `trailing-icon.color` | `md.sys.color.on-surface-variant` | a color |
| `state-layer.color` | `md.sys.color.on-surface` | a color |
| `outline.width` | — | 1px |
| `filled.container.color` | `md.sys.color.surface-container` | a color |
| `outline.color` | `md.sys.color.outline-variant` | a color |
| `with-input-text.padding.vertical` | `md.sys.measurement.space200` | 16px |
| `supporting-text.padding.horizontal` | `md.sys.measurement.space200` | 16px |
| `gap.container-supporting-text` | `md.sys.measurement.space25` | 2px |
| `padding.horizontal` | `md.sys.measurement.space200` | 16px |
| `gap.horizontal` | `md.sys.measurement.space200` | 16px |
| `supporting-text.gap.horizontal` | `md.sys.measurement.space200` | 16px |
| `hovered.state-layer.opacity` | `md.sys.state.hover.state-layer-opacity` | 0.08 |
| `disabled.container.opacity` | — | 0.1 |
| `disabled.input-text.opacity` | `md.sys.state.disabled.state-layer-opacity` | 0.38 |
| `disabled.active-indicator.opacity` | `md.sys.state.disabled.state-layer-opacity` | 0.38 |
| `disabled.leading-icon.opacity` | `md.sys.state.disabled.state-layer-opacity` | 0.38 |
| `disabled.supporting-text.opacity` | `md.sys.state.disabled.state-layer-opacity` | 0.38 |
| `disabled.label-text.opacity` | `md.sys.state.disabled.state-layer-opacity` | 0.38 |
| `disabled.trailing-icon.opacity` | `md.sys.state.disabled.state-layer-opacity` | 0.38 |
| `trailing-icon.size` | — | 24px |
| `container.min-height` | — | 56px |
| `label-text.without-placeholder.type` | `md.sys.typescale.body-large` | 16px / 24px |
| `label-text.type` | `md.sys.typescale.label-small` | 11px / 16px |
| `supporting-text.type` | `md.sys.typescale.label-small` | 11px / 16px |
| `input-text.type` | `md.sys.typescale.body-large` | 16px / 24px |
| `leading-icon.size` | — | 24px |
| `padding.vertical` | `md.sys.measurement.space100` | 8px |

`disabled.active-indicator.opacity` has no line to apply to: the page says that the indicator is removed.

## Text fields

- **The page:** "Removed active indicator" (`text-fields.md:49`), "Updated to fully-round shape from square shape" (`:50`), the colors (`:52`), a clear button "by default" (`:516`), the dropdown arrow (`:519`), connected fields (`:595` to `:657`), the contrast rule (`:699`), and Tab, which lands on the leading icon button first (`:723`).
- **The corner has four readings.** Text: fully round. Figure `specs-9`'s label: 16dp, and 4dp for the inner corners of connected fields, 2dp apart. The drawing in the figures: about 12dp. Token `container.shape`: `corner.medium`, 12px.
- **Figures** `specs-6` and `specs-7`, the states: focus shows the caret, the raised label and a clear icon, and no ring. The tokens `focused.indicator.*` give a 3px ring at an offset of -3px in `primary`. The list follows the tokens.
- **Figure** `specs-8`: 56 tall, 16 inline padding also beside an icon, 16 between the icon and the text, 2 above the supporting text.
- **The package now:** the store's `md.comp.filled-text-field` and `md.comp.outlined-text-field`. Corners `corner.extra-small.top` and 4px; fill `surface-container-highest`; focused label `primary`; focused outline 3px and indicator 2px; supporting text and raised label `body-small`, 12px; disabled fill 0.04, which becomes 0.1. The schemas in `src/core/styles/field/` give 12px beside an icon and 4px above the supporting text.
- **The API:** the attributes, slots, parts and 11 CSS properties in the JSDoc of `src/text-field/text-field.ts`. No part and no CSS property names the gap in the outline, the indicator or the corners.
- **Who shares the styles:** `src/select/` uses `src/core/styles/field/` and the notched outline, with the sets `md.comp.filled-select` and `md.comp.outlined-select`.
- **Images that would change:** the four of `tests/select/`, and the field and select images of `tests/forced-colors/`. `tests/text-field/` has none.

**Contrast, computed** with the WCAG formula from the store's selected light colors:

| Pair | Ratio |
| --- | --- |
| `outline` on `surface`, the outline now | 4.33 |
| `outline-variant` on `surface`, the new outline | 1.62 |
| `on-surface-variant` on `surface-container-highest`, the filled field's line now | 7.21 |
| `surface-container-highest` on `surface`, the fill now | 1.23 |
| `surface-container` on `surface`, the new fill | 1.09 |
| `primary` on `surface-container`, the focus ring | 5.60 |
| `error` on `error-container`, the label of a filled field in error | 5.14 |

## Chips

- **The page:** assist and suggestion chips "are no longer recommended, and should be replaced with extra-small buttons" (`chips.md:92`), square, and outlined or elevated (`:51`), again at `:554`. It still says "For actions, use an assist chip" (`:344`) and the same of suggestion chips (`:346`). Roles: a button, and a radio button for single-select chips (`:813`).
- **Tokens of `md.comp.chips`,** on the page and in the store: `unselected.container.shape` `corner.medium`, 12px; `selected.container.shape` and `input.with-avatar.unselected.container.shape` `corner.full`; `pressed.container.shape` `corner.small`, 8px, with `spring.fast.spatial`; `gap.horizontal` 4px; the unselected icons `on-surface-variant`; `filter.elevated.*`.
- **One contradiction:** figure `specs-6` draws the selected chips not fully round. The text, the tokens and the other figures have them fully round.
- **The package now:** the four variant sets, 8px in every state, and an 8px gap, by [`RD-154`](../../decisions/RD-154.md). Its question 1 says that a later unit adopts `md.comp.chips` once the page shows it.
- **The button:** `md.comp.button.xsmall` is 32px tall with 12px paddings, a 20px icon and a 4px gap; square corners 12px, pressed 8px. `mx-button` has `size="xsmall"`, `shape="square"`, `color="outlined"` and `color="elevated"`, and the shared press target.
- **The set:** `mx-chip-set` finds its items through `chipContext`, so a button in it isn't an item of its arrow keys. Read in the source, not run.
- **Uses in the repository** outside `src/chip/` and tests: the package's README, and the site's chips page (`packages/site/src/components/content/chips.ts`), whose playground is an assist chip.

## Bottom sheets

- The table: "Drag handle padding top/bottom" is 16dp (`bottom-sheets.md:109`), from 22dp. The older figure already drew 16.
- The top 48dp stay interactive (`:494`), and figure `accessibility-1` colors 48dp with the handle 16dp from the top.
- The package: `'drag-handle.padding': '22px'` in `src/bottom-sheet/styles/tokens.ts`, so the button is 22 + 4 + 22 = 48px. With 16 it is 36px.

## Tabs

- The table: 47dp and 63dp (`tabs.md:237`, `:238`), from 48 and 64. The sentence "The divider is included in the height" (`:229`) didn't change.
- Figure `specs-7`, the old one against the new: the totals are 48 and 64 in both. In the new one, the content and the indicator are 1dp higher, and the divider is the last 1dp, below the indicator.
- The store's tab sets say 48 and 64, also in the release of 2026-12-17.
- The package: `src/tabs/styles/bar/main.styles.css` draws the divider as the bar's background at its bottom, under the indicators.

## The other pages

- **Tooltips:** "24dp min" (`tooltips.md:145`). The package has `min-block-size: var(--_min-height)` in `src/tooltip/styles/plain/main.styles.css`.
- **Divider:** left and right became leading and trailing, and "Divider right margin 8dp" became "top margin" (`divider.md:83` to `:89`). `tests/divider/divider.spec.browser.test.ts` quotes the older words for the same 16px insets.
- **Buttons, search, FAB, breakpoints, grids and spacing, color advanced, dynamic and static:** the diff has names, wording, headings, images and videos, and no value that the package draws.

## Not read

- Material's videos, and most of the figures on the _Guidelines_ tabs. The figures read are `specs-1`, `-4` to `-9` of text fields, `overview-2`, `specs-1`, `-3` and `-6` to `-9` of chips, `specs-3`, `accessibility-1` and `-2` of bottom sheets, and `specs-7` and `-8` of tabs.
- The pages whose text didn't change in the pull.
- Material's own implementations (Compose, Material Web).
- No component was run or drawn with the new values. The sizes of the work are estimates from the source.
