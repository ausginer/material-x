# A misuse in a part's module is placed in the file as written (#608, #592 r1): feature proof

**Files were read at:** `ef0a56f86` (`repo/part-error-place-1`, slot `e`, detached, clean). **Diff reviewed:** `origin/main...ef0a56f86`, one commit. It changes `packages/vite-traits-plugin/src/plugin.ts` and `packages/vite-traits-plugin/tests/parts.node.test.ts`.

**Governing records:** #592 r1, read with `.scripts/finding.ts`, with decisions at `42699a18c`, as the coordinator pinned them: [`repo:RD-136`](../../decisions/RD-136.md) property 8. The implementer's report is the description of pull request #608. The branch has no record of the unit.

**Lens:** feature proof under the [engines rule](../../../.agents/docs/test-architecture.md#engines-in-development-and-in-review). The affected files are the plugin's tests. Its rows run in Node and in no browser, so no engine applies. Nothing is repaired, and no record is amended. The evidence is in [`checks/`](checks/) and [`probes/`](probes/).

**Verdict: #592's required property holds at `ef0a56f86`.**

- **No row of the plugin discriminates the column's mapping.** Two mutations of it pass all 312 rows: `reviewer-1`, tier C.
- **The branch has no record of the unit:** `reviewer-2`, tier C.
- **`verify` run 47809630434 on the head fails** on one row outside the unit: `split-button.visual`, which is #552. The plugin's files pass ([CI](#ci)).

No baselines proposal exists for the unit, and none is owed: it changes no visual row.

## Scope

**Covered.**

- `place()` and `lowering()` against #592's property 1 and `RD-136` property 8.
- **The lowering's edits** (`src/attributes/lower.ts`, `lowerAttributes`):
  - a prepended import line;
  - each accessor overwritten by a getter and a setter;
  - a line of `observedAttributes` after the class body's `{`;
  - the converter table appended after the class statement, on its last line;
  - `attribute` removed from its import.
- **The plugin's tests**, unmutated and under three mutations of `place()`, with the reviewer's nine cases ([`probes/place-cases.node.test.ts.txt`](probes/place-cases.node.test.ts.txt), copied into the plugin's tests to run). The cases cover:
  - the witness's shape;
  - a misuse on the trait's line, after it and before it;
  - non-ASCII text above the misuse, on its line, and before the trait on its line;
  - a trait below the misuse;
  - two traits around the misuse;
  - a misuse on the line of the import that loses `attribute`.

  Each case compares the build's message with the place counted in the file as written. Runner: [`probes/run.sh`](probes/run.sh). [Transcript](checks/feature-proof.txt).

- `lint`, `fmt-check` and `typecheck` in `packages/vite-traits-plugin` on the two changed files: clean.
- `verify` on the head ([CI](#ci)).

**Not covered.**

- `vite build`, and the dev server's overlay. The probe builds with rolldown, as the new row does, and the existing row _"should name its place in the message of Vite's build"_ passes unmutated.
- material-x's build. The implementer reports it, and CI's `chromium` job builds it.

## The required property

**Property 1, the place is the misuse's line and column in the file as written, also below an `@attribute` accessor: holds.**

- **On the head,** the plugin's 312 rows and the reviewer's 9 cases pass, 321 of 321. Each case's named place equals its place in the file, for example `a.ts:8:188` after a one-line trait on the misuse's line, `a.ts:8:201` with `café ☕` before that trait, and `a.ts:6:131` on the import line.
- **The new row** is the witness that #592 asks for. Its part module imports `attribute` from core and declares two `@attribute` accessors above a sub-part listed twice. It expects the misuse's place in the file, which the row's `place` helper counts from the file's text, independently of the plugin.
- **m1, no mapping, as at the base,** fails the new row and each of the 9 cases. The row reports line 19 against 14 in the reviewer's witness case. That is the base's failure, which the implementer reports as line 20 against 15 for the row's own file.
- **Non-ASCII text** before the misuse, above it, and before a lowered trait on its line is placed correctly. The decoded map's columns agree with the offsets that `place()` counts.

## Mutations

All in `place()`, in Node:

| Mutation | The plugin's rows | The reviewer's cases |
| --- | --- | --- |
| m1: the map isn't read (`if (magic)` never holds) | **caught** by the new row | all 9 fail: each line is off by 1 to 5 |
| m2: the line is mapped, the column isn't | **pass, 312 of 312** | 3 fail: the misuse after a trait on its line, with and without non-ASCII text (`a.ts:8:128` against `8:188` and `8:201`), and on the import line (`6:120` against `6:131`) |
| m3: the line's first segment, not the last at or before the column | **pass, 312 of 312** | 1 fails: the import line (`6:120` against `6:131`) |

The implementer recorded the base's failure of the new row, which m1 reproduces. They recorded no mutation of the column. See `reviewer-1`.

## CI

`verify` run 47809630434 on `ef0a56f86`, event `pull_request`, concluded **failure**. [Transcript](checks/ci.txt).

- **`chromium`** (job 146596789951): `Test Files 1 failed | 307 passed (308)`. The failure is `visual/material-x`, `split-button.visual.browser.test.ts`, _"should match the sizes, closed and open"_, _"4 pixels (ratio 0.01) differ"_. That is #552, open. The unit changes no browser file. `node/vite-traits-plugin`'s `tests/parts.node.test.ts` passes, 32 tests, and so does material-x's `tests/core/parts.node.test.ts`, 62.
- **`firefox`** (job 146596789984) and **`webkit`** (job 146596789927): success. They run no node project.

Nothing is accepted until a `verify` run passes on the head.

## Findings

### `reviewer-1`: no row of the plugin fails when the column isn't mapped back to the file (tier C)

- **Finding.** `place()` maps the line and the column through the lowering's decoded map. The new row places a misuse whose line has no edit, so it witnesses only the line. m2, which maps the line and leaves the column, and m3, which takes the line's first segment, both pass the plugin's 312 rows.
- **Current behavior.** The repair places each of the reviewer's cases correctly, those whose misuse shares a line with an edit included. Under m2 and m3, those cases are placed at the wrong column of the right line: `a.ts:8:128` for `8:188`, and `a.ts:6:120` for `6:131`. No row of the plugin notices.
- **Why it is a problem.** #592's property is the misuse's line and column. Half of the place's mechanism has no witness, so a later change to `place()` can break the column for a misuse on an edited line, and the suite will still pass. Nothing observable changes today, and material-x's part modules declare no `@attribute` accessor.
- **Evidence.** [`checks/feature-proof.txt`](checks/feature-proof.txt), m2 and m3, at `ef0a56f86`.
- **Required property.** A row of the plugin fails when `place()` names a misuse's line in the file but not its column, for a misuse that shares a line with the lowering's edits.

### `reviewer-2`: the unit has no record on its branch (tier C)

- **Finding.** The branch adds no record of the unit. The pull request's description says what changed and gives checks: the base's line, 20 against 15, the plugin's 312 rows, and builds. It doesn't name the head or `verify`'s state, and it has no transcript of the witness or of the base's failure.
- **Why it is a problem.** The [handoff](../../../.agents/docs/handoff.md#record-the-handoff) puts substantive results in a `.plan/` record, with the head and `verify`'s state, pending or its result. The [engines rule](../../../.agents/docs/test-architecture.md#engines-in-development-and-in-review) asks the report to name the head and `verify`'s state. A pull request's description isn't in the repository after its squash merge, so the unit's evidence lives only on GitHub.
- **Evidence.** `git diff --stat origin/main...ef0a56f86` lists two files, both under `packages/vite-traits-plugin/`. The description of #608.
- **Required property.** The unit's record is on its branch, with its head, `verify`'s state on it, and the witness's result.

## Limits

The cases are the reviewer's choice of shapes. The lowering's edits are listed above. A misuse inside an edited span can't occur, because the lowering overwrites only `@attribute` accessors and removes only `attribute`'s import, and neither is a misuse of the parts API. This was read from the code, not run.
