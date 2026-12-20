# #890 (Closes #859), the choices' group comment and CC12's label row: feature proof

**Files read at `4d526ef3d`**, the head of `repo/choice-labels-row-1` and of #890, in slot k. Written by the reviewer on 2026-12-20, on the coordinator's task.

**Governing records:** [#859](https://github.com/ausginer/material-x/issues/859) r0, read with `node .scripts/finding.ts 859`, and [`repo:RD-172`](../../decisions/RD-172.md) property 14 read at `fcb150092` with `git show`: its sentence that each choice's label, its count included, is whole on one line. The implementer's record is [`.plan/choice-labels-row-1/`](../../choice-labels-row-1/choice-labels-row-report.md).

**Verdict: accepted at `4d526ef3d`.** No finding.

- Both of #859's required properties hold, with their witnesses.
- In Chromium, Firefox and WebKit, the label row fails at 360px and 412px when the labels may break. Images of that build show a label on two lines in each engine.
- The comment says what the rule does. It doesn't say that the labels depend on the rule, and without the rule they don't.
- `verify` passed on this head.

## Scope

- **Read:** the unit's commit `fcb150092..4d526ef3d`. It changes the comment over `.choices > mx-connected-button-group` in `packages/site/src/styles/components.styles.css` and adds the implementer's record. The branch's earlier commits are on `main` and aren't part of the unit. Also read: CC12's label row and its focus rows in `packages/site/tests/rows/components.node.test.ts`, and the host style of `mx-connected-button-group` in `packages/material-x/src/button-group/styles/connected/main.styles.css`.
- **From CI:** `verify` run [50630783253](https://github.com/ausginer/material-x/actions/runs/50630783253) on `4d526ef3d` concluded `success`. Every job passed except `records` and `deploy`, which were skipped. `components.node.test.ts` passes with 144 rows in the `firefox` job (`rows/site/firefox`) and in the `webkit` job (`rows/site/webkit`). In each, 2 rows are skipped: the `onlyIn: 'chromium'` rows of a later describe, outside CC12.
- **The affected file** is `components.node.test.ts`, whose CC12 rows read the rule. The unit changes no test file.
- **Ran locally** ([transcript](checks/mutations.txt)), one engine at a time:
  - **Chromium, unmutated:** the affected file, 144 of 144 rows.
  - **The two mutations below** in the three engines, with CC12 selected.
  - **Images** of the label mutation's build at 360px in each engine, taken with the implementer's [probe](../../choice-labels-row-1/probes/choice-images.ts.txt).
- **The machine was shared** with another slot's runs. Each failure of a mutation is a failed assertion in a row, not a timeout.
- **Baselines:** no proposal exists, and none is owed. The unit changes a CSS comment and records, so nothing that a visual row draws changes. The site has no baselines, and the pull request has no `record-baselines` label. Nothing was inspected.
- **Not covered:** the other rules of `components.styles.css`, and the comment over `.choices` itself, which the unit doesn't change.

## What had to hold

| What | Reading |
| --- | --- |
| `RD-172` property 14: each choice's label, its count included, is whole on one line | **Holds.** Unmutated, the label rows at 360px, 412px and 599px pass in Chromium locally, and in Firefox and WebKit in `verify`. |
| Its witness: CC12's label row fails when the labels may break, and the reading finds a label on two lines in an image | **Holds.** The `labels` mutation puts `white-space: normal` on `.choices mx-switch-button::part(impl)` and `max-inline-size: 100%` on the group. The group's host is `display: flex`, so with that cap it is no wider than its row, as #859 asks. In each engine, the row fails at 360px and 412px with `In progress 0`, `Not started 6` and `Extra small`. My images show _In progress_ on two lines in the filter's row ([Chromium](checks/labels-fault-components-360-chromium.png), [Firefox](checks/labels-fault-components-360-firefox.png), [WebKit](checks/labels-fault-components-360-webkit.png)), and _Extra small_ on two lines in the sliders' row ([Chromium](checks/labels-fault-sliders-360-chromium.png), [Firefox](checks/labels-fault-sliders-360-firefox.png), [WebKit](checks/labels-fault-sliders-360-webkit.png)). |
| #859 property 1: the comment over the group's `inline-size: max-content` says what the rule does today, and gives no reason that the rule's removal doesn't change | **Holds.** Read against the `nowidth` mutation in the three engines. Without the rule, exactly two CC12 rows fail, in each engine: _"should show the last choice's focus indicator whole at the end of each row of choices"_ at 360px on `/components/` and on `/components/buttons/`. The label rows at 360px, 412px and 599px, and the other CC12 rows, 18 in all, pass. The comment's first sentence gives the effect that fails: _"so that the row's padding follows the last choice and the row, scrolled to its end, shows that choice's focus indicator whole"_. Its second, _"Each choice keeps its own label on one line"_, credits the labels to the choices and not to the rule. The old reason, _"so that no label breaks"_, is gone. |

**Repeated in the three engines:** both mutations. `labels` removes property 14's mechanism, the choice's own `nowrap`, and is the witness that #859 names. `nowidth` removes the rule that property 1's comment describes. Both mechanisms are line breaking, layout and scrolling, which engines implement differently.

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| `labels`: the implementer's fault _a choice's label that may break_ | the label row fails at 360px and 412px, with `In progress 0`, `Not started 6` and `Extra small`. The two focus rows fail too, because the mutation also removes `max-content`. 16 rows pass | the same rows, the same labels | the same rows, the same labels |
| `nowidth`: the group's `inline-size: max-content` removed | the two focus rows at 360px fail, with room `0.125` and `-0.359375` against an indicator of 5. 18 rows pass | the same rows (room `0`) | the same rows (room `0.125` and `-0.359375`) |

**Read from the implementer's record:** no mutation beyond these two. The implementer ran both in Chromium at `fcb150092` with the comment unchanged, and selected only the label rows for `labels` ([witnesses.txt](../../choice-labels-row-1/checks/witnesses.txt)). My Chromium runs at `4d526ef3d` fail the same rows with the same labels and the same rooms.

**Read, no finding:**

- With the `labels` mutation, the label row passes at 599px in each engine, because the row has room for every label at that width. #859 asks for the failure at one width that the row reads, and 360px and 412px give it.
- _Not started_ is outside the visible part of the filter's row at 360px, so the images don't show it. _In progress_ and _Extra small_ are enough for the witness's image.
- The implementer's report gives `verify` as pending. It has since passed on this head.

## Findings

None. The pass found no defect in the unit at `4d526ef3d`.

## Next

The unit is ready for the architect's acceptance of #859 and for merging. No obligation remains open.
