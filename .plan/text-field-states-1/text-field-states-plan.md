# The text field's states: populated label, hover layer, resting label colour, error states and disabled in error — plan

**Planned 2026-12-02 by the architect, on `material-x/text-field-states-1`,** for #162, #163, #164, #165 and #326, requested by the coordinator. Read at `origin/main` `6579daf5c`. The contracts are the frozen entries `repo:RF-97` (#162), `repo:RF-98` (#163), `repo:RF-99` (#164) and `repo:RF-100` (#165), each at revision 0, whose text on `main` is the contract (`.scripts/entry.sh repo:RF-97`), and #326's body, which the architect registered at revision 1 with this plan. [`repo:RD-90`](https://github.com/ausginer/material-x/blob/432fd08c2/.plan/decisions/RD-90.md) property 1, on `material-x/menu-1` at `432fd08c2` and not yet on `main`, is the owner's ruling on what the requirement is. This plan holds the readings, the design and the work list, and restates no property or witness. No decision is minted: the repairs change the drawing and the visual-contract oracle of two published elements to what their contracts already require, and no public surface. #326's drawing follows `repo:RF-95`'s ruling for the checkbox, so it asks the owner nothing.

## Verdicts

All five reproduce on `6579daf5c`, in Chromium, Firefox and WebKit, for `mx-text-field` and `mx-multiline-text-field` ([readings](checks/states-readings.txt), [token readings](checks/tokens-readings.txt)). None is closed by the evidence.

| Issue | Reading at `6579daf5c` |
| --- | --- |
| #162 | The filled field's populated label's line box is 18 px tall, centred 15 px below the container's top, where 8 + 16 / 2 = 16 px. #160's row is still `it.fails` |
| #163 | A hovered filled field computes `--_state-layer-opacity: .08`, and no background in its shadow tree, pseudo-elements included, changes from rest |
| #164 | An empty field's label is `on-surface-variant` in error, in error and hovered, and on the outlined field when hovered. A populated field's label is `error`, `on-error-container` and `on-surface` in those states |
| #165 | The oracle's `error.focus` gives `active-indicator.thickness` 1px and `outline.width` 1px. The field draws 2px and 3px |
| #326 | A disabled filled field in error draws its label as disabled, and its supporting text and active indicator in `error` at the disabled opacities. A disabled outlined field in error draws its label, supporting text and outline in `error` at the disabled opacities. Neither variant draws the disabled field's own colours throughout, and the two variants differ |

## Readings

All from the source at `6579daf5c`.

1. **The select draws its field with the text field's files.** `src/core/styles/field/field.styles.css`, `disabled.styles.css`, `outlined.styles.css` and `utils.ts` (`createTextFieldExtensions`, `createTextFieldScopedDeclarationRenderer`, `renderTextFieldStylesInOrder`, `textFieldAllowedTokensSelector`) are imported by `src/text-field/styles/*` and by `src/select/styles/*`. Every repair below that changes these files changes the select's field too.
2. **#162:** the populated label is the resting label, translated by `container.focus.padding.block` minus the input's line height and scaled from its bottom-left corner by `label-text.populated.scale`, 0.75. Its slot's line box is the resting 24 px line scaled, 18 px, and not `label-text.populated.line-height`, 16 px. The select's label takes the same rule.
3. **#163:** the filled package gives `--_state-layer-color` on `:host` and `--_state-layer-opacity` under `:host(:hover)` and `:host(:state(error):hover)`, and no rule reads them. The outlined packages extend the filled package's states (`outlined/tokens.ts`), so an outlined field computes the same two properties, though `md.comp.outlined-text-field` has no state-layer token. `md.comp.outlined-select` has `text-field.hover.state-layer.*` and `text-field.error.hover.state-layer.*` tokens.
4. **#164:** `.label` takes `color: var(--_input-text-placeholder-color)`, and `--_label-text-color` applies only to a populated or focused field's label and in `disabled.styles.css`. Nothing else in the text field reads `--_input-text-placeholder-color`. The select's `SPECIAL_FIELD_TOKENS` sets `input-text.placeholder.color` to its set's `text-field.label-text.color`, so that its resting label takes the label's colour by that route.
5. **#165:** `createTextFieldExtensions` has `error.hover` and `error.focus` extend `default` and `error`, and not `hover` or `focus`. The stylesheet draws both blocks in those states, so the field draws the focus thickness that the oracle lacks. The select's packages are built with the same function.
6. **#326:** `:host(:disabled)` and `:host(:state(error))` have equal specificity, so the later block wins each property. The filled stylesheet renders the error blocks after the filled package's own disabled block and before the disabled package's block, which sets only the label's colour and opacity and the container's. The outlined stylesheet renders its disabled package inside the ordered run, before the error blocks. So the filled field's label is drawn disabled and the outlined field's isn't. Neither token set has a token of the combination. Material Web applies its field's error class only to a field that isn't disabled (`field/internal/field.ts`, `'error': this.error && !this.disabled`, read on its `main` on 2026-12-02). `repo:RF-95`'s ruling of 2026-11-27, which is closed, has a disabled checkbox in error draw exactly what it draws when only disabled, because no token states the combination. That ruling names the text field's mix as seen and not registered.
7. **The filled field's focused active indicator has two tokens:** `focus.active-indicator.height`, 2 px, and `focus.active-indicator.thickness`, `md.sys.state.focus-indicator.thickness`, 3 px, in the same display group. `groupTextFieldTokens` maps both to `active-indicator.thickness`, and the height wins. Not in this unit (_Not in scope_).

