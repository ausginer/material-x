# PR #544 — recheck of the shape library's feature proof (`repo:RD-121`)

**Files read at:** `3267c9474`, the head of PR #544 (`material-x/shape-library-1`), in worktree b, clean, pulled from `origin` on 2026-12-05.

**Subject:** the three findings of the [feature proof](feature-proof-claude.md), read at `ece093b16`. They are judged against the architect's [rulings on the feature proof](../../shape-library-1/shape-library-plan.md#rulings-on-the-feature-proof-2026-12-05), and against `RD-121` property 1 [as amended](../../decisions/RD-121.md) at `45bd0c814`. The change from `45bd0c814` to `3267c9474` is 5 files. The recheck covers the three findings only. Evidence: [`checks/recheck-3267c9474.txt`](checks/recheck-3267c9474.txt).

**Verdict: the three findings are repaired. One new finding is in reviewer-2's scope.**

- `verify` passes on the head.
- recheck-1 (C): the status sentence of `RD-121`'s amendment still says it is unimplemented.

## `verify`

Run [47547313468](https://github.com/ausginer/material-x/actions/runs/47547313468) on `3267c9474` (`pull_request`) **passed**:

- every job passed, except `records` and `deploy`, which were skipped;
- `chromium` ran 262 files and 8548 rows, with 16 skipped;
- in `chromium`, `tests/shape/shape.node.test.ts` ran 317 rows and `tests/package-entries.node.test.ts` ran 70, where both failed to load at `ece093b16`;
- the shape's browser and visual rows passed;
- `docs`, which builds Storybook and the shape page with it, passed.

## The findings

### reviewer-1 — repaired

**The change.** `tests/support/build-package.node.ts`, the node project's global setup, runs `node src/shape/generate.ts` after the manifest, in the package root. That is the command of `just build-shapes`, which `just build` runs. The module's comment names the step, and the step is skipped only when an earlier step failed.

**The witness.** Run again here, in a clean tree:

- after `just clean-build`, `shape/` doesn't exist. `shape.node.test.ts` and `package-entries.node.test.ts` then load and pass 387 rows;
- after another `just clean-build`, the whole node project passes 8 files and 461 rows, and leaves 35 files in `shape/`.

This matches the implementer's [run](../../shape-library-1/checks/clean-tree-node.txt) and CI's `chromium` job. The report restates its count from the clean-tree run, as the ruling asks.

### reviewer-2 — repaired, apart from recheck-1

The ruling's three texts are present:

- `definitions.ts`'s notice names the normalization in _Changes from the source_: by the outline's extreme points, and Compose's control-point bounds, which leave Circle short of the sides;
- the comment on `normalized` says what the function does and no longer calls it `RoundedPolygon.normalized`;
- `shape.mdx`, _Material 3 reference and deltas_, adds the delta: _"Circle by about 0.8% of the side on each side"_.

No code, SH-T4 or baseline changed: the diff touches only the two comments and the page.

### reviewer-3 — repaired

`shape.mdx`, _Morphing_, now says: _"One pair, `boom` and `pixel-triangle`, crosses itself for part of the morph."_ SH-T6's annotation and the report's _The sampler_ give the same pair, and the page names no other.

## New finding

### recheck-1 (C) — the status of `RD-121`'s amendment still says it is unimplemented

- **Current text:** at `3267c9474`, the amendment's paragraph ends _"**Unimplemented:** the module's notice and the comment on `normalized` don't name the difference at `b6287c21e`. …"_. No _"**Implemented** by #544"_ follows it.
- **Why it is a problem:** `3267c9474` implements the amendment, as reviewer-2 above shows. [`documentation.md` §6](../../../.agents/docs/documentation.md#a-decisions-status) says that the pull request implementing an amendment adds _"**Implemented** by #N"_ after its status sentence, in the amendment's own paragraph. It also says that _"a pull request that implements a decision and leaves its status unimplemented has a finding"_.
- **Required property:** the amendment's status sentence is followed by _"**Implemented** by #544"_.

## Scope

- **Covered:** the three findings, the clean-tree witness in Chromium's node project, the changed comments and page text, and `verify` on the head.
- **Not covered:**
  - browser engines: no browser row or source used by one changed. CI's three engines ran the shape's browser rows;
  - the Storybook page in a running Storybook: `docs` built it;
  - mutations: the repair of reviewer-1 is a build step, and its witness is the clean-tree run, which failed at `ece093b16`.

## recheck-1, confirmed at `33929e905`

`33929e905` changes only `RD-121`: the amendment's status sentence keeps its _"**Unimplemented:** … at `b6287c21e`"_ and is followed by _"**Implemented** by #544: the notice's Changes from the source, the comment on `normalized` and `shape.mdx`'s deltas name the difference."_, as `documentation.md` §6 asks. recheck-1 is repaired. `verify` passed on `3267c9474`, the last commit that changed more than records (run 47547313468), and on `33929e905` (run 47550061997). **The review accepts #544 at `33929e905`.**
