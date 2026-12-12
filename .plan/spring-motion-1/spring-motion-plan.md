# Spring motion from the Material 3 spring tokens — plan

**Status: decided as [`repo:RD-106`](../decisions/RD-106.md) and [`repo:RD-107`](../decisions/RD-107.md), with no question open. Unit S1 is ready for an implementer.** Written by the architect on 2026-12-04, on the coordinator's task for #520, on `core/spring-motion-1` from `origin/main` at `138bb965a`. Where a decision and this plan differ, the decision governs. Size of #520: large, in three units. S1, this branch's, is large: it changes `@ydinjs/core`, `@ydinjs/tproc` and every material-x component that imports the motion table.

## Input

The coordinator relayed the owner's input, and the findings, which a session of the owner's verified. They are summarized here as received.

- **The owner wants springs that behave as springs,** driven by Web Animations, as a library feature. The runtime part lives in `@ydinjs/core`: that is his ruling.
- **F1, the tokens.** The store has six spring tokens, `md.sys.motion.spring.{fast,default,slow}.{spatial,effects}`, each a stiffness and a damping, with no duration. Component tokens reference them: `md.comp.button`'s and `md.comp.icon-button`'s `pressed.container.corner-size.motion.spring.*`, `md.comp.button-group`'s `pressed.item.width.motion.spring.*` (spelled `dampening` upstream), and chips, search bar, time pickers and scroll field.
- **F2, settle times** at a 0.2% threshold, and overshoot. This plan's readings reproduce them.
- **F3.** Components animate with `@ydinjs/tproc/default/motion-effects.js`, a hand-written table of cubic-bezier curves and fixed durations. No component reads the spring tokens.
- **F4.** `progress-indicator/styles/default/spring.ts` samples a critically damped spring into a `linear()` easing at build time.
- **F5.** An earlier attempt, `src_old/core/animations/spring.ts` at `d2e79ae9b`, had wrong physics (ω = k·π/180; no `(ζω/ω_d)·sin` term; `e^(−ωt)` for the critical case, so both started with a velocity), a borrowed duration, a release by reversed playback, an unregistered custom property, parameters read once at connection, and no `pointercancel` or `pointerleave`.
- **F6.** In Chromium, Firefox and WebKit, Web Animations interpolate a custom property registered as `<number>`, and flip an unregistered one at 50%.
- **F7.** M3E approximates its springs with one bezier curve, the table's `standard` spatial curve.

## Readings

