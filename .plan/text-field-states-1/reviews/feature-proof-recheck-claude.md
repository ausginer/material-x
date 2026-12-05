# The text field's states — feature proof, recheck of proof-1 and #437

**Read at `material-x/text-field-states-1` `293655674`,** the head of #432, by the reviewer in slot g, on the coordinator's request. **Subject:** the [feature proof](feature-proof-claude.md)'s proof-1, read at `7d8f06a56`, and #437 r0, tier A, read with `.scripts/finding.ts`, which is proof-2. #437 names `repo:RD-20` only for its engine floor. **Plan:** [`e8923dc46`](../text-field-states-plan.md), with reading 8, design step 7 and work list item 7. **Repairs:** `d603e2e74` (proof-1, and the rows) and `e264f783f` (#437). **Implementer's record:** the [report](../text-field-states-report.md)'s section _The feature proof's proof-1, and #437_, with [`checks/witnesses-437.txt`](../checks/witnesses-437.txt), [`checks/repairs-mutations-437.md`](../checks/repairs-mutations-437.md), [`checks/material-x-chromium-437.txt`](../checks/material-x-chromium-437.txt) and [`checks/size-437.json`](../checks/size-437.json). **CI:** `verify` [46938087877](https://github.com/ausginer/material-x/actions/runs/46938087877) on `293655674`.

**Verdict: proof-1 and #437 are met in the three engines.** One new finding, recheck-1, is tier C: the report's row counts are wrong. proof-3 is #438, which is outside this head. CI's `firefox` and `webkit` jobs pass the affected files. Its `chromium` job fails only the two filled select visual rows whose baselines PR #433 records, and the head draws them exactly as #433's images (_CI_).

## Findings

| Id | Tier | Claim | Owner |
| --- | --- | --- | --- |
| recheck-1 | C | The report counts 100 rows against only focused and four against only hovered. The rows are 96 and 6 | implementer |

### recheck-1 — the report's count of #437's rows

- **Current text:** the report's _Rows_ item says 100 rows compare a field hovered and focused with the same field only focused, and _"Four more"_ compare the filled fields' state layer with only hovered. The coordinator's prompt repeats these numbers.
- **Observed:** 102 rows, in Chromium, Firefox and WebKit: `text-field.spec.browser.test.ts` has 64 against only focused and 4 against only hovered, and `select.spec.browser.test.ts` has 32 and 2 ([checks](checks/recheck-checks.txt) §1). The report's own mutation table counts the 6 state layer rows (_#437: no hover block matches a focused field_, 6).
- **Why C:** the rows are as #437's witnesses require. Only the record's arithmetic is wrong.
- **Required property:** the report states the number of rows that ran.

## The contracts, property by property

| Contract | Property | Result | Evidence |
| --- | --- | --- | --- |
| proof-1 (`RF-100`) | In every combination of states, a field draws what it drew before #165 | **Met.** At the head, applying #165's mutation changes 0 of the 144 dump cases, in private properties or in drawn values. All 12 _error hover focus_ cases draw `error` again (`rgb(186, 26, 26)`), in the three engines | checks §3 |
| #437 property 1 | A field hovered and focused draws as when only focused, apart from the hover layer: each element and variant, in error and not, empty and populated | **Met.** Of the 24 pairs, each differs only in `--_state-layer-color`, `--_state-layer-opacity` and, on the 12 filled fields, `.notched-outline`'s `background-image`, in each engine. No other part read differs: the label, the input text and caret, the leading and trailing icons, the prefix, suffix, supporting text and counter, the select's arrow, and the indicator's or outline's colour and width. The 96 rows pass in each engine | checks §1, §3 |
| #437 property 1, witness | With `7d8f06a56`'s styles, the 12 fields in error fail. With `849fa8fde`'s, the outlined text fields' label rows fail | **Met.** I read it as the mutations that restore those styles in `utils.ts`: _proof-1 and #437_ fails 40 rows and _#437: a scoped hover block_ fails 4, with the same rows in each engine. The implementer read the 4 on `849fa8fde`'s whole `src` tree in Chromium | mutations; implementer's witnesses |
| #437 property 2 | A field hovered and focused draws its hover layer as when only hovered | **Met.** The 6 rows pass in each engine and fail in each when no hover block matches a focused field. The 12 filled pairs draw the hover gradient while focused | checks §1, §3; mutations |

## The implementer's choices

- **proof-1: `error.focus` extends `error.default` and then `focus`.** Accepted.
  - With `focus` last, the rendered `error.focus` block declares the error's own colours again. `error.hover`'s earlier block then loses on a field that is hovered as well.
  - The dump finds no change against #165 reverted (checks §3).
- **#437: `:hover:where(:not(:focus-within))` on the scoped hover blocks only.** Accepted.
  - The guard reaches the outlined text field's and the outlined select's packages, error packages included.
  - `createMenuPackage` also renders through this renderer with the outlined scope. Its grouping puts every menu token in `default`, so it renders no `hover` block and the guard doesn't reach it. That matters because an open select keeps focus within it.
  - `:focus-within` is the selector of the `focus` state (`TEXT_FIELD_STATE_MAP`), so the guard and the focus blocks match the same fields.
  - The `:where()`: the implementer's dump finds no case where a plain `:not()` would change anything today. I accept the reason given, which is that it keeps the block's specificity against the disabled blocks.

