# Spring motion, unit S1 — report

**Implemented by the implementer on 2026-12-04,** on `core/spring-motion-1` from the plan's commit `ac9a42e55`, against [`repo:RD-106`](../decisions/RD-106.md) and points 1, 2 and 5 of [`repo:RD-107`](../decisions/RD-107.md), with the [plan](spring-motion-plan.md)'s sections _S1: required properties and their witnesses_, _S1: work_ and _S1: stopping boundary_. No stopping condition was met. The pull request is #524, and it says `Refs #520`.

## What changed

- **`@ydinjs/core/utils/spring.js`** (`packages/core/src/utils/spring.ts`): the type `SpringParameters`, the function `springTransition(spring, threshold?)`, which gives `{ easing, duration }`, and the class `Spring(element, property, stiffness, damping)`, with `to(target, velocity?)` and `set(value)`. One internal `solve` gives the closed-form state, the amplitude and the settle time, and one `sample` draws the lines; both layers use them. The entry is in `files.json`, the exports and the README's _Utils_ table.
- **The settle time** is found from the extrema: the displacement is monotonic between two of them, so the search steps from extremum to extremum until one is within the bound, and bisects the step that crosses it. That gives the last crossing exactly, with a few evaluations, so `to` pays no scan.
- **The table,** `packages/tproc/src/default/motion-effects.ts`, derives its 24 keys from the store's spring tokens in each motion scheme with `springTransition`. tproc lists `@ydinjs/core` as a dependency. Nx's `^build` builds core before tproc, and core depends on nothing of tproc's, so there is no cycle and no change to the build order beyond the dependency.
- **The built table holds literals.** material-x's browser rows import `@ydinjs/tproc/default/motion-effects.js`, and the store reads files with `node:fs`, which a browser can't. So tproc's tsdown configuration evaluates the source in Node while building and emits its values as an object literal. The emitted declaration types each key as `string`.
- **The progress indicators:** `progress-indicator/styles/default/spring.ts` is deleted, and their token package calls `springTransition({ stiffness: 50, damping: 1 }, 1 / 1000)`.
- **material-x:** no other source changed. The ripple's spec note, `core/animations/ripple/ripple.spec.md`, stated the fill as the old bezier and 150 ms. It now states the fast effects spring's `linear()` and 138 ms. Its 150 ms exit is a constant of `ripple.ts` and is unchanged.

## Verification