- **The store at `138bb965a`,** read with `@ydinjs/tproc/store/index.js`:
  - each system spring token has a value per motion scheme. `RENDERED_CONTEXT` selects `expressive`, and `standard` differs for the spatial springs: fast 1400/0.9, default 700/0.9, slow 300/0.9. The effects springs are the same in both;
  - the component tokens are `DURATION` tokens that reference the numeric system tokens, so tproc renders them as references. The composite tokens (`md.sys.motion.spring.fast.spatial`, `md.comp.search-bar.contained.motion.spring`, the chips' `pressed.*.motion`) render nothing, because `toCSSValue` returns `null` for a composite;
  - `md.comp.switch` names no spring.
- **[`spring-readings.ts`](probes/spring-readings.ts)** computes each spring's settle time, overshoot and stop count from the closed form. Its output is [`checks/spring-readings.txt`](checks/spring-readings.txt):

  | Spring (expressive) | k / ζ     | Settles, 0.2% | Table  | Overshoot |
  | ------------------- | --------- | ------------- | ------ | --------- |
  | fast.spatial        | 800 / 0.6 | 348 ms        | 350 ms | 9.48%     |
  | default.spatial     | 380 / 0.8 | 412 ms        | 500 ms | 1.52%     |
  | slow.spatial        | 200 / 0.8 | 568 ms        | 650 ms | 1.52%     |
  | fast.effects        | 3800 / 1  | 138 ms        | 150 ms | 0         |
  | default.effects     | 1600 / 1  | 212 ms        | 200 ms | 0         |
  | slow.effects        | 800 / 1   | 300 ms        | 300 ms | 0         |

  The standard spatial springs settle in 155, 220 and 335 ms, against the table's 350, 500 and 750 ms. The progress indicator's spring settles in 1306 ms at its own threshold of 1/1000, which is its `SPRING_DURATION` today. An easing has 30 to 41 stops at a tolerance of 1/1000. A press of fast.spatial released at 100 ms is at 1.0111 and moving at +4.988 per second. A release by reversed playback would leave at −4.988.

- **material-x at `138bb965a`:**
  - 19 modules import the table. One uses only an easing: the loading indicator's morph takes the fast spatial easing over its own durations, so it draws the spring's curve and not the spring, as it draws the bezier's today;
  - the button's press is a CSS transition of `border-radius`, colours and `padding-inline`, on the fast spatial row, keyed on `:active`. The split button and the connected button group set pressed corners on `:active`, and the standard group widens a pressed member on `:active`;
  - the ripple tracks a press from `pointerdown` to `pointerup`, `pointercancel`, `pointerleave` or `contextmenu`, and animates with `element.animate`;
  - the progress indicators register their animated numbers with `CSS.registerProperty`, because an `@property` rule in a shadow root registers nothing.

## The owner's hypotheses

- **P1, two layers that read the same tokens: accepted and amended** (`RD-106`, `RD-107` point 3).
  - (a) The build-time layer serves every change that no gesture retargets, spatial and effects alike, and not mainly the effects springs. A transition from rest is the spring exactly.
  - (b) The runtime layer is a class, not a controller, because it needs no lifecycle callback. It serves a press and its release, and a drag released into a fling, through `set` while dragging and `to(target, velocity)` at the release. The switch handle is unit S3's question.
- **P2, the required properties: accepted,** each as a row below. Two are made exact: a spring ends at the last time it leaves its threshold, not the first, and the threshold is relative to the spring's amplitude (`RD-106` point 2).
- **P3, the landing page's claim: accepted as the site's.** The claim that Material's springs run as springs holds for interruption after S2, when the press uses the runtime layer. After S1, only the transitions do.

## Open questions

- **O1, adoption order.** S1 replaces the whole table, so every transition takes its spring at once and no bezier row stays (`RD-107` point 1). Then S2 takes the button family's press: the corner morph of `mx-button` and `mx-icon-button`, and a standard group's pressed width, which ride the same press. S3 takes the switch handle. Chips, the search bar, the time pickers and the scroll field follow the same rules when material-x has them.
- **O2, the threshold.** One threshold, 0.2% of a spring's amplitude, for both layers. A spring that a specification gives a threshold, such as Compose's progress spec, passes its own to the build-time function. No per-property visibility threshold (`RD-106`, _Rejected_). If a value in pixels shows a visible final step, such as a long fling, that is evidence to reopen it.
- **O3, the drag and fling hero.** It can use the runtime class: `set` follows the pointer, and `to(snap, velocity)` takes the release velocity that `@ydinjs/drag` reports. Nothing in S1 depends on it, and whether the hero uses it is the owner's choice.

## Units

| Unit | Branch | Delivers | Decisions |
| --- | --- | --- | --- |
| **S1** | `core/spring-motion-1`, this one | `@ydinjs/core/utils/spring.js`; the derived table; the progress indicator on the core function | `RD-106`; `RD-107` points 1, 2 and 5 |
| **S2** | its own, after S1 merges | The press of `mx-button`, `mx-icon-button`, the split button and both button groups on the runtime layer | `RD-107` points 3 and 4, and its own decision |
| **S3** | its own | The switch handle | `RD-107` points 3 and 4, and its own decision |

The pull request of S1 says `Refs #520`. S3's pull request, or the last one, closes it.

**Dated 2026-12-11 by the architect: the interactive list items' press is a unit of #520 too,** #686, decided as [`repo:RD-164`](../decisions/RD-164.md) with its [plan](../spring-list-press-1/spring-list-press-plan.md), on `material-x/spring-list-press-1`. It comes before S3, the switch handle (#523), and moves S2's press module into material-x's `src/core/`.

**Dated 2026-12-12 by the architect: S3 is decided as [`repo:RD-165`](../decisions/RD-165.md),** with its [plan](../spring-switch-1/spring-switch-plan.md), on `material-x/spring-switch-1`, stacked on #686's branch. The handle's size follows a press on the runtime spring, and its place stays a CSS transition of the selection.

## S1: required properties and their witnesses

The rows name no engine. Each row controls time by pausing an `Animation` and setting its `currentTime`, and never waits on the clock. The oracle is the closed form of `RD-106` point 1, written in the test, and the readings above, which cite this record.

### The runtime class

| # | Property | Witness |
| --- | --- | --- |
| R1 | **It starts at rest.** `to(1)` from rest at 0: the velocity at the start is 0, within the bound that the sampling tolerance gives. | A row that reads the value a few milliseconds in. It fails for F5's missing sine term and for its critical case, which start with a velocity. |
| R2 | **ω = √k and the overshoot follow ζ.** With fast.spatial, the value peaks at 1.0948 at π/ω_d (139 ms). With an effects spring, no value exceeds 1. | Seeked rows. They fail for ω = k·π/180. |
| R3 | **It settles at the derived time.** The `Animation`'s effect ends at the reading for each expressive spring, and the value there is exactly the target. | A row per spring. It fails for a fixed duration and for a settle time at the first crossing. |
| R4 | **A retarget is continuous.** `to(1)`, seek to 100 ms, `to(0)`: the new spring starts at 1.0111 and at +4.988 per second, within the sampling bound. | A row. It fails for a release by reversed playback and for a restart at rest. |
| R5 | **The seeked animation is the state.** Seeking the running animation before `to` changes where the next spring starts. | A row. It fails if the elapsed time comes from a clock taken at the start. |
| R6 | **A given velocity is used.** `to(target, v)` starts at velocity `v`. | A row. |
| R7 | **Parameters follow the element.** Changing the stiffness property between two `to` calls changes the second spring's duration to the new reading. Properties defined after construction are read. | A row. It fails for parameters read once. |
| R8 | **Reduced motion.** Under emulated `prefers-reduced-motion: reduce`, `to(1)` gives 1 at once. | A row. |
| R9 | **One animation, no attribute.** After several `to` and `set` calls, the element has one animation for the property, and a `MutationObserver` sees no attribute change. | A row. It fails if an old animation isn't cancelled, or the value is written inline. |
| R10 | **`set` holds a value at rest.** After `set(0.5)`, the value is 0.5, and a following `to` starts at 0.5 with no velocity. | A row. |
| R11 | **The value interpolates.** With a custom property registered as `<number>`, a value halfway through a spring is strictly between its start and its target. | A row (F6). |
| R12 | **The overdamped case.** k 400, ζ 1.5 settles in 835 ms and never passes its target. | A row (the readings). |

### The build-time function and the table

| # | Property | Witness |
| --- | --- | --- |
| E1 | **The durations are the readings.** The function gives each of the twelve scheme springs its reading, and 1306 ms for k 50, ζ 1 at a threshold of 1/1000. | Rows. |
| E2 | **The easing is the spring.** Its first stop is 0 and its last is 1. Each stop, and each segment at its quarter points, is within 1/1000 of the closed form. | A row per scheme spring. |
| T1 | **The table is derived.** Its 24 keys are unchanged, and each value equals the function's output for its spring in its scheme. | A tproc node row. It fails if a row stays hand-written. |
| T2 | **The progress indicators don't change.** Their generated CSS is byte-identical to the base's. | A row over the rendered token packages, or the implementer's comparison saved in the report. |

**Witnesses for the implementer's report, in Chromium.** Each mutation fails at least the rows named:

- ω = k·π/180: R2, R3;
- no `(ζω/ω_d)·sin` term: R1, R2;
- `e^(−ωt)` for ζ = 1: R1, E2;
- a fixed duration of 150 ms: R3, E1;
- the settle time at the first crossing: R3, E1;
- a release by reversed playback: R4;
- a retarget that starts at rest: R4;
- the elapsed time from `performance.now()`: R5;
- parameters read in the constructor: R7;
- reduced motion ignored: R8;
- the old animation not cancelled: R9;
- one hand-written row kept in the table: T1.

**Engines.** A `linear()` easing and Web Animations on a registered custom property are platform features. The rows run in every engine in CI, and the implementer runs Chromium.

## S1: work

1. **`@ydinjs/core/utils/spring.js`:** the function, the class and the parameters' type (`RD-106`). It is added to `files.json`, the exports and the README's entry table. Its JSDoc states the preconditions: the parameters' domain, a `<number>` property, and a connected element.
2. **The table:** `packages/tproc/src/default/motion-effects.ts` derives its values from the store with the core function (`RD-107` point 1). tproc lists `@ydinjs/core` as a dependency.
3. **The progress indicator:** `spring.ts` is deleted, and its token modules call the core function with its threshold (`RD-107` point 2).
4. **material-x:** no source change is expected beyond point 3. A row that encodes a duration or a curve of the old table reads the table instead. A documentation page that states a duration states the derived one.
5. **The report,** in this directory: the mutations and the rows they fail, the size readings, the material-x rows whose expectations changed and why, and `verify`'s state on the head.
6. **The status sentences** of `RD-106` and of `RD-107`, which S1 implements in part, once the pull request has its number.

## S1: size

No limit applies before the first release (`repo:RD-24`). The report gives Brotli for `@ydinjs/core/utils/spring.js`, and each material-x row against its base with its control row (`RD-24` property 5). A `linear()` easing is about 500 characters where a bezier was about 30, so each component's CSS grows by its easings. The report names the largest growth.

## S1: stopping boundary

The implementer stops and returns to the architect if any of these happen:

- an engine doesn't interpolate a registered `<number>` custom property in a filled animation, or a paused and seeked animation's computed value isn't its effect's value;
- the progress indicators' CSS can't stay byte-identical;
- tproc can't depend on `@ydinjs/core` without a cycle or a change to the build order beyond the dependency;
- a material-x row fails for a reason other than a changed duration or curve, or a visual baseline changes;
- a row needs an engine condition.

## S2 and S3: what their plans decide

These are the architect's recommendations for the next plans, not decisions.

**Dated 2026-12-10 by the architect: S2 is decided as [`repo:RD-156`](../decisions/RD-156.md),** with its [plan](../spring-press-1/spring-press-plan.md), on `material-x/spring-press-1`. It follows the recommendations below, except in two places. A press is the button's own, from a pointer, a touch after the ripple's delay and `Space` held, and not the ripple's press as it is. The resting corners and paddings keep their CSS transitions on registered `<length>` values, and the geometry has none, because the plan's probe read that a transition of the geometry restarts at each change of the press value in two engines and hides it in all three.

**S2, the press of the button family.**

- One press value per button, a registered `<number>`, 0 at rest and 1 pressed, moved by the runtime class with the button's `pressed.container.corner-size.motion.spring` tokens.
- Corners and a standard group's member widths mix their rest and pressed geometry by that value. Every rule that changes a corner or a width on `:active` today, in the button's tokens, the split button and both groups, becomes a pressed endpoint.
- A press is the ripple's, and Space held on the focused button. A disabled button doesn't press.
- In a standard group, the group's `pressed.item.width.motion.spring` tokens are the member's press spring.
- Colours and state layers stay on `:active`, with the fast effects spring at build time (`RD-107` point 4). Today they take the fast spatial curve.
- A selection change keeps its shape transition at build time, and a press doesn't restart it. This is the risk that S2's plan reads first, in each engine.

**S3, the switch handle.** The handle's size follows a press, and its position follows the selection. `md.comp.switch` names no spring, so the system fast spatial spring governs (`RD-107` point 4). Whether the position is a runtime value, for a selection toggled mid-flight, is S3's question.

## Ruling on the loading indicator's baseline, 2026-12-04

**By the architect,** on the stop that the [report](spring-motion-report.md)'s section _`verify` on `63c494d40`, and the stop_ records: `loading-indicator.visual.browser.test.ts`'s _should match the seven rest shapes, uncontained and contained_ differs from its baseline in Chromium, in `verify` run 47432176651 at `63c494d40`. **The baseline is re-recorded, and the morph keeps the table's row.** Pull request #524 takes `record-baselines`, as [test-architecture.md](../../.agents/docs/test-architecture.md#what-screenshots-prove--and-dont) asks of a unit that changes what a visual row draws. S1's branch changes nothing under `.github/`, so the label applies.

- **The row draws a frame in the motion,** 500 ms into a tick, so it draws the curve. The plan's readings named the loading indicator as the one user of an easing alone, and the stopping boundary didn't foresee that a visual row captures its curve. The other visual rows that hold animations are the progress indicators', whose CSS is byte-identical, and the menu's, which finishes its animations before it draws.
- **The derived curve is closer to the motion that `repo:RD-83` chose the row for.** `RD-83` took `expressive.fast-spatial`'s curve because its spring has Compose's damping ratio, so over the tick it overshoots as Compose's morph spring (damping 0.6, stiffness 200) does. Against that spring, [`morph-curve-fit.ts`](probes/morph-curve-fit.ts) ([output](checks/morph-curve-fit.txt)) reads:

  | Over the 4666/7 ms tick | Peak | RMS error | Largest error | At 500 ms |
  | --- | --- | --- | --- | --- |
  | The bezier that the table had | 1.092 at 258 ms | 0.038 | 0.114 | 0.9965 |
  | The derived `linear()` | 1.095 at 261 ms | 0.014 | 0.032 | 0.9922 |

  Compose's spring peaks at 1.095 at 278 ms. Over 650 ms, the probe reproduces the research's reading of the bezier, an RMS error of 0.044, and the derived curve's is 0.023, below the research's fitted bezier's 0.024, which `RD-83` rejected as a number no token carries.

- **A curve of the morph's own** would bring back a hand-written bezier, which `RD-107` point 1 removes from the table and `RD-83` rejected for this indicator. `RD-83` point 4 still holds: the turn and the morph run on `expressive.fast-spatial`'s curve, which is now the spring's.
- **The implementer** re-records the row's baselines through `record-baselines`, and checks that only this row's baselines change. The report states which baselines changed and links this ruling. Another baseline that changes is still the stopping condition.

## Rulings on the feature proof, 2026-12-04

**By the architect,** on the four findings of the [feature proof](../reviews/spring-motion-1/feature-proof-claude.md), which read `27dc05b9a`, relayed by the coordinator. `verify` 47437043646 passed on that head in the three engines. The reviewer's tiers stand. `reviewer-1` and `reviewer-2` are defects that this branch repairs, so no finding outlives it. `reviewer-3` and `reviewer-4` are decisions.

| Finding | Tier | Ruling | Who |
| --- | --- | --- | --- |
| `reviewer-1` | A | A defect against `RD-106` point 5. The property's name is its CSS name, as `RD-106`'s dated note states. | The implementer, on this branch |
| `reviewer-2` | B | A defect in R8's witness. | The implementer, on this branch |
| `reviewer-3` | C | [`repo:RD-114`](../decisions/RD-114.md) states the last segment's tolerance that E2 tests. No code changes. | Recorded here |
| `reviewer-4` | C | [`repo:RD-115`](../decisions/RD-115.md): core is a development dependency of tproc. | The implementer, on this branch |

**The work, on this branch:**

1. **`reviewer-1`.** The class takes the property's CSS name, reads it with `getPropertyValue`, and gives its keyframes the name that a keyframe object takes. The JSDoc says the name is the CSS name.
   - **Row R13,** with no engine condition: `flex-grow`, a standard property whose value is a number and whose name has a hyphen, moves as a spring. Paused and seeked to a time inside the spring, its value is the closed form's within the rows' tolerance. At the end it is the target.
   - **Witness:** with the name given unchanged to the keyframes, R13 fails. The other rows don't change.
2. **`reviewer-2`.** R8 still runs with no engine condition, and holds under a stub. The stub reports a match only for the query `(prefers-reduced-motion: reduce)`, compared as the engine serializes a query's `media`, and no match for any other query.
   - **Witness:** the reviewer's mutation, which reads another query than `prefers-reduced-motion: reduce`, fails R8 in Chromium.
3. **`reviewer-4`.** `packages/tproc/package.json` moves `@ydinjs/core` from `dependencies` to `devDependencies`. tproc builds, and T1 passes. The report states that a search of tproc's build output finds no `@ydinjs/core`.
4. **The report** adds a section for this pass: R13's and R8's witnesses, Chromium's run of the affected files, and `verify`'s state on the new head. `RD-115`'s status sentence is added once its implementation is pushed, with #524. `RD-114` already holds.

**Then a recheck** reads the repairs, and repeats R13's and R8's mutations in the three engines, because both read engine mechanisms: keyframe property names, and `matchMedia`.
