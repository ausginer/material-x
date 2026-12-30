# PR #1258, the projects' colors: recheck of the answers to colors-1 and colors-2

**Files were read at:** `4852842dc`, the head of `repo/ydinjs-colors-1` and of PR #1258. The code read is `91b746449..3f4cde3b3`: the new rows, the export of `generateScheme`, and one setting in `.scripts/vitest/vitest-config.ts`. Runs and mutations were made in a copy outside slot f.

**Governing records:** [`repo:RD-277`](../../decisions/RD-277.md), rows B-1 and B-6 of the [plan](../../ydinjs-site-1/ydinjs-site-plan.md#b-the-colors-1248), the [feature proof](feature-proof-claude.md) of `6931c489c`, and the [answers](../../ydinjs-site-1/ydinjs-colors-report.md#the-answers-to-the-feature-proof), which were read as a claim.

**Verdict: accepted at `4852842dc`.** Both findings are repaired in Chromium, Firefox and WebKit. One new finding of tier C, colors-5, doesn't hold the unit. `verify` passes on this head, in run 52638297879.

| Finding | Result | Evidence |
| --- | --- | --- |
| colors-1: wrong schemes for the packages pass every row | Repaired | With the schemes generated from the picked seed, B-1's new row fails in each engine |
| colors-2: no row sees a swatch's paint or its shape | Repaired | With the picked seed's own color painted, and with Material X's shape on every swatch, the new rows of box-quad, drag and core fail in each engine |

## The time limit

**The new rows need no longer limit.** `verify` ran them with the usual 30s, and the slowest row of the file took 3.3s in Chromium, 4.4s in Firefox and 5.8s in WebKit.

Here, on a machine that other sessions loaded, all 47 also passed within 30s in each engine, but the slowest took 28.0s, in WebKit. That is the row on the swatches at any turn, which is older than the answers.

**The run on this head is a full one,** so it has Firefox and WebKit too. The answers and the task expected these two first in the merge queue.

## The answers' other changes

- **The setting in `vitest-config.ts` changes how one file runs.** It has Vite transform the color library, and `project-colors` is the only row file that loads that library. The others import `schemes.ts` for its types alone. The whole site suite passes in the three engines in CI.
- **B-1's new row uses the site's own `generateScheme`,** so it can't see a fault in that function. The next row can: it compares Material X's twelve schemes, which the same function makes, with the published ones. The two together cover colors-1.
- **The overlap rows of B-6 now wait for every animation in the picker** and not only the popover's. They still fail for drag's swatch at 44px in each engine.

## Finding

### B-6 doesn't see whether the picker brings the packages' shapes (colors-5)

**Tier C, for the implementer.** The feature proof missed it. It is about the unit's test page and not about the answers.

- **Contract:** `RD-277` property 5: each swatch has the project's shape. `picker.ts` loads the four shapes for this, so that a page needn't have them.
- **Current behavior:** right. But the rows' page, `tests/fixture/project-page.astro`, also imports the four shapes, for its parts. The swatches take those when the picker has none.
- **Evidence:** without the four shapes in `picker.ts`, all 15 tests of B-6 pass in the three engines ([runs](checks/recheck-mutations.txt), _no-shapes-loaded_). With the page's imports removed too, the swatches are plain boxes, and the overlap rows fail for all four projects in each engine (_no-shapes-at-all_).
- **Why it is a problem:** on a package's page that doesn't have the shapes itself, the swatches would be boxes that overlap as they turn, and B-6 would still pass. No visitor can meet this today, because the picker has the shapes and no package has a page yet.
- **Required property:** a row fails when the picker doesn't bring the shape of a package's swatches.

## Scope

**The affected file, unmutated,** is `project-colors.node.test.ts`: 47 of 47 in Chromium, Firefox and WebKit, one engine at a time, with the usual limit.

**Mutations repeated in the three engines:** the three of colors-1 and colors-2, and drag's swatch at 44px. The two of colors-5 are the recheck's own. Mutated runs had a limit of 120s, and were limited to the tests of B-1 or B-6.

**Read from the implementer's record:** drag's angle at 201 in place of 200. The feature proof repeated it before the new rows were added.

**Not checked:**

- **The architect's answers to colors-3 and colors-4** were read in the diff and not reviewed. The plan's rows B-1 and B-6 now say what the new rows check.
- **`picker.node.test.ts` with the mutation of colors-5.** It reads the outline of a swatch, on Material X's shape.
- **The drawn pages** weren't compared again. The answers change no code that a page is built from, except the word `export`.
- **Safari itself,** a real phone and a screen reader, as in the feature proof.

**Baselines:** the unit has no proposal, and `verify` passes without one.
