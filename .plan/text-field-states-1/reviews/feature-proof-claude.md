# The text field's states — feature proof

**Read at `material-x/text-field-states-1` `7d8f06a56`,** the head of #432, by the reviewer in slot g, on the coordinator's request. **Subject:** the [plan](../text-field-states-plan.md), approved by the owner, with its readings; the [report](../text-field-states-report.md) and its checks. **Contracts:** `repo:RF-97` (#162), `repo:RF-98` (#163), `repo:RF-99` (#164) and `repo:RF-100` (#165) at revision 0, read with `.scripts/entry.sh`, whose issues have no `tier:` label; #326 r1 and #426 r0, read with `.scripts/finding.ts`; `repo:RD-90` property 1 at `432fd08c2` as the owner's ruling, with #426's Q1 answered (a), the 3px thickness token. **CI:** `verify` [46894732675](https://github.com/ausginer/material-x/actions/runs/46894732675) on `7d8f06a56`.

**Verdict: not accepted.** One finding of this unit, proof-1, is tier A: #165 changes what a field in error draws while it is both hovered and focused, which `RF-100` forbids. The other five repairs meet their contracts in the three engines. All eight mutations behave as expected in each engine. The four choices left to the reviewer are accepted.

## Findings

| Id | Tier | Claim | Owner |
| --- | --- | --- | --- |
| proof-1 | A | #165 changes the colours of a field in error while it is hovered and focused, in all twelve such cases | implementer |
| proof-2 | A, pre-existing | A hovered, focused outlined text field draws its label in the hover colour, not the focus colour | architect, to register |
| proof-3 | C | The select's `SPECIAL_FIELD_TOKENS` comment now says something false, and its entry renders a property nothing reads | architect, with #418 or #419 |

### proof-1 — #165 changes the drawing of a field in error that is hovered and focused

- **Current behaviour:** in a field in error that is both hovered and focused, the label, the trailing icon and the active indicator or outline are drawn in `on-error-container`, `#93000A`. Before #165 they were drawn in `error`, `#BA1A1A`. This happens in all twelve such cases: `mx-text-field`, `mx-multiline-text-field` and `mx-select`, filled and outlined, empty and populated. The colours are the same in Chromium, Firefox and WebKit.
- **Contract:** `RF-100`'s required property: _"The rendered stylesheet doesn't change in any value."_ The report says that _"no computed value changes, as `RF-100` requires"_, and the pull request says _"No computed value changes"_.
- **Why it is a problem:**
  - A focused field in error changes colour when the pointer passes over it. Before #165 it did not.
  - Without error, a hovered and focused field draws the focus colours: the label and indicator are `primary` (E, filled and select). In error, the hover colours now win over the focus colours.
  - No row reads a hovered, focused field, so the witnesses and the mutations can't see the change.
- **Evidence** ([`checks/feature-proof-dumps.txt`](checks/feature-proof-dumps.txt)): a probe records each field's private properties and drawn colours in 144 cases (3 elements, 2 variants, empty and populated, 12 states).
  - **A:** `849fa8fde` against `c745267ce`, with each commit's `src` tree. 12 cases differ, all _error hover focus_.
  - **B:** #165's mutation applied at the head, against the head. The same 12 cases differ, and nothing else.
  - **E:** the head in the three engines.
  - [`checks/feature-proof-checks.txt`](checks/feature-proof-checks.txt) §5 shows the cause in the rendered token blocks. #165 empties the `:host(:state(error):focus-within)` blocks of the filled select and the outlined select: label, trailing icon, supporting text and indicator or outline. The text field's blocks lose the same declarations.
  - The report reasons that an earlier block matching the same state gives the same value. That holds for `error.default`. But `error.hover`'s block also comes before `error.focus`'s, gives other values, and matches when the field is hovered as well.
- **Required property:** `RF-100`'s, unchanged. In every combination of the field's states, `error`, hover, focus and disabled included, the field draws what it drew before #165. The rows must observe this for the combinations where the error blocks overlap.

### proof-2 — a hovered, focused outlined text field draws its label in the hover colour

