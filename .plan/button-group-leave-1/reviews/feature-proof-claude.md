# PR #422, a button taken out of a button group drops the group's disabled, colour, size and shape (#413 r2): feature proof

**Files were read at:** `ddcda9dd1`, the head of `material-x/button-group-leave-1` and of PR #422, in slot e, equal to `origin`. **Diff reviewed:** `76d414a5d..ddcda9dd1`, all of it. `76d414a5d` is the merge base with `origin/main`. `6ed7aac6f` is the code change, and `ddcda9dd1` adds the report and its checks ([§1](checks/feature-proof-checks.txt)).

**Governing records:**

- #413 at revision 2, read with `node .scripts/finding.ts 413 r2`, with Amendments 1 and 2. Its body names no decision.
- The architect's [plan](../button-group-leave-plan.md), at `c875c806f`, approved by the owner. The coordinator relayed the owner's confirmation that a switch keeps its `checked` attribute when it leaves a group.
- The implementer's [report](../button-group-leave-report.md) and its `checks/`.

**Lens:** feature proof. Every claim below is my own reading or comes from a run I made, unless it says it is read from CI or from the implementer's record.

- **Runs and readings:** [`checks/feature-proof-checks.txt`](checks/feature-proof-checks.txt), §1 to §9.
- **Probe:** [`probes/review-probe-413.browser.test.ts.txt`](probes/review-probe-413.browser.test.ts.txt), nine readings beyond #413's rows. I put it in `tests/button-group/` for the runs and removed it afterwards.
- **Mutations:** [`probes/mutate-413.ts.txt`](probes/mutate-413.ts.txt).
- **Builds and cleanup:** the package builds were rebuilt in slot e before any run. `git status` was clean after the runs.

**Verdict: the change meets #413 r2's properties 1 and 2, and its witnesses reproduce in Chromium, Firefox and WebKit.** Each of the implementer's five claims reproduces. Two Tier C findings don't block the merge:

- **`reviewer-1`, for the architect.** The writer also repairs two defects that no row guards: the overlap of the two sources inside a group, and a button moved straight from one group into another. A mutation that brings back the first survives all 537 committed button and button-group rows in the three engines.
- **`reviewer-2`, for the implementer.** `useButtonCore`'s JSDoc says that a button that no group contains has only its own values. A disconnected button, and a button in a second group before that group's join, still have the earlier group's values.

**CI:** `verify` run 46867655648 tested `bfbe78c7`, the merge of `ddcda9dd1` into `f158bb6ad`, and passed. #413's file and every button and button-group file pass in its `chromium`, `firefox` and `webkit` jobs.

## Scope

- **Read:**
  - the two changed source files;
  - the new test file;
  - core's `useContext` and `switchState`;
  - `useSwitchCore`'s context effect;
  - the helper's users, which are `useButtonCore` and `useSwitchCore` ([§1](checks/feature-proof-checks.txt)).
- **Ran, one engine at a time, with nothing else running:**
  - **Unmutated, Chromium:** #413's file passes 14 of 14. `tests/button` and `tests/button-group` pass 537 of 537 in the behaviour and spec projects ([§3](checks/feature-proof-checks.txt)).
  - **Five mutations, in the three engines,** over #413's file and the probe ([§4](checks/feature-proof-checks.txt)).
  - **The surviving mutation in Chromium,** over the whole of `tests/button` and `tests/button-group` ([§5](checks/feature-proof-checks.txt)).
  - **The probe, unmutated,** in the three engines ([§6](checks/feature-proof-checks.txt)), and in Chromium at the base, with `ButtonCore.ts` and `useContext.ts` from `c875c806f` ([§7](checks/feature-proof-checks.txt)).
  - **`just size-reading`** at the head ([§8](checks/feature-proof-checks.txt)).
- **From CI:** `verify` 46867655648 ([§9](checks/feature-proof-checks.txt)).
- **Not covered:**
  - The visual project, which is CI's. No drawn value changes.
  - Format, lint and typecheck, which are read from CI's `static` job.
  - The size reading at the base, which is read from the record. The head's reading equals the record's in all 40 rows.

## The properties

