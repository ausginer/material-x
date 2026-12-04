# `mx-loading-indicator` — research

**Status: research, closed by the owner on 2026-11-30, with no plan and no decision.** Written on 2026-11-27 and 2026-11-30 by the architect explainer session, from a conversation with the owner. Nothing here is a `D-*`. The record and its probes are on the branch `material-x/loading-indicator-1`. The owner's rulings that close it are in [The owner's rulings](#the-owners-rulings-2026-11-30); the questions left for the epic's plan are in [Open questions](#open-questions).

**Planned on 2026-11-30** in [the epic's plan](loading-indicator-plan.md), with `repo:RD-82` and `repo:RD-83`. Its [table](loading-indicator-plan.md#the-researchs-open-questions) says where each open question below is answered.

Labels used below: **observed** is read in a source or measured; **inferred** is reasoned from observations; **owner** is the owner's statement or preference in the conversation.

## Sources

- **Jetpack Compose**, `androidx-main`, read 2026-11-27: `compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/LoadingIndicator.kt`, `MaterialShapes.kt` and `tokens/LoadingIndicatorTokens.kt` (`// VERSION: 41.1.19`).
- **MDC-Android**, `master`, read 2026-11-27: `lib/java/com/google/android/material/loadingindicator/` (`LoadingIndicatorAnimatorDelegate.java`, `LoadingIndicatorDrawingDelegate.java`, `LoadingIndicatorDrawable.java`, `LoadingIndicator.java`) and `docs/components/LoadingIndicator.md`.
- **M3's spec video** `m0fcl84h-Loading-Indicator-Overview-A-Sync.mp4`, supplied by the owner: H.264, 2048×600, 4.667 s. It was sampled at 60 frames per second; its own frame rate wasn't read. It isn't in the repository, by the owner's request. It shows the indicator without a container (1) and with one (2).
- `m3.material.io` didn't render for a fetch (a JavaScript application), so its text wasn't read.
- tproc's store: `md.sys.motion` and `@ydinjs/tproc/default/motion-effects.js`. The store has no `md.comp.loading-indicator` set.

## What the indicator is

Observed in Compose and MDC-Android:

- **Shapes.** Seven shapes in a cycle: SoftBurst, Cookie9Sided, Pentagon, Pill, Sunny, Cookie4Sided, Oval, then SoftBurst again. The determinate indicator morphs from a circle, rotated 18°, to SoftBurst. `MaterialShapes.kt` defines each shape with `RoundedPolygon` (from `androidx.graphics.shapes`). `Morph` interpolates two shapes.
- **Sizes and colors** (Compose tokens):
  - active size 38dp in a 48×48dp container, with the shape `corner-full`;
  - the indicator's color is `primary`;
  - with a container, the indicator is `on-primary-container` on `primary-container`.

  Each shape is scaled by `calculateScaleFactor`, so no shape leaves the square at any rotation, and then by 38/48.

- **Three motion layers in Compose:**
  1. A linear rotation of 360° per 4666 ms (`GlobalRotationDurationMillis`).
  2. A tick every 650 ms (`MorphIntervalMillis`). A spring with damping ratio 0.6, stiffness 200 and visibility threshold 0.1 drives the morph to the next shape.
  3. The same spring value turns the shape a further 90° per tick.

  MDC-Android has the same spring and 650 ms. Its rotation is 50° per shape steady plus 90° on the spring, and 360 × 650 / 4666 ≈ 50.

- **Spring details in Compose** (observed):
  - The spring ends at its estimated duration, ~298 ms. The value then jumps to 1 from the overshoot, ~1.09, and the turn jumps back ~8°.
  - The morph's progress isn't clamped. A comment above the call says: _"Use the coerced progress value to eliminate any bounciness from the morph. We scale the drawing to simulate some bounciness instead."_ No scale in the file depends on progress or time.
- **MDC-Android:**
  - Its `morphFactor` isn't clamped either. An overshoot past the integer target goes through `floorMod`, so at the peak the shape starts toward the shape after next.
  - With system animations off, it draws a static drawable, `ic_mtrl_arrow_circle`.
- **Determinate (Compose only):** the progress morphs a circle to SoftBurst and rotates the shape from 0 to −180°. MDC-Android's documentation says to use a progress indicator when the process can become determinate.
- **Usage (MDC-Android documentation):** for waits under five seconds, as a replacement for most indeterminate circular progress indicators. A contained indicator needs 3:1 contrast between the indicator and the container.

## The spec video, measured

Observed with [`probes/spec-video/`](probes/spec-video/). Headless Chromium decodes the video, and a canvas reads each frame. On every frame, the measure takes the uncontained indicator's area, centroid and largest radius. The data is [`measure.json`](probes/spec-video/measure.json), and [`strip.png`](probes/spec-video/strip.png) shows the seven rest shapes.

- **The same seven shapes in the same order** as Compose.
- **The video is one rotation long, 4.667 s, and ticks every ~666.7 ms**, which is 4666 / 7. Ticks start at ~100 + k × 667 ms. So seven shapes close one 360° rotation, and the loop is seamless. Compose's 7 × 650 = 4550 ms doesn't close the loop with its 4666 ms rotation (inferred).
- **A spring-like scale pulse on each tick.** In 5 of 7 ticks, the shape grows larger than both the shape before and the shape after, which a morph alone wouldn't do (inferred). On the Pill-to-Sunny tick, where both shapes have nearly the same area, the equivalent radius `√(area/π)` changes from the rest size as follows:

  | ms from the tick's start | change                       |
  | ------------------------ | ---------------------------- |
  | −23                      | −0.45% (wind-up)             |
  | 44                       | +1.8%                        |
  | 77–130                   | +3.8 to +4.0% (a broad peak) |
  | 177                      | +3.1%                        |
  | 244                      | +0.9%                        |
  | 277                      | −0.2%                        |
  | 327                      | −0.7% (a dip below rest)     |
  | 377                      | −0.3%                        |
  | 411                      | 0 (rest)                     |

- **Timing match (inferred):** the pulse's timing nearly matches the velocity of Compose's spring. The velocity peaks at 82 ms, crosses zero at 278 ms and reaches its reverse peak at 360 ms, at 9.5% of the first peak. The shape doesn't match: the video's peak is broader, and its dip is deeper, ~17% of the peak.
- **Owner:** the video's speed matches `expressive.slow-spatial` better than `expressive.default-spatial`.

## Motion tokens

Observed in tproc:

| Motion effect | Curve | Duration | Spring (expressive): damping, stiffness |
| --- | --- | --- | --- |
| `expressive.default-spatial` | `cubic-bezier(0.38, 1.21, 0.22, 1)` | 500 ms | 0.8, 380 |
| `expressive.slow-spatial` | `cubic-bezier(0.39, 1.29, 0.35, 0.98)` | **650 ms** | 0.8, 200 |
| `expressive.fast-spatial` | `cubic-bezier(0.42, 1.67, 0.21, 0.9)` | 350 ms | 0.6, 800 |

Compose's spring, 0.6/200, has slow-spatial's stiffness and fast-spatial's damping. **slow-spatial's duration equals Compose's tick**, so each keyframe can take the token's curve as its timing function, with no spring code (inferred, and adopted in the prototype).

**fast-spatial's curve over slow-spatial's duration** (observed in [`checks/curve-fit.mjs`](probes/checks/curve-fit.mjs), 2026-11-30). A spring's overshoot depends only on its damping ratio, and its stiffness only scales time (theory). fast-spatial's spring has Compose's damping, 0.6, so its curve has the same overshoot:

| Over 650 ms | Peak | Peak time | RMS error against Compose's spring |
| --- | --- | --- | --- |
| Compose's spring, 0.6/200 | 1.091 | ~278 ms | — |
| fast-spatial's curve | 1.092 | 251 ms | 0.044 |
| slow-spatial's curve | 1.019 | 366 ms | 0.073 |
| A fitted `cubic-bezier(0.48, 1.51, 0.07, 1)` | 1.082 | 250 ms | 0.024 |

On the 90° turn, fast-spatial's curve overshoots ~8°, as the spring does, and slow-spatial's ~1.5°. Both are tokens, so the prototype now offers `data-curve="fast-spatial"`: the token's curve over the tick. The fitted curve is closer but is a number no token carries. **Owner:** the spec says that on the web an implementation can use what the platform gives instead of springs.

## Rendering

**Carriers considered:**

- **SVG `<path>` with CSS `d`** works in Chromium and Firefox. WebKit has no CSS `d` (WebKit bug 234227).
- **SVG with SMIL** reaches every engine, but `keySplines` take control points in [0, 1] only. slow-spatial overshoots (`y1 = 1.29`), so SMIL would need extra path keyframes for the overshoot. SMIL also doesn't follow `prefers-reduced-motion`.
- **An HTML element with `clip-path: polygon()`** interpolates in every engine. The token's `cubic-bezier()` applies as it is, and reduced motion is one media query. `clip-path: shape()` would carry real cubic curves in fewer bytes, but it needs matched curve topology from a `Morph` port, and Firefox 148 or later.

**Owner:** the SVG implementation is set aside as a probe ([`probes/svg-d/`](probes/svg-d/README.md)), and the prototype continues with `clip-path`.

**Owner's preference:** timing comes from `motionEffects`, and the animation is CSS or compile-time, with no runtime spring code. The owner moved to motion effects because custom spring animation was too bulky.

**Observed in headless Chromium:**

- With a `linear()` or `cubic-bezier()` easing above 1, both `d` and `clip-path: polygon()` interpolation extrapolate past the last keyframe. Firefox and WebKit weren't tested.
- Data size of the seven shapes plus the closing keyframe as `polygon()` ([`checks/size.ts`](probes/checks/size.ts)):

  | Points | Decimals | gzip   | brotli |
  | ------ | -------- | ------ | ------ |
  | 240    | 2        | 8.3 KB | 5.2 KB |
  | 120    | 1        | 3.4 KB | 2.2 KB |
  | 90     | 1        | 2.6 KB | 1.7 KB |
  | 72     | 1        | 2.1 KB | 1.4 KB |

- In screenshots of live playback, the SVG and `clip-path` carriers showed different phases. Paused at one time, they matched. The cause wasn't established.

## The prototype

The prototype is a probe in [`probes/clip-path/`](probes/clip-path/README.md). It ran in the main checkout at `packages/material-x/src/loading-indicator-proto/` as the Storybook story _Prototypes/Loading indicator_. The probe's README says how to run it again. Chrome only.

- **`geometry.ts`** builds the shapes from `MaterialShapes.kt`'s vertices, roundings, repetitions and transforms. Two simplifications:
  - corners are circular arcs with no smoothing;
  - it doesn't port `Morph`. Each shape is sampled as 120 radii at fixed angles around its center, so any two shapes interpolate point by point, but corners don't travel to corners as `Morph` matches them.
- **`loading-indicator.css.ts`** is evaluated at build time like every `.css.ts`. The page receives only CSS:
  - morph keyframes as `polygon()`, each with `expressive.slow-spatial` as its timing function;
  - a turn of 90° per tick on the same curve;
  - the linear rotation, 4666 ms;
  - a tick variable `--loading-indicator-tick`: the token's 650 ms, or the video's 4666 ms / 7 with `data-tick="video"`;
  - a scale pulse with `data-pulse`. The video's points are sampled at build time through a Catmull-Rom curve into one `linear()`. Its peak is `--loading-indicator-pulse`, 1.04 by default. In Chromium it matches the table above to within 0.2 percentage points;
  - a reduced-motion candidate: no morph and no turn, only the steady rotation, under `prefers-reduced-motion` or `data-reduced-motion`;
  - determinate: paused animations whose `animation-delay` comes from `--loading-indicator-progress`.
- **The `Overlay` story** (2026-11-30) puts the spec video under the prototype. The viewer picks the video with a file input, so it stays in the browser. Each frame, the video's uncontained indicator is thresholded into a mask, and the prototype's paused animations are set to the video's time. Modes: two translucent colours, or a difference blend where only the mismatch is white. Controls: tick, curve, pulse, time offset, rotation, scale, position, rate, and pause by frame.
- **The overlay's fit** (observed, [`checks/fit-overlay.ts`](probes/checks/fit-overlay.ts) and [`checks/sweep.mjs`](probes/checks/sweep.mjs), headless Chromium, tick 4666 ms / 7, pulse 1.04):
  - On rest frames late in six ticks: clockwise; the 48dp box is 273 video pixels; mean IoU 0.96. Per shape: Cookie9Sided 0.973, Pentagon 0.989, Pill 0.919, Sunny 0.979, Cookie4Sided 0.926, Oval 0.985. Pill and Cookie4Sided differ most, so the geometry or the per-shape size differs there.
  - On 30 frames 33–267 ms into six ticks, the mismatch share of the 320 px stage, by the time of the first tick:

    | Curve | Best first tick | Mean mismatch | At 100 ms |
    | --- | --- | --- | --- |
    | fast-spatial | 80 ms | 3.09% | 3.52% |
    | slow-spatial | 40 ms or earlier, the sweep's edge | 2.93% | 4.66% |

    Rest frames show 0.4–2%. Neither curve fits the whole transition at one time offset: with fast-spatial, a different offset is best at each point of the tick. So the video's transition seems to start earlier and last longer than a 650 ms token curve from the tick's start (inferred; the shape of the video's progress curve hasn't been measured).
- **Owner, from the overlay** (2026-11-30): with the video's tick, 4666 ms / 7, either curve follows the video almost tick for tick. The mismatch is at the end of the loop, on SoftBurst.
- **The end of the loop** (observed with [`checks/endcheck.mjs`](probes/checks/endcheck.mjs), fast-spatial, first tick at 80 ms). The extra rotation that best aligns the prototype with each frame is 0–1.5° on rest frames of ticks 0–5 and 4.5° in the video's first 83 ms. On the last tick, Oval to SoftBurst, it is ±18–19.5° from 4500 ms to the end, and the mismatch drops from ~9% to ~2.4% with it. SoftBurst has 10 lobes, so 18° is half a lobe, and +18° and −18° look the same.
  - Inferred: the video is a seamless loop. Its last frame matches its first, and the prototype matches its first frame. Over seven ticks the prototype turns 7 × 90° + 360° = 990°, which is 18° modulo SoftBurst's 36°, so seven ticks can't close a loop of 90° turns. The video's last tick turns 18° more or less than 90°, which looks like an edit for the loop. Compose doesn't close a loop: 7 × 650 ms isn't 4666 ms.
  - Inferred: the prototype has no jump of its own. Each CSS animation repeats seamlessly, and together they repeat every 28 ticks.
- **The stories** are `Indeterminate`, with controls for size, container, reduced motion, tick, curve, pulse, each layer, rate, and pause with time; `Overlay`; `Determinate`; and `Shapes`.

## The owner's rulings, 2026-11-30

- **The indeterminate loop's fidelity work stops here.** The spec gives no algorithm, and the overlay shows the prototype following the video almost tick for tick.
- **The tick is 4666 ms / 7,** as the video ticks, so seven shapes close one rotation. Either token curve, `expressive.fast-spatial` or `expressive.slow-spatial`, is acceptable over the tick.
- **4666 ms becomes a token of the project's own, internal,** because no Material token carries it. The owner's precedent is `SPECIAL_FILLED_TOKENS` in `packages/material-x/src/text-field/styles/default/tokens.ts`: a component's own tokens, with values or references to Material's tokens, added to its token package with `.append('default', …)`, and a comment that names where the spec gives each value.
- **The project's next work is an epic** for the loading indicator and the progress indicators, planned by an architect, with M3's names for its parts.

## Open questions

1. **Which source to follow** — answered by the owner's rulings above for the tick and the curve. The pulse, which no implementation has but the video and Compose's comment imply, remains: whether to keep it.
2. **The transition's timing against the video** — closed by the owner's rulings. The overlay's sweep fits neither token curve over the whole tick at one time offset, and the owner accepts the visual match.
3. **The pulse's form:** the measured table, or a curve derived from a spring's velocity. Only one tick was measured cleanly.
4. **Reduced motion.** MDC-Android draws a static icon. The candidate here keeps the steady rotation.
5. **Geometry fidelity:** port `androidx.graphics.shapes` (`RoundedPolygon`, `Morph` with its feature matching) for build-time use, or keep radial sampling. A port would allow `clip-path: shape()` with fewer bytes.
6. **Where the geometry lives.** By the owner's placement criterion, `RoundedPolygon` and `Morph` are general-purpose utilities and `MaterialShapes` is Material's. That needs a decision.
7. **Tokens.** tproc has no `md.comp.loading-indicator` set. The Progress indicators table, #335, is blocked on references to `goog.ref.brand-color.*`. Its `md.comp.progress-indicator*` sets are relevant here.
8. **Scope of determinate,** given MDC-Android's advice to use a progress indicator instead.
9. **Engines.** Extrapolation past 1 for `clip-path` and the phase difference in live playback were seen only in Chromium.

## Next

An architect opens the epic and plans it on this branch or one of its own. The open questions above, apart from 1 and 2, go to that plan.