- **Current behaviour:** a hovered, focused outlined `mx-text-field` or `mx-multiline-text-field`, empty or populated, draws its label in `on-surface`, the outlined hover colour. The filled field, the filled select and the outlined select draw `primary`, the focus colour.
- **Cause, by reading the head's blocks** (checks §5): `:host(:state(outlined):hover)` sets the label colour and has the higher specificity, (0,3,0). The outlined focus block sets no label colour, because its value equals what the filled package's `focus` gives. So the filled `:host(:focus-within)`, at (0,2,0), loses.
- **Not this unit's doing:** the same at `849fa8fde` (dumps F). No contract of the unit names combined states.
- **Why it is a problem:** the focus colour, which shows where input goes, gives way to the hover colour on one variant only.
- **Required property:** for the architect to state. Which state's tokens a field draws when several of its states apply, here hover with focus, so that each variant and each element follows one rule. proof-1 is the same question for the error states, but `RF-100` already answers it there.

### proof-3 — the select's placeholder entry now says something false

- **Current behaviour:** `src/select/styles/default/tokens.ts` explains its `input-text.placeholder.color` entry as _"The label at rest, which the text field draws in its placeholder's color."_ Since #164 the text field draws the resting label in `--_label-text-color`, and nothing reads `--_input-text-placeholder-color`. The entry still renders it.
- **Why it is C:** nothing a consumer sees changes. The plan keeps the entry so that `material-x/menu-1` and this unit share no file (_The select_, _Not in scope_). This finding only records that the comment is now false.
- **Required property:** the select's token packages render no property that nothing reads, and their comments describe the text field as it is. It is for the unit that next changes `src/select/styles/`, #418 or #419.

## The contracts, property by property