All in Chromium, as the [rule](../../.agents/docs/test-architecture.md#engines-in-development-and-in-review) says. CI runs the other engines.

- **Rows.** `packages/core/tests/utils/spring.browser.test.ts`: R1 to R12, E1 and E2, 38 rows. `packages/tproc/tests/default/motion-effects.node.test.ts`: T1, 13 rows, which read the built table and the committed store. The repository's `just test` passed whole: 242 files, 8069 rows passed and 4 skipped.
- **T2, the progress indicators' CSS,** is byte-identical. `just debug` of `progress-indicator/styles/{linear,circular}/main.css.ts` with the old `spring.ts` and with the core function gives the same bytes: SHA-256 `de7330c6c42a0e34f3535e5e57d9bbbb6dacd6ed9eaf0f205d255a75a6660b92` for the linear one and `d6e17840648c40427aa36644fa137029c9d8ad85a7fcfdf90ca866fe477ec4e9` for the circular one. Both hold `1.306s` and the same `linear()`.
- **Mutations.** [`probes/spring-mutations.ts`](probes/spring-mutations.ts) applies each of the plan's twelve mutations, runs the rows, and restores the source. Its output is [`checks/spring-mutations.txt`](checks/spring-mutations.txt). Each mutation fails the rows the plan names, and often more:

  | Mutation | Plan | Fails |
  | --- | --- | --- |
  | ω = k·π/180 | R2, R3 | R2, R3, and every other row that reads a value or a duration |
  | no `(ζω/ω_d)·sin` term | R1, R2 | R1 (underdamped), R2, R3, R4, E1, E2, and others |
  | `e^(−ωt)` for ζ = 1 | R1, E2 | R1 (critically damped), E2, R3 and E1 for the effects springs |
  | a fixed duration of 150 ms | R3, E1 | R3, E1, R7, R12 |
  | the settle time at the first crossing | R3, E1 | R3, E1 for the spatial springs, R2, R4, R7 |
  | a release by reversed playback | R4 | R4 |
  | a retarget that starts at rest | R4 | R4 |
  | the elapsed time from `performance.now()` | R5 | R4, R5 |
  | parameters read in the constructor | R7 | R7 |
  | reduced motion ignored | R8 | R8 |
  | the old animation not cancelled | R9 | R9, and the rows that find one animation |
  | one hand-written row kept in the table | T1 | T1 for that row |

  The first crossing fails R2 because its 139 ms peak lies after the fast spatial spring's first crossing, where that mutation ends the animation.

- **Format, lint and typecheck** pass on every changed file, in core, tproc and material-x. Lint reported two errors in the new core rows, an object literal asserted as a `MediaQueryList` and a `MutationObserver` callback that returned `push`'s value. The rows were rewritten without them.

## Where the rows read the plan more exactly

- **Standard fast spatial settles at 156 ms,** not the 155 ms of the [readings](checks/spring-readings.txt). The bound's last crossing is at 155.033 ms, so `RD-106` point 2's first whole millisecond is 156. The readings' scan stepped `ms += 0.1`, whose accumulated error put its sample at 154.99999 ms, and it found no sample in (155, 155.033]. E1's row states 156 and says why. Every other reading matches.
- **E2's last segment.** `RD-106` point 3 samples the spring, and its last stop is the target. The spring at its settle time is up to 0.2% of its amplitude from the target, which is more than the 0.1% tolerance, so a sampler that judged the last segment against the target would split it without end. The sampler judges every segment against the spring, as the progress indicator's did, and E2 allows the last segment its share of that final step: 1/1000, plus the share times the spring's distance from the target at the end.
- **R2 also reads the value 15 ms either side of π/ω_d,** which is lower there, so the row checks a peak. Without the sine term the curve still passes 1.0948 at π/ω_d, where the sine is 0, and peaks earlier, near 110 ms.
- **R1 runs two springs,** the fast spatial and the fast effects, so that it fails for F5's critical case as the plan says. With the fast spatial spring alone, the `e^(−ωt)` mutation left R1 passing.
- **R8 stubs `MediaQueryList`'s `matches`** rather than emulating the media feature, which needs a Playwright command that WebDriver lacks. So the row runs in every engine, with no engine condition.

## Size

Brotli, with size-limit and the Rolldown preset. No limit applies before the first release (`repo:RD-24`).

- **`@ydinjs/core/utils/spring.js`:** 1031 B, the whole entry. Core's configuration has no row for it, so this reading is from a one-row configuration that wasn't committed.
- **material-x** against the base `138bb965a`, in [`checks/size-report.md`](checks/size-report.md): every entry whose CSS takes a row of the table grows, by its easings, from +196 B (the loading indicator) to **+574 B, the split button**, the largest. `complete` grows by 480 B. The control rows don't move: both progress indicators, whose CSS is byte-identical, and the entries that import no row, such as `badge/badge`, `card/card` and `list/list`. Core's, box-quad's and drag's rows don't move.

## Not verified here

- **Firefox and WebKit,** which CI runs.
- **Visual rows,** which run only on GitHub's runner. The rows compare settled states, and S1 changes only the course of a transition, so no baseline is expected to change. If one does, that is the plan's stopping condition, and the unit returns to the architect.

## `verify` on `63c494d40`, and the stop

**Dated 2026-12-04.** `verify` run 47432176651 failed in two jobs. Firefox passed.

- **WebKit, job 145388460471:** `top-app-bar.spec.browser.test.ts`'s _should change the color over the motion duration and easing_ compared the transition's easing as a string. WebKit serializes a timing's `linear()` with two decimals and the computed style with four, so the strings differed and the duration matched. The row now compares the stops as numbers, within the two decimals, in every engine. It passes in Chromium and in WebKit, the file run alone in each.
- **Chromium's visual job, job 145388460435: a visual baseline changed,** the plan's stopping condition. `loading-indicator.visual.browser.test.ts`'s _should match the seven rest shapes, uncontained and contained_ differs from its baseline in 1350 pixels, a ratio of 0.03. The indicator's turn and morph take `expressive.fast-spatial`'s easing over their own tick of 4666/7 ms, and the row pauses them 500 ms into a tick. The derived `linear()` puts a different progress at that frame than the bezier did, so the shapes and their rotation move. The plan's readings named this module as the only one that uses an easing alone. Whether the baseline is re-recorded or the morph keeps a curve of its own is the architect's decision, so the unit returns to the architect.

## The loading indicator's baseline, re-recorded

**Dated 2026-12-04,** under the architect's [ruling](spring-motion-plan.md#ruling-on-the-loading-indicators-baseline-2026-12-04). `git diff --quiet origin/main...origin/core/spring-motion-1 -- .github/` exited 0, so #524 took the `record-baselines` label. The baselines run 47435649422 succeeded and opened #527, at `41b6ca860`, which is the owner's to merge. It changes one baseline: `packages/material-x/tests/loading-indicator/__screenshots__/loading-indicator.visual.browser.test.ts/loading-indicators-chromium-linux.png`. No other baseline changed.

## Remediation of the feature proof

**Dated 2026-12-04,** on items 1 to 4 of the plan's [rulings on the feature proof](spring-motion-plan.md#rulings-on-the-feature-proof-2026-12-04), from `e8b2f491d`. The [feature proof](../reviews/spring-motion-1/feature-proof-claude.md) found `reviewer-1` to `reviewer-4`.

- **`reviewer-1`.** `Spring` takes the property's CSS name. It reads the name with `getPropertyValue`, and its keyframes take the name that a keyframe object takes: a custom property's as it is, and a standard property's in camelCase, so `flexGrow` for `flex-grow`. The constructor converts the name once. The JSDoc says that the name is the CSS name, and it names `flex-grow`.
  - **R13,** _should move a standard property by its CSS name_, with no engine condition, moves `flex-grow` on the fast spatial spring. At 50, 139 and 250 ms its value is the closed form's within the rows' tolerance, and at 348 ms it is 1.
  - **Witness:** with the CSS name given unchanged to the keyframes, R13 fails and no other row does.
- **`reviewer-2`.** R8's stub wraps `matchMedia`. For a query whose `media` equals the engine's serialization of `(prefers-reduced-motion: reduce)`, it returns the engine's list with `matches` true. For every other query, it returns the engine's list unchanged. The row still has no engine condition.
  - **Witness:** with the class reading `(prefers-color-scheme: dark)`, R8 fails in Chromium and no other row does.
- **`reviewer-4`.** `@ydinjs/core` moved from `dependencies` to `devDependencies` in `packages/tproc/package.json`, as `repo:RD-115` decides, and the lockfile records it. tproc builds, and T1's 13 rows pass. A search of tproc's build output, its `.js` and `.d.ts` files outside `src`, `tests`, `scripts` and `node_modules`, finds no `@ydinjs/core`.
- **`reviewer-3`** changes no code: `repo:RD-114` states the tolerance that E2 tests.
- **Runs, in Chromium:** `packages/core/tests/utils/spring.browser.test.ts`, 39 rows, and `packages/tproc/tests/default/motion-effects.node.test.ts`, 13 rows. Format, lint and typecheck pass on the changed files. [`checks/spring-mutations.txt`](checks/spring-mutations.txt) is rerun with the two new mutations: every mutation fails the rows the plan names. The recheck repeats R13's and R8's mutations in the three engines.
- **Head:** the remediation is `82c0edf3a`, and `RD-115`'s status sentence follows it in the next commit. `verify` is pending on the head.
