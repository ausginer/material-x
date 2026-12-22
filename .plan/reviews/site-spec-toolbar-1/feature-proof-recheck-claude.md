# The /spec/ pages' toolbar as an mx toolbar: recheck of the feature proof

**Files were read at:** `001b22fbb` (`repo/site-spec-toolbar-1`, slot `k`, clean, equal to `origin`), the head of #915. **Diff reviewed:** `e561fc5f5` to `001b22fbb`. **Requested by** the coordinator, for #891.

**Governing records:** the plan's [ruling on the feature proof](../../site-spec-toolbar-1/site-spec-toolbar-plan.md#ruling-on-the-feature-proof-2026-12-22), which limits this recheck, [`repo:RD-212`](../../decisions/RD-212.md) property 3 as clarified on 2026-12-22, and the [feature proof](feature-proof-claude.md) at `a8f0039d2`.

**Lens:** feature proof, recheck. The commands and readings are in [`checks/recheck-checks.txt`](checks/recheck-checks.txt).

**Verdict: #915 is accepted at `001b22fbb`.** `verify` run `50994976669` passes on that head. TB2 now fails without the 32px corners and without `justify-content: start`, in Chromium, Firefox and WebKit. **The recheck has no findings.**

## Scope

**Covered:**

- The change to `spec-page.node.test.ts`, and to the plan, the report and `witnesses.txt`. No file under `src/` changes in the diff.
- The changed file, unmutated, in Chromium: 73 rows passed.
- The two mutations that survived the proof, and an unmutated control, in the three engines.
- TB4 on the component pages, which was owed after #884, from the `verify` run.

**Not covered:** the rest of the proof, which stands by the ruling. I didn't repeat its other mutations or its probes on the merged tree. No image is part of this change.

**A limit.** I ran one engine at a time, but other sessions ran browsers on the machine during my runs. The three engines gave the same readings.

## The two findings of the proof

- **`reviewer-1` is closed.** TB2 reads both declarations:
  - **The corners,** in a new row at 1280px, are the computed radius of each of the four corners.
  - **The later rows,** at 360, 600 and 840px, are the space between the targets of neighbouring controls in each row after the first. Each width has at least one such pair, so the reading is never empty: one pair at 360px, two at 600px and two at 840px.
- **`reviewer-2` is closed.** `RD-213`'s _What it costs_ now says that the link with the focus becomes the tab stop, which is what the proof's probe read in the three engines.

The refactoring of the 1280px row to `spaceBetween` keeps its two readings: the same expression, with the target's space of a button counted too, and the row still expects 4px.

## Mutations

**Repeated in the three engines,** each against the TB rows of `spec-page` and `snapshot.node`:

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| `border-radius: 32px` removed | TB2's row on the corners alone: 0px at each corner | the same | the same |
| `justify-content: start` removed | TB2 at 360, 600 and 840px alone: 51px, 43px and 27px in place of 4px | the same | the same |
| None (control) | 23 rows pass | 22 pass | 22 pass |

Firefox and WebKit have one row fewer, TB1's accessibility row, which runs in Chromium only.

**Read from the implementer's record alone:** none. His Chromium readings of both mutations in [`witnesses.txt`](../../site-spec-toolbar-1/checks/witnesses.txt) match mine.

## Engines, from CI

`verify` run `50994976669`, on `001b22fbb`, is a full run and passes. In its `firefox` and `webkit` jobs, `spec-page` passes (73 rows, 1 skipped, the accessibility row), and so does `snapshot` (68 rows, none skipped).

**TB4 on the component pages is read.** The head has `main` at `a016182f9`, which includes #884. TB4 is in `snapshot.node.test.ts`, which skips no row in any engine. Its rows on the serialized links of every page, and on Tab through the section bar of `components/buttons` with scripts off, therefore pass in Chromium, Firefox and WebKit. `components` passes too (200 rows, 2 skipped in Firefox and in WebKit).
