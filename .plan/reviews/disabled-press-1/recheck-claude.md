# A press on a disabled button or link (#559): recheck of the feature proof

**Files read at:** `337520e09`, the head of `material-x/disabled-press-1`, pulled in slot e on 2026-12-05. The delta is `0ade97060..337520e09`. Each mutation was written into slot e's sources and restored after its run, and the tree is clean. Browsers: Playwright's Chromium, Firefox and WebKit, one engine at a time.

**Governing records:**

- #166 r2 and #167 r2, read with `.scripts/finding.ts`. Neither body names a decision, so nothing is read at `0ade97060` but the plan.
- The [plan](../../disabled-press-1/disabled-press-plan.md)'s ruling of 2026-12-05 on the [feature proof](feature-proof-claude.md)'s `reviewer-1` and `reviewer-2`.
- The implementer's [notes](../../disabled-press-1/implementation-notes.md), with `checks/witness-connected-group.txt` and `probes/witness-connected-group.sh`.

Evidence: [`checks/recheck-337520e09.txt`](checks/recheck-337520e09.txt), from [`probes/recheck-mutations.sh`](probes/recheck-mutations.sh) and [`probes/connected-inner-corner.browser.test.ts`](probes/connected-inner-corner.browser.test.ts).

**Verdict: `reviewer-1` and `reviewer-2` are repaired, and #167 r2's new witness reads as its body says in the three engines. One new finding, `recheck-1`, tier B:** the connected group's guard is in two places, and the rows catch the removal of only one of them. It goes to the architect, as `reviewer-1` did. `verify` passed on the head.

## `verify`

Run [47562317696](https://github.com/ausginer/material-x/actions/runs/47562317696) on `337520e09` (`pull_request`) **passed**. The jobs:

- `chromium` (145806381110): 268 files passed;
- `firefox` (145806381171) and `webkit` (145806381147): 188 files passed and 1 skipped in each.

In each engine, the affected files pass: `button-disabled-press` (145 rows), `fab-disabled-press` (7) and `list-item` (23).

**Acceptance.** Every property of #166 r2 and #167 r2 holds at `337520e09`, and `verify` passes there. I don't accept while `recheck-1` is open. If the architect rules that this unit owes no row for it, nothing else that this recheck read prevents acceptance at `337520e09`.

## reviewer-1 — repaired

- **The rows.** `button-disabled-press.browser.test.ts` adds two `describeDisabledPress` cases. Each is an `mx-button` that is the first, or the middle, of three in a disabled `mx-connected-button-group`, and `selectParts` gives all three members. So the radius rows read the four corners of each member, as #167 r2 property 2's witness asks. `createDisabledFixture`'s `tag` is now `selector`, and its only use is `querySelector`, so the existing cases read as before.
- **Unmutated.** In Chromium, `button-disabled-press`, `fab-disabled-press` and `list-item` pass: 3 files, 175 rows. `button-disabled-press` passes 145 rows in each engine. The one exception is in WebKit, below.
- **The implementer's witness, repeated in the three engines.** I removed the guard in both its places: the group token renderer's pressed path (`button-group/styles/utils.ts`) and the connected sheet's rule. The radius row while pressed fails in both cases, and no other row fails, in each engine. That matches `checks/witness-connected-group.txt`.
- **Contract.** #167 r2 property 2's witness is met as worded. Each row fails in each engine with the guard on the group's pressed member removed.

## reviewer-2 — repaired

`implementation-notes.md` §Size now names both causes of the text field's +19 B: the ripple's `internals` read, and DP-D2's guarded selectors in `mx-icon-button`'s sheets. A new subsection, _The connected group's rows_, records the witness above.

## Mutations

**Repeated in the three engines:**

| Mutation | Rows that fail, in each engine |
| --- | --- |
| The guard in both places (the implementer's witness) | 2: the radius row while pressed, first and middle |
| The renderer's pressed path alone | 2: the same rows |
| The connected sheet's `::slotted(:active)` alone | **0, survives**: `recheck-1` |

The engines agree in every mode, and the probe reads the same values in each.

**Read from the implementer's record and not repeated:** none.

The feature proof's other mutations stand: no source changes in the delta.

## recheck-1 — tier B: the connected sheet's half of the pressed guard has no row

- **Current behaviour.** The guard on a disabled member's pressed inner corners is two selectors. The renderer's selector keeps the pressed token off `--_inner-corner-corner-size`. The sheet's selector keeps the member's `--_inner-corner` from switching to `--_inner-corner-corner-size`. The probe uses three members, and a consumer's `--md-button-group-inner-corner-size: 12px` on the group, and removes only the sheet's guard. A press on the disabled group's first member then changes its inner corners from 12px to 8px, and a press on its middle member changes its four corners from 12px to 8px. Chromium, Firefox and WebKit read the same values. Without the consumer's property, or with the guard in place, nothing changes. Every row of `button-disabled-press` passes in each engine with that guard removed. The new rows set no `--md-button-group-inner-corner-size`. Without it, a member's `--_inner-corner` already resolves to `--_inner-corner-corner-size`, so the sheet's switch to it changes nothing.
- **Contract.** #167 r2 property 2: while an element is disabled, from either source, pressing it changes no border radius of its `.host`. `--md-button-group-inner-corner-size` is public: `connected-button-group.ts` documents it with `@cssprop`, and `ButtonGroupCore.ts` types it. DP-D2 guards the button groups' `::slotted(:active)` rules.
- **Why it is a problem.** The guard can lose one of its two parts, and no row fails, though a consumer who sets a documented property then sees the press that #167 property 2 forbids. The property holds at `337520e09`. The witness in the body is met as worded, because removing the whole guard, or the renderer's part, fails the rows. So this is a gap in the instrument and not a broken property.
- **Evidence.** [`checks/recheck-337520e09.txt`](checks/recheck-337520e09.txt), the modes `sheet` and `none` of each engine, in its `READ` lines and in the file's results.
- **Required property.** A row fails in each engine when the connected sheet's `::slotted(:active)` guard alone is removed.
- **Routing.** The architect decides whether this unit or #167 owes that row.

## An unreproduced failure in WebKit

In the unmutated WebKit run of `button-disabled-press`, one row failed once: _"disabled mx-split-button by its own disabled, at… pressed > should start no ripple when pressed"_. The name is truncated in the output. The delta doesn't change that case, and it didn't fail again: three more runs of the file passed 145 rows, and eight runs of the split button's rows passed 14 each. The probe kept only the failing row's name, so I have no error message. It isn't a finding. If it happens again in CI, it is a flaky row.

## Scope

- **Covered:**
  - the delta, line by line;
  - the two new cases and the helper's rename;
  - the affected files, unmutated in Chromium, and `button-disabled-press` in the three engines;
  - the guard, whole and in each of its two places, in the three engines;
  - my inner-corner probe in the three engines;
  - the notes' §Size and their new subsection;
  - `verify` on the head.
- **Not covered:**
  - everything that the feature proof covered and that the delta doesn't change;
  - the standard group's guard, which the ruling leaves without a row;
  - visual rows, which are CI's;
  - Safari, touch and pen.
