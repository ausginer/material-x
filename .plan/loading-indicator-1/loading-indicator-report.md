# `mx-loading-indicator` — implementation report

**Canonical entries: `repo:RD-83` — the loading indicator's drawing and motion; `repo:RD-84` — its role, name and reduced motion.** This report is the implementer's for the [plan](loading-indicator-plan.md)'s unit 1, on `material-x/loading-indicator-1` from `f41ae120b` after a merge of `origin/main`, for #382.

## What was built

- **The element,** `src/loading-indicator/loading-indicator.ts`, with `LoadingIndicatorLike` in `loading-indicator-like.ts` (`RD-79`). The host is the 48px container. Its internals' role is `progressbar`, set through `useCore`'s `aria` argument, with no value. `contained` sets `:state(contained)` with `toggleState`, as `mx-fab`'s `tonal` does: `contained` is a boolean, so `switchState`, which the plan names after `mx-divider`, would add the attribute's empty value as the state.
- **No shadow element.** The shape is the host's `::before`: its background, clipped to the shape's `polygon()`. The contained container is the host's own background. `CONTRIBUTING.md` §Shadow tree structure prefers a pseudo-element to an element that CSS can replace.
- **The geometry,** `styles/default/geometry.ts`, a port of the prototype to the source conventions, without its circle. It keeps `MaterialShapes.kt`'s Apache-2.0 notice, _Copyright 2024 The Android Open Source Project_, read from the file's header in `androidx-main` on 2026-12-01, and names what it changes. It runs at build time only.
- **The stylesheet:** `main.styles.css` holds the rules and the rotation, turn and pulse keyframes. `main.css.ts` adds the generated parts: the rest polygon, the morph's eight keyframes and the pulse's `linear()`, from the plan's points. The active size's ratio is read from the store's two length tokens at build time.
- **The motion.** Each motion is an animation of the `::before`. The rotation animates `transform` and the turn `rotate`, so the two add with no `animation-composition`: two `rotate` animations composed with `add` read 154.3° in Chromium where the sum is 231.4°. The tick is `calc(var(--_rotation-duration) / 7)`, and the turn, the morph and the pulse are counted in ticks, so the tick is the one value.
- **Tokens,** `styles/default/tokens.ts`: `md.comp.loading-indicator` without `container.color`, and the three internal tokens `rotation.duration`, `morph.easing` and `pulse.scale`, each with a comment that names its source. `full` becomes `var(--_shape-full)`, which is 50%, so the circle follows a resized box.
- **Forced colors** draw the shape in `CanvasText`, in both forms, as `mx-divider` draws its line. Without it, the shape takes the forced `Canvas` background and disappears. The plan doesn't name this rule. The contained form sets `--_active-indicator-color` to the contained token on the host, so the shape has one colour rule and the forced-colours rule overrides it in both forms.
- **Overrides:** `--md-loading-indicator-color` overrides the shape's colour in both forms, and `--md-loading-indicator-container-color` the contained container's.
- **Registered** in `files.json`, `package.json`'s `files`, `react.ts`, the visual-contract registry (`loading-indicator`), `traits-baseline`'s traits and snapshot, and `axe.browser.test.ts`'s rows.
- **Docs:** the JSDoc, `loading-indicator.mdx` and `loading-indicator.stories.tsx` (_Playground_, _Forms_, _Sizes_, _In a loading region_).

## Rows

