# `mx-circular-progress-indicator` (#384, #430) — feature proof

**Files were read at:** `35f905594` (`material-x/circular-progress-indicator-1`, in slot c, clean), the head of #430. The last commit before it that changed more than records is `cbbd860f6`: `13c415e82`, `b64882a17` and `35f905594` change only `.plan/`. **Diff reviewed:** `main...35f905594`.

**Governing records:**

- #384, the third unit of the epic #368, and the pull request #430.
- The [plan](../circular-progress-indicator-plan.md), `CP-D1` to `CP-D7` and _Tests by layer_, with the ruling on `CP-D5`.
- [`repo:RD-88`](../../decisions/RD-88.md), with the owner's Q1 (a) in property 4; [`RD-87`](../../decisions/RD-87.md) and [`RD-84`](../../decisions/RD-84.md) as they apply to this element; `RD-82` properties 7 and 10.
- #401 r4, read with `node .scripts/finding.ts 401 r4`. It is also the current revision.
- The implementer's [report](../circular-progress-indicator-report.md), [witnesses](../checks/witnesses.md) and [mutation file](../witnesses.mutations.ts), whose claims I checked.

**Lens:** feature proof. Each claim below is my own reading, or a run saved in [`checks/feature-proof-checks.txt`](checks/feature-proof-checks.txt) (§1 to §10), with the mutation summaries in [`checks/feature-proof-mutations.md`](checks/feature-proof-mutations.md) and the probes in [`probes/`](probes/). I repaired nothing and amended no record. The tool ran each mutation in a worktree of its own. Each probe was copied into the package, run, and removed, and the tree is clean apart from this review.

**Verdict: not accepted. Two required properties fail in shipped engines, and no row in the gate sees the second one.**

- **proof-1 (A), for the implementer:** in Firefox, the indeterminate arc doesn't grow and shrink. Its length jumps between 10% and 87% of the circle. Seven behaviour rows fail in Firefox with no mutation, and three of the implementer's witnesses are void there.
- **proof-2 (A), for the implementer:** in Chromium and Firefox, an indicator whose constructor runs while it is connected loses its wave within 500 ms and keeps a plain arc. That covers markup parsed before the module loads, and `innerHTML`. It affects a wavy determinate indicator between 0.1 and 0.95, and a wavy indeterminate one. WebKit keeps the wave. Every row creates its indicator with `createElement`, so none sees it.
- **proof-3 (B), for the architect:** #401 r4 doesn't name this element. `CP-D5` asks the architect to amend #401's property 3, before this review, to name this page's Safari sentence and the WebKit expected-fail row. The amendment hasn't been made.
- **What holds:** every other property of `CP-D1` to `CP-D7`, `RD-88`, and `RD-84` for this element that I read holds in Chromium and WebKit. In Firefox it holds apart from proof-1. In each engine it holds apart from proof-2 for an upgraded indicator. Each of the implementer's 18 mutations fails its rows in Chromium and WebKit at `35f905594`. The size and the main-thread cost are under their stops.
- **CI:** `verify` 46890020512 on `35f905594` is **pending**. Its `system-deps (webkit)` job was still running at 13:40 UTC (§2). Its `firefox` job is expected to fail proof-1's seven rows, because proof-1 is a deterministic engine difference.

## Scope

**Covered:**

- The source under `src/progress-indicator/`: the element, its template, its runtime module, its styles, tokens and generator; the split of `progress-indicator.runtime.ts`; and the registrations in `files.json`, `package.json`, `react.ts`, `preflight-restore.css` and the visual-contract registry. Also the component page, the JSDoc, the story names, the entries in `architecture.md`, `accessibility.md` and the README, and the status sentences of `RD-88` and `RD-84`. Each was read against `CP-D1` to `CP-D7`, `RD-88`, `RD-84` and #401 r4.
- The affected files, unmutated, in Chromium locally (§1): `tests/progress-indicator/` (the circular and linear files, whose runtime module changed), `axe.browser.test.ts`, `traits-baseline.browser.test.ts`, `preflight-restore.browser.test.ts` and `.node.test.ts`, `package-entries.node.test.ts` and `manifest-exports.node.test.ts`. 14 files, 322 rows, all pass.
- The implementer's 18 mutations in the three engines, one engine at a time, with `@ydinjs/mutator` (§3). They are the witnesses of every required property, and most of their mechanisms are animation and timing, which engines implement differently, so I repeated all of them.
- Five probes, in the engines their questions are about (§4 to §6), and one page probe in Chromium (§6c).
- Size (§7), main-thread cost (§8), the template's paths against the cosine (§9), and the wave's arc length against its angle (§10).

