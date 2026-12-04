# Recheck: PR #477 at `54bd02f07`, review-1 to review-5

_Committed by the architect on 2026-12-04, after #477 merged, from the coordinator's scratch record `477-recheck-B.md`, unchanged below this note. Where the text says that it isn't committed, or names that path, this file is that record. The feature proof is [`feature-proof-claude.md`](feature-proof-claude.md) and the recheck [`recheck-claude.md`](recheck-claude.md)._

**Reviewer, 2026-12-03.** Files read at `54bd02f07`, in slot d, detached; no branch moved. #473 read at r2 through `.scripts/finding.ts`, and the plan's _Rulings on the feature proof_ and _The remediation_ at `a1b6c0e55`. The prior proof is `/workspaces/material-x/.coordinator/477-review-B.md`, at `feb8e4540`. Not committed: the coordinator asked for a scratchpad record.

## Verdict

**The five findings are resolved in Chromium, Firefox and WebKit.** Every required property of #473 r2 and of the rulings holds at the head, in my runs and in my probe. Each remediation mutation fails the same rows in all three engines. The one exception is the pressed-selector mutation in WebKit, and the rows' comment and #473 r2 property 4 give the reason for it. One new finding, recheck-1, tier C, goes to the architect. It doesn't block acceptance.

**The `verify` gate isn't met yet** (run 47190505756):

- `chromium`: success, including SB-V1;
- `firefox`: in progress;
- `webkit`: concluded `cancelled` at 20:06:57Z, although every step succeeded. Its log shows `Test Files 175 passed | 1 skipped`, `Tests 6270 passed | 7 expected fail | 301 skipped`. The affected files pass in that log, but a `cancelled` conclusion doesn't satisfy `repo:RD-15`, so a passing run on the head is still needed.

## Scope

**Covered:**

- review-1 to review-5, against #473 r2 and the rulings.
- The implementer's four witnesses, plus SB-D3 against the new tolerance, and one mutation of my own, each in the three engines.
- A probe of both shapes at every size: at rest, hovered, keyboard-focused, pressed, held off the button, released, and open, with the open state also hovered, pressed and held.
- SB-V1.

**Not covered:**

- I didn't take a new size reading. The implementer's +21 B for split-button and +59 B for complete stand as reported.
- Keyboard press and touch.
- The full suite, which CI runs.
- Firefox's unmutated pass on the head, which waits for CI. Every local Firefox mutation run below passed all rows apart from those the mutation targets, offset rows included.

## Runs

- **Chromium, unmutated:** the 10 affected files (the spec file, `split-button.browser`, `button-group-rtl.spec`, `button-group-focus.spec`, `button-group-target`, `outline-width.spec`, `axe`, `icon`, `traits-baseline` and `visual-contracts.node`) pass, 519 of 519. Before the run I rebuilt slot d with `just build`, because its built outputs were stale after #469.

**Mutations.** Each run covers the spec file and `button-group-rtl.spec`, 185 rows, one engine at a time, with the sources restored after each.

| Mutation | Chromium | Firefox | WebKit | Implementer (Chromium) |
| --- | --- | --- | --- | --- |
| Square pressed rule removed (as at `feb8e4540`) | 10 | 10 | 10 | 10 |
| Both pressed outer-corner rules removed | 28 | 28 | 28 | 20 (spec file only) |
| Pressed selector removed from `createPartRenderer` | 20 | 20 | **0** | 20 |
| Disabled exclusion removed | 2 | 2 | 2 | 2 |
| SB-D3 removed (no offset) | 10 | 10 | 10 | 10 per engine (report: 30 rows across the three) |
| _Reviewer:_ open rule placed before the square pressed rule | **0** | **0** | **0** | — |