- **`loading-indicator.browser.test.ts`** (45): LI-T1, the shape at 0 to 7 ticks is the generator's polygon within 0.15 percentage points; LI-T2, the angle at 0 to 7 ticks and the start over after 28 ticks; LI-T3, the turn past 95° at the curve's peak, with the morph's mean progress at that time as an annotation: 1.092 in Chromium, so Chromium extrapolates the `clip-path`; LI-T4, the state and the property's reflection; LI-T5, under emulated reduced motion, the first shape at scale 1 and the steady rotation at 0 to 7 ticks; LI-T6, no tab stop and no focus from `focus()`; LI-T7, the pulse at 110 ms, 327 ms and 411 to 600 ms.
- **`loading-indicator-a11y.browser.test.ts`** (4): the internals' role and absent value, and in Chromium's tree one `progressbar` node in its group, named by `aria-label` and by `aria-labelledby`, with no node between.
- **`loading-indicator.spec.browser.test.ts`** (28): the container's size, no container colour uncontained, the contained colour, its override and full shape, both shape colours and the override in each form, the shape in `CanvasText` under emulated forced colours in each form (Chromium and Firefox: Playwright doesn't emulate forced colours in WebKit), the active size at seven rest frames and the box at seven mid-tick frames, and the three internal tokens. The size rows allow half a pixel's diagonal, 0.71px, past the limit: a pixel that the shape covers partly has its centre at most that far past the edge. Unmutated, the furthest red pixel is 0.61px past in Chromium and 0.30px in Firefox and WebKit. A tick's morph reaches the next shape before the pulse rests, so shape _k_'s rest row reads tick _k_ − 1 at 500ms.
- **`loading-indicator.visual.browser.test.ts`:** the seven rest frames, uncontained and contained. It doesn't use `.mx-test-fixture`, whose `!important` rule stops every animation in it, and it passes `screenshotOptions: { animations: 'allow' }`, because Playwright's screenshot cancels infinite animations by default. Both would leave every indicator on its first shape. Its columns are shapes 1 to 6 and then 0, as its comment says. No baseline is committed (`RD-13`).
- **`axe.browser.test.ts`:** unnamed, named and contained.

## Witnesses

[Reading](probes/checks/witnesses.txt), [script](probes/checks/witnesses.py). Every witness in Chromium, and the spec file's in Firefox and WebKit too.

- **LI-T1,** a tick of 650 ms: the shapes at 1 to 7 ticks fail, and so do the rotation rows.
- **LI-T2,** a rotation that eases: the angle at 1 to 6 ticks fails, and so does LI-T3. At 7 ticks the rotation is whole again.
- **LI-T3,** a `linear` or an `ease` turn: the row fails, alone, each time.
- **LI-T4,** no `toggleState`: the state row fails, alone.
- **LI-T5,** no reduced-motion rule: the shape fails at 0 to 7 ticks, and the rotation at every tick but 4, where the turn is whole.
- **LI-T7,** no pulse: the 110 ms and 327 ms rows fail. A `linear` pulse fails those and the rest rows.
- **Accessibility,** no internals role: the three role rows fail. The element has no shadow element on which a role could be set instead.
- **Active size,** the shapes without the scale factor: the rest frames of shapes 2, 3, 5 and 6 fail in each engine, and shape 1's in Chromium too. Shape 2 is the Pentagon, 1.27px past its limit, and shape 3 the Pill, 1.03px past.
- **LI-T6,** a host made a tab stop: the tab-stop row fails, alone.
- **Forced colours,** no `@media (forced-colors: active)` rule: both forced-colours rows fail in Chromium and Firefox. WebKit skips them.
- **Forced colours,** a contained `::before` colour rule as specific as the defect's: the contained forced-colours row fails in Chromium and Firefox, and the contained override row in each engine.
- **Overrides:** without the contained form's `--_active-indicator-color`, the contained shape colour row fails, alone. Without `--md-loading-indicator-color`, both override rows and the fourteen size rows that draw red fail. Without `--md-loading-indicator-container-color`, its row fails, alone. Each in each engine.

## Size

Brotli, `node .scripts/size-reading.ts`, on `0c4118387` with the feature proof's remediation. `loading-indicator/loading-indicator`: **3967 B** (new). `complete`: 29639 → 33107 (+3468), measured with and without the entry in `files.json`. At `c3acb3081`, before the remediation, the feature proof read 3964 B and 29639 → 33070 (+3431).

## Not measured, now measured