## Design

**One unit, one branch and one pull request,** because the five share their files and their rows. Each repair changes `src/core/styles/field/`, and each owes rows in `tests/text-field/text-field.spec.browser.test.ts`. #164's error-hover row reads the oracle that #165 corrects. #163 and #326 each decide what a disabled, hovered field draws. Split units would run in sequence on the same lines and conflict.

1. **#165, the oracle.** In `createTextFieldExtensions`, `error.hover` extends `hover` as well, and `error.focus` extends `focus`, with the error states winning where both give a token. The select's oracle changes with it. No rendered value changes, which the size reading and the existing rows show.
2. **#164, the resting label.** The label takes `--_label-text-color` in every state, so the packages' per-state values reach an empty field. `--_input-text-placeholder-color` then has no reader in the text field. The implementer removes it from what the text field renders when no other reader remains. The select's `SPECIAL_FIELD_TOKENS` entry becomes redundant and stays: `material-x/menu-1` changes that file (_The select_).
3. **#163, the state layer.** The filled field draws its layer over the container's area and shape, under the label, the input, the affixes, the icons and the active indicator, at `--_state-layer-color` and `--_state-layer-opacity`. A disabled field draws none, whether or not it is hovered or in error. **No outlined field draws one,** neither the outlined text field nor the outlined select, though both compute the properties (reading 3): the outlined text field has no state-layer token, and whether the outlined select's own `state-layer` tokens draw it is #418's R3. The element that draws the layer is the implementer's choice. `.notched-outline` already has the container's area and shape, and draws the active indicator as its border.
4. **#162, the populated label's place.** The scale stays, as the entry requires. The implementer chooses how the offset is corrected. The select's populated label moves 1 px down with it.
5. **#326, a disabled field in error,** drawn as the same field when only disabled, as #326's property 1 requires. The error blocks don't apply while the field is disabled, in both variants. The field keeps its `error` attribute and custom state, as #326's property 2 requires, so the repair is in the selectors or the order of the rendered blocks, and not in `TextFieldCore`. The select is drawn the same way.

The rows extend `STATE_PATHS` with `error.hover` and `error.focus`, read from the error package, and add an empty field and a field that is both disabled and in error to the cases that need them.

## The select

- **The select's drawing changes,** in five ways: its filled field draws the hover layer, at its own set's values, which equal the text field's; its empty label takes each state's label colour; its populated label moves 1 px down; a disabled select in error is drawn disabled; and its oracle's `error.hover` and `error.focus` change, which no select row reads at `6579daf5c`.
- **No file under `src/select/` changes.** `material-x/menu-1`'s plan for #419 (`432fd08c2`) changes `src/select/`, its styles included, and names no file of `src/core/styles/field/`. So the two units share no file, and either can merge first. #418 isn't planned yet. Its R3 decides which sets draw the select's field, and this unit pre-empts none of R3's options: each repair applies whichever sets draw the field, and the outlined select draws no state layer until R3 says otherwise.
- **The select's rows pass unedited.** Its spec rows read a populated label and no error-hover or error-focus state. Its visual rows change (_Checks_).

## Order

All five repairs can start at once, in the work list's order. The pull request opens when all five are done.

## Rejected

- **A unit for each finding.** Readings 1 and 5 and the design's first paragraph give the reason.
- **Drawing the state layer on the outlined variants too,** from the properties that they already compute. The outlined text field has no state-layer token, and the outlined select's is #418's R3.
- **Removing the `error` state while the field is disabled,** for #326. A consumer that styles or queries `:state(error)` would lose it. #326's property 2 rules it out.
- **Changing the select's `SPECIAL_FIELD_TOKENS` in this unit.** It conflicts with `material-x/menu-1` and changes no drawing.

## Not in scope

- **The filled field's focused active indicator, 2 px or 3 px** (reading 7). Seen, not registered. The architect proposes it to the coordinator for registration as a finding, with the owner's question of which token is the requirement under `repo:RD-90` property 1. The outlined field's focus outline is 3 px.
- The select's `SPECIAL_FIELD_TOKENS` entry for `input-text.placeholder.color`, for #418 or #419.
- Whether the outlined select draws a hover layer: #418's R3.

## Work list

1. #165: `createTextFieldExtensions` in `src/core/styles/field/utils.ts`, and the entry's rows with `error.hover` and `error.focus` in `STATE_PATHS`.
2. #164: the label's colour in `src/core/styles/field/field.styles.css`, and the entry's rows on an empty field.
3. #163: the filled variant's state layer, and the entry's rows, with one that observes no layer on a hovered outlined field and one on a hovered disabled filled field.
4. #162: the populated label's offset, and `fails` removed from #160's row.
5. #326: the disabled field in error, and its body's rows.
6. A report in this directory, and `Closes #162`, `Closes #163`, `Closes #164`, `Closes #165` and `Closes #326` in the pull request.

## Checks

- Each finding's witnesses in Chromium, with the reading before the repair committed in this directory. #162's row passes in the three engines, as its entry requires, which CI reads.
- The text field's and the select's other rows pass unedited.
- Format, lint and typecheck of the changed files, and the package's size reading before and after, committed in this directory.
- The pull request opens with `record-baselines`, as `handoff.md` says: `select.visual.browser.test.ts` draws a populated select, whose label moves with #162's repair.

## Revisions

- **2026-12-02** — written.