- In each mutation, the failing rows' names are identical across the engines, apart from pressedSelector in WebKit.
- **Square pressed rule removed:** the 10 failures are SB-T7's pressed rows, on their first reading (line 485).
- **Both pressed outer-corner rules removed:** 10 SB-T5 pressed rows, 10 SB-T7 pressed rows, and the 8 RTL rows _"should have its outer corners at the outer side while pressed"_. This matches the plan's witness, and the implementer's 20 counts only the spec file.
- **Pressed selector removed:** every SB-T5 and SB-T7 pressed row fails on its second reading (lines 384 and 486), in Chromium and Firefox. In WebKit, none fails.
- **Disabled exclusion removed:** both SB-T6 rows fail on the corners, after their `:hover` check passes (line 436).
- **SB-D3 removed:** every closed offset row fails, so the 1/60px tolerance still catches a 1px error.

**WebKit's result against the rows' comment:** consistent. In my probe, a press held with the pointer 16px below the split button leaves the part matching `:active` and `:hover` in WebKit at every size and in both shapes. In Chromium and Firefox it matches `:active` and not `:hover`. The `expectHeldPress` comment and #473 r2 property 4 state exactly this: an engine that keeps a pressed element hovered reads the same either way, because the store's hovered and pressed sizes are equal.

## Probe

The probe is `zz-recheck-probe.browser.test.ts`, compared by `check-probe.ts`. In each engine it took 300 part readings, covering both shapes at the five sizes.

- **Round and square, every size, all three engines:** no mismatch against #473 r2.
  - At rest, each part has the resting inner corners. The outer corners are half the height for round, and `button.size.<size>` `container.shape.square` for square (12, 12, 16, 28 and 28px).
  - Hovered and keyboard-focused parts take the hovered inner corners and keep their resting outer corners, in both shapes.
  - Pressed parts, read in place and again held off the button, take the pressed inner corners and keep their resting outer corners, in both shapes.
  - In every state, the other part keeps its resting corners.
  - The open trailing part is a pill at rest, hovered, pressed and held, in both shapes. The leading part keeps its resting corners, and takes the pressed inner corners when pressed while the split button is open.
- **WebKit only, observation:** after a press released off the button, with the pointer moved away, the leading part still matches `:hover`. So it keeps the hovered inner corners; `zz-release-probe` read this. Chromium and Firefox drop `:hover`. The component follows `:hover` correctly, so this is the engine's hover tracking under Playwright, and no row is affected, since each row builds a fresh fixture.

## SB-V1

SB-V1 is unaffected. It's the only visual test that renders a split button, and it draws round parts, closed and open, never pressed. The remediation adds only a `:state(square):active` rule and comments. In CI's `chromium` job on `54bd02f07`, `split-button.visual.browser.test.ts` passes against the baseline from #479. No `record-baselines` is needed.

## Prior findings

- **review-1, resolved.** The offset rows compare within 1/60px. They pass in Chromium, Firefox and WebKit locally, and in CI's `chromium` and `webkit` logs. SB-D3 removed still fails all 10 closed offset rows in each engine.
- **review-2, resolved, per #473 r2 properties 1, 4 and 5 and the ruling.** A pressed or held square part keeps `container.shape.square` in the three engines. SB-T7 has 25 rows, and the square pressed rule's mutation fails its 10 pressed rows in each engine.
- **review-3, resolved, per property 6.** SB-T6 restores pointer events through `::part`, confirms `:hover`, and fails without the exclusion in the three engines.
- **review-4, resolved, per property 4 and the ruling.** The second reading catches the pressed selector's removal in Chromium and Firefox. WebKit doesn't, for the reason the rows' comment gives.
- **review-5, resolved.** #473 r2 property 5 now says that every row fails before the repair, on the leading part. This was a wording change, and I didn't rerun the before-state.

## Findings

### recheck-1 — tier C — the open-over-pressed order for a square split button has no witness

