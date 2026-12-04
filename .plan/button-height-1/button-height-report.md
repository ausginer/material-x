# A button's height above its size's — report

**Implemented 2026-12-03 by the implementer, on `material-x/button-height-1`,** from the [plan](button-height-plan.md) at `7db226c60`, for #463 r1. Chromium only; CI runs the rows in Chromium, Firefox and WebKit.

## The change

- **BH-D1.** The default sheet's `:host` names the height once, `--_height: var(--md-button-container-height, var(--_container-height))`. The full shape, the block padding and `.host`'s `max-block-size` read it. The header comment on `--md-button-container-height` says that it also sets the cap.
- **BH-T1** (`tests/button/button.override.spec.browser.test.ts`): `mx-button`, `mx-link-button`, `mx-switch-button`, `mx-icon-button`, `mx-switch-icon-button`, and the split button's leading and trailing parts, at the default size and at `xsmall`, with the property at 64px on the element: each box is 64. The icon buttons hold an `mx-icon`, as the split button's trailing part does. A text span is shorter than the icon size, so its box is short by the difference (60).
- **BH-T2** (`tests/button/button-label-breaks.browser.test.ts`): `mx-button`, `mx-link-button` and `mx-switch-button` with `Download the file` in a 60px container wrap to more than one line. Unset, the box is as high as the same button's one-line box, the size's container height. At 64px it is 64. The comment names #294.
- **Changed:** `tests/core/press-target.spec.browser.test.ts`'s 64px case reads the default size, and its comment on the cap is gone.

## Witnesses

In Chromium.

| Witness | Rows | Reading |
| --- | --- | --- |
| The cap at `var(--_container-height)`, `main`'s sheet | BH-T1, press-target spec | 15 failed, 31 passed: the 14 BH-T1 rows (40 or 44 for 64) and the press-target 64px box row |
| The cap removed | BH-T2 | 6 failed, 9 passed: unset, 60 for 40; at 64px, 84 for 64 |

## Rows

- `tests/button`, `tests/button-group`, `tests/core`, axe and traits-baseline, the `browser` and `spec` projects: 1139 passed in Chromium. `button.spec.browser.test.ts`'s and `button-label-breaks.browser.test.ts`'s existing rows pass unedited.
- No visual row sets the property, and no baseline changes. The visual rows run in CI.
- None of the plan's stopping conditions arose in Chromium. CI reads the other engines.

## Size

Brotli, `aube exec just size-reading`, one build each: at `7db226c60`'s source and with this unit's. The material-x rows that changed, and `complete`:

| Row                         | Before | After | Delta |
| --------------------------- | -----: | ----: | ----: |
| `button/button`             |   5056 |  5072 |   +16 |
| `button/icon-button`        |   5331 |  5345 |   +14 |
| `button/link-button`        |   5020 |  5024 |    +4 |
| `button/switch-button`      |   5604 |  5596 |    −8 |
| `button/switch-icon-button` |   6000 |  6008 |    +8 |
| `button/split-button`       |   7849 |  7882 |   +33 |
| `button-group/button-group` |   3136 |  3151 |   +15 |
| `text-field/text-field`     |   8711 |  8721 |   +10 |
| `complete`                  |  39210 | 39189 |   −21 |

By composition (`CONTRIBUTING.md` §15): one more custom property in the sheet, `--_height`, read three times in place of two `var()` pairs. The cap now reads it in place of `--_container-height`. Each row that carries the button's default sheet changes by the compression of those few bytes, and `complete` compresses the repetition away.
