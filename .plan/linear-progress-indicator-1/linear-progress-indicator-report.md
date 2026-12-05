# `mx-linear-progress-indicator` — report

**Input:** `material-x/linear-progress-indicator-1` at `78186d798`: the [plan](linear-progress-indicator-plan.md) and [`repo:RD-87`](../decisions/RD-87.md) pinned at `db8399899`, and the plan's addition in `78186d798` of the three documentation entries. **Governing records:** `RD-87`, `RD-84`, `RD-82`; #383. The owner answered Q1 (a).

**Outcome: the plan is implemented, and no stop condition was met.** The element, its trait, its core, its runtime module, its styles and tokens, its page and stories, and the plan's tests are on this branch. In Chromium, every row passes, and each witness fails its row. Firefox and WebKit are read from CI's `verify` run.

## What changed

**`packages/material-x/src/progress-indicator/`:**

- `progress-indicator-like.ts`: the trait `ProgressIndicatorLike`, with `value` and `max` (`Num`) and `wavy` (`Bool`).
- `ProgressIndicatorCore.ts`: `useProgressIndicatorCore`. It sets the role, and the three values while determinate. It sets the states `indeterminate`, `wavy` and `flat-wave`, and writes the clamped progress to `.indicator`'s style as `--_progress-indicator-progress`. The flat-wave thresholds, 0.1 and 0.95, are constants there, with Compose's name.
- `progress-indicator.runtime.ts`: registers the seven moving numbers: progress, amplitude, phase, and the four line ends.
- `styles/default/`: the shared token package of `md.comp.progress-indicator`. It holds the three colors and the motion that both shapes share, with Compose named on each: the spring's duration and `linear()`, the wavy 500 ms linear, the amplitude's 500 ms on standard and emphasized accelerate, and one wavelength per second. `spring.ts` generates the spring at build time.
- `styles/linear/`: the `.linear` token package, with the 1750 ms cycle and its easing. `main.styles.css` draws the indicator. `main.css.ts` generates the four line keyframes from Compose's table. `wave.ts` generates the wave's path.
- `linear-progress-indicator.ts`, `.tpl.html`, `.mdx` and `.stories.tsx`.

**Elsewhere:**

- `files.json`, `package.json`'s `files` and `exports`, `react.ts` and `preflight-restore.css` list the element.
- `tests/support/visual-contracts.node.ts` registers `progress-indicator` and `progress-indicator.linear`.
- `traits-baseline` lists the trait, and its snapshot gains the element.
- `axe.browser.test.ts` has rows for the element unnamed, named, determinate, and indeterminate and wavy.
- The three documentation entries that `78186d798` asks for: `.agents/docs/architecture.md`'s host box category, an `accessibility.md` section, and the README's component list.

**The drawing.** The host is a block and an inline-size container. Inside it, `.indicator` holds the numbers, and the parts inherit them:

- **The track:** three pieces, one per box: `.indicator::before` after line 1, `.track` between the lines, and `.indicator::after` before line 2. Each is clipped by `inset(… round)` to Compose's extent.
- **Each line:** a `.line` whose `svg` is clipped between the caps' centres. The line's `::before` and `::after` are its caps, translated onto the wave with `cos()`.
- **The stop indicator:** `.stop`.

Only `clip-path`, `translate`, `scale` and `opacity` change while it moves.

## What the plan didn't foresee

