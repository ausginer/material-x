# Feature proof: a text field's and a select's container is as high as `--md-text-field-container-height`

- **Reviewed:** `dddd8bba4035f6e4e27230e2e3d94d2c06a107cd`, on `material-x/field-height-1` (#888), one commit on `main` at `5890ad549`.
- **Contract:** #795 r1, Amendment 1 included. It names no decision for its properties. It names `repo:RD-20` for the engine floor, and the prompt gave no commit for decisions. That file is the same on `origin/main` and at the head, and it was read at the head.
- **Verdict: accepted at this head.** Properties 1 to 4 hold in Chromium, Firefox and WebKit. The sheets from before the repair fail the same 43 rows in each engine, and each mutation of a mechanism fails the same rows in the three engines. `verify` passed on the head. No baselines proposal exists, and none is owed. There is one finding, `reviewer-1`, tier C, for the implementer: the record gives a row count that the committed files don't have. It doesn't hold the merge.

## What was read

| Required property | Reading |
| --- | --- |
| 1, the container's height | Met. The rows cover the three elements, filled and outlined, at 40px and 72px, with an input line of 30px, with a line of 20px beside icons or the arrow, and with a leading icon of 40px. Each row checks the height at rest, with a label and a value, with a value and no label, and focused, with and without icons. The probe adds 32px, 96px, a trailing icon of 40px, and 72px with a line of 30px or a leading icon of 40px, in the three engines. |
| 2, the filled label's band and the value's line | Met. The rows check the label's middle and the value's line at 8 and 16–40 at 40px, at 16 and 24–48 at 72px, and at 13 and 21–51 with a line of 30px, which are the body's numbers. The probe adds 16 and 24–48 at 96px, 16 and 24–54 at 72px with a line of 30px, and 12 and 20–44 at 48px. |
| 3, the label at rest, the icons, the arrow and the outlined label | Met at 40px, 72px and with a line of 30px, filled and outlined. The probe adds the trailing icon or the arrow centred at each of its heights of 40px or more. |
| 4, unchanged without the properties | Met. At 56px with the default tokens, each new margin equals the old one: 16px for the label at rest, the icons and the arrow, and 24px above and 8px below a filled value. The unit changes no screenshot and no spec row. The affected files pass in the three engines, and the visual rows pass in CI's Chromium. |

- **The repair** computes each part's margins from `--_field-height` and the part's own size. A part on the input's line gets `(H − line) / 2`. The label at rest gets `(H − label line) / 2`, and each icon and the arrow get `(H − its size) / 2`. For a filled element with a value, the band starts at `min(focus padding, (H − band − line) / 2)`, and the rest of the height is below the value. These are Amendment 1's positions. `--_default-margin-block` is gone, and nothing in the tree refers to it.
- **The unmutated pass.** Locally in Chromium, the 13 files that test the changed sheets passed: 1517 rows, with 5 skipped. These are `tests/text-field/` and `tests/select/` other than the visual file, plus `forced-colors.spec`, `private-properties`, `slotted-content` and `core/polyfills/has-slotted`. The rows of #828 and #784 in the same two files, whose styles this unit changes again, are among them. Firefox and WebKit come from `verify`'s run [50619502153](https://github.com/ausginer/material-x/actions/runs/50619502153) on the reviewed head. It passed, and its `firefox` and `webkit` jobs ran the same files and passed them. WebKit skips `forced-colors.spec`, as it does on `main` ([readings](checks/readings.txt)).
- **Baselines:** PR #888 has no `record-baselines` label, and no `baselines/*` pull request targets the branch. The unit is meant to change no image, and `verify`'s visual rows passed against the committed images. Nothing was inspected.
- **Not covered:** Safari. An input line height below the font's own line, which the body lists as not read. The tall multiline field of #887, which isn't this unit's. Visual rows locally.

## Mutations

Each mutation was repeated in the three engines, one engine at a time, over the 66 #795 rows of the two changed test files ([readings](checks/mutations.txt)). M0 is the implementer's witness. M1 to M8 are this review's, one for each mechanism. None was read from the implementer's record alone. That record has no mutation other than M0.

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| Unmutated: 66 rows | Pass | Pass | Pass |
| M0, the three sheets before the repair | 43 rows fail | 43 | 43 |
| M1, a filled value's block-end margin is the focus padding (8px) again | 19 | 19 | 19 |
| M2, each icon's margins are `(H − line) / 2` | 12 | 12 | 12 |
| M3, the arrow's margins are `(H − line) / 2` | 4 | 4 | 4 |
| M4, the band starts at the focus padding, without `min()` | 6 | 6 | 6 |
| M5, the band starts at half the free height, without `min()` | 3 | 3 | 3 |
| M6, the populated filled label's translation starts at the focus padding | 6 | 6 | 6 |
| M7, the label at rest's margins use the input's line height | 9 | 9 | 9 |
| M8, the outlined populated label's translation uses the token height | 6 | 6 | 6 |

- **In each mutation, the three engines fail the same rows.** M0's 43 rows are the implementer's 43, and the record's failing rows agree with the body's witness for each property.
- **M2 fails only height rows**, those with a line of 20px and those with a leading icon of 40px. The icon-centring rows don't fail, because each icon slot stretches to its grid row, so any equal margins above and below keep its middle centred. Property 3 holds for the icons by that symmetry, and the height rows catch the mutation of the icons' margins.
- **M1 fails the filled select's place row at 72px and not the text fields' rows.** The select's value is a block that stretches to the row, so its end moves to 64px. The text fields' `input` keeps its line, and their height rows fail instead, in the state with a value and no label.

## Findings

### `reviewer-1` (tier C): the record and the pull request give 78 witness rows, and the committed files have 66

- **Finding:** `.plan/field-height-1/checks/witness-2026-12-20.txt` and #888's description say _"78 rows"_ in `text-field.browser.test.ts` and `select.browser.test.ts`. The record's before-run reads _"43 failed | 35 passed | 373 skipped (451)"_, and its after-run reads _"78 passed"_.
- **Current behavior / contract:** at the head, `-t 'container height'` over the two files gives _"66 passed | 385 skipped (451)"_ in Chromium, and each of the 66 rows is tagged `(#795)`: 22 for each element. With the sheets before the repair, 43 fail and 23 pass, in the three engines. The 43 failing rows are the record's 43. The 12 rows that the record counts as passing and the files don't hold weren't identified.
- **Why it is a problem:** the record is the unit's witness, and its counts don't describe the committed rows. The rows themselves are sound, and this review's runs give the witness at the committed rows, so no instrument or behaviour is affected.
- **Evidence:** [readings](checks/readings.txt) item 3, and [mutations](checks/mutations.txt) U and M0.
- **Required property:** the unit's record and its pull request give the number of witness rows that the committed test files hold, and the counts of the runs on those rows.
- **Route:** the implementer, as a correction of the record and the description. It doesn't hold the acceptance.
