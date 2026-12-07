# A disabled fieldset disables the buttons, the split button, the FAB and the text fields (#619, #212 r1): feature proof

**Files were read at:** `9c597a777`, the head of `material-x/fieldset-disabled-1`, detached in slot `e`, clean. Core and the other packages were built first. **Diff reviewed:** `614c22266..9c597a777`, one commit:

- the four source files `ButtonCore.ts`, `split-button.ts`, `fab.ts` and `TextFieldCore.ts`;
- `traits-baseline.json`;
- the witness file `tests/fieldset-disabled.browser.test.ts`;
- the implementer's [report](../../fieldset-disabled-1/fieldset-disabled-report.md).

**Governing records:** #212 r1, read with `.scripts/finding.ts 212 r1`. `repo:RD-125` property 1, at `e2d372ee9`. The coordinator relayed Mx Architect B's ruling that `mx-fab` becomes form-associated under that property, and #212's property 3 says so.

**Lens:** feature proof under the [engines rule](../../../.agents/docs/test-architecture.md#engines-in-development-and-in-review). Nothing is repaired, and no record is amended. The evidence is in [`checks/`](checks/) and [`probes/`](probes/).

**Verdict: accepted at `9c597a777`.**

- **#212's three required properties hold** in Chromium, Firefox and WebKit, by the witness file's 40 rows and the reviewer's probe.
- **Each part of the repair is necessary.** Five mutations, one for the whole repair and one for each element's mechanism, are each caught in each engine.
- **`verify` run 47837092482 passes on the head**, in full mode, with the 40 rows in each engine ([CI](#ci)).
- **`reviewer-1`, tier C:** the link buttons register a `formDisabled` callback that never runs. It doesn't block.

## Scope

**Covered.**

- The diff, against #212 r1's _Required property_ 1–3 and their witnesses, and against `RD-125` property 1.
- **Unmutated, in Chromium:** material-x's `tests/button`, `tests/button-group`, `tests/fab`, `tests/text-field`, `tests/forced-colors`, the witness file and `traits-baseline.browser.test.ts`, in the `browser*` and `spec*` projects: `Test Files 33 passed (33)`, `Tests 1854 passed (1854)`.
- **The witness file, the reviewer's probe and the mutations m1–m5,** in Chromium, Firefox and WebKit, one engine at a time ([`probes/run.sh`](probes/run.sh), [probe](probes/reviewer-fieldset-probe.browser.test.ts), [transcript](checks/runs.txt)). Other slots' Vitest runs were live on the machine during these runs, and no row was flaky. The probe file was in `packages/material-x/tests/` only while it ran.
- `verify` on the head, and the size comment on the pull request ([CI](#ci)).

**Not covered.**

- Safari. It needs macOS.
- `mx-link-fab` and the link buttons in a fieldset. They aren't form-associated, and #212 doesn't name them.
- Consumer documentation. The select's and the switch's pages say what a disabled fieldset does to them. The button, FAB and text field pages say nothing of it, and nothing they say is wrong.

## The required properties

**1. A disabled fieldset disables each form control: holds.**

- **The mechanism.** Each element registers `useFormDisabled`. A form-associated host's `formDisabledCallback` reports the platform's disabled state, which the host's own `disabled` or a disabled fieldset sets.
  - `useButtonBehavior` adds that state to its own and its group's (`isFormDisabled`). That covers `mx-button`, `mx-icon-button`, `mx-switch-button` and `mx-switch-icon-button`.
  - `mx-split-button` sets its internal group's `disabled` from it. Its actions are in its shadow tree, so the group is how they learn of the fieldset.
  - `mx-fab` sets its `<button>`'s `disabled`.
  - `TextFieldCore` sets its input's or textarea's `disabled`.
- **The witness file:** four rows for each of the eight elements. The rows cover focus from a script, focus from Tab, Space or typing followed by a press on each native control, and the drawing compared with the element's own `disabled`. All 40 rows pass in each engine, locally and in CI.
- **The reviewer's probe** covers four cases the witness file doesn't build: an element upgraded after it was parsed into a disabled fieldset or with its own `disabled`, an element moved out of the fieldset and back, and an element in the fieldset's first legend. It reads `mx-button`, `mx-split-button`, `mx-fab` and `mx-text-field`. At the head, in each engine, each element:
  - is unfocusable after its upgrade;
  - is focusable when moved out, and unfocusable when moved back;
  - is focusable in the first legend, as a native `<button>` there is.

  So the platform's callback reaches each element on upgrade and on a move in all three engines.

**2. Each source of disabling holds on its own: holds.**

- Seven rows remove the sources one at a time and expect the element to stay unfocusable until the last source goes: `mx-button` in a connected group in three orders, and `mx-fab` and `mx-text-field` in two orders each. They pass in each engine. A further row reads that a fieldset leaves the consumer's `disabled` unchanged.
- No changed file writes the host's `disabled` attribute or property. `mx-fab` and the text fields stopped transferring the attribute. `mx-split-button` stopped transferring `disabled` to its group, and now sets the group's attribute only from the callback.

**3. `mx-fab` learns of the fieldset from the platform: holds.**

- `FAB` has `static override formAssociated = true`, which `traits-baseline.json` records. Its only new code is the `useFormDisabled` registration.
- `fab.ts` and `FABCore.ts` hand their controllers the host and elements of its shadow tree only. Neither has a `parent`, `closest`, `getRootNode`, `document` or `window` read. The fieldset reaches `mx-fab` through the form-associated host's callback, which is what `RD-125` property 1's last paragraph allows.
- The split button and the text fields read their own shadow trees only. `useButtonBehavior`'s group value arrives through the button's receiver, which is unchanged.

## Mutations

**Repeated in the three engines.** Each mutation removes one part of the repair. Counts are failing rows of the 40.

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| m1: the four source files as at `614c22266` | 27 | 25 | 25 |
| m2: `ButtonCore.ts`, the callback doesn't set `isFormDisabled` | 13 | 11 | 11 |
| m3: `split-button.ts`, the callback doesn't touch the group | 2 | 2 | 2 |
| m4: `fab.ts`, `formAssociated = false` | 5 | 5 | 5 |
| m5: `TextFieldCore.ts`, the callback doesn't touch the field | 8 | 8 | 8 |

- **Every mutation is caught in every engine.** Each element's rows fail under its own mutation. The probe's lines change with them: under m1, m2, m4 and m5, the mutated element is focusable in the fieldset.
- **One row differs by engine.** Under m1 and m2, the input rows of `mx-button` and `mx-icon-button` fail in Chromium and pass in Firefox and WebKit. The two elements' focus rows fail in all three engines. So the mutation is caught in each engine, by the same elements' other rows. #212's reading says that Space operates the buttons _"in at least one engine"_, and this agrees with it. No finding.
- **m3 and the drawing row.** Under m3, `mx-split-button`'s drawing row passes. The row compares the element in the fieldset with one that has its own `disabled`, and m3 removes the callback that both of them use. The Tab and input rows catch m3. The split button's own suite also catches it: `split-button.browser.test.ts` has 24 failed and 37 passed in Chromium under m3, through its `disabled` rows.
- **m1 against the implementer's record:** the report reads 27 failures in Chromium with `src/` at `614c22266`, which matches.

## CI

`verify` run 47837092482 on `9c597a777`, event `pull_request`, concluded **success**, with `scope`'s _"mode: full"_. [Transcript](checks/ci.txt).

- **`chromium`** (job 146691108425): `Test Files 312 passed (312)`. `fieldset-disabled` (40), the split button's browser, spec and visual files, the FAB's and the text field's files pass.
- **`firefox`** (job 146691108313): `Test Files 217 passed | 1 skipped (218)`. The same files, the visual ones excepted.
- **`webkit`** (job 146691108360): `Test Files 216 passed | 2 skipped (218)`. The same files.

**No baselines.** The pull request has no `record-baselines` label, and its description says that no visual reference changes. The drawing of a host with its own `disabled` is unchanged: the visual rows pass in CI's `chromium` job.

**Sizes,** from the pull request's size comment (Brotli, head against merge base):

- `complete` is +84.
- The button rows are +22 to +40, and `split-button` is +10.
- `fab` is −13, `text-field` is +22 and `multiline-text-field` is −13.
- No row has a limit.

## Findings

### `reviewer-1`: the link buttons register a `formDisabled` callback that never runs (tier C)

- **Finding.** `useButtonBehavior` registers `useFormDisabled` for every button that calls it. `mx-link-button` and `mx-link-icon-button` call it (`link-button.ts:84`, `link-icon-button.ts:106`), and they aren't form-associated. The platform never calls their `formDisabledCallback`, so the closure and `isFormDisabled` are code that those two elements ship and never run. Their size rows grow by +24 and +40. Those totals include the shared `useButtonBehavior` changes, and the cost of this part wasn't measured on its own. The implementer's report says that the link buttons keep their own `disabled` and their group's, so the behavior is as intended. Only the registration is unused.
- **Why it is a problem.** `CONTRIBUTING.md` asks this library for a smaller bundle over machinery that its responsibility doesn't need. No consumer sees a difference.
- **Required property.** A non-form-associated button ships no `formDisabled` registration, or a decision says why it does.
