# Feature proof: a filled text field or select that takes its width from its content has room for its label

- **Reviewed:** `f6ef3044d7a987222d0ead63240e7ec02f00cf39`, on `material-x/filled-label-room-1` (#829), from `66437f1e8`, the merge of `origin/main` at `5c8e2e5b8`.
- **Contract:** #828 r0. It names no decision, so no decision was read.
- **Verdict: the unit is not accepted at this head.** Properties 1 to 3 are met in the three engines, and every mutation of their mechanisms reads the same in the three. Property 4 is open: `verify` failed on the reviewed head, on one image of a field that the repair should leave as it was drawn ([the failure](#verify-fails-on-one-image)). The cause isn't established. Acceptance waits for a `verify` run that passes on the head. There is one finding, `reviewer-1`, tier C, which goes to the architect.

## What was read

| Required property | Reading |
| --- | --- |
| 1, room for the label at rest | Met. The rows fail with the sheets before the repair, and pass at the head, in the three engines. |
| 2, as wide as the outlined element | Met. The same, and Firefox fails three more rows before the repair, as #828's _Evidence_ expects (below). |
| 3, the label moves no part of a field with a width of its own | Met. Each row fails under a mutation that moves its part, in the three engines. The body's sentence about the witness is true of only some of the rows: `reviewer-1`. |
| 4, nothing else changes | Open. The rows pass in the three engines and the site's rows pass. One image fails in CI's Chromium. |

- **The rows match the body.** Property 1: each of the three elements alone and with a leading icon, and the text fields with a prefix, a suffix and a trailing icon too, in a flex container 1000px wide. Property 2: without a value, with `Ann` and with a value longer than the label, in containers 1000px and 100px wide, for the label alone and for the full set of parts. The select's set has no counter, which is all the parts that the select's row adds. Property 3: hosts 200px wide, with a label of one letter and a label longer than the host, for the value, the value after a prefix or a leading icon, the suffix, the trailing icon and the select's arrow.
- **The repair** is the place that #748 gave the outlined label, moved from `outlined.styles.css` to `field.styles.css` with the same declarations, so that it applies to both variants. `--_label-column-size` has no remaining reference in the tree.
- **The unmutated pass.** Chromium ran locally on the 13 files that test the changed sheets: `tests/text-field/`, `tests/select/` other than the visual one, `forced-colors.spec`, `private-properties`, `slotted-content` and `core/polyfills/has-slotted`. 1435 passed and 5 skipped. Firefox and WebKit are from `verify`'s run [50500348421](https://github.com/ausginer/material-x/actions/runs/50500348421) on the reviewed head. Its `firefox` and `webkit` jobs passed, and they include the same files. WebKit doesn't run `forced-colors.spec`. The site's `snapshot-fixture.node.test.ts` passed there in the three engines, 45 rows each.
- **Baselines:** the pull request has no `record-baselines` label and no proposal, and the unit is meant to change no image. Nothing was inspected. An inspection is owed only if the reading below finds that the repair changes the V8 image, because a proposal then follows.
- **Not covered:** Safari, right-to-left text in the new rows (`field-rtl.spec` passes), and visual rows locally, whose environment draws the dialog's header differently from the baselines with or without the repair.

## Verify fails on one image

`verify`'s `chromium` job failed on one row: `tests/dialog/dialog.visual.browser.test.ts`, _"should match a scrolled full-screen dialog in forced colors (V8)"_, with 780 pixels different ([readings](checks/verify-v8.txt)). The `firefox` and `webkit` jobs passed.

- **The difference:** the labels _Location_ and _Starts_ of the first two text fields under the header are drawn with subpixel antialiasing in CI's image. The baseline, and every other label in CI's image, is grayscale. No other pixel differs ([probe](probes/png-compare.mjs.txt)).
- **Why it concerns this unit:** the fixture's fields are filled `mx-text-field` elements in a flex column, so the column gives them their width. Property 4 says that such a field is drawn as before, with the committed images as its witness.
- **Locally,** in Chromium, three runs at the head and one with the sheets before the repair give pixel-identical images, and their labels match the baseline. The local environment doesn't reproduce CI's text rendering, so this doesn't clear the repair.
- **History:** this row fails in none of the 25 latest failed `verify` runs other than this one.
- **Rule:** the row isn't in the unit's affected files, so it is named here and isn't a finding of this review. Property 4 remains open until it passes, and `repo:RD-15` gates the unit on a `verify` that passes on its head.

## Mutations

Each was repeated in the three engines, one engine at a time, over the rows of #828 and #748 in the two changed test files ([readings](checks/mutations.txt)). M0, MA, MB and MC are the implementer's, and agree in Chromium with the counts of his record. MD and ME are this review's. None was read from the implementer's record alone.

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| Unmutated: 76 rows | Pass | Pass | Pass |
| M0, the sheets before the repair | 21 rows fail | 24 | 21 |
| MA, the label's column `max-content` | 10 | 10 | 10 |
| MB, the prefix's column `min-content` | 4 | 4 | 4 |
| MC, the label's column `auto` | Survives | Survives | Survives |
| MD, the column before the value `min-content` without a prefix | 22 | 22 | 22 |
| ME, the label without `min-inline-size: 0` | Survives | Survives | Survives |

- **M0 in Firefox** also fails the property 2 rows with the full set of parts in the container 100px wide, for both text fields and the select. #828's _Evidence_ says why: in that container Firefox keeps the outlined element at its label's width, and the filled one before the repair shrinks to the container. Chromium and WebKit pass those rows before the repair, as the body expects.
- **MC is equivalent.** The value spans the label's column, and the label's minimum is zero, so an `auto` column moves nothing in a field with a width of its own, and is `auto` anyway while the field takes its width from its content.
- **MD settles the implementer's stated limit.** The rows of the value without a prefix, and after a leading icon, survive MA, because the value spans the label's column. They fail under MD, in which a column before the value takes the label's width, in the three engines. So each row of property 3 discriminates a mutation that moves its part.
- **ME is equivalent at the rows' geometry.** The label spans the prefix's column and the label's column, whose maximums are fixed once the field is laid out, so its automatic minimum is clamped to their width. No row needs the declaration. It came from #748 with the rest of the outlined label's place, and this unit doesn't add it.

## Findings

### `reviewer-1` (tier C): #828's witness of property 3 says that every row fails under a mutation that only some rows can see

- **Finding:** #828 property 3 says that its rows _"fail when the label's column is as wide as the label"_. The rows of the suffix, the trailing icon and the arrow do. The rows of the value, without a prefix or after a prefix or a leading icon, can't, because the value spans the label's column and its start doesn't move.
- **Current behavior / contract:** under MA, 10 rows fail in each engine, the suffix, trailing icon and arrow rows of #828 and #748. The six value rows of #828 without a prefix pass, and the two after a prefix pass too. In the three engines, the six fail under MD and the two under MB.
- **Why it is a problem:** the body states a witness that its own rows don't give. The implementer reported it as a limit. The rows are sound, so no instrument is affected, and the record alone is.
- **Evidence:** [mutations](checks/mutations.txt), and the implementer's `.plan/filled-label-room-1/checks/repair-2026-12-19.txt`, mutation C.
- **Required property:** #828's witness of property 3 names, for each part, a mutation that its rows fail.
- **Route:** the architect, who rules whether #828 is amended before the acceptance. Nothing in the unit's code or rows changes for it.
