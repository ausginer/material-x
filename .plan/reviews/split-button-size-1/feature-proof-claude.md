# Feature proof: PR #477, the split button's sizes, chevron and corners

_Committed by the architect on 2026-12-04, after #477 merged, from the coordinator's scratch record `477-review-B.md`, unchanged below this note. Where the text says that it isn't committed, or names that path, this file is that record. The feature proof is [`feature-proof-claude.md`](feature-proof-claude.md) and the recheck [`recheck-claude.md`](recheck-claude.md)._

**Reviewer, 2026-12-03.** Files read at `feb8e4540`, in slot c's worktree, detached. The plan was read at `540dd608a`, and #471 r1 and #473 r1 were read through `.scripts/finding.ts`. Not committed: the coordinator asked for a scratchpad record.

**The head moved during the review.** PR #477's head is now `e10efafbf`, a merge of `origin/main` that brings in #469 (the theme) and #467 (`button/styles/default/main.styles.css`: the height cap reads `--md-button-container-height`), and it carries `record-baselines`. That source change doesn't touch this unit's mechanisms, but this review covers `feb8e4540` only. `verify` on `e10efafbf` hadn't started when this was written.

## Verdict

**Not ready to accept.** At every size, in Chromium, Firefox and WebKit, the split button renders Material's paddings, chevron size, chevron offset, trailing width and corners, at rest, hovered, keyboard-focused, pressed and open. Each mechanism's mutation fails the same rows in the three engines. Two things stop acceptance:

- three rows fail in Firefox, locally and in CI (review-1);
- a square split button gains pill outer corners when pressed, a case that the contract doesn't decide (review-2).

Three further findings concern witnesses and the contract's wording.

## Scope

**Covered:**

- #471 r1 properties 1 to 4 and #473 r1 properties 1 to 6, against the rows and against my own probe, in the three engines.
- The implementer's six mutations, repeated in the three engines, and five of my own.
- Deviations 1 to 4.
- Material's _Measurements_ (`specs-8`, `specs-9`) and _States_ (`specs-6`, `specs-7`) figures, read in the spec copy at release `2026-11-19_06-20-01`.
- The size reading.
- The PR's closing references and session links.
- `verify` run 47176815305 on `feb8e4540`.

**Not covered:**

- SB-V1's rendering. Visual is CI's, and its baseline waits for #469.
- The chevron's padding transition while it opens. Fixtures turn transitions off, and no property states its timing.
- Keyboard press (Space or Enter) and touch.
- An open trailing part with keyboard focus. The plan says open wins, and no property or row reads it.
- `e10efafbf`.

## CI: `verify` on `feb8e4540`, run 47176815305 — failed

| Job | Result | Failures |
| --- | --- | --- |
| `firefox` | failure | Exactly the three rows of review-1 in `tests/button/split-button.spec.browser.test.ts`. The other affected files pass. |
| `chromium` | failure | Only `split-button.visual.browser.test.ts`'s `split-button-sizes.png`, which has no reference. The plan expects this until the baseline is recorded after #469. |
| `webkit` | success | — |

## Local runs, unmutated

One engine at a time, with nothing else running.

| Engine | Files | Result |
| --- | --- | --- |
| Chromium | 10 affected files: the new spec file, `split-button.browser`, `button-group-rtl.spec`, `button-group-focus.spec`, `button-group-target`, `outline-width.spec`, `axe`, `icon`, `traits-baseline` and `visual-contracts.node` | 494 pass |
| Firefox | The 9 browser files | 3 fail, 355 pass, 122 skipped. The failures are review-1, the same in three runs. |
| WebKit | The 9 browser files | 358 pass, 122 skipped |

## Mutations

Each run covers `split-button.spec.browser.test.ts` and `button-group-rtl.spec.browser.test.ts`, 160 rows, in each engine one at a time. The sources are restored after each run, and slot c is clean afterwards. Firefox's column includes review-1's three rows whenever they don't already fail. **No mutation is caught in one engine and missed in another:** failing row names are identical across the engines, apart from those three Firefox rows.

