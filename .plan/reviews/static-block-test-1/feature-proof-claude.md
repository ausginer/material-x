# Rows for a static block's const and let that shadow a decorator (#609, #589 r1): feature proof

**Files were read at:** `18406c99b` (`macros/static-block-test-1`, slot `e`, detached, clean). **Diff reviewed:** `origin/main...18406c99b`, one commit. It adds two rows to `packages/macros/tests/expand.node.test.ts`, and no source changes.

**Governing records:** #589 r1, read with `.scripts/finding.ts`, with decisions at `42699a18c`, as the coordinator pinned them: [`repo:RD-137`](../../decisions/RD-137.md) property 1. The implementer's report is the coordinator's relay of the description of pull request #609. The branch has no record of the unit.

**Lens:** feature proof under the [engines rule](../../../.agents/docs/test-architecture.md#engines-in-development-and-in-review). The affected file is `expand.node.test.ts`, which runs in Node and in no browser. Nothing is repaired, and no record is amended. The evidence is in [`checks/`](checks/) and [`probes/`](probes/).

**Verdict: #589's required property holds at `18406c99b`, and `verify` passes on the head.**

- **The `const` row is the witness** that #589 asks for, and the `let` row adds the same for `let`. Both pass on the head and fail under M4.
- **One tier-C finding on the record:** `reviewer-1`, the unit has no record on its branch.

**Accepted at `18406c99b`,** with `reviewer-1` recorded and not blocking. #589's property holds, and `verify` run 47809783993 passes on `18406c99b`, which is the last commit that changes more than records. `reviewer-1` doesn't block, because this review records what the unit's record would hold: the head, `verify`'s result and M4's run. The branch's later commits change only records.

No baselines proposal exists for the unit, and none is owed: it changes no visual row.

## Scope

**Covered.**

- The two rows, against #589's property 1.
- **`packages/macros`' tests,** on the head and under three mutations of `isShadowed`'s static block branch in `src/expand.ts`. Runner: [`probes/run.sh`](probes/run.sh). [Transcript](checks/feature-proof.txt).
- `lint` and `fmt-check` on the test file: clean.
- `verify` on the head ([CI](#ci)).

**Not covered.**

- A function or class declared in a static block with the decorator's name. `declaredIn` reads it, and #589 doesn't ask for a row.

## The required property

**Property 1, a static block's own lexical declaration shadows a decorator, and a row witnesses it: holds.**

- **The `const` row.** In _"a const of a static block"_, `class S { static { const bind = (v) => v; class C { @bind m() {} } } }`, a `const` is declared directly in the static block. It has the name of the module's `import { bind } from 'bind'`, and it is on a member of a class inside that block. The row expects the module as written: `@bind m() {}` stays, `B`'s `@bind` outside the block expands, and the import stays. The `let` row is the same with `let`.
- **On the head,** the package passes 113 of 113.
- **Under M4,** the static block's `declaredIn` removed, #589's mutation, exactly the two new rows fail. Each fails on its first element, `@bind m() {}` no longer in the output: `expected [ false, true, true ] to deeply equal [ true, true, true ]`. So the decorator was expanded.

## Mutations

Node only. Engines don't apply.

| Mutation of the static block's branch | Result |
| --- | --- |
| M4: `declaredIn(node.body, names)` removed | the `const` and `let` rows fail; 111 others pass |
| M4v: `varsOf(node.body, names)` removed | _"a var of a static block"_ fails; the two new rows pass |
| M4b: both removed | the three static block rows fail |

So each of the branch's two reads has its own row. M4 matches the implementer's report: 113 rows pass, and exactly the two new rows fail under M4.

## CI

`verify` run 47809783993 on `18406c99b`, event `pull_request`, concluded **success**, with `scope`'s _"mode: full"_. [Transcript](checks/ci.txt).

- **`chromium`** (job 146597436209): `Test Files 308 passed (308)`. `node/macros`' `tests/expand.node.test.ts` passes, 63 tests.
- **`firefox`** (job 146597436524): `Test Files 214 passed | 1 skipped (215)`.
- **`webkit`** (job 146597436453): `Test Files 213 passed | 2 skipped (215)`.

The node projects run in the `chromium` job only.

## Findings

### `reviewer-1`: the unit has no record on its branch (tier C)

- **Finding.** The branch changes only the test file. It records no head, no `verify` state and no M4 run.
- **Why it is a problem.** The [handoff](../../../.agents/docs/handoff.md#record-the-handoff) puts substantive results in a `.plan/` record, with the head and `verify`'s state. A pull request's description isn't in the repository after its squash merge. For this unit the gap is small: the change is two rows, and this review records M4's run.
- **Evidence.** `git diff --stat origin/main...18406c99b`: one file, `packages/macros/tests/expand.node.test.ts`.
- **Required property.** The unit's record is on its branch, with its head, `verify`'s state on it, and the witness's result.

## Acceptance

_Added 2026-12-07, on the coordinator's request to state acceptance._

- **Accepted at `18406c99b`.** No finding blocks.
- **`reviewer-1`** is recorded here and doesn't need a repair before merge. The head, `verify` run 47809783993 and M4's run are in this review's [`checks/`](checks/).
- **The branch's later commits,** `bbaa6d2db` and the commit that adds this section, change only `.plan/reviews/static-block-test-1/`. `verify` run 47814255052 on `bbaa6d2db` was in progress when this section was written.
