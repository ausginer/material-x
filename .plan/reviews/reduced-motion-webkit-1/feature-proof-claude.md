# WebKit applies a change of reduced motion to elements connected afterwards (#617, #401 r5): feature proof

**Files were read at:** `775cdbb79`, the head of `material-x/reduced-motion-webkit-1`, detached in slot `e`, clean, after core and the other packages were built. **Diff reviewed:** `e2d372ee9..775cdbb79`, two commits:

- `7a334cd8b`: the repair in `src/core/utils/useCore.ts`, the rows, the pages, `accessibility.md`, a comment in `circular-progress-indicator.ts`, and the implementer's [report](../../reduced-motion-webkit-1/reduced-motion-webkit-report.md) with [`checks/r401-probes.txt`](../../reduced-motion-webkit-1/checks/r401-probes.txt);
- `775cdbb79`: `RD-84`'s status sentence.

**Governing records:** #401 r5, tier A, read with `.scripts/finding.ts`, with decisions at `e2d372ee9`, as the coordinator pinned them. It names [`repo:RD-84`](../../decisions/RD-84.md) property 4, and has properties 1 to 3 of its own. The coordinator asked for the repair, a listener that only WebKit needs, to be judged against `RD-84` and the repository's rules.

**Lens:** feature proof under the [engines rule](../../../.agents/docs/test-architecture.md#engines-in-development-and-in-review). `useCore` gives every material-x element its shadow root, so every material-x test file is affected. The unit's own files are the loading indicator's, the two progress indicators', `select-motion` and `switch-motion`. Nothing is repaired, and no record is amended. The evidence is in [`checks/`](checks/) and [`probes/`](probes/).

**Verdict: accepted at `775cdbb79`.**

- **`RD-84` property 4 and #401's properties 1 to 3 hold** in Playwright's WebKit, Chromium and Firefox. With the repair removed (m1), the four indicator rows fail in WebKit and pass in Chromium and Firefox, as #401 says of the engines.
- **The repair is within the repository's rules.** It is one listener in material-x's `src/core`, with no engine detection.
- **`reviewer-1`, tier B, routed to the architect:** property 2's row passes with the repair removed, in every engine. In WebKit, a select whose menu opened before it was removed leaves the next select with the old durations, and the repair fixes it. So property 2 holds, but no row would catch its loss. The row is the witness that #401 wrote, so the unit owes nothing more. The text of the witness is the architect's.
- **`reviewer-2`, tier C:** the headers of `select-motion.browser.test.ts` and `navigation-item-reduced-motion.browser.test.ts` describe a WebKit fault that the repair removes. It doesn't block.
- **`verify` run 47834393319 passes on the head**, in full mode ([CI](#ci)).

No baselines proposal exists for the unit, and none is owed: it changes no visual row.

## Scope

**Covered.**

- The diff, against `RD-84` property 4 and #401 r5's properties 1 to 3 and their witnesses.
- The listener against `RD-84`, `RD-125` property 1, `repo:RD-75` property 4 and `architecture.md`'s _Core runtime_.
- **Unmutated, in Chromium:** material-x's `browser` and `spec` projects, `Test Files 112 passed (112)`, `Tests 6408 passed | 13 skipped (6421)`.
- **m1 and the reviewer's probe,** in WebKit, Chromium and Firefox, one engine at a time, with nothing else running. Each run took the unit's five files and the probe ([`probes/run.sh`](probes/run.sh), [probe](probes/reviewer-stale-duration-probe.browser.test.ts), [transcript](checks/runs.txt)). The probe file was in `packages/material-x/tests/` only while it ran.
- **The follow-up that the coordinator relayed:** whether the stale durations in the headers of `select-motion` and `navigation-item-reduced-motion` are this fault.
- **Size:** `just size-reading` at the head and with `useCore.ts` from `e2d372ee9` ([table](checks/size.tsv)). The report has no size reading.
- `verify` on the head ([CI](#ci)).

**Not covered.**

- Safari on macOS and iOS, and a change of the system setting. Every reading is Playwright's emulation, as the report says.
- `@media (forced-colors: active)`, which has the same mechanism and isn't listened to. WebKit has no forced colors.
- A WebKit bug report. None is filed, and #401 lists it under _Not read_.

## The required properties

**The mechanism.** At module evaluation, `useCore.ts` adds a `change` listener to `matchMedia('(prefers-reduced-motion: reduce)')`. At each change it inserts `:host{}` at index 0 of the host sheet, which every `useCore` root adopts, and deletes index 0. The sheet ends as it was. The report's probes show that WebKit then evaluates the `@media` rules of each root that adopts the sheet again, those of its other sheets included. Every material-x shadow root comes from `useCore`: `useShadowDOM` and `attachShadow` appear in no other file of `src`.

| Property | Row | Head, three engines | m1 |
| --- | --- | --- | --- |
| `RD-84` 4: reduced motion turned on after #401's sequence | loading indicator, _"should keep only the rotation … (#401)"_ | pass | fails in WebKit, passes in Chromium and Firefox |
| #401 1: turned off after the sequence | loading indicator, _"should run every motion … (#401)"_ | pass | fails in WebKit, passes in Chromium and Firefox |
| #401 2: a select after the sequence | `select-motion`, _"should open with no duration in a select connected after … (#401)"_ | pass | **passes in every engine:** `reviewer-1` |
| #401 3: the linear indicator's row | _"should run only the lines … (#401)"_ | pass | fails in WebKit, passes in Chromium and Firefox |
| #401 3: the circular indicator's row | _"should run only the rotation and the arc … (#401)"_ | pass | fails in WebKit, passes in Chromium and Firefox |

**Property 3's other parts.**

- **The interim rows** are plain `it`, and `itFailsInWebKit` is gone from the three files.
- **The Safari sentences** are gone from the loading indicator's page and the two progress indicators' pages, and the three are gone from `accessibility.md`. `#401` appears in none of those files at the head. `select.mdx` had no such sentence at `e2d372ee9`, so there was nothing to remove.
- **`RD-84`'s status** names #617 for WebKit.

**The rows that connect an indicator before reduced motion changes** no longer say that they do so for #401. They pass in each engine.

## The listener against `RD-84` and the repository's rules

- **`RD-84`** states what an indicator does under reduced motion, not how. The listener changes no rule and no computed value: the sheet is the same before and after each change.
- **No engine detection.** The listener runs in every engine. In Chromium and Firefox it costs a style invalidation of the roots that adopt the host sheet, on each change of the setting. The full Chromium run, and CI's Chromium and Firefox jobs, pass with it.
- **`RD-125` property 1** puts a media query outside the rule, so the listener isn't a look at the tree around a host. It changes material-x's own sheet.
- **Where it is.** `repo:RD-75` property 4 and `architecture.md` keep a workaround where its users are, and `src/core/utils/useCore.ts` is the file that every user goes through. The comment names #401 and the mechanism, and gives no condition for deleting it. No WebKit bug is filed that one could name.
- **A listener at module evaluation** has a precedent: `src/core/animations/ripple/ripple.ts` evaluates `matchMedia('(forced-colors: active)')` at the same point.
- **Size,** Brotli: 42 of 54 rows change, from −42 to +88 bytes. `loading-indicator/loading-indicator` grows by 20, `select/select` by 22, `button/button` by 64 and `button/split-button` by 88. Material-x's `complete` shrinks by 42 ([table](checks/size.tsv)). The rows have no limits (`repo:RD-24`).

## The follow-up: the headers of `select-motion` and `navigation-item-reduced-motion`

The probe runs each sequence in a fresh document, which is what the two headers describe:

1. An earlier element runs its motion with reduced motion off: a select's menu opens and closes, or a navigation item's fill transitions.
2. The earlier element is removed, or kept connected.
3. Reduced motion is turned on, and a new element runs the same motion.

| Sequence | WebKit at the head | WebKit, m1 | Chromium and Firefox, head and m1 |
| --- | --- | --- | --- |
| select, earlier removed | menu `0s`, `0s`; `::after` `0s` | menu animation `0.138s, 0.348s`, transition `0.138s, 0.348s, 0.348s, 0.348s`; `::after` `0.348s` | `0s` each |
| select, earlier kept connected | `0s` each | `0s` each | `0s` each |
| navigation item, earlier removed | no fill transition, scale `[1, 1]` | fill transition running, scale `[0, 1]` | no transition, `[1, 1]` |
| navigation item, earlier kept connected | no transition, `[1, 1]` | no transition, `[1, 1]` | no transition, `[1, 1]` |

The faults that the headers describe are #401's: they occur only when no element was connected at the change, and only in WebKit, and the repair removes them. That is `reviewer-2`. The select's case is also `reviewer-1`'s evidence.

## Mutations

**Repeated in the three engines.** The mechanism is WebKit's, and the rule names media and style timing as engine-specific.

| Mutation | WebKit | Chromium | Firefox |
| --- | --- | --- | --- |
| m1: the listener inserts and deletes nothing (the repair's mechanism) | the 4 indicator rows fail; property 2's row passes | every row passes | every row passes |

- **Caught in WebKit and not in Chromium or Firefox.** The contract says why: #401's fault is WebKit's, and Chromium and Firefox apply the change without the repair. That isn't a finding.
- **Property 2's row survives m1 in each engine.** That is `reviewer-1`.
- **From the implementer's record:** the same m1 in WebKit, with the same four rows and the select's row passing, which match.

## CI

`verify` run 47834393319 on `775cdbb79`, event `pull_request`, concluded **success**, with `scope`'s _"mode: full"_. The run on `7a334cd8b` was cancelled. [Transcript](checks/ci.txt).

- **`chromium`** (job 146681819148): `Test Files 310 passed (310)`. The unit's five files and `navigation-item-reduced-motion` pass.
- **`firefox`** (job 146681819081): `Test Files 215 passed | 1 skipped (216)`. The same files pass.
- **`webkit`** (job 146681819262): `Test Files 214 passed | 2 skipped (216)`. The same files pass. The circular indicator's skip is a `skipIf(webkit)` row that was there at `e2d372ee9`.

## Findings

### `reviewer-1`: #401 property 2's row passes without the repair, and a sequence that opens the earlier select fails without it (tier B, routed to the architect)

- **Finding.** The row in `select-motion.browser.test.ts` draws an earlier select, removes it, turns reduced motion on, and opens a new select. In WebKit it reads `0s` with and without the repair. #401's witness for property 2 describes the same sequence, and its _Not read_ asked whether today's WebKit fails it: it doesn't.
- **Current behavior.** When the earlier select's menu has opened and closed before it is removed, WebKit without the repair opens the next select with durations from before the change:
  - the menu's animation, `0.138s, 0.348s`;
  - the menu's transition, `0.138s, 0.348s, 0.348s, 0.348s`;
  - the `::after` transition, `0.348s`.

  With the repair, each is `0s`. Chromium and Firefox read `0s` with and without the repair.

- **Why it is a problem.** Property 2 holds at the head, but the rows don't pin it: a change that removed the listener, or one that left the select out of it, would pass every row. The engines rule counts a mutation that survives as a finding.
- **Evidence.** [`probes/reviewer-stale-duration-probe.browser.test.ts`](probes/reviewer-stale-duration-probe.browser.test.ts), _select, earlier removed_, and [`checks/runs.txt`](checks/runs.txt), at `775cdbb79` and under m1, in the three engines.
- **Required property.** #401 property 2 has a witness that fails in WebKit when the repair's mechanism is removed. The row that the unit added is the one that #401's witness describes, so a change to the witness is the architect's, and this finding doesn't block #617.

### `reviewer-2`: two test files' headers describe a WebKit fault that the repair removes (tier C)

- **Finding.** `tests/select/select-motion.browser.test.ts`, which this unit changes, says that _"in WebKit, once a popover's animation has run in a document, an element that the same sheet styles afterwards keeps the animation's duration when `prefers-reduced-motion` starts to match"_. `tests/navigation/navigation-item-reduced-motion.browser.test.ts` says the same of the fill's transition. Both say that they run in a file of their own for it.
- **Current behavior.** At the head, WebKit applies the change in both sequences. Without the repair, it keeps the old durations, and only when the earlier element was removed before the change, which is #401's fault ([the follow-up](#the-follow-up-the-headers-of-select-motion-and-navigation-item-reduced-motion)).
- **Why it is a problem.** The headers state an engine fault that no longer occurs, and a cause that isn't the one the probe finds. The unit's own comments in the other files were updated, and these weren't.
- **Required property.** The two headers don't describe a fault that the code at the head doesn't have.
