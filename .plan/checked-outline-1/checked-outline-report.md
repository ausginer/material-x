# Report: a checked outlined switch button draws no outline (#403)

**Input:** `origin/main` at `9bcd1a36d`, which carries #400's outline widths. **Governing record:** #403 at revision 0, which names no decision.

**Outcome: both required properties hold in Chromium.** A checked outlined `mx-switch-button` and `mx-switch-icon-button` draw no outline at any size, and checking one doesn't change its border box. #400's rows, which draw unchecked elements, still pass.

## What changed

- **`packages/material-x/src/button/styles/outlined/tokens.ts`:** the outlined switch package appends `outline.color: transparent` to its `selected.default` state. Both switch elements take their outlined switch styles from this package, so the compiled `:host(:state(outlined):state(checked))` rule now sets `--_outline-color: transparent`. The border keeps the size's width, and `.host`'s background, clipped at the border box, fills it with the container colour. A border of width 0 would shrink the box by twice the width when the button is checked.
- **`packages/material-x/tests/button/outline-width.spec.browser.test.ts`:** two rows per element and size, 20 in all.
  - _should draw no outline when checked_ lists each side of the checked element's `.host` whose border shows a colour other than the container's: a side that is wider than 0, unless the background is clipped at the border box and the border is transparent or the background's colour. It expects none.
  - _should keep the unchecked border box size when checked_ compares the checked `.host`'s `DOMRect` width and height with an unchecked one's at the same size.

The visual row _should match the switch variant matrix_ in `button.visual.browser.test.ts` draws a checked outlined switch button, so its baseline changes, and the pull request carries `record-baselines`.

## Witness readings, Chromium

Before the repair, at `9bcd1a36d` with the new rows ([`checks/witness-before-fix.txt`](checks/witness-before-fix.txt)): the 10 _no outline_ rows fail, and the 10 size rows and #400's 35 rows pass. Each failing row lists all four sides in `outline-variant`, `rgb(194, 202, 178)`, at the size's width:

| Size         | `mx-switch-button` | `mx-switch-icon-button` |
| ------------ | ------------------ | ----------------------- |
| none (small) | 1px                | 1px                     |
| xsmall       | 1px                | 1px                     |
| medium       | 1px                | 1px                     |
| large        | 2px                | 2px                     |
| xlarge       | 3px                | 3px                     |

After the repair ([`checks/witness-after-fix.txt`](checks/witness-after-fix.txt)): 55 of 55 pass. The button directory's tests, without the visual project, pass, 493 of 493 ([`checks/button-tests-after-fix.txt`](checks/button-tests-after-fix.txt)).

Firefox and WebKit are read from CI's `verify` run, which this report doesn't wait for.

## Size

`just size-reading` before and after, Brotli bytes ([`checks/size-before-fix.json`](checks/size-before-fix.json), [`checks/size-after-fix.json`](checks/size-after-fix.json)):

| Row                                      | Before | After | Change |
| ---------------------------------------- | ------ | ----- | ------ |
| `material-x` `button/switch-button`      | 5475   | 5479  | +4     |
| `material-x` `button/switch-icon-button` | 5887   | 5887  | 0      |
| `material-x` `complete`                  | 29640  | 29689 | +49    |

No other row moves. The `switch-icon-button` row can see the change: its build imports `styles/outlined/switch.css.js`, the module that carries the new declaration. Its Brotli output absorbs the new declaration without growing. No measured row has a limit that this change reaches.

## Not covered

- Forced colours, which #240 covers. Firefox, WebKit and Safari locally.
- `packages/material-x/src/button/spec-consistency.md` line 72 still describes the outlined button as having a 1px outline, which #400 made false at large and xlarge. This unit doesn't change it. It is proposed as a documentation fix for the coordinator.