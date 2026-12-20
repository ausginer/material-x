# #896, WebKit draws a page as it arrives when its font wait ends before the first frame (#895): feature proof

**Files read at `7f9677b8f`**, the head of `repo/site-wait-paint-1` and of #896, in slot c. Written by the reviewer on 2026-12-20, on the coordinator's task.

**Governing records:** #895 r0, read with `node .scripts/finding.ts 895 r0`. [`repo:RD-183`](../../decisions/RD-183.md) properties 4, 7 and 8, the wait of #857, read on the branch, where the decision is as `main` has it at `31b474145`. The implementer's [readings](../../site-wait-paint-1/checks/repair.txt) and [probe](../../site-wait-paint-1/probes/wait-paint-repair.ts.txt), and the architect's [readings](../../site-wait-paint-1/checks/wait-paint.txt).

**Verdict: no defect in the repair at `7f9677b8f`, and `verify` passed there.** #895's required property holds in the three engines, and the fault comes back in WebKit when its mechanism is removed. #857's rows and `RD-183`'s two states of the indicator hold. **Acceptance waits for the architect's ruling on `reviewer-1`:** the committed witness departs from #895 r0's witness, and the body has no amendment for it. `reviewer-2` and `reviewer-3` don't block the unit.

| Finding | Tier | Whose |
| --- | --- | --- |
| `reviewer-1`: #895's row departs from the body's witness, and the body isn't amended | B | the architect rules on the departure |
| `reviewer-2`: PK12's row still fails now and then under load. Plausibly from the row's own margin, and not from #895 | B | the architect, as a new finding if he registers it |
| `reviewer-3`: no row reads that the always-displayed SVG takes no pointer event | C | the architect says whether a property or a row is owed |
| `reviewer-4`: the new comments state WebKit's mechanism as fact, and #895 says that no reading looked into it | C | the implementer |

## Findings

### The committed witness departs from the body's: `reviewer-1`, tier B

