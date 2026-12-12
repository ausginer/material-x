# #727's feature proof: the switch handle on spring motion

The reviewer's feature proof of pull request #727, for #523, against [`repo:RD-165`](../../decisions/RD-165.md) and the [spring switch plan](../../spring-switch-1/spring-switch-plan.md). It reads branch `material-x/spring-switch-1` at **`9a428398d`**, with the implementer's [report](../../spring-switch-1/report.md). The implementation is `5e4fde0b7` and `ff99cf20b`, on the plan `d19a41908` merged with #686's implementation at `0d263430f`. `573ae3d2e` and `96521a1ef` add the report, and `9a428398d` adds `RD-165`'s status sentence. The merges `3da477939` and `7331e6c1f` bring in only #721's records.

**Verdict: not accepted at `9a428398d`, because `verify` fails.** The behaviour meets `RD-165` in the three engines, and I found no defect in the unit.

- **The behaviour meets `RD-165` in the three engines.** Each required property holds, and in each engine some row catches the mutation that removes its mechanism. `mx-checkbox` and `mx-radio` take no press.
- **Blocked: `verify` run 48915823768 fails in `static`, at `fmt-check`, on files that I wrote.** It names the three probes of my #721 feature proof, `.plan/reviews/spring-list-press-1/probes/*.browser.test.ts`. `f695b6a21` renamed them to `.ts.txt` on #721's branch, and this branch doesn't contain it yet. #721's branch at `8544a03b6` merges into this head with no conflict. The run's `chromium`, `firefox` and `webkit` jobs pass, with every affected file.
- **No finding.** The forward pass found no defect, and no mutation survived in any engine.
- **The two deviations hold.** See [The implementer's deviations](#the-implementers-deviations).
- **#721's rulings don't touch the switch.** `RD-167`'s remediation, `211d3d4f6`, changes only `src/list/press.runtime.ts` and the list's rows. `RD-166`, in #726, ends a pointer's press at the start of a drag, and the switch's activator is a `<button>`, which starts no drag. Merging #726 into this head conflicts in `press.ts`, where both units edit `usePress`'s JSDoc, and in `RD-164.md`. Whichever of the two lands second resolves it.
- **Size:** I read the report's readings without measuring again. `switch/switch` grows by 1346 B against a bound of 2500 B, `complete` by 75 B against 600 B, and `checkbox/checkbox`, `radio/radio`, `button/button` and `list/list-button-item` by at most 30 B against 100 B.
- **Baselines: no visual change, confirmed.** `baselines` run 48915791932 at `96521a1ef` recorded the visual rows with `--update`, 133 rows in 25 files, `switch.visual` among them, and its proposal lists no file ([`checks/baselines.txt`](checks/baselines.txt)). `9a428398d` changes only a record. `verify`'s `chromium` job passes `switch.visual` against the recorded images.

## Scope

- **Read:**
  - the diff from `0d263430f` to `9a428398d`: `press.ts`, `CheckableCore.ts`, `switch.ts`, `switch/press.runtime.ts`, the switch's sheet and tokens, `switch.mdx`;
  - the new test files `switch-press.spec.browser`, `switch-press.browser`, `switch-press.fixtures`, `press-registration.browser` and `switch/press.node`, and the changes to `switch-motion.browser`, `switch.browser` and `switch.spec.browser`;
  - `RD-165`, the plan, the report, its `checks/` and `probes/`.
- **Runs, in slot d at `9a428398d`, after material-x's `just build`, one engine at a time with nothing else running:**
  - **The affected files, unmutated, in Chromium:** `tests/switch`, `tests/checkbox`, `tests/radio`, `tests/list`, `tests/button/press*` and `button-disabled-press`, `tests/core/elements`, `tests/core/animations` and `core/press-target.spec`, with `reduced-motion`, `reduced-motion-document`, `reduced-motion.node`, `private-properties`, `press-target`, `fieldset-disabled`, `form-state-restore`, `validatable`, `custom-states-collected`, `axe`, `traits-baseline` and the forced-colours spec rows. 49 files gave 2940 passing rows and 11 skips ([`checks/unmutated-chromium.txt`](checks/unmutated-chromium.txt)).
  - **Mutations:** 14 of the report's 16 witnesses, applied by its own [`mutate.py`](../../spring-switch-1/probes/mutate.py) and [`run-witnesses.sh`](../../spring-switch-1/probes/run-witnesses.sh) over `tests/switch` and `reduced-motion.browser`, and one of mine, R1, in Chromium, Firefox and WebKit ([`probes/driver.sh`](probes/driver.sh), [`checks/mutations.txt`](checks/mutations.txt)).
  - **`just lint` on the 14 changed source and test files, `just typecheck` and `oxfmt --check` on them, in `packages/material-x`:** clean. ESLint has no configuration for the CSS file and says so.
  - **`git merge-tree`** of this head with #721's branch at `8544a03b6`, which is clean, and with #726's at `4a7fd1429`, which isn't.
- **CI:** `verify` run 48915823768 on `9a428398d`: `chromium` passed 358 files and 12405 rows, `firefox` 251 files, with 1 expected fail and 415 skips, and `webkit` 250, with 3 expected fails and 665 skips. The affected files pass in each engine's job. `static` failed, as above, and `verify` failed with it.
- **Not covered:**
  - a real touch screen and Safari, as the plan says;
  - my own size reading;
  - the two W-12 witnesses, read from the implementer's record: see below.

## The required properties

Counts are the rows that fail, in `tests/switch` and `reduced-motion.browser`.

| `RD-165` | Mutation | Chromium | Firefox | WebKit | Rows that fail |
| --- | --- | --- | --- | --- | --- |
| 4, the end values | W1, the pressed size keyed on `:active` and `:state(pressed)` | 5 | 5 | 5 | W-1 (3), W-9, `switch-motion`'s press row |
| 2 and 4, the course | W2a, a linear press value | 13 | 13 | 13 | W-2, W-3, W-10, W-7's reconnection, reduced-motion rows |
| 5, no transition of the drawn size | W2b, the transition of `inline-size` and `block-size` kept | 9 | 2 | 8 | W-9 and `switch-motion`'s change row in each engine. W-1 (3), W-2 (3) and `switch-motion`'s press row in Chromium and WebKit (Chromium alone for the press row) |
| 3, a release mid-flight | W3, a release by `set(0)` | 1 | 1 | 1 | W-3 |
| 3, a pointer off the switch | W4, an end at `pointerleave` | 1 | 1 | 1 | W-4 |
| 3, `Space` through `CheckableCore` | W5, no report from `CheckableCore` | 7 | 7 | 7 | W-5 (3), the spec rows on the size while `Space` is held (4) |
| 3, a touch | W6, a touch press at `pointerdown` | 2 | 2 | 2 | W-6 |
| 3, disabled | W7a, `disabled` ignored | 4 | 4 | 4 | W-7 |
| 3, a fieldset | W7b, the fieldset ignored | 1 | 1 | 1 | W-7's fieldset row |
| 3, disabled while pressed | R1, no `disabled` report from `CheckableCore` | 2 | 2 | 2 | W-7's rows of a switch disabled while a pointer presses it |
| 3, forced colours | W8, a press that stops under forced colours | 1 | 1 | 1 | W-8 |
| 2, the spring | W10, the default spatial spring's stiffness | 5 | 5 | 5 | W-10, W-2 (3), W-3 |
| 6, the place's transition | W11, the place's transition dropped | 5 | 5 | 5 | W-11, _motion contract_, `switch-motion`'s change row, W-9, the switch's reduced-motion case |
| 8 of `RD-164`, one registration | W13a, a second registration of `--_press` | all | all | all | Each browser file fails to import, and the node row fails |
| 1, no press for the others | W13b, a press for every checkable control | 2 | 2 | 2 | W-13's checkbox and radio rows |

- **My Chromium counts are the report's for each witness.** R1 is mine. It removes `CheckableCore`'s report of a disabling, and leaves the press module's own check, which W7a removes.
- **W2b's difference between engines is the one `RD-165` explains.** Its _Why_ says that a transition of the drawn size beside a press value "smooths the spring in two engines". In Firefox, the course rows W-1 and W-2 draw the same size with the mutation as without it. W-9, the row that the plan gives this witness, fails in each engine, and so does `switch-motion`'s change row.
- **The mutations read from the implementer's record and not repeated:** the two W-12 witnesses. One edits the built `@ydinjs/core/utils/spring.js`, and the other the build's classification in `vite-custom-element-assets`. Neither mechanism is in this unit's diff, and the second is decided at build time, where no engine is involved.

## The implementer's deviations

- **The sizes at rest are declared `initial` on `:host` as well as on `.handle::before`. The deviation holds.** `RD-165` property 2 asks the switch's sheet to keep an ancestor's press out, and #217's row asks the same of each private property that the shadow tree reads. The registered sizes inherit, so without the host's declaration an ancestor's value would reach `.handle`. `.handle::before` declares the real values and draws from them, so the host's `0px` draws nothing. `private-properties` passes in each engine on CI, with no new exception.
- **The switch rows' `settle` helpers also finish the host's animations. The deviation holds.** The press's spring is an animation of the host, not of the shadow tree, so a helper that finished only the shadow tree's transitions would read the pressed size mid-spring. The rows that read the pressed size by a pointer and by `Space` keep their expectations, 28px. W5 still fails the four `Space` rows, so finishing the spring doesn't hide a missing press.

## Other checks

- **`press.ts` keeps its behaviour for the button family and the list items.** The `<button>` target's `Space` source now calls `key(true)`, which keeps the disabled check that the source had. `tests/button/press*` and `tests/list` pass in each engine on CI.
- **`CheckableCore` reports each `Space` hold once.** `space(true)` comes at the first `keydown`, not at its repeats, and `space(false)` only when a hold ends: at `keyup`, at `blur` and at a disabling. Without `reports`, `mx-checkbox` and `mx-radio` behave as before, and their suites pass in each engine.
- **The compiled sheet:** the pressed rules set only colours. `.handle::before` transitions `--_rest-inline-size` and `--_rest-block-size` on the fast spatial row, and doesn't transition `inline-size` or `block-size`. `.handle` keeps its transition of `inset-inline-start`.
- **The registered names are the switch's own:** no source outside `src/switch/` names `--_rest-inline-size`, `--_rest-block-size`, `--_unselected-inline-size` or `--_unselected-block-size`.
- **The documentation:** `switch.ts`'s _Motion_ paragraph and `switch.mdx`'s _Motion_ and _Reduced motion_ lines say what `RD-165` property 8 asks.
- **`RD-165`'s status sentence** names #727, as [`documentation.md` §6](../../../.agents/docs/documentation.md#a-decisions-status) says.

## Next

The implementer merges #721's branch into this one, which brings `f695b6a21` and clears `static`. A recheck reads `verify` on the merge's head and the affected files' results in its three engines. When #726 and #727 meet, the one that lands second resolves `usePress`'s JSDoc and `RD-164.md`.
