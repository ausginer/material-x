# `mx-linear-progress-indicator` (#383, #410) — recheck of the feature proof's findings

**Files were read at:** `456ce5e9a` (`material-x/linear-progress-indicator-1`, in slot b, clean), the merge of `main` with #406. **Diff reviewed:** `c58054242`, the feature proof, to `456ce5e9a`. Under `src/progress-indicator/` and `tests/progress-indicator/`, only the two test files changed: `1937e9361` and `e37f74ec1`. `8d66427ee` adds the report's section _The feature proof's findings_, `remediation.mutations.ts` and `checks/remediation-mutations.md`.

**Governing records:** the [feature proof](feature-proof-claude.md)'s proof-1, proof-2 and proof-3, with their required properties; the [plan](../linear-progress-indicator-plan.md)'s `LP-D1`, `LP-D3`, `LP-D5`, LP-T1 and LP-T6; [`repo:RD-84`](../../decisions/RD-84.md) property 4, [`RD-87`](../../decisions/RD-87.md) properties 1 and 7, and [`RD-86`](../../decisions/RD-86.md) as #406 merged it; the implementer's [report](../linear-progress-indicator-report.md), _The feature proof's findings_.

**Lens:** recheck. I checked each remediation row on its own terms and didn't rely on the implementer's mutation run. The runs are in [`checks/recheck-checks.txt`](checks/recheck-checks.txt) (§1 to §5), with the mutation summary in [`checks/recheck-mutations.md`](checks/recheck-mutations.md), the mutation file [`recheck.mutations.ts`](recheck.mutations.ts), and the probe in [`probes/`](probes/). I repaired nothing. The probe was copied into the package, run, and removed.

**Verdict: the remediation meets each finding's required property in Chromium, Firefox and WebKit, and `verify` fails on the head.**

- **proof-1, proof-2 and proof-3 are resolved.** Each row fails, in each engine, when its mechanism is removed, and passes unmutated.
- **The two sides of the clamp each have a witness,** and so does the shrink's anchor at the end.
- **The mid-spring reads aren't timing-dependent.** They set `currentTime` on the paused transition, and each read is 0.14 px from its expected value against a 1 px tolerance.
- **The shrink row isn't circular under RD-86.**
- **recheck-1 (C), for the implementer:** `verify` 46869629561 on `456ce5e9a` fails in `static`. `fmt-check` rejects `.plan/linear-progress-indicator-1/checks/remediation-mutations.md`, which has no final newline. CI then skipped lint, typecheck and `typecheck-declarations`.

## Scope

**Covered:**

- The two changed test files, read, and run unmutated in the three engines as the mutation run's unmutated legs (§1): 73 rows in Chromium and in Firefox, and 71 in WebKit with 2 skipped. The #401 row's expected fail counts as a pass there.
- Six mutations in the three engines (§1):
  - my three doubted mutations of the feature proof, now expected to fail the new rows;
  - three of mine: no clamp at 0, no clamp at 1, and the stop indicator shrinking about its centre.
- The four remediation rows, ten runs in each engine (§2).
- A probe of each row's margin against its tolerance, in the three engines (§3).
- `verify` 46869629561 on `456ce5e9a` (§4, §6), and lint and typecheck locally for the two test files, which CI skipped (§5).
- The new spec row against RD-86 after #406's merge.

**Not covered:**

- The rest of the suite: no source changed after the feature proof, and the merge of #406 changed no file of this element.
- The implementer's `remediation.mutations.ts` run: I repeated its three mutations in my own file and didn't read its report beyond its outcome.

## Finding by finding

