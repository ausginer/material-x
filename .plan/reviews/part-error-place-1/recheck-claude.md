# A misuse in a part's module is placed in the file as written (#608, #592 r1): recheck

**Files were read at:** `3ebcd887b` (`repo/part-error-place-1`, slot `e`, detached, clean). **Diff reviewed:** `d543f0e97..3ebcd887b`, one commit:

- two rows in `packages/vite-traits-plugin/tests/parts.node.test.ts`;
- the unit's [report](../../part-error-place-1/part-error-place-report.md), with its [mutation probe](../../part-error-place-1/probes/mutations.py) and [transcript](../../part-error-place-1/checks/mutations.txt).

The plugin's source is unchanged since `ef0a56f86`.

**Governing records:** #592 r1, decisions at `42699a18c`. The [feature proof](feature-proof-claude.md), with its `reviewer-1` and `reviewer-2`.

**Scope:** whether the remediation resolves `reviewer-1` and `reviewer-2`, and whether anything else broke. The rows run in Node, so no engine applies. [Transcript](checks/recheck.txt).

**Verdict: accepted at `3ebcd887b`.**

- `reviewer-1` and `reviewer-2` are resolved, and there is no new finding.
- #592's property 1 holds, as the feature proof found.
- `verify` run 47815489563 passes on `3ebcd887b`, with `scope`'s _"mode: full"_.

## `reviewer-1`: resolved

The two new rows are rolldown builds. One places a misuse after a one-line trait whose `@attribute` accessors the lowering overwrites. The other places it on the line of the import that loses `attribute`. Each expects the misuse's line and column in `a.ts` as written.

The reviewer's [`probes/run.sh`](probes/run.sh) ran again at `3ebcd887b`: the plugin's 314 rows and the feature proof's 9 cases.

| Mutation | The plugin's rows that fail |
| --- | --- |
| none | none: 323 of 323 pass |
| m1: no mapping | 3: #592's witness and both new rows |
| m2: the line is mapped, the column isn't | 2: both new rows |
| m3: the line's first segment | 1: the import-line row |

m2 and m3 passed the plugin's rows at `ef0a56f86`. The plugin's rows now catch both, and the results match the implementer's [table](../../part-error-place-1/checks/mutations.txt).

## `reviewer-2`: resolved

[`.plan/part-error-place-1/part-error-place-report.md`](../../part-error-place-1/part-error-place-report.md) is on the branch. It names:

- the repair's head, `ef0a56f86`, and its `verify` run 47809630434, which failed only on #552's `split-button.visual` row;
- the records head's run, and that `verify` on its own commit is pending;
- the witness, the rows and the mutation table.

## Other checks

- `lint` and `fmt-check` on the test file: clean.
- **`verify` run 47815489563 on `3ebcd887b`:** success.
  - `chromium`: `Test Files 310 passed (310)`, and `node/vite-traits-plugin`'s `tests/parts.node.test.ts` passes, 34 tests.
  - `firefox`: `215 passed | 1 skipped (216)`.
  - `webkit`: `214 passed | 2 skipped (216)`.