| Property | Reading | Evidence |
| --- | --- | --- |
| 1. Moved out of a group, the element is disabled exactly when its own `disabled` is set, with the state and the treatment of its target | **Holds** for the five elements and the two groups, in the three engines. After the move, after its own `disabled` is set, and after it is removed, each row reads the `disabled` state and the target's `disabled`, or the anchor's `aria-disabled`, `tabindex` and `href`. Each read is as #413 says | §3, §4 |
| 2. The host has a colour, size or shape state exactly when its own attribute has that value | **Holds.** The two rows of each group are #413's witness. With no own values, no state remains. With own values equal to the group's, `tonal`, `large` and `square` remain. The probe's P8 reads the same for the other four elements, which #413's witness doesn't require | §3, §4, §6 |

**The design's claims, read with the probe** (§6), are identical in the three engines:

| Probe | What the plan says | Reading |
| --- | --- | --- |
| P1 | Moved straight into another group, the button keeps the first group's values until the second group's join replaces them | Synchronously after the move: `tonal`, `large`, disabled. After the join: `outlined` only, enabled |
| P2 | The writer ends the overlap: a group's change no longer deletes a state that the button's own attribute names, and the reverse | Own `tonal` with group `tonal`. Removing either source leaves `tonal`. A later change of the group to `outlined` gives `outlined` only |
| P3 | A button reordered in its group keeps the group's values with no gap | Disabled and `tonal`, both synchronously and after the join |
| P4 | A switch keeps `checked` when it leaves a group | `checked` property, attribute and state all stay `true`, for both switch elements |
| P5 | A moved split button's parts keep the group's values | Both parts are disabled before the move, synchronously after it, and after the join |
| P6 | Nested at any depth, only the lookup tells | A button in a `div` in a disabled `tonal` group, moved to `document.body`, is enabled and has no state |
| P7 | A button that is only disconnected keeps the group's values until it connects again | Detached: disabled, `tonal`. Connected to `document.body`: enabled, no state |
| P9 | No change for a button that was never in a group | Its own `disabled` and `color` drive its states |

**At the base** (§7), P1, P2, P6, P7 and P8 fail. P1 leaves `tonal` and `large` in the second group, and P2 deletes the own `tonal` when the group's colour is removed. So the change repairs both, beyond what #413 requires.

## Mutations in the three engines

All five are repeated in Chromium, Firefox and WebKit. Each acts through the context lookup's timing on connection, which is custom element timing, so the [rule](../../../.agents/docs/test-architecture.md#engines-in-development-and-in-review) gives it to the three engines. MH and MD are the implementer's, and they remove the mechanism of each property. The failing rows are identical in the three engines ([§4](checks/feature-proof-checks.txt)).

| Mutation | #413's rows failed (of 14) | Probe rows failed | Implementer's Chromium |
| --- | --- | --- | --- |
| MH: the helper reverted to `c875c806f`, so there is no delivery when no group answers | 12: the 10 property 1 rows and property 2's 2 rows without own values | P6, P7, P8 | 12, the same rows |
| MN: the no-provider delivery skips `disabled` | 10: the property 1 rows | P6, P7 | — |
| MD: the group's delivery deletes its old state unconditionally | 2: property 2's rows with own values equal to the group's | P2, P8 | 2, the same rows |
| MO: the group's delivery deletes the delivery's old value, not the kept one | 2: property 2's rows without own values | P1, P6, P7, P8 | — |
| MG: an own attribute's change deletes its old state even when the group names it | **0** | P2 | — |

**MG survives every committed row:** 537 of 537 in Chromium ([§5](checks/feature-proof-checks.txt)), and #413's 14 in Firefox and WebKit. That is `reviewer-1`.

**A mutation that one engine catches and another doesn't:** none.

## The implementer's claims

| Claim | Reading |
| --- | --- |
| In Chromium, 14 of 14 rows pass | **Reproduces** (§3) |
| With the helper reverted, 12 rows fail | **Reproduces,** with the same rows, in the three engines (MH) |
| With an unconditional delete writer, only the 2 equal-values rows fail | **Reproduces** in the three engines (MD) |
| 537 of 537 button and button-group rows pass, and none is edited | **Reproduces.** `git diff c875c806f 6ed7aac6f -- packages/material-x/tests` adds only the new file (§1, §3) |
| Brotli grows by 41 to 78 B on the button rows | **Reproduces.** The head's reading equals `checks/size-after.json` in all 40 rows. Against `size-before.json`, the button rows grow by 41 to 78 B, `text-field` by 62 and `complete` shrinks by 11. No material-x row has a limit (§8) |

