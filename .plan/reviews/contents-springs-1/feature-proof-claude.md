# #730's feature proof: animated values on elements with a box

The reviewer's feature proof of pull request #730, for #728 r2, against [`repo:RD-168`](../../decisions/RD-168.md) and its [plan](../../contents-springs-1/contents-springs-plan.md), including the plan's section _Witness 2's form_ from `f105ce5b9`. It reads branch `material-x/contents-springs-1` at **`f11ff24ce`**, decisions at `f11ff24ce`, with the implementer's [report](../../contents-springs-1/report.md), its [`checks/witnesses-firefox.txt`](../../contents-springs-1/checks/witnesses-firefox.txt) and the size readings. The diff is read against `origin/main` at `315654595`, which the unit merged at `b0b7ce0c5`. #726 and #727 aren't read.

**Verdict: not accepted at `f11ff24ce`.** The behaviour meets `RD-168` and #728 r2's three witnesses in the three engines, and `verify` passes. The change adds one tier-B finding, reviewer-1: the settling row of #633 can no longer fail. That finding returns to the implementer, and a recheck limited to it can accept the unit.

- **`verify` run [49040941425](https://github.com/ausginer/material-x/actions/runs/49040941425) on `f11ff24ce` passes.** Every affected browser file passes in its `chromium`, `firefox` and `webkit` jobs, and `static`, `docs` and `measurements` pass too ([`checks/ci.txt`](checks/ci.txt)).
- **Each required property's mutation is caught.** M1 and M2 are caught in the three engines, and #728's witnesses 1 and 2 catch them in Firefox. M3 is caught in Firefox, by witness 3. See [The required properties](#the-required-properties).
- **Findings:** reviewer-1, tier B, and reviewer-2, tier C. See [Findings](#findings).
- **Baselines: no proposal exists at the head, and none is owed.** The pull request has no `record-baselines` label, and no `baselines/*` pull request targets the branch. At rest the press values are 0 and the FAB's level is the same value as before, now computed on `.host`. `verify`'s `chromium` job passes the visual rows against the committed images, among them `button.visual`, `button-group.visual`, `split-button.visual` and `forced-colors.visual`, which draws `mx-fab`. No `baselines` pass was launched.
- **Size:** I didn't measure again. The report's table matches its two JSON files row by row, and `verify`'s `measurements` job passes.

## Scope

- **Read:**
  - the source diff: `press.ts`, `ButtonCore.ts`, the button's default sheet, `button-group.ts`, `nativeElements.ts`, the FAB's default and extended sheets and `main.css.ts`, `elevation/tokens.ts`, `ListInteractiveItemCore.ts`, and `Spring`'s JSDoc;
  - the test diff: the three witnesses, `support/drawn-sizes.ts`, and the rows that now read `.host` in `press.browser`, `press.spec.browser`, `button-group.browser`, `list-item-press.browser`, `list-item-press.spec.browser`, `ripple.browser` and `fab-extended-transition.browser`;
  - every test in `packages/material-x/tests` that reads `--_press`, `--_squeeze-*` or `--_level`, to find rows that still read a value where it no longer moves;
  - `RD-168`, `RD-156`'s superseding paragraph, #728 r2 (`node .scripts/finding.ts 728 r2`), the plan, the report and its `checks/` and `probes/`.
- **Audit spot check:** the package registers three custom properties, `--_press`, `--_level` and `--_progress-indicator-arc-head`, plus the button's two squeezes. Of the `display: contents` hosts, only the FAB declared a transition of a value that descendants draw. The chip's and the dialog's `--_level` have no transition. This agrees with the plan's audit.
- **Runs, in slot f at `f11ff24ce`, one engine at a time with nothing else running:**
  - **The affected files, unmutated, in Chromium:** `tests/button`, `tests/button-group`, `tests/fab`, `tests/list/list-item*` and `list/press*`, `tests/core/animations`, `core/elevation.spec`, `settle-animations`, `reduced-motion` and `private-properties`, without the visual files. 50 files gave 2338 passing rows ([`checks/unmutated-chromium.txt`](checks/unmutated-chromium.txt)).
  - **Mutations M1 to M8,** in the engines that the table below names ([`checks/mutations.txt`](checks/mutations.txt), which has each edit as a diff and each failing row).
  - **A probe** of the frames that pass while a witness's input runs, in Chromium and Firefox ([`probes/input-frames.browser.test.ts.txt`](probes/input-frames.browser.test.ts.txt), [`checks/input-frames.txt`](checks/input-frames.txt)).
- **CI:** `verify` run 49040941425: `chromium` passed 364 files, with 12662 rows passing and 30 skipped. `firefox` passed 257 files, with 1 file skipped, 12 expected fails and 429 skipped rows. `webkit` passed 256 files, with 2 files skipped, 3 expected fails and 681 skipped rows. In Firefox and WebKit, the affected files' only skips are engine-conditioned rows in `button.browser`, `link-icon-button.browser`, `split-button.browser` and `link-fab.browser`, which this unit doesn't change.
- **Not covered:**
  - Firefox outside Playwright, and Safari, as #728 says;
  - lint and typecheck: I didn't run them locally, and `verify`'s `static` job passes on the head;
  - my own size reading.

## The required properties

Each mutation is the head with one edit, and is restored after its run.

| Property | Mutation | Chromium | Firefox | WebKit | What catches it |
| --- | --- | --- | --- | --- | --- |
| `RD-168` 2, the press on the native element | M1: `useButtonBehavior` gives `usePress` the host | 80 | 82 | 80 | In each engine, the rows of `press.browser`, `press.spec.browser`, `list-item-press.browser` and `list-item-press.spec.browser` that read the press on `.host`. In Firefox, witness 1 too (2 rows) |
| `RD-168` 3, the squeezes on the native element | M2: the squeeze springs on each member's host | 7 | 8 | 7 | In each engine, `press.spec.browser`'s 7 rows of `RD-156` property 5. In Firefox, witness 2 too |
| `RD-168` 4, the FAB's level on the native element | M3: the report's M3, with the level, its transition and the hover's level on the host | 0 | 2 | 0 | Witness 3 (2 rows), in Firefox |
| `RD-168` 4, the layers computed from the level on `.host` | M4: no `nativeElevationTokens` | 15 | — | — | `fab.spec.browser` and `link-fab.spec.browser`: the resting layers, the shadow colour and the hovered level |
| `RD-168` 4, the extended FAB's transition list | M5: `--_level` dropped from the list | 2 | — | — | `fab-extended-transition.browser` |
| `RD-168` 4, the hover's level on `.host` | M6: the hover's level on `:host(:hover)` | 15 | — | — | Witness 3, `reduced-motion.browser`'s FAB row, and the spec rows of the hovered level |
| `RD-168` 2, the host keeps its declaration of 0 (#217) | M7: no `--_press: 0` on the button's host | 6 | — | — | `private-properties.browser`, for the six buttons |
| #633, the settling reaches the host's own transition | M8: `settleAnimations` without the element's own read | 0 | — | — | **Nothing** at the head: reviewer-1 |

- **M1, M2 and M3 are the mutations that remove each property's mechanism, and they run in the three engines,** because the mechanism is animation and its timing, which the engines implement differently. M4 to M7 are about selectors and inheritance, which the engines don't implement differently, so they ran in Chromium. M8 is about a test helper. The implementer's record has no Chromium run of a mutation.
- **The witnesses differ between engines only where the contract says why.** Under M1, the three witness files pass in Chromium and WebKit. Under M2, witness 2 passes in Chromium and WebKit. #728 r2 says, for witnesses 1 and 2, _"Chromium and WebKit show no difference"_.
- **Under M3, no row fails in Chromium or WebKit.** Witness 3's text, unlike witnesses 1 and 2, doesn't say that Chromium and WebKit show no difference. #728's _What happens_ and `RD-168`'s _Why_ say that those engines draw a host's transition at each frame, so the difference is explained, and it isn't a finding. The location that property 4 states is held by Firefox's witness alone. CI runs Firefox, so CI catches the regression.
- **Read from the implementer's record and not repeated:** M0, the source at `5b774957c`, under which the five witness rows fail in Firefox ([report](../../contents-springs-1/report.md#witnesses)).

## Findings

### The settling row of #633 can no longer fail: reviewer-1, tier B

- **Finding:** `tests/settle-animations.browser.test.ts` stays green when `settleAnimations` stops reaching a transition whose target is the settled element itself, which is the row's subject.
- **Current behaviour:** The row mounts `mx-fab`, changes `--md-fab-level`, settles the FAB, and expects that no finite animation runs. Its comment says _"The FAB's `:host` rule transitions `--_level`"_. At `f11ff24ce`, `RD-168` property 4 moves that transition to `.host`, which the shadow root's `getAnimations()` lists. So the FAB's host has no transition, and the comment is false. The unit updated `tests/browser.ts`'s comment to name the list item's `:host` transition, but not this row.
- **Why it is a problem:** `settleAnimations` is the shared helper that the suite's rows use to read a settled state. #633 added this row to hold the helper's read of the element's own animations. Without that read, rows that settle an element whose host transitions read a mid-transition value. No other affected file guards the read.
- **Evidence:** M8 removes `element` from `settleAnimations`'s list of targets in `tests/browser.ts`, in Chromium ([`checks/mutations.txt`](checks/mutations.txt), section M8):
  - at the head, the row passes;
  - with `origin/main`'s three FAB sheets in place, the row passes unmutated and fails under M8;
  - at the head, `tests/list`, `tests/card` and `tests/chip`, 20 browser files and 1688 rows, also pass under M8.
- **Required property:** a row fails when `settleAnimations` doesn't reach a transition whose target is the settled element, and the row's comment names an element whose host has such a transition at the head.

### `countDrawnSizes` counts frames before its stated window: reviewer-2, tier C

- **Finding:** `tests/support/drawn-sizes.ts`'s JSDoc says that it counts the new sizes _"in the `frames` frames after `input` resolves"_. It sets `isRecording` before it calls `input()`, so it also counts the frames in which the input runs.
- **Current behaviour:** For witnesses 1 and 3, the window is 40 frames plus the frames of `commands.pointerPress` or `commands.pointerMove`. My probe reads 2 frames during a `commands.pointerPress` in Chromium, and 1 to 2 in Firefox. #728 r2 states the window as the 40 frames awaited after the input. Witness 2 passes an empty input, so its window is exact.
- **Why it is a problem:** The helper's documentation and #728's witness text state a narrower window than the code counts. No verdict changes: throttled, Firefox draws 0 to 4 sizes, and the threshold is 20.
- **Evidence:** [`probes/input-frames.browser.test.ts.txt`](probes/input-frames.browser.test.ts.txt) and [`checks/input-frames.txt`](checks/input-frames.txt). See `countDrawnSizes` in `tests/support/drawn-sizes.ts` at `f11ff24ce`.
- **Required property:** the frames that the helper counts are the frames that its documentation and #728's witnesses state.

## Other checks

- **The witnesses' form agrees with #728 r2.** Witness 1 sets the slowed spring on the host, which the native element inherits, and measures a slotted element of 100px per unit of `--_press`, for `mx-button` and `mx-link-button`. Witness 2 slows only the first and the last members' springs and holds the press. Before it counts, it waits while reading style until no animation of the middle member or of its shadow tree runs. It then checks that every running animation moves only the first or the last member's squeezes, and that at least one runs. This is stricter than the contract, which would also accept no running animation. Witness 3 sets `--md-fab-unfold-duration: 4000ms` and measures a slotted element of 40px per level. Between the input and the last frame, no witness reads style or layout from script.
- **No row reads a value where it no longer moves.** Every row that reads the button's `--_press` or the squeezes now reads `.host`. The `--_level` reads on the FAB's host left in `settle-animations.browser` are reviewer-1.
- **The press keeps its lifecycle on the host** (`RD-168` property 2). `press.browser`'s disconnection row reads `--_press` at 0 on `.host` after the button is appended again. The list items give `usePress` their host, as property 6 says.
- **A standard group finds each member's native element in `nativeElements`,** which `useButtonBehavior` fills (`RD-168` property 3). It doesn't read the shadow root, and no member gains a method. The split button's two parts are an `mx-button` and an `mx-icon-button`, so `useButtonBehavior` covers them.
- **`Spring`'s JSDoc** has `RD-168` property 5's sentence, and `Spring` doesn't change.
- **`RD-168`'s status sentence** names #730, and `RD-156` carries its superseding paragraph.

## Next

The implementer repairs reviewer-1, and reviewer-2 when the architect doesn't rule otherwise. A recheck reads the repair, its mutation M8, and `verify` on the repair's head.