1. **The shared set's sizes are deprecated.** `md.comp.progress-indicator`'s thickness, stop size and space tokens carry a deprecation, and `RD-82` property 3 leaves them out. The sizes come from `.linear`'s current tokens, and the shared package selects only the colors. Its shape tokens render `full`, and the caps are round by construction, so they aren't selected either.
2. **The path's length.** The plan's path covers 3840px plus one wavelength at 40dp, and the 20dp wave is that path at half scale, which would cover only 1940px. The path is built with a wavelength of 20 units and a height of 1, so CSS scales it from the wavelength and amplitude tokens. It is 3880 units long, which covers 3840px at 20px and 7760px at 40px.
3. **The path is in the template as text.** A `.tpl.html` file is static, and nothing builds it. `wave.ts` generates the path, and `tests/progress-indicator/wave.node.test.ts` fails when the template's two paths aren't the generator's output. The path uses relative commands, so every wavelength reads the same: 13.6 KB raw, 202 B in Brotli on its own.
4. **The production build renames a private name in JavaScript only when it is a whole quoted string.** The runtime module lists the seven names as literals, which the build renames to what the CSS uses. A name built from a template string kept its source name, so production would have registered names that no rule uses. The built output was read: the runtime registers `--mx-gy` to `--mx-hj`, the core sets `--mx-gy`, and the keyframes animate the same names.
5. **The box's width in wavelengths isn't registered.** It doesn't move. Each cap computes `tan(atan2(x, wavelength))` where it is needed.
6. **The line table is constants in `main.css.ts`, not appended tokens.** A keyframe's offset can't read a custom property. The cycle and its easing are tokens, and the keyframes hold each end at 0 and 1 outside its run, so only the run takes the animation's easing. The offsets aren't rounded: at a rounded 71.429%, the tail of line 1 hadn't reached 1 at 1250 ms, and Compose's line had already gone.
7. **Paint order.** The track piece after line 1 is `::before`, so the stop indicator, a later sibling, paints over it.
8. **The wavy stop indicator** shrinks to `min(size, (1 − progress) × width)`, as the progress research's prototype does, and it shrinks toward the end. Compose's exact rule wasn't read.
9. **The spring.** It settles within 1/1000 at 1306 ms. The easing has 36 stops, each line within 1/1000 of the spring.
10. **The surface.** The `max` property returns `null` when the attribute is absent, as every attribute-backed number here does, and the core reads it as 1. `ariaValueNow` is the `value` as given, unclamped, as `RD-87` property 2 says.
11. **Forced colours.** The rule sets `forced-color-adjust: none` on `.indicator` and names the system colors, so the SVG stroke isn't left to the engine's forcing.
12. **`preflight-restore.css`** lists the element, which the plan doesn't name.
13. **The documentation entries collided with #407,** which added the loading indicator's entries on the same lines of `architecture.md` and the README, and next to the same heading of `accessibility.md`. The merge of `main` at `76d414a5d` keeps both: the loading indicator's section, then this one.

## Verification

All in Chromium, Playwright's build, on this branch:

- `tests/progress-indicator/`: behaviour, 44 rows; accessibility, 7; the visual contract, 27; and the node test of the template, 1. All pass.
- `axe`, `traits-baseline`, `package-entries`, `manifest-exports` and `preflight-restore` pass. The `traits-baseline` snapshot was updated, and it gains only the element and the trait's column.
- The material-x suite in Chromium: [`checks/material-x-chromium.txt`](checks/material-x-chromium.txt).
- `fmt`, `lint-fix`, `fmt` and `lint` are clean on every changed file. `typecheck` is clean.
- The visual row renders the 14 frames. The owner records its baseline (`RD-13`), so no baseline is committed.

**Witnesses** ([`checks/witnesses.txt`](checks/witnesses.txt), with [`checks/witness.sh`](checks/witness.sh)). Each mutation fails its rows:

| Row | Mutation | Rows that fail |
| --- | --- | --- |
| LP-T1 | the progress ignores `max` | max of 2, max of 200 |
| LP-T2 | linear timing | 250, 650, 900 ms |
| LP-T2 | a 1800 ms cycle | 650, 900, 1000, 1250, 1500 ms |
| LP-T3 | a 2000 ms travel | after 1000 ms, after 250 ms, 20px indeterminate |
| LP-T4 | standard for both changes | the flattening |
| LP-T5 | the travel left running | after a change to 0.05, and to 0.97 |
| LP-T6 | no reduced-motion rule | the instant change, the still wave, and LP-T7's two rows |
| LP-T7 | no `transition: none` under reduced motion | the #401 row, once it has a value |
| LP-T8 | no mirroring | right to left |
| LP-T10 | the wavy shape takes the flat spring | the wavy row |
| LP-T10 | `ease` for both shapes | both rows |
| a11y | the value left set when `value` is removed | the removal row |

