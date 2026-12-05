# PR #544 — feature proof of Material's shape library as a material-x module (`repo:RD-121`, #532)

**Files read at:** `ece093b16`, the head of PR #544 (`material-x/shape-library-1`), checked out detached in slot f, on 2026-12-05. Its merge base with `main` is `801b1a758`. `ece093b16` changes only `RD-121`'s status, so the code is `f17fa8f48`'s. The branch didn't change during the review.

**Subject:**

- [`repo:RD-121`](../../decisions/RD-121.md), and the dated note in [`RD-83`](../../decisions/RD-83.md);
- [the plan](../../shape-library-1/shape-library-plan.md): SH-T1 to SH-T6, SH-B1 to SH-B3, the visual rows, the port's check against Compose's image, the loading indicator, the work and the stopping boundary;
- [the implementer's report](../../shape-library-1/shape-library-report.md) and its `checks/witnesses.txt`;
- the change from `801b1a758` to `ece093b16`: 32 files;
- baselines proposal #545 (`baselines/material-x/shape-library-1` at `0aa566cb8`).

The browsers are Playwright's Chromium, Firefox and WebKit, headless, on Linux.

**Verdict: findings.**

- **The library meets `RD-121`.** All 35 shapes match `MaterialShapes.kt`, and the 35 files are built, exported, cleaned and ignored as property 7 says. The values meet properties 3 to 5, and the loading indicator's build is byte-identical.
- **The browser rows hold in the three engines.** Each witness fails its row, in each engine where it runs.
- **`verify` fails on the head.** Two failures are the visual rows, which wait for #545. The other two are this review's first finding: the unit's node rows can't run in CI.

The findings:

- reviewer-1 (B): the node project doesn't build the shape files, so `shape.node.test.ts` and `package-entries.node.test.ts` fail to load in a clean tree and in CI;
- reviewer-2 (C, routed to the architect): `RD-121` property 1 says a shape is normalized _"as `RoundedPolygon.normalized` does it"_, but Compose's `normalized()` doesn't span the unit square;
- reviewer-3 (C): the documentation says _"a few pairs"_ cross themselves mid-morph, and one does.

## `verify`

Run [47537339431](https://github.com/ausginer/material-x/actions/runs/47537339431) on `ece093b16` (`pull_request`) **failed** ([extract](checks/verify-47537339431.txt)).

- **passed:** `scope`, `static`, `system-deps` (3), `docs`, `measurements`, `firefox` and `webkit`. **Skipped:** `records` and `deploy`. `docs` builds Storybook, the shape page included;
- **`chromium` failed:** 3 files failed of 262, and 2 rows failed:
  - `shape.visual.browser.test.ts`'s two rows: _"No existing reference screenshot found"_. #545 proposes them, and they pass only once it merges;
  - `tests/shape/shape.node.test.ts` and `tests/package-entries.node.test.ts` didn't load: _"ENOENT: no such file or directory"_ on `packages/material-x/shape`. Neither file ran a row (reviewer-1);
- **the affected browser files:** `shape.browser.test.ts` (12 rows), `tests/loading-indicator/` and `preflight-restore.browser.test.ts` passed in each engine's job. `manifest-exports.node.test.ts` and `preflight-restore.node.test.ts` passed in `chromium`, which runs the node project.

`f17fa8f48`'s run, 47537319567, was cancelled.

## Baselines

Proposal #545 at `0aa566cb8` adds `shape-gallery-chromium-linux.png` and `shape-stretched-chromium-linux.png` and nothing else. The `baselines` agent of `repo:RD-112` isn't on `main`, so the reviewer read both images, as the coordinator asked.

- **`shape-gallery`:**
  - the 35 shapes, at 48 px in a 7 × 5 grid, in `MaterialShapes`' order: Circle to Semicircle, Oval to Gem, Sunny to Cookie12Sided, Ghostish to SoftBoom, Flower to Heart;
  - read against Compose's [`shapes.png`](https://developer.android.com/images/reference/androidx/compose/material3/shapes.png) (sha256 `8605ac92…`, as the report records), whose grid has another order. Each shape has the outline, orientation and proportions of its cell there: the tilts of Oval, Pill and Gem, PixelTriangle pointing right, Heart's notch at the top, SemiCircle and Puffy wider than tall, and the spike and lobe counts of the bursts, cookies and clovers;
  - nothing is missing, repeated, mirrored or rotated.
- **`shape-stretched`:** Cookie9Sided fills a 300 × 200 px box with nine lobes, stretched as property 3 says.
- **Scope of this reading:** what a person sees at those sizes. Fine differences of a corner's radius at 48 px can't be read from these images. The port's intersection over union and the comparison below cover them. The owner records the baselines (`RD-13`).

## Readings

1. **The port against `MaterialShapes.kt`.** A sub-agent compared `definitions.ts` with `MaterialShapes.kt` at `080d2b3e5`, and the builders with graphics-shapes' `Shapes.kt` and `RoundedPolygon.kt` at `main`.
   - **Its report:**
     - the 25 `customPolygon` shapes' vertices, roundings, `reps` and mirroring are identical, compared by script;
     - the other 10 shapes match by reading: Circle, Square, Arch, SemiCircle, Oval, Pill, Triangle, Sunny, the cookies and Puffy's 0.742 scale;
     - `SHAPE_NAMES` is in the order of the public getters;
     - `customPolygon` with and without mirroring, `star`, the vertex-count polygon, `rectangle`, the rotation and the corner cut agree;
     - one builder differs, `normalized`, which this reviewer confirmed in the source (reviewer-2).
   - **Not repeated by this reviewer:** the shape-by-shape match. It agrees with the gallery's reading and with the report's intersection over union of at least 0.978.
2. **The loading indicator.** `packages/material-x/loading-indicator/` was built at `801b1a758` and at `ece093b16`, and `diff -r` reports no difference ([readings](checks/readings.txt)). Its rows passed in each engine's job.
3. **The build** ([readings](checks/readings.txt)):
   - `just build` writes 35 files, `just clean-build` removes `shape/`, and `.gitignore` line 14 ignores it;
   - each file is 399 to 591 B in Brotli at quality 11, 18,336 B summed and 55,323 B raw, as the report gives;
   - `package.json` exports `./shape/*.css` and lists `shape` in `files`, and `files.json`'s `runtime` doesn't hold it.
4. **Unmutated in Chromium, after `just build`:** `tests/shape`, `package-entries`, `manifest-exports`, `tests/loading-indicator` and `preflight-restore.browser`: 8 files, 515 of 515 rows.
5. **Mutations** ([`shape-mutate.py`](shape-mutate.py), [transcript](checks/mutations.txt)). Each mutation was applied alone to `src/shape`.
   - For the node rows, the files were written again from the mutated source, and the rows ran once, since they run in no engine.
   - The browser rows read `shapeFile()`'s text, and they ran in each of the three engines.
   - N3 and N4 are the reviewer's own. The implementer's radial-sampler and fit-scale mutations are read from the report.

   | Mutation | Row | Rows that fail |
   | --- | --- | --- |
   | N1: `heart` dropped from `SHAPE_NAMES` | SH-T1 | `shape.node.test.ts` fails at its load |
   | N2: 119 points | SH-T2 | the 35 point-count rows |
   | N3: corners not anchors | SH-T3, `RD-121` property 4 | 6 fidelity rows: Clover8Leaf, SoftBoom, Flower, Puffy, PixelCircle, PixelTriangle |
   | N4: the outline's extreme points not anchors | SH-T4 | SoftBoom's span and centre rows |
   | N5: the points reversed | SH-T5 | the 35 direction rows |
   | N6: point 0 moved 60 places for the 16 shapes whose name has an odd length | SH-T5, SH-T6 | 16 start rows and the in-betweens row |
   | B1: `html:root` in place of `:where(:root)` | SH-B1 | the page rule's row, in Chromium, Firefox and WebKit |
   | B2: the polygon flipped vertically | SH-B2 | Heart, Arrow and Slanted at both sizes, in the three engines |
   | B3: PixelCircle at 119 points | SH-B3 | the transition row, in the three engines |
   - **N1:** the file fails at its load, so no row is counted.
   - **N6:** each of the 16 shapes fails its start row.
   - **B2:** PixelTriangle is symmetric about the centre line, so it doesn't fail.
   - **The engines agree:** the browser rows that fail are the same in the three engines.

## Findings

### reviewer-1 (B) — the unit's node rows can't run in a clean tree or in CI

- **Current behaviour:** `shape.node.test.ts` reads `shape/<name>.css` at its load, and `package-entries.node.test.ts` reads `shape/`'s listing at its load (line 81). The node project's global setup, `tests/support/build-package.node.ts`, says it _"runs what `just build` runs"_. It runs `collect-props.ts`, `tsdown` and the manifest, and not `build-shapes`, which the unit added to `just build`. So the files exist only after a separate `just build`.
- **Why it is a problem:**
  - In CI's `chromium` job, both files fail to load, and SH-T1 to SH-T6 and the package rows don't run. `package-entries.node.test.ts`'s rows from before the unit don't run either.
  - `verify` can't pass on any head until the files load, whatever #545 does.
  - Where they do run, the rows read files that an earlier build left, not the tree under test. The global setup was written to prevent exactly that: _"a test reads the manifest of the tree under test and never one that an earlier build left"_.
  - The report's _"the node project, 8 files and 461 rows"_ is a reading taken after a `just build`.
- **Evidence:** run 47537339431's `chromium` job, _"ENOENT: no such file or directory, scandir '…/packages/material-x/shape'"_ and _"… open '…/shape/circle.css'"_ ([extract](checks/verify-47537339431.txt)). Reproduced in slot f: after `just clean-build`, the two files fail to load with the same errors, and no row runs ([transcript](checks/clean-tree-node.txt)).
- **Required property:** the node rows read the shape files that the run builds from the tree under test, and they run in CI.

### reviewer-2 (C, routed to the architect) — Compose's `normalized()` doesn't span the unit square

- **Current behaviour:** `normalized` in `definitions.ts` (line 253) scales each outline by the bounds of its own points, so each polygon's longer side spans the box. SH-T4 requires that.
- **What Compose does:** `RoundedPolygon.normalized()` (graphics-shapes `RoundedPolygon.kt` lines 149 to 158, at `main`) calls `calculateBounds()`, whose `approximate` defaults to `true` (lines 211 to 213). Approximate bounds include the cubics' control points (`Cubic.kt` lines 143 to 149).
  - Where a shape's extreme lies in the middle of a rounded arc, the control points stand outside the curve, and the normalized shape doesn't reach the box's side.
  - For Circle, a 10-gon whose 36° arcs meet at 90° and 270°, the control-point bound at 0° is 1 + 0.2112 × sin 18° ≈ 1.0163 of the radius. So Compose's normalized Circle spans about 98.4% of the box, inset about 0.8% on each side, where the port's spans 100%.
  - Other shapes whose extremes are mid-arc differ by amounts that weren't computed: Oval, Sunny, the cookies, the clovers and Flower.
- **Why it is routed:** property 1 says _"normalized as `RoundedPolygon.normalized` does it: its longer side spans the unit square, and it is centred"_. Its two halves disagree for these shapes. The implementation follows the second half and SH-T4. The report's intersection over union fits each polygon to the bounding box of Compose's pixels, so it can't see a difference of scale. Which half governs, and whether the record should say so, is the architect's call.
- **Not read:** which graphics-shapes version the material3 build at `080d2b3e5` pins.
- **Required property:** the architect's call.

### reviewer-3 (C) — the documentation says that a few pairs cross themselves, and one does

- **Current behaviour:** `src/shape/shape.mdx`, _Morphing_: _"A few pairs, such as `boom` and `pixel-triangle`, cross themselves for part of the morph."_
- **Why it is a problem:** SH-T6's annotation, and the report, name exactly one pair, `boom` and `pixel-triangle` at ¾. A reader of the page is told of others that don't exist.
- **Evidence:** the report's _The sampler_ table, and SH-T6's annotation.
- **Required property:** the page states the pairs that cross, or doesn't count them.

## Scope

**Covered:**

- `RD-121` properties 1 to 7 against the source, the rows and the build;
- the shape-by-shape port, by a delegated reading whose one discrepancy was confirmed here;
- the plan's witnesses, the node ones once and the browser ones in the three engines, with two mutations of the reviewer's;
- the loading indicator's build, the files' weights, `verify`, and #545's two images.

**Not covered:**

- The intersection over union, which wasn't repeated: Compose's image was read by eye only.
- The stories in a running Storybook. `docs` built them.
- `just publint` and the packed tarball. The package row's `npm pack` ran locally after a build.
- The in-betweens' appearance beyond SH-B3, and Safari.
