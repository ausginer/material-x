# The rail's items keep their end layout for a page's width in any unit (#615, #610 r1): recheck

**Files were read at:** `611312b0e`, the head of `material-x/rail-label-wrap-2`, detached in slot `e`, clean, after the packages were built. **Diff reviewed:** `65fb565dc..d7a1afa7e`, the r1 repair after `origin/main` was merged:

- `navigation-rail.ts`, its JSDoc and comment;
- one sentence of `navigation-rail.mdx`;
- the rows in `navigation-rail.browser.test.ts`.

`bde02d99c` and `611312b0e` add the implementer's r1 [report section](../../rail-label-wrap-2/rail-label-wrap-report.md) and its checks.

**Governing records:** #610 r1, read with `.scripts/finding.ts 610 r1`. `repo:RD-125` at the head, which includes `main`'s amendments for #593. The [feature proof](feature-proof-claude.md) of `22999f5d7` is the round rechecked.

**Lens:** recheck of `reviewer-1` against #610 r1, the new mechanism under the [engines rule](../../../.agents/docs/test-architecture.md#engines-in-development-and-in-review) and `RD-125`, and nothing else broken. Nothing is repaired. The evidence is in [`checks/recheck-runs.txt`](checks/recheck-runs.txt), [`checks/recheck-ci.txt`](checks/recheck-ci.txt), [`probes/recheck.sh`](probes/recheck.sh) and [the recheck probe](probes/reviewer-recheck-probe.browser.test.ts). The feature proof's own probe runs again beside it.

**Verdict: accepted at `611312b0e`.**

- **`reviewer-1` is resolved.** With a page's `25%` or `calc(20% + 60px)` in a 1200px container, every frame of the expansion has the end layout in Chromium, Firefox and WebKit.
- **The witness rows are #610 r1's,** and each fails without the repair in each engine.
- **The pause and the seek change nothing a page sees.** The rail's transition events, their elapsed times and the transition's wall time are the same as on `main` in each engine. They touch only the host's own transition, which `RD-125` property 1 allows.
- **`verify` run 47909350277 passes on the head**, in full mode.
- **`recheck-1`, tier B:** the classic-scrollbar row runs only in Chromium, and its comment's reason is wrong for WebKit. The repair holds there. The finding doesn't block.

## `reviewer-1`: resolved

**#610 r1, property 1:** _"whatever inline size the page gives the expanded rail, in any unit."_ The witness adds _"once as a percentage, and once as a `calc()` that holds a percentage."_ The ruling puts a width transition with `expanded` unchanged outside the property.

- **The mechanism.** On a change of `expanded`, `layOutAtEndWidth` finds the host's own `width` transition. It pauses it, seeks it to its end time and reads the host's used width from `getComputedStyle(this).width`. It subtracts `offsetWidth − clientWidth`, a classic scrollbar's width, then seeks back and plays again if the transition was running. All of that happens in one task, and the slot takes the result as its `inline-size`. At its end the transition no longer applies, so the used width is the end width in pixels, within `max-inline-size`. That is why no unit is special any more.
- **The rows.** The expansion rows now run in a 1200px container, with `25%` and `calc(20% + 60px)` beside `''`, `300px` and `480px`. A Chromium-only row covers a classic scrollbar.
- **The feature proof's probe, rerun at the head, in each engine:**
  - P1 (`25%`) and P1b (`calc(20% + 60px)`) read rail widths of 139, 299 and 301 px at a tenth, a half and nine tenths, against an end of 300. No frame differs from the end: item width 300, icon at 36, one line.
  - P3, P4 and P5 clear the slot's size as before.
  - P2, a page's width change with `expanded` unchanged, still follows the width. #610 r1 puts that case outside the property.

## Mutations

**Repeated in the three engines.** The counts are failing rows of `navigation-rail.browser.test.ts`: 33 rows in Chromium, of which 31 run in Firefox and WebKit.

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| main: `navigation-rail.ts` at `e2d372ee9` | 7: the six frame rows and the scrollbar row | 6: the frame rows | 6: the frame rows |
| r0: `navigation-rail.ts` at `615aa2df2` | 3: percentage, `calc()`, scrollbar | 2: percentage, `calc()` | 2: percentage, `calc()` |
| m4: no `pause()` before the seek | 0 | 0 | 2: _"between the two widths at a tenth"_, _"run the transition back"_ |
| m5: no scrollbar subtracted | 1: the scrollbar row | 0, the row doesn't run | 0, the row doesn't run |
| m6: the seek isn't undone | 0 | 0 | 0 |

