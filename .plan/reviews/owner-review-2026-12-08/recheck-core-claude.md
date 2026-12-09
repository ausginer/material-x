# #653, the `Spring`, `@ydinjs/macros` and the repository's lint: recheck

**Files read at `9534ccc5b`**, the head of `owner-review-2026-12-08` and of #653 when the coordinator's task was sent, from `origin`, in slot d with a detached head. The remediation is `576e20a2e` (core), `be4b2c384` (the root ESLint configuration) and `9d742bd6b` (records). `9534ccc5b` adds only the drag feature proof's record to `9d742bd6b`.

Written by the reviewer (Mx Reviewer D) on 2026-12-09, on the coordinator's task. The core feature proof was another reviewer's, and that reviewer has been cleared, so this recheck reads its findings as written.

**Governing records:**

- [`owner-review-plan.md`](../../owner-review-2026-12-08/owner-review-plan.md), _Rulings on the feature proof (2026-12-09)_, items 18 and 19.
- [`repo:RD-106`](../../decisions/RD-106.md) with its note on the feature proof, and [`repo:RD-150`](../../decisions/RD-150.md) with its note on the feature proof, at `9534ccc5b`.
- The [feature proof](feature-proof-core-claude.md) at `b9e5f62d1`, `reviewer-1` to `reviewer-5`.
- The implementer's [report](../../owner-review-2026-12-08/owner-review-report.md), §_The core feature proof's remediation (2026-12-09)_, with [`checks/spring-cancel-order.txt`](../../owner-review-2026-12-08/checks/spring-cancel-order.txt) and [`checks/bind-overload-root.txt`](../../owner-review-2026-12-08/checks/bind-overload-root.txt).

**Verdict: the core part of #653 is accepted at `9d742bd6b`.** Each of the feature proof's five findings is resolved as the rulings say, and no new finding survives. `verify` passed on `9d742bd6b`, the last commit that changed more than records. This acceptance covers Part A items 1 to 3, Part B items 13 to 16, and items 18 and 19. **It doesn't accept #653 itself.** The [drag feature proof](feature-proof-drag-claude.md) at `b9e5f62d1` isn't accepted: it has `reviewer-1` to `reviewer-6`, and its recheck is still owed.

