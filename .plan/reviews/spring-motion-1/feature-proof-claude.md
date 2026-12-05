# Spring motion, unit S1 (#524) — feature proof

**Files were read at `27dc05b9ac0b5a39db6d9d1c16d409fd13510228`**, the head of `core/spring-motion-1`, detached in slot d with a clean tree. The diff is `origin/main...27dc05b9a`. Written by the reviewer on 2026-12-04.

**Governing records:** the [plan](../../spring-motion-1/spring-motion-plan.md), with S1's rows R1–R12, E1–E2 and T1–T2, its mutations, its stopping boundary and its _Ruling on the loading indicator's baseline, 2026-12-04_; [`repo:RD-106`](../../decisions/RD-106.md); points 1, 2 and 5 of [`repo:RD-107`](../../decisions/RD-107.md); and the dated note in [`repo:RD-83`](../../decisions/RD-83.md). The implementer's [report](../../spring-motion-1/spring-motion-report.md), with [`spring-mutations.txt`](../../spring-motion-1/checks/spring-mutations.txt) and [`size-report.md`](../../spring-motion-1/checks/size-report.md).

**Verdict: no Tier A finding against a row of the plan. Every row holds, and every one of the plan's mutations fails its named rows in Chromium, Firefox and WebKit. There are four findings: one Tier A on the class's published contract outside the plan's rows, one Tier B on R8's witness, and two Tier C to route to the architect. `verify` passed on the head in all three engines.**

## Scope

**Covered.**

- **Source, read line by line:** `packages/core/src/utils/spring.ts`, the tproc table and its tsdown plugin, the progress indicator's token module, the ripple's spec note, the top app bar's changed row, and the `files.json`, `package.json` and README entries.
- **The closed form in `solve`, checked by derivation:** the underdamped and critically damped displacement and velocity, the overdamped roots and coefficients, and each branch's first extremum. The settle-time search is sound: between two extrema, `|x|` exceeds the bound only before a single crossing, so the bisection finds the last crossing.
- **Rows, read against the plan:** `packages/core/tests/utils/spring.browser.test.ts` (R1–R12, E1, E2, 38 rows) and `packages/tproc/tests/default/motion-effects.node.test.ts` (T1, 13 rows). T2 is the implementer's byte comparison in the report, which the plan allows. It was not repeated here. CI's Chromium visual job shows that the progress indicators' rows don't change.
- **The decisions' status sentences** follow [documentation.md §6](../../../.agents/docs/documentation.md#a-decisions-status). `RD-106`'s sentence says _Implemented_ by #524. `RD-107`'s says _Implemented_ by #524 in part, for points 1, 2 and 5.
- **Documentation that states a duration or curve** (plan, work item 4): searched in the `.md` and `.mdx` files under `packages/material-x/src`. The ripple's spec note, which now says 138 ms, is the only one that named a row of the table.

**Not covered.** Visual rows, which are CI's. T2 was not repeated. Safari was not run. The size readings were not re-measured. The landing page claim (P3) is outside S1.

## Engines

**Local, one engine at a time with nothing else running:**

- **Chromium, unmutated:** `spring.browser.test.ts`, 38 passed. `motion-effects.node.test.ts` (Node), 13 passed. The material-x directories of every component that imports the table, and of the progress indicators (`button`, `button-group`, `checkbox`, `core`, `fab`, `list`, `loading-indicator`, `menu`, `navigation`, `radio`, `select`, `slider`, `switch`, `text-field`, `top-app-bar`, `progress-indicator`): 75 files, 4131 rows passed and 2 skipped.
- **Mutations in the three engines:** [`probes/engine-mutations.ts`](probes/engine-mutations.ts), output [`checks/engine-mutations.txt`](checks/engine-mutations.txt).
- **The reviewer's probe in the three engines:** [`probes/property-name.browser.test.ts`](probes/property-name.browser.test.ts), output [`checks/property-name.txt`](checks/property-name.txt).

**From CI: `verify` run 47437043646 on `27dc05b9a`.**

- **`webkit` (job 145405376615): success.** `spring.browser.test.ts` 38 rows, `top-app-bar.spec.browser.test.ts` and both progress indicator spec files pass. The job ran 183 files.
- **`chromium` (job 145405376637): success,** including the visual `loading-indicator.visual.browser.test.ts` on the re-recorded baseline, and `motion-effects.node.test.ts`.
- **`firefox` (job 145405376589): success.** `spring.browser.test.ts` 38 rows, `top-app-bar.spec.browser.test.ts` and both progress indicator spec files pass. The job ran 183 files.

### Mutations repeated in the three engines