- **main and r0** match the implementer's record, and the probe's P1 and P1b differ from the end on 3 of 3 frames under both.
- **m4 is WebKit's own mechanism,** as the comment says. Without the pause, WebKit runs a second transition. The probe reads two `run`, `start` and `end` events per direction, and P1's rail stays at 96px on every frame.
- **m6 survives in each engine, and is equivalent in practice.** The transition was created in the same task, so its current time is 0 when it is read. Without the seek back, `play()` on a transition at its end rewinds it to 0, which gives the same timing. No finding. The line keeps the code correct for any other current time.
- **m5 is caught in Chromium only.** That is `recheck-1`.

## The pause and the seek, under `RD-125` and at runtime

- **`RD-125` property 1.** The function reads the host's `getAnimations()`, its computed `width`, `offsetWidth` and `clientWidth`, and it acts on a `CSSTransition` of the host's own `width`. It writes only its own slot's `style.inlineSize`. That stays within the host and its shadow tree. Since the feature proof, `RD-125` gained text for #593 about drag's reads inside a list item. That text doesn't concern the rail.
- **What a page sees.** The recheck probe's E case listens on the rail for the four transition events of `width`. At the head, as on `main`, in each engine:
  - an expansion and a collapse each give one `run`, one `start` and one `end`, with `end` at 0.41 s elapsed;
  - each takes 415–419 ms of wall time against a declared 412 ms.

  No `cancel` occurs, and no second transition starts.

- **Nothing else broken.** In Chromium, at the head, material-x's `tests/navigation`, `tests/fab` and `tests/forced-colors`, in the `browser*` and `spec*` projects: `Test Files 14 passed (14)`, `Tests 569 passed (569)`.

## CI

`verify` run 47909350277 on `611312b0e`, event `pull_request`, concluded **success**, with `scope`'s _"mode: full, because the range changes paths that are neither records nor Markdown"_. [Transcript](checks/recheck-ci.txt).

- **`chromium`** (job 146942853403): `Test Files 311 passed (311)`. The rail's browser (33), reduced-motion, spec and visual files pass.
- **`firefox`** (job 146942853298): `Test Files 216 passed | 1 skipped (217)`. The rail's browser file has 33 rows, 2 of them skipped.
- **`webkit`** (job 146942853318): `Test Files 215 passed | 2 skipped (217)`. The same.

**Size,** from the implementer's table: `navigation/navigation-rail` is 2223 → 2438 Brotli (+215), and `complete` is 44449 → 44669 (+220). No row has a limit. The source changes no CSS, and the visual rows pass.

## Findings

### `recheck-1`: the classic-scrollbar row runs only in Chromium, and its reason is wrong for WebKit (tier B)

- **Finding.** The row is `it.runIf(server.browser === 'chromium')`. Its comment says _"The test engines draw overlay scrollbars. Chromium alone reserves a scrollbar's inline space for a page's `::-webkit-scrollbar` with a stable gutter."_ The recheck probe and two forced runs read otherwise.
  - **The probe** measures a 200px box with `overflow-y: scroll`. WebKit gives it 16px of inline space with `::-webkit-scrollbar { width: 16px }`. Chromium gives it 15px with `scrollbar-gutter: stable` and 0 with `::-webkit-scrollbar` alone. Firefox gives 0 under every rule.
  - **On the rail.** WebKit gives the rail a 16px scrollbar when the page sets `overflow-y: scroll` with that rule, and 0 with the row's `scrollbar-gutter: stable`.
  - **The row in WebKit.** With the page's `overflow-y: scroll` in place of the gutter, the row passes at the head in WebKit. It fails under m5 and on `main`.

  So WebKit takes a classic scrollbar, and the repair's subtraction is what keeps its items' layout there. The committed rows can't see that, so m5 is caught in Chromium and missed in WebKit.

- **Why it is a problem.** The engines rule makes a mutation that is caught in one engine and missed in another a finding, unless the contract explains it. The row's comment is the explanation, and it is wrong for WebKit. Firefox's skip is right: it gave no inline space under any rule the probe tried.
- **Required property.** The scrollbar row runs in each engine that can give the rail a classic scrollbar, WebKit included, or its comment says truly why it doesn't.
