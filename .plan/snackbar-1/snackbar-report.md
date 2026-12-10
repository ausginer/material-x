# `mx-snackbar` — implementation report

**Implemented on `material-x/snackbar-1`, on the coordinator's task for #669, from the [plan](snackbar-plan.md) and [`repo:RD-152`](../decisions/RD-152.md) as amended, at `9a4d9fcf9`.** Written by the implementer on 2026-12-10.

## Outcome

- **The element:** `packages/material-x/src/snackbar/`: `snackbar.ts`, `snackbar.tpl.html`, `styles/tokens.ts` (`snackbarTokens`), `styles/main.css.ts` and `styles/main.styles.css`, `snackbar.mdx` and `snackbar.stories.tsx`. It is an entry of `files.json` and of `package.json`'s `files` and exports. It is typed in `react.ts`, and listed in `preflight-restore.css`.
- **The rows:** `packages/material-x/tests/snackbar/`:
  - `snackbar.browser.test.ts`: S8 to S14, S17's change of `layout`, and S18 to S20, with the Chromium tree rows of S11 and S14;
  - `snackbar-motion.browser.test.ts`: S15, with its Chromium exit row;
  - `snackbar.spec.browser.test.ts`: S1 to S7, S16 and S17's widths;
  - `snackbar.visual.browser.test.ts`: V1 to V8, with no baselines;
  - `snackbar.fixtures.ts`: the fixtures that the files share.
- **The suites that list elements:**
  - the bridge's registry, `snackbar` in `tests/support/visual-contracts.node.ts`, with a row in its test;
  - `axe.browser.test.ts`: the snackbar open, with an action and a close button;
  - `core/hidden.browser.test.ts`, which opens the snackbar before its rows, as it opens the dialog;
  - `reduced-motion.browser.test.ts`: the opening;
  - `traits-baseline.browser.test.ts`, with `SnackbarLike` and its snapshot;
  - `private-properties.browser.test.ts`, which the snackbar passes with an `@layer` that unsets `--_shadow-color`, as the dialog's sheet does;
  - `preflight-restore`, `package-entries` and `manifest-exports`, which read `files.json`.

## Choices the plan left to the implementer

- **The long action.** The container is a wrapping flex row of the text, the action and the close button. The text's flex basis is half the container less its inline padding and the action's trailing space, and it grows into the rest of its line. An action wider than half the container doesn't fit beside it, and wraps to a line of its own, where its start margin, `auto`, puts it at the end. The block padding of the text centres one line in `with-single-line.container.height`, and gives two lines `with-two-lines.container.height`. It is computed from those tokens and the line height, so the sheet names no 14px. Each button is centred in a line of the single-line height.
- **The host's box.** `position: fixed` with no size: the host takes no place, and isn't a flex item, as the architect's probe read.
- **The default layout's start.** Both inline insets are the margin. The end margin is `auto`, so it takes the space that the content leaves, and the container is at the start in either direction. A fixed box that sets both insets ignores the end inset by the window's direction, not the container's, so it stood at the left in RTL. A page's `margin-inline: auto` centres it (S16).
- **The return of focus** reads the host's root's `activeElement`, and not `:focus-within`. In Chromium, the host doesn't match `:focus-within` while a slotted element of the popover has focus.
- **`close()` doesn't stop the timer.** A timer that ends after `close()` calls `close()` on a closed snackbar, which does nothing, and `show()` starts the timer again. So no row can tell a stopped timer from one that runs on. The plan names a witness for that: _"the `close()` row with a timer that isn't stopped"_. It fails nothing, because a stale timer has no effect. Property 10's _"stops when the snackbar closes"_ holds for everything a page can observe.
- **`show()` outside the document throws** as `showPopover()` does, which a row of S10 checks.

## For the architect