## The implementer's claims

| Claim | Result |
| --- | --- |
| 100 rows against only focused, 4 against only hovered | **Not confirmed:** 96 and 6 (recheck-1) |
| `RF-100` by the review's 144-case dump: 0 cases differ for proof-1, and only the 4 outlined labels change for #437 | Confirmed at the head for proof-1: #165's mutation changes 0 cases. I didn't repeat the #437 comparison commit by commit. The pairwise dump in §3 shows the result in the three engines |
| 12 mutations as expected | The 5 that the remediation adds or changes, repeated in Chromium, Firefox and WebKit: each as expected, with the same rows in each engine ([mutations](checks/recheck-mutations.md)). The other 7 are read from the implementer's Chromium record, and the earlier review ran them in the three engines at `7d8f06a56` |
| The Chromium suite is clean | I didn't run the whole suite. The 5 affected files pass in Chromium, 686 rows with 1 skipped. CI's `chromium` job: see _CI_ |
| Size: text field +68, multiline field +28, select +31 B | Confirmed. My `just size-reading` at the head equals `checks/size-437.json` in all 40 rows (checks §4) |

### Mutations

| Mutation | chromium | firefox | webkit | Source |
| --- | --- | --- | --- | --- |
| #165: the error states extend default through the error node | as expected (2) | as expected (2) | as expected (2) | this recheck; its anchor changed with proof-1 |
| proof-1: error.focus's block deduplicated against error.default | as expected (18) | as expected (18) | as expected (18) | this recheck; required property |
| proof-1 and #437: both reverted | as expected (40) | as expected (40) | as expected (40) | this recheck; required property |
| #437: a scoped hover block matches a focused field | as expected (4) | as expected (4) | as expected (4) | this recheck; required property, hover and focus |
| #437: no hover block matches a focused field | as expected (6) | as expected (6) | as expected (6) | this recheck; required property |
| #164, #163 (2), #162, #326, #426 (2) | as expected | — | — | the implementer's Chromium record; unchanged by the remediation |

Unmutated, the two spec files ran 514 rows in each engine, and none failed.

## WebKit and #435

In WebKit, `select.browser.test.ts`'s row _should fire them at the option chosen by a press_ fails intermittently at the head ([checks](checks/recheck-checks.txt) §2). This is #435, which is registered against `main`'s code too, and it isn't a finding of this unit:

- Alternating 18 runs of each, the row failed 7 times at the head and 6 times with #437's guard removed.
- The guarded rule is in the outlined sheet, which the row's filled select can't match.
- CI's `webkit` job passed the row on this head.

**For the architect, about #435.** Its body names only one failure: the events fire at Banana. Locally, 5 of the 17 failures whose logs I kept fired no event at all (`[]`), at the head and with the guard removed. #435's _Not read_ lists a local reproduction.

## CI

`verify` 46938087877 on `293655674`:

- **webkit:** success. The 5 affected files pass: `select.browser` 109 rows with 3 skipped, `text-field.browser` 62, `select-motion.browser` 2, `select.spec.browser` 124, and `text-field.spec.browser` 390 (checks §5).
- **firefox:** success. The same 5 files pass: `select.browser` 109 rows with 1 skipped, `text-field.browser` 62, `select-motion.browser` 2, `text-field.spec.browser` 390, and `select.spec.browser` 124.
- **chromium:** failure, and only in the two filled select visual rows, as at `7d8f06a56`. The 5 affected files pass.
  - The two rows are _should match the filled select empty, populated and with an error_ and _should match the open filled menu with a selected, an active and a disabled option_.
  - Their new baselines are PR #433 at `4df227657`, recorded at `7d8f06a56` and still open, into this branch.
  - The run's `screenshots` artifact draws both byte-identical to #433's images (checks §5). So the remediation changes neither drawing, and #433 still fits this head.
- **The gate:** `verify` doesn't pass on this head until #433's baselines are on the branch.

## Scope and limits

- **Covered:**
  - the plan's amendment and #437 r0;
  - the two source commits and the rows;
  - the affected files, unmutated, locally in the three engines;
  - the 5 mutations in the three engines;
  - the dump probe: the head in the three engines, and the head with #165's mutation in Chromium;
  - the renderer's other callers;
  - size;
  - CI's three engine jobs;
  - CI's two failing screenshots against #433's baselines.
- **Not covered:**
  - the whole suite locally;
  - the witness on `849fa8fde`'s whole tree, which I read as the mutations;
  - the visual rows, which are CI's;
  - #438, work list item 8, which isn't on this head.
- **The probe** ([`probes/review-dump-recheck.browser.test.ts.txt`](probes/review-dump-recheck.browser.test.ts.txt)) is the earlier probe with the caret colour and the host's `::after` added. [`probes/combined.mjs.txt`](probes/combined.mjs.txt) compares each hovered and focused case with only focused.
- **Other sessions:** no browser run was active at the start. My runs went one engine at a time.

**Next:** recheck-1 to the implementer. PR #433 into the branch is the owner's to merge, and `verify` on the head that results is the gate.