The runtime class's mechanisms are Web Animations: keyframes on a property, `currentTime`, `fill`, `cancel()` and seeking. The rule names animation and timers as mechanisms that engines implement differently. So every runtime-class mutation of the plan's was repeated, with three of the reviewer's own. **Each engine fails the same rows for each mutation, and the plan's mutations fail the rows that the implementer's Chromium record lists.**

| Mutation | Plan | Chromium | Firefox | WebKit |
| --- | --- | --: | --: | --: |
| none (unmutated) | — | 0 of 38 | 0 | 0 |
| ω = k·π/180 | R2, R3 | 34 | 34 | 34 |
| no `(ζω/ω_d)·sin` term | R1, R2 | 22 | 22 | 22 |
| `e^(−ωt)` for ζ = 1 | R1, E2 | 11 | 11 | 11 |
| a fixed duration of 150 ms | R3, E1 | 18 | 18 | 18 |
| the settle time at the first crossing | R3, E1 | 9 | 9 | 9 |
| a release by reversed playback | R4 | 1 (R4) | 1 | 1 |
| a retarget that starts at rest | R4 | 1 (R4) | 1 | 1 |
| the elapsed time from `performance.now()` | R5 | 2 (R4, R5) | 2 | 2 |
| parameters read in the constructor | R7 | 1 (R7) | 1 | 1 |
| reduced motion ignored | R8 | 1 (R8) | 1 | 1 |
| the old animation not cancelled | R9 | 5 (R9 and others) | 5 | 5 |
| reviewer: `fill: 'none'` | R3, R8, R10 | 9 | 9 | 9 |
| reviewer: the last keyframe on the spring, not the target | R3 | 6 | 6 | 6 |
| **reviewer: another media query than `prefers-reduced-motion: reduce`** | R8 | **0, survives** | **0** | **0** |

**Read from the implementer's record:** _one hand-written row kept in the table_ fails T1. It is a Node row, and the engines don't apply to it.

## The three points flagged for review

- **(a) Standard fast spatial settles at 156 ms. Confirmed.** An independent scan in whole microseconds ([`probes/settle-readings.ts`](probes/settle-readings.ts), [output](checks/settle-readings.txt)) puts the bound's last crossing at 155.033 ms. By `RD-106` point 2, the first whole millisecond after it is 156. The other eleven readings, and the progress spring's 1306 ms, agree with the implementation. The plan's _Readings_ and `checks/spring-readings.txt` still say 155. The report records the correction and why, which is enough for an append-only record. No finding.
- **(b) E2's allowance for the last segment is necessary and bounded.** See `reviewer-3`. The row is sound: its allowance is the final step at each quarter point, which is under the 0.2% threshold. What can't hold as written is the plan's E2 and `RD-106` point 3.
- **(c) The tproc table built as literals.** The built `default/motion-effects.js` is an object literal, and the plugin's output equals the source's values, which T1 checks against the built file. The emitted declaration types each key as `string` where the old `as const` gave literal types. The material-x typecheck passes. No built or declared tproc module imports `@ydinjs/core`, so the new dependency is used only at build time. See `reviewer-4`.

**Also examined: the top app bar's row (a27a8c898), with no finding.** WebKit's failure came from the serialization of a `linear()` easing, which is the curve's new form, so it falls inside the stopping boundary's _changed duration or curve_. The row still tells the table's rows apart. It compares the duration exactly and the stops' count, and the value of each stop within 0.0051. The two rows of the same damping ratio, whose stops nearly coincide, differ in duration.

## Findings

### reviewer-1 — Tier A — `Spring` doesn't move a numeric CSS property whose name has a hyphen, in either spelling

- **Current behavior.** The class uses its `property` argument both as a keyframe key and as the argument of `getPropertyValue`. A keyframe object takes a standard property in camelCase and drops its hyphenated name. `getPropertyValue` takes only the hyphenated name.
  - With `'flex-grow'`, the keyframes carry no property. An animation of 348 ms runs and the value stays at 0.
  - With `'flexGrow'`, the start position reads as `NaN`, the spring's duration is 0, and the value jumps to its target.
  - `'z-index'` does neither.
  - `opacity`, the control, moves as a spring.

  All three engines give these results.

- **Contract.** `RD-106` point 5: the class _"moves one numeric CSS property of one element"_, and the property is _"a custom property registered with `syntax: '<number>'`, or a property such as `opacity` whose value is a number"_. The JSDoc says the same. `flex-grow`, `flex-shrink`, `order` and `z-index` are numeric properties, as are `font-weight`, `line-height` and the SVG opacities. Every one of them has a hyphen.
- **Why it is a problem.** A consumer who follows the published contract gets no motion, or a jump, and no error. S1 has no caller in the repository, and S2's planned caller is a registered custom property, so nothing in the repository observes it yet.
- **Evidence.** [`checks/property-name.txt`](checks/property-name.txt): the keyframe properties that each engine keeps, the duration, and the value at 100 ms and at the end.
- **Required property.** Each property name that the contract admits moves as a spring, or the contract names exactly the properties it admits. Which of the two is a call on the published surface, so it goes to the architect.

