# The text field's states — report

**Input:** `material-x/text-field-states-1` at `849fa8fde`: the [plan](text-field-states-plan.md), approved by the owner on 2026-12-02, with its [readings](checks/states-readings.txt) and [token readings](checks/tokens-readings.txt). **Contracts:** `repo:RF-97` (#162), `repo:RF-98` (#163), `repo:RF-99` (#164) and `repo:RF-100` (#165), at revision 0, read with `.scripts/entry.sh` (their issues have no `tier:` label); #326 r1 and #426 r0, read with `.scripts/finding.ts`. The owner answered #426's Q1 with (a).

**Outcome: the six repairs are in, in the plan's work order, one commit each.** Each finding's witness rows failed before its repair and pass after it. Each repair, reverted at the head, fails its rows. No file under `src/select/` changes. In Chromium, the whole material-x suite passes. Firefox and WebKit are read from CI's `verify` run.

## What changed

All in `packages/material-x/src/core/styles/field/`, but #426's:

1. **#165, `c745267ce`:** in `createTextFieldExtensions`, `error.hover` extends `hover` and `error.default`, and `error.focus` extends `focus` and `error.default`. `error.default` has no parent, so its own tokens win where both give one, as the error blocks come after the plain ones. The `error` node, which extended `default` and gave `default`'s tokens back over `hover`'s and `focus`'s, is gone. Nothing read it.
2. **#164, `aa5198ce5`:** `.label` takes `--_label-text-color` in every state. The populated rule and the disabled sheet no longer set the label's colour. `input-text.placeholder.color` leaves `textFieldAllowedTokensSelector`, because nothing reads it. The select's `SPECIAL_FIELD_TOKENS` entry stays, as the plan says, and renders a property that nothing reads.
3. **#163, `af44f6dde` and `eb7760466`:** `.notched-outline` draws the state layer as its background image, a gradient of one colour: `--_state-layer-color` mixed at `--_state-layer-opacity`, or transparent where no state gives the opacity. A background paints under the content and under the border, which is the active indicator. A positioned layer would have painted over the input, which isn't positioned. The disabled sheet removes the image. The outlined sheet's `background: none` already removes it.
4. **#162, `f9392e97e`:** the populated label's translation is `padding + (populated line height + scale × line height) / 2 − (margin + line height)`, −15px where it was −16px. The label still scales from its bottom edge, so its line box is the resting line height scaled, and the translation puts that box's centre at the top padding plus half the populated line height. #160's row is a plain row.
5. **#326, `7c762945a`:** `createTextFieldScopedDeclarationRenderer` adds `:not(:disabled)` to every error block, so a disabled field in error is drawn by the disabled blocks alone. The field keeps its `error` attribute and `:state(error)`.
6. **#426, `86c305566`:** the filled text field's package appends `md.comp.filled-text-field.focus.active-indicator.thickness` to its focus state, in `src/text-field/styles/default/tokens.ts`. The grouping is unchanged, so the filled select keeps its set's 2px height.

**Rows,** in `tests/text-field/text-field.spec.browser.test.ts`:

- The colour and edge rows read `error hover` and `error focus` (#165).
- An empty label's colour at rest, hovered, in error, in error and hovered, and disabled (#164).
- The state layer on a hovered filled field, in error or not; and none on a field at rest, on a hovered disabled field in error or not, and on a hovered outlined field (#163).
- #160's populated label position row, plain (#162).
- Each part of a disabled field in error, empty and populated, against the same field when only disabled; and the field's `:state(error)` (#326).
- The focused and error-focused filled edge rows compare with the thickness token by name (#426).

`tests/select/select.spec.browser.test.ts` gains the focused filled select's active indicator against `md.comp.filled-select.text-field.focus.active-indicator.height` by name (#426 property 2).

## Verification

All in Chromium, Playwright's build, on this branch.

**Witnesses** ([`checks/witnesses.txt`](checks/witnesses.txt)): each step's rows, run on the previous commit's source, then the two spec files after the repair.

| Finding | Before the repair | After |
| --- | --- | --- |
| #165 | 4 rows fail: the filled active indicator's and the outlined outline's error focus width, 2px and 3px drawn against the oracle's 1px | pass |
| #164 | 10 rows fail: the empty label in error and in error hover in both variants, and on the outlined field's hover | pass |
| #163 | 4 rows fail: the hovered filled field, in error or not, has no layer | pass |
| #162 | 2 rows fail: the centre is 15px below the container's top, where the tokens give 16px | pass |
| #326 | 44 rows fail: the filled field's supporting text, counter, icons and active indicator, and the outlined field's label, supporting text, counter, icons and outline, empty and populated | pass |
| #426 | 4 rows fail: the filled focused and error-focused width, 2px against 3px. The select's row passes | pass |

#165's witness was read at its own step, before #426 changed its row. The finding names the filled error focus row. At the head, that row compares with the thickness token, so #165's mutation below is caught by the outlined error focus rows, which still read the oracle.

#326's rows fail in more parts than the finding names: the counter takes the supporting text's colour, and the error blocks give each icon's colour too. Its required property names every part, and the repair covers them all.

**Mutations** ([`repairs.mutations.ts`](repairs.mutations.ts), [`checks/repairs-mutations.md`](checks/repairs-mutations.md)): each repair reverted at `ac001e4a6`, run by `@ydinjs/mutator` in Chromium. Unmutated, the two spec files pass, 412 rows. Every outcome is as expected:

| Mutation | Rows that fail |
| --- | --- |
| #165: the error states extend `default` through the `error` node | the outlined error focus widths (2) |
| #164: the resting label takes the placeholder's colour | the empty label rows (10) |
| #163: no state layer | the hovered filled layer rows (4) |
| #163: a disabled field draws the layer | the hovered disabled filled rows (4) |
| #162: the earlier translation | the position rows (2) |
| #326: the error blocks apply to a disabled field | the disabled error rows (44) |
| #426: the focus state keeps the height's 2px | the filled focused and error-focused widths (4) |
| #426: the select's height token no longer reaches its indicator | the select's focused row, and its five active indicator colour rows, whose border is then 0 wide (6) |

**Suites:**

- The material-x suite in Chromium: 68 files, 3641 rows pass and 2 are skipped ([`checks/material-x-chromium.txt`](checks/material-x-chromium.txt)). The text field's and the select's other rows pass unedited, but for the edge rows that #426 moves to the Material token.
- `fmt`, `lint` and `typecheck` are clean on the changed files. `oxlint` reports the two CSS files as matching no configuration.

**The compiled sheets,** read with `just debug` before and after #165: the error hover and error focus blocks of the text field and the select lose only declarations that an earlier block matching the same state gives the same value. `error.default`'s block comes after `hover`'s and `focus`'s, and the filled select's sheet, which every select adopts, keeps `:host(:hover)`'s state layer. So no computed value changes, as `RF-100` requires.

## Size

`size-limit` in Brotli, read before the first repair at `849fa8fde` and at `86c305566` ([`checks/size-base.json`](checks/size-base.json), [`checks/size-head.json`](checks/size-head.json)). No row has a limit before the first release (`RD-24`).

| Row                               | Base  | Head  | Change |
| --------------------------------- | ----- | ----- | ------ |
| `text-field/text-field`           | 8627  | 8651  | +24    |
| `text-field/multiline-text-field` | 4483  | 4481  | −2     |
| `select/select`                   | 6888  | 6919  | +31    |
| `complete`                        | 33165 | 33236 | +71    |

Sixteen other entries change by −28 to +23 bytes, though none of their sources changes. `.scripts/css/collect-props.ts` gives the private properties their short names from one registry for the whole package, in file order, so the new `--_state-layer` shifts the names after it.

## The select

As the plan says, its drawing changes in five ways, and no file under `src/select/` changes:

- its filled field draws the hover layer;
- its empty label takes each state's label colour;
- its populated label moves 1px down;
- a disabled select in error is drawn as when only disabled;
- its oracle's `error.hover` and `error.focus` change.

Its focused indicator stays 2px. Its visual baselines change with the label, so the pull request carries `record-baselines`.

## Not done here

- Firefox and WebKit locally. #162's row passes in the three engines, as its entry requires, which CI reads.
- `main` has one commit that this branch doesn't, the linear progress indicator (#410), which touches none of these files.

## The feature proof's proof-1, and #437

**Input:** the [feature proof](reviews/feature-proof-claude.md) at `b5682f699`, proof-1; the plan at `e8923dc46`, reading 8, design step 7 and work list item 7; #437 r0, tier A, read with `.scripts/finding.ts`. The owner approved #437 joining the unit. Work list item 8 (#438) isn't done: `material-x/menu-1` isn't on `main`.

**Outcome: a hovered, focused field draws what it draws when only focused, but for the hover state layer, in each element and variant, in error and not.** In error, that is what it drew before #165, so `RF-100` holds again.

### What changed

All in `src/core/styles/field/utils.ts`.

1. **proof-1, `d603e2e74`.** `error.focus` extends `error.default` and then `focus`, where #165 had `focus` first. A block declares each of its state's own values that differs from the inherited one. With `error.default` last, the error's colours equalled the inherited ones and were dropped, so `error.hover`'s block, which comes earlier and also matches a hovered field, won. With `focus` last, they differ from `focus`'s and are declared. No effective state changes, in any of the four error packages: only the rendered `error.focus` blocks gain the label's, the trailing icon's, the supporting text's and the indicator's or outline's colour.
2. **#437, `e264f783f`.** A scoped package's hover block, the outlined one, doesn't match a focused field: `:hover:where(:not(:focus-within))`. It outranked the filled package's focus block by its scope, and the outlined focus block gives no label colour of its own, because it equals the filled focus's. No outlined field draws a state layer, so the filled field's hover layer, which a focused field keeps, is untouched.
   - **The `:where()`** keeps the block's specificity, so the disabled blocks, which come later, still win on a hovered disabled field. A plain `:not()` changes none of the 144 cases of the review's dump today, because the outlined hover colours equal the disabled ones, whose opacity is separate. So no row sees it. It costs 8 bytes a block, and it keeps the cascade as it was but for focus.
3. **Rows, the same commit as proof-1's repair.** `text field hovered and focused contract` and `select hovered and focused contract` compare the label's, the trailing icon's or dropdown arrow's, and the indicator's or outline's colour and width of a field hovered and focused with the same field only focused: three elements, two variants, empty and populated, in error and not, 96 rows: 64 of the text fields and 32 of the select. Six more compare the filled text fields' and the filled select's state layer, hovered and focused, with only hovered, in error and not, 4 of the text fields and 2 of the select (#437 property 2). In error, these rows are #165's for the states whose error blocks overlap, as design step 7 says. No second set is written.

### Verification

All in Chromium, Playwright's build.

- **Witnesses** ([`checks/witnesses-437.txt`](checks/witnesses-437.txt)):
  - before both repairs, 40 rows fail: the label, trailing icon and indicator or outline colours of the twelve fields in error (proof-1), and the outlined text fields' label outside error (#437);
  - with proof-1's repair alone, the 4 outlined label rows outside error fail;
  - with both, every row passes;
  - on `849fa8fde`'s whole `src` tree, the 4 outlined label rows outside error fail and nothing else, as #437's witness says.
- **`RF-100`, by the review's dump probe**, 144 cases of private properties and drawn values: #165 reverted against proof-1's repair, 0 cases differ. proof-1's repair against both, 4 cases differ, the outlined text fields' hovered, focused label from `on-surface` to `primary`.
- **Mutations** ([`checks/repairs-mutations-437.md`](checks/repairs-mutations-437.md), at `ee628c2b3`): all 12 as expected, the earlier 8 with #165's anchor as it now reads. Unmutated, the two spec files pass, 514 rows.

| Mutation | Rows that fail |
| --- | --- |
| proof-1: `error.focus` with `focus` first | the filled fields' colour rows in error (18) |
| proof-1 and #437's guard both reverted | the twelve fields' colour rows in error (40) |
| #437: the scoped hover block matches a focused field | the outlined text fields' label outside error (4) |
| #437: no hover block matches a focused field | the filled fields' state layer hovered and focused (6) |

An outlined field in error keeps its error focus colours through #437's guard as well: its hover blocks don't match, and its `error.default` block outranks the filled `error.hover` block. So proof-1's mutation alone fails only the filled fields' rows, and the outlined ones need both reverted.

- **Suites:** the material-x suite in Chromium, one project at a time ([`checks/material-x-chromium-437.txt`](checks/material-x-chromium-437.txt)): `browser` 1773 pass and 1 skipped, `spec` 1897 pass and 1 skipped, `node` 73 pass. `typecheck` is clean, and `fmt` and `lint` are clean on the changed files.
- **Size** ([`checks/size-437.json`](checks/size-437.json), Brotli, against [`checks/size-head.json`](checks/size-head.json) at `86c305566`): `text-field/text-field` 8651 → 8719 (+68), `text-field/multiline-text-field` 4481 → 4509 (+28), `select/select` 6919 → 6950 (+31), `complete` 33236 → 33220 (−16).

### Not done here

- Firefox and WebKit. #437's property names each engine at `RD-20`'s floor, and the review read the same colours in the three. CI reads them.
