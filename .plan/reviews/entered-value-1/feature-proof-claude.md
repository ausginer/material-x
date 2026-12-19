# Feature proof: a prerendered text field or slider holds its value in the markup, and keeps what the reader entered

- **Reviewed:** `9ae75706bacc2feba9053173366f84d41e2e3b52`, on `material-x/entered-value-1` (#865), with `main` at `7850fc2e6` merged in as `68af1c85f`.
- **Contract:** #742 r1 and #778 r1, with `repo:RD-189`, `repo:RD-143` properties 3 and 4, and `repo:RF-74` read at `d62fd5325`. At the head, `RD-189` differs from that text only by its status sentence. The [plan](../../entered-value-1/entered-value-plan.md) and the implementer's [report](../../entered-value-1/entered-value-report.md) were read at the head.
- **Verdict: the required properties of #742 and #778 hold at the head in the three engines, `verify` passed on it, and the head is accepted.** There is one finding, `reviewer-1` (tier C, routed to the architect): the rows read the form state after a navigation only for elements without a `value` attribute. A probe shows that the property holds with the attribute in the three engines. There are two observations for the architect, and neither breaks a required property.

## What was read

| Required property | Reading |
| --- | --- |
| #742, `RD-143` property 3 | Met. On the fixture's `values/` page, each inner field has its host's `value` before the upgrade, off and held, and the multiline field draws two lines. The rows pass in the three engines. PL-2 and PL-3 include `values/`. |
| #742 and #778, `RD-189` property 1 | Met. For both text fields and the slider, the serialized root holds the `value` attribute after an upgrade, a change of the attribute while the value is clean or dirty, the `value` setter, the user's input and a form reset. A slider with `value="150" max="200"` parses to 150. |
| `RD-189` property 2 | Met. A dirty value doesn't follow the attribute. The caret of an unedited field stays at the end. `<mx-slider value="7" step="5">` is 5, then 10 after a key, and its serialized range parses to 5. The nine `RF-74` rows for each field pass unchanged. |
| `RD-189` property 3 | Met. For the three elements, with and without `value`: `value`, the form value and the drawing are the edit after the upgrade, also in the task that defines the element. A later change of the attribute leaves the edit, and a reset returns the element to the attribute. A field emptied before the upgrade stays empty. The browser restores the edit after a navigation: the rows read this without `value` (`reviewer-1`), and probe P1 reads it with `value`. |
| `RD-189` property 4 | Met. For each element, an edit before the upgrade wins over the state of an earlier visit. |
| `RD-189` property 5 | Met. A backward selection and the focus survive the upgrade in each field. In `type=email` and `type=number`, the next key goes at the end. |
| `RD-189` property 6 | Met. The rows of property 3 record no `input` and no `change` from the upgrade on. M10 makes them fail. |
| `RD-189` property 7 | Met. Each element without an edit takes an attribute that a script changed before the upgrade, and follows a later change. Probe P2 adds cases where the engine changes the control's default value: an `email` with spaces, a multiline value that starts with a line break, a slider without `value` (midpoint) and one whose value is off its steps. |
| `RD-189` property 8 | Met in Chromium, the one engine that the contract names. With scripts off, a finger scrolls the page from the prerendered range and leaves it at 30, and a key then makes it 31. A mouse press changes it. |
| `RD-189` property 9 | Met. `packages/core` isn't changed. `readEdit` is in `src/core/utils/`, and no entry in `package.json`'s `exports` exposes it. |
| #778, 1, doc comments | Met. Each of the three elements has a **Prerendering** paragraph that says what the property asks for. The slider's paragraph also says that a prerendered slider doesn't follow a finger. |
| #778, 2, the filter | Met. The spec page's filter applies text typed into the prerendered field before the scripts ran, in the three engines. |

- **The unmutated pass.** Chromium was run locally. In `packages/material-x`, the 18 files that test the text fields or the slider, other than the visual ones, gave 2068 passed and 13 skipped. In `packages/site`, `tests/rows/snapshot-fixture.node.test.ts`, `spec-page.node.test.ts` and `snapshot.node.test.ts` gave 166 passed. Firefox and WebKit are from `verify`'s run [50487298168](https://github.com/ausginer/material-x/actions/runs/50487298168) on the reviewed head, which passed. In its `firefox` and `webkit` jobs, the affected files pass: `entered-value` (32 rows), `form-state-restore` (18), `slider.browser` (300, 62 skipped), `text-field.browser` (192, 2 skipped), `slider.spec`, `text-field.spec`, `field-rtl.spec`, `snapshot-fixture` (54, 2 skipped: the two Chromium rows of property 8), `spec-page` (49) and `snapshot` (63).
- **The size.** The report's four rows match the pull request's size comment: `slider/slider` +140, `multiline-text-field` +135, `text-field` +132, `complete` +224, in Brotli bytes. The other rows don't change.
- **`RD-189`'s status sentence** has _"**Implemented** by #865"_ after the unimplemented sentence, as `documentation.md` §6 asks.
- **A merge with `origin/main` at `0372eddc7`** has no conflict (`git merge-tree`).
- **Baselines:** the unit doesn't change what a visual row draws, the pull request has no `record-baselines` label, and there is no proposal. No image was inspected. The visual rows pass in `verify`'s `chromium` job.
- **PL-3 on Home**, which failed once in the implementer's full site run, passes in `verify`'s `chromium` job. That row is #863's subject, and this review didn't run it alone.

## Mutations

Each mutation is a literal replacement in the reviewed head ([definitions](probes/mutations.md.txt), [readings](checks/mutations.txt)), reverted after its run. All were repeated in the three engines, except S1, whose row runs in Chromium alone, as the contract says. M1 to M6, S1 and S2 are the implementer's mutations. M7 to M12 are this review's. No mutation was read from the implementer's record alone. Each cell gives the number of rows that fail, and the rows have the same names in the three engines.

| Mutation | Files | Chromium | Firefox | WebKit |
| --- | --- | --- | --- | --- |
| M1, no default value written in the fields' `value` handler | `text-field.browser` | 12 | 12 | 12 |
| M1, the same, on the fixture | `snapshot-fixture` | 6 | 6 | 6 |
| M2, the default value written before the value | `text-field.browser` | 2, the caret rows | 2 | 2 |
| M3, no `min` on the range, in the template and the transfer | `slider.browser` | 1, the step row | 1 | 1 |
| M4, no `value` attribute on the range | `slider.browser` | 7 of the 8 `(#778)` rows | 7 | 7 |
| M5, an upgrade that reads no declarative control | `entered-value`, `form-state-restore` | 29 | 29 | 29 |
| M5, the same, the filter | `spec-page` | 1 | 1 | 1 |
| M6, a restored state replaces an edit | `form-state-restore` | 3 | 3 | 3 |
| M7, no selection written to the new field | `entered-value` | 2 | 2 | 2 |
| M8, the selection written without its direction | `entered-value` | 2 | 2 | 2 |
| M9, the edit applied in a microtask after the constructor | `entered-value` | 7 | 7 | 7 |
| M10, an `input` on the host for the edit at the upgrade | `entered-value` | 6 | 6 | 6 |
| M11, an edit told by comparing the value with `defaultValue`, with no write | `entered-value`, `form-state-restore` | 1 | 1 | 1 |
| M12, the edit written to the default value before the value | `entered-value` | 2, the `email` and `number` caret rows | 2 | 2 |
| S1, no coarse-pointer rule | `snapshot-fixture` | 1, the finger's row; the mouse's row passes | — | — |
| S2, the filter's query starts empty | `spec-page` | 1 | 1 | 1 |

- **M1 on the fixture** fails the four #742 rows and PL-3's two `values/` rows. The site runs combine mutations whose target rows are disjoint: M1 with M5 in each engine, and S1 with them in Chromium. S2 ran alone.
- **M5** fails 23 rows of `entered-value`: every row of properties 3 to 5 except the six reset rows, which give the attribute's value with or without the edit. It also fails the 6 #778 rows of `form-state-restore`. The three rows of property 7 and every row from before the unit in `form-state-restore` pass.
- **M9** fails the six _"in the task that defines it"_ rows, and the row of a field emptied before the upgrade.
- **M11** fails only the restore of a slider without `value`. After the navigation back, that slider has no edit, and M11 reads its midpoint as one. No row reads an unedited prerendered slider without `value` with a later change of the attribute, but probe P2 does. M11 changes the result for that case, and none of the contract's witnesses asks for it.
- **M12** is the form of the plan's prototype, which wrote the default value before the value. It puts the caret of an `email` or a `number` field at the start in the three engines, so those rows catch a caret at the start (see the first observation).

## Probes

[`ev-probe.browser.test.ts`](probes/ev-probe.browser.test.ts.txt), [readings](checks/probe.txt). All 7 cases pass in Chromium, Firefox and WebKit.

- **P1, property 3, the form state with a `value` attribute.** `mx-text-field` and `mx-multiline-text-field` with `value="Ada"`, edited to `Adabc`, and `mx-slider value="30"` moved to 32, before the upgrade. After a navigation away and back, the restored element has the edit as its value and form value, and the native field in the same form has its own restored value.
- **P2, property 7, without an edit.** In each case the element has the attribute's value at the upgrade and follows a later change: `type=email value=" a@b.c "` gives `a@b.c` and then the new value; a multiline value that starts with a line break keeps the break; a slider without `value` gives 50 and then 70; `value="7" step="5"` gives 5 and then 20.

## Findings

### `reviewer-1` (tier C, routed to the architect): no row reads the restored form state of an edited element that has a `value` attribute

- **Finding:** #778's witness of property 3 asks for rows _"for each of the three elements, with and without a `value` attribute"_, and lists _"the form state after a navigation away and back"_ among what they read. The two #778 rows of `form-state-restore.browser.test.ts` use `VALUE_CASES`, whose elements have no `value` attribute. The rows of `entered-value.browser.test.ts` cover both forms for every other item in that list.
- **Current behavior / contract:** the property holds: probe P1 reads the restored edit with a `value` attribute for the three elements, in the three engines. The implementer's report says that _"the form state after a navigation is in `form-state-restore`"_, and doesn't say that it reads this only without the attribute.
- **Why it is a problem:** the witness can be read as asking for each item in both forms, or for both forms across the set of rows. With the first reading, part of the witness is missing. No mutation in this review fails only with a `value` attribute, so the gap hides no regression found here.
- **Evidence:** `packages/material-x/tests/form-state-restore.browser.test.ts` at the head, `describe('a restore of a prerendered element (#778)')`, `serializePrerendered(tag, 'name=element')`. [Probe P1](checks/probe.txt).
- **Required property:** the rows give the witness of `RD-189` property 3 as #778 states it, or the architect rules that the witness doesn't ask for this form.
- **Route:** the architect, who reads the witness. If it asks for each item in both forms, the implementer adds the rows.

## Observations for the architect

- **The plan's reading 3 names the wrong cause.** It says that an `email` or `number` field takes its caret at the start when its value is written before its type. At the head, the value is written while the field has the template's type, and the caret is at the end in the three engines. M12 shows the cause: with the default value written before the value, as in the prototype's first form, the caret is at the start in the three engines. This agrees with the implementer's account. `RD-189` and #778 don't depend on that reading. The plan is the record that says it.
- **The size is above `RD-189`'s stated cost.** _Costs_ says _"about 115 to 120 B more in Brotli for each of the three elements, and 144 B for the whole library"_, read on a prototype at `3b6e73927`. At the head, the three elements are +132 to +140 and `complete` is +224, measured from `7850fc2e6`. The report's prototype column, on `7850fc2e6`, is already +199 for `complete`. No row has a limit, and `verify`'s `measurements` job passed. Whether the cost stands is the architect's call.

## Not covered

- Safari, a physical phone, a pen, an input method that is composing text at the upgrade, and a slider drag in progress at the upgrade.
- A reload of a top-level page.
- `RD-143` property 4's frame clause for an edited element: no row reads the frames of an edited element's upgrade, and #778 asks for no witness of it.
- The full suites, which `verify` runs. This review ran the affected files.
