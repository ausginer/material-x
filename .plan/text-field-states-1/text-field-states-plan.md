# The text field's states: populated label, hover layer, resting label colour, error states, disabled in error and focus indicator — plan

**Planned 2026-12-02 by the architect, on `material-x/text-field-states-1`,** for #162, #163, #164, #165, #326, #426 and #437, requested by the coordinator. Read at `origin/main` `6579daf5c`. The contracts are the frozen entries `repo:RF-97` (#162), `repo:RF-98` (#163), `repo:RF-99` (#164) and `repo:RF-100` (#165), each at revision 0, whose text on `main` is the contract (`.scripts/entry.sh repo:RF-97`), #326's body, which the architect registered at revision 1 with this plan, #426's body at revision 0, which the architect registered with its owner's answer when it joined the unit, and #437's body at revision 0, which the architect registered from the feature proof's proof-2 when it joined the unit (_Revisions_). [`repo:RD-90`](https://github.com/ausginer/material-x/blob/432fd08c2/.plan/decisions/RD-90.md) property 1, on `material-x/menu-1` at `432fd08c2` and not yet on `main`, is the owner's ruling on what the requirement is. This plan holds the readings, the design and the work list, and restates no property or witness. No decision is minted: the repairs change the drawing and the visual-contract oracle of two published elements to what their contracts already require, and no public surface. #326's drawing follows `repo:RF-95`'s ruling for the checkbox, so it asks the owner nothing.

## Verdicts

All six reproduce on `6579daf5c`, in Chromium, Firefox and WebKit, for `mx-text-field` and `mx-multiline-text-field` ([readings](checks/states-readings.txt), [token readings](checks/tokens-readings.txt)). None is closed by the evidence.

| Issue | Reading at `6579daf5c` |
| --- | --- |
| #162 | The filled field's populated label's line box is 18 px tall, centred 15 px below the container's top, where 8 + 16 / 2 = 16 px. #160's row is still `it.fails` |
| #163 | A hovered filled field computes `--_state-layer-opacity: .08`, and no background in its shadow tree, pseudo-elements included, changes from rest |
| #164 | An empty field's label is `on-surface-variant` in error, in error and hovered, and on the outlined field when hovered. A populated field's label is `error`, `on-error-container` and `on-surface` in those states |
| #165 | The oracle's `error.focus` gives `active-indicator.thickness` 1px and `outline.width` 1px. The field draws 2px and 3px |
| #326 | A disabled filled field in error draws its label as disabled, and its supporting text and active indicator in `error` at the disabled opacities. A disabled outlined field in error draws its label, supporting text and outline in `error` at the disabled opacities. Neither variant draws the disabled field's own colours throughout, and the two variants differ |
| #426 | A focused filled field draws its active indicator 2px, in error or not. `focus.active-indicator.thickness` gives 3px |
| #437 | Read by the [feature proof](reviews/feature-proof-claude.md), proof-2, at `849fa8fde` and `7d8f06a56`, and not at `6579daf5c`: a hovered and focused outlined text field draws its label `on-surface`, where the same field when only focused draws `primary` |

## Readings

All from the source at `6579daf5c`.