**LP-T7, #401:** two rows, as the [ruling on `LP-D5`](linear-progress-indicator-plan.md#ruling-on-lp-d5-the-limit-is-the-indeterminate-indicators) says. Each removes the indicators already connected, draws one like it and removes it, turns reduced motion on, and connects a new one. The indeterminate row, `itFailsInWebKit` and named #401, asserts that only the lines run: `head1`, `head2`, `tail1` and `tail2`, with no `phase`. It then sets `value` to 0.5, waits two frames, and asserts that no CSS animation or transition runs, as the [amendment](linear-progress-indicator-plan.md#amendment-to-the-ruling-the-indicator-first-drawn-indeterminate) asks. The determinate row is plain and asserts that no animation runs. Both pass in Chromium, the indeterminate one is an expected fail in WebKit and the determinate one passes there, and both fail under LP-T6's mutation, read again after the ruling. With only the reduced-motion rule's `transition: none` removed, the indeterminate row fails on its second assertion in Chromium.

## #401, after the ruling on `LP-D5`

**Dated 2026-12-01 by the implementer,** on the [ruling](linear-progress-indicator-plan.md#ruling-on-lp-d5-the-limit-is-the-indeterminate-indicators) at `ac9bc933c` and its [amendment](linear-progress-indicator-plan.md#amendment-to-the-ruling-the-indicator-first-drawn-indeterminate) at `7b9b2e6d6`, relayed by the coordinator. On `a2e3dbfa6`, `verify` failed in WebKit because the #401 row, built from determinate indicators, passed.

- **The probe** that the ruling read is committed: [`probes/r401.txt`](probes/r401.txt) and its source, [`probes/r401.browser.test.ts.txt`](probes/r401.browser.test.ts.txt).
- **The rows** are LP-T7's two, above: `99ce17877` for the ruling, and the next commit for the amendment's value step. Locally, the file passes in Chromium, 44 rows, and in WebKit, 43 rows and one expected fail, the indeterminate row.
- **The component page and the `accessibility.md` entry** carry the amendment's sentence: the indicators added afterwards without a value keep the motion from before the change, also once they are given one.
- **`main` at `76d414a5d` is merged** as `56be782f3`, with the three documentation conflicts of item 13. `verify` 46702987697 there failed only on Chromium's visual row, which has no baseline until #411 records it. Firefox and WebKit passed.

## The feature proof's findings

**Dated 2026-12-02 by the implementer,** on the [feature proof](reviews/feature-proof-claude.md) at `c58054242`, relayed by the coordinator. The rows are in `1937e9361`, formatted in `e37f74ec1`. [`remediation.mutations.ts`](remediation.mutations.ts) states the review's three doubted mutations, each expected to fail the rows below. [`checks/remediation-mutations.md`](checks/remediation-mutations.md) is the `@ydinjs/mutator` run at `1937e9361` in Chromium, Firefox and WebKit. Every outcome is as expected in each engine, and no mutation differs between engines.

- **proof-1 (B), a flat indicator's change of value under reduced motion.** A new row in _reduced motion_, _should change a flat indicator's value at once_, draws a flat indicator at 0.2 under `prefers-reduced-motion: reduce`, sets 0.5, and expects no CSS transition. It is the wavy instant-change row's counterpart, because the flat shape's transition is declared on `.indicator` and the wavy one's on the wavy state. The indicator is determinate when it is first drawn, so #401's stale WebKit case, which concerns an indicator first drawn indeterminate, doesn't apply, and the row passes in WebKit. With `.indicator` removed from the reduced-motion rule, it fails in the three engines.
- **proof-2 (B), the clamp.** At rest the drawing keeps each end within the box and hides an empty line, so an unclamped progress draws the same. The rows _should draw the clamped progress for a value over max_ and _… for a value under 0_ now read the change instead. Each draws a rendered flat indicator at 0, or at 1, sets 2, or −1, and reads the line 200 ms into the spring. The clamped head is at `spring(200)`, 0.41, or at `1 − spring(200)`, 0.59. Without the clamp it would be at 0.83 and 0.17. The two `max` cases keep their rest reading. With `value / max` unclamped, both rows fail in the three engines.
- **proof-3 (C), the wavy stop indicator's shrink.** A new visual-contract row in _drawn sizes_ draws a wavy indicator at 0.99. It reads the stop indicator's box, and expects its right edge at the host's and its width and height at `min(stop-indicator.size, (1 − progress) × width)`: the rule of item 8, with the size from tproc. Pixels can't see the shrink, because the line's cap covers that distance in the same colour, so the row reads the `DOMRect`. With the wavy stop rule's selector broken, the row fails in the three engines.

Unmutated, the two changed files pass in Chromium (73 rows) and Firefox (73), and in WebKit 70 rows pass, 2 are skipped, and the #401 row fails as expected. `fmt`, `lint-fix`, `fmt` and `lint` are clean on both test files, and `typecheck` passes. `remediation.mutations.ts` is formatted. `oxlint` finds no file to lint under `.plan/`.

## Main-thread cost (`LP-D7`)

[`checks/main-thread.mjs`](checks/main-thread.mjs) is the loading indicator's probe, with one wavy indeterminate indicator 240px wide. Five runs in headless Chromium 158 are in [`checks/main-thread.txt`](checks/main-thread.txt). With the indicator, the main thread takes 1.54 to 1.87 ms per frame, and the control takes 0.24 to 0.29 ms. That is under the 2 ms that Q5 (a) accepts for this unit.

- **Most of it is style:** `UpdateLayoutTree` takes 260 to 320 ms of the 5 s, because every frame recomputes the registered numbers and what depends on them.
- **A `Layout` event of about 0.07 ms per frame** appears only with the wave. A flat indeterminate indicator, run twice, has none, at 1.37 and 1.40 ms per frame. The wave's moving `translate` and `scale` on the SVG path are what Chromium lays out. The plan chose those properties for the wave, and no box's geometry changes.
- **At rest,** LP-T5 reads no running animation in a flat determinate indicator, nor in a wavy one at 0.05 or 0.97.

## Size

`size-limit` in Brotli, with the `complete` base read from the same build without the new entry ([`checks/size-head.json`](checks/size-head.json), [`checks/size-base.json`](checks/size-base.json)). No row has a limit before the first release (`RD-24`).

| Row                                            | Base  | Head  | Change |
| ---------------------------------------------- | ----- | ----- | ------ |
| `progress-indicator/linear-progress-indicator` | —     | 2671  | new    |
| `complete`                                     | 33068 | 34631 | +1563  |

No other row changes: no other entry imports the new modules. The entry is within the plan's estimate of 2.5 to 3.5 KB, and under its 5 KB stop.

What takes the bytes, read module by module from the built files in Brotli: the stylesheet 1550 B, the element's module 1032 B, the core 782 B, the trait 227 B, the template 202 B and the runtime module 164 B. Those figures don't add up to the row's. Each module is compressed alone, and the built files keep their comments, such as the element's JSDoc, which the row's minified bundle drops. They rank the modules, and the stylesheet is the largest.

## Not done here

- **The status sentences** of `RD-87` and `RD-84` name the pull request, in a commit after it opens.
- Firefox, WebKit and Safari locally, and a screen reader.