- **`verify` run [48205411330](https://github.com/ausginer/material-x/actions/runs/48205411330) on `9d742bd6b` passed every job** ([CI](checks/core-recheck-ci.txt)). In `chromium`, `firefox` and `webkit`, `spring` passes with 49 tests, and `ActiveDescendant`, `Typeahead` and `bind` pass too. The `static` job's root `just lint` and `just typecheck` pass. No `verify` ran on `9534ccc5b`, which changes only records.
- **No baselines proposal is owed, so this recheck inspects none.** #653 has no `record-baselines` label, and the remediation changes no visual row.

## Scope

- **Read:** the three remediation commits in full, the five findings, the rulings, both notes and their status sentences, and `documentation.md` §6, _A decision's status_.
- **Ran,** in slot d at `9534ccc5b`, one engine at a time, with nothing else of this recheck running:
  - `spring.browser.test.ts` unmutated, and five mutations of `#play` and `to()`, each in Chromium, Firefox and WebKit ([transcript](checks/core-recheck-spring.txt), [script](probes/core-recheck-spring.sh.txt));
  - the architect's cases S1 to S13 and five cases of my own, linted with the root configuration ([cases](probes/core-recheck-selector-cases.ts.txt), [reading](checks/core-recheck-selector.txt));
  - `@bind` removed from `Gesture`'s `raise`, then drag's `just lint` (in the same reading).
- **Not run again:** the core feature proof's mutations that the remediation doesn't touch (`6d1c62edd`'s form, `persist()`), the macros suite, and the source-map comparison.

## The findings

### reviewer-1, tier A: a replaced animation finished in WebKit. Resolved (item 18)

- **Code.** `#play` now cancels the current `Animation` before `setKeyframes` and `updateTiming`, then makes and plays the new one. The comment above the cancel gives WebKit's reason.
- **JSDoc.** The class JSDoc adds _"A later call cancels it, and its `finished` then rejects."_ That is item 18's sentence.
- **Rows.** _"should cancel the animation that a set replaces in the next frame"_ and _"should cancel the animation that a shorter spring replaces after its end"_ each read the replaced `Animation`'s `finished` and its `cancel` and `finish` events over two frames. Each expects `['AbortError', ['cancel']]`. The second seeks the replaced animation to 300 ms. Inside the replacement, it checks that the new spring ends before 300 ms, so the case is the one that `reviewer-1` found.
- **Mutations,** each in the three engines:

  | Mutation | Chromium | Firefox | WebKit |
  | --- | --- | --- | --- |
  | unmutated | 49 pass | 49 pass | 49 pass |
  | the effect changed before the cancel, as at `b9e5f62d1` | 49 pass | 49 pass | **the 2 new rows fail** |
  | only `updateTiming` before the cancel | 49 pass | 49 pass | **the 2 new rows fail** |
  | only `setKeyframes` before the cancel | 49 pass | 49 pass | 49 pass |
  | no cancel | 4 fail: the 2 idle rows and the 2 new rows | the same 4 | the same 4 |

  The rows fail in WebKit and not in the other two, and item 18 says why: only WebKit finishes the replaced animation. _Only `setKeyframes` before the cancel_ is equivalent. The effect's end depends on its duration and not on its keyframes, and the source comment names the end moving.

### reviewer-2, tier B: a `this: void` overload above a plain overload passed. Resolved (item 19)

- **Code.** `bindOverloadRestriction`'s selector now reports the member that follows a `this: void` overload unless that member is another `this: void` overload or an implementation with `@bind`. Its message and its JSDoc say that the `this: void` overloads sit directly above the `@bind` implementation. That is the selector the architect proposed in the [reading](../../owner-review-2026-12-08/checks/bind-overload-sequence.txt).
- **Witnesses.** Linted with the root configuration, the architect's cases report S1 to S6, S8 and S13, and nothing else ([reading](checks/core-recheck-selector.txt)). My cases:
  - A1, `@other @bind`, isn't reported;
  - A2, a JSDoc comment between the overload and `@bind`, isn't reported;
  - A3, an `override` with `@bind`, isn't reported;
  - A4, S1's shape in a class expression, is reported.
- **`@bind` removed from `Gesture`'s `raise`,** with the overload kept, fails drag's `just lint` at 194:3 with the new message.
- **The root lint.** `verify`'s `static` job runs the root `just lint` on `9d742bd6b`, and it passes.
- **Two readings that aren't findings:**
  - **An ambient class.** In a `declare class`, `a5(this: void): number;` followed by `b5(): number;` reports `b5` (A5). The note's text, _"followed by anything other than another `this: void` overload or an implementation with `@bind`"_, covers that. No linted file has an ambient class, because ESLint ignores `.d.ts` files. The report would be loud, not silent.
  - **The JSDoc.** The JSDoc above the selector says that _"another member between the overload and its implementation is reported."_ That holds for a method. A field between them isn't matched by `+ MethodDefinition`, and TypeScript refuses that layout anyway (TS2391).

### reviewer-3, tier B: `RD-150`'s status. Resolved

- `RD-150`'s status sentence, and its note's, are followed by _"**Implemented** by #653"_, and each sentence stays as written (`documentation.md` §6).
- `RD-106`'s note on the composite order has its sentence back as the architect wrote it at `d7e8f1a22`, _"**Unimplemented:** #653 implements it, as the plan's Part A items 1 and 2 say."_, with the addition after it. `RD-106`'s note on the feature proof has the addition too.

### reviewer-4, tier C: a `@bind` imported under another name is reported. No change, as ruled

`RD-150`'s note rules that _the decorator `bind`_ is the name `bind`. S5 and S6 are still reported.

### reviewer-5, tier C: `to()`'s branch for an idle `Animation`. Resolved

- **Code.** `to()` reads the computed value only when there is no `Animation` yet, that is, before the first call.
- **What the removal changes.** Only a caller's own `cancel()` of the handle makes the `Animation` idle. The browser's removal of a covered animation leaves it `finished`, with its `currentTime` kept. Neither a DOM move nor `display: none` cancels a script animation.
- **After a caller's cancel,** `to()` now starts from the previous spring's start, as the feature proof's `afterExternalCancel` reading showed. Before, it started from the stylesheet's value. `RD-106` doesn't specify a caller's cancel, and the JSDoc invites pause and seek, not cancel (CONTRIBUTING §1.1).
- **Mutation.** The branch put back passes the 49 rows in the three engines, as the feature proof found, and nothing requires it.

## Next

- No owed work in the core part.
- #653 still waits on the drag feature proof's findings and their recheck. The owner merges, and this recheck doesn't arm.