**Not covered:**

- Firefox and WebKit from CI: pending, §2.
- The whole material-x suite in Chromium. The rule asks for the affected files, and the implementer's record has the suite ([`checks/material-x-chromium.txt`](../checks/material-x-chromium.txt)).
- The visual row: it is CI's, and it has no baseline yet (`record-baselines` ran as `baselines` on `b64882a17`, the previous head).
- Format, lint and typecheck: CI's `static` job passed on `35f905594`.
- The `complete` base of the size: read from the implementer's `size-base.json`, not measured again.
- Safari, a real change of the system setting, and a screen reader.

**Conditions of the runs:** §1 ran with nothing else on the machine. From about 13:33 UTC, two other sessions (slots e and g) ran browser tests at the same time as my Firefox and WebKit mutation legs, §4 to §6 and §8. No conclusion here depends on timing: proof-1's cause reads the same values at fixed `currentTime`s, proof-2 reads the same result in each of eight runs per engine, and §8 can only overstate the cost.

## Findings

### proof-1 (A) — In Firefox, the indeterminate arc jumps between 10% and 87% instead of growing and shrinking

- **What happens:** in Firefox, `--_progress-indicator-arc-head` doesn't interpolate. It holds 0.1 until halfway between two keyframes, then 0.87, then 0.1 again. The arc is 10% of the circle from 0 to 750 ms, 87% from 750 to 2250 ms, and so on, instead of moving on standard between them. The rotation and the spins are correct (§4: at 250 ms, `rotate` 45deg and `g`'s 79.005deg in both engines). Chromium reads 0.1766 at 250 ms, and Firefox reads 0.1.
- **Cause, read:** the `arc-head` keyframes give the registered `<number>` its values as `var(--_indeterminate-head-start)` and `var(--_indeterminate-head-end)` (`main.styles.css:163`–`172`). In Firefox, a registered `<number>` whose keyframe values are `var()` references animates discretely. The same keyframes written as literal numbers interpolate. Chromium and WebKit interpolate both (§5). The linear indicator's keyframes are generated with literal numbers (`styles/linear/main.css.ts`), and its rows pass in Firefox.
- **Why it is a problem:** `RD-88` property 3 and `RD-82` property 7 require `retreat`'s head to run from 10% to 87% and back on standard. `RD-88` property 7 keeps that growth under reduced motion as the one sign of activity. In Firefox the indicator shows a blinking arc instead, under both settings.
- **Evidence:**
  - The unmutated pass of the behaviour file in Firefox (§3): `should draw retreat's arc at` 250, 500, 1500 and 4500 ms, and `should draw the arc at the rotation alone at` 500, 1500 and 4000 ms, fail. The rows at 0 and 3000 ms, which sit on keyframes, pass. The same rows pass in Chromium and WebKit.
  - So the mutations `CP-T2: spins of 300 ms linear`, `CP-T2: the head on linear` and `CP-T6: the spins kept under reduced motion` are void in Firefox: their rows already fail. `CP-T2` and the indeterminate half of `CP-T6` have no working witness in Firefox.
  - The implementer's report ran Chromium, and WebKit for the behaviour and accessibility files, and left Firefox to CI. CI's run on this head is pending.
- **Required property:** in Chromium, Firefox and WebKit, the indeterminate arc's head is at `retreat`'s share at each of `CP-T2`'s times, under both settings, and `CP-T2`'s and `CP-T6`'s witnesses fail their rows in each engine.

### proof-2 (A) — An indicator upgraded while connected loses its wave in Chromium and Firefox

