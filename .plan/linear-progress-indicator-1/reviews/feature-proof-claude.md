# `mx-linear-progress-indicator` (#383, #410) — feature proof

**Files were read at:** `76d86d67e` (`material-x/linear-progress-indicator-1`, in slot b, clean), the owner's merge of #411, which adds the Chromium baseline. The last commit before it that changed more than records is `fb0ed6df5`. **Diff reviewed:** `76d414a5d`, the merge base with `origin/main`, to `76d86d67e`.

**Governing records:**

- #383, the second unit of the epic #368, and the pull request #410.
- The [plan](../linear-progress-indicator-plan.md), `LP-D1` to `LP-D7` and _Tests by layer_, with the ruling on `LP-D5` and its amendment.
- [`repo:RD-87`](../../decisions/RD-87.md), with property 10, and [`RD-84`](../../decisions/RD-84.md) as amended, for this element.
- #401 r4, read with `node .scripts/finding.ts 401 r4`. Property 3 names this element's page sentence and its WebKit expected-fail row.
- The implementer's [report](../linear-progress-indicator-report.md) and [witnesses](../checks/witnesses.txt), whose claims I checked.

**Lens:** feature proof. Each claim below is my own reading, or a run saved in [`checks/feature-proof-checks.txt`](checks/feature-proof-checks.txt) (§1 to §5), with the mutation summary in [`checks/feature-proof-mutations.md`](checks/feature-proof-mutations.md), the mutation file [`feature-proof.mutations.ts`](feature-proof.mutations.ts), and the probe in [`probes/`](probes/). I repaired nothing and amended no record. The tool ran each mutation in a worktree of its own. The probe was copied into the package, run, and removed, and the tree is clean apart from this review.

**Verdict: the unit meets its required properties in the three engines, and two rows don't witness what their property requires.**

- **What holds:**
  - Every property of `LP-D1` to `LP-D6`, `RD-87` and `RD-84` that I read holds in Chromium, Firefox and WebKit, except where #401 limits WebKit.
  - Each of the implementer's twelve witnesses fails its rows in the three engines.
  - #401 r4's sentence and row are as property 3 states them.
- **proof-1 (B), for the implementer:** no row sees the reduced-motion rule for a flat indicator's change of value. Without it, a flat indicator moves its value over the 1.3 s spring under reduced motion, and every row passes in the three engines.
- **proof-2 (B), for the implementer:** LP-T1's two clamp rows pass without the script's clamp, in the three engines.
- **proof-3 (C):** no row sees the wavy stop indicator's shrink. The plan asks for none.
- **CI:** `verify` 46864124777 on `76d86d67e` passed. The affected files pass in its `firefox` and `webkit` jobs. In its `chromium` job, the visual row passes against the merged baseline.

## Scope

**Covered:**

- The source under `src/progress-indicator/`, and its registrations in `files.json`, `package.json`, `react.ts`, `preflight-restore.css` and the visual-contract registry. The component page, the JSDoc, the story names, and the entries in `architecture.md`, `accessibility.md` and the README. All read against `LP-D1` to `LP-D6`, `RD-87`, `RD-84` and #401 r4.
- The affected files, unmutated, in Chromium locally (§1), and read from CI in Firefox and WebKit (§2):
  - `tests/progress-indicator/`: the behaviour, accessibility and visual-contract files, and `wave.node.test.ts`;
  - `axe.browser.test.ts` and `traits-baseline.browser.test.ts`;
  - `preflight-restore.browser.test.ts` and `.node.test.ts`;
  - `package-entries.node.test.ts` and `manifest-exports.node.test.ts`.
