# Feature proof, second recheck: #828 r1 at the merge of the baselines proposal #874

- **Reviewed:** `a5032d1b0b3f0538a861dcd027180e17fb75c2bc`, the head of `material-x/filled-label-room-1` (#829). The diff read is `cd65d4f8a..a5032d1b0`: `864dacf83` adds the architect's [ruling](../../filled-label-room-1/witness-ruling.md), and `a5032d1b0` is the merge of #874, which changes one image. No code and no row changes. The last commit that changed code or rows is `f6ef3044d`, which the [feature proof](feature-proof-claude.md) read.
- **Contract:** #828 r1, read with `node .scripts/finding.ts 828 r1`, decisions at `864dacf83`. The body names only [`repo:RD-20`](../../decisions/RD-20.md)'s floor.
- **The earlier reports:** the [feature proof](feature-proof-claude.md) at `8ef7e7325`, which found properties 1 to 3 met, and the [first recheck](feature-proof-recheck-claude.md) at `820ea3539`, which found property 4 met and approved #874's one image. Each left one finding of tier C for the architect: `reviewer-1` and `reviewer-2`.
- **Verdict: accepted against #828 r1 at `a5032d1b0`.** The four properties and their witnesses at revision 1 are met, `verify` passes on the head, and the ruling resolves `reviewer-1` and `reviewer-2` without a change to the unit. This recheck has no finding. The architect's acceptance on #828, which names revision 1, is still to come, as the ruling says.

## The ruling on reviewer-1 and reviewer-2

The ruling amends #828 from revision 0 to revision 1 for both findings, and changes nothing in the unit's code, rows or records. Amendment 1 on #828 has that text. The ruling asks this recheck to read the head against revision 1 after #874's merge, and asks for no new mutation and no new reading of an image. This recheck checked that the readings already recorded meet the new witnesses:

| Revision 1 | Reading | Result |
| --- | --- | --- |
| Property 3's witness: the rows of the suffix, the trailing icon and the arrow fail when the label's column is as wide as the label | MA of the feature proof's [mutations](checks/mutations.txt) (`0% /* I */` → `max-content /* I */`): in each of the three engines, the suffix and trailing icon rows of both text fields, and the two arrow rows of the select, fail | Met |
| Property 3's witness: each row of the value, with or without a prefix or a leading icon before it, fails when a column before the value takes room for the label | MD (the prefix column without a prefix falls back to `min-content`): in each engine, the rows of the value and of the value after a leading icon fail, for both text fields and the select. MB (the prefix column `minmax(auto, 0px)` → `min-content`): in each engine, the rows of the value after a prefix fail, for both text fields | Met. Each row of `text-field.browser.test.ts:1183` and `select.browser.test.ts:1933` and `:1946` fails under MA, MB or MD in the three engines |
| Property 4: a filled element with a label, given a width, draws each part at the same place, in the same size and in the same colour, and only the antialiasing of the label's glyphs may differ | The first recheck's [reading of V8](checks/recheck-v8.txt): the labels _Location_ and _Starts_ change from grayscale to subpixel antialiasing, at the same place, in the same size and in the same colour. No other image changes | Met |
| Property 4's witness: the committed images pass, unchanged or with only that difference in a baselines proposal that the owner merges | #874 is merged into the branch by `Lodin` at 2026-12-19T19:36:48Z, as `a5032d1b0`. The image at the head has the blob `f4fbc930d`, the same as at #874's head `5d9419a57`, which the first recheck inspected | Met |
| Property 4's witness: the other rows of the text fields, the select and forced colors, and the site's snapshot rows, pass unchanged | `verify` at the head, below | Met |

## verify on the head

Run [50530736528](https://github.com/ausginer/material-x/actions/runs/50530736528), `pull_request`, on `a5032d1b0`: success.

- `chromium`: 388 files passed of 388. `text-field.browser.test.ts`, `select.browser.test.ts`, `dialog.visual.browser.test.ts` (8 rows, V8 among them) and the site's `snapshot-fixture.node.test.ts` pass.
- `firefox`: 275 files passed, 3 skipped. `text-field.browser.test.ts`, `select.browser.test.ts` and `snapshot-fixture.node.test.ts` pass.
- `webkit`: 274 files passed, 4 skipped. The same three files pass.
- `static`, `docs` and `measurements` pass. `records` and `deploy` are skipped.

The run before it, 50512629924 on `864dacf83`, failed on V8 alone, before the merge of #874. That failure was the one that the first recheck expected.

## Local runs and mutations

- **Chromium locally:** none is owed. The diff since the last reviewed tree is a record and the image that #874 brings. The feature proof's unmutated pass at `f6ef3044d` stands, and visual rows stay CI's.
- **Mutations repeated in the three engines:** none is new. M0, MA, MB, MC, MD and ME of the feature proof, each run in Chromium, Firefox and WebKit at `f6ef3044d`, stand. MA, MB and MD are the witnesses of property 3 at revision 1, as the table says. MC and ME survive in each engine, and the feature proof found each equivalent and said why.
- **Read from the implementer's Chromium record:** none. The feature proof repeated each of the implementer's mutations in the three engines.

## Baselines proposal

No pass is owed. #874 is merged, no other proposal for the branch is open, and the merged image is the one that the first recheck's `baselines` pass inspected and approved, byte for byte. Its approval and scope are recorded in [the first recheck](feature-proof-recheck-claude.md#baselines-proposal-874).

## Not covered

Safari, as before. Visual rows weren't run locally, and CI read them.

## Findings

None. `reviewer-1` and `reviewer-2` are resolved by #828's revision 1, which the ruling made, and neither needs a change on the branch.
