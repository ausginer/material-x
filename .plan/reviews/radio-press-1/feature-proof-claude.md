# PR #367, `mx-radio`'s press wave (#339): feature proof

**Files were read at:** `dcc646180`, the head of `material-x/radio-press-1` and of PR #367, detached in slot h. **Diff reviewed:** `origin/main...dcc646180`, all of it.

**Governing record:** #339 at revision 1 (`repo:RF-158`), read with `node .scripts/finding.ts 339 r1`. No decision is named. Mx Architect B's [ruling](https://github.com/ausginer/material-x/issues/339#issuecomment-7258082308) is the reason for property 3, and it is in the body at revision 1. The checkbox's mechanism comes from #338 (`repo:RF-157`). The rows follow the `test-visual-contract` skill.

**Lens:** feature proof. Every claim comes from my own reading or from a run I made.

- **Runs:** in [`checks/`](checks/).
- **Scripts:** in [`probes/`](probes/). The probe files sat in `packages/material-x/tests/radio/` while they ran.
- **Restoring:** each mutation was restored with `git checkout HEAD`. The probe files are removed, and slot h's `git status` is clean.
- **Isolation:** another session's Chromium suite ran in slot d during part of these runs. No result depends on timing, apart from the 600 ms fade wait in the property-4 probe, after which every one of the 48 readings found the wave's box at 0 by 0.

**Verdict:** the unit meets properties 1, 3, 4 and 5. **Property 2's witness doesn't hold up:** the pointer rows pass when a pointer press runs no wave.

- **Witnesses:** every row fails at `29f5597d6`'s radio styles in each engine that runs it, as the implementer's reading says.
- **Property 4:** it holds by observation in the three engines. No computed value outside the press wave changes, and the wave has no area outside a press.
- **The mechanism** is the checkbox's, verbatim.
- **The rows** compare a computed style with `radio.default`'s effective pressed state, not a token with a token.
- **Two Tier B findings,** with a shared cause:
  - `reviewer-1`: property 2's rows can't fail when the pointer wave doesn't run. In WebKit, the checked pointer row already passes with no wave.
  - `reviewer-2`: the spec file leaves the primary button down, and the next file inherits it.

`verify` passes on the head.

## Scope

- **Read:**
  - The source diff: `tokens.ts` and `main.styles.css`.
  - The new `radio.spec.browser.test.ts`.
  - The ripple's styles and `ripple.ts`, for how the wave's size and opacity are animated and cancelled.
  - The checkbox's `tokens.ts`, `main.styles.css` and press rows at `25ffc8752`.
  - `resolveTokenContract` and the `radio.default` registration in `tests/support/visual-contracts.node.ts`.
  - `repo:RF-88`'s radio rows.
  - The implementer's report, probe, script and readings, and the PR's description.
- **Ran:**
  - The implementer's witness script at `29f5597d6`, unchanged ([witness](checks/witness-rerun.txt)).
  - A computed-style snapshot of 16 non-press states, at the head and at `29f5597d6`, in each engine ([property 4](checks/property-4.txt)).
  - Eight mutations, each in the three engines ([mutations](checks/mutations.txt)).
  - Two probes of the held button: within the file and into the next file, with a control ([held button](checks/held-button.txt), [second press](checks/second-press.txt)).
  - The affected files, unmutated, in Chromium ([Chromium](checks/affected-chromium.txt)).
  - `verify` on the head, read from CI ([CI](checks/ci.txt)).
- **Not read:**
  - The drawn pixels during a press.
  - Whether an arrow key runs the wave, which #339 leaves under _Not read_.
  - The radio's extension graph.
  - Touch.

## The witnesses (properties 1 to 3)

**Reproduced** ([witness](checks/witness-rerun.txt)). Each row's result at `29f5597d6`'s radio styles matches the implementer's reading line for line:

| Row                              | Chromium | Firefox | WebKit  |
| -------------------------------- | -------- | ------- | ------- |
| Space, unselected (property 1)   | fails    | fails   | fails   |
| Space, checked (property 3)      | skipped  | fails   | skipped |
| Pointer, unselected (property 2) | fails    | fails   | fails   |
| Pointer, checked (property 2)    | fails    | fails   | fails   |

- **The probe's readings at `29f5597d6`:**
  - The wave draws `on-surface` 0.1 after Space on an unselected radio.
  - It draws `primary` 0.08 under a pointer press, in both selections.
  - After Space on a checked radio, a wave runs in Firefox only. In Chromium and WebKit it runs no wave, and the `::after` style it reads is `primary` 0.1.
- **At the head, the rows pass:** 3 passed and 1 skipped in Chromium and WebKit, 4 in Firefox (`head` in [mutations](checks/mutations.txt)).
- **Property 3's row** is `it.runIf(server.browser === 'firefox')` at `radio.spec.browser.test.ts:101`. Its comment says that Chromium and WebKit fire no `click` and run no wave, as the ruling asks.

