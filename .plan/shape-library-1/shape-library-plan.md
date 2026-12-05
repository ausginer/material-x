# Material's shape library as a material-x module — plan

**Status: decided as [`repo:RD-121`](../decisions/RD-121.md), with no question open.** Written by the architect on 2026-12-04, on the coordinator's task for #532, on `material-x/shape-library-1` from `origin/main` at `801b1a758`. It plans unit W5 of [`RD-110`](../decisions/RD-110.md), on the owner's ruling O3. Nothing waits on the owner before implementation. He reads the gallery's baselines in the unit.

## The answer in short

- **What ships:** 35 CSS files, `@ydinjs/material-x/shape/<name>.css`, one per shape of Compose's `MaterialShapes`. Each defines `--md-shape-<name>` on `:where(:root)` (`RD-121` property 2).
- **How a page uses one:** it imports the file and writes `clip-path: var(--md-shape-cookie-9-sided)` on any element. The shape fills the element's box at any size (property 3).
- **The value** is a `polygon()` of 120 points that keeps every corner of the shape. It stays within 0.75% of the box's side of the rounded outline (property 4).
- **Morphing:** every value has 120 points, so a CSS transition or animation between any two shapes interpolates (property 5).
- **The loading indicator** takes its seven shapes from the same definitions, and its stylesheet doesn't change by a byte (property 6).
- **Size:** _medium_. One branch and one pull request, which `Closes #532`.

## Inputs

