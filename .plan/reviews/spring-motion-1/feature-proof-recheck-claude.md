# Spring motion, unit S1 (#524) — recheck of the feature proof

**Files were read at `532ad01c552e5a4ca6367c7da82f882ff946c815`**, the head of `core/spring-motion-1`, detached in slot d with a clean tree. The diff is `2a49fce40..532ad01c5`. Written by the reviewer on 2026-12-04.

**Governing records:** the [feature proof](feature-proof-claude.md), which read `27dc05b9a`; the plan's [rulings on the feature proof](../../spring-motion-1/spring-motion-plan.md#rulings-on-the-feature-proof-2026-12-04) (`e8b2f491d`); [`repo:RD-114`](../../decisions/RD-114.md), [`repo:RD-115`](../../decisions/RD-115.md), and the dated notes in `RD-106` and `RD-107`; and the report's [_Remediation of the feature proof_](../../spring-motion-1/spring-motion-report.md#remediation-of-the-feature-proof) (`82c0edf3a`, and `532ad01c5` for `RD-115`'s status).

**Verdict: all four findings are closed. No new finding.** `reviewer-1` and `reviewer-2` are repaired, and their mutations fail their rows in Chromium, Firefox and WebKit. `reviewer-3` is decided by `RD-114` with no code change, and `reviewer-4` is decided by `RD-115` and implemented. `verify` run 47440708602 passed on `532ad01c5` in the three engines.

## Scope

**Covered.** The remediation diff: `Spring`'s keyframe name and JSDoc, rows R8 and R13, tproc's manifest and the lockfile, the mutation probe's two new mutations, and the decisions' dated notes and status sentences.

**Not covered.** Everything that the remediation doesn't change. The feature proof's results at `27dc05b9a` stand for it, because the diff touches only the files above.

## The findings

### `reviewer-1` — closed

- **The repair.** The constructor converts the property's CSS name once. A custom property's name stays as it is, and a standard property's name becomes camelCase for the keyframes, so `flex-grow` becomes `flexGrow`. `getPropertyValue` still takes the CSS name. The class's JSDoc and its `@param` say that the name is the CSS name, and they name `flex-grow`.
- **R13,** _should move a standard property by its CSS name_, moves `flex-grow` on the fast spatial spring. It checks the closed form at 50, 139 and 250 ms, and the target at 348 ms.
- **The engines.** Run one engine at a time:
  - **R13's mutation,** the CSS name given unchanged to the keyframes, fails R13 and no other row in Chromium, Firefox and WebKit ([`checks/recheck-mutations.txt`](checks/recheck-mutations.txt)).
  - **The feature proof's probe, rerun:** `flex-grow` now moves as a spring in the three engines. Its keyframes carry `flexGrow`, its duration is 348 ms, it is at 5.0523 at 100 ms and at 5 at the end ([`checks/property-name-recheck.txt`](checks/property-name-recheck.txt)).
  - The value at 100 ms is 0.003 from the closed form's 5.0555. That is within the sampling tolerance, `0.001·A` with A = 5.
  - `flexGrow`, which isn't a CSS name, now jumps to its target. So does `z-index`, whose computed value at rest is `auto`, not a number. Both are outside the contract as `RD-106`'s note states it.

### `reviewer-2` — closed

- **The repair.** R8's stub wraps `matchMedia`. It reports a match only for the query whose `media` equals the engine's own serialization of `(prefers-reduced-motion: reduce)`, and returns the engine's list unchanged for any other query. The row has no engine condition.
- **The engines.** Each of these mutations fails R8 and no other row, in Chromium, Firefox and WebKit ([`checks/recheck-mutations.txt`](checks/recheck-mutations.txt)):
  - the feature proof's mutation, which reads `(prefers-color-scheme: dark)`;
  - the plan's _reduced motion ignored_.
- **One observation, not a finding.** The boolean query `(prefers-reduced-motion)` matches in exactly the same states as `(prefers-reduced-motion: reduce)`, because the feature has only two values. R8 fails for it too, in the three engines. The row is stricter than the property, as the ruling's exact comparison chose, and no correct implementation in this repository is affected.

### `reviewer-3` — closed by `RD-114`

`RD-114` states the last segment's tolerance, `0.001·A + s·d` at the fraction s, which is the tolerance that E2 tests. It supersedes `RD-106` point 3 for that segment. `RD-106` carries a dated note that names it. `RD-114`'s status is _Implemented_ by #524, with no code change, which matches the sampler and E2 at both heads.

### `reviewer-4` — closed by `RD-115`

- **The repair.** `@ydinjs/core` moved to tproc's `devDependencies`, and the lockfile records it. `RD-107` carries a dated note that names `RD-115`, and `RD-115`'s status is _Implemented_ by #524.
- **Rechecked here:**
  - After `just build`, no `.js` or `.d.ts` file of tproc outside `src`, `tests`, `scripts` and `node_modules` contains `@ydinjs/core`.
  - Nx's project graph still has the static edge from `@ydinjs/tproc` to `@ydinjs/core`, and tproc's `build` depends on `^build`, so core still builds before tproc's plugin evaluates the table.
  - T1's 13 rows pass in Node.

## Runs

- **Local, one engine at a time:** `packages/core/tests/utils/spring.browser.test.ts`, unmutated, 39 of 39 rows pass in Chromium, Firefox and WebKit. `packages/tproc/tests/default/motion-effects.node.test.ts`: 13 of 13 pass.
- **Mutations repeated in the three engines,** as the ruling asks:

  | Mutation | Row | Chromium | Firefox | WebKit |
  | --- | --- | --: | --: | --: |
  | none | — | 0 of 39 | 0 | 0 |
  | the CSS name given unchanged to the keyframes | R13 | 1 (R13) | 1 | 1 |
  | another media query than `prefers-reduced-motion: reduce` | R8 | 1 (R8) | 1 | 1 |
  | reduced motion ignored | R8 | 1 (R8) | 1 | 1 |
  | reviewer: `(prefers-reduced-motion)`, an equivalent query | R8 | 1 (R8) | 1 | 1 |

- **Read from the implementer's record:** the rest of the plan's mutations, in Chromium ([`spring-mutations.txt`](../../spring-motion-1/checks/spring-mutations.txt)). The remediation doesn't touch their mechanisms, and the feature proof repeated them in the three engines at `27dc05b9a`.
- **CI:** `verify` run 47440708602 on `532ad01c5` succeeded. `spring.browser.test.ts`, 39 rows, passes in jobs `chromium` (145417747916), `firefox` (145417747865) and `webkit` (145417748013), and `motion-effects.node.test.ts`, 13 rows, in `chromium`.
