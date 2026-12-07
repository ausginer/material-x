# #613, the shared settling finishes the animations of nested shadow trees: feature proof

**Files read at `7f5f42278`**, the head of `material-x/nested-settle-1` and of #613, from `origin`, detached in slot f. Diff reviewed: `origin/main...7f5f42278`, all of it.

Written by the reviewer on 2026-12-07.

**Governing records:**

- #552 r2, decisions at `c249c062a`. The body names no decision. Its required properties 1 to 3 and their witnesses are the contract.
- The implementer's [report](../../nested-settle-1/nested-settle-report.md) and its [mutation transcript](../../nested-settle-1/checks/settle-mutations.txt).
- The architect's [probe reading](../../nested-settle-1/checks/settle-probe.txt), for the 46 transitions of case B.

**Verdict: accepted at `7f5f42278`.** The repair meets properties 1 to 3 of #552 r2, with their witnesses. There is one finding, `reviewer-1` (tier C). It concerns no required property, and it doesn't block the merge.

- **`verify` run [47828537644](https://github.com/ausginer/material-x/actions/runs/47828537644) on `7f5f42278` passed** ([CI](checks/ci.txt)).
  - `chromium`, `firefox` and `webkit` passed. Each of the 29 affected files passed in each of the three jobs.
  - `visual/material-x (chromium)` passed all 22 visual files. The split button's sizes row passed.
  - The branch changes no reference image.
- **Property 2's row fails without each part of the mechanism, in the three engines.** Without the repair, without the first task, and with only the element's own shadow root read, the row reads the 46 transitions in Chromium, Firefox and WebKit.
- **No baselines proposal exists, and none is owed.** Every visual row passed against its reference on the head, and no reference changed. So property 3's re-recording clause doesn't arise, and the `baselines` pass has no image to inspect.

## Scope

- **Read:**
  - `settleAnimations` and `shadowRootsUnder` in `packages/material-x/tests/browser.ts`.
  - `tests/button/split-button-sizes.ts`, and the visual row it was moved from, for an unchanged fixture.
  - Property 2's row in `tests/button/split-button.browser.test.ts`.
  - The implementer's report and mutation transcript, and the architect's probe reading.
  - `verify`'s jobs on the head, from their logs.
- **Ran,** in slot f, one engine at a time with nothing else running ([transcript](checks/mutations.txt), [script](probes/mutate.py)):
  - The 29 affected files, unmutated, in Chromium: 29 passed, 2419 tests passed and 12 skipped.
  - Five mutations of the helper on the row's file in the three engines, and three over the 29 affected files in Chromium. F also ran on two files in Firefox and WebKit.
- **Affected files:** the test files that the unit adds or changes, and every non-visual test file that calls `settleAnimations` directly or through `focus-indicator.ts`, `link-form-parity.ts` or `support/disabled-press.ts`. That makes 29 files, listed in the transcript. The visual files are CI's.
- **Not read:**
  - Whether the matcher's first screenshot in the head's visual run already matched the reference. The log says only that the row passed.
  - Any engine other than Chromium for the visual rows. The visual project runs only there.

## Properties

### Property 1, the same image on every run of an unchanged head

Its witness is property 2's row and one pass of the visual row in `verify`'s `chromium` job on the head. The row holds (below). The split button's sizes row passed in job 146661478134. No job was run more than once.

### Property 2, no finite animation one frame after settling

The helper waits for one task, so the fixture's microtasks run before any style is read. It then reads the element, its light subtree and every shadow root under it, nested ones included. It finishes what is running and reads again until a read finds nothing.

The row builds the visual row's fixture with the same module and settles it as the visual row does. It waits one frame, then reads `getAnimations()` of every shadow root under the fixture with its own walk, not with the helper's. Its second case adds a style read while the fixture is built, as the probe's case C does.

| State of the helper | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| unmutated | passes | passes (CI) | passes (CI) |
| U: as at `c249c062a`, the same as at `cf5dba3fa` | both cases fail, 46 | both fail, 46 | both fail, 46 |
| T: without the first task | both fail, 46 | both fail, 46 | both fail, 46 |
| O: the element's own shadow root only | the style-read case fails, 46 | the same | the same |

- **The row fails at the commit the body names.** `tests/browser.ts`, `src/button` and `src/button-group` are the same at `cf5dba3fa` and `c249c062a`, and `src/` doesn't change between `c249c062a` and the head. So U is the helper that the body's witness asks the row to fail with.
- **The three engines agree.** Each of U, T and O is caught in each engine, by the same cases. Animation and timers, and custom element and slot timing, are mechanisms that engines implement differently.
- **O passes the first case in each engine.** Once the first task has let the group shape its members, no read starts the transitions, so there is nothing for the nested walk to finish. The second case is the one that shows the nested walk. The report's table says the same for Chromium.

### Property 3, the other visual rows

All 22 visual files of `visual/material-x (chromium)` passed on the head, and no `.png` changes on the branch. No row's capture changed, so no row is re-recorded and the record names none.

## Mutations

**Repeated in the three engines:** U, T and O, property 2's mechanism, as above. S and L, which survived and which I doubted, were also repeated. F hangs, so it ran per file in Chromium and on two of the files it hangs in Firefox and WebKit.

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| S: one pass, no re-read | survives: the row and the 29 affected files pass | the row passes | the row passes |
| L: the element's own animations and its light subtree's not read | survives: the row and the 29 affected files pass | the row passes | the row passes |
| F: finished animations that a `forwards` fill keeps aren't skipped | 7 spec files hang until the 150 s limit, among them `checkbox.spec` and `button-group.spec`. The other 22 pass | `checkbox.spec` and `button-group.spec` hang | the same |

F confirms the report's reason for the skip, in each engine: without it, each read finds the same finished animations again, and the test never ends. S and L are `reviewer-1`.

**Read from the implementer's Chromium record:** none beyond U, T and O. Those are the implementer's _unrepaired_, _no-task_ and _own-root_, and they read the same here.

## Findings

### `reviewer-1`

**Tier C. Two parts of the shared settling fail no row: the re-read until nothing is left, and the read of the element's own and its light subtree's animations.**

- **Current behavior.**
  - With S, `settleAnimations` finishes one read's animations and returns. Property 2's row and all 29 affected files pass in Chromium, and the row passes in Firefox and WebKit.
  - With L, `settleAnimations` reads only the shadow roots. The same files pass in the same engines.
  - The helper's comment and the report give the re-read's reason, _"Finishing an animation can also start another"_. No row or probe in the record shows a fixture where that happens. No row shows an animation on a light-DOM element of a fixture that the helper settles.
  - #552's witness for property 2 reads only the shadow roots under the fixture. So property 2's light-DOM part, _"any element of the fixture"_, has no witness, and the body asks for none.
- **Evidence:** [checks/mutations.txt](checks/mutations.txt), sections S and L.
- **Why it is a problem.** No visual row or behavior is affected. Two parts of a helper that every visual row relies on can be removed with no test noticing, and the record gives a reason for one of them with no case that shows it.
- **Required property.** Every part of the shared settling is either shown by a row that fails without it, or the record says why no row is owed.

## Baselines

No proposal is recorded for `material-x/nested-settle-1` at the head or before it. #613 carries no `record-baselines` label. With every visual row passing against an unchanged reference, the recording workflow would have nothing to propose. So the `baselines` pass wasn't launched, and nothing is pending.

## Limits

- The visual rows are read from CI alone, in Chromium.
- F's hang ran to the 150 s limit of each run. In Firefox and WebKit, it was read on two of the seven files that hang in Chromium.