**The cost of a running indicator** ([probe](probes/checks/main-thread.mjs), [reading](probes/checks/main-thread.txt)): five runs of a five-second trace in headless Chromium 158. With one indicator, 1.09 to 1.60 ms of main-thread tasks per frame. The control page, with no indicator, has 0.28 to 0.32 ms. So the indicator costs about 0.8 to 1.3 ms per frame, mostly `PrePaint` and `UpdateLayoutTree`: `clip-path` and its interpolation run on the main thread. **This is over the plan's 1 ms,** so it is reported for the architect, and the unit doesn't change for it.

## Engines

CI's first run on the merged branch failed in Firefox and WebKit, and each row was read again in that engine locally, the file only:

- **LI-T3's annotation** reads a mean morph progress of 1.092 at the curve's peak in Chromium, Firefox and WebKit (run 46649751679): every engine extrapolates the `clip-path` past its target.
- **Firefox** reads the angle after 28 ticks as 0.000264°, and WebKit reads the first polygon with an error of 0.000003. The 28-tick row and the reduced-motion shape rows compare with a tolerance.
- **WebKit doesn't apply a changed media feature to a constructed stylesheet that no connected shadow root uses at the change.** A later adopter of the sheet keeps the old result, though `matchMedia` matches. Chromium and Firefox apply it. The reading: a shared sheet with an `@media (prefers-reduced-motion: reduce)` rule, adopted by a new host after each change and removed before the next, keeps the first result in WebKit and follows each change in the other two. The rows hit it because the setup empties the body between rows, so each reduced-motion row connects its indicator before it emulates. **For a page,** if an indicator was shown earlier on the page and none is on it when the user turns on reduced motion, an indicator that connects afterwards keeps every motion in Safari. With no indicator drawn since the page loaded, WebKit applies the change. Every material-x component's `@media` rules in an adopted sheet have the same exposure.
- **#401's property 3, the loading indicator's half:** two rows of `loading-indicator.browser.test.ts` each draw an indicator under one setting and remove it, turn reduced motion on, or off, while none is connected, then connect an indicator and read its animations: the rotation alone, or all four. Each row builds the sequence itself, so it doesn't depend on the rows before it. Both pass in Chromium and Firefox and are expected to fail in WebKit, with `#401` in their titles, run alone and in the whole file. Without the expected failure, WebKit reads all four after the setting was turned on and the rotation alone after it was turned off. Without the reduced-motion rule, the first row fails in Chromium. `loading-indicator.mdx` states the Safari limit beside its sentence on reduced motion.

## After the merge of `main` at `522937dab`

- **`RD-80`** (#386): `LoadingIndicatorLike` declares `contained` with `@attribute(Bool)` on its accessor, as the other trait modules now do.
- **`RD-86`** (#394): the spec file's three rows on the internal tokens no longer read them back through `resolveTokenContract`. The rotation's 4666 ms and the pulse's 1.04 are literals that the file states with their source, review date and reason. The curve is the motion table's `expressive.fast-spatial` entry. The ticks of the active-size rows are counted from the stated rotation. The rows that read a selected token keep `effective`.

## Open for the architect

The architect's dispositions at `0c4118387`: the WebKit behaviour is #401, `RD-84` property 2 no longer asks for the axe sentence, and the main-thread cost is the owner's Q5.

**Q5 is answered (a)** by the owner: the cost is accepted, to be tried on a real site later, and (b) or (c) reopen if it lags ([plan](loading-indicator-plan.md#q5--is-a-running-indicators-main-thread-cost-accepted)). The unit doesn't change.

- **The WebKit media-feature behaviour** above, proposed as a finding: it is the package's, not this unit's.

- **axe doesn't report an unnamed indicator.** `RD-84` property 2 asks the JSDoc and the component page to say that axe's `aria-progressbar-name` reports an indicator with no name. axe doesn't see a role set through `ElementInternals`, as `axe.browser.test.ts`'s header says, and its row for an unnamed indicator applies no rule. So the sentence would be false, and the JSDoc and the page leave it out.
- **The main thread's cost** above.