## The rows against the contract (property 5)

- **The observed side** is the ripple's `::after` computed `background-color` and `opacity`. That is the browser's resolution, not a custom property read back.
- **The expected side** is `commands.resolveTokenContract({ contract: 'radio.default', state: 'unselected.pressed' | 'selected.pressed', tokens: ['state-layer.color', 'state-layer.opacity'] })`.
  - That command reads `TokenPackage.effective(state)` of `radio.defaultTokens`, the signal that generates the radio's CSS.
  - It reads the pressed state's `state-layer.*`, not the `press-layer.*` that the head appends to `*.default`, so the expected value doesn't pass through the mechanism.
  - The colour is normalized with the shared `resolveComputed` from `tests/browser.ts`.
- **The keyboard rows** also assert that a `::after` animation runs (`waveRuns`). The pointer rows don't, which is `reviewer-1`.
- **The file** is `tests/radio/radio.spec.browser.test.ts`, the radio spec file that `repo:RF-88` asks for. Its rows are `RF-88`'s pressed radio rows. Its header points to `tests/core/elements/CheckableCore.spec.browser.test.ts`, which exists.

## Property 4: nothing else draws differently

**Observed in the three engines** ([property 4](checks/property-4.txt)). The probe takes the computed style of the host and of every element and pseudo-element in the shadow root, in 16 states:

- unselected, checked, disabled, and checked and disabled;
- each at rest, hovered, keyboard-focused, and after a pointer press has ended and its fade has finished.

It reads them with `29f5597d6`'s radio styles and with the head's.

- **In 48 of 48 readings,** every computed value outside the ripple's `::after` is identical.
- **The only values that differ** are `::after`'s `background-color` and `opacity`, now the selection's pressed state layer, and that box is `0px` by `0px` in all 48.
- **The keyboard-focused cases** have the shadow root's `input` focused in each engine. The disabled ones have nothing focused.
- **`ripple.ts`** sizes `::after` only with its press animations, and cancels all three when the fade ends, so the box returns to 0 by 0. The new rule therefore draws only during a press.
- **The compiled-sheet diff** (`checks/sheet.diff`) agrees: three declarations and one rule are added and nothing is removed.
- **The visual rows pass in CI,** and the recording run proposed no baseline (no `baselines/material-x/radio-press-1` pull request exists).

## The mechanism against #338

**Identical.**

- **`tokens.ts`:** the `unselected.default` and `selected.default` appends of `press-layer.color` and `press-layer.opacity`, and their comment, are the checkbox's lines with the radio's `SET_NAME`.
- **`main.styles.css`:** the `:host .ripple::after` rule and its comment are the checkbox's. The focus layer's comment drops _"the press wave is the ripple's ::after and stays as it is"_, as the checkbox's did.

## Mutations

Each mutation was run on `radio.spec.browser.test.ts` in Chromium, Firefox and WebKit ([mutations](checks/mutations.txt)). The columns read keyboard unselected, keyboard checked, pointer unselected and pointer checked. `↓` is skipped.

| Mutation | Chromium | Firefox | WebKit | Result |
| --- | --- | --- | --- | --- |
| `no-rule`: the `::after` rule removed | `×↓××` | `××××` | `×↓××` | **killed** everywhere |
| `low-specificity`: `.ripple::after` | `×↓××` | `××××` | `×↓××` | **killed**: the ripple's own rule wins, as the comment says |
| `no-opacity`: both `press-layer.opacity` removed | `×↓××` | `××××` | `×↓××` | **killed** |
| `hover-opacity`: both opacities from `*.hover` | `×↓××` | `××××` | `×↓××` | **killed** |
| `swap-colors` | `×↓××` | `××××` | `×↓××` | **killed** |
| `no-selected-color`: the selected colour removed | `✓↓✓×` | `✓×✓×` | `✓↓✓×` | **killed** by the checked rows |
| `active-only`: `:host(:active) .ripple::after` | `×↓✓×` | `××✓✓` | `×↓✓✓` | **killed** by the keyboard rows. The checked pointer row passes in Firefox and WebKit, as it should, and fails in Chromium (`reviewer-2`) |
| `pointer-no-wave`: a pointer press starts no wave | `✓↓✓✓` | `✓✓✓✓` | `✓↓✓✓` | **survives** in all three: `reviewer-1` |

- **From the implementer's record:** `29f5597d6`'s styles, which my witness rerun repeats.
- **Every mutation of the unit's own mechanism is killed** in all three engines, and each engine agrees on it.
- **`pointer-no-wave`** mutates the shared ripple, not the unit's source. It survives because the pointer rows read only the `::after` style.

## CI

