# `mx-snackbar` — implementation report

**Implemented on `material-x/snackbar-1`, on the coordinator's task for #669, from the [plan](snackbar-plan.md) and [`repo:RD-152`](../decisions/RD-152.md) as amended, at `9a4d9fcf9`.** Written by the implementer on 2026-12-10. The remediation on the rulings at `6a3abf9be` is [below](#remediation-on-the-rulings-at-6a3abf9be).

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

- **The long action.** The container is a wrapping flex row of two items: the text, and a box of the action and the close button. The text's flex basis is half the container less its inline padding and the action's trailing space, and it grows into the rest of its line. When the action's box and the close button's together are wider than half the container, the second item doesn't fit beside the text. It wraps to a line of its own, where its start margin, `auto`, puts it at the end. The block padding of the text centres one line in `with-single-line.container.height`, and gives two lines `with-two-lines.container.height`. It is computed from those tokens and the line height, so the sheet names no 14px. Each button is centred in a line of the single-line height.
- **The host's box.** `position: fixed` with no size: the host takes no place, and isn't a flex item, as the architect's probe read.
- **The default layout's start.** Both inline insets are the margin. The end margin is `auto`, so it takes the space that the content leaves, and the container is at the start in either direction. A fixed box that sets both insets ignores the end inset by the window's direction, not the container's, so it stood at the left in RTL. A page's `margin-inline: auto` centres it (S16).
- **The return of focus** reads the host's root's `activeElement`, and not `:focus-within`. In Chromium, the host doesn't match `:focus-within` while a slotted element of the popover has focus.
- **`close()` doesn't stop the timer.** A timer that ends after `close()` calls `close()` on a closed snackbar, which does nothing, and `show()` starts the timer again. `RD-152`'s second amendment states property 10 as a page sees it, and the plan withdrew the witness that couldn't fail.
- **`show()` outside the document throws** as `showPopover()` does, which a row of S10 checks.

## For the architect

The architect ruled on both points at `6a3abf9be`, which amends `RD-152` properties 8 and 10 and the plan.