- **Observed:** moving `:host(:state(open)) mx-icon-button` before `mx-button:state(square):active, mx-icon-button:state(square):active` fails no row, in Chromium, Firefox or WebKit. The two rules have equal specificity, and the remediation's comment on the open rule names that order as the mechanism. The head renders correctly: in my probe, an open square trailing part, pressed or held, is a pill in the three engines.
- **Requirement:** the plan's SB-D4 says an open split button's trailing part stays a pill, "hovered, focused or pressed, in either shape", and that open wins over pressed. #473 r2 property 5 says only "hovered or not", so no property and no row reads a pressed, open, square trailing part. Before the remediation, both rules gave full corners, so their order didn't matter. `test-architecture.md` says a surviving mutation is reported.
- **Consequence:** none at the head. A reorder or a specificity change would give a square trailing part square outer corners while a press on the open split button is held, and nothing would catch it.
- **Routing:** the architect: whether property 5 covers a pressed open trailing part, and so whether a row is owed.

## Evidence files, in `/tmp/claude-1000/s/610712386307/scratchpad`

| File | What it holds |
| --- | --- |
| `runs/chromium-unmutated.txt` | The Chromium run of the affected files |
| `mutate.ts`, `run-mutations.sh`, `runs/mut-summary.txt`, `runs/mut/<mutation>-<engine>.{txt,names}` | The mutations and their failing rows |
| `zz-recheck-probe.browser.test.ts`, `check-probe.ts`, `runs/probe/{chromium,firefox,webkit}.txt` | The probe and its readings |
| `zz-release-probe.browser.test.ts`, `runs/probe/release-<engine>.txt` | WebKit's `:hover` after a release |
| `runs/ci-webkit.log` | CI's `webkit` job log for run 47190505756 |

---

# Recheck-2: PR #477 at `6b4d08b0c`, recheck-1

**Reviewer, 2026-12-03.** Files read at `6b4d08b0c`, in slot d, detached. #473 read at r3, and the plan's _Ruling on the recheck_ at `b62033a32`. Not committed.

## Verdict

**recheck-1 is resolved in Chromium, Firefox and WebKit.** The `verify` gate isn't met yet: run 47194172561 on `6b4d08b0c` is in progress.

## Checks

- **Changes since `54bd02f07`:** `b62033a32` and `6b4d08b0c`. They touch the plan, the report and `split-button.spec.browser.test.ts` only, with no change under `packages/material-x/src`, `packages/tproc` or `packages/core`.
- **The rows against #473 r3 property 5 and the ruling:** there are 10 rows, one per size in _mx-split-button corners_ and in _mx-split-button square corners_. Each row:
  - opens the split button;
  - presses the trailing part with real pointer input and holds the press;
  - checks that the part matches `:active` and that the split button is still `open`;
  - compares both parts' radii: the trailing part's four corners with half its height, and the leading part's with its resting corners in its shape (for square, `squareOuter()`);
  - releases the press in `finally`.

  This matches the ruling's steps exactly.

- **Chromium, unmutated:** the spec file and `button-group-rtl.spec` pass, 195 of 195.
- **Witness: the open rule placed before the `:state(square):active` rule.** It fails the same 5 rows in each engine, the square rows _"should keep an open trailing part a pill while it is pressed"_ at the five sizes, on the trailing part's outer corners, for example `[16, 12, 12, 16]` against `[16, 16, 16, 16]`.

  | Chromium | Firefox | WebKit |
  | -------- | ------- | ------ |
  | 5        | 5       | 5      |

  The round rows pass under it, as the ruling says, because both rules give a round part full corners.

## verify

- **`6b4d08b0c`, run 47194172561:** in progress. Its `firefox`, `chromium` and `webkit` jobs are running.
- **`54bd02f07`, run 47190505756:** concluded `cancelled`. Its `firefox` and `chromium` jobs passed, and its `webkit` job is `cancelled` although every step succeeded. That run is superseded by the new head.

Evidence: `runs/r2-chromium-unmutated.txt`, and `runs/r2/openBeforeSquare-<engine>.{txt,names}`.