1. **The select draws its field with the text field's files.** `src/core/styles/field/field.styles.css`, `disabled.styles.css`, `outlined.styles.css` and `utils.ts` (`createTextFieldExtensions`, `createTextFieldScopedDeclarationRenderer`, `renderTextFieldStylesInOrder`, `textFieldAllowedTokensSelector`) are imported by `src/text-field/styles/*` and by `src/select/styles/*`. Every repair below that changes these files changes the select's field too.
2. **#162:** the populated label is the resting label, translated by `container.focus.padding.block` minus the input's line height and scaled from its bottom-left corner by `label-text.populated.scale`, 0.75. Its slot's line box is the resting 24 px line scaled, 18 px, and not `label-text.populated.line-height`, 16 px. The select's label takes the same rule.
3. **#163:** the filled package gives `--_state-layer-color` on `:host` and `--_state-layer-opacity` under `:host(:hover)` and `:host(:state(error):hover)`, and no rule reads them. The outlined packages extend the filled package's states (`outlined/tokens.ts`), so an outlined field computes the same two properties, though `md.comp.outlined-text-field` has no state-layer token. `md.comp.outlined-select` has `text-field.hover.state-layer.*` and `text-field.error.hover.state-layer.*` tokens.
4. **#164:** `.label` takes `color: var(--_input-text-placeholder-color)`, and `--_label-text-color` applies only to a populated or focused field's label and in `disabled.styles.css`. Nothing else in the text field reads `--_input-text-placeholder-color`. The select's `SPECIAL_FIELD_TOKENS` sets `input-text.placeholder.color` to its set's `text-field.label-text.color`, so that its resting label takes the label's colour by that route.
5. **#165:** `createTextFieldExtensions` has `error.hover` and `error.focus` extend `default` and `error`, and not `hover` or `focus`. The stylesheet draws both blocks in those states, so the field draws the focus thickness that the oracle lacks. The select's packages are built with the same function.
6. **#326:** `:host(:disabled)` and `:host(:state(error))` have equal specificity, so the later block wins each property. The filled stylesheet renders the error blocks after the filled package's own disabled block and before the disabled package's block, which sets only the label's colour and opacity and the container's. The outlined stylesheet renders its disabled package inside the ordered run, before the error blocks. So the filled field's label is drawn disabled and the outlined field's isn't. Neither token set has a token of the combination. Material Web applies its field's error class only to a field that isn't disabled (`field/internal/field.ts`, `'error': this.error && !this.disabled`, read on its `main` on 2026-12-02). `repo:RF-95`'s ruling of 2026-11-27, which is closed, has a disabled checkbox in error draw exactly what it draws when only disabled, because no token states the combination. That ruling names the text field's mix as seen and not registered.
7. **The filled field's focused active indicator has two tokens:** `focus.active-indicator.height`, 2 px, and `focus.active-indicator.thickness`, `md.sys.state.focus-indicator.thickness`, 3 px, in the same display group. `groupTextFieldTokens` maps both to `active-indicator.thickness`, and the height wins. #426 registers it. The filled select's set has only `text-field.focus.active-indicator.height`, 2 px, and its grouping calls `groupTextFieldTokens`, so a repair in the grouping reaches the select. The focused edge row compares with the package's own value, so it passes today.
8. **#437,** read from the feature proof's [checks](reviews/checks/feature-proof-checks.txt) §5 at `86c305566` and its [dumps](reviews/checks/feature-proof-dumps.txt) E and F. `:host(:state(outlined):hover)` sets `--_label-text-color` at specificity (0,3,0). The outlined focus block sets none, because its value equals what the filled package's `focus` gives, whose `:host(:focus-within)` is (0,2,0) and loses. Both outlined blocks set `--_outline-color` at (0,3,0), and the focus block, which comes later, wins. In error, before #165, `error.focus`'s block came after `error.hover`'s at equal specificity and won each colour that both set. #165 empties `error.focus`'s block, so `error.hover`'s wins (proof-1).

## Design

**One unit, one branch and one pull request,** because the six share their files and their rows. Each repair changes `src/core/styles/field/`, and each owes rows in `tests/text-field/text-field.spec.browser.test.ts`. #164's error-hover row reads the oracle that #165 corrects. #163 and #326 each decide what a disabled, hovered field draws. #426 changes the width that #165's error-focus row reads. Split units would run in sequence on the same lines and conflict.

