# A landing whose item left its list is skipped with no report (#620, `drag:DRF-55`, #200): feature proof

**Files were read at:** `f276a8d57`, the head of `drag/landing-item-left-1`, detached in slot `e`, clean, after the packages were built. **Diff reviewed:** `614c22266..f276a8d57`, one commit:

- `packages/drag/src/sortable/operation.ts`;
- `DRI-13` in `packages/drag/.plan/contract.md`;
- drag's `landing.browser.test.ts` and `frameworks.browser.test.ts`;
- material-x's `sortable-list.browser.test.ts`.

The implementer's account is in the pull request's description. The branch has no report.

**Governing records:** `drag:DRF-55`, read with `.scripts/entry.sh`, revision 0. The coordinator named the entry's text on `main` as the contract, with decisions at `e2d372ee9`.

**Lens:** feature proof under the [engines rule](../../../.agents/docs/test-architecture.md#engines-in-development-and-in-review). Nothing is repaired, and no record is amended. The evidence is in [`checks/`](checks/) and [`probes/`](probes/).

**Verdict: not accepted at `f276a8d57`.**

- **The entry's rows hold** in Chromium, Firefox and WebKit. A removed item, an item moved to another container, a rejection with the item removed and a cancel after the root left the document land nothing and report nothing. A placeholder lost while the item stays is reported.
- **`reviewer-1`, tier A, routed to the architect.** An item that the consumer moves to another list is still reported when the placeholder is gone too. Property 1 says that such a landing is skipped with no report. The implementer's description says that the form which kept the list from the lift was over `DRI-18`'s ceilings.
- **`reviewer-2`, tier B.** With the parent check dropped, every row passes in each engine, and a landing then runs on the moved item.
- **`DRI-13`'s amendment is the entry's sentence, word for word.**
- **The merge with `main` is clean,** and its Chromium runs pass.
- **`verify` run 47838715342 passes on the head**, in full mode ([CI](#ci)).

## Scope

**Covered.**

- The diff, against `DRF-55`'s _Required properties_ 1–3, _Rows_, _Witness_ and the amendment of `DRI-13`.
- **The head, the reviewer's probe and the mutations m1–m3,** in Chromium, Firefox and WebKit, one engine at a time ([`probes/run.sh`](probes/run.sh), [probe](probes/reviewer-landing-probe.browser.test.ts), [transcript](checks/runs.txt)). Each run covers drag's `landing` and `frameworks` files, in the `browser` and `consumer` projects, and material-x's `sortable-list.browser.test.ts`. The probe file was in `packages/drag/tests/` only while it ran.
- **The merge with `main` at `17249c986`,** which includes #607. `git merge-tree` reports no conflict. On the merged tree, in Chromium, drag's whole suite passes (`Tests 1272 passed`), and material-x's `tests/list` passes (`Tests 312 passed`).
- `verify` on the head ([CI](#ci)).

**Not covered.**

- Safari. It needs macOS.
- Size. `size.node.test.ts` passes in CI's `chromium` job. No reading of the ceilings' margins was taken.
- `DRF-56` (#276), which changes the same function in its own pull request.

## The required properties

**1. When the item isn't connected, or is in another parent than its list, the landing is skipped and nothing is reported: holds, except when the placeholder is gone too.**

- **The mechanism.** `#landingTarget` takes the placeholder's parent as the list. It returns nothing when the item isn't connected, or when the placeholder has a parent and the item's parent is another node. `settle` then lands nothing.
- **The rows.** Three rows now expect no report: the unmounted item, the item moved to another container, and the React commit that unmounts the item. All three pass in each engine.
- **The probe, at the head, in each engine:**
  - An item moved into a wrapper inside the list is skipped with no report, accepted or rejected.
  - An item removed while the placeholder is also gone is skipped with no report, accepted or rejected.
  - An item moved to another list while the placeholder is also gone reports `sortable/landing-placeholder-lost`, accepted or rejected. That is `reviewer-1`.
- **The outcome, `onEnd` and the release are unchanged.** Each probe case and each row reads the outcome that the verdict gave. The unmounted-item row and the React row go on to a second drag that completes.

**2. A placeholder lost while the item is still in its list is reported and skipped: holds.**

- The new row removes the placeholder in `onReorder` and keeps the item. It expects `accepted` and one `sortable/landing-placeholder-lost`, and it passes in each engine.
- The probe reads the same report for the rejection.
- **One change from before.** At `614c22266`, the rejection path reported `sortable/anchor-outside-container`. The home placeholder was moved before the check, and `movePlaceholder` threw. Now the check runs first, and both paths report `sortable/landing-placeholder-lost`. Both are a report and a skip, and the entry asks for no particular message.

**3. The same holds for a home landing: holds.**

- The rejection with the item removed reports nothing and ends `rejected`.
- `requestCancel()` after the root was removed reports nothing and ends `canceled`.
- Both rows pass in each engine and fail at `614c22266` in each engine.

**The amendment.** `DRI-13` gains _"A landing whose item has left its list is skipped with no report."_ That is the entry's sentence, placed after _"…is reported and skipped, and the outcome stands."_ The paragraph is otherwise unchanged.

**material-x.** The row _"should announce nothing when the consumer removes the item"_ no longer mocks `reportError`, and it passes in each engine. At `614c22266`'s `operation.ts` (m1), material-x's 228 rows still pass in each engine. So the dropped spy doesn't make that row a witness of the repair. drag's rows are the witness.

## Mutations

**Repeated in the three engines.** The counts are drag's failing rows. Each row runs in the `browser` and `consumer` projects, so it counts twice. material-x's file passes under each mutation in each engine.

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| m1: `operation.ts` as at `614c22266` (the repair out) | 10: the five no-report rows | 10, the same rows | 10, the same rows |
| m2: the placeholder-lost throw returns nothing (the entry's report-nothing mutant) | 2: property 2's row | 2, the same row | 2, the same row |
| m3: the parent check dropped, so only a disconnected item skips | **0** | **0** | **0** |

- **m1 and m2 match the entry's _Witness_ and the implementer's record:** 10 failures and 2, in Chromium.
- **m3 survives in each engine.** That is `reviewer-2`.

## CI

`verify` run 47838715342 on `f276a8d57`, event `pull_request`, concluded **success**, with `scope`'s _"mode: full"_. [Transcript](checks/ci.txt).

- **`chromium`** (job 146696855291): `Test Files 311 passed (311)`. drag's `landing` (39) and `frameworks` (9), in both projects, `size.node` (21), and material-x's `sortable-list.browser` (228) pass.
- **`firefox`** (job 146696855093): `Test Files 216 passed | 1 skipped (217)`. The same browser files pass.
- **`webkit`** (job 146696855071): `Test Files 215 passed | 2 skipped (217)`. The same browser files pass.

## Findings

### `reviewer-1`: an item moved to another list is reported when the placeholder is gone too (tier A, routed to the architect)

- **Finding.** The probe's `onReorder` appends the item to another container and removes the placeholder from the list, as a consumer does when it moves the item and re-renders the old list from its data. `#landingTarget` finds the item connected and the placeholder without a parent. It throws `sortable/landing-placeholder-lost`, which reaches `reportError` as a `DragFault`, once. That happens in Chromium, Firefox and WebKit, for an accepted drop and for a rejection.
- **Why it is a problem.** `DRF-55` property 1: _"When the item isn't connected, or is in another parent than the list it was lifted from, the landing is skipped and nothing is reported."_ The item is in another parent than its list, so property 1 governs, and property 2 covers only an item still in its list. The implementation compares the item with the placeholder's parent, not with the list that the item was lifted from. When the placeholder is gone, that comparison can't run. The removed-item case with a lost placeholder doesn't report, because the item is then disconnected.
- **Why it is routed.** The pull request's description says that the first form, which stored the list at the lift, was 17–23 B over `DRI-18`'s `sortable + y`, `sortable + xy` and `complete` ceilings. So keeping property 1 as written may need ceiling room, and narrowing it changes the entry's contract. Either call is the architect's.
- **Required property.** `DRF-55` property 1 for an item moved out of its list, whether or not the placeholder stays, or a contract that says otherwise.

### `reviewer-2`: no row fails with the parent check dropped (tier B)

- **Finding.** m3 makes `#landingTarget` skip only a disconnected item. Every drag row and every material-x row passes under it in each engine.
- **Under m3, the moved item is landed.** In the row _"should skip the landing with no report when the commit moves the item to another container"_, `#landingTarget` measures a target for the moved item, and `settle` lands it. One frame after the release, the m3 probe reads 2 animations on the item, against 0 at the head (Chromium, [transcript](checks/runs.txt)). The row reads `getAnimations()` 150 ms after the release, past the 100 ms landing, so it can't see a landing that ran. No fault is reported either way.
- **Why it is a problem.** The row stands for property 1's _"is in another parent"_ half, and it holds with that half of the mechanism removed. The engines rule asks that each required property's mechanism have a witness that fails without it.
- **Required property.** A row for an item moved to another container fails when that item is landed.