| Mutation | Chromium | Firefox | WebKit | Implementer (Chromium) |
| --- | --- | --- | --- | --- |
| SB-D1 removed (`size` → `switchState`) | 50 | 50 | 50 | 50 |
| SB-D2 reverted to `--md-icon-size` | 15 | 15+3 | 15 | 15 |
| SB-D3 removed (the tokens' paddings) | 10 | 10+1 | 10 | 10 |
| SB-D1 and SB-D2 removed | 56 | 56 | 56 | 56 |
| SB-D4 removed (`540dd608a`'s host rendering and old pressed/open rules) | 55 | 55+3 | 55 | 55 |
| Disabled exclusion removed | **0** | 0+3 | **0** | none |
| _Reviewer:_ hovered selector removed | 10 (the hover rows) | 10+3 | 10 | — |
| _Reviewer:_ focus selector removed | 10 (the focus rows) | 10+3 | 10 | — |
| _Reviewer:_ pressed selector removed | **0** | 0+3 | **0** | — |
| _Reviewer:_ `mx-button:active, mx-icon-button:active` full shape removed | 18 (10 pressed rows, 8 RTL) | 18+3 | 18 | — |
| _Reviewer:_ open pill rule removed | 14 (10 open rows, 4 RTL) | 14+3 | 14 | — |

SB-D4's 55 break down as:

- 45 resting, hovered, focused, pressed and open rows;
- both SB-T6 rows, which fail on the resting corners and not on hover;
- the RTL "while pressed" row, in four directions for each of the two parts.

## The reviewer's probe

The probe is `zz-review-probe.browser.test.ts` in the scratchpad. It was copied into `tests/button`, run in each engine, and deleted. It parks the pointer at (1, 1) between readings, so a focus reading isn't also a hover. `check-probe.ts` compares its readings with the literals of Material's redline and the store.

**At `feb8e4540`, in the three engines, every reading matches Material at every size,** within 0.01px. Firefox's offsets differ from the integer values by up to 1/65536 px.

| Size | Height | Leading pad | Closed trailing pad | Open trailing pad | Chevron | Width | Offset closed / open | Inner corners: rest / hover, focus / pressed | Outer corners |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| xsmall | 32 | 12/10 | 12/14 | 13/13 | 22 | 48 | 1 / 0 | 4 / 8 / 8 | 16 |
| small | 40 | 16/12 | 12/14 | 13/13 | 22 | 48 | 1 / 0 | 4 / 12 / 12 | 20 |
| medium | 56 | 24/24 | 13/17 | 15/15 | 26 | 56 | 2 / 0 | 4 / 12 / 12 | 28 |
| large | 96 | 48/48 | 26/32 | 29/29 | 38 | 96 | 3 / 0 | 8 / 20 / 20 | 48 |
| xlarge | 136 | 64/64 | 37/49 | 43/43 | 50 | 136 | 6 / 0 | 12 / 20 / 20 | 68 |

Other readings:

- The other part keeps its resting corners in each state. The offset is the same in RTL.
- An open trailing part is a pill at rest, hovered and pressed.
- Keyboard focus matches `:focus-visible` and sets the group's `focus-visible` state.
- A part that a pointer click focused, with the pointer parked, has its resting corners: pointer focus doesn't take the focused shape.

## Findings, ranked

### review-1 — tier B — three SB-T2 rows fail in Firefox on sub-pixel geometry

- **Observed:** in `split-button.spec.browser.test.ts`, three rows compare the chevron's offset with `toBe`:
  - _large > should offset the closed chevron toward the leading part in rtl_: 2.99993896484375, expected 3;
  - _xlarge > … in ltr_: 5.9999847412109375, expected 6;
  - _xlarge > should centre the open chevron_: −0.0000152587890625, expected 0.
- **Evidence:** deterministic in three local Firefox runs, and the same three rows fail in CI's `firefox` job on `feb8e4540`.
- **Requirement:** the rows pass in the three engines (`repo:RD-62`), and `verify` passes before acceptance (`repo:RD-15`). `test-architecture.md`, _Prefer exact assertions_, allows a tolerance for sub-pixel geometry, a documented browser boundary, as long as it can't hide a one-pixel error.
- **Consequence:** the rendering is right (review's probe). The rows are an unsound instrument in Firefox, and `verify` fails.
- **Routing:** the implementer.

### review-2 — tier A — a pressed square split button takes pill outer corners

- **Observed:** a `shape="square"` split button at the default size has outer corners of 12px at rest. While a part is pressed, its outer corners are 20px, which is full, in the three engines. At `48d1729c0`, a pressed leading part took the button's pressed shape. The implementation follows SB-D4's _full outer corners on a pressed part_ literally.
- **Material:** gives the split button no square shape. `md.comp.split-button.<size>.container.shape` is `corner.full` at every size, and the page shows round split buttons only. Its figures (`specs-6`, `specs-7`) keep a pressed part's outer corners unchanged from rest. So its guidance doesn't cover a square split button, and the only intent it shows is that pressing doesn't change the outer corners. A square part that becomes a pill on press goes against that intent.
- **The contract is silent:** #473 r1's properties 1 and 4 state the outer corners as half the part's height, regardless of `shape`. A square split button at rest already contradicts property 1's wording, which no row reads. `mx-split-button`'s JSDoc documents `shape: "round"|"square"`.
- **Requirement:** a decided outer corner for a square split button, at rest and pressed. That is a contract and public-surface call.
- **Rows:** yes, once decided. A row for a square split button pressed, and at rest.
- **Routing:** the architect.

### review-3 — tier B — SB-T6 can't fail, and #473 property 6's witness sentence is false; a working witness exists

- **Observed:** removing `:where(:not(:state(disabled)))` from the hovered selector fails no row in any engine. In the default page, a disabled part's `.host` has `pointer-events: none`, so the part never matches `:hover`. The implementer's deviation 1 is confirmed.
- **The exclusion still matters to a consumer:**
  - Both parts match `:state(disabled)`.
  - With the page giving the parts pointer events back through `mx-split-button::part(leading-impl), ::part(trailing-impl) { pointer-events: auto }`, a hovered disabled part matches `:hover`.
  - At the head, the part keeps its resting corners, 4px.
  - With the exclusion removed, its inner corners become the hovered 12px.
  - Same in Chromium, Firefox and WebKit.
- **Requirement:** #473 r1 property 6's witness: _the row fails when the hover rule doesn't exclude a disabled split button_. That holds only for a row that gives the parts pointer events. The parts are documented `@csspart`s.
- **Routing:** the architect, for property 6's witness. The implementer's report already routes it.

### review-4 — tier B — the pressed declaration has no witness

- **Observed:** removing SB-D4's pressed selector, `:host(…) :is(mx-button, mx-icon-button):active`, fails no row in any engine. Material's `inner-corner.hovered` and `inner-corner.pressed` sizes are equal at every size. A pointer press also hovers the part, so the hovered rule gives the same value.
- **Consumer-observable:** at large, a press that is held while the pointer drags off the part leaves it `:active` and not `:hover`. At the head, its inner corners are 20px. Without the pressed selector, they are the resting 8px. This holds in Chromium and Firefox. WebKit keeps `:hover` on the pressed part while the pointer is outside, so it reads 20px either way.
- **Requirement:**
  - #473 r1 property 4 requires the pressed corners while pressed. Its witness, "presses the part … before the repair, every row fails", is met only by removing all of SB-D4.
  - `test-architecture.md`, _Engines in development and in review_: a surviving mutation is reported. A row that catches it in some engines and not others needs the row or the contract to say why.
- **Routing:** the architect, because a row that would catch it does so in two engines only.

### review-5 — tier C — #473 property 5's "before the repair, every row passes" is false

- **Observed:** the open rows fail without SB-D4, as the implementer's deviation 2 says. Each open row also reads the leading part's resting corners, which the property requires. Without SB-D4, those are the connected group's: 8px at small, against Material's 4px.
- **The implementation is right, and the row is stronger than the contract predicted.** Only the contract's before-state sentence is wrong.
- **Routing:** the architect, as wording.

## Rulings on the implementer's deviations

1. **SB-T6's witness can't fail:** a finding, review-3. The row passes for two reasons: the parts' `pointer-events: none`, and the exclusion. The exclusion is observable once a page restores pointer events through the documented parts, and a witness built that way fails in the three engines.
2. **SB-T5's open rows fail without SB-D4:** acceptable. The rows read what #473 property 5 requires. Only the contract's prediction is wrong, review-5.
3. **`--md-button-group-inner-corner-size` overrides hovered and focused inner corners:** acceptable, and no row is needed.
   - With 2px set on the split button, in the three engines, the part reads 2px at rest and hovered, and 12px pressed. The pressed part keeps its own corners, through the group's `::slotted(:active)`.
   - A hovered part under the override reads what it read at `48d1729c0`, where the split button had no hover morph at all, so nothing regresses.
   - The property is the connected group's. Its JSDoc says _at rest … a selected or pressed button keeps its own corners_. `mx-split-button` doesn't document it, and the plan puts it out of scope.
   - Material has no guidance on a library override.
   - _Observation only:_ on a split button, "at rest" now covers hovered and focused. Whether the group's override belongs to the split button's surface at all is the architect's to decide, if they want to.
4. **A pressed square split button gets full outer corners:** a finding, review-2. Material has no square split button. Its intent is that pressing doesn't change the outer corners, and the contract doesn't decide the square case. It needs rows once the architect rules.

## Other checks

- **Size:** `just size-reading` at `540dd608a` and `feb8e4540`. `button/split-button` goes from 7849 to 8001 (+152), and `complete` from 39210 to 39235 (+25). This matches the report exactly, including the rows that this unit doesn't import: text-field +54, and button rows −6 to +11.
- **Closing references:** the PR's `closingIssuesReferences` are #143, #471 and #473, from `Closes #471`, `Closes #473` and `Closes #143` in the body.
  - #143 (`repo:RF-89`) asks for checks of the split button's sizes, spacing, trailing icon and inner-corner change, which SB-T1 to SB-T5 give per size.
  - The coverage map's entry for the split button names the same list.
  - No new row reads `container.height` or `between-space` per size. The inner buttons draw those, and neither #143 nor the map names them.
- **Session links:** none.
  - The PR body, its two comments and reviews, and the messages of `540dd608a`, `feb8e4540` and the merge `e10efafbf` carry no `Claude-Session:` trailer and no `claude.ai/code` URL.
  - The commits carry `Co-Authored-By:` only.
- **The plan's stopping boundary:**
  - Reading 8's rows pass in Chromium and WebKit, and in Firefox, where the only failures are review-1's.
  - No row has an engine condition.
  - Focus is told from pointer focus without changing the group or the parts.

## Evidence files, in the scratchpad

| File | What it holds |
| --- | --- |
| `runs/{chromium,firefox,webkit}-unmutated.txt`, `runs/firefox-spec-rerun{2,3}.txt` | Unmutated runs |
| `runs/mut-summary.txt`, `runs/mut/<mutation>-<engine>.txt`, `runs/n-<mutation>-<engine>` | Mutation runs and their failing row names |
| `mutate.ts`, `run-mutations.sh` | The mutations, applied and run |
| `zz-review-probe.browser.test.ts`, `check-probe.ts`, `runs/probe/<variant>-<engine>.json` | The probe, at the head and under two mutations |
| `size-base.json`, `size-head.json` | Size readings |
| `split-css.txt` | The compiled split-button sheet at the head |