1. **#165, the oracle.** In `createTextFieldExtensions`, `error.hover` extends `hover` as well, and `error.focus` extends `focus`, with the error states winning where both give a token. The select's oracle changes with it. No rendered value changes. The existing rows don't read a field that is hovered and focused in error, where `error.hover`'s and `error.focus`'s blocks overlap, and #437's rows in error do (step 7).
2. **#164, the resting label.** The label takes `--_label-text-color` in every state, so the packages' per-state values reach an empty field. `--_input-text-placeholder-color` then has no reader in the text field. The implementer removes it from what the text field renders when no other reader remains. The select's `SPECIAL_FIELD_TOKENS` entry becomes redundant and stays: `material-x/menu-1` changes that file (_The select_). #438 registers it (_Not in scope_).
3. **#163, the state layer.** The filled field draws its layer over the container's area and shape, under the label, the input, the affixes, the icons and the active indicator, at `--_state-layer-color` and `--_state-layer-opacity`. A disabled field draws none, whether or not it is hovered or in error. **No outlined field draws one,** neither the outlined text field nor the outlined select, though both compute the properties (reading 3): the outlined text field has no state-layer token, and whether the outlined select's own `state-layer` tokens draw it is #418's R3. The element that draws the layer is the implementer's choice. `.notched-outline` already has the container's area and shape, and draws the active indicator as its border.
4. **#162, the populated label's place.** The scale stays, as the entry requires. The implementer chooses how the offset is corrected. The select's populated label moves 1 px down with it.
5. **#326, a disabled field in error,** drawn as the same field when only disabled, as #326's property 1 requires. The error blocks don't apply while the field is disabled, in both variants. The field keeps its `error` attribute and custom state, as #326's property 2 requires, so the repair is in the selectors or the order of the rendered blocks, and not in `TextFieldCore`. The select is drawn the same way.
6. **#426, the focused active indicator.** The filled text field's focus state takes `focus.active-indicator.thickness`, so its package gives 3 px and its effective `focus` and, after #165, `error.focus` states equal what it draws. The filled select keeps its set's 2 px height, as #426's property 2 requires: the implementer either repairs the text field's own package or makes the grouping prefer a state's `thickness` token over its renamed `height`, and the select's set has no `thickness` token. The focused and error-focused rows of the active indicator then compare with the Material token by name, as the rest row already does with its own. #165's witness is read at its own step, before that row changes.
7. **#437, a hovered and focused field,** drawn as the same field when only focused, except for the hover state layer, as #437's properties 1 and 2 require, in each element and variant, in error and not. The repair is in the outlined packages, or in the selectors or the order of the rendered blocks, at the implementer's choice, and the select's field takes the same rule. In error, the values that property 1 requires are those that `repo:RF-100` keeps, so #437's rows in error are also #165's rows for the combinations where the error blocks overlap, and the feature proof's proof-1 is repaired against them. No second set of rows is written.

The rows extend `STATE_PATHS` with `error.hover` and `error.focus`, read from the error package, and add an empty field and a field that is both disabled and in error to the cases that need them.

## The select

- **The select's drawing changes,** in five ways, and its focused indicator doesn't: its filled field draws the hover layer, at its own set's values, which equal the text field's; its empty label takes each state's label colour; its populated label moves 1 px down; a disabled select in error is drawn disabled; and its oracle's `error.hover` and `error.focus` change, which no select row reads at `6579daf5c`.
- **No file under `src/select/` changes.** `material-x/menu-1`'s plan for #419 (`432fd08c2`) changes `src/select/`, its styles included, and names no file of `src/core/styles/field/`. So the two units share no file, and either can merge first. #418 isn't planned yet. Its R3 decides which sets draw the select's field, and this unit pre-empts none of R3's options: each repair applies whichever sets draw the field, and the outlined select draws no state layer until R3 says otherwise.
- **The select's existing rows pass unedited.** Its spec rows read a populated label and no error-hover or error-focus state. #426 adds one row of the focused filled select's indicator, which guards that it stays. Its visual rows change (_Checks_).

## Order

All six repairs can start at once, in the work list's order. The pull request opens when all six are done.

## Rejected

- **A unit for each finding.** Readings 1 and 5 and the design's first paragraph give the reason.
- **Drawing the state layer on the outlined variants too,** from the properties that they already compute. The outlined text field has no state-layer token, and the outlined select's is #418's R3.
- **Removing the `error` state while the field is disabled,** for #326. A consumer that styles or queries `:state(error)` would lose it. #326's property 2 rules it out.
- **Changing the select's `SPECIAL_FIELD_TOKENS` in this unit.** It conflicts with `material-x/menu-1` and changes no drawing.

