# #438's repair and the merge of `main` into `material-x/menu-1`

**Reviewed 2026-12-02 by the reviewer, in slot b, on `material-x/menu-1`,** for #429, requested by the coordinator. The architect's [acceptance of #429](../menu-plan.md#acceptance-of-429-2026-12-02) at `74cac1259` owes this review before it accepts #438 (step 4).

- **Files read at `6b0b9a014`,** the head of #429. Under `packages/material-x/`, its files are `44223db4c`'s: `6b0b9a014` changes only the record.
- **The diff read** is `3c082209c..6b0b9a014`: the merge `c52e8cc8a` of `origin/main` at `e77c28684`, #438's repair `44223db4c`, and the implementer's [readings](../checks/merge-main-438.txt) and report section in `6b0b9a014`.
- **The contract:**
  - #438 r0, read with the branch's finding tool. It names `repo:RD-20` for the engine floor, and no other decision;
  - the acceptance's conditions on the update, at `74cac1259`.
- **Readings:** [`review-438-readings.txt`](../checks/review-438-readings.txt), with the [package probe](../checks/review-438-packages-probe.ts.txt).

## Verdict

**#438 r0's two properties hold, and its witness discriminates in Chromium, Firefox and WebKit. The merge meets the acceptance's conditions.** No finding.

- **`verify` 46979956002 on `6b0b9a014` was in progress when this record was committed.** Its `chromium`, `firefox` and `webkit` jobs hadn't finished. So this review's verdict for the unmutated pass in Firefox and WebKit waits on that run, as does any acceptance. `record-baselines` is on #429, so the bot may propose re-recorded select and menu baselines, which the owner reads.

## The merge

- **It brings only `main`'s commits.** The merge's second parent, `e77c28684`, is on `origin/main`. Of the files that `main` changes after the merge base `be07abc74`, the merge differs from `main` in one: `tests/select/select.spec.browser.test.ts`. Every other file that differs from `main` is the branch's own, as it was at `74cac1259`.
- **`select.spec.browser.test.ts` is `3c082209c`'s file with #432's 118 lines,** and #438's 21 lines after the merge:
  - the merge adds 118 lines and removes none;
  - those lines equal, in order, the 118 that `main` adds after the merge base, and `main` removes no line of the file;
  - they sit above the menu contract, where #432 put them;
  - `44223db4c` adds 21 lines, the _select empty label contract_ block, and removes none.
- **Under `packages/material-x/`, 16 files differ from `3c082209c`.** 13 equal `main`'s and the branch didn't change them after the merge base. The other 3:
  - `src/select/styles/default/tokens.ts` loses the entry and its comment, 3 lines, and nothing else;
  - the spec file is described above;
  - `select-filled-open-chromium-linux.png` is `main`'s image, #433's, and the `baselines` workflow re-records it.

The implementer's record states the same counts.

## #438 r0

**Property 1 holds.** No token package of `mx-select` renders `--_input-text-placeholder-color`, and nothing under `src/select/` names a placeholder.

- The probe renders each exported package of the select's `default` and `outlined` tokens. At `44223db4c`, none declares the property.
- With `3c082209c`'s `tokens.ts`, `defaultTokens` declares `--_input-text-placeholder-color: var(--md-sys-color-on-surface-variant, #424937)`. So the probe sees the entry when it is there.
- The set's own `text-field.input-text.placeholder.color` doesn't reach a package: `textFieldAllowedTokensSelector` doesn't list `input-text.placeholder.color`.

**Property 2 holds, and the row is its witness.** The row compares an empty select's resting label with `md.comp.filled-select.text-field.label-text.color` and `md.comp.outlined-select.text-field.label-text.color`, resolved by name with `resolveMaterialTokens`. The comparison uses `paintedColor` and `expectedColor`. The select is created with no `value` and isn't hovered or focused.

| Case | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| U: unmutated | 2 pass | 2 pass | 2 pass |
| M1: the entry removed, as at the head, and the field's `.label` drawn in `--_input-text-placeholder-color` | 2 fail | 2 fail | 2 fail |
| M3: the field's `.label` colour declaration removed | 2 fail | 2 fail | 2 fail |
| M2: the entry restored and the field's `.label` drawn in `--_input-text-placeholder-color`, the state before #432 | 2 pass | Not run | Not run |

- **M1 is #438's named failure,** and the implementer's case B. Each failure reads `[0, 0, 0, 1]` for `[66, 73, 55, 1]`.
- **M3 removes the mechanism** that property 2 rests on after the repair. Each failure reads the same.
- **M2 shows that the row passes before the repair,** in the field that still read the entry. The implementer's case A restores the entry on the current field, which no longer reads it. So M2 is the case that tests the clause _passes before the repair_. It isn't a mutation that an engine could tell apart, so it ran in Chromium only.
- **Repeated in the three engines:** M1 and M3, the mutations that remove property 2's mechanism.
- **Read from the implementer's Chromium record:** A, which passes, and B, which is M1.

**A limit of the outlined row:** both sets' `label-text.color` resolve to `md.sys.color.on-surface-variant`. So the outlined row can't tell, today, whether the outlined label takes the outlined set's colour or the filled set's. It resolves its token by name, so it fails if the two sets ever differ and the outlined label keeps the filled one. That is what property 2's witness asks.

## The affected files, unmutated

- **Chromium, locally:** `tests/select/`. The spec project passes 214 of 214. The behaviour project passes 153 rows, and skips 1: the Firefox-only row in `select.browser.test.ts`.
- **Firefox and WebKit:** pending `verify` 46979956002, as stated above. The implementer's record reports the spec file passing 214 rows in the three engines. #438's row passes in each engine here (U).
- **Visual:** CI's. The re-recorded select and menu baselines are the owner's to read.

## Scope

- **Read:**
  - the merge's resolution;
  - every file that differs under `packages/material-x/`, classified against `main` and the merge base;
  - #438's repair, its row, and both properties.
- **Not read:**
  - the content of `main`'s 13 files, which #432's and the other units' reviews cover;
  - the menu's files, which the update doesn't change;
  - visual baselines.
- **#429's description says `Closes #438`,** read with `gh pr view`. Correcting its _Pending_ section is the coordinator's, and this review didn't read it.

## Next

**The architect** can accept #438 once `verify` on #429's final head passes and the owner has read the re-recorded baselines, as the acceptance's conditions say. No implementer work follows from this review.