- **Contract.** #895 r0's witness serves Home with its whole `<main>` in a first part, sends the rest of its HTML 700 ms later, and answers the text fonts 100 ms late. It reads that the wait ends before the rest is sent, and that the first contentful paint comes before the rest is sent.
- **Current behavior.** The row _"#895: a wait that ends before the first frame"_ in `fonts.node.test.ts` sends the rest 2 s after the wait's end, and not 700 ms after `<main>`. It refuses the `.js` files, which the body doesn't say. The architect's probe refused them too. The row asserts only `paint < restSent`. The wait's end before the rest holds by the row's design.
- **Why it matters.** [findings.md](../../../.agents/docs/findings.md#writers) says that the architect rules on a departure and amends the finding before the review. The implementer recorded the departure and its reasons in [repair.txt](../../site-wait-paint-1/checks/repair.txt) section 2. #895 is still at revision 0.
- **Whether the departure still reads the property.**
  - **It reads the fault.** Both mutations that remove the mechanism fail the row in WebKit, 3 of 3 each: M1 restores the old CSS, and M3 makes the SVG 24px. Each failing paint comes with the rest, 8 ms to 84 ms after it was sent.
  - **It reads a looser bound.** Property 1 says that the engine's _next frame_ after the wait draws the page. The row lets any paint pass that comes within 2 s of the wait's end. In the body's witness, with the wait ending at 135 ms to 408 ms on the head, the bound is the rest at about 705 ms to 752 ms, so a paint had about 300 ms to 570 ms. Neither form reads the next frame itself.
  - **The body's witness, as written, holds on the head.** With scripts refused, it passes in Chromium, Firefox and WebKit, 5 of 5 in each. On M1 it fails in WebKit, 5 of 5. One of those five fails the witness's own condition: under a load average of about 20, the wait ended at 942 ms, after the rest went out at 754 ms. That is the implementer's reason for the departure, and these readings agree with it.
- **Evidence.** [runs.txt](checks/runs.txt) sections 1 to 3, and the scratch rows in [review-rows.ts.txt](probes/review-rows.ts.txt).
- **Required property.** #895's body names the witness that the committed row reads, or the row reads the body's witness. The architect says which.
- **Judged by the body,** property 1 is met: the body's own witness passes in the three engines at the head.

### PK12's residual failure is plausibly the row's margin under load, not #895's: `reviewer-2`, tier B, PLAUSIBLE

- **Current behavior, from the implementer's record.** Under load, with the repair, PK12's row _"should show them in each frame that draws a control, with no transition, while the page arrives in parts"_ failed in 1 of 240 runs in WebKit, with _"expected 0 to be greater than 0"_. The run wasn't read further.
- **What the row counts.** `__undisplayed` counts the frames outside the wait in which the bar's controls exist and aren't displayed. In each of the 210 runs below, it equals the number of frames between the wait's end and the moment that the bar's last part was written. So the row fails exactly when no animation frame runs in that window.
- **Readings of the repair under load** ([pk12-under-load.txt](checks/pk12-under-load.txt)): 210 runs of the row's parts in WebKit, 16 probes at once, with other sessions' work on the machine too.
  - **No run failed.** 0 of 210 had no frame in the window.
  - **No run had #895's blank.** In every run the first contentful paint was at 605 ms or earlier, and `DOMContentLoaded` at 1056 ms or later. Without the repair, under the same kind of load, the architect read 25 of 80 runs whose first paint came only just before `DOMContentLoaded` ([wait-paint.txt](../../site-wait-paint-1/checks/wait-paint.txt) section 1).
  - **The closest run had one frame in the window.** Its wait ended at 539 ms and the last part was written at 944 ms. The machine's frames came up to 1252 ms apart.
- **So, by inference:** with the repair, a WebKit run of the row fails only when the machine draws no frame in a window of about 300 ms to 800 ms, or when the wait ends after the last part. Frames 1.25 s apart under load are enough for that, and the font wait isn't needed. The failing run itself was never recorded, so this is plausible and not confirmed.
- **Why it is a problem.** A row that fails at random in CI stops the merge queue. That was #895's second reason, and this cause remains after the repair.
- **Required property.** PK12's row fails only when a frame draws a part of the bar's controls, or a transition. It doesn't fail because the machine drew no frame while the bar's parts arrived.
- **It outlives this branch,** so I propose it to the architect as a new finding, with no number.

### The always-displayed SVG's pointer behaviour has no row: `reviewer-3`, tier C

- **Current behavior.** After the change, every page with scripts displays the empty SVG after the wait too, `position: fixed` and 48px at the window's centre. Before, it was `display: none` there. Only `visibility: hidden` keeps it from taking a pointer event. At the head, the element at the window's centre after the wait is Home's own (`div.home-buttons`) in the three engines.
- **M2** removes `visibility: hidden`. The SVG then takes the window's centre on every page in the three engines (`elementFromPoint` returns `svg.page-loader`). The mutation survives:
  - Chromium's site suite passes, 718 of 718.
  - In Firefox and WebKit, every row that opens a page passes.
- **Why it is a problem.** A change that drops the visibility would block clicks and hovers at the centre of every page, and no row would fail. No decision states this property. `RD-183` property 7 covers the wait only. So whether a property and a row are owed is the architect's call.
- **Evidence.** [runs.txt](checks/runs.txt) sections 1 and 4.

### Comments state an unread mechanism as fact: `reviewer-4`, tier C

- **Current text.** `Page.astro` says that WebKit doesn't count _"the text that it laid out during the wait, once the wait has ended"_. The new comment in `chrome.styles.css` says that WebKit _"counts no text whose web font is loading, and none that it laid out during the wait, even after the wait has ended"_.
- **Why it is a problem.** #895's _Not read_ says that no reading looked inside WebKit, and that the readings only _"fit"_ such a mechanism. The comments make an inference look proven, which [technical-english.md](../../../.agents/docs/technical-english.md#keep-the-comments-a-reader-needs) asks writers not to do. The 32px claim is observed: M3 fails the row in WebKit.
- **Required property.** A comment on WebKit's first frame keeps observed and inferred apart, as #895 does.

## What holds

- **#895 property 1, in the three engines.**
  - The committed row passes at the head in Chromium (locally, in the site suite) and in WebKit (locally, in `fonts.node.test.ts`).
  - It also passes in CI's `firefox` and `webkit` jobs.
  - The body's witness, as written, passes 5 of 5 in each engine (`reviewer-1`).
  - In WebKit at the head, the wait ended at 200 ms to 347 ms, and the paint came at 305 ms to 444 ms, before the rest at 705 ms to 712 ms.
- **The fault, repeated.** M1 and M3 each fail the row in WebKit, 3 of 3. Chromium and Firefox pass both, because #895 says that only WebKit holds the frame: _"Chromium drew at 196 ms to 240 ms, and Firefox at 274 ms to 653 ms"_. So a mutation that only WebKit catches isn't a finding here.
- **The residual PK12 failure** isn't #895's in any reading of mine (`reviewer-2`).
- **#857's rows and `RD-183`.**
  - FN1 to FN10 and #860's rows pass in Chromium locally, in WebKit locally, and in CI's `firefox` and `webkit` jobs. Three rows can't run locally in WebKit under the scratch config: FN6's two rows and one of FN10's. They read the outputs of refused builds, which pass in CI's `webkit` job. #860's second row is skipped in WebKit, as its `skipIf` says.
  - **The indicator's hidden and shown states (property 7).** The diff doesn't touch the indicator's rules: `.page-loader { display: none }` until `:root[data-fonts='late']` displays it. FN4 reads the surface alone for 200 ms and then the moving indicator. FN9 reads the reduced motion.
  - **The hidden SVG.** The SVG is now displayed and hidden in every state. Its computed style is `display: block`, `visibility: hidden` and 48px fixed at the centre, in the three engines. It draws nothing, so _"and nothing else"_ holds. CI's visual rows passed in `verify`.
  - **Property 8.** FN8 reads no indicator with scripts disabled.
- **`verify`:** [run 50654085500](https://github.com/ausginer/material-x/actions/runs/50654085500), on `7f9677b8f26aaf2724b1ed33664f766dfc4199d5`, passed.

## Engines

- **Chromium, locally:** `aube exec just test --project rows`, 20 files and 718 rows, all passing at the head.
- **Firefox and WebKit, from CI:** `verify` run 50654085500 on the head ran each engine's whole suite.
  - `webkit`, job 156302113162: 277 files passed and 4 skipped.
  - `firefox`, job 156302113204: 278 files passed and 3 skipped.
  - In both, 16 of the 17 site files pass, `fonts`, `picker` and `home` among them. `back-forward-cache` is skipped, as its `runIf` says.
- **Locally, in WebKit and Firefox:** the mutations, the scratch rows, and `fonts.node.test.ts` in WebKit at the head.
- **Load.** Other sessions' builds and test runs shared the machine during my runs. The load average ranged from about 1.7 to 20. [runs.txt](checks/runs.txt) gives it for each reading. The M1 readings ran at about 20, and they show the wait ending later in WebKit than at the head. I didn't read why.

## Mutations

[Output](checks/runs.txt). Each is in `packages/site/src`, built fresh with `aube exec just build`.

**Repeated by the reviewer, in the three engines:**

| Id | Mutation | Property | Result |
| --- | --- | --- | --- |
| M1 | `chrome.styles.css` of `d862a7ba6`: the SVG is displayed only under `@media (scripting: none)` | #895 1, its mechanism | caught in WebKit, 3 of 3. Chromium and Firefox pass 3 of 3, as #895 says |
| M3 | the SVG at `width="24" height="24"`, below the 32px square of its comment | #895 1, what WebKit counts | caught in WebKit, 3 of 3. Chromium and Firefox pass |
| M2 | `visibility: hidden` removed from `svg.page-loader` | the SVG takes no pointer event (no decision states it) | survives in the three engines (`reviewer-3`) |

**Read from the implementer's record** ([repair.txt](../../site-wait-paint-1/checks/repair.txt) section 2):

- The old CSS is M1. It fails the row in WebKit in 3 of 3 runs, and in 74 of 80 under load. It passes in Chromium and Firefox, 3 of 3 each.
- _"The SVG displayed during the wait only"_ is another form of the repair and not a mutation: PK12 failed in 0 of 80 runs under load with it, and the witness in 4 of 80.

## Baselines

No baselines proposal exists for #896. The pull request has no `record-baselines` label, and no pull request targets `repo/site-wait-paint-1`. The change displays an empty SVG that stays hidden, so no visual row draws anything different, and CI's visual rows passed on the head. No inspection is owed, so I launched no `baselines` pass.

## Scope

- **Read:** the diff from `31b474145` to `7f9677b8f`. It changes `chrome.styles.css` and a comment in `Page.astro`, adds #895's row to `fonts.node.test.ts`, and adds the unit's record.
- **Ran in slot c,** one engine at a time: the site suite in Chromium at the head, three mutations in the three engines, the body's witness and a pointer probe in the three engines, and 210 runs of the PK12 probe under load in WebKit.
- **Not read:**
  - the PK12 run that failed under load;
  - #895's limit _"as far as a render-blocking `<link rel="expect">` lets it"_;
  - a rest that arrives in several parts after the wait;
  - Safari on a device.
