# A list item with actions keeps its elevation transition (#723 r0)

Input: `material-x/spring-list-press-1` at `49256110c` (#721, under review). Governing records: #723 r0, `repo:RD-60` property 4, `repo:RD-146` property 7, `repo:RD-164` property 5.

## Outcome

- **The sheet.** In `packages/material-x/src/list/styles/item/interactive-box.styles.css`, the `transition` of `:host:has(.actions:has-slotted)` lists `--_level var(--_drag-duration, 0s) var(--_drag-easing, ease)` before the two corner transitions. The rule outranks the host's elevation transition in `list/styles/item/main.styles.css`, so its list has to hold that transition too.
- **The fallbacks.** Only `mx-sortable-list` sets `--_drag-duration` and `--_drag-easing`. Without fallbacks, the shorthand is invalid at computed-value time in an `mx-list`, and the corners of an item with actions lose their transitions. The first run of the list suites showed this: four rows of `list-item-press.spec.browser.test.ts` for items with actions failed in Chromium. The main sheet's declaration has no fallback and has nothing to lose in an `mx-list`, so it stays as it is.
- **The witness.** In `tests/list/sortable-list.browser.test.ts`, beside _"should raise its elevation through a running transition"_, one row for each of `mx-list-button-item` and `mx-list-link-item`. Each has its handle in `actions` and is lifted by its handle in a sortable list with the token landing. The row reads the host's running `--_level` transition, its duration and its easing against `expressive.slow-spatial`, which is the sortable list's `--_drag-duration` and `--_drag-easing`. Chromium puts a transition's timing function on the effect's timing, while another engine may put it on the keyframe, so the row reads both and expects one to be the token's easing and the other to be linear.
- **`repo:RD-164` property 5's row** (`list-item-press.spec.browser.test.ts`, _"should transition the corner at rest and pressed…"_) still requires the two corner transitions with the corner's duration and easing. It ignores a `--_level` entry, which the sortable rows own.

## Verification

- The witness fails on `49256110c`'s sheet and on `f59553231`'s sheet in Chromium, Firefox and WebKit, and passes with the change: [`checks/witness.txt`](checks/witness.txt). `f59553231`'s sheet was swapped into `49256110c`'s tree, not read at a checkout of `f59553231`.
- `tests/list/` in the `browser` and `spec` projects, one engine at a time: Chromium 1089 passed; Firefox and WebKit 1071 passed and 18 skipped ([`checks/`](checks/)).
- `just fmt` and `just lint` on the changed files: clean. ESLint ignores the CSS file. `just typecheck` in `packages/material-x`: clean. `oxfmt --check` on the changed files: clean.

## Open

- `verify` on the pull request's head: pending when this was written.
