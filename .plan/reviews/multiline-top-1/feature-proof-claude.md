# Feature proof: a tall multiline text field keeps its label, first line and icons where they are at 56px

- **Reviewed:** `5c8222f338c295b539f90c2fbaa58070bc87160f`, on `material-x/multiline-top-1` (#893), one commit on `main` at `062b7f758`, which has #795's repair (#888) and #828's (#829).
- **Contract:** #887 r0. It names no decision for its properties. It names `repo:RD-20` for the engine floor, and the prompt gave no commit for decisions. That file is the same on `origin/main` and at the head, and it was read at the head. Property 2 points to #795 r1's properties, read with `node .scripts/finding.ts 795`.
- **Verdict: accepted at this head.** Properties 1 and 2 hold in Chromium, Firefox and WebKit. The sheets from before the repair fail the record's 9 rows in each engine. Each mutation of a mechanism that was repeated in the three engines fails the same rows in each of them. `verify` passed on the head. No baselines proposal exists, and none is owed. This review has no findings.

## What was read

| Required property | Reading |
| --- | --- |
| 1, a multiline field above 56px | Met. The 12 rows of _"mx-multiline-text-field above 56px (#887)"_ read the filled and the outlined field at 120px. They read the container's height in each state, the middles of the label at rest and of the icons at 28px, and the value's line from 24px to 48px (filled) and from 16px to 40px (outlined). They also compare each part's edges with the same field at 56px, with the default input line height and with one of 30px, in the four states, with and without icons. These are the body's numbers. The outlined label with a value is among the parts compared, so the rows check that it stays on the outline's top edge. The probe adds 72px, a leading icon of 40px, a trailing icon of 20px and an input line of 20px, against the same field at 56px, in the three engines. |
| 2, the other elements and heights, and the default look | Met. `mx-text-field` and `mx-select` adopt no new sheet, so their placement height is their height and each margin equals #795's. M3 gives every element the multiline limit, and the four #795 rows at 72px of `mx-text-field` and `mx-select` fail, in the three engines. For `mx-multiline-text-field`, every #795 row at 40px and with a line of 30px still runs. At 72px, the height, filled-place and outlined-top-edge rows still run too. At 56px, each new margin equals the old one: 16px above and below the label at rest, the icons and the outlined line. The unit changes no screenshot and no spec row. The spec rows of the text fields, the select and forced colors pass in the three engines, except that WebKit skips `forced-colors.spec`. The visual rows pass in CI's Chromium. |

- **The repair** adds `--_placement-height` in `field.styles.css`, which is `--_field-height` by default. The label at rest, each icon and an outlined field's input line are centred in it from the top edge, and their block-end margins take the rest of the field's height. A filled field's band starts at `min(focus padding, (placement height − band − line) / 2)`. The outlined populated label moves up by half of the placement height. A sheet that only `mx-multiline-text-field` adopts, after the field's sheets, limits the placement height to `min(--_field-height, --_container-height)`. `TextFieldCore` takes that sheet as a rest parameter of its constructor. `TextFieldCore` isn't exported as a class: `react.ts` imports only its types. The JSDoc of `--md-text-field-container-height` on `mx-multiline-text-field` says where the parts stay above 56px. That text matches the rows.
- **The #795 rows that the unit drops.** _"should centre the label at rest and the icons of the %s field at 72px"_ no longer runs for `mx-multiline-text-field`, filled and outlined: two rows. #887's property 1 replaces what #795's property 3 requires of the label at rest and the icons above 56px. The rest of #795's property 3 for that element still runs at 72px: the outlined label with a value on the top edge, a row that M4 and M7 fail. The unit drops nothing that #795 still requires of `mx-text-field` or `mx-select`, or of the multiline field at 56px and below. `select.browser.test.ts` is unchanged.
- **The unmutated pass.** Locally in Chromium, 18 affected files passed: 1965 rows, with 5 skipped. These are `tests/text-field/` and `tests/select/` other than the visual file, plus `forced-colors.spec` and the cross-element files that render `mx-multiline-text-field` ([readings](checks/readings.txt) 1). The rows of #795 and #828 in the two changed files are among them. Firefox and WebKit come from `verify`'s run [50633793628](https://github.com/ausginer/material-x/actions/runs/50633793628) on the reviewed head. It passed, and its `firefox` and `webkit` jobs ran the same files and passed them. Both jobs skip `axe.browser`, and WebKit skips `forced-colors.spec` ([readings](checks/readings.txt) 2).
- **The record.** `.plan/multiline-top-1/checks/witness-2026-12-20.txt` gives 12 rows, 9 failing and 3 passing before the repair, and 113 rows over _"#887|container height|#828"_ after it. This review's runs give the same counts. The 3 rows that pass before the repair are the two height rows and the filled value's line, which #795's repair already met. #887's witness says that each row fails at `5890ad549`, which is before #795's repair, so the two readings don't contradict each other.
- **Baselines:** PR #893 has no `record-baselines` label, and no pull request targets the branch. The unit is meant to change no image, and `verify`'s visual rows passed against the committed images. Nothing was inspected.
- **Not covered:** Safari. A multiline field above 56px with more than one line, which the body lists as not read. Heights between 56px and 120px other than the probe's 72px. Visual rows locally.

## Mutations

The [readings](checks/mutations.txt) have each run's failing rows. M0 is the implementer's witness, repeated in the three engines. M1 removes property 1's mechanism and M3 removes property 2's. M2 changes the order of the adopted sheets, whose cascade engines implement separately. These four were repeated in the three engines, one engine at a time, over the #887 and #795 rows of `text-field.browser.test.ts`, and of `select.browser.test.ts` for M3. M4 to M8 change the mechanism of one part each, and ran in Chromium only. The implementer's record has no mutation other than M0, so none was read from it.

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| Unmutated: the 12 #887 rows, and 113 rows with #795's and #828's | Pass | CI: pass | CI: pass |
| M0, the source files at `062b7f758`, and no multiline sheet | 9 of 12 rows fail | 9 | 9 |
| M1, the multiline sheet doesn't declare `--_placement-height` | 9 | 9 | 9 |
| M2, the element's own sheets are adopted before the field's sheets | 9 | 9 | 9 |
| M3, every element limits the placement height to 56px | 4 (#795 at 72px) | 4 | 4 |
| M4, the outlined populated label moves up by half of `--_field-height` | 3 | — | — |
| M5, the outlined input's margins use `--_field-height` | 3 | — | — |
| M6, each icon's margins use `--_field-height` | 6 | — | — |
| M7, the label at rest's margin uses `--_field-height` | 7 | — | — |
| M8, the filled band's free height uses `--_field-height` | 1 | — | — |

- **In M0 to M3, the three engines fail the same rows with the same numbers.** M0's and M1's rows are the record's 9 rows, and M2's are the same 9: in each engine, the multiline sheet's declaration applies only when its sheet comes after the field's sheets, whose `:host` rule declares the same property.
- **M8 fails only the filled comparison row with an input line of 30px.** With the default line, `min(8px, (H − 16px − 24px) / 2)` is 8px at 56px and at 120px alike. With a line of 30px it is 5px at 56px and 8px at 120px, so only that row tells the two expressions apart.
- **M4 and M7 also fail #795's outlined-top-edge row for `mx-multiline-text-field` at 72px,** so the outlined label's rule is witnessed both at 72px and at 120px.

## Findings

None. This pass found no defect in the repair, its rows or its record at the reviewed head.
