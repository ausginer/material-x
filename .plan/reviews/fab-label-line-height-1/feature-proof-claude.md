# The small extended FAB's label takes its size's line height (#618, `repo:RF-111`, #193): feature proof

**Files were read at:** `098b05b22`, the head of `material-x/fab-label-line-height-1`, detached in slot `e`, clean, after tproc and the other packages were built. **Diff reviewed:** `614c22266..098b05b22`, one commit, the four rows deleted from `fabAllowedTokensSelector` in `packages/material-x/src/fab/styles/utils.ts` and the row in `tests/fab/fab.spec.browser.test.ts`. The implementer's account is in the pull request's description. The branch has no report.

**Governing records:** `repo:RF-111`, read with `.scripts/entry.sh`, revision 0. The coordinator named the entry's text on `main` as the contract, with decisions at `e2d372ee9`. Its issue, #193, has the label `tier:A`, and its body is the queue's description, which `.scripts/finding.ts` refuses as a contract. That is `reviewer-1`.

**Lens:** feature proof under the [engines rule](../../../.agents/docs/test-architecture.md#engines-in-development-and-in-review). The unit changes the FAB's token selection, so the affected files are material-x's `tests/fab`, the forced-colors files that draw extended FABs, and the navigation rail's files, whose expanded rail holds one. Nothing is repaired, and no record is amended. The evidence is in [`checks/`](checks/) and [`probes/`](probes/).

**Verdict: accepted at `098b05b22`.**

- **`RF-111`'s required property holds** in Chromium, Firefox and WebKit. Each extended FAB's label has the line height of its size's `label-text`, for `mx-fab` and `mx-link-fab`, in each size and each colour form, and no colour rule gives a type value.
- **The repair is the entry's,** and the compiled sheets differ only by the three 20px declarations that the entry names.
- **The row fails without the repair** in each engine, in its six forms.
- **No baselines proposal exists:** the recording run on the head found every baseline unchanged on the runner. So the `baselines` pass has nothing to inspect.
- **`verify` run 47835495839 passes on the head**, in full mode ([CI](#ci)).
- **`reviewer-1`, tier C, routed to the architect:** #193's label and its body disagree about which text is the contract. **`reviewer-2`, tier C:** the unit has no report on its branch. Neither blocks.

## Scope

**Covered.**

- The diff, against `RF-111`'s _Required property_, _The repair_, _Not the repair_, _Rows_ and _Order_.
- **The compiled sheets:** `just debug` on each of the FAB's six sheets, with `utils.ts` at `614c22266` and at the head ([diff and sheet](checks/sheets.txt)).
- **Unmutated, in Chromium:** material-x's `tests/fab`, `tests/forced-colors` and `tests/navigation`, in the `browser` and `spec` projects: `Test Files 14 passed (14)`, `Tests 567 passed (567)`.
- **m1 and the reviewer's probe,** in Chromium, Firefox and WebKit, one engine at a time, with nothing else running ([`probes/run.sh`](probes/run.sh), [probe](probes/reviewer-fab-label-probe.browser.test.ts), [transcript](checks/runs.txt)). The probe file was in `packages/material-x/tests/fab/` only while it ran.
- The `baselines` run and `verify` on the head ([CI](#ci)).

**Not covered.**

- Safari. It needs macOS.
- The label's position in its container. The entry reads it as centered, and the runner's baselines didn't change.
- Size. The sheet loses three declarations, and no reading was taken.

## The required property

**Each extended FAB's label has the line height of its size's `label-text` token, and no colour set contributes a size or a type value: holds.**

- **The cause and the repair are the entry's.** The four rows `label-text.font-size`, `.font-name`, `.font-weight` and `.line-height` are deleted. The `label-text` row stays, and its values still expand after the selection.
- **The sheets.** With the rows back, the extended sheet has `--_label-text-line-height: 20px` in its default, primary and secondary colour rules. At the head they are gone, and no other byte of the six FAB sheets differs. At the head, the extended sheet's colour rules set only `--_container-color`, `--_label-text-color` and `--_icon-color`. The size rules set the type: small 16px/24px, medium 22px/28px, large 24px/32px.
- **The probe,** at the head, in each engine: every colour form of each size reads the same type, for both `mx-fab` and `mx-link-fab`.
  - small: `16px/24px`, weight 500, letter spacing 0.15px;
  - medium: `22px/28px`, weight 400;
  - large: `24px/32px`, weight 400.

  With the rows back (m1), small reads `16px/20px` in each colour form and element, and medium and large don't change. That matches the entry's reading.

- **The row** compares the label's computed `line-height` with `fab.extended.small`'s `label-text.line-height` from tproc's contract, in six forms: default, primary, secondary and their tonal forms. That is the entry's _"for the small size in each colour"_. `RF-83` (#137) is still open, so the unit has the row itself, as _Rows_ allows.
- **`mx-link-fab`** has no row of its own. It adopts the same sheets, and the probe reads it with the same values as `mx-fab`, at the head and under m1.
- **Order.** `RF-110`'s repair, #189, is closed, so this unit comes after it, as _Order_ asks.

## Mutations

**Repeated in the three engines.** The property is a computed value, but the rule asks for each required property's mechanism, and the run is short.

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| m1: `utils.ts` as at `614c22266`, with the four rows back (the property's mechanism) | the 6 forms of the row fail | the 6 fail | the 6 fail |

**From the implementer's record:** the same m1 in Chromium, in the pull request's description, which matches. No mutation survived, and none was caught in one engine and missed in another.

## Baselines

The pull request had `record-baselines`. The recording run 47835544511 on `098b05b22` succeeded. Its artifact's list of changed files was empty, and its `propose` step's branch for an empty list says _"Every baseline matches on the runner"_ and opens nothing. No pull request has the head `baselines/material-x/fab-label-line-height-1`. So the label's 4px taller line box changes none of the visual rows' images, the forced-colors rows and the navigation rail's included. CI's visual job in `verify` agrees.

## CI

`verify` run 47835495839 on `098b05b22`, event `pull_request`, concluded **success**, with `scope`'s _"mode: full"_. [Transcript](checks/ci.txt).

- **`chromium`** (job 146685590764): `Test Files 311 passed (311)`. The FAB, forced-colors and navigation rail files pass, the visual ones included.
- **`firefox`** (job 146685590849): `Test Files 216 passed | 1 skipped (217)`. The same files pass.
- **`webkit`** (job 146685590859): `Test Files 215 passed | 2 skipped (217)`. The same files pass. `forced-colors.spec` is skipped whole in WebKit, which has no forced colors.

## Findings

### `reviewer-1`: #193 has a `tier:` label, and its body is the queue's description (tier C, routed to the architect)

- **Finding.** #193 is `RF-111`'s issue and has the label `tier:A`. Its body is the coordinator's queue description and a `Record:` line. It has no contract and no `Revision` line, and `.scripts/finding.ts 193` refuses it.
- **Why it is a problem.** [`findings.md`](../../../.agents/docs/findings.md#a-frozen-entry) says, of a frozen entry's issue: _"When the issue has a `tier:` label, the issue's body is the contract and the prompt pins no revision of it, so the role stops and reports it."_ Its opening says that an issue with a `tier:` label is a finding, and that its body is the finding's contract. So the label says that the body is the contract, and the body has none. A role that follows the rule stops. This review followed the coordinator's prompt and read the entry's text, which is the only text with a required property. `drag:DRF-57`'s #289 is the only other open issue with an address and a `tier:` label.
- **Required property.** A frozen entry's issue that has a `tier:` label has its contract in its body as a revision, or it has no `tier:` label. Only the architect writes the label and the body.

### `reviewer-2`: the unit has no report on its branch (tier C)

- **Finding.** The unit's account is in the pull request's description only: the sheets' difference, the row's failure with the selector reverted, and the Chromium runs. `git diff --stat 614c22266 098b05b22` shows `utils.ts` and the spec file.
- **Why it is a problem.** The [handoff](../../../.agents/docs/handoff.md#record-the-handoff) puts substantive results in a `.plan/` record, with the head, `verify`'s state and the witnesses' results.
- **Required property.** The unit's report is on its branch, with its head, `verify`'s state on it and its witnesses' results.