1. **With a close button, the long-action rule wraps an action that is up to about 40px narrower than half the container.** The rule is exact for an action alone (S6). With a close button, the action and the close button must fit together beside the text, because the flex line holds both. The sheet can't read the slotted button's width to take it out of the rule. When the action wraps, the close button follows it onto the second line. No row or figure of the plan covers that configuration. `RD-152` property 8 states the rule without the close button. The plan gives the drawing of the long action to the implementer, so the unit doesn't stop for it.
2. **The pressed state layer's opacity is the button's, not the set's.** `mx-button` and `mx-icon-button` set the hover opacity, 0.08, on `:hover`. A press under the pointer hovers, so the press wave draws at 0.08, where `md.comp.snackbar`'s `action.pressed` and `icon.pressed` say 0.1. The same holds for `md.comp.button.text`, whose pressed opacity is 0.1 too. So it is a finding against the buttons, not something the snackbar's sheet changes. S3's and S4's pressed rows compare the colour, and their comment says why. Proposed as a finding.

## Verification, in Chromium

On the branch's head, with the packages built:

- `just typecheck`: clean. `just fmt`, `lint-fix`, `fmt`, `lint` on every changed file: no error.
- `tests/snackbar`, `--project browser`: 46 passed, 1 skipped. That is the exit row for an engine without `overlay`, which is skipped in Chromium. `--project spec`: 55 passed. With the suites that list elements, in one run: 590 passed, 1 skipped. `--project node`: 575 passed.
- The full `browser` and `spec` projects: the readings are in the closing message.
- **The witnesses**, each a mutation of the source, run on the rows that it names, and the source restored: [`checks/witnesses/mutate.py`](checks/witnesses/mutate.py), output in [`checks/witnesses/output.txt`](checks/witnesses/output.txt). Each of the plan's fifteen fails its row, and so does S2's block padding:

  | Mutation | Fails |
  | --- | --- |
  | the container's `--md-sys-color-primary` removed | S3, 8 rows |
  | the container's `--md-sys-color-on-surface-variant` removed | S4, 8 rows |
  | the container's `--md-sys-color-secondary` removed | S5, 2 rows |
  | the text's block padding removed | S2's two-line rows |
  | the long action's rule removed | S6's long label rows |
  | the host a block | S8, 2 rows |
  | `popover="auto"` | S9's page click row |
  | the snackbar's Escape removed | S10's Escape and dialog rows |
  | its `preventDefault()` removed | S10's Escape and dialog rows |
  | the role `status` moved to the popover | S11's closed tree row, and its two rows in every engine |
  | a `click` listener on the `action` slot that closes the snackbar | S13's action row |
  | `overlay` removed from the exit | S15's Chromium exit row |
  | the `60ch` limit removed | S16's long line rows |
  | `layout="stretch"` drawn as the default layout | S17, 4 rows |
  | the timer's restart at `show()` removed | S18's `show()` row |
  | the restoring step removed | S19, 4 rows |

- **S15's exit row reads a screenshot.** A closing popover takes no hit test in Chromium, so `elementFromPoint` can't show that it stays in the top layer. The row draws a page element with the largest `z-index` over the window, and reads the pixel at the container's centre, which is white when `overlay` isn't transitioned.
- **Not run here:** Firefox and WebKit, which CI runs. The plan's stopping boundary names properties in every engine: the return of focus, the one Escape, the host's box, the buttons' colours. CI's run on the head is their first reading. The visual rows weren't run.
- **The visual rows need eight new baselines,** and change none: `snackbar-single`, `snackbar-action`, `snackbar-two-lines`, `snackbar-long-action`, `snackbar-close`, `snackbar-close-rtl`, `snackbar-action-focused` and `snackbar-close-forced-colors`. They come through the record-baselines flow, which the coordinator runs after review.

## Size

[`checks/size.txt`](checks/size.txt), Brotli, by size-limit after `just size` built the branch:

| Row                                    | Bytes |
| -------------------------------------- | ----- |
| `snackbar/snackbar`                    | 2738  |
| `complete`                             | 47391 |
| `complete` without `snackbar/snackbar` | 46897 |

The snackbar adds 494 B to `complete`. Its entry is under the plan's 4 KB, and no limit applies before the first release (`repo:RD-24`). The dialog's entry reads 3848 B in the same build.