### reviewer-2 — Tier B — R8's witness can't tell which media query the class reads

- **Current behavior.** R8 stubs `MediaQueryList.prototype.matches` to return `true` for every query. If the class reads another query, such as `(prefers-color-scheme: dark)`, R8 still passes. That query doesn't match in the test browsers, so every other row passes too. The mutation survives in Chromium, Firefox and WebKit.
- **Contract.** `RD-106` point 5 and R8: the class reads `prefers-reduced-motion: reduce` with `matchMedia` at each `to`. The plan's witness was an emulated `prefers-reduced-motion: reduce`. The report replaces it with the stub, because WebDriver, which drives Safari, has no command to emulate the feature. That reason holds.
- **Why it is a problem.** The row is the only instrument for the reduced-motion property (`RD-107` point 5), and it proves that some query is read, not which one.
- **Evidence.** [`checks/engine-mutations.txt`](checks/engine-mutations.txt), _reviewer: another media query than prefers-reduced-motion_: 38 of 38 rows pass in each engine.
- **Required property.** R8 fails when the class reads any query other than `prefers-reduced-motion: reduce`, still with no engine condition.

### reviewer-3 — Tier C — `RD-106` point 3 and the plan's E2 can't both hold at the default threshold

- **Current behavior.** `RD-106` point 3 says that each segment is within `0.001·A` of the spring at its quarter points, and that the last stop is the target. The plan's E2 says the same. At its settle time, the spring is up to `0.002·A` from its target (point 2). So the last segment, which ends at the target, is up to that final step away from the spring at its end, and up to 0.75 of the step at its last quarter point. In every one of the nine scheme springs and the overdamped spring, the last segment's largest gap equals the final step: 0.00175 to 0.00199. That is above 0.001.
- **The implementation.** The sampler judges every segment against the spring, as the old progress-indicator sampler did, and draws the last stop at the target. E2 adds `share × step` to the last segment's tolerance. Judging the last segment against the target couldn't end: the gap at the last quarter point stays near 0.75 of the step, however short the segment.
- **Why it is a problem.** The decision and the plan state a property that no implementation can satisfy. The row encodes a weaker one that the plan doesn't name. No consumer observes it, because the step is within the threshold that point 2 accepts.
- **Evidence.** [`checks/settle-readings.txt`](checks/settle-readings.txt), the _final step_ and _largest gap_ columns.
- **Required property.** The decision and the plan state the property that E2 tests. Rewording a decision is the architect's.

### reviewer-4 — Tier C — tproc declares `@ydinjs/core` as a runtime dependency, which no published module of tproc imports

- **Current behavior.** `packages/tproc/package.json` lists `"@ydinjs/core": "0.1.0"` under `dependencies`. The tsdown plugin evaluates `src/default/motion-effects.ts` at build time and emits literals, so no built `.js` or `.d.ts` of tproc imports core.
- **Contract.** `RD-107` point 1: _"tproc takes `@ydinjs/core` as a dependency for the function."_ The decision assumed that the table calls the function where it is imported. The plugin, which the report explains by the store's use of `node:fs`, makes the use build-time only.
- **Why it is a problem.** Today nothing changes for a program, since neither package is on the registry. Under [releasing.md](../../../.agents/docs/releasing.md#versions-tags-and-dist-tags), a dependency on another `@ydinjs` package must be on the registry when the dependent is released. So tproc's first release now waits for core's, and an install of tproc installs core, for a function that it doesn't run.
- **Evidence.** Search of tproc's build output for `@ydinjs/core`: no match. The built `default/motion-effects.js` and its `.d.ts` were read after `just build`.
- **Required property.** tproc's manifest says what its published modules need. Whether a build-time dependency is a `dependency` or a `devDependency` here, and whether `RD-107` point 1 should say so, is the architect's call.

## Summary for the gate

- No row of S1 fails, and no mutation of the plan's survives, in any engine.
- `reviewer-1` (A) and `reviewer-2` (B) outlive the branch unless it repairs them.
- `reviewer-3` and `reviewer-4` (C) are wording and manifest questions for the architect.
- `verify` 47437043646 on `27dc05b9a`: success. Chromium, Firefox and WebKit passed.
