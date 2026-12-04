# Outline width by size (#400) — implementation report

The implementer's report for #400 at revision 1, on `material-x/outline-width-1` from `ac06b84c6`, PR #402. The finding's required properties are the plan: no decision governs the unit.

## What was built

- **The size packages give the outline width.** `buttonAllowedTokensSelector` in `src/button/styles/utils.ts` selects `outlined.outline.width`. So each `md.comp.button.<size>` and `md.comp.icon-button.<size>` package gives `--_outlined-outline-width`: 1px at xsmall, small and medium, 2px at large and 3px at xlarge. Small is the default size and renders on `:host`.
- **The outlined stylesheet draws with it.** `outlined/main.styles.css` draws `border: var(--_outlined-outline-width) solid var(--_outline-color)`. `outlined/tokens.ts` no longer appends `outline.width: 1px`.
- **`mx-split-button`** needs no change. Its parts take the group's colour and size through the group's context, so each part draws its own element's size set's width.
- **`button.color.spec`'s outlined row** reads only the colour. Its width half read `outline.width` from the outlined package, which no longer gives it.

## Rows

`tests/button/outline-width.spec.browser.test.ts`, 35 rows. Each compares the drawn border width of the element's `.host` with the size's Material token, resolved by `resolveMaterialTokens`. Without a `size` attribute, the token is the small one.

- **Properties 1 and 2:** five rows each for `mx-button`, `mx-link-button`, `mx-switch-button`, `mx-icon-button` and `mx-switch-icon-button`. The switch buttons are unchecked; a checked one is #403's.
- **Property 3:** five rows each for the `mx-button` and the `mx-icon-button` in an outlined `mx-split-button`'s shadow root. They read after a frame, because the parts take the group's colour and size through its context once they connect.

## Witnesses

[Reading](checks/witnesses.txt). The same file, run against the source at `ac06b84c6`, in Chromium: 14 rows fail and 21 pass. The failures are the large and xlarge rows of each element and of each split-button part: 1px against 2px and 3px. After the repair, the 35 rows pass in Chromium, Firefox and WebKit.

## Size

Brotli, `node .scripts/size-reading.ts`, at `02758cde3` against `ac06b84c6`. The source hasn't changed since.

| Row                                   | Before | After |
| ------------------------------------- | -----: | ----: |
| `button/button`                       |   4920 |  4922 |
| `button/icon-button`                  |   5197 |  5213 |
| `button/link-button`                  |   4898 |  4893 |
| `button/split-button`                 |   7740 |  7729 |
| `button/switch-button`                |   5471 |  5475 |
| `button/switch-icon-button`           |   5866 |  5887 |
| `button-group/button-group`           |   3065 |  3078 |
| `button-group/connected-button-group` |   4104 |  4106 |
| `text-field/text-field`               |   8527 |  8544 |
| `complete`                            |  29713 | 29640 |

No other row moves, and no material-x row has a limit. The xsmall and medium packages give 1px again, which costs a few bytes.

## Not in this unit

- **A checked outlined switch button** draws an `outline-variant` border over its `inverse-surface` container, now at its size's width. Material draws none there. That is #403.
