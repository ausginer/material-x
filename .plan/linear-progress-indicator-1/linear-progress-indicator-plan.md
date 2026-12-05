# `mx-linear-progress-indicator` — plan

**Status: planned on 2026-12-01; the owner answered Q1 (a) the same day, and the unit is ready for an implementer.** Written by the architect on the coordinator's task for #383, the second unit of the epic [#368](https://github.com/ausginer/material-x/issues/368), on `material-x/linear-progress-indicator-1`. The branch starts from `b034113d4`, the head of #392 (`mx-loading-indicator`), which hadn't merged yet. It merged `main` at `5b151e932`, #392's merge, in `670ea4a39`. The element's decision is [`repo:RD-87`](../decisions/RD-87.md). The epic's rules are [`RD-82`](../decisions/RD-82.md), and the role, name and reduced motion are [`RD-84`](../decisions/RD-84.md). The labels `LP-…` are local to this plan.

**What this plan covers:** `mx-linear-progress-indicator`, determinate and indeterminate, flat and wavy, with the stop indicator. It is one unit, on this branch, far enough for an implementer.

## The answer in short

- **The surface is `<progress>`'s:** `value`, `max` (default 1) and the boolean `wavy`. An indicator with no `value` is indeterminate (`LP-D1`).
- **The drawing is Compose's,** under the owner's rulings in `RD-82`: round caps, a gap, the track, the stop indicator, a 40dp wave that is 20dp while indeterminate, an amplitude that appears between 10% and 95%, and two indeterminate lines in 1750 ms (`LP-D3`).
- **The carrier was read in Chromium, Firefox and WebKit** before this plan chose it, as `RD-82` property 10 requires (`LP-D4`, [probe](probes/carrier.txt)):
  - The moving values are numbers registered with `CSS.registerProperty` when the module loads. An `@property` rule in a shadow root's sheet registers nothing in any of the three engines.
  - The wave is an SVG path with a non-scaling stroke, scaled for the amplitude and translated for the travel.
  - The caps sit on the wave through `cos()`, with the box's width as a number from `tan(atan2())`.
  - No typed arithmetic and no CSS `d`.
- **Reused from the loading indicator:** the host-box category, `progressbar` with no default name, reduced motion's rule, a forced-colours rule in both shapes, the visual fixture's constraints, #401's WebKit limit, and the main-thread stance of Q5 (a).
- **A change of the value is animated with Compose's recommended specs** (Q1 (a), the owner, 2026-12-01): a critically damped spring of about 1.3 s for the flat shape, and 500 ms linear for the wavy one (`LP-D3`).
- **Size: large.** It is one unit, as the issue says.

## Inputs

- The epic's [plan](../loading-indicator-1/loading-indicator-plan.md) (`IN-D1` to `IN-D3`), the [progress research](../progress-indicator-1/progress-indicator-research.md) and its [prototype](../progress-indicator-1/probes/prototype/).
- `mx-loading-indicator`'s [report](../loading-indicator-1/loading-indicator-report.md) and reviews.
- `repo:RD-13`, `RD-20`, `RD-24`, `RD-71`, `RD-75`, `RD-79`, `RD-81`, `RD-82`, `RD-84`; `CONTRIBUTING.md` Part I and Part II §4, §8 and §15.
- `src/core/styles/elevation/elevation.runtime.ts`, the package's precedent for a property registered at import.
- **Compose, `androidx-main`, read 2026-12-01:** `ProgressIndicator.kt`, `WavyProgressIndicator.kt` and `internal/LinearWavyProgressModifiers.kt`, from `compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/`.

## Readings

- **The carrier probe** ([test](probes/carrier.browser.test.ts.txt), [reading](probes/carrier.txt)) ran in Playwright's Chromium, Firefox and WebKit on `b034113d4`. In each engine:
  - P1: `@property` in a shadow root's adopted sheet is ignored. The animated property flips at 50%.
  - P2: `CSS.registerProperty` at document level animates in a shadow root.
  - P3: `tan(atan2(100cqw, 40px))` is 7.5 at 300px.
  - P5: `cos()` in `translate`, and a clip `inset()` from a registered number, compute as written.
  - P6: a registered number transitions.
  - P7: a non-scaling stroke stays 4px under a CSS y-scale of 0.25 and 0.001.
  - P4: typed arithmetic also worked in these builds, and the plan doesn't rely on it.
