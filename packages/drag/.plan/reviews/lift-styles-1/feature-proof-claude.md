# PR #387, the lift writes only what promotion changed (`DRD-73`): feature proof

**Files were read at:** `c16d9255b`, the head of `drag/lift-styles-1` and of PR #387, detached in slot h. The implementation is `5304cf4de`, and the head changes only `DRD-73`'s status sentence. **Diff reviewed:** `bcc15498e..c16d9255b`, all of it.

**Governing records:**

- [`DRD-73`](../../decisions/DRD-73.md), with the owner's Q1 (a) and Q2 (a).
- The [plan](../../lift-styles-1/lift-styles-plan.md): its rows L1, L2, T1, T2 and M1 to M3, and work items 1 to 9.
- `DRD-68` property 3 for the ceilings, and the contract's _Lift_ and `DRI-9`.
- The implementer's [report](../../lift-styles-1/lift-styles-report.md).

**Lens:** feature proof. Every claim below comes from my own reading or from a run I made, unless it says it is read from CI or from the implementer's record.

- **Runs:** in [`checks/`](checks/).
- **Scripts:** in [`probes/`](probes/).
  - `mutate.sh` applies one mutation, rebuilds drag when the mutation is drag's, runs the witnesses' files in one engine, and restores.
  - `full.sh` runs the whole drag suite and Material X's `tests/list/` under one mutation.
  - `probe.sh` copies `promotion-events.browser.test.ts` into `packages/drag/tests/` while it runs, and removes it afterwards.
- **Restoring:** each mutation was restored with `git checkout --`, and drag was rebuilt from the head afterwards. `git status` was clean before this record.

**Verdict: the implementation follows `DRD-73` and the plan, and every witness reproduces in the three engines. The unit isn't ready to merge, because of one Tier A finding that is `DRD-73`'s design rather than the implementation's, and so is routed to the architect:**

- **`reviewer-1`, Tier A, routed:** promotion now computes the visual's style with the user agent's values before the lift writes the old ones back. On a visual whose own rules don't set `color`:
  - a descendant's `color` transition that is running at the grab is cancelled and replaced, in the three engines;
  - an idle one fires transition events that it didn't fire before, in Chromium and Firefox.

  The report's observation is that finding. Its _"Nothing animates"_ holds only for the idle case.

