# `mx-circular-progress-indicator` — report

**Input:** `material-x/circular-progress-indicator-1`: the [plan](circular-progress-indicator-plan.md) and [`repo:RD-88`](../decisions/RD-88.md) pinned at `9aac526ff`, the [ruling on `CP-D5`](circular-progress-indicator-plan.md#ruling-on-cp-d5-the-limit-is-the-indicator-first-drawn-indeterminate) at `6af69535c`, #401 r4, and the plan's documentation entries in `6e4f819ec`. `main` with #383's implementation (#410) is merged as `3b8a78fad`. **Governing records:** `RD-88`, `RD-87`, `RD-84`, `RD-82`; #384. The owner answered Q1 (a).

**Outcome: the plan is implemented, and no stop condition was met.** The element, its styles, tokens, geometry and runtime module, its page and stories, and the plan's tests are on this branch. In Chromium every row passes, and each witness fails its row. WebKit was run for the behaviour file, because CP-T6 and CP-T7 have a WebKit condition. Firefox and WebKit are otherwise read from CI's `verify` run.

## What changed

**`packages/material-x/src/progress-indicator/`:**

- `circular-progress-indicator.ts`, `.tpl.html`, `.mdx` and `.stories.tsx`. The element takes #383's trait and core. The script it adds begins the arc's `<animate>` toward the wave or the ring when the wave's state changes (`CP-D4`).
- `circular-progress-indicator.runtime.ts` registers `--_progress-indicator-arc-head`, the indeterminate arc's length.
- `styles/circular/tokens.ts`: the non-deprecated tokens of `md.comp.progress-indicator.circular`, and `retreat`'s cycle, easing, rotation and spin, appended with MDC-Android's constants named.
- `styles/circular/main.styles.css` draws the indicator. `main.css.ts` generates the spins' keyframes from MDC-Android's table, the head's keyframes from `END_FRACTION_RANGE` with literal numbers, and the wave's travel from the crest count.
- `styles/circular/wave.ts` generates the ring and the wave as paths of 126 lines in the 48 box.
- `progress-indicator.runtime.ts` now registers the progress and the phase only, which both elements use. `linear-progress-indicator.runtime.ts` registers the linear indicator's own five numbers, and `linear-progress-indicator.ts` imports it.

**Elsewhere:**

- `files.json`, `package.json`'s `exports`, `react.ts` and `preflight-restore.css` list the element.
- `tests/support/visual-contracts.node.ts` registers `progress-indicator.circular`.
- `traits-baseline`'s snapshot gains the element, and nothing else.
- `axe.browser.test.ts` has rows for the element unnamed, named, determinate, and indeterminate and wavy.
- The three documentation entries that `6e4f819ec` asks for: `.agents/docs/architecture.md`'s host box category, an `accessibility.md` section after the linear indicator's, and the README's component list, which keeps #416's order.

**The drawing.** The host is an inline-block square of `circular.size`, or `.with-wave.size` with `wavy`. Its SVG fills it, with a `viewBox` of 48. Inside it:

- **The paths** are drawn on the 22dp circle of the 48dp box, each with `pathLength="100"`, so the arc and the track are dashes as shares of the circle, clockwise from 12 o'clock.
- **The scaling.** `g` scales the paths' circle to the stroke's centre of the host's box, and the strokes take the inverse factor, so the token's thickness is drawn at the token size, and the whole drawing scales with a larger box (`RD-88` property 2).
- **The gap** is `(gap + thickness) / (π × (box − thickness))` of the circle on the stroke's centre. The track's dash runs from `arc + min(arc, gap)` for `1 − arc − 2 × min(arc, gap)`. An empty dash is hidden with `opacity`, so its round caps don't draw a dot.
- **Indeterminate:** `.indicator` turns 1080° linearly per 6000 ms, and its arc's length runs 0.1 → 0.87 → 0.1 on standard. `g` runs the four 90° spins of 500 ms on standard at 0, 1500, 3000 and 4500 ms. The flat track is hidden. The wavy track keeps its gaps.
- **The wave** travels by rotating the arc's path back by `phase / 9` of a turn and moving its dash forward along the path by the same share, so the crests turn and the arc stays (`CP-D3`).
- **Reduced motion:** the value's transition and the travel are off, and the spins stop. The rotation and the arc's growth stay. The element reads `matchMedia` for the wave's change, and gives it 1 ms.

## What the plan didn't foresee

1. **The track is the ring path, not an arc command.** With a circle drawn by two `A` commands, Chromium's path length is about 0.5% off the cubic ring's, and the track's dash landed 2° from the arc's. Both paths are now the ring that `wave.ts` generates at amplitude 0, and the arc's two `<animate>` go between that ring and the wave.
2. **Three cubics per crest, with tuned handles.** _Replaced by 126 lines in the remediation, below._ Two cubics per crest stay 0.105dp from the cosine, and three plain Hermite cubics 0.079dp. Three cubics with handles scaled by 1.1, 1.13 and 1.1 stay within 0.0085dp. The ring uses the same 27 cubics with Hermite handles. `tests/progress-indicator/circular-template.node.test.ts` checks both paths within 0.05dp, and that the template's `d`, `to`, `viewBox`, `keySplines` and `dur` are the generator's and the tokens'.
3. **The template is static.** `wave.ts` and the motion tokens generated it once, as #383's wave did, and the node test fails when they disagree.
4. **The runtime module is split.** #383's module registered all seven numbers, five of them the linear indicator's. The shared module now registers the progress and the phase, which the plan names as #383's shared part, and each element registers its own. No exported name changes, and nothing outside the folder imports these modules.
5. **The `<animate>` duration under reduced motion is set by the script on each change,** because SMIL doesn't read the media query. `getSimpleDuration()` reads it in the spec row after a real change of the wave.
6. **`preflight-restore.css`** lists the element, which the plan doesn't name; its node test requires it.

## Verification

All in Chromium, Playwright's build, on this branch, unless named:

- `tests/progress-indicator/`: behaviour 45 rows, accessibility 7, the visual contract 28, and the template's node rows 7, with the linear indicator's files. 168 rows pass.
- **WebKit, the behaviour and accessibility files,** from the mutator's unmutated run: 50 rows pass, the #401 row fails as expected (`CP-T7`), and the two CDP rows are skipped.
- `axe` (93 rows), `traits-baseline`, `package-entries`, `manifest-exports` and `preflight-restore` pass. The node project, 85 rows, passes.
- The material-x suite in Chromium, 76 files: 3666 rows pass, 2 fail as expected, and 2 are skipped ([`checks/material-x-chromium.txt`](checks/material-x-chromium.txt)).
- `fmt`, `lint-fix`, `fmt` and `lint` are clean on every changed file. `typecheck` is clean.
- The visual row renders its frames. The owner records its baseline (`RD-13`), so no baseline is committed, and the pull request carries `record-baselines`.

**Witnesses.** [`witnesses.mutations.ts`](witnesses.mutations.ts) states each witness of _Tests by layer_ as a mutation, with the rows it must fail. [`checks/witnesses.md`](checks/witnesses.md) is the `@ydinjs/mutator` run at `13c415e82`: 17 mutations in Chromium, and the sheet-read one in WebKit, the one engine whose sheet keeps #401's stale result. Every outcome is as expected. Unmutated, the behaviour and accessibility files pass in Chromium (52 rows) and WebKit (50 rows, the two CDP rows skipped).

| Row | Mutation | Rows that fail |
| --- | --- | --- |
| CP-T1 | the box ignores `wavy` | the wavy box, and the wavy drawing's rows |
| CP-T2 | spins of 300 ms linear | 250 ms |
| CP-T2 | the head on `linear` | 250, 500, 1500 and 4500 ms, and the rotation alone at 500, 1500 and 4000 ms |
| CP-T3 | a 2000 ms travel | after 250 ms, after 1000 ms, and the arc's ends after 250 ms |
| CP-T3 | no dash shift in the travel | the arc's ends after 250 ms |
| CP-T4 | standard for both changes | the flattening |
| CP-T4 | a change back with a `from` | the change back |
| CP-T5 | the travel left running in a flat wave | after a change to 0.05, and to 0.97 |
| CP-T5 | a grow begun on the first drawing | the first frame, and the rows that read a wave just drawn |
| CP-T6 | no reduced-motion rule | the instant changes, the still wave, the rotation alone, and CP-T7's rows |
| CP-T6 | the spins kept under reduced motion | the rotation alone, and CP-T7's indeterminate row |
| CP-T6 | the wave's change left at 500 ms under reduced motion | the instant wave, and the row after #401's sequence |
| CP-T6, WebKit | the wave's duration read from the sheet | the row after #401's sequence |
| CP-T8 | a mirroring rule | right to left |
| CP-T10 | #383's 500 ms linear spec in the wavy shape | the wavy row, and the instant wave and CP-T7's indeterminate row, whose wavy transition the rule replaces under reduced motion |
| CP-T10 | `ease` for both shapes | both rows |
| CP-T11 | a transparent track | the wavy track's gaps |
| a11y | the value left set when `value` is removed | the removal row |

The first run named a witness that missed: a grow begun at connection, with the path's base `d` still set to the wave before it, animates from the wave to the wave. The witness now also removes the base `d`, as the plan's _a grow begun on the first drawing_ means, and its row fails.

## Main-thread cost (`CP-D7`)

[`checks/main-thread.mjs`](checks/main-thread.mjs) is the linear unit's probe, with one wavy indeterminate circular indicator at its 48px. Five runs in headless Chromium 158 are in [`checks/main-thread.txt`](checks/main-thread.txt), with a sixth because one run's page crashed during its trace. With the indicator, the main thread takes 1.46 to 1.90 ms per frame, and the control takes 0.33 to 0.40 ms. That is under the 2 ms of the stopping boundary. `UpdateLayoutTree` takes most of it, 210 to 265 ms of the 5 s.

## Size

`size-limit` in Brotli, with the `complete` base read from the same build without the new entry in `files.json` ([`checks/size-head.json`](checks/size-head.json), [`checks/size-base.json`](checks/size-base.json)). No row has a limit before the first release (`RD-24`).

| Row                                              | Base  | Head  | Change |
| ------------------------------------------------ | ----- | ----- | ------ |
| `progress-indicator/circular-progress-indicator` | —     | 3200  | new    |
| `progress-indicator/linear-progress-indicator`   | 2677  | 2677  | 0      |
| `complete`                                       | 34781 | 36317 | +1536  |

The entry is within the plan's estimate of 2.5 to 4 KB, and under its 5 KB stop. `complete` grows by less than the entry, because the trait, the core and the shared runtime module are already there.

What takes the bytes, module by module from the built files, each compressed alone: the element's module 1415 B, the stylesheet 1167 B, the template 969 B, the core 782 B, the trait 227 B, and the two runtime modules 151 B and 134 B. **The two paths** are 896 and 905 characters. Alone they are 379 B and 386 B in Brotli, 661 B together; in the template, which holds the ring three times, they take most of its 969 B.

## Not done here

- Firefox locally, Safari, and a screen reader.

## Remediation of the feature proof (#430 proof-1, proof-2, proof-4)

**Input:** the [feature proof](reviews/feature-proof-claude.md) at `1ad731451`, and #401 r5. proof-3 is the architect's, and #401 r5 now carries it.

**Outcome: the three findings are repaired, each with rows that fail without the repair in the engines where the finding showed.** The behaviour, accessibility and visual-contract files pass in Chromium, Firefox and WebKit. None of the repairs touches reduced motion, so #401 r5's page sentence, its WebKit expected-fail row and its `itFailsInWebKit` are unchanged; the row still fails as expected in WebKit.

### What changed

1. **proof-1, `7735c798e`.** `main.css.ts` generates the `arc-head` keyframes with the literal 0.1 and 0.87 of `END_FRACTION_RANGE`, as the linear indicator's are. Firefox animates a registered number discretely between keyframes that give it a `var()`. The two head tokens, which only those keyframes read, are gone.
2. **proof-2, `308876f5a`.** Until the element connects, `update` sets the arc's `d` itself, and begins no `<animate>`. An element upgraded in the document runs its constructor and its attributes' callbacks while connected, and the shrink that the constructor began ranked over the grow that the connection began at the same SVG time. The element now tracks its connection with `connected` and `disconnected`, not `isConnected`. New behaviour rows insert a wavy indicator at 0.5 and a wavy indeterminate one with `innerHTML`, and parse them in an iframe's page before the module loads (`circle.ts` gains `indicatorMarkup`, and `read` takes the iframe as the frame).
3. **proof-4, `c599893e7`.** The ring and the wave are 126 lines each, 14 per crest, relative to one another, in place of 27 cubics. The track is the same ring.
   - **Cause, read** ([`checks/remediation-readings.txt`](checks/remediation-readings.txt), [probe](probes/proof-4-dash-ends.browser.test.ts.txt)): a dash on the cubic wave ends past where the same path cut at that share ends, by up to 1.75° at 40 to 96px, in each engine, with or without `pathLength`. That is the walk along the flattened curve, whose tolerance is in device pixels. Chromium also measures `pathLength` at another tolerance, so at 96 and 480px its dash ends before the cut path's, by 0.75° and 0.5° at a third, and the review read its whole arc 2–3° behind at 480px. On lines, the dash ends where the cut path ends, in each engine at each size.
   - **The plan's "cubics rather than points, by bytes".** `CP-D4` leaves the commands to the implementer by bytes. 14 points per crest are the fewest within 0.05dp of the cosine after rounding (0.0486dp; 13 reach 0.057dp), and the relative lines compress to 922 B against the cubic template's 910 B. The architect may want to note it against `CP-D4`'s wording.
   - **New spec rows** read the wavy arc's two caps at progress 0.5 against their geometry, `asin(thickness / 2 / radius)` past the trough at 6 o'clock and before the crest at 12, at the tokenized size and at 480px, within the angle of the anti-aliasing tolerance plus the rays' step. The gap row at the token size had a 1.41dp tolerance, too coarse to see Chromium's shift at 480px.
   - The review's gap probe now reads the same in the three engines at 48 and 480px: the arc ends at 186° and starts at −5.25°, against 186.1° and −5.2°, and the track starts at 195.5° and 195.75°, against 195.6°.
4. **Records.** [`remediation.mutations.ts`](remediation.mutations.ts) witnesses the three repairs. In [`witnesses.mutations.ts`](witnesses.mutations.ts), CP-T4's `from` is the wave as the template now carries it, so the witness still names a path that the ring interpolates with.

### Verification

- **The review's mutations, in the three engines** ([`checks/witnesses-mutations-remediation.md`](checks/witnesses-mutations-remediation.md), at `e56f187c8`): all 18 are as expected in each engine. CP-T2's two witnesses and CP-T6's spins witness now fail their rows in Firefox, 1, 7 and 4 rows. The tool marks four as differing between engines, all in WebKit: the #401 row is an expected fail there, so it doesn't count as a failure under CP-T6's two and CP-T10's first, and CP-T5's also fails _a change back from the current wave_ in WebKit.
- **The remediation's mutations** ([`checks/remediation-mutations.md`](checks/remediation-mutations.md), at `a0612c80b`), each as expected:

| Finding | Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- | --- |
| proof-1 | the head's keyframes give `var()` | survives | `retreat`'s 7 rows off its keyframes | survives |
| proof-2 | the path takes the shape only while disconnected | the 4 upgrade rows | the 4 upgrade rows | not run |
| proof-4 | the ring and the wave as the 27 cubics | the arc's two ends at 480px | the wavy gap, and the arc's end at the token size | the wavy gap, and the arc's end at the token size |

- **proof-2 in WebKit:** without the repair, the `innerHTML` rows passed in each run, and the parsed rows failed in some runs and not others (0, 1 or 2 of them in five runs). So the mutation runs in Chromium and Firefox, where it fails all four rows each time, and WebKit's rows only show that the repaired element keeps its wave there.
- **Suites:** the material-x suite in Chromium, 76 files: 3674 rows pass, 2 fail as expected and 2 are skipped ([`checks/material-x-chromium-remediation.txt`](checks/material-x-chromium-remediation.txt)). `typecheck` is clean, and `fmt` and `lint` are clean on the changed files.
- **Size** ([`checks/size-remediation.json`](checks/size-remediation.json), at `c599893e7`, Brotli): the circular entry 3200 → 3247 B, under its 5 KB stop; `complete` 36317 → 36288 B. The other entries move by −21 to +16 B: the two head tokens are gone, so `collect-props.ts`'s package-wide short names shift.
- **`CP-D7`** ([`checks/main-thread-remediation.txt`](checks/main-thread-remediation.txt)): `checks/main-thread.mjs`, whose indicator is in the page's markup before the module, now draws the wave. Five runs read 1.60 to 1.82 ms per frame, against 0.30 to 0.35 ms for the control, under the 2 ms stop.

## The flat indeterminate track (#431's baselines, `baselines-431-1`)

On the plan's [ruling on the flat indeterminate track](circular-progress-indicator-plan.md#ruling-on-the-flat-indeterminate-track) and `RD-88`'s amendment of 2026-12-02, from the [review](reviews/baselines-431-claude.md). The code doesn't change.

- **`circular-progress-indicator.mdx`:**
  - _Anatomy_ says that a flat indicator without `value` draws no track.
  - _Theming_ says that the track's override changes nothing on that indicator.
  - _Forced colors_ draws the track in `GrayText` where one is drawn.
  - The deltas say that Compose's flat indeterminate track is transparent by default and a caller can colour it, and that the override draws none here.
- **The JSDoc's `@cssprop --md-progress-indicator-track-color`** says that a flat indicator without `value` draws no track.
- **`CP-T11`'s two new rows,** in the behaviour file:
  - _should draw no track in --md-progress-indicator-track-color while flat_ sets the override to a colour of its own;
  - _should draw no track in GrayText while flat under forced colors_ runs in Chromium and Firefox.
  - Both count the points of the flat track's circle that the indicator paints in that colour, with `countPainted` in `circle.ts`.
- **Witness,** [`track-ruling.mutations.ts`](track-ruling.mutations.ts), run with `@ydinjs/mutator` in Chromium at `55aec6ff1` ([summary](checks/track-ruling-mutations.md)):
  - a flat indeterminate track drawn in the override, as a Compose caller's `trackColor` draws it, fails the override's row and _should draw no track while flat_;
  - the `display: none` rule held back under forced colours fails the forced-colours row alone.
  - Unmutated, the behaviour file's 51 rows pass in Chromium. The spec and accessibility files pass 39 rows there.