- **What happens:** a wavy indicator at 0.5, inserted with `innerHTML`, draws its wave in its first frame. Its troughs then rise over 500 ms, on emphasized accelerate, to the ring, and stay there. After 700 ms its troughs are at 22dp, not 18.8dp, in each of eight runs in Chromium and in Firefox. WebKit keeps 18.8dp (§6a). A wavy indeterminate indicator inserted the same way draws a plain arc in Chromium and Firefox and the wave in WebKit (§6b). In a real page whose markup holds the indicator before its module loads, Chromium draws a plain arc where the same indicator created with `createElement` draws the wave (§6c, with both images).
- **Cause, read:** when an element is upgraded, its constructor runs while it is already connected, before its attributes reach the core. The constructor's `update(false)` (`circular-progress-indicator.ts:116`) finds no `wavy` state, so it takes the ring as the target. Because `isConnected` is true it doesn't take the `!this.isConnected` branch (`:102`): it begins the shrink with its full 500 ms (`:113`). The attribute callbacks and `connected` then begin the grow with 1 ms in the same task. In Chromium and Firefox both begin at SVG time 0.0000 (§6a). SMIL ranks two animations with the same begin time by document order, and the shrink is the later `<animate>`. So the shrink stays on top of the grow and freezes on the ring. In WebKit the two begin times differ by about 0.1 ms, so the grow ranks higher and the wave stays.
- **Why it is a problem:** `RD-88` property 3 requires the wave while the progress is between 0.1 and 0.95, and the wavy indeterminate wave. It also requires that an indicator's first drawing takes no time. Markup in the page, rendered by a server or a static site with the module loaded afterwards, is the ordinary way to use a custom element. So is `innerHTML`. In the two engines where most users are, those indicators have no wave. Nothing in the gate sees it: every row, the visual row included, creates its indicator with `createElement`, which runs the constructor while disconnected.
- **A consequence for the record:** `checks/main-thread.mjs` puts its indicator in the page's markup before the module. So `CP-D7`'s figures, 1.46 to 1.90 ms per frame, were measured on a plain arc. With the indicator created after the module loads, so that it draws its wave, I read 1.33 to 1.86 ms per frame in five runs (§8). `CP-D7`'s conclusion holds, but the record's measurement isn't of the drawing it names.
- **Required property:** in Chromium, Firefox and WebKit, a wavy indicator upgraded while connected — determinate between 0.1 and 0.95, or indeterminate — draws the full wave in its first frame and keeps it, as one created with `createElement` does. A row of the gate builds that path, and fails when the element begins a change before its states are known.

### proof-3 (B) — #401 r4 doesn't name this element's Safari sentence and expected-fail row

- **What happens:** `CP-D5` says: _"Before the unit's review, the architect amends #401's property 3 to name this page's sentence and the expected-fail row, so that #401's repair removes them too. The coordinator asks for the amendment when the pull request opens."_ #430 is open. #401 is at r4, which is also its current revision. Its property 3 names `loading-indicator.mdx`, `select.mdx`, `linear-progress-indicator.mdx` and the linear indicator's row, and ends _"The repair removes the expected failures and the three sentences."_ Its description and _What happens_ don't name the circular indicator either.
- **Why it is a problem:** #401's body is the contract of its repair. Under r4, a repair is complete without removing this element's `itFailsInWebKit` row and the Safari sentence in `circular-progress-indicator.mdx` and `accessibility.md`. The row would then fail loudly, but the sentence would stay and wrongly tell integrators that Safari keeps the stale motion.
- **Evidence:** `node .scripts/finding.ts 401 r4` and `node .scripts/finding.ts 401`, both on 2026-12-02.
- **Required property:** #401's current body names, in property 3, this element's page sentence and its WebKit expected-fail row, as `CP-D5` states them. This is the architect's to act on. The coordinator asks for it.

## Property by property