- **Compose:**
  - **Flat determinate:** the active line runs from 0 to the progress. The track starts at `progress + min(progress, gap + stroke)` of the width, and each line's ends are kept within half a stroke of the box's edges. The stop indicator is a 4dp circle at the track's end that the flat indicator never shrinks.
  - **The recommended animation specs for a change of progress:** `ProgressIndicatorDefaults.ProgressAnimationSpec` is a spring with no bounce at `StiffnessVeryLow`, with a threshold of 1/1000. `WavyProgressIndicatorDefaults.ProgressAnimationSpec` is a 500 ms linear tween.
  - **Compose's component doesn't animate a change itself:** the app passes an animated progress.
  - **The amplitude:** `indicatorAmplitude` is 0 at progress ≤ 0.1 or ≥ 0.95, and 1 between. It grows over 500 ms on standard and shrinks over 500 ms on emphasized accelerate.
  - **The wave's speed** defaults to one wavelength per second.

## The unit

It implements `RD-87` and, for this element, `RD-84`.

### LP-D1 — The element and its surface

- **A host box** (`RD-81`, `IN-D1`). The host is block-level and fills its container's inline size. Its block size is `linear.height`, 4dp, or `linear.with-wave.height`, 10dp, with `wavy`. The host takes no focus and fires no event.
- **`value` and `max`,** numbers, as `<progress>` has them. `max` defaults to 1. The progress is `value / max`, clamped to 0..1. With no `value`, the indicator is indeterminate.
  - A `max` of 0 or less is invalid usage and isn't guarded (`CONTRIBUTING.md` §1.1).
- **`wavy`,** a boolean.
- **States:** a custom state for `wavy`, one for the indeterminate form, and one for a flat wave in a determinate wavy indicator (`LP-D3`). Their names are the implementer's.
- **The module structure.**
  - **The folder is `src/progress-indicator/`.** It holds `linear-progress-indicator.ts` and, later, the circular indicator, as `button/` holds the buttons.
  - **The trait `ProgressIndicatorLike`** (`value`, `max`, `wavy`) is in `progress-indicator-like.ts` (`RD-79`).
  - **The core:** the internals' role and values, the states, and the progress passed to CSS are in `ProgressIndicatorCore.ts`.
  - **Shared with the circular unit:** the trait, the core, and the token package of `md.comp.progress-indicator`. What isn't universal stays in this folder, and `src/core/` isn't needed (`RD-75`).
- **The progress reaches CSS** as a registered custom property set on a shadow element's style by the core. No typed `attr()` (`RD-87`'s _Not adopted_).
- **CSS custom properties:** `--md-progress-indicator-color` and `--md-progress-indicator-track-color` (`RD-87` property 9).
- **Parts:** none is public.

### LP-D2 — Accessibility

`RD-84` properties 1 to 3, as `LI-D5` applies them:

- **The role:** `progressbar` on the internals.
  - Determinate: `ariaValueNow` is the `value`, `ariaValueMin` is `'0'` and `ariaValueMax` is the `max`.
  - Indeterminate: all three are `null`.
- **No default name, no live region and no `aria-busy`.** The JSDoc and the page say how to name it, and the page shows the region's `aria-busy`.
- **Not Compose's 10dp of semantics bounds:** a host box has no equivalent, and the name is the page's.

### LP-D3 — The drawing and the motion

**The parts,** from `md.comp.progress-indicator` and `.linear`:

| Part | Size and colour |
| --- | --- |
| Active indicator | `active-indicator.thickness` 4dp, round caps, `active-indicator.color` |
| Track | `track.thickness` 4dp, round caps, `track.color` |
| Gap | `track-active-indicator-space` 4dp, plus the stroke when the caps are round, as in Compose |
| Stop indicator | `stop-indicator.size` 4dp, a circle at the track's end, `stop-indicator.color`; determinate only, and not on the wavy indeterminate indicator |
| Wave | `active-indicator.wave.amplitude` 3dp; `.wavelength` 40dp, or `indeterminate.active-indicator.wave.wavelength` 20dp |

**Determinate.**

- **The geometry is Compose's** (_Readings_): each end is kept half a stroke inside the box, and the track starts a gap after the active line.
- **The flat stop indicator** keeps its size. The wavy one shrinks by its overlap when the progress reaches it, as Compose's wavy indicator does.
- **The wave's amplitude** is full between progress 0.1 and 0.95 and 0 outside. The script sets the flat state from the target value, not from an animated one. The amplitude changes over 500 ms: on `md.sys.motion.easing.standard` when it grows, and on `.emphasized.accelerate` when it shrinks. The durations and easings come from `md.sys.motion` where it has them, and otherwise from internal tokens that name Compose.
- **The wave travels** one wavelength per second while its amplitude isn't 0. It pauses when the flat state begins, and the phase stays where it is. Compose keeps the phase moving while the amplitude fades. That 500 ms of travel isn't worth a running animation at rest (`RD-87` property 6).

**The value's change** (Q1 (a), `RD-87` property 10). A change of the progress is a transition of its registered property:

- **Flat:** Compose's `ProgressIndicatorDefaults.ProgressAnimationSpec`, a spring with no bounce at `StiffnessVeryLow`, as a `linear()` easing generated at build time over the 1.3 s in which a change of the whole range settles within 1/1000. A critically damped spring at a stiffness of 50 and a mass of 1 is `1 − (1 + ωt)e^(−ωt)`, with ω = √50 per second (inferred from Compose's constants). The implementer chooses the number of stops, by the tolerance of `LP-T10`.
- **Wavy:** `WavyProgressIndicatorDefaults.ProgressAnimationSpec`, 500 ms linear: `md.sys.motion.duration.long2`, where the store has it, and `linear`.
- **The duration and easing are internal tokens,** each with a comment that names Compose's constant. They apply by the shape's state, so a change of `wavy` during a transition takes the other one from then on.
- **A first `value`** starts from 0, because the registered property's initial value is 0. That is the start that `RD-87` keeps in place of Compose's handoff.

**Indeterminate.** Two lines in a 1750 ms cycle with no pause, each end on emphasized accelerate:

| End         | Delay  | Duration |
| ----------- | ------ | -------- |
| line 1 head | 0 ms   | 1000 ms  |
| line 1 tail | 250 ms | 1000 ms  |
| line 2 head | 650 ms | 850 ms   |
| line 2 tail | 900 ms | 850 ms   |

The track is drawn in up to three pieces around the lines, a gap away from each, as Compose draws it. The wavy indeterminate wave is 20dp long and travels.

**Right to left.** The drawing mirrors under `:host(:dir(rtl))`, the travel included.

**The internal tokens:**

- **Appended:** the 1750 ms cycle, the line table, the wave's travel of one wavelength per second, and the amplitude's thresholds where CSS needs them.
- **Each has a comment that names Compose,** as `SPECIAL_FILLED_TOKENS` and the loading indicator's three do.
- **A threshold that only the script reads** is a constant in the core, with the same comment.

### LP-D4 — The carrier

`RD-87` property 5, as read in the [probe](probes/carrier.txt):

- **A runtime module, `progress-indicator.runtime.ts`,** registers the numbers that move with `CSS.registerProperty`, as `elevation.runtime.ts` registers `--_level`:
  - the progress, the amplitude and the wave's phase;
  - the four ends of the indeterminate lines;
  - the box's width in wavelengths.

  Each name starts with `--_progress-indicator-`, because a registration applies to every element in the document. `files.json` lists the module as `runtime` lists elevation's. A second evaluation throws, as a second `customElements.define` does, and isn't guarded.

