# Chips — the implementer's report

Written by the implementer on 2026-12-10, on `material-x/chip-1`, for #681 and `repo:RD-154`, as #690.

## Probe

`checks/removal-focus.txt`, `probes/removal-focus.mjs`, in Chromium 158, Firefox 159 and WebKit 27.2. When a page removes the focused chip, `document.activeElement` is the body at `slotchange` in all three engines. After a Tab out, it is the page's next element. Only Chromium fires `focusout` during the removal, with a null related target and its target still connected. No stopping condition is met.

## Rows

In Chromium: 250 spec rows, 76 visual-contract node rows, and the browser rows of `tests/chip/` (121), axe, hidden, reduced motion, traits baseline, private properties and preflight restore all pass. In Firefox, the C12 gap rows pass with their readings rounded to Firefox's layout unit, 1/60px. V1 to V11 are new and have no baselines.

## Witnesses

Each witness is a mutation of the source, run in Chromium and then reverted. The rows each one fails:

- **The filter chip's `aria-pressed` removed:** C6's 3 browser rows (`false` without `selected`, `true` with it, following a change) and its 2 Chromium tree rows.
- **The checkmark not drawn** (`display: none` on a selected chip's `.check`): C6's 8 checkmark rows, flat and elevated, with and without an icon, LTR and RTL.
- **A filter chip that writes `selected` at its `click`:** C10's 4 rows that keep `selected` after a click, Enter and Space, and C15's Space, Enter and single-select rows.
- **The remove button's `click` reaching the host:** C11's no-`click` rows for a click, Enter and Space; C9's row for a press 20px from the remove icon; C20's click, Enter and Space rows.
- **Backspace's `preventDefault()` removed:** C11's 4 rows that read the keydown's default as prevented.
- **The input chip's 88px minimum removed:** C9's 88px row.
- **Every chip a tab stop in a set, the roving controller removed:** every C13 row (Tab, forward and backward in both directions, Home and End, Shift+Tab's re-entry, `hidden`), C16's Tab row, and C20's row for the arrows in a set.
- **The input chip's own arrows removed:** C13's forward and backward rows in LTR and RTL, and C14's arrow rows in LTR and RTL.
- **The set's step after a removal removed:** C16's 4 step rows (Backspace in the handler, Delete on the remove button, the last chip, a removal 50ms later).
- **The step that moves focus whether or not focus left:** C16's Tab row.
- **The elevated chip's forced-colors edge removed:** C8's CanvasText edge row for the elevated assist, filter and suggestion chips.
- **The 16px between rows replaced by 8px:** C12's gap row, LTR and RTL.
- **A pressed chip drawn with 12px corners:** C1's pressed corner row for all 7 chip cases, and the selected pressed corner row for the flat and the elevated filter chip, 9 rows. Run again after the token packages were restructured, with the same 9 rows.
- **`inert` removed from a remove-only chip's primary button:** C20's Tab row, its label-press row, and both its Chromium tree rows.

The spec witnesses other than the corners ran before the elevated packages were restructured. That change touched no row they fail.

## Defects the rows found, and their fixes

- **Elevated levels.** An elevated package extended the flat one's effective values, and its rules dropped any value equal to the flat one's, while the elevated rest rule still applied. An elevated disabled chip drew level 1, and a selected elevated chip drew the flat chip's level. Now the elevated package holds only what the variant set names under `elevated.`: the container's colour, opacity and level, the last as `elevated.container.elevation`. The flat package draws every chip, and the elevated package's rules draw over it. A hover rule no longer applies while the chip is pressed, so a pressed chip draws its pressed state over the rest state.
- **The input chip's tab stop.** Focus that moves between the chip's own two buttons fires no `focusin` at the host, so the chip kept the primary button as its tab stop. Each button now reports its own `focus`.
- **Private properties.** The sheets read `--_shadow-color`, `--_state-layer-*` and `--_elevated-container-elevation` without declaring them. The reset layers now declare them.

## Size

`checks/size.txt`, Brotli, after the fixes: assist 4609 B, suggestion 4620 B, filter 5137 B, input 5528 B, set 4070 B. `complete` is 48882 B, and 46865 B without the chips, so the chips add 2017 B to it. No limit of the plan's _Size_ is crossed.

## Remedies of the feature proof

On `material-x/chip-1` at `7da46f2f7`, after #695's baselines were merged in (`b71f3539c`), for the findings of [the feature proof](../reviews/chip-1/feature-proof-claude.md) and `RD-154`'s second amendment. The witnesses ran in Chromium, Firefox and WebKit ([`checks/remedy-witnesses.txt`](checks/remedy-witnesses.txt)), and each fails the same rows in the three engines.

- **reviewer-1.** A `click` aimed at an input chip's host, a page's `click()` included, is now the primary button's activation: the chip's capture listener stops it at the host and calls the primary button's `click()`. A disabled chip's primary button fires nothing. With `removeonly` the listener only stops it, so a press on the label still does nothing. C10 gains a `click()` row for each chip, which reads the host and the document, and a row for the disabled input chip. C20 gains the remove-only chip's `click()` row. The plan's three new witnesses: M1, every host `click` stopped as at `b76d780e8`, fails C10's input chip `click()` row; M2, the `click` let through unchanged, fails the disabled row, C20's `click()` row and C20's label-press row; M3, a remove-only chip's host `click` replaced by the remove button's activation, fails C20's `click()` row.
- **reviewer-2.** C19's two rows read the button's width and colours once before `selected` changes, because Firefox starts no transition from a style it hasn't resolved. R7, the 200ms `background-color` transition, now fails C19's four rows in each engine.
- **reviewer-3.** C16 gains a row in which the page prevents `mousedown`'s default in the set, a real click on a chip's remove button fires `remove` while a page button has focus, and the page removes the chip: focus stays on the page button. R6, the set's record without `:focus-within`, fails it in each engine.
- **reviewer-4.** The input chip's `.remove > .press-target` rule is removed. The shared press-target sheet gives the same inset. C9's rows pass, and so do V1 to V11 against #695's images in Chromium, so no visual row changes.
- **reviewer-5.** This section names the head, and the pull request's description now agrees with the branch.

**Rows.** In Chromium, after the remedies: `tests/chip/` (spec, visual and the two browser files), reduced motion, hidden, traits baseline, private properties and preflight restore, 8 files, 826 passed. The two browser files: 121 passed and 7 skipped in Firefox and in WebKit.

**Size** ([`checks/size-remedy.txt`](checks/size-remedy.txt)): the input chip is 5562 B, 3 B less than at `b71f3539c`, and `complete` 49024 B, 21 B more. The other chips are unchanged.

**`verify`** runs on the head that adds this section, and was pending when it was written. Its state is on the pull request.

## The merge of `main`, and `recheck-1`

On 2026-12-11, for the coordinator's task after [the recheck](../reviews/chip-1/feature-proof-recheck-claude.md) and the plan's third amendment.

- **The merge of `origin/main`** (`95d1fb0c9`) conflicted only where #673's snackbar and the chips each add an entry: `tests/support/visual-contracts.node.ts`, `tests/traits-baseline.browser.test.ts` and `tests/__snapshots__/traits-baseline.json`. Both sides are kept. The snapshot was regenerated with Vitest's `-u` on `tests/traits-baseline.browser.test.ts` in Chromium. Against the two sides kept by hand, it adds only the keys that each side lacked: `SnackbarLike: false` to the six chip entries, and `ChipLike` and `InputChipLike`, both `false`, to the snackbar's entry. No chip source changed.
- **`recheck-1`:** two C10 and C20 rows call `click()` on an input chip whose listeners the page added before the element was defined. The chip is made in a document without the definition, from `document.implementation.createHTMLDocument()`, and upgraded when it is adopted and connected. Each row also reads that the element wasn't upgraded when the listeners were added. Without `removeonly`, the host and the document see one `click`. With it, they see nothing.
- **Witnesses** ([`checks/recheck-witnesses.txt`](checks/recheck-witnesses.txt)), in Chromium, Firefox and WebKit: C1, the host listener in the bubble phase, fails both rows in each engine. **The architect's prediction for C20 holds.** M1 to M3, R6 and R7 still fail their rows, and M1 to M3 fail the new rows too.
- **Rows:** in Chromium, `tests/chip/`, reduced motion, hidden, traits baseline, private properties and preflight restore, 8 files, 836 passed; the node files `support/visual-contracts.node.test.ts` and `core/parts.node.test.ts`, 148 passed. The two browser files: 123 passed and 7 skipped in Firefox and in WebKit.

## Interpretations for review

- The assist and suggestion chips take `md.comp.chips.filter.padding.*`, the only 16px padding tokens.
- After a removal, the set's focus step goes to the chip in the removed chip's place, or the previous one, among the chips that can take focus: the next chip may be disabled.
- The input chip's remove button has no ripple of its own.
- A focus-out to outside the removed chip clears the set's removal record one task later.
- The elevated chip's 0px outline is a literal of the sheet, from `RD-154`.
- After the merge of `main`, the reduced-motion rows for the chips take no WebKit skip, as main's rows no longer do.
- `tests/core/parts.node.test.ts` counts 24 templates with part markup: #560's 21 and the chips' 3.