| Property | Reading | Evidence |
| --- | --- | --- |
| `CP-D1` / `RD-88` P1–P2: the trait's `value`, `max`, `wavy`; the states; an inline-block square of 40 or 48px; the drawing, stroke included, scales with the box; no focus, no event | **Holds.** The host takes `--_box` from the tokens, and a page's `inline-size` and `block-size` override it, while `--_box` stays the token. So `--_gap` and `--_stroke-scale` are computed in the token box, and the SVG's own scale maps them to the page's size. The rows at 480px read the 4dp stroke at 40px, and the spec rows read it at 4px at the token size. CP-T1 and CP-T9 pass, and CP-T1's witness fails 14 rows in each engine. | §1, §3 |
| `CP-D2` / `RD-84` P1–P3: `progressbar` on the internals, the three values while determinate, none while indeterminate; no name, no live region | **Holds.** The internals rows pass in each engine of the mutator's unmutated pass, and the CDP rows in Chromium. The a11y witness fails its row in each engine. The JSDoc, the page and `accessibility.md` say how to name it and show `aria-busy` on the region. | §1, §3 |
| `CP-D3` / `RD-88` P3, determinate: 12 o'clock, clockwise, round caps, the token's gap in both shapes, no stop indicator | **Holds.** The gap is `(gap + thickness) / (π × (box − thickness))` of the ring, and the track's dash starts `arc + min(arc, gap)`. The spec's gap rows pass in Chromium at 0.5 in both shapes. In the wavy shape, the arc's share is of the wave path's length, which isn't uniform in angle. That moves its end by up to 0.65°, or 0.25dp of gap, against the track's, at progress values off the crests (§10). I judge that within the anti-aliasing tolerance, and Compose's segments are measured on its paths the same way. | §1; read |
| `CP-D3` / `RD-88` P3, the wave: 9 crests, 1.6dp each side, crests on the 22dp circle; travel of one wavelength per second, counterclockwise, the arc still | **Holds** for an indicator created with `createElement`. It fails for one upgraded while connected (proof-2). CP-T3 passes in each engine. Its two witnesses fail their rows in each engine. The 250 ms row tells the two directions apart, because a clockwise travel puts a trough where it reads a crest. | §3; proof-2 |
| `CP-D3` / `RD-88` P3, the amplitude: full between 0.1 and 0.95, 500 ms on standard and emphasized accelerate, a change back from the current shape; first drawing takes no time | **Holds** for `createElement`, and fails for an upgraded indicator (proof-2). CP-T4 and CP-T5 pass in each engine. Their four witnesses fail their rows in each engine. | §3; proof-2 |
| `CP-D3` / `RD-88` P3, indeterminate `retreat`: 1080° linear, four 90° spins of 500 ms on standard, head 10% → 87% → 10% on standard; flat track hidden, wavy track drawn | **Holds in Chromium and WebKit. Fails in Firefox** (proof-1). The spins are generated as holds and runs, so only the runs take standard. The spec's motion rows read the 6000 ms, the spin offsets and the easing in Chromium. CP-T11 passes in each engine, and its witness fails in each. | §3, §4; proof-1 |
| `CP-D3` / `RD-88` P3, right to left: no mirroring | **Holds.** CP-T8 passes, and fails with a mirroring rule, in each engine. | §3 |
| `CP-D3` / `RD-88` P6: the value's change on Compose's spring in both shapes | **Holds.** CP-T10 passes in each engine. Both witnesses fail their rows in each engine. | §3 |
| `CP-D4` / `RD-88` P4: SVG paths with `pathLength="100"`; dashes as lengths from registered numbers; ring and wave as the same commands; two `<animate>` on `d` with the tokens' splines, begun by the element; 1 ms under reduced motion read from `matchMedia`; no negative begin; off the layout | **Holds as written.** The registration of `--_progress-indicator-arc-head` and its keyframes are as the plan says, but proof-1 is how Firefox treats those keyframes. The template's paths are static, and `circular-template.node.test.ts` checks them against `wave.ts` and the tokens. The plan sends the paths "by the mechanism that #383's implementation adopts", which is the same static template. The element begins the `<animate>` only on a change. The begin it makes while connected before its states are known is proof-2. Only `rotate`, `scale`, the dashes, `opacity` and `d` move. | Read; §1; §9 |
| `CP-D5` / `RD-84` P4 / `RD-88` P7: under reduced motion the spins stop, the rotation and growth stay, the value's and the amplitude's changes take no time, the wave doesn't travel; #401's two rows | **Holds in Chromium and WebKit. In Firefox the growth fails** (proof-1). CP-T6's rows pass in Chromium and WebKit. In Firefox, the three rotation-alone rows fail with no mutation. The sheet-read witness fails the row after #401's sequence in WebKit, the engine the contract names. The #401 row is `itFailsInWebKit`, its title ends `(#401)`, and it passes in Chromium and Firefox. The determinate row is plain and passes in each engine. The indeterminate row reads the running animations' names, not the plan's drawn tail and still wave. That reading sees the same two mechanisms, `spins` and `phase`, as the linear indicator's row does under #401 r4. | §3 |
| `CP-D5`: the page's and `accessibility.md`'s Safari sentence; #401's property 3 amended | **The sentences hold:** both match `CP-D5`'s wording. **The amendment is missing** (proof-3). | Read |
| `CP-D6` / `RD-87` P8–P9: `CanvasText` and `GrayText`, the two overrides | **Holds** in Chromium, by the spec rows. The forced-colours rows skip WebKit, with a comment that says why. | §1 |
| `CP-D7`: main-thread cost under 2 ms per frame; at rest, no animation | **Holds.** 1.33 to 1.86 ms per frame for a wave-drawing indicator (§8). The record's own figures were taken on a plain arc (proof-2). CP-T5's rest rows pass in each engine. | §3, §8 |
| Size: under 5 KB for the entry | **Holds.** 3200 B for the entry and 36317 B for `complete`, as reported. | §7 |
| Docs: JSDoc, page, stories, entries | **Holds.** The JSDoc gives the three attributes, the three states, the two custom properties, the name, the box and its scaling, and reduced motion. The page and the four stories are as the plan lists them. The host box category, `accessibility.md` and the README list the element. | Read |