- **The task,** from the coordinator: `RD-110`, the [landing design plan](../landing-design-1/landing-design-plan.md#the-components-the-site-needs)'s row W5 and what W5 owes the site, O3, the loading indicator's `geometry.ts` with `RD-83`, and `m3-spec/pages/styles/shape.md`. The hero's shape row is out of v1. The owner builds it later on #520's springs (`RD-106`, `RD-107`). There are no owner hypotheses.
- **Compose:** `compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/MaterialShapes.kt` in `androidx/androidx` on GitHub, read 2026-12-04 through `gh api`. Its last commit is `080d2b3e5`, of 2026-07-24, and the file read has sha256 `08c29828…e434`. Also Compose's reference image of the 35 shapes, `https://developer.android.com/images/reference/androidx/compose/material3/shapes.png`, which `MaterialShapes`' KDoc links to.
- **Code at `801b1a758`:** `packages/material-x/src/loading-indicator/styles/default/{geometry,main.css,tokens}.ts`, `files.json`, `package.json`, `tsdown.config.ts`, `.size-limit.ts` and `preflight-restore.css`'s tests.
- **Probes:** this record's [`probes/`](probes/), with their output in [`checks/`](checks/). To run one, copy `probes/` to a scratch directory, drop the `.txt` suffix from each file, and run `node anchored.ts` there. `anchored.ts` and `in-betweens.ts` read `LAMBDA` and `MU` from the environment.

## Readings

### 1. What Compose defines

- **35 shapes,** each a `RoundedPolygon`: Circle, Square, Slanted, Arch, Fan, Arrow, SemiCircle, Oval, Pill, Triangle, Diamond, ClamShell, Pentagon, Gem, Sunny, VerySunny, Cookie4Sided, Cookie6Sided, Cookie7Sided, Cookie9Sided, Cookie12Sided, Ghostish, Clover4Leaf, Clover8Leaf, Burst, SoftBurst, Boom, SoftBoom, Flower, Puffy, PuffyDiamond, PixelCircle, PixelTriangle, Bun and Heart. `styles/shape` also counts 35 (_Shape library_).
- **Their builders:** `customPolygon` with and without mirroring, which `geometry.ts` already ports, `RoundedPolygon.star`, which it ports too, `RoundedPolygon(numVertices)`, `RoundedPolygon.rectangle` and `RoundedPolygon.circle`, and `Matrix` rotations and scales. The loading indicator's port has neither the regular polygon nor the rectangle, nor Puffy's vertical scale of 0.742. `CornerRounding`'s smoothing is dropped, as `RD-83` property 3 drops it.
- **Each public shape is `.normalized()`:** the longer side spans the unit square, and the shape is centred. _(Corrected 2026-12-05 by the [rulings on the feature proof](#rulings-on-the-feature-proof-2026-12-05): `normalized()` scales by bounds that include the cubics' control points, so a shape whose extreme is in the middle of a rounded arc stops short of the unit square's side there.)_
- **`toShape()` scales the path by the layout's width and height** and centres it, so a shape stretches in a box that isn't square. Its path starts at 3 o'clock, `startAngle = 0`.
- **Morphing in Compose is `Morph`,** which matches the features of two shapes and splits their cubics to one count, for each pair.

### 2. The loading indicator's sampling doesn't hold for the library

[`probes/radial.ts.txt`](probes/radial.ts.txt) ports all 35 shapes on the loading indicator's helpers. It samples each one as the indicator does, as radii at N fixed angles from the box's centre, and measures the largest radial distance between the rounded outline and the polygon. The output is in [`checks/radial.txt`](checks/radial.txt).

| Shape         | Error at 120 points | At 360 points |
| ------------- | ------------------- | ------------- |
| SoftBoom      | 10.25%              | 5.58%         |
| PixelTriangle | 5.67%               | 8.88%         |
| Boom          | 3.88%               | 1.30%         |
| Puffy         | 2.39%               | 1.83%         |
| PixelCircle   | 1.87%               | 0.50%         |
| Flower        | 1.05%               | 0.34%         |
| The other 29  | at most 0.63%       | at most 0.41% |

Narrow notches and pixel steps fall between the angles. **PixelTriangle isn't star-shaped around its centre:** 272 of 7,200 rays cross its outline more than once, so no number of radii draws it. Puffy has 8 such rays, which weren't examined. Circle's 195, and the one or two rays of six other shapes, are rays that pass exactly through a vertex of the dense outline, and aren't real. Circle's row prints `Infinity`, and the SemiCircle, Cookie12Sided and Ghostish rows print `NaN`, for the same reason.

### 3. With every corner as a point, 120 points are enough

[`probes/anchored.ts.txt`](probes/anchored.ts.txt) takes each corner as a point: a place where the outline turns more than 25° within 1.2% of the box, at its sharpest. It spreads the rest by length along the outline, adds `LAMBDA` times the turning angle, and adds `MU` times the angle that a stretch sweeps around the centre. Point 0 is the rightmost crossing of the horizontal through the centre, and the points run clockwise on the screen. The error is the largest distance from the rounded outline to the polygon, which holds for shapes that aren't star-shaped too.

- **By length alone** ([`checks/anchored-length.txt`](checks/anchored-length.txt)): every shape is within 0.28% at 120 points, except Boom at 0.55% and SoftBoom at 2.00%.
- **With `LAMBDA=0.06` and `MU=0.3`** ([`checks/anchored-weighted.txt`](checks/anchored-weighted.txt)): at most 0.55% (SoftBoom) and 0.49% (Boom). Every other shape is within 0.20%, and PixelCircle and PixelTriangle are exact, because their outlines are only corners and straight edges.

The probe measures before rounding. One decimal place of a percentage moves a point by at most 0.07% of the box. **So `RD-121` property 4's bound of 0.75% holds for the probe's values with room to spare.** The weights are the probe's, and the unit may choose others that meet the bound.

### 4. What a value weighs

With `LAMBDA=0.06` and `MU=0.3`, one value weighs 281 to 482 B in Brotli on its own (PixelCircle and Boom), and about 1.4 KB raw. All 35 in one sheet weigh 49,995 B raw and 11,431 B in Brotli. At 160 points, the sheet weighs 15,024 B, and the bound is met at 120 already.

### 5. The in-betweens of two shapes

[`probes/in-betweens.ts.txt`](probes/in-betweens.ts.txt) averages every pair of the 35 shapes point by point, at ¼, ½ and ¾ of the way, as a CSS transition does. It checks whether each polygon crosses itself. With `LAMBDA=0.06` and `MU=0.3`, **8 of 595 pairs cross,** each at one of the three times ([`checks/in-betweens.txt`](checks/in-betweens.txt)): Heart with Burst, SoftBurst, Boom, SoftBoom, Flower and Bun, and PixelTriangle with Boom and SoftBoom. With `MU=0`, 12 pairs cross. Heart's notch at the top and the spikes of the bursts don't meet point for point. A polygon that crosses itself draws a small extra lobe for part of the morph.

### 6. The platform

- `clip-path: polygon()` and its interpolation between two polygons with the same number of points are Baseline (`RD-20`). The loading indicator's rows show it in the three engines.
- **`clip-path: shape()`** shipped in Chrome 135, Safari 18.4 and Firefox 148, according to the localized versions of Chrome's [`css-shape`](https://developer.chrome.com/blog/css-shape) article. Its English version still says Firefox Technology Preview. That makes it Baseline in 2026, but neither MDN nor web-features was read. It matters only to an alternative that `RD-121` doesn't adopt.
- **A custom property reaches every element of the document,** shadow trees included, because it inherits. `clip-path: var(…)` resolves to the polygon, so it transitions as a polygon.

### 7. An oracle for the port

Compose's reference image draws the 35 shapes in a 7 × 5 grid of 205 px cells, each about 102 px on its longer side, with their names. **The Material 3 page's own image of the library can't be read:** `just m3-spec-images styles/shape` reported _"16 images … 16 fetched"_, but 10 of the 16 files, `overview-principles-2.png` among them, hold the two bytes `{}`. A direct `curl` of that image's URL gets `{}` too. So Compose's image is the oracle, and the tool's report is a finding to propose ([below](#proposed-findings)).

## What W5 owes the site

The [landing design plan](../landing-design-1/landing-design-plan.md#the-components-the-site-needs) lists it. Each item is met:

- **Each shape of the library, from `MaterialShapes.kt`, as the loading indicator's are:** all 35 (`RD-121` property 1).
- **Usable to clip or mask any element at any size:** `clip-path` on any element, at any size, with the box's proportions (property 3). A `polygon()` isn't an image, so `mask-image` can't take one. Clipping does what the site needs: its swatches are native radios clipped by a shape. `shape-outside` takes the same value, if a page wants text to flow around a shape.
- **Two shapes can be interpolated,** so the hero can morph them later (property 5).
- **The loading indicator takes its shapes from it** (property 6).
- **CSS values, an element or both:** CSS values only (property 2).

**What the site draws itself.** `clip-path` clips the element's outline, box shadow and focus ring too. A clipped control draws its focus ring and state layer on an element that isn't clipped. That is the site's work, as `RD-110` property 5 says.

## The unit

Commits are scoped `material-x:`, and the record's commits are `repo:`.

### Where the code goes

- **`packages/material-x/src/shape/`:** the 35 definitions with the builders, the rounded outline and the normalization, moved out of `loading-indicator/styles/default/geometry.ts`; the library's sampler; and the generator, which writes each shape's file. It runs only at build time, and isn't in `files.json`'s `runtime` list. It keeps `MaterialShapes.kt`'s Apache-2.0 notice, _Copyright 2024 The Android Open Source Project_, and says what it changes: circular corners with no smoothing, and the sampling.
- **`loading-indicator/styles/default/geometry.ts`** keeps its sampler (`radii`, `shapePolygons` and the fit scale). It imports the definitions and the outline of its seven shapes from `src/shape/`.
- **The build:** `just build` writes `packages/material-x/shape/<name>.css`. How it runs is the unit's choice: a recipe step or a tsdown hook. `just clean-build` removes the directory (`files.json`'s `clean.extras`), `.gitignore` ignores it, and `package.json` gets `shape` in `files` and `"./shape/*.css"` in `exports`. `publint` passes.
- **Each file** holds one rule, `:where(:root){--md-shape-<name>:polygon(…)}`, after a one-line comment that names `MaterialShapes.kt` in androidx and its licence.
- **The README** says how to import a shape and use it, and that the file belongs in the document, not in a shadow root's stylesheet.
- **Docs:** `src/shape/shape.mdx` and `shape.stories.tsx`. They show a gallery of the 35 shapes with their names, a shape on a non-square box, a morph by a transition between two chosen shapes, and the clipped focus ring with its remedy.

### Tests by layer

The rows name no engine. CI runs each browser row in Chromium, Firefox and WebKit. Each witness removes or breaks the mechanism, and its row fails.

**Node,** `tests/shape/shape.node.test.ts`, on the generator's output and on the built files:

- **SH-T1, the set:** the built `shape/` holds exactly 35 files, named as `RD-121` property 2 says, each with one rule on `:where(:root)` that defines `--md-shape-<name>`. Each built file equals the generator's output. **Witness:** dropping a shape from the definitions fails it.
- **SH-T2, the form:** each value is a `polygon()` of 120 points. Each coordinate is a percentage from 0 to 100 with one decimal place. **Witness:** a sampler that gives 119 points fails it.
- **SH-T3, fidelity:** for each shape, no point of a dense rounded outline, at least 24 steps per corner, is further than 0.75% of the box from the emitted polygon. **Witness:** the loading indicator's radial sampler fails it for Boom, SoftBoom and PixelTriangle ([reading 2](#2-the-loading-indicators-sampling-doesnt-hold-for-the-library)).
- **SH-T4, normalization:** on its longer axis, each polygon spans 0% to 100% within 0.3, and on both axes it is centred: its least and greatest coordinates sum to 100 within 0.4. **Witness:** the loading indicator's fit scale fails it.
- **SH-T5, start and direction:** point 0 is within 0.2 of the horizontal through the centre, right of the centre, and is the rightmost point there. The signed area is positive in screen coordinates. **Witness:** reversed points fail it.
- **SH-T6, the in-betweens:** at most 8 pairs have an in-between at ¼, ½ or ¾ that crosses itself. The row prints the pairs. **Witness:** a start point at 9 o'clock for half the shapes fails it, which the unit shows.
- **Package:** `package-entries` and `manifest-exports` know the `./shape/*.css` export, and the packed tarball holds the 35 files.

**Browser,** `tests/shape/shape.browser.test.ts`, with the shape files' CSS imported into the document:

- **SH-B1, reach:** a `div` in the document and one in an open shadow root both compute `--md-shape-heart` to the file's value. A page rule on `:root` that sets the property to another shape wins, with the shape file loaded after it. **Witness:** a selector with specificity, such as `html:root`, fails the second assertion.
- **SH-B2, clipping at any size:** an element with `clip-path: var(--md-shape-<name>)`, at 48 × 48 px and at 300 × 200 px, is the hit target at points inside the shape's exact outline. Below it, another element is the hit target at points outside. The test takes its points from the definitions' dense outline, not from the emitted polygon, and keeps each one at least 2 px from the outline. It covers Heart, Arrow, PixelTriangle and Slanted, the shapes whose mirror image or rotation differs from themselves. **Witness:** a polygon flipped vertically fails it at Heart.
- **SH-B3, interpolation:** an element transitions `clip-path` linearly over 1 s, from `var(--md-shape-cookie-9-sided)` to `var(--md-shape-pixel-circle)`. Paused at 500 ms, its computed `clip-path` is the point-by-point mean of the two, within 0.06 percentage points. **Witness:** a target of 119 points makes the computed value jump, and the row fails.

**Visual,** `tests/shape/shape.visual.browser.test.ts`: the gallery of the 35 shapes at 48 px in one fixture, and Cookie9Sided on a 300 × 200 px box. The owner records the baselines (`RD-13`) and reads them against Compose's reference image. The pull request opens with `record-baselines`.

**The port, against Compose's image.** Once in the unit, a probe draws each value in Chromium, fitted to the bounding box of the same shape in Compose's image. It records the intersection over union of each shape in the report, with the probe and its output in this record. The image isn't committed. **Expected:** at least 0.95 for each shape. The loading indicator's port reached 0.96 against the spec video's frames (`RD-83`).

**The loading indicator:** its built stylesheet is byte-identical before and after the unit (`cmp` on `loading-indicator/` after `just build`, in the report). Its rows pass unedited, and its visual baseline doesn't change.

### Size

No limit applies before the first release (`RD-24`). The size rows weigh the JavaScript entries, and no entry changes. The report gives the 35 files' raw and Brotli sizes, each and summed, and the Brotli of `loading-indicator/loading-indicator` before and after, which should be equal.

- **Expected:** 0.3 to 0.5 KB in Brotli for each file, as [reading 4](#4-what-a-value-weighs) measured for the bare values.
- **A file over 0.6 KB in Brotli** returns to the architect.

### Stopping boundary

The implementer stops and returns to the architect if:

- a shape can't meet SH-T3's 0.75% with 120 points;
- more than 8 pairs cross themselves in SH-T6;
- a shape's intersection over union against Compose's image is under 0.95, after a check that the port matches `MaterialShapes.kt`;
- the loading indicator's built stylesheet changes;
- an engine of the floor doesn't interpolate `clip-path` between two `var()` values of polygons point by point;
- a file weighs over 0.6 KB in Brotli.

### Out of scope

- **The hero's shape row** and its springs: the owner's, later (`RD-108` property 5).
- **Shape morphing in components,** such as the standard button group's press morph, which `styles/shape` names. A component that morphs plans it itself.
- **A `Morph` port, `shape()` values, and a JavaScript API** (`RD-121`, _Not adopted_).
- **Changing the loading indicator's drawing.**

## Not measured

- **The in-betweens' appearance.** SH-T6 counts crossings, and nobody has looked at a morph between two library shapes in a browser. The gallery's morph story is the first look.
- **`shape()`'s Baseline date** from MDN or web-features ([reading 6](#6-the-platform)).
- **The cost of 35 long inherited custom properties** on style recalculation. A page imports only the shapes it uses, and an inherited value that doesn't change is shared, not copied.

## Proposed findings

- **`m3-spec-images` reports files it didn't get as fetched.** `just m3-spec-images styles/shape` printed _"16 images … 16 fetched"_ at `801b1a758`, and 10 of the 16 files held `{}`. A redline that a spec row cites could be missing with no error. The coordinator decides whether to register it.

## Rulings on the feature proof (2026-12-05)

By the architect, on #544's [feature proof](../reviews/shape-library-1/feature-proof-claude.md), read at `ece093b16` and merged at `b6287c21e` with the owner's merge of baselines #545, relayed by the coordinator. Each finding is repaired on this branch, so each keeps its local id and none is an issue. The tiers are the review's.

- **`reviewer-1` (B) goes to the implementer.** **Required property:** the node project builds the shape files from the tree under test before any of its rows reads them, so `tests/shape/shape.node.test.ts` and `tests/package-entries.node.test.ts` load and run their rows after `just clean-build` and in CI's `chromium` job. **Witness:** the review's [clean-tree run](../reviews/shape-library-1/checks/clean-tree-node.txt), which fails to load both files at `ece093b16`, run again on the repair's head, with every row of the two files run. The report's count of the node project's rows is restated from a run in a clean tree.
- **`reviewer-2` (C) is ruled by the amendment of [`RD-121`](../decisions/RD-121.md) property 1:** a shape is normalized by its own outline's extreme points, its longer side spans the unit square, and that differs from Compose's `normalized()`. The code, SH-T4 and the baselines don't change. The implementer writes the difference where the module names its changes:
  - `src/shape/definitions.ts`: the notice's _Changes from the source_ names it, and the comment on `normalized` states what the function does without calling it `RoundedPolygon.normalized`;
  - `src/shape/shape.mdx`, _Material 3 reference and deltas_: a delta says that a shape's outline reaches its box's sides, where Compose's `normalized()` leaves a shape short of them at a rounded extreme, by about 0.8% of the side on each side for Circle.
- **`reviewer-3` (C) goes to the implementer.** **Required property:** `src/shape/shape.mdx`, _Morphing_, names the pair that crosses itself for part of the morph, `boom` and `pixel-triangle`, and says of no others that they cross. SH-T6's annotation and the report's _The sampler_ table give the pairs.

**Next:** the implementer repairs the three on this branch and pushes. The reviewer then reads the repairs and `verify` on that head.