| Finding | Required property | Reading | Evidence |
| --- | --- | --- | --- |
| proof-1 (B): no row for a flat indicator's change of value under reduced motion | A row fails in each engine when a flat indicator's change of value runs a transition under reduced motion | **Met.** _"should change a flat indicator's value at once"_ draws a flat indicator at 0.2, turns reduced motion on while it is connected, sets 0.5, and expects no `CSSTransition`. With `.indicator` removed from the reduced-motion rule, it fails in the three engines. The indicator is connected across the change and first drawn determinate, so #401's WebKit case doesn't arise. The row passes in WebKit, ten times out of ten. | §1, §2 |
| proof-2 (B): the clamp rows pass without the clamp | A row fails in each engine when the progress that the drawing reads isn't clamped to 0..1 | **Met.** The rows now change a rendered flat indicator from 0 to 2 and from 1 to −1, pause the transition at 200 ms, and read the line's head. Without the clamp, both fail in the three engines. Without only the clamp at 0, the under-0 row fails. Without only the clamp at 1, the over-max row fails. | §1, §2, §3 |
| proof-3 (C): no row for the wavy stop indicator's shrink | None beyond `LP-D3` | **Exceeded.** A spec row reads the stop indicator's `DOMRect` at 0.99 in a wavy indicator. It expects the right edge at the host's, and the size at `min(stop-indicator.size, (1 − p) × width)`, which is 2.4 px. With the wavy stop rule's selector broken, it fails in the three engines. Without `transform-origin: right`, the stop shrinks about its centre and the row fails on its end in the three engines. | §1, §2, §3 |

**Timing in the mid-spring reads.** Each clamp row waits two frames after the first drawing, sets the value, and calls `pauseAt(indicator, 200)`. That sets the paused transition's `currentTime` to 200 ms. The read depends on the transition's timeline, not on the clock or on when the screenshot is taken. In the three engines the line's end is at 101 px and at 143 px, 0.14 px from `spring(200)` and `1 − spring(200)`. An unclamped end would be about 99 px away. In ten runs per engine, every run passed (§2). The rows also depend on the flat transition's spring: with no transition, the line would jump to the clamped end and the rows would fail for that reason. That is a coupling with LP-T10, not a defect.

**Circularity in the shrink row.**

- **The token is a selected one.** `stop-indicator.size` is a token that the `.linear` package selects from `md.comp.progress-indicator.linear`, and not a value given by hand. So RD-86 property 3 lets the row read it through `resolveTokenContract`. Every contract read in the spec file is a selected token, so the file holds RD-86 after #406's merge.
- **The token doesn't decide the expected size.** At 0.99 the expected size is the formula's 2.4 px, because the token's 4 px is larger. The existing stop-size row covers the token.
- **The observation is independent.** The row reads the element's box, not a computed custom property, and states the formula itself.
- **Where the formula comes from.** It is the prototype's rule, which report item 8 names. `LP-D3` says _"as Compose's wavy indicator does"_, and report item 8 already says that Compose's exact rule wasn't read. So the row witnesses the implemented rule, and that gap stays as the report states it. It is not new here.

**Margins in the shrink row.** The box is within 6 × 10⁻⁶ px of the expected size, and its right edge is at the host's, against a 0.01 px tolerance, in the three engines (§3).

## Findings

### recheck-1 — Tier C — `verify` fails on the head, on a record file's format

- **Finding:** `verify` 46869629561 on `456ce5e9a` fails in its `static` job.
- **Current behaviour / contract:**
  - `aube exec just fmt-check` reports _"Format issues found in above 1 files"_ for `.plan/linear-progress-indicator-1/checks/remediation-mutations.md`.
  - Locally, `oxfmt`'s output differs from the file only in its final newline.
  - `lint`, `typecheck` and `typecheck-declarations` were skipped in CI.
- **Why it is a problem:** nothing is accepted or proposed for merging until `verify` passes on its head (`repo:RD-15`, test-architecture's _Engines in development and in review_). No consumer is affected.
- **Evidence:** §4. Locally, `just lint` on the two changed test files and `just typecheck` in the package are clean (§5). That doesn't replace CI's run.
- **Required property:** `verify` passes on the branch's head.

**No other finding.**

## CI

- **`verify` 46869629561 on `456ce5e9a`: failure,** in `static` only (recheck-1). `lint`, `typecheck` and `typecheck-declarations` were skipped there.
- **The engine jobs passed.** The two changed files pass in `chromium` (45 and 28 rows), `firefox` and `webkit`, with the #401 row's expected fail in `webkit` (§6). The visual row passes against the baseline in `chromium`. `docs` and `measurements` passed.
- **Not accepted until `verify` passes on the head.**