`verify` run [46279088737](https://github.com/ausginer/material-x/actions/runs/46279088737), `pull_request`, on `dcc646180ea372e60749c1ad3f60efd62f94ce6f`: **success** ([CI](checks/ci.txt)).

- **The affected files pass in every job,** on an Intel Xeon 6975P-C for `chromium`:
  - `radio.spec`: 4 rows with 1 skipped in `chromium` and `webkit`, and 4 rows in `firefox`.
  - `radio.browser`.
  - `CheckableCore.browser` and `CheckableCore.spec`.
  - `ripple.browser`.
  - `radio.visual`, in `chromium` only.
- **Locally in Chromium,** the four radio and `CheckableCore` files pass: 65 rows, with 1 skipped ([Chromium](checks/affected-chromium.txt)).
- **The `record-baselines` run** 46279107969 succeeds, and it proposed nothing.

## Findings

| Id | Tier | Blocks | Owner | File | Claim |
| --- | --- | --- | --- | --- | --- |
| reviewer-1 | B | yes | implementer | `packages/material-x/tests/radio/radio.spec.browser.test.ts:114` | Property 2's rows pass when a pointer press runs no wave. In WebKit, the checked pointer row already passes with no wave. |
| reviewer-2 | B | no | implementer | `packages/material-x/tests/radio/radio.spec.browser.test.ts:62` | The file leaves the primary button down, and the next file in the run inherits it. |

### reviewer-1: property 2's rows pass with no pointer wave

- **Observed:**
  - The pointer rows (`:114` to `:125`) assert only `waveOf(element)`, the `::after` computed style. The new rule sets that style whether or not a wave runs.
  - The keyboard rows assert `runs: waveRuns(element)` for exactly that reason. The implementer's report says _"so a row can't pass on the rule alone"_.
- **Evidence:**
  1. **`pointer-no-wave`**, in which a pointer press starts no wave, survives in Chromium, Firefox and WebKit: `✓↓✓✓`, `✓✓✓✓` and `✓↓✓✓` ([mutations](checks/mutations.txt)).
  2. **WebKit, today.** The file runs the checked row right after the unselected one, with that row's button still down (`reviewer-2`). In WebKit that second press runs no wave: 0 `::after` animations and a box of `0px` by `0px`. The row still passes ([second press](checks/second-press.txt)). After a release, the same press runs the wave (2 animations, 4 by 4).
  3. **Chromium:** the second press runs the wave, but the host isn't `:active`, which is why `active-only` fails that row in Chromium alone.
- **The contract:** #339 property 2: _"under a pointer press on an unselected radio and on a checked radio, the press wave draws that selection's `pressed.state-layer.color` and `pressed.state-layer.opacity`"_. Its witness needs a row for each selection that fails at `29f5597d6`'s styles, which holds. But in WebKit, the checked row never observes a pointer press that runs the wave.
- **The checkbox's pointer rows** from #338 have the same shape, so this isn't new to the radio. They do release between rows, so their second press is a fresh one.
- **Tier:** B. The row is an instrument the repository relies on, and its result in WebKit doesn't depend on the property it witnesses. No consumer sees a difference.
- **Required property:** each pointer row passes only when its press runs the wave, in each engine that runs it.

### reviewer-2: the spec file ends with the primary button down

- **Observed:**
  - `press` (`:62`) calls `commands.pointerPress`, and nothing in the file calls `commands.pointerRelease`.
  - It is the only test file that calls `pointerPress` without `pointerRelease`. The checkbox's spec releases in an `afterEach` (`checkbox.spec.browser.test.ts:189`).
- **Evidence** ([held button](checks/held-button.txt)):
  - **Within the file:** after the two pointer rows, the next row's first `pointermove` reports `buttons: 1` in Chromium, Firefox and WebKit.
  - **Into the next file:** the spec file and a reading-only file ran in one sequential run.
    - In Chromium and Firefox, the reading file's `pointermove` reports `buttons: 1`.
    - In WebKit, it gets no `pointermove` at all.
    - Run alone, the reading file sees `buttons: 0` in all three.
  - **Within the file, the second pointer row** presses on a held button, which `reviewer-1`'s evidence 2 and 3 shows.
- **Tier:** B. A later row's pointer state depends on whether this file ran before it. CI passes today, so no row is known to be affected.
- **Required property:** no row of the file leaves a button down after it ends.

## Observations

- **Space on a checked radio** in Chromium and WebKit runs only the focus layer's `::before`, and no wave, at both styles. Property 3's restriction to Firefox matches what the engines do.
- **The sizes and the mangled names** in the implementer's report are outside this lens and weren't rerun.

## Queue

- **#339** closes with #367 (`Closes #339`), after the architect's acceptance, as `findings.md` says.
- **The description** matches the diff, apart from its witness bullet, which is accurate for the rows as they are and is affected by `reviewer-1`. It has no session link and no bare `@name`.
- **Owed before the merge:** `reviewer-1`, then a rerun of the pointer rows' witness in the three engines. `reviewer-2` is likely to be fixed by the same change.