- **The width as a number:** `tan(atan2(100cqw, <wavelength>))`, with the drawing's box as an inline-size container.
- **The wave** is an SVG `<path>` in the shadow tree, a cosine of 3dp built at build time, with one cubic per half wavelength (the prototype's `linearWavePath`):
  - `stroke-width` is 4px, with `vector-effect: non-scaling-stroke`.
  - `scale` in y is the amplitude, kept at least 0.001, because a singular transform hides the stroke (the research).
  - `translate` in x is the phase.
  - The 20dp wave is the 40dp path at half scale in x. The non-scaling stroke keeps its width.
- **The path covers a box at least 3840px wide,** plus one wavelength. The JSDoc says so. The path repeats one segment, so Brotli keeps its cost small. The stopping boundary measures it.
- **Each line** is the path, clipped by `inset()` between its caps' centres. Its caps are 4dp circles placed on the wave with `cos()`. A circle at a stroke's end is that end's round cap. Where the wave is steep, the clip's vertical edge can show past the cap by up to about 0.75px at the 20dp wavelength (the research, inferred). That stays.
- **The flat shape** may draw its lines and track as boxes instead of the path, if that is smaller: the implementer chooses by bytes. Its geometry is the same.
- **Off the layout** (`RD-87` property 6): the moving parts change only `clip-path`, `translate`, `scale` and `opacity`. The track's pieces are clipped, not resized.

### LP-D5 — Reduced motion

`RD-84` property 4 for this element:

- **Under `prefers-reduced-motion: reduce`,** a change of the amplitude takes no time, a change of the value takes no time, and the wave doesn't travel.
- **The indeterminate lines keep their motion,** because they are the only sign of activity. With them, a wavy indeterminate wave stands still in its lines.

**#401.** This rule is an `@media` rule in an adopted sheet, so it has #401's limit in WebKit, **for an indicator first drawn indeterminate** ([ruling](#ruling-on-lp-d5-the-limit-is-the-indeterminate-indicators), [amended](#amendment-to-the-ruling-the-indicator-first-drawn-indeterminate)). In Playwright's WebKit, a shadow tree that has an inline style on one of its elements when it is first drawn takes the change, and a determinate indicator sets `--_progress-indicator-progress` on its `.indicator`. An indeterminate one sets no inline style. One set after the first drawing, when the indicator gets a value, doesn't take the change ([reading](checks/r401-architect.txt)).

| First drawn | After #401's sequence, in WebKit |
| --- | --- |
| Determinate | Takes the change. No effect is stale, also after its value is removed. |
| Indeterminate | Keeps the wavy wave's travel. Given a value later, it keeps the travel and the value's transition. |

The indeterminate lines run under both settings, so they show no difference.

- **The component page** carries the sentence that `loading-indicator.mdx` carries, narrowed to this limit: in Safari, if an indicator was shown earlier on the page and none is on it when the setting changes, the indicators added afterwards without a value keep the motion from before the change, also once they are given one. The `accessibility.md` entry says the same.
- **One row builds #401's sequence for this element:** a wavy indeterminate indicator drawn and removed, then reduced motion turned on, then a new wavy indeterminate indicator, whose running animations must be its lines' alone, with no `phase`. Then, given a value of 0.5, it has no running CSS animation or transition. It is a WebKit expected-fail whose title names #401.
- **The determinate wave's row is a plain row** in the three engines, whose title doesn't name #401: a wavy determinate indicator drawn and removed, then reduced motion turned on, then a new wavy determinate indicator with no running animation. It is `RD-84` property 4's witness for this element after a change, and no expected failure.
- **#401's property 3** names this page's sentence and the indeterminate row, so that #401's repair removes them too. It was amended to revision 3 with this ruling, and to revision 4 with its amendment.

#### Ruling on LP-D5: the limit is the indeterminate indicator's

**Ruled 2026-12-01 by the architect,** on the implementer's probe, `probes/r401.txt` and its source, run at `a2e3dbfa6` and uncommitted when read: the implementer commits them with the rows, relayed by the coordinator. The implementer's three options were to drop the element from #401, to keep the sentence with a plain row, or to wait. None of them applies as stated: the limit is real for this element, and the row didn't build it.

- **The implementer's probe built #401's precondition.** An earlier indicator from the same adopted sheet was drawn for two frames and removed before the change, and a loading indicator in the same page kept the stale result. The probe used determinate indicators only.
- **The cause of the difference is the inline style,** in the probes, and not the sheet or the element. A plain element with no inline style keeps the stale result in WebKit, for rules on `:host`, `:host::before` and an element inside the tree alike. With one inline custom property on an inner element, it takes the change. A `:state()` selector, an SVG, or keyframes of a registered property don't change that. The linear indicator, determinate, sets an inline style and takes the change. Indeterminate, it sets none, and keeps `phase` under reduced motion where Chromium drops it ([reading](checks/r401-architect.txt), probes [`r401-variants`](probes/r401-variants.browser.test.ts.txt) and [`r401-modes`](probes/r401-modes.browser.test.ts.txt)).
- **So the element stays in #401, narrowed to the indeterminate indicator,** and the expected-fail row builds that sequence. The determinate row keeps its assertion and runs as a plain row. It passes in WebKit because of an inline style that the drawing sets for another purpose, so it guards that path without naming #401.
- **Not read:** WebKit's code, and whether an inline style is a repair for #401. Safari on macOS and iOS. Firefox, which the earlier probes already showed applying the change.

#### Amendment to the ruling: the indicator first drawn indeterminate

**Amended 2026-12-01 by the architect,** on the coordinator's task after the ruling on `CP-D5` in #384's plan at `6af69535c`, whose probes read the case. Their readings are copied into the [reading](checks/r401-architect.txt), with probes [`r401-mode-change`](probes/r401-mode-change.browser.test.ts.txt) and [`r401-stand-in`](probes/r401-stand-in.browser.test.ts.txt).

- **The inline style counts only at the first drawing.** On #410's code at `ac9bc933c`, a wavy linear indicator first drawn indeterminate after #401's sequence, then given a value of 0.5 under reduced motion, runs `phase` and the transition of `--_progress-indicator-progress` in WebKit, where Chromium runs neither. One first drawn determinate keeps taking the change after its value is removed.
- **It counts for the whole tree, and only inside it.** A stand-in tree with an inline style on any of its elements takes the change for rules on `:host` and every element. An inline style on the host, as a page that sizes the indicator writes one, doesn't count.
- **So the limit is the indicator first drawn indeterminate,** and not only while it is indeterminate. The page's sentence says so, and the expected-fail row goes on to give the indicator a value. The determinate row stays a plain row.
- **Not adopted: an inline style set to avoid the limit,** such as the core setting the progress while indeterminate too. Its cause in WebKit wasn't read, and whether it repairs #401 is #401's to decide, for every component #401 names.
- **Not read:** whether a change of the amplitude after the indicator gets a value is stale too. It is the same sheet's transition, so it is inferred to be stale, and the row doesn't read it.

**What the ruling's paragraph said before this amendment:** _"**#401.** This rule is an `@media` rule in an adopted sheet, so it has #401's limit in WebKit, **for an indeterminate indicator only** (…). In Playwright's WebKit, a shadow tree in which an element has an inline style takes the change, and a determinate indicator sets `--_progress-indicator-progress` on its `.indicator`. An indeterminate one sets no inline style, and its wave keeps travelling (…)."_; _"… narrowed to the indeterminate indicator: in Safari, if an indicator was shown earlier on the page and none is on it when the setting changes, the indeterminate indicators added afterwards keep their wave's motion from before the change."_; the row ended _"… whose running animations must be its lines' alone, with no `phase`. It is a WebKit expected-fail whose title names #401."_; _"It is amended to revision 3 with this ruling."_

**What LP-D5 said before this ruling:** _"**#401.** This rule is an `@media` rule in an adopted sheet, so it has #401's limit in WebKit."_; _"The component page carries the sentence that `loading-indicator.mdx` carries, with *indicator* meaning this element."_; _"One row builds #401's sequence for this element: an indicator drawn and removed, then reduced motion turned on, then a new wavy determinate indicator whose wave must not travel. It is a WebKit expected-fail whose title names #401."_; _"**Before the unit's review, the architect amends #401's property 3** to name this page's sentence and this row, so that #401's repair removes them too. The coordinator asks for the amendment when the pull request opens."_

### LP-D6 — Forced colours

`RD-87` property 8:

- The active indicator and the stop indicator draw in `CanvasText`, and the track in `GrayText`, in both shapes.
- `mx-loading-indicator`'s pattern applies: one colour rule per part, which the forced-colours rule overrides.
- Playwright doesn't emulate forced colours in WebKit, so those rows run in Chromium and Firefox and say why in WebKit.

### LP-D7 — Main-thread cost

- **What it is:** each frame of an indeterminate indicator, or of a travelling wave, recomputes style for registered properties and repaints clipped and transformed parts on the main thread.
- **The owner's Q5 (a) on the loading indicator** accepted 0.8 to 1.3 ms per frame in headless Chromium, until a real site or a user's issue says otherwise. This plan applies that answer.
- **The measurement:** the implementer measures one wavy indeterminate indicator with the loading indicator's [probe](../loading-indicator-1/probes/checks/main-thread.mjs) and reports it.
- **Up to 2 ms per frame** is accepted under Q5 (a). Over that returns ([Stopping boundary](#stopping-boundary)).
- **At rest,** a determinate indicator whose wave is flat and every flat determinate indicator cost nothing per frame (`RD-87` property 6). A row reads that it has no running animation.

### Stopping boundary

The implementer stops and returns to the architect if, in an engine of the floor:

- a registered number doesn't interpolate in a shadow root when the runtime module registers it;
- the drawing needs a property that changes layout each frame, a script that runs each frame, or a feature outside Baseline;
- the main-thread cost is over 2 ms per frame (`LP-D7`);
- `progress-indicator/linear-progress-indicator` is over 5 KB in Brotli.

### Tests by layer

The rows name no engine. CI runs each in Chromium, Firefox and WebKit. Each witness removes the mechanism, and its row fails. **The animations have no end state,** so each row that reads the drawing pauses the shadow root's animations and sets their `currentTime`, as the loading indicator's rows do.

- **`progress-indicator/linear-progress-indicator.browser.test.ts`**
  - **LP-T1, the surface:** the states follow `value`, `max` and `wavy` both ways. The progress clamps at 0 and 1, and `max` scales it. **Witness:** a progress that ignores `max` fails.
  - **LP-T2, indeterminate timing:** paused at 0, 250, 650, 900, 1000, 1250 and 1500 ms, each line's ends are at Compose's values on emphasized accelerate, read from the active colour's runs along the centre row. Tolerance: 1px. **Witness:** a `linear` timing, or a 1800 ms cycle, fails.
  - **LP-T3, the wave:** a wavy determinate indicator at 0.5, paused, has a centre line within 0.75px of `3 cos(2π x / 40 + phase)`. At 0.05 and 0.97 it is flat. After 1000 ms the drawing equals the drawing at 0 ms. After 250 ms it is moved by 10px. Indeterminate, the wavelength is 20px. **Witness:** a 2000 ms travel fails the 250 ms assertion.
  - **LP-T4, the amplitude's change:** paused halfway through the change after the progress crosses 0.1 upwards, the crest is at standard's value at 0.5 of 3px. After it crosses 0.95, the crest is at emphasized accelerate's value. **Witness:** one easing for both fails one assertion.
  - **LP-T5, rest:** a flat determinate indicator, and a wavy one at 0.05 or 0.97 after its change, have no running animation. **Witness:** the travel left running fails it.
  - **LP-T6, reduced motion:** under an emulated `prefers-reduced-motion: reduce`, the amplitude's change and the value's change take no time, the wave doesn't move between 0 and 250 ms, and the indeterminate lines are where LP-T2 puts them. **Witness:** without the media rule, the travel assertion fails.
  - **LP-T7, #401:** `LP-D5`'s two rows: the indeterminate one, which is then given a value, a WebKit expected-fail whose title names #401, and the determinate one, a plain row.
  - **LP-T8, right to left:** under `dir="rtl"`, a determinate line at 0.25 covers the inline-end quarter. **Witness:** without the mirroring rule it covers the other end.
  - **LP-T9, focus:** no tab stop, and `focus()` doesn't focus it.
  - **LP-T10, the value's change:** from 0 to 1 in a 240px box, paused 200 ms into the change, a flat line's head is at the spring's 0.413 of the range, and a wavy line's head, 250 ms in, at 0.5. Tolerance: 1px. **Witness:** one easing for both shapes fails one assertion; an `ease` transition fails both.
- **`progress-indicator/linear-progress-indicator-a11y.browser.test.ts`:** as the loading indicator's.
  - In the three engines, through the internals: the role, and the three values determinate and none indeterminate.
  - In Chromium's tree, by CDP: one `progressbar` node, named by `aria-label` and by `aria-labelledby`, with no node between.
  - **Witness:** a value left set after `value` is removed fails.
- **`progress-indicator/linear-progress-indicator.spec.browser.test.ts`,** a visual contract through the bridge (`test-visual-contract`):
  - **Sizes:** the host's block size in each shape against the height tokens.
  - **Colours:** the active, track and stop colours against their tokens, each override in both shapes, and forced colours (`LP-D6`).
  - **Observed independently, by pixels:** at progress 0.5 in a 240px box, the active line's thickness, the gap's width and the stop indicator's size against their tokens, within the anti-aliasing tolerance that the loading indicator's rows use. With the wave, the crest-to-trough height against twice the amplitude token, plus the stroke.
  - **Rows named by hand,** such as the 1750 ms cycle and the line table, state their source, review date and reason (`RD-86`).
- **`progress-indicator/linear-progress-indicator.visual.browser.test.ts`:**
  - **Frames:** flat and wavy, at progress 0, 0.05, 0.5 and 1, and indeterminate at three paused times.
  - **Constraints:** no `.mx-test-fixture`, and `screenshotOptions: { animations: 'allow' }`, for the loading indicator's reasons.
  - **Baselines:** the owner records them (`RD-13`).
- **`axe.browser.test.ts`:** unnamed, named, determinate and indeterminate.
- **Node:** `package-entries` with the new entry, and `traits-baseline`'s snapshot.

### Size

No limit applies before the first release (`RD-24`). The implementer reports Brotli for `progress-indicator/linear-progress-indicator` and `complete`, by composition (`CONTRIBUTING.md` §15).

- **Expected, unmeasured:** 2.5 to 3.5 KB for the entry. The path repeats one segment, and Brotli keeps it to tens of bytes (inferred).
- **Over 5 KB** returns to the architect with what takes the bytes.

### What the unit delivers

On this branch, one pull request with this plan, `Closes #383`:

- `packages/material-x/src/progress-indicator/`: the element, the trait module, the core, the runtime module, the styles, the token packages and the geometry, the JSDoc, `linear-progress-indicator.mdx` and `linear-progress-indicator.stories.tsx`;
- `files.json`, `react.ts`, `package.json`'s `files`, and the visual-contract registry;
- the tests above;
- the element's entries in `.agents/docs/architecture.md`'s host box category, in `.agents/docs/accessibility.md`, and in `packages/material-x/README.md`'s component list, as #407 adds the loading indicator's for #385;
- `RD-87`'s and `RD-84`'s status sentences.

**Docs and Storybook.**

- **The JSDoc** gives the three attributes, the states, the two custom properties, the name, the box's width, the path's 3840px, and reduced motion.
- **The component page** gives the usage with a name, determinate and indeterminate, `wavy`, the region's `aria-busy`, reduced motion with #401's sentence, and when to use the loading indicator instead: a short wait whose progress isn't known.
- **The stories:** a playground, the forms side by side, a progress loop, and the element in a loading region.

**The prototype's files aren't copied as they are.** Its switches and its circular half are research tools.

### Out of scope

- **The circular progress indicator** (#368's third unit). It reuses the trait, the core, the common token package, the runtime module's progress and amplitude, and the two override names.
- **Compose's handoff** from indeterminate to determinate (`RD-87`'s _Not adopted_).
- **A buffer, or a secondary progress** as material-web has: M3 Expressive has no token for it.

### Not measured

- The cost of a running indicator, which `LP-D7` measures.
- Safari, and a real change of the system setting.
- A screen reader.

## Questions for the owner

### Q1 — Is a change of the value animated, and how?

**Asked 2026-12-01 by the architect. Answered the same day by the owner: (a),** relayed by the coordinator. In his words, translated: _"(a). I agree with everything. About `@property`: yes, it's a pity. But `CSS.registerProperty` gets through into every shadow tree."_ He agrees with the rest of the plan. `RD-87` property 10 records the answer.

- **The sources disagree.** Compose's component draws whatever progress it is given, and its documentation recommends an animation spec to the app. A `<progress>` jumps. material-web animates over 250 ms.
- **The page can't add one.** The element's progress property is internal.
- **`RD-84` property 4** already stops whatever this answer chooses under reduced motion.

- **(a) Compose's recommended specs. Recommended.**
  - **Flat shape:** a critically damped spring at `StiffnessVeryLow`, as a `linear()` easing over about 1.3 s, where it settles within 1/1000.
  - **Wavy shape:** 500 ms linear.
  - **Why:** it follows the Compose base of `RD-82` property 4, with no new value.
  - **Cost:** about 0.15 KB for the `linear()` (inferred), and two durations to explain on the page.
- **(b) One transition for both shapes:** 500 ms linear, Compose's wavy spec. It is simpler, and the flat shape moves faster than Compose recommends.
- **(c) No animation:** the line jumps to the value, as Compose's component and `<progress>` do. `RD-84`'s clause about the value then has nothing to stop.

## Record entries

- **[`repo:RD-87`](../decisions/RD-87.md)** — this element's surface, drawing, carrier and colours: `LP-D1` to `LP-D6`.
- **[`repo:RD-82`](../decisions/RD-82.md)** and **[`repo:RD-84`](../decisions/RD-84.md)** apply as written.

The number came from `.scripts/next-id.sh` on 2026-12-01.

## Revisions

- **2026-12-01** — written, with `RD-87`, and the carrier probe in three engines.
- **2026-12-01, the owner's answer to Q1: (a).** `LP-D3` gained _The value's change_, `LP-T10` its values, and `LP-D5` lost _"(whatever Q1 answers)"_. The status line records the merge of `main` at `5b151e932`. Until then the status line said _"one question for the owner (Q1)"_ and _"It merges `main` once #392 merges."_, and `LP-T10` said _"per Q1's answer, the line's head halfway through the change. Under (c), a change takes no time."_
- **2026-12-01** — _What the unit delivers_ gained the element's entries in `architecture.md`, `accessibility.md` and the README, so that #385 closes with the loading indicator's.
- **2026-12-01, the ruling on `LP-D5`.** `LP-D5`'s #401 paragraph is narrowed to the indeterminate indicator, with two rows, and the [ruling](#ruling-on-lp-d5-the-limit-is-the-indeterminate-indicators) quotes what it said. `LP-T7` said _"`LP-D5`'s row, a WebKit expected-fail whose title names #401."_
- **2026-12-01, the amendment to the ruling on `LP-D5`.** The limit is an indicator first drawn indeterminate, also once it is given a value, with a table of effects. The [amendment](#amendment-to-the-ruling-the-indicator-first-drawn-indeterminate) quotes what `LP-D5` said. `LP-T7` said _"the indeterminate one, a WebKit expected-fail whose title names #401"_.
