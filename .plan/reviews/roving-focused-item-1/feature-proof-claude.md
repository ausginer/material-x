# Roving focus asks its items whether focus is in them (#616, #554 r2): feature proof

**Files were read at:** `ae5fc05f5`, the head of `core/roving-focused-item-1`, detached in slot `e`, clean. **Diff reviewed:** `e2d372ee9..ae5fc05f5`, two commits:

- `06f4fafa5`: the repair in `packages/core/src/controllers/useRovingTabindex.ts`, and #554's rows in `packages/material-x/tests/button-group/button-group.browser.test.ts`;
- `ae5fc05f5`: `RD-125`'s status sentence.

**Governing records:** #554 r2, tier C, read with `.scripts/finding.ts`, with decisions at `e2d372ee9`, as the coordinator pinned them. It names [`repo:RD-125`](../../decisions/RD-125.md) properties 1 and 6. The implementer's account is in the pull request's description. The branch has no report.

**Lens:** feature proof under the [engines rule](../../../.agents/docs/test-architecture.md#engines-in-development-and-in-review). The unit changes `useRovingTabindex`, which `mx-connected-button-group` and search's view use. So the affected files are the button group's browser file, which carries the rows, core's `useRovingTabindex` rows, and material-x's `tests/button-group` and `tests/search`. Nothing is repaired, and no record is amended. The evidence is in [`checks/`](checks/) and [`probes/`](probes/).

**Verdict: the review accepts the change at `ae5fc05f5`, and the unit waits for a `verify` run that passes on that head.**

- **Properties 1 and 2 hold** in Chromium, Firefox and WebKit. Property 1's row fails with the controller at `e2d372ee9`, and property 2's row fails when the getter finds no item, in each engine.
- **`RD-125` property 1 holds for the new getter,** and `ae5fc05f5`'s status sentence is right.
- **`verify` run 47834263347 fails on the head,** in one WebKit row of `tests/button/button-disabled-press.browser.test.ts`, which no affected file holds. It passes three times out of three locally in WebKit at the head. The same row, in another of its cases, failed in WebKit on `main` at `da853fbc0`, before this unit. The affected files pass in each engine's job ([CI](#ci)). This is `reviewer-1`, tier B, which is older than this unit and doesn't block it.
- **`reviewer-2`, tier C:** the unit has no report on its branch. It doesn't block.

No baselines proposal exists for the unit, and none is owed: it changes no visual row.

## Scope

**Covered.**

- The diff, against #554 r2 properties 1 and 2 and their witnesses, and `RD-125` properties 1 and 6.
- **Unmutated, in Chromium:** core's `tests/controllers/useRovingTabindex.browser.test.ts`, `Tests 177 passed (177)`. Material-x's `tests/button-group` and `tests/search`, `Test Files 15 passed (15)`, `Tests 598 passed (598)`.
- **m1, m2 and the reviewer's probe,** in Chromium, Firefox and WebKit, one engine at a time, with nothing else running. Core was rebuilt for each mutation and after it ([`probes/run.sh`](probes/run.sh), [probe](probes/reviewer-roving-probe.browser.test.ts), [transcript](checks/runs.txt)). The probe file was in `packages/material-x/tests/button-group/` only while it ran.
- **CI's WebKit failure,** reproduced in WebKit at the head, that file only, three times.
- `verify` on the head, and the eight latest failed `verify` runs for the same row ([CI](#ci)).

**Not covered.**

- Safari. It needs macOS.
- A window that loses system focus while its document keeps a focused element, as when the user switches to another application. `:focus-within` and `activeElement` can disagree there, and a headless engine doesn't show it. The probe's nearest case moves focus to another frame of the runner's page. There the test document's `activeElement` leaves the member too, so the controller at `e2d372ee9` and at the head give the same tab stop.
- #554's _Not read_: the controller's use of the global custom element registry.

## The required properties

**Property 1, while `useRovingTabindex` chooses the tab stop, it reads the `activeElement` of no document and of no shadow root but the host's own: holds.**

- **The repair.** `RovingItems.focused` returns the first of the controller's items that matches `:focus-within`, in place of the item that holds the host's root's `activeElement`. `holding()` had found the first item in the same order that contains the element, so the getter picks the same item whenever the two reads agree.
- **The witness** is the row that #554 asks for: an `mx-connected-button-group`, with focus on a member that isn't its value, gets a new `value`, in the document and in the shadow tree of a page's element. The getters of `Document.prototype` and `ShadowRoot.prototype` are wrapped only while the attribute is set, and the row counts each read whose receiver isn't the group's own shadow root. It passes at the head in each engine. It fails with the controller at `e2d372ee9` (m1) in each engine and in both places, with one read.

**Property 2, the focused item keeps the tab stop wherever the composite is: holds.**

- **The row** expects `[-1, 0, -1]` after the change, in the document and in a shadow tree. It passes at the head and under m1 in each engine, as #554 expects.
- **m2,** a getter that finds no item, fails it in each engine and in both places, with `[-1, -1, 0]`.
- **Not one row with property 1's.** #554's witness says that property 1's row _"also expects"_ the tab stop. The unit puts that expectation in a second `it`, with the same fixture and the same change. The pull request gives the reason: `CONTRIBUTING.md` gives each `it` one behavior. The two rows assert what the one row would, so this review doesn't report it.

**`RD-125`.**

- **Property 1.** `:focus-within` on an item reads the item's own state. `RD-125`'s ruling at `7199c795d` said the same of the item in drag's case: it _"reads the item alone"_. The items are the elements assigned to the group's slot, or the nested items that `RD-116` makes an exception for search. The getter reads no root.
- **Property 6.** The third place it lists is _"`useRovingTabindex`: its `focused` getter"_. `ae5fc05f5` adds _"**Implemented** by #616 for its third place, `useRovingTabindex`'s `focused` getter"_ to the status, and leaves the other places as they were.

## Mutations

**Repeated in the three engines.** Focus is a mechanism that the rule names as engine-specific.

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| m1: core's `useRovingTabindex.ts` as at `e2d372ee9` (property 1's mechanism) | property 1's row fails in both places, with 1 read | the same | the same |
| m2: the `focused` getter returns no item (property 2's mechanism) | property 2's row fails in both places | the same | the same |

**From the implementer's record:** m1 in Chromium, in the pull request's description, which matches. No mutation survived, and none was caught in one engine and missed in another.

## CI

`verify` run 47834263347 on `ae5fc05f5`, event `pull_request`, concluded **failure**, with `scope`'s _"mode: full"_. The run on `06f4fafa5` was cancelled. [Transcript](checks/ci.txt).

- **`chromium`** (job 146681346481): `Test Files 310 passed (310)`. Core's `useRovingTabindex` rows pass, 177 tests. The button group's browser file passes, 41 tests, and the search files pass.
- **`firefox`** (job 146681346558): `Test Files 215 passed | 1 skipped (216)`. The same affected files pass.
- **`webkit`** (job 146681346567): `Test Files 1 failed | 213 passed | 2 skipped (216)`. The same affected files pass. The failure is `tests/button/button-disabled-press.browser.test.ts` > _disabled mx-link-icon-button in a disabled mx-co… pressed_ > _should start no ripple when pressed_: _"expected 2 to be +0"_, `readRippleAnimations` at `tests/support/disabled-press.ts:223`.

## Findings

### `reviewer-1`: a WebKit row of `button-disabled-press` fails now and then, on `main` as on this branch (tier B, older than this unit)

- **Finding.** _"should start no ripple when pressed"_, in `tests/button/button-disabled-press.browser.test.ts`, sometimes reads two ripple animations in WebKit for a disabled button in a disabled `mx-connected-button-group`.
- **Current behavior.**
  - It failed in `verify` run 47834263347 on `ae5fc05f5`, for _disabled mx-link-icon-button in a disabled mx-co…_.
  - It failed in run 47810226213 on `main` at `da853fbc0`, before this unit, for _disabled first mx-button of three, the group's i…_.
  - It passed three times out of three in WebKit at `ae5fc05f5`, locally.
  - Of the eight latest failed `verify` runs, only those two carry it.
- **Why it is a problem.** `verify` gates every merge, and a row that fails without a change fails units that don't touch it. A failure that is always read as noise could also hide a real one.
- **Evidence.** [`checks/ci.txt`](checks/ci.txt) and [`checks/runs.txt`](checks/runs.txt).
- **Required property.** The row's result in WebKit depends only on the code that it tests. This finding outlives the branch, so the architect registers it if it isn't already registered. No open issue was found by searching for the row's title.

### `reviewer-2`: the unit has no report on its branch (tier C)

- **Finding.** The unit's account, including the m1 run at `e2d372ee9` and the reason for the second `it`, is in the pull request's description only. `git diff --stat e2d372ee9 ae5fc05f5` shows `RD-125.md`, the controller and the test file.
- **Why it is a problem.** The [handoff](../../../.agents/docs/handoff.md#record-the-handoff) puts substantive results in a `.plan/` record, with the head, `verify`'s state and the witnesses' results. #607's feature proof found the same, as its `reviewer-2`.
- **Required property.** The unit's report is on its branch, with its head, `verify`'s state on it and its witnesses' results.