## The implementer's claims

| Claim | Reading |
| --- | --- |
| 18 mutations as expected, 17 in Chromium and 1 in WebKit only | **Confirmed at `35f905594`** in Chromium (17) and WebKit (18, the sheet-read one included). In Firefox, 14 are as expected and 3 are void, because their rows fail unmutated (proof-1). |
| The whole material-x suite passes in Chromium | Not repeated. The affected files pass in Chromium, 14 files and 322 rows (§1). |
| In WebKit, behaviour and a11y pass, with the #401 row an expected fail | **Confirmed:** in the mutator's unmutated WebKit pass, 50 rows ran and none failed, and the two CDP rows were skipped. The #401 row is `it.fails`. |
| Size: circular 3200 B, `complete` +1536 B | **Confirmed** for the head, 3200 and 36317 (§7). The base is the record's. |
| `CP-D7`: 1.46 to 1.90 ms per frame | **The conclusion holds,** but the measured indicator drew no wave (proof-2). I read 1.33 to 1.86 ms on one that does (§8). |

## The plan departures that the report lists

1. **The track is the cubic ring, not two `A` commands.** Accepted. The plan doesn't fix the track's commands. With one ring for the track and the arc, both dashes measure the same path, which is what the gap needs. The gap rows pass in Chromium. Their result in Firefox and WebKit comes from CI.
2. **Three cubics per crest.** Accepted. `CP-D4` allows any commands within 0.05dp of the cosine, chosen by bytes. In the template, after rounding to 0.01, the wave is within 0.011dp and the ring within 0.005dp (§9). The report's 0.0085dp is the generator's error before rounding.
3. **`progress-indicator.runtime.ts` registers only the progress and the phase.** Not a departure. `CP-D4`'s last bullet on registration asks for exactly this. No exported name changes, and nothing outside the folder imports these modules.

## Mutations

Repeated in the three engines (§3, [`checks/feature-proof-mutations.md`](checks/feature-proof-mutations.md)): all 18 of the implementer's mutations. They are each required property's witness, and their mechanisms are animation, timing, media queries, SMIL and the internals. The engine-only mutation ran in WebKit, as its `engines` restricts it. In Chromium and Firefox the contract says why it can't fail: their sheets aren't stale.

Read from the implementer's record: none. Every witness was repeated.

Added by me: none. proof-1 and proof-2 are failures of the unmutated element, read by probes, and their required properties name the rows that are missing.