1. **The long action with a close button.** Property 8 now says that the action and the close button go below the text together, when their boxes together are wider than half the container. **The report at `43733289d` described the drawing wrongly.** There the action, the close button and the text were three flex items. So the rule measured the action alone, and the close button wrapped to the second line on its own, with the action left beside the text: the [remediation](#remediation-on-the-rulings-at-6a3abf9be) found that with a probe in a 412px container. The ruling's own witness, the rule that measures the action alone, describes that drawing. The remediation puts the two slots in one box.
2. **The pressed state layer's opacity is the buttons'.** `mx-button` and `mx-icon-button` set the hover opacity, 0.08, on `:hover`, so a press under the pointer draws its wave at 0.08, where `md.comp.snackbar` says 0.1. This is #675, against the buttons. S3's and S4's pressed rows compare the colour only until it is fixed, and their comment names #675.

## Remediation on the rulings at `6a3abf9be`

- **The template** puts the `action` and `close` slots in a `<div class="actions">`, a flex row whose start margin is `auto`. With the text, it is one of the container's two flex items, so the action and the close button wrap together. The action's trailing space is its end margin, and the close button's spaces are its own, as before.
- **The probe that found it**, in Chromium, in a 412px container with a close button: _"Open the archived album"_, 190px, stayed beside the text, and the close button wrapped alone below it. Its 190px box and the close button's 40px together are wider than half the container, 206px.
- **S6's close-button rows**, LTR and RTL. With _Undo_, the action and the close button are beside the text. With _"Open the archived album"_, they're below it: the close button is after the action, its icon 12px from the end edge and 12px after the action's box, and the text keeps the start. The documentation says so, in the element's JSDoc description and in `snackbar.mdx`, with a story, `LongActionAndClose`.
- **S18's row of `show()` after `close()`**: `close()` at 1000 ms and `show()` at 2000 ms, then open at 5999 ms and closed at 6000 ms, with one `close` since the `show()`.
- **The S3 and S4 comment** names #675.

## Remediation of the feature proof at `38c64abc8`

Of [`feature-proof-claude.md`](../reviews/snackbar-1/feature-proof-claude.md), `reviewer-3` and `reviewer-1`. Readings: [`checks/feature-proof-remediation.txt`](checks/feature-proof-remediation.txt).

- **`reviewer-3`.** S16's short-line row compares the start and bottom edges' distances within 0.05px, through the file's `drawn`, as it already compared the width. Firefox lays the RTL container out 23.99997px from the start edge. S16's rows pass in 3 runs of 3 in Firefox, WebKit and Chromium. With the container's end margin `0` in place of `auto`, the RTL row fails in each engine.
- **`reviewer-1`.** `placeSnippet` has no blank line. oxfmt reads the text after a blank line inside an `export`'s template literal as Markdown, up to the next blank line, so it turned `/* … */` into `/_ … _/` and joined that text and `shortcutSnippet` into one line. Without the blank line, oxfmt reads both snippets as code: `just fmt` leaves the file as written, twice. Storybook's MDX compiler gives both snippets line by line, the CSS with two `/* … */` comments. `timeoutSnippet` keeps its blank line, which is followed by HTML, and compiles as written.

## Verification, in Chromium

On the branch's head, with the packages built:

- `just typecheck`: clean. `just fmt`, `lint-fix`, `fmt`, `lint` on every changed file: no error.
- `tests/snackbar`, `--project browser`: 47 passed, 1 skipped. That is the exit row for an engine without `overlay`, which is skipped in Chromium. `--project spec`: 59 passed. `--project node`: 575 passed.
- The full projects, after the remediation: `--project browser`, 3592 passed and 14 skipped; `--project spec`, 3309 passed and 1 skipped.
- **The witnesses**, each a mutation of the source, run on the rows that it names, and the source restored: [`checks/witnesses/mutate.py`](checks/witnesses/mutate.py), output in [`checks/witnesses/output.txt`](checks/witnesses/output.txt). Each of the plan's witnesses, as amended at `6a3abf9be`, fails its row, and so does S2's block padding:

  | Mutation | Fails |
  | --- | --- |
  | the container's `--md-sys-color-primary` removed | S3, 8 rows |
  | the container's `--md-sys-color-on-surface-variant` removed | S4, 8 rows |
  | the container's `--md-sys-color-secondary` removed | S5, 2 rows |
  | the text's block padding removed | S2's two-line rows |
  | the long action's rule removed | S6's long label rows, with and without a close button |
  | the host a block | S8, 2 rows |
  | `popover="auto"` | S9's page click row |
  | the snackbar's Escape removed | S10's Escape and dialog rows |
  | its `preventDefault()` removed | S10's Escape and dialog rows |
  | the role `status` moved to the popover | S11's closed tree row, and its two rows in every engine |
  | a `click` listener on the `action` slot that closes the snackbar | S13's action row |
  | `overlay` removed from the exit | S15's Chromium exit row |
  | the `60ch` limit removed | S16's long line rows |
  | `layout="stretch"` drawn as the default layout | S17, 4 rows |
  | the timer's restart at `show()` removed | S18's two `show()` rows |
  | the rule measuring the action alone with a close button: the text's flex basis less the close button's box and spaces | S6's close-button rows with the action narrower than half |
  | `show()` ending the earlier timer only on an open snackbar | S18's row of `show()` after `close()` |
  | the restoring step removed | S19, 4 rows |

- **S15's exit row reads a screenshot.** A closing popover takes no hit test in Chromium, so `elementFromPoint` can't show that it stays in the top layer. The row draws a page element with the largest `z-index` over the window, and reads the pixel at the container's centre, which is white when `overlay` isn't transitioned.
- **Not run here:** Firefox and WebKit, which CI runs. The plan's stopping boundary names properties in every engine: the return of focus, the one Escape, the host's box, the buttons' colours. CI's run on the head is their first reading. The visual rows weren't run.
- **The visual rows need eight new baselines,** and change none: `snackbar-single`, `snackbar-action`, `snackbar-two-lines`, `snackbar-long-action`, `snackbar-close`, `snackbar-close-rtl`, `snackbar-action-focused` and `snackbar-close-forced-colors`. They come through the record-baselines flow, which the coordinator runs after review.

## Size

[`checks/size.txt`](checks/size.txt), Brotli, by size-limit after `just size` built the remediation. `complete` without the entry was read at `43733289d`, and no source outside `src/snackbar` has changed since:

| Row                                    | Bytes |
| -------------------------------------- | ----- |
| `snackbar/snackbar`                    | 2742  |
| `complete`                             | 47419 |
| `complete` without `snackbar/snackbar` | 46897 |

The snackbar adds 522 B to `complete`. Its entry is under the plan's 4 KB, and no limit applies before the first release (`repo:RD-24`). The dialog's entry reads 3848 B in the same build.