## Behind `main`

The branch is one commit behind `origin/main`, which is #406's merge, `f158bb6ad`. Outside `.plan/`, that commit changes `src/select/styles/utils.ts` and eight spec files, among them `button/button.color.spec.browser.test.ts`. None of them is a file this branch changes, and the branch merges cleanly (§2). **It doesn't matter for the gate:** `verify` 46867655648 checked out `bfbe78c7`, _"Merge ddcda9dd1… into f158bb6ad…"_, so its jobs ran the change with #406 in.

## From CI

`verify` [46867655648](https://github.com/ausginer/material-x/actions/runs/46867655648), a `pull_request` run on `ddcda9dd1`, **passed** ([§9](checks/feature-proof-checks.txt)). It checked out `bfbe78c7`, the merge with `f158bb6ad`. In each of its `chromium`, `firefox` and `webkit` jobs, #413's file passes 14 of 14, and every file under `tests/button/` and `tests/button-group/` passes: 18 in Firefox and in WebKit, and 20 in Chromium, with the visual files. `static`, which formats, lints and typechecks, passed too. So the affected files' Firefox and WebKit results come from this run, and the verdict covers them.

## Findings

### `reviewer-1` — Two defects that the writer repairs have no row, and a mutation that brings one back survives every committed row

**Tier C, routed to the architect.** Whether a row is owed is a contract call: the plan says that #413 owes no row for the overlap, and #413 lists the straight move under _Not read_.

**Current behaviour:**

- **The overlap inside a group.** With the button's own `color="tonal"` in a group with `color="tonal"`, removing either attribute leaves `tonal`, by `updateState`'s guard (P2). At the base, removing the group's colour deletes the button's own `tonal`: P2 reads `[]` (§7).
- **The straight move.** A button moved from a `tonal`, `large` group into an `outlined` group has `outlined` only after the join (P1). At the base it has `outlined`, `tonal` and `large` (§7).
- **The mutations.** MG removes the guard on the own attribute's side. It fails no row of #413's file in the three engines, and none of the 537 committed rows in Chromium. Only the probe's P2 catches it (§4, §5). No committed row reads the straight move. MO breaks it, and MO is caught only because it also breaks the leave that #413's property 2 rows read.

**Why it matters:** both defects were observable by a consumer at the base. A button in a tonal group that drops its own `color="tonal"` loses the group's tonal look. The change repairs both, and `useButtonCore`'s JSDoc now states the overlap's rule. A later change that brings back the overlap passes the whole suite. Today, no consumer-visible effect.

**Evidence:** §4, §5 and §7, with the probe's P1 and P2.

**Required property:** for the overlap of the two sources inside a group, and for a button moved straight from one group into another, the record either requires a row that fails when the behaviour regresses, or says why none is owed.

### `reviewer-2` — `useButtonCore`'s JSDoc says that a button outside a group has only its own values

**Tier C, routed to the implementer.** `useButtonCore` is internal: no export of the package's `package.json` names `ButtonCore.ts`.

**Current behaviour:** the JSDoc says _"A button that no group contains has only its own values."_ The code drops the group's values at the first connection whose lookup no group answers, as the plan's _When the group's values are dropped_ says. So:

- a button that is only disconnected keeps the group's disabled state and `tonal` (P7, _detached_);
- a button moved straight into a second group has the first group's values until the second group's join (P1, _sync_);
- a button connected into a group element that isn't defined yet keeps the earlier group's values. That case is under the plan's _Not in scope_, and the probe doesn't run it.

**Why it matters:** `CONTRIBUTING.md` _Comments and JSDoc_ asks that a comment's factual claims are checked against the code. A contributor who reads the sentence as the rule expects a removed button to be enabled.

**Evidence:** `packages/material-x/src/button/ButtonCore.ts` at `ddcda9dd1`, the JSDoc of `useButtonCore`. The probe's P1 and P7 (§6).

**Required property:** the JSDoc states when the group's values stop applying, as the code drops them.

## Next

- **The architect:** `reviewer-1`.
- **The implementer:** `reviewer-2`.
- **The merge:** neither finding blocks it.
- **This record's commit** is `[noci]`, pushed after 46867655648 finished.