| Contract | Property | Result | Evidence |
| --- | --- | --- | --- |
| `RF-97` (#162) | The populated label's line box is centred padding + half the populated line height below the top, in each engine. The scale stays | Met. The centre moves from 15px to 16px in the 48 filled populated or focused cases, the select's included. The scale is 0.75. #160's row is plain and passes in the three engines. Its mutation fails 2 rows in each | dumps D; CI §1; mutations |
| `RF-98` (#163) | A hovered, enabled filled field draws the layer over the container, in error too. Disabled draws none | Met. Painted 208,212,196 (WebKit 197), where the computed value is 208.1, 212.1, 196.6, in each engine, for the text field, the multiline field and the filled select. A disabled field: 246 (the container alone). An outlined field: none | checks §6; mutations |
| `RF-99` (#164) | An empty field's resting label takes each state's `label-text.color` | Met. The 10 rows fail when reverted, in each engine | mutations; dumps D |
| `RF-100` (#165) | `error.hover` and `error.focus` include `hover`'s and `focus`'s tokens, and the error's win. The rendered values don't change | The oracle: met. The rendered values: **not met** (proof-1) | dumps A, B |
| #326 r1, property 1 | A disabled field in error draws every part as when only disabled | Met. The 44 rows fail when reverted, in each engine. With #326 reverted, only the 24 disabled-and-in-error cases change | mutations; dumps C |
| #326 r1, property 2 | It keeps `:state(error)` | Met, with the row | CI §1 |
| #426 r0, property 1 | A focused filled field, in error or not, draws `focus.active-indicator.thickness`, 3px | Met. The border goes from 2px to 3px in the 16 focused filled text field cases. The 4 rows fail when reverted, in each engine | dumps D; mutations |
| #426 r0, property 2 | The focused filled select keeps its set's 2px height | Met. No select case changes width. The select's row fails when its token is cut off, in each engine | dumps D; mutations |

## The implementer's choices

- **#163's layer is `.notched-outline`'s `background-image`.** Accepted.
  - It has the container's area and corners, and it paints under the content and under the border, which is the active indicator.
  - The colours read from the screen match the computed values in the three engines (checks §6).
  - At rest, the text field's image is a transparent gradient. The filled select at rest computes `none`, because its `--_state-layer-color` is set only while hovered. Both draw nothing (dumps D).
- **#326's `:not(:disabled)` on the error blocks.** Accepted.
  - It makes each error block more specific by one class, so it could override other blocks too.
  - In 144 cases, reverting it changes only the 24 that are disabled and in error (dumps C).
- **#426's focus token appended in the filled package.** Accepted.
  - Only the filled text field's focus block changes (checks §5, `7c762945a` → `86c305566`).
  - The outlined text field now computes `--_active-indicator-thickness: 3px` while focused, but its outline is drawn at `outline.width`, so nothing it draws changes (dumps D).
- **#165 goes further than the plan.** `error.hover` and `error.focus` now extend their plain state and `error.default`.
  - The oracle meets `RF-100`'s first sentence.
  - That structure is also what drops the error focus blocks' declarations (proof-1).

## The implementer's claims

| Claim | Result |
| --- | --- |
| Each step's rows fail before and pass after | Not repeated commit by commit. At the head, each repair reverted fails its rows in the three engines, with the same rows in each |
| 8 mutations as expected | Confirmed in Chromium, Firefox and WebKit: 412 rows unmutated, none failed, the same counts and rows in each ([mutations](checks/feature-proof-mutations.md)) |
| The whole material-x suite passes in Chromium | CI's chromium job: 6623 rows passed. Only the two select visual rows failed, and their new baselines are PR #433. I didn't run the suite. The four affected files pass locally: 582 rows, 1 skipped |
| Size: text field +24 B, select +31 B, others −28 to +23 B | Confirmed. My reading at the head equals `checks/size-head.json` in all 40 rows (checks §7) |
| No computed value changes with #165 | **Not confirmed** (proof-1) |

## CI and the baselines

- **`verify` 46894732675 on `7d8f06a56` failed.**
  - **chromium:** only the two filled select visual rows failed, against the baselines that #162 moves.
  - **webkit:** passed.
  - **firefox:** passed the four affected files (583 rows, 1 skipped), then hit its 20-minute timeout. Its browser's system packages missed the cache and took 7.8 minutes, so the run never reached its summary. That failure isn't one of the affected files, and this review names it here.
- **Baselines, PR #433, `4df227657`:** two images, `select-filled` and `select-filled-open`.
  - Only the populated labels' pixels differ, each exactly 1px lower: ink rows 18–26 become 19–27, and the centroid moves +1.00 (checks §2).
  - That is #162's move, as the plan expects. I find no other change.
  - #433's `verify`, 46895024118, is `action_required`.

## Scope and limits

- **Covered:**
  - the source diff and the rows;
  - the rendered token blocks at each commit;
  - the dump probe: Chromium at five trees (`849fa8fde`, `c745267ce`, the head, and the head with #165 or #326 reverted), and the head in Firefox and WebKit;
  - the painted probe in the three engines;
  - the mutations in the three engines;
  - the affected files in Chromium;
  - CI's jobs;
  - the baselines;
  - size.
- **Not covered:**
  - the whole suite locally;
  - each step's witness at its own commit;
  - the visual rows, which are CI's.
- **The state layer rows read the computed `background-image`,** not the painted colour that `RF-98` asks rows to read. In every case the probe reads, the painted colour agrees with the computed one, so this report raises no finding on it.
- **Other sessions:** slots b and c ran browser tests while my Chromium and Firefox runs and probes ran (checks §3, §4). No finding depends on timing.
- **The container restarted during the review.** The mutation that was applied when it went down was reverted with `git checkout`, and every run made after the restart is the one recorded here.
- **Files:**
  - [`checks/feature-proof-checks.txt`](checks/feature-proof-checks.txt)
  - [`checks/feature-proof-dumps.txt`](checks/feature-proof-dumps.txt)
  - [`checks/feature-proof-mutations.md`](checks/feature-proof-mutations.md)
  - [`checks/select-filled-baseline-diff.png`](checks/select-filled-baseline-diff.png)
  - `probes/`, as `.txt`.

**Next:** proof-1 to the implementer. proof-2 and proof-3 to the architect.