- **`reviewer-2`, Tier B:** no row guards property 2's per-entry timings. Two mutations survive the whole drag suite and Material X's list tests in the three engines, and each changes what the lift writes.
- **`reviewer-3`, Tier B:** `mx-sortable-list`'s JSDoc says that an item takes the reorder colors in a pointer drag. With a page's popover rule that sets `color` or `background-color`, it keeps its resting colors (`DRD-73`'s first cost), and the JSDoc doesn't say so.
- **What holds:**
  - Q1 (a) and Q2 (a) as written.
  - The committed `lift.ts` holds no mutation.
  - Only the seven lifting rows' ceilings moved, each to its reading, and the record states the owner's approval.
  - The two changed `list-roles` rows assert what `DRD-73` says.
  - The Material X sizes reproduce byte for byte.
  - CI's full `verify` on `5304cf4de` passed, and the affected files pass in its `firefox` and `webkit` jobs.

## Scope

- **Read:**
  - `lift.ts` whole, around `acquire`.
  - `measure.ts`'s budgets, the contract's and the README's changed sentences.
  - The two style sheets, `sortable-list.ts`'s _Lift_ bullet, and every new or changed row.
  - `DRD-73`, `DRD-68`, the plan and the report.
- **Ran, one engine at a time:**
  - **Unmutated, Chromium:** the whole drag suite (70 files, 1262 tests) and Material X's `tests/list/` browser and spec projects (7 files, 982 tests). All pass.
  - **Mutations:** nine, each in Chromium, Firefox and WebKit, against the witnesses' files. The two that survived ran again against the whole drag suite and Material X's `tests/list/` in Chromium.
  - **A promotion probe** in the three engines: at the head, with `a20aa1ed3`'s `lift.ts`, and under the two surviving mutations.
  - **Sizes:** drag's `just size` at the head, and Material X's `size-limit --json` at `a20aa1ed3` and at the head.
- **Not read:** screen readers, Safari, Storybook rendered, and the visual project, which is CI's. No visual row draws a list.

## The container crash

**The committed `lift.ts` holds no mutation.**

- `git diff a20aa1ed3 5304cf4de -- packages/drag/src/lift.ts` is the design's two parts and nothing else.
- The only `transition` write is `visual.style.transition = transition` (`lift.ts:370`).
- Every `'none'` left in the file is `translate`, `rotate`, `scale`, or the fallback of the filtered list (`lift.ts:301`).
- The unmutated suites pass, and each mutation below changes results from that baseline.
- `5304cf4de..c16d9255b` changes only `DRD-73.md`.

## Witnesses, re-run

The three engines agree on every row. The mutations come from [`probes/mutate.sh`](probes/mutate.sh), and the runs are in [`checks/mutations-chromium.txt`](checks/mutations-chromium.txt), [`checks/mutations-firefox.txt`](checks/mutations-firefox.txt) and [`checks/mutations-webkit.txt`](checks/mutations-webkit.txt). The report's record matches each row.

| # | Mutation | Failed, in Chromium, Firefox and WebKit |
| --- | --- | --- |
| L1 | every `UA_PROPS` copied (`if (true \|\| …)`) | `lift.browser.test.ts:53` (L1), and M1's two rows, `sortable-list.spec.browser.test.ts:139`, for a static item and by its handle |
| L2 | no copy (`if (false && …)`) | `lift.browser.test.ts:69` (L2) |
| T1 | `transition: none` back | `lift.browser.test.ts:83` (T1); M2, `sortable-list.browser.test.ts:1173`; both rows at `:3194` that time the elevation by the landing's pair |
| T2 | no transition written, so the visual's whole list stays | `sortable.browser.test.ts:1295`, _should keep the lifted visual under the pointer with a transition on the item_ |
| M3 | the deleted list rule back, with its `!important` | `sortable-list.browser.test.ts:1186` (M3) |
| — | `LIST_SEPARATOR` splits on every comma | **survives:** `reviewer-2` |
| — | a shorter list doesn't repeat (`list[i]`) | **survives:** `reviewer-2` |

M1 and M2 ran on drag rebuilt with the mutation. Every mutation is repeated in the three engines, because transitions and the popover's user-agent style are mechanisms that engines implement differently. None is read from the implementer's record alone.

**CI:** `verify` run 46617675240 on `5304cf4de` passed, the last commit that changed more than records. Its `firefox` job (142539250169) and `webkit` job (142539250458) each ran 151 files and skipped 1. Each affected file is marked `✓` in both jobs:

- drag's `lift.browser.test.ts` and `sortable.browser.test.ts`, in its `browser` and `consumer` projects;
- Material X's `sortable-list`, `sortable-list.spec`, `list-roles`, `list-item`, `list-item.spec`, `list-item-selected` and `list-item-overflow.spec`.

## Size

**Drag** ([`checks/drag-size.txt`](checks/drag-size.txt)):

- `just size` at the head exits 0. Each reading equals the ceiling in `bench/size/measure.ts`.
- The seven rows that moved are the lifting rows: _draggable + lift_, _example: drop zone_, _freeDrag_, _freeDrag + bounds + landing_, _sortable + y_, _sortable + xy_ and _complete_. They moved by +117 to +131 against their old ceilings.
- The control, _example: resize handle_ and _example: canvas group_ didn't move, and their readings equal their ceilings.
- `DRD-68` property 3 asks for each ceiling at its reading after the unit's last change, and that holds.
- The report states the approval: _"The owner approved the raise on 2026-11-30 ("(a)"), relayed by the coordinator. Under `DRD-68` property 3…"_ (`lift-styles-report.md`, §Size).

**Material X** ([`checks/material-x-size.txt`](checks/material-x-size.txt)): 26 rows were compared between `a20aa1ed3` and the head, each with drag built from that commit.

| Row                     | Before | After | Delta |
| ----------------------- | -----: | ----: | ----: |
| `list/sortable-list`    |  10056 | 10162 |  +106 |
| `complete`              |  29715 | 29851 |  +136 |
| `list/list-item`        |   2853 |  2832 |   −21 |
| `list/list-button-item` |   5035 |  5022 |   −13 |
| `list/list-link-item`   |   5250 |  5204 |   −46 |

The other 21 rows don't change. That matches the report, and these rows have no ceiling (`RD-24`).

## The change outside the plan's file list

`tests/list/list-roles.browser.test.ts` replaces _should take the reorder container and label colors with %s_ over its three rule cases with three rows:

- **With no page rule,** the reorder colors, as before.
- **With a page rule for popovers** (`POPOVER_RULE`, which sets `color: blue` and `background: red`), the resting colors from before the lift. That is `DRD-73`'s first cost: the page's rule outranks the host's, promotion changes the colors, and the lift copies the resting ones.
- **With the consumer's rule on the item** (`#s { … background-color: rgb(0, 0, 255) }`), the page's background color. That is `DRD-73`'s Material X bullet: _"A page's `background-color` or `color` on an `mx-list-item` applies over the reorder colors."_

Each new assertion is what `DRD-73` decides, so the edit is the decision's consequence, not a weakened row. The other rows the plan names, _should keep a page's background-color and color on a static item_ and _should keep a static item's own background-color and color with a page rule for popovers_, are unedited and pass.

## Findings

### `reviewer-1` — Tier A, routed: promotion disturbs a descendant's `color` transition

- **Finding:** `acquire` now reads `UA_PROPS` after `showPopover` (`packages/drag/src/lift.ts:397`) and writes the copies after that (`lift.ts:401–405`). The read computes the visual's style once with the user agent's `[popover]` values. On a visual whose own rules don't set `color`, the visual's `color` becomes `CanvasText` for that style change. A descendant that inherits `color` and has a `color` transition sees a change and a change back in one task. At `a20aa1ed3`, the copies were written before promotion, so no style was ever computed with the user agent's values.
- **Evidence:** [`probes/promotion-events.browser.test.ts`](probes/promotion-events.browser.test.ts), run by [`probes/probe.sh`](probes/probe.sh), results in [`checks/promotion-probe.txt`](checks/promotion-probe.txt). The setup is a row of `makeList` in a list with `color: rgb(5, 5, 5)`, with a child `<span>` that has `transition: color 1s linear`.

  | Case | Engine | Head | `a20aa1ed3`'s `lift.ts` |
  | --- | --- | --- | --- |
  | Idle child, events through two frames after the grab | Chromium | `transitionrun`, `transitionstart`, `transitioncancel` | none |
  |  | Firefox | `transitionrun`, `transitionstart`, `transitionend` | none |
  |  | WebKit | none | none |
  | Child with a running `color` transition at the grab | all three | the running transition is cancelled (`playState` `idle`), and a new one runs | the same transition keeps running |

  In the idle case the child's color after two frames is the same as before the grab, and it has no animation left, in all three engines.

- **Why it is a problem:**
  - The contract's _Lift_ is _"Top-layer promotion of the visual, with the visual's rendering preserved"_, and `DRD-73` property 1 says that _"the rendering at promotion is the same as today's"_. A transition that the page had running inside the visual is restarted by the grab, so what the descendant renders over time changes.
  - A page that listens for transition events on the visual's content receives events for a change that the page never made. Which events arrive depends on the engine.
- **Whose:** the read after promotion is `DRD-73` property 1 and the plan's design (_"After `showPopover` it reads them again"_), so the implementation does what was decided. Whether this is accepted as a cost of property 1, or whether the design changes, is the architect's call. `CONTRIBUTING.md` §13 makes an observable-timing change a design finding.
- **Required property:** promotion changes nothing that the visual's descendants observe, neither their transitions nor their transition events. If that doesn't hold, `DRD-73`'s costs state what does change.

### `reviewer-2` — Tier B: no row guards property 2's per-entry timings

- **Finding:** two mutations of property 2's mechanism survive every row in the three engines:
  - `LIST_SEPARATOR` (`packages/drag/src/lift.ts:94`) changed to `/,\s*/u`;
  - the repetition `list[i % list.length]` (`lift.ts:295`) changed to `list[i]`.
- **Evidence:**
  - **Surviving the witnesses' files:** both mutations, in the three engines (the `split-plain` and `no-repeat` sections of the three `checks/mutations-*.txt`).
  - **Surviving the whole suites:** both mutations, against the whole drag suite (70 files, 1262 tests) and Material X's `tests/list/` (8 files, 993 tests), in Chromium ([`checks/surviving-mutations-full-chromium.txt`](checks/surviving-mutations-full-chromium.txt)).
  - **The behavior each changes:** the probe's third case shows it ([`checks/promotion-probe.txt`](checks/promotion-probe.txt), `PROBE lists`).

    | Mutation | Visual | Head | Mutation | Engines |
    | --- | --- | --- | --- | --- |
    | split on every comma | `transition: --probe-a 1s cubic-bezier(0.2, 0, 0, 1), translate 1s linear` | inline `--probe-a 1s cubic-bezier(0.2, 0, 0, 1)` | inline empty, because the written value is invalid, so the visual's `translate` transition runs during the lift | the three |
    | no repetition | `transition-property: --probe-a, --probe-b, opacity; transition-duration: 1s` | inline `--probe-a 1s linear, --probe-b 1s linear` | `--probe-b` gets no duration and stops (`1s, 0s`) | Chromium and Firefox |

  - **WebKit and the second case:** the probe's second grab, on `r1`, didn't lift the row, even with `a20aa1ed3`'s `lift.ts`. That is a fault of the probe, so WebKit has no reading for the repetition.
- **Why it is a problem:**
  - Property 2 keeps each custom-property transition _"with its duration, timing function, delay and behavior"_. T1 and M2 use one entry, `linear` in T1, and the item's own list in M2. Neither has a function timing next to a standard property's transition, or a shorter list.
  - The first mutation breaks `DRI-9`'s _authored transitions_ for a visual that has a custom-property transition with a `cubic-bezier()`, `steps()` or `linear()` timing next to a standard property's transition.
  - `mx-list-item`'s `--_level` transition takes its easing from `expressive.slow-spatial` (`sortable-list.browser.test.ts:3221`). Under the mutation the item gets no inline transition at all. That is harmless today only because the item's host transitions nothing else.
  - No row would catch either regression.
- **Required property:** a row fails when the inline transition loses a custom-property entry's function timing, and when a shorter longhand list doesn't repeat.

### `reviewer-3` — Tier B: the JSDoc's reorder colors don't hold under a page's popover rule

- **Finding:** `packages/material-x/src/list/sortable-list.ts:64–66` says _"In a pointer drag, an item that isn't disabled takes Material's reorder colors. A page's `color` and `background-color` on an `mx-list-item` replace them."_ With a page rule that matches popovers and sets `color` or `background-color`, the lifted item keeps its resting colors and shows no reorder colors.
- **Evidence:** `DRD-73`, the first cost, and the row _should keep the resting colors with a page rule for popovers_ (`list-roles.browser.test.ts`), which asserts it and passes.
- **Why it is a problem:** an integrator who reads the component's documentation expects the reorder colors whenever no rule on `mx-list-item` itself sets the colors. The bullet's last sentence, _"A page's popover rule that sets other properties, such as `box-shadow`, applies"_, doesn't say what a popover rule that sets the colors does. Before this unit the `!important` made the documented behavior true. The plan prescribed the bullet's new text, so the gap is the plan's, not the implementer's.
- **Required property:** the component's documentation states what a page's popover rule for `color` or `background-color` does to the lifted item.