- Twenty-two mutations in the three engines, with `@ydinjs/mutator` (§3). Twelve are the implementer's witnesses, repeated. Ten are mine: seven remove a mechanism, and three are doubted.
- One probe: each step of #401's sequence, in the three engines (§4).
- The Chromium baseline against the row that draws it (§5, and §2's `chromium` job).
- The status sentences of `RD-87` and `RD-84`.

**Not covered:**

- Format, lint and typecheck: CI's `static` job passed on `76d86d67e`.
- The size and the main-thread trace: I read the report's figures and their check files, and didn't measure again.
- The production build's renaming of the registered names (report, item 4): not read.
- Safari, a real change of the system setting, and a screen reader. §4 uses Playwright's emulation.
- The visual row in Firefox and WebKit: the visual project runs in Chromium only.

## Property by property

| Property | Reading | Evidence |
| --- | --- | --- |
| `LP-D1`: a host box, `value`, `max` (default 1), `wavy`; progress `value / max` clamped; the states; no focus | **Holds.** The core sets `indeterminate`, `wavy` and `flat-wave`, and writes the clamped progress to `.indicator`'s inline style (`ProgressIndicatorCore.ts:33`–`65`). The tab-stop and `focus()` rows pass in the three engines, and my tab-stop mutation fails its row in each. The clamp has no discriminating row (proof-2). | §1, §2, §3 (LP-T1, LP-T9, first update) |
| `LP-D2` / `RD-84` P1–P3: `progressbar` on the internals, the three values while determinate, none while indeterminate; no default name, no live region | **Holds.** The internals rows pass in the three engines, and the CDP tree rows pass in Chromium. The implementer's witness fails its row in each engine. The JSDoc and the page name the indicator through `aria-label` and show `aria-busy` on the region. | §2, §3 (a11y) |
| `LP-D3`: Compose's geometry, gap, stop indicator, wave, amplitude thresholds and easings, travel, 1750 ms lines, value specs | **Holds.** LP-T2 to LP-T5, LP-T10 and the visual contract's sizes and motion pass in the three engines. Each implementer witness fails its rows in each engine. With the registration of the progress removed, both LP-T10 rows fail. Without the caps' stroke in the gap, the gap row fails. With the stop indicator drawn while indeterminate, six LP-T2 rows fail. The wavy stop indicator's shrink has no row (proof-3). | §2, §3 |
| `LP-D3`: right to left | **Holds.** LP-T8 passes, and fails without `scale: -1 1`, in the three engines. | §2, §3 (LP-T8) |
| `LP-D4`: the carrier: registered numbers, `tan(atan2())`, a non-scaling SVG path, motion off the layout | **Holds** as the report describes it. The runtime module registers seven `<number>`s named `--_progress-indicator-*`. A flat wave keeps a scale of 0.001: at 0, 19 rows fail in each engine. The plan says `files.json` lists the module as it lists elevation's. `files.json` lists neither runtime module, and the core imports this one as `ButtonCore.ts` and others import `elevation.runtime.ts`. | Read; §3 (registration, scale to 0) |
| `LP-D5` / `RD-84` P4: under reduced motion, a change of the value and of the amplitude takes no time, the wave doesn't travel, the lines keep running | **Holds** in Chromium and Firefox, and in WebKit outside #401's limit. LP-T6 and LP-T7 fail without the media rule in each engine (WebKit: without the #401 row, which is its expected fail). The flat shape's change of value has no witness (proof-1). | §2, §3 (LP-T6, LP-T7, flat under reduced motion), §4 |
| #401 r4 P3: the page's Safari sentence; the row that draws a wavy indeterminate indicator, removes it, turns reduced motion on, connects one, reads the lines alone, gives it 0.5, reads nothing running; expected to fail in WebKit, title names #401 | **Holds.** The page's sentence matches P3 (`linear-progress-indicator.mdx`, _Accessibility_), and `accessibility.md` says the same. The row is `itFailsInWebKit`, its title ends `(#401)`, and it builds P3's sequence. It passes in Chromium and Firefox, and fails as expected in WebKit (§2). | Read; §2; §4 |
| The amendment to the ruling on `LP-D5`: an indicator first drawn indeterminate stays stale in WebKit after it gets a value | **Reproduced on `76d86d67e`.** In WebKit, a wavy indicator first drawn indeterminate runs `phase` and then, given 0.5, `phase` and the progress's transition. A flat one runs the lines and then the transition. One first drawn determinate runs nothing. Chromium and Firefox run the lines alone, then nothing. In WebKit the row stops at its first assertion, so it doesn't read the value step there. The probe reads it. | §4 |
| `LP-D6` / `RD-87` P8: forced colours, `CanvasText` and `GrayText` | **Holds** in Chromium and Firefox. Without the rule, both rows fail in each. WebKit skips them, with the reason in the file. | §2, §3 (LP-D6) |
| `RD-87` P9: the two overrides | **Holds.** The override rows pass in the three engines. | §2 |
| `RD-87` and `RD-84` status sentences | **Hold.** `RD-87`: _"**Implemented** by #410"_ after its sentence. `RD-84`: _"**Implemented** for `mx-linear-progress-indicator` by #410"_. | Read |
| The baseline | **Matches.** The image is 528 × 198 px, which is the row's frame: two 240 px columns, seven rows 10 px high, 16 px gaps and padding. Its 14 drawings are the row's frames in order. The progress indicator's source and the visual row haven't changed between `a2e3dbfa6`, where it was recorded, and `76d86d67e`: only the page and the behaviour file have. The visual row passes against it in 46864124777's `chromium` job. | §2, §5 |

## Mutations

Run with `@ydinjs/mutator` in Chromium, Firefox and WebKit, one engine at a time (§3). Unmutated, Chromium ran 78 rows, Firefox 76 with 2 skipped, and WebKit 74 with 4 skipped. All 22 outcomes are _as expected_ in each engine.

**Repeated from the implementer's record,** each failing its rows in the three engines: LP-T1 (max ignored), LP-T2 (linear timing; 1800 ms cycle), LP-T3 (2000 ms travel), LP-T4 (standard for both), LP-T5 (travel left running), LP-T6 (no reduced-motion rule), LP-T7 (no `transition: none`), LP-T8 (no mirroring), LP-T10 (flat spring for the wavy shape; `ease` for both), and a11y (the value left set). LP-T6 and LP-T7 fail one row fewer in WebKit, the #401 row, which is an expected fail there and has no verdict.

**Mine, which remove a mechanism:**

- The progress is not registered: both LP-T10 rows fail.
- No first `update()` in the constructor: 19 rows fail in Chromium and Firefox, and 18 in WebKit. The tool marks this mutation _differs_. The one row is the #401 row, which has no verdict in WebKit.
- The drawing is a tab stop: the tab-stop row fails.
- No forced-colours rule: both forced-colours rows fail in Chromium and Firefox. They are skipped in WebKit.
- A flat wave scales to 0: 19 rows fail.
- The gap without the caps' stroke: the gap row fails.
- The stop indicator drawn while indeterminate: six LP-T2 rows fail.

**Doubted, predicted to survive, and surviving in the three engines:** the progress not clamped (proof-2), a flat indicator's value transitioning under reduced motion (proof-1), and the wavy stop indicator not shrinking (proof-3).

**No mutation is caught in one engine and missed in another,** apart from the #401 row's absent verdict in WebKit, which `LP-D5` explains.

## Findings

### proof-1 — Tier B — no row witnesses the reduced-motion rule for a flat indicator's change of value

- **Finding:** under reduced motion, a flat indicator's change of value takes no time, and no row fails when the rule that does that is removed.
- **Current behaviour / contract:**
  - `RD-84` property 4 and `RD-87` property 7 require it.
  - `LP-D5` says _"a change of the value takes no time"_, and LP-T6 says _"the amplitude's change and the value's change take no time"_.
  - The flat shape's transition is declared on `.indicator`, and the wavy shape's on `:host(:state(wavy)) .indicator`. The media rule names both selectors (`main.styles.css`, _prefers-reduced-motion_).
  - LP-T6's instant-change row and both LP-T7 rows draw wavy indicators.
- **Why it is a problem:** the rows are the repository's witnesses of `RD-84` property 4. With the flat selector removed from the rule, a flat indicator moves its value over the 1.3 s spring under reduced motion, and every row passes in the three engines. Today the rule holds: in §4, a flat indicator given a value under reduced motion runs nothing in Chromium and Firefox.
- **Evidence:** §3, _a flat indicator transitions its value under reduced motion_: it survives in Chromium, Firefox and WebKit.
- **Required property:** a row fails in each engine when a flat indicator's change of value runs a transition under `prefers-reduced-motion: reduce`.

### proof-2 — Tier B — LP-T1's clamp rows pass without the clamp

- **Finding:** the rows _"should draw the clamped progress for a value over max"_ and _"… for a value under 0"_ pass when the core doesn't clamp `value / max`.
- **Current behaviour / contract:**
  - `RD-87` property 1 and `LP-D1` say that the progress is `value / max`, clamped to 0..1. LP-T1 says _"The progress clamps at 0 and 1"_.
  - The core clamps it (`ProgressIndicatorCore.ts:37`). The CSS also clamps each drawn end within the box, hides an empty line, and clips the track. So at rest, an unclamped progress draws the same.
- **Why it is a problem:** the clamp rows are named for a property that they don't discriminate. The clamp is observable in motion: a change from 0 to a value of 2 would move the progress to 2 on the spring, so the line would reach the end early and arrive at full speed (inferred, not read).
- **Evidence:** §3, _the progress is not clamped_ (`Math.min(Math.max(value / max, 0), 1)` replaced by `value / max`): it survives in Chromium, Firefox and WebKit.
- **Required property:** a row fails in each engine when the progress that the drawing reads isn't clamped to 0..1.

### proof-3 — Tier C — no row sees the wavy stop indicator's shrink

- **Finding:** `LP-D3` says that the wavy stop indicator shrinks by its overlap when the progress reaches it. With the rule removed, no row fails. That includes the visual row as far as I can infer: at 1, the line's cap covers the stop indicator in the same colour.
- **Current behaviour / contract:** the shrink starts above a progress of about 0.983 in a 240 px box (report, item 8). The plan's _Tests by layer_ asks for no row.
- **Why it is a problem:** nothing fails today. A regression would draw a dot past the line's end for the last 2 % of the range, and no instrument would see it.
- **Evidence:** §3, _the wavy stop indicator does not shrink_: it survives in the three engines.
- **Required property:** none beyond `LP-D3`. Whether it needs a row is the plan's to say.

**No other finding.** The forward pass found every other required property witnessed, and holding in the three engines, within #401's limit.

## CI

- **`verify` 46864124777 on `76d86d67e`: success.**
- **`firefox`:** 160 files passed and 1 skipped. The affected files pass. `axe.browser.test.ts` is Chromium's only, and so are the accessibility file's two CDP rows.
- **`webkit`:** 160 files passed and 1 skipped. The behaviour file passes with its 44 rows, which include the #401 row's expected fail. The visual contract skips its two forced-colours rows.
- **`chromium`:** 226 files passed, the visual row among them.
- **The previous run,** 46706699557 on `fb0ed6df5`, failed only Chromium's visual row, which had no baseline. #411's baseline closes that.
