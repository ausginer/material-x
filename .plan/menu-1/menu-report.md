# `mx-menu` and the select's menu on it — report

**Implemented 2026-12-02 by the implementer, in slot b, on `material-x/menu-1`,** from the [plan](menu-plan.md) at `432fd08c2`, for #419 and #414 r2. The decisions are [`repo:RD-90`](../decisions/RD-90.md) and [`repo:RD-91`](../decisions/RD-91.md), and [`repo:RD-72`](../decisions/RD-72.md)'s dated note. The owner answered `RD-91`'s Q1 and #414's Q3 with (a) on 2026-12-02. The pull request is #429.

## Commits

- **Stage 1,** `7dfde589a`: `mx-menu` and `mx-menu-item`, the item's shared label core and styles, the `MenuLike` trait, the tokens, the documentation and the rows.
- **Stage 2,** `5fe491851`: the select's popup is an `mx-menu` with `role="listbox"`, `mx-option` draws with the item's styles, and the select takes `color`. The select's `menu.*` package is gone.
- **Merge of `main`,** `d7f491fe4`: `files.json`, `package.json`, `react.ts` and the contract registry each list both `mx-linear-progress-indicator` and the menu. The traits snapshot was regenerated, and against `main` it only adds entries.

## What the code does

- **The menu's tokens** are three packages in `src/menu/styles/default/tokens.ts`: `md.comp.menus` on `:host`, the standard set on `:host`, and the vibrant set on `:host(:state(vibrant))`, which extends the standard one. Each token is named `--_menu-*` or `--_menu-item-*`, so the content that inherits them can't confuse them with its own.
- **The vibrant set gives no state colour for a selected item's icons.** A standard token that the vibrant set lacks would keep its standard value under vibrant, so a selected option's icons keep their selected colour in every state. In the standard set the state colours equal the selected one.
- **A press activates through the window's `click` listener.** The menu closes once the `click` has reached every listener, and a cancelled `click` keeps it open. A disabled item's capturing listener stops its `click` at the item.
- **The host has no `host-box` elevation sheet,** because that sheet's `position: relative` would replace the popover's `position: fixed`. The menu draws the three layers itself, as the select's menu did.

## Verification

All in Chromium, at `d7f491fe4`. CI runs Firefox and WebKit.

- **Behavior,** `tests/menu/menu.browser.test.ts`: 36 rows, MN-T1 to MN-T5, with the composition rows on a composing element in the test file.
- **Accessibility,** `tests/menu/menu-a11y.browser.test.ts`: 8 rows.
- **Spec,** `tests/menu/menu.spec.browser.test.ts`: 46 rows, in both colour styles. The select's menu spec rows are #414's, in both variants and both colour styles.
- **Visual,** `tests/menu/menu.visual.browser.test.ts`: two rows, which CI records. The select's open-menu baselines change.
- **Shared rows:** axe has rows for the two elements. The select's open-state target changes from `mx-select > .menu` to `mx-select > mx-menu`, with the same two violations. `traits-baseline` gains the two elements and the select's `color`, and `preflight-restore.css` lists both tags.
- **The select's rows** pass unedited, except the menu spec rows that #414 replaces: 573 rows over the menu, the select, the progress indicator and the shared files pass, and one is skipped (the select's existing WebKit skip). The node project passes 80 of 80. Typecheck, format and lint pass.
- **Witnesses,** each a mutation of `src/menu/menu.ts`, reverted afterwards:
  - without `popover`, the opening rows fail;
  - without the wrap, the `ArrowDown` wrap row fails;
  - without the close after `click`, the press row and the `Enter` and `Space` close rows fail;
  - with a menu that focuses its first focusable slotted element, the 7.2 row fails;
  - with the vibrant set's rule renamed, 15 spec rows fail.
- **`verify`** run 46889189214 on `d7f491fe4`: pending when this report was written.

## Size

Brotli, from `aube exec just size`. Base `432fd08c2` is [`size-base.json`](checks/size-base.json), and stage 2, `5fe491851`, is [`size-stage2.json`](checks/size-stage2.json). No limit applies before the first release (`RD-24`).

| Row              |  Base | Stage 1 | Stage 2 |
| ---------------- | ----: | ------: | ------: |
| `menu/menu`      |     — |    3866 |    4020 |
| `menu/menu-item` |     — |    2072 |    2082 |
| `select/option`  |  1548 |    1548 |    2129 |
| `select/select`  |  6888 |    6879 |    8306 |
| `complete`       | 33176 |   34481 |   34441 |

- **`select/select` grows by 1418** because it now includes `mx-menu` and `mx-menu-item`. **`select/option` grows by 581** because it now includes the item's shared styles and the `:has-slotted` polyfill.
- **`complete` grows by 1265.** The menu's own elements are new. Stage 2 takes back 40, because the select's menu package is gone.
- **`select/select` falls by 9 in stage 1,** where its source doesn't change. The likely cause is the build's list of private CSS property names, which gains the menu's names. This isn't confirmed.

## Waiting on the owner

- **#414's Q3:** the container's block padding, a literal from the expressive menus spec page. The menu draws 8px with no row until the value arrives. #414 doesn't close without that row.
- **`RD-91`'s Q1 (a):** the space around a divider, a literal from the same page. A divider has no space of its own until then.

## Proposed findings

- **`mx-button` and `mx-icon-button` don't forward `popovertarget` or `commandfor`** to their inner `<button>`. So a three-dot `mx-icon-button` can't open an `mx-menu` declaratively, which is #419's own example. The documentation uses a native `<button>`.

## Next

The block padding's and the divider's values and rows, on this branch, when the owner gives them. Then the visual baselines, which the owner records.