## Not in scope

- #438, the select's `SPECIAL_FIELD_TOKENS` entry for `input-text.placeholder.color`, which #164's repair leaves unread. The entry is needed on `main` until this unit merges, and `material-x/menu-1` changes the lines around it. So whichever of this unit and `material-x/menu-1` merges second removes it, with #438's row. This unit does so only if `material-x/menu-1` is on `main` when this unit takes `main` (_Work list_).
- Whether the outlined select draws a hover layer: #418's R3.

## Work list

1. #165: `createTextFieldExtensions` in `src/core/styles/field/utils.ts`, and the entry's rows with `error.hover` and `error.focus` in `STATE_PATHS`.
2. #164: the label's colour in `src/core/styles/field/field.styles.css`, and the entry's rows on an empty field.
3. #163: the filled variant's state layer, and the entry's rows, with one that observes no layer on a hovered outlined field and one on a hovered disabled filled field.
4. #162: the populated label's offset, and `fails` removed from #160's row.
5. #326: the disabled field in error, and its body's rows.
6. #426: the filled text field's focus width, the focused and error-focused rows of the active indicator against the Material token, and the select's focused row of its property 2 in `tests/select/select.spec.browser.test.ts`.
7. #437: the hovered and focused field, and its body's rows in `tests/text-field/text-field.spec.browser.test.ts` and `tests/select/select.spec.browser.test.ts`, which also witness the feature proof's proof-1.
8. Only if `material-x/menu-1` is on `main` when this unit takes `main`: #438, the select's `input-text.placeholder.color` entry removed from `src/select/styles/default/tokens.ts`, with its body's row.
9. A report in this directory, and `Closes #162`, `Closes #163`, `Closes #164`, `Closes #165`, `Closes #326`, `Closes #426` and `Closes #437` in the pull request, and `Closes #438` when item 8 applies.

## Checks

- Each finding's witnesses in Chromium, with the reading before the repair committed in this directory. #162's row passes in the three engines, as its entry requires, which CI reads.
- The text field's and the select's other rows pass unedited, but for the edge rows that #426 moves to the Material token.
- Format, lint and typecheck of the changed files, and the package's size reading before and after, committed in this directory.
- The pull request opens with `record-baselines`, as `handoff.md` says: `select.visual.browser.test.ts` draws a populated select, whose label moves with #162's repair.

## Revisions

- **2026-12-02** — written.
- **2026-12-02, #426 joins the unit,** on the coordinator's request after the owner answered its Q1 with (a), the 3 px thickness token. It shares `src/core/styles/field/utils.ts` and the edge rows with #165. Until then, reading 7 ended _"Not in this unit (Not in scope)"_, and _Not in scope_ listed the focused indicator as seen and not registered.
- **2026-12-02, #437 joins the unit and #438 is routed,** by the architect, on the coordinator's request after the [feature proof](reviews/feature-proof-claude.md) at `7d8f06a56`. #437 is proof-2: it changes the field's token packages that #165's repair changes, and its rows in error are the rows that proof-1 owes, so a separate unit would edit the same lines and rows after this one. #438 is proof-3. Until then, the header named six issues; reading 8, design step 7 and work list items 7 and 8 didn't exist; design step 1 ended _"No rendered value changes, which the size reading and the existing rows show."_; and _Not in scope_ listed _"The select's `SPECIAL_FIELD_TOKENS` entry for `input-text.placeholder.color`, for #418 or #419."_

## Acceptance of #432, 2026-12-02

**Accepted by the architect at `1b0d097c2`,** the head of #432, against each issue that it closes, as its contract reads at that commit, on the coordinator's task, in slot g:

| Issue | Contract | Decisions it names |
| --- | --- | --- |
| #162 | `repo:RF-97`, revision 0 | `repo:RD-20`; `repo:RF-81`'s ruling on the scale |
| #163 | `repo:RF-98`, revision 0 | `repo:RD-20` |
| #164 | `repo:RF-99`, revision 0 | `repo:RD-20` |
| #165 | `repo:RF-100`, revision 0 | `repo:RD-34` |
| #326 | #326 r1 | `repo:RD-20` |
| #426 | #426 r0 | `repo:RD-90` property 1, on `material-x/menu-1` at `432fd08c2`, unchanged there since; `repo:RD-20` |
| #437 | #437 r0 | `repo:RD-20` |

Each issue has an _Accepted for closure at `1b0d097c2`, revision N_ comment. The comment is due on #326, #426 and #437, which have a `tier:` label ([Closing](../../.agents/docs/findings.md#closing)). It is also due on #162 to #165, which are open frozen entries ([A frozen entry](../../.agents/docs/findings.md#a-frozen-entry)), so the register isn't edited. Before posting, the architect read each issue's comments. #326 has Amendment 1, and the others have none. #432 says `Closes` for all seven.

**What it rests on:**

- **`verify` run 46965079532 passed at `1b0d097c2`,** with every job. That head has #433's baselines, merged at `bee318f40`, and `main` at `f1ca75877`, #415's comparator included. So #162's row passes in the three engines, as `RF-97` requires, and the visual rows pass against #433's baselines under #415's comparator, which counts antialiased pixels.
- **The [feature proof](reviews/feature-proof-claude.md) at `7d8f06a56`** finds #162 to #164, #326 and #426 met in the three engines, with every mutation as expected. It found proof-1 in #165's repair, and proof-2, which is now #437. proof-3 is #438.
- **The [recheck](reviews/feature-proof-recheck-claude.md) at `293655674`** finds proof-1, so `RF-100`, and #437's properties 1 and 2 met in the three engines, with each witness failing under its mutation. It found recheck-1, tier C: the report's count of #437's rows.
- **`c90818b91` fixes recheck-1,** read by the architect. It changes one line of the report, which now counts 96 rows and six more, as the recheck counted them. No review followed it, and none is owed for a record-only count.
- **After `293655674`, the branch's source changes come from `main` alone.** `1b0d097c2` changes one file under the unit's paths: `src/core/animations/ripple/ripple.ts`, by #405, which removes one line.
- **Read by the architect at `1b0d097c2`:**
  - #160's populated-label row is a plain row and cites #162.
  - A row keeps a disabled field in error in `:state(error)`, which is #326 property 2.
  - The select's spec file compares its focused filled indicator with `md.comp.filled-select.text-field.focus.active-indicator.height`, which is #426 property 2.
- **No decision is minted, so no status sentence is owed.** The plan says so. `RD-90` is on `material-x/menu-1` and not on this branch.

**`main` before the merge.** #446 and #423 are merging into `main`, so the branch takes `main` once more. Simulated with `git merge-tree`, with `main` at `f1ca75877` and #446 at `fb6f34723` and #423 at `c8856d82e`, each taken as a squash: the update merges without a conflict. Outside `.plan/`, it changes `findings.md`, `test-architecture.md`, `finding.ts` and `finding.node.test.ts`, and no file under `packages/`. **The acceptance holds across that update** when:

- the update brings only `main`'s commits;
- it changes no file under `packages/material-x/`;
- `verify` passes on the updated head.

Otherwise, or after an amendment of one of the seven contracts or a change of a decision that they name, the acceptance is given again.

**Open, beyond the unit:**

- **#438, tier C:** work list item 8 isn't done, because `material-x/menu-1` isn't on `main`. So `material-x/menu-1` removes the select's `input-text.placeholder.color` entry, with #438's row, if it merges after this unit (_Not in scope_).
- **#435:** the recheck's note for the architect. In WebKit, 5 of 17 failures that it logged fired no event, and #435's body names only the events firing at Banana. Whether that changes #435's _What happens_ is for #435's own task. It isn't a finding of this unit.
- No new finding.

**Next:** the coordinator brings `main` into the branch once #446 and #423 have merged, and reads `verify` on it. Then the owner merges #432.
