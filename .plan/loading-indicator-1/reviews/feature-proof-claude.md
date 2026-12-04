# `mx-loading-indicator` (#382, #392) — feature proof

**Files were read at:** `c3acb3081` (`material-x/loading-indicator-1`, the implementation's last commit, detached in slot d and clean). The branch's head, `722225456`, adds one line to the report and nothing else. **Diff reviewed:** the merge base with `origin/main` to `c3acb3081`.

**Governing records:**

- #382, a sub-item of the epic #368.
- [`repo:RD-82`](../../decisions/RD-82.md), [`RD-83`](../../decisions/RD-83.md) as amended on 2026-12-01, and [`RD-84`](../../decisions/RD-84.md), as they apply to `mx-loading-indicator`.
- The [plan](../loading-indicator-plan.md)'s unit 1, `LI-D1` to `LI-D6` and its _Tests by layer_.
- The implementer's [report](../loading-indicator-report.md) and [witnesses](../probes/checks/witnesses.txt), whose claims I checked.
- The owner's settled answers, which I don't reopen: build-time polygon keyframes on a tick of 4666 ms / 7 on `expressive.fast-spatial`; a required pulse to 1.04; a `progressbar` with no default name; under reduced motion, only the rotation.

**Lens:** feature proof. Each claim below is my own reading, or a run saved in [`checks/feature-proof-checks.txt`](checks/feature-proof-checks.txt) (§1 to §8), with the probes in [`probes/`](probes/). I repaired nothing and amended no record. Each mutation and probe was reverted or removed, and the tree is clean.

**Verdict: the unit doesn't yet meet its contract.**

- **What holds:** the plan's required properties hold in the three engines, and each of the plan's witnesses fails its row in the three engines.
- **proof-1 (A), for the implementer:** the unit's own forced-colours rule doesn't reach the contained form. A contained indicator draws nothing under forced colours in Chromium and Firefox, and the component page says the shape is drawn in `CanvasText`.
- **proof-2 (A), for the architect:** the implementer's WebKit reduced-motion reading reproduces. In Safari, an indicator that connects after reduced motion was turned on with no indicator connected keeps every motion. That breaks `RD-84` property 4.
- **Three further findings are tier B and C.**
- **CI:** Firefox and WebKit pass the affected files in `verify` run 46649751679. Its one failure is the visual row, which has no baseline yet (#398).

## Scope

**Covered:**

- The source under `src/loading-indicator/`, its registrations (`files.json`, `package.json`, `react.ts`, `preflight-restore.css`), and the component page and stories, against `LI-D1` to `LI-D6`, `RD-83` and `RD-84`.
- The affected files, unmutated in Chromium (§1), and read from CI in Firefox and WebKit (§2):
  - the four loading-indicator test files;
  - `axe.browser.test.ts` and `traits-baseline.browser.test.ts`;
  - `preflight-restore.browser.test.ts` and `.node.test.ts`;
  - `package-entries.node.test.ts` and `manifest-exports.node.test.ts`.
- Seventeen mutations in the three engines (§3): the implementer's ten and seven of mine.
- Four probes:
  - the rest frames of the active-size rows (§4);
  - the shipped polygons against the prototype's (§5);
  - reduced motion changed while no indicator is connected (§6);
  - forced colours (§7).
- The size (§8).
- The implementer's departures, and the four items the report leaves to the architect, where the code bears on them.

**Not covered:**

- The visual row: it is CI's, and its baseline is #398's, which the owner merges.
- Format, lint and typecheck: CI's `static` job passed on `c3acb3081`.
- The main-thread trace: I didn't run it again.
- A screen reader, and a real change of the system's reduced-motion setting. §6 uses Playwright's emulation.
- The copyright year in the geometry's Apache-2.0 notice: I didn't read it against `MaterialShapes.kt`.

## Property by property

| Property | Reading | Evidence |
| --- | --- | --- |
| `LI-D1`: a host box, one boolean `contained` setting `:state(contained)`, two custom properties, no focus | **Holds**, except the forced-colours rule (proof-1). `toggleState` sets the state from `Bool.from` (`loading-indicator.ts:64`–`66`), and `@attribute(Bool)` reflects the property. No tab stop, and `focus()` doesn't focus it, in the three engines. My T6 mutation, a host with `tabIndex = 0`, fails the tab-stop row in each engine. Neither contained-form override has a row (proof-5). | §1, §2, §3 (T4, T6, overrides) |
| `LI-D2`: seven 120-point `polygon()` keyframes generated at build time from `MaterialShapes.kt`, scaled by `calculateScaleFactor` and 38/48 | **Holds.** The seven polygons that `shapePolygons(38 / 48)` returns are byte for byte the prototype's, which the owner accepted. The notice and its list of changes are in `geometry.ts:1`–`28`. | §5. The witness without the scale factor is caught in the three engines (§3), but proof-3 |
| `LI-D3`: rotation 360° per 4666 ms linear, a turn of 90° per tick and the morph per tick on fast-spatial's curve, and the pulse per tick through one generated `linear()` | **Holds.** LI-T1, LI-T2, LI-T3 and LI-T7 pass in the three engines. Each of their witnesses fails in each engine with the same rows. `PULSE_POINTS` is the plan's table, and the generator is the prototype's. | §2, §3 (T1, T2, T3 ×2, T7 ×2, morph-linear) |
| `LI-D3`: the morph's overshoot | **Every engine extrapolates.** LI-T3's annotation reads 1.092 in Chromium, Firefox and WebKit. So the plan's branch _"if an engine clamps"_ doesn't arise, and the report's line of `722225456` is right. | §2 |
| `LI-D4`: the set without `container.color`, and three internal tokens with their sources | **Holds** (`tokens.ts:9`–`32`). The spec rows state 4666 ms and 1.04 with source, review date and reason, as `RD-86` asks. | Read |
| `LI-D5` / `RD-84` P1–P3: `progressbar` on the internals, no value, no default name, no live region | **Holds.** The role and the absent value hold in the three engines. In Chromium's tree there is one `progressbar` node, named by `aria-label` and by `aria-labelledby`. Without the internals' role, the role row fails in each engine, and the two tree rows also fail in Chromium, the only engine they run in (`describe.runIf`, with its reason). | §2, §3 (a11y) |
| `RD-84` P2: the page says that axe reports an unnamed indicator | **Not met, as the report says, and the report is right:** CI's Chromium axe row for an unnamed indicator passes with `hasNoRule`, so axe applies no rule to it. The architect decides the decision's sentence. | §2 |
| `LI-D6` / `RD-84` P4: under reduced motion, SoftBurst at scale 1 with the steady rotation | **Holds when the setting changes while an indicator is connected,** in the three engines. Without the rule, 14 rows fail in each engine. If the rule keeps the pulse, 8 rows fail; if it keeps the morph, the same 8 rows fail. **In WebKit it doesn't hold** for an indicator that connects after a change made while none was connected (proof-2). | §3 (T5, reduced-motion-keeps-…), §6 |
| Size: under the 5 KB stop | **Holds:** `loading-indicator/loading-indicator` is 3964 B. `complete` is 29639 → 33070 B (+3431), not the report's figures (proof-6). | §8 |

## Mutations

**Repeated in the three engines (§3).** Each fails the same rows in each engine, except where noted.

- **The implementer's ten:**
  - **T1:** a tick of 650 ms, 15 rows.
  - **T2:** a rotation that eases, 7 rows.
  - **T3:** a `linear` turn, and an `ease` turn, 1 row each.
  - **T4:** no state, 1 row.
  - **T5:** no reduced-motion rule, 14 rows.
  - **T7:** no pulse, 2 rows; a `linear` pulse, 7 rows.
  - **No internals role:** 3 rows in Chromium, and 1 in Firefox and WebKit, where the two tree rows are skipped by design.
  - **No scale factor:** 3 rows in Chromium, and 2 in Firefox and WebKit (proof-3).
- **Mine, seven:**
  - **T6:** a focusable host, 1 row.
  - **morph-linear:** the morph on `linear`. The spec row on the curve fails.
  - **reduced-motion-keeps-pulse** and **reduced-motion-keeps-morph:** 8 rows each.
  - **no-forced-colors-rule**, **no-container-color-override** and **no-contained-shape-override:** no row fails in any engine (proof-5).

**Read from the implementer's record:** none other. Every mutation in [`witnesses.txt`](../probes/checks/witnesses.txt) was repeated. That file was read at `66da884e1`, before both merges of `main`. My runs at `c3acb3081` reproduce each of its Chromium outcomes.

## The implementer's departures

| Departure | Reading |
| --- | --- |
| The shape is the host's `::before`, with no shadow element | **Accepted.** `LI-D1` leaves the drawing's elements to the implementer. The host's `::before` follows `preflight-restore.css`'s rule as `mx-checkbox`'s `::after` does. It is also where proof-1's cascade conflict sits. |
| The rotation on `transform`, the turn on `rotate` | **Accepted.** The two rotations are about the same centre, so they add. LI-T2 holds in the three engines, and so does the 28-tick return. The plan's `animation-composition` was a means, not a property. |
| `contained` with `toggleState`, not `switchState` | **Accepted.** `switchState(innards, old, new)` would add the attribute's value, `''`, as the state. `toggleState` gives what `LI-D1` and `RD-83` property 1 ask: `:state(contained)` while the attribute is present. LI-T4 and its witness hold in the three engines. |
| A forced-colours rule | **Accepted for the uncontained form. Defective for the contained form** (proof-1). |
| The visual fixture avoids `.mx-test-fixture` and passes `animations: 'allow'` | **Accepted.** Each indicator is paused, so the capture is stable. Its seven columns show shapes 1 to 6 and then 0 (proof-4). |
| The Apache-2.0 attribution | **Accepted.** `geometry.ts` keeps the notice and states its changes, as section 4(b) and 4(c) of the licence ask for the source form. The package is Apache-2.0 and ships `LICENSE`. |
| #386 `@attribute(Bool)`, #394 literals with provenance, #380 `preflight-restore.css` | **Accepted.** `traits-baseline`, the spec rows and both `preflight-restore` files pass in the three engines. The node row requires the new tag in each of the restore file's three lists. |

## The report's items for the architect

- **`RD-84` P2 and axe:** confirmed, as in the table above. The JSDoc and the page say nothing false.
- **WebKit and an adopted sheet's `@media`:** confirmed, in both directions (proof-2).
- **Main-thread cost of 0.8–1.3 ms per frame:** not measured again. The probe sums `RunTask` time over frames counted by `requestAnimationFrame`, against a control page. The code doesn't contradict it. The cost comes from animating `clip-path`, which the plan chose.
- **LI-T3's extrapolation:** confirmed at 1.092 in the three engines.

## Findings

**proof-1 — tier A — under forced colours, a contained indicator draws no shape in Chromium and Firefox.**

- **Current behaviour:** the forced-colours rule sets `:host::before { background-color: CanvasText }` (`main.styles.css:57`–`61`, specificity 0,1,1). The contained rule `:host(:state(contained))::before` (`:42`, specificity 0,2,1) outranks it. So a contained shape keeps `contained.active-indicator.color`, which forced colours replace with `Canvas`. The container is also `Canvas`, so the indicator shows nothing.
- **Evidence (§7):** uncontained, the shape is `rgb(0, 0, 0)` and 637 pixels are black in Chromium (695 in Firefox). Contained, the shape is `rgb(255, 255, 255)` and all 6400 pixels are white, in both engines. Without the rule, the uncontained form is also all white, which is what the rule is for.
- **Why it matters:**
  - `loading-indicator.mdx:76` says _"Forced colors: The shape is drawn in `CanvasText`"_, which is false for `contained`.
  - A page in forced colours loses its only sign of activity.
  - No row covers forced colours (proof-5). `mx-divider` has one.
- **Required property:** under `forced-colors: active`, the shape is drawn in a system colour that differs from its container's, in both forms, in each engine that supports forced colours.

**proof-2 — tier A — in WebKit, an indicator that connects after reduced motion was turned on, while no indicator was connected, keeps every motion.** Routed to the architect: it is the package's, as the report proposes.

- **Current behaviour:** WebKit keeps the `@media (prefers-reduced-motion: reduce)` result of the adopted sheet from the last time a connected shadow root used it. Chromium and Firefox apply the change.
- **Evidence (§6), scenario B alone in a fresh file:**
  - an indicator connects and is removed, then reduced motion is turned on, then a new one connects;
  - in WebKit, the new one has `rotation, turn, morph, pulse`, still has them two frames later, and so does a third indicator, though `matchMedia` matches;
  - Chromium and Firefox have `rotation` only.
  - Scenarios A to D show the other direction: in WebKit, after reduced motion was turned off with none connected, a new indicator keeps `rotation` only. With one indicator connected across the change (D), every engine applies it.
- **Why it matters:** `RD-84` property 4 doesn't hold in Safari for the sequence that a single-page app produces: the user turns the setting on between two loads. The rows connect before they emulate (`loading-indicator.browser.test.ts:37`), so they don't show it, by design.
- **Required property:** under `prefers-reduced-motion: reduce`, an indicator has only the rotation, whatever was connected when the preference changed. The evidence is emulated, not a real change of the system setting.

**proof-3 — tier B — the active-size rows allow 1.5 px past the 19 px limit, which hides an overshoot of more than a pixel. One rest row catches the witness in Chromium only.**

- **Current behaviour:** the rows allow `limit + TOLERANCE` (`spec.browser.test.ts:45`, `:205`).
- **Evidence (§4):**
  - Unmutated, the furthest red pixel is at most 0.61 px past the polygon in Chromium, and 0.30 px in Firefox and WebKit.
  - Without the scale factor, the Pentagon reaches 20.27 px, 1.27 px past its limit. Its row passes in the three engines (20.41 px against 20.5).
  - The Pill reaches 20.03 px, 20.55 px in Chromium's pixels and 20.26 px in Firefox's and WebKit's, so its row fails in Chromium only.
  - The witness is caught in each engine by the Cookie4Sided and Oval rows (22.8 px and 22.6 px).
- **Why it matters:**
  - The rows are the plan's instrument for a stopping boundary, a shape that leaves the 38dp circle at a rest frame.
  - The DoD in `test-component` says a tolerance _"must never mask a one-pixel … error"_.
  - The review rule makes a mutation that a row catches in one engine and not another a finding, unless the row says why. This row doesn't.
- **Required property:** a shape that leaves its 19 px radius by a pixel fails its rest row in each engine.

**proof-4 — tier C — the rest rows and the visual fixture read the next shape, and the row names say otherwise.**

- **Current behaviour:** at _k_ ticks plus 500 ms, the morph is already on shape _k_ + 1. So `should keep shape %i at rest…` (`spec.browser.test.ts:197`) reads shapes 1 to 6 and then 0, and the visual fixture's columns are in the same order (`visual.browser.test.ts:44`).
- **Evidence (§4):** the drawn polygon matches shape _k_ + 1 within 0.05 percentage points, in the three engines.
- **Why it matters:** all seven shapes are still read. A failing row, though, names a shape it doesn't draw: under the witness, _shape 2_'s row fails for the Pill, which is shape 3.
- **Required property:** each row's name identifies the shape it reads.

**proof-5 — tier C — the forced-colours rule and the two contained-form overrides have no row.**

- **Current behaviour:** three mutations fail no row in any of the three engines:
  - removing the `@media (forced-colors: active)` block;
  - removing `--md-loading-indicator-container-color` from the contained container;
  - removing `--md-loading-indicator-color` from the contained shape. The red-pixel rows exercise the uncontained shape's override.
- **Evidence:** §3.
- **Why it matters:** `RD-83` property 1 names both custom properties, and the component page documents them and forced colours. `mx-divider`'s spec file has a row for each of its custom properties and a forced-colours row (Chromium and Firefox). This gap is why proof-1 passed CI.
- **Required property:** each documented override and the forced-colours rendering has a row whose mutation fails it.

**proof-6 — tier C — the record's figures predate the merges of `main`.**

- **Current behaviour:**
  - The report's `complete` is 29747 → 33166 (+3419), recorded at `b53cba79e`. At `c3acb3081` it is 29639 → 33070 (+3431).
  - `witnesses.txt` was read at `66da884e1`.
  - The description of #392 says each row comes with its witness, but `LI-T6` had none, as the report says. Here T6 fails in the three engines (§3).
- **Evidence:** §8 and §3.
- **Required property:** the record's figures name the head they were read at, or are read at the reviewed head.

## Next

- **The implementer:** proof-1, proof-3, proof-4, proof-5 and proof-6 on this branch. A recheck then covers what changed, in the three engines.
- **The architect:**
  - proof-2, with the report's WebKit item, as a package finding;
  - the report's other items: `RD-84` P2's sentence on axe, and the main-thread cost.
- **The owner:** nothing is accepted until `verify` passes on the head after the remediation, with #398's baseline merged. If the remediation changes what the visual row draws, its baseline is recorded again.
