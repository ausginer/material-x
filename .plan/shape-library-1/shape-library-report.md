# Material's shape library as a material-x module — implementer's report

**Written 2026-12-05 by the implementer, on `material-x/shape-library-1` from `3c053be95`,** on the coordinator's task for #532. It implements [`repo:RD-121`](../decisions/RD-121.md) as the [plan](shape-library-plan.md) says. No stopping condition arose: every shape is within 0.75% at 120 points, 1 pair crosses itself, the least intersection over union is 0.978, the loading indicator's build is byte-identical, Chromium interpolates the two `var()` polygons point by point, and the heaviest file is 591 B in Brotli.

## What landed

- **`src/shape/definitions.ts`:** the 35 shapes of `MaterialShapes.kt` at `080d2b3e5` (sha256 `08c29828…e434`, read again through `gh api` and compared shape by shape with the plan's probe), the builders `customPolygon`, `star`, the regular polygon and the rectangle, the rounded outline and `normalized`. It keeps the source's Apache-2.0 notice and names what it changes. `SHAPE_NAMES` lists the names in `MaterialShapes`' order. Each outline takes a density: the steps of a rounded corner and of a whole ellipse.
- **`src/shape/polygon.ts`:** the library's sampler, and `shapeFile`, the text of a file. **`src/shape/generate.ts`** writes `shape/<name>.css`. None of the three is in `files.json`'s `runtime`.
- **The loading indicator's `geometry.ts`** keeps `SAMPLES`, `radii` and `shapePolygons` with its fit scale. It takes its seven outlines from `SHAPES` at the density it used before, 24 steps a corner and 360 an ellipse.
- **The build:** `just build` runs `just build-shapes`, which runs the generator. `files.json`'s `clean.extras` has `shape`, `.gitignore` ignores `packages/material-x/shape`, `package.json`'s `files` has `shape`, and tsdown's exports give `"./shape/*.css": "./shape/*.css"`. `just publint` passes.
- **Each file** is a one-line comment, _"Material's <name> shape, from MaterialShapes.kt in androidx. Copyright 2024 The Android Open Source Project, Apache-2.0."_, then `:where(:root){--md-shape-<name>:polygon(…)}`.
- **Docs:** the README's _Shapes_ section, and `src/shape/shape.mdx` with `shape.stories.tsx`: the gallery with the names, a playground, a box that isn't square and the same with `aspect-ratio: 1`, a morph between two chosen shapes, and a clipped radio's focus ring beside a ring drawn on its label. The stories put the 35 files' text in the page from `shapeFile`.

## The sampler

As the plan's anchored probe, with `LAMBDA` 0.06 and `MU` 0.3, at 120 points, from an outline of 48 steps a corner and 2880 an ellipse. Two choices differ from the probe:

- **Point 0 is the crossing itself.** The probe started at the outline's point after the rightmost crossing of the centre line. The sampler inserts the crossing, so point 0 is on the line, as SH-T5 reads it.
- **The outline's four extreme points are anchors too,** beside point 0 and the corners. Without them, SoftBoom's polygon stopped 0.5% short of the box on both axes, because its chords cut its lobes, and SH-T4 failed for it. With them, every polygon spans and centres as its outline does.

| Reading | The plan's probe | The unit |
| --- | --- | --- |
| Largest distance from the outline (SH-T3) | 0.55% (SoftBoom) | 0.59% (Boom), 0.57% (SoftBoom), every other shape at most 0.22% |
| Pairs whose in-between crosses itself (SH-T6) | 8 | 1: `boom` and `pixel-triangle` at ¾ |
| One file in Brotli | 281 to 482 B, the bare value | 399 to 591 B, the file with its comment |

## Rows

**Node,** `tests/shape/shape.node.test.ts`, on the built files, 317 rows. Its name list is written out in the row, not read from `SHAPE_NAMES`. The reference outline for SH-T3 is denser than the generator's, 96 steps a corner and 5760 an ellipse.

- SH-T1: the directory holds the 35 files and no other; each file defines only `--md-shape-<name>` on `:where(:root)`; each file equals `shapeFile`'s text.
- SH-T2: 120 points; each coordinate one to three digits, one decimal place and `%`, at most 100.
- SH-T3: within 0.75 percentage points of the reference outline.
- SH-T4: the longer axis spans 0 to 100 within 0.3; on both axes the least and greatest coordinates sum to 100 within 0.4.
- SH-T5: point 0 within 0.2 of the centre line, right of the centre, and at least the rightmost crossing of the line less 0.2; positive signed area.
- SH-T6: at most 8 pairs, with an annotation that names them.

**Package,** in `tests/package-entries.node.test.ts`: `@ydinjs/material-x/shape/<name>.css` resolves to the built file for each of the 35, and `npm pack --dry-run --json --ignore-scripts` lists the 35 files. `manifest-exports.node.test.ts` reads `files.json`'s `runtime`, which the library isn't in, so it needed nothing.

**Browser,** `tests/shape/shape.browser.test.ts`, 12 rows. **The rows put `shapeFile`'s text in the page rather than the built files:** the browser project doesn't build the package, and SH-T1 shows that each built file equals that text.

- SH-B1: an element in the document and one in an open shadow root compute `--md-shape-heart` to the file's value; a page rule on `:root` before the file wins.
- SH-B2: Heart, Arrow, PixelTriangle and Slanted, each at 48 × 48 and 300 × 200 px, at a 24 × 24 grid of points at least 2 px from the reference outline: `elementFromPoint` is the clipped element inside and the element below it outside.
- SH-B3: a 1 s linear transition from Cookie9Sided to PixelCircle, paused at 500 ms, computes 240 numbers, each within 0.06 of the two values' mean.

**Visual,** `tests/shape/shape.visual.browser.test.ts`: the 35 shapes at 48 px in one fixture, `shape-gallery.png`, and Cookie9Sided at 300 × 200 px, `shape-stretched.png`. They have no baselines yet: the pull request opens for `record-baselines`, and the owner reads them against Compose's image.

In Chromium: the node project, 8 files and 461 rows, counted again in a clean tree after the feature proof's repairs ([run](checks/clean-tree-node.txt)); `tests/shape`, `tests/loading-indicator` and `preflight-restore.browser.test.ts` in the browser project, 66 rows; `tests/loading-indicator` in the spec project, 28 rows. The loading indicator's rows are unedited.

## Witnesses

Each mutation applied alone to `src/shape`; for a node row, the shape files written again from the mutated source. The browser rows ran in Chromium. [Transcript](checks/witnesses.txt).

| Mutation | Row | Rows that fail |
| --- | --- | --- |
| `heart` dropped from the names | SH-T1 | the file, at its load: the rows read `heart.css`, which isn't built |
| 119 points | SH-T2 | the 35 point-count rows |
| the loading indicator's radial sampler | SH-T3 | Boom, SoftBoom, PixelTriangle, PixelCircle, Puffy and Flower |
| the loading indicator's fit scale on the samples | SH-T4 | the 35 span rows, and 35 fidelity rows |
| the points reversed | SH-T5 | the 35 direction rows and 32 start rows |
| point 0 at 9 o'clock for every other shape | SH-T6 | the in-betweens row, and the 17 start rows of those shapes |
| `html:root` in the file | SH-B1 | the page rule's row |
| the polygon flipped vertically | SH-B2 | Heart, Arrow and Slanted at both sizes |
| PixelCircle at 119 points | SH-B3 | the transition row |

## The port against Compose's image

[`probes/iou.ts.txt`](probes/iou.ts.txt) draws each built polygon on a canvas in Chromium through Playwright, its bounding box fitted to that of the same shape's pixels in Compose's [`shapes.png`](https://developer.android.com/images/reference/androidx/compose/material3/shapes.png), 1435 × 1260, sha256 `8605ac92…790d`, which isn't committed. The image's grid isn't in `MaterialShapes`' order, so the probe names its cells by their labels. **The least intersection over union is 0.978 (Triangle), and every shape's is at least that** ([output](checks/iou.txt)). A shape drawn mirrored or rotated wrongly would score low: the fit is to the box only.

## The loading indicator

`diff -r` of `packages/material-x/loading-indicator/` built at `3c053be95` and at the unit's head: no difference. So its stylesheet, its JavaScript and their maps are byte-identical, and so is its size row: `loading-indicator/loading-indicator` is 4174 B in Brotli on both.

## Size

No limit applies before the first release (`repo:RD-24`). No JavaScript entry changes, and the size rows don't read the shape files.

- **The 35 files:** 399 to 591 B each in Brotli at quality 11, 18,336 B summed, and 55,323 B raw. Read as one sheet, they would weigh 12,246 B, which `RD-121` rejects. Each file pays about 90 B raw for its comment. [Per file](checks/sizes.txt).
- **The heaviest** are Boom and SoftBoom; the bound to return to the architect is 0.6 KB.

## Engines

Chromium only, as the rule says. CI runs the browser rows in Firefox and WebKit, where SH-B2's hit testing and SH-B3's interpolation of `clip-path` are each engine's own.

## Repairs after the feature proof

On the architect's [rulings](shape-library-plan.md#rulings-on-the-feature-proof-2026-12-05) of 2026-12-05, from `45bd0c814`:

- **`reviewer-1`:** the node project's global setup, `tests/support/build-package.node.ts`, runs `src/shape/generate.ts` after the manifest, so its one build writes the shape files from the tree under test before any file loads. Before this, only `just build` wrote them, and the node project never ran that step. **Witness**, [`checks/clean-tree-node.txt`](checks/clean-tree-node.txt): after `just clean-build`, with no `shape/` directory, `tests/shape/shape.node.test.ts` and `tests/package-entries.node.test.ts` load and run 387 rows. The whole node project, after another `just clean-build`, runs 8 files and 461 rows. At `ece093b16`, the review's run failed to load both files.
- **`reviewer-2`:** `src/shape/definitions.ts`'s notice names the normalization among its _Changes from the source_, and the comment on `normalized` says what it does without calling it `RoundedPolygon.normalized`. `src/shape/shape.mdx`'s _Material 3 reference and deltas_ adds the delta: the outline reaches the box's sides, and Compose's `normalized()` leaves Circle about 0.8% of the side short of each side. The code, SH-T4 and the baselines don't change.
- **`reviewer-3`:** `src/shape/shape.mdx`'s _Morphing_ names one pair that crosses itself, `boom` and `pixel-triangle`, as SH-T6 and [The sampler](#the-sampler) read it.

## Not done

- **The in-betweens' appearance** in a browser beyond SH-B3 and the morph story.
- **The stories in a built Storybook:** `just docs-build` wasn't run; CI's `docs` job runs it.
