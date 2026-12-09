# A home landing whose gap's neighbor left the list is skipped with no report (#639, #632 r0, `drag:DRD-75` property 2): feature proof

**Files were read at:** `e9e51aafb`, the head of `drag/home-landing-neighbour-1`, detached in slot `c` because slot `g` holds the branch. The tree was clean except for slot `c`'s untracked `packages/site/tests/fixture/`, which belongs to another unit and was left alone. **Diff reviewed:** `origin/main...e9e51aafb`. The implementation is `badb74a03`, and `e9e51aafb` resolves the merge with #642 (#276):

- `#landingTarget` in `packages/drag/src/sortable/operation.ts`;
- `DRI-13` and its change-record row in `packages/drag/.plan/contract.md`;
- `DRD-75`'s status sentence;
- the ceilings of _sortable + y_, _sortable + xy_ and _complete_ in `packages/drag/bench/size/measure.ts`;
- six new rows in drag's `landing.browser.test.ts`, and one changed row in `displacement.browser.test.ts`;
- the implementer's [report](../../home-landing-neighbour-1/report.md), witness script and readings.

**Governing records:** #632 r0, read with `node .scripts/finding.ts 632 r0`. `drag:DRD-75` was read at `1a39fad2c`, with its status as it is on the branch. `drag:DRD-68` property 3 was read at `1a39fad2c` with `drag:DRD-76`, as the coordinator's prompt pins.

**Lens:** feature proof under the [engines rule](../../../../../.agents/docs/test-architecture.md#engines-in-development-and-in-review). Nothing is repaired, and no decision is amended. The evidence is in [`checks/`](checks/) and [`probes/`](probes/).

**Verdict: not accepted at `e9e51aafb` until the architect reads property 2.**

- **The witnesses that #632 names hold** in Chromium, Firefox and WebKit. A rejection and a `requestCancel()` while the verdict is pending each read the outcome, no report and no landing on the item. This holds when the consumer removes the neighbor or moves it to another list.
- **`reviewer-1`, tier A, routed to the architect.** Property 2 skips a home landing whose gap has _"a neighbor"_ outside the list. The implementation skips the landing only when the neighbor that the placeholder moves against has left: the row after the item's place, or the row before it for the last item. When a middle item's gap loses the row before it, the landing runs. The implementer's report gives this reading of property 2. The text of property 2 doesn't settle it.
- **`reviewer-2`, tier C.** `DRD-75`'s status sentence names the branch, replaces the sentence that it should follow, and dates the owner's size approval 2026-12-07. The form at this head has the approval of 2026-12-08.
- **Size matches the approval:** 6777, 6722 and 7641 B, which is +5, +3 and +4 B over `main`'s 6772, 6719 and 7637. The control stays at 2189.
- **`verify` run 48185948698 passes on the head**, in full mode ([CI](#ci)).
- **No baselines proposal exists, and the unit owes none.** It changes no visual row, and the pull request has no `record-baselines` label. The `baselines` pass was not launched.

## Scope

**Covered.**

- The diff, against #632 r0's _Required property_ and witnesses, and `DRD-75` properties 2 and 4.
- **Chromium, unmutated, at the head:** drag's whole suite (`aube exec just test`: `Test Files 70 passed`, `Tests 1306 passed`, size rows included, [transcript](checks/chromium-suite.txt)). Also material-x's `tests/list/sortable-list.browser.test.ts` and `sortable-list-item-order.browser.test.ts` (`Tests 235 passed`).
- **Mutations m1 and m2 in Chromium, Firefox and WebKit,** one engine at a time ([script](probes/mutations.sh), [transcript](checks/mutations.txt)).
- **The reviewer's probe in Chromium** ([probe](probes/reviewer-neighbour-probe.browser.test.ts), [transcript](checks/probe-chromium.txt)). It was in `packages/drag/tests/` only while it ran.
- **Size:** `aube exec just size` in `packages/drag` at the head ([reading](checks/size.txt)).
- `verify` on the head, read from its jobs' logs ([CI](#ci)).
- **The merge with `origin/main` at `b37b76aa1`.** `git merge-tree` reports no conflict, and `main` changes no file under `packages/drag` after `1a39fad2c`. It was not run.

**Not covered.**

- **The probe in Firefox and WebKit.** Its question is how the code reads property 2, not how the engines differ. The mechanism is a DOM comparison that runs before any engine-specific work.
- **Focus and the release after a skipped home landing.** Property 2 says that they don't change. The #632 rows read the outcome, the report and the item's animations, and #632's witnesses ask for nothing more. In the probe, the placeholder is gone after the release.
- **A drop on the item's own gap.** It asks no verdict, so the consumer has no hook in which to remove the neighbor.
- Safari. It needs macOS.
- **Concurrent load.** Other slots ran browser suites during the local runs. No run failed.

## The required properties

**Property 2: a home landing whose gap has a neighbor that isn't in the list that holds the placeholder is skipped, and nothing is reported. It holds for the anchor neighbor; for the other neighbor, see `reviewer-1`.**

- **The mechanism.** `#landingTarget` wraps `movePlaceholder` and the `getBoundingClientRect` read in one `try` with an empty `catch`, and returns `undefined` after it. `movePlaceholder` (`placement.ts`) throws `sortable/anchor-outside-container` only when `insertion.after ?? insertion.before` has another parent than the placeholder. `#landingTarget`'s first check has already returned when the item isn't in the placeholder's list. So the `try` can't catch a throw for an accepted drop or for an item without a home gap, whose anchor is the item. A home gap with no neighbor returns early through `placeholderAt`, so `anchor` is never undefined.
- **The return and the landing read the same neighbor.** `#returnPlaceholder` relocates only when `(target.after ?? target.before)?.parentNode === placeholder.parentNode`. `DRI-22` names that state _"a return whose anchor left the container"_.
- **The rows.** Six rows in `landing.browser.test.ts`: a rejection, and `requestCancel()` while the verdict is pending, each with the anchor removed before the last item, removed after the first item, and moved to another list. Each reads `{ outcomes, faults: [], animations: 0 }` within a 1000 ms landing. The displacement row _"should skip a landing with no report when the home gap's neighbor left the container (#632)"_ now reads no report and no animation on `r0`. The old row expected `sortable/anchor-outside-container`, which property 2 withdraws.
- **#632's witnesses.** _"Removes the row before the item's home gap … and rejects"_ is the row _"removes the row before the last item and rejects"_. _"Ends the operation with `requestCancel()` while the verdict is pending, and reads `canceled`"_ is its cancel twin. Both fail before the repair (m1) in each engine.
- **The outcome and `onEnd` don't change.** Each row reads the outcome through `onEnd`: `rejected` or `canceled`.

**Property 4's last sentence: holds.** `DRI-13` now reads _"A landing whose item has left its list, or whose placeholder is gone, or a home landing whose gap's neighbor has left the list, is skipped with no report."_ The change-record row is dated 2026-12-07 and names `DRD-75` property 4 and #632. The README has no sentence that reports this case.

**Size (`DRD-68` property 3 with `DRD-76`): holds.** At the head, `sortable + y` reads 6777, `sortable + xy` 6722 and `complete` 7641. The other seven rows and the control equal their ceilings on `main`. The three ceilings in `measure.ts` equal the readings. The deltas against `main` at `1a39fad2c`, +5, +3 and +4 B, are the owner's approval as the prompt relays it. `main`'s readings were not repeated. They are the implementer's ([`size-1a39fad2c.txt`](../../home-landing-neighbour-1/checks/size-1a39fad2c.txt)) and equal `main`'s ceilings.

## Mutations

**Repeated in the three engines.** These are the counts of failing #632 rows in the `browser` project. The `--project 'shipped*'` selector matched no project, and the `consumer` project was not selected. The implementer's 14 count each row in the `browser` and `consumer` projects.

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| m1: `operation.ts` as at `1a39fad2c` (`main`, without the `try`), which removes property 2's mechanism | 7 of 7. The six landing rows fail on the deep-equal, the displacement row on `['sortable/anchor-outside-container']` | 7 of 7, the same rows | 7 of 7, the same rows |
| m2: the `catch` swallows the throw, and the landing still reads the placeholder's rect. Doubted, because the rows see the landing only through animation timing | 6 of 7: the six landing rows. The displacement row passes | 6 of 7, the same rows | 6 of 7, the same rows |

- **m1 matches #632's _"each fails before the repair"_** in each engine.
- **Under m2 the displacement row passes in each engine,** because it reads only the report and `r0`'s animations after three frames, and m2 reintroduces no report. The six landing rows catch m2 in each engine, so property 2 has a witness of its landing half. No engine differs.

**Read from the implementer's record** ([report](../../home-landing-neighbour-1/report.md), [`witnesses-chromium.txt`](../../home-landing-neighbour-1/checks/witnesses-chromium.txt), [`witnesses-firefox-webkit.txt`](../../home-landing-neighbour-1/checks/witnesses-firefox-webkit.txt)): `operation.ts` as at `ac309bf46`, 14 failed in Chromium. The record also has 14 failed in Firefox and in WebKit, on the merge of `a73c67d11`, before `main`'s single landing move. m1 repeats that mutation on the head's base.

## CI

`verify` run 48185948698 on `e9e51aafb`, event `pull_request`, concluded **success**, with `scope`'s _"mode: full"_ ([transcript](checks/ci.txt)).

- **`chromium`** (job 147901302102): `Test Files 320 passed (320)`. drag's `landing` (56) and `displacement` (140) pass in the `browser` and `consumer` projects, and so do `size.node` and material-x's `sortable-list.browser` (234).
- **`firefox`** (job 147901302028): `Test Files 224 passed | 1 skipped (225)`. The same browser files pass in both projects.
- **`webkit`** (job 147901302002): `Test Files 223 passed | 2 skipped (225)`. The same browser files pass in both projects.

## Findings

### `reviewer-1`: a home landing still runs when its gap loses the neighbor that the placeholder doesn't move against (tier A, routed to the architect)

- **Finding.** In a list `r0`–`r3`, the probe drags the middle item `r1` by 60 px. In `onReorder` it removes `r0`, the row before `r1`'s home gap, and rejects. Two frames after the release, in Chromium, the outcome is `rejected` and nothing is reported. `r1` has 2 animations, so the home landing runs and places `r1` before `r2`. With `r2` removed instead, or with the last item `r3` and `r2` removed, the item has no animation ([transcript](checks/probe-chromium.txt)).
- **Current behavior.** `#landingTarget` skips a home landing only when `movePlaceholder` throws. It throws only when `after ?? before` has left the placeholder's list. A gap that keeps that neighbor and loses the other one still lands.
- **Why it is a problem.** `DRD-75` property 2: _"A home landing whose gap has a neighbor that isn't in the list that holds the placeholder is skipped, and nothing is reported."_ `r1`'s home gap has the neighbor `r0`, which isn't in the list, and the landing runs. #632's first witness is _"removes the row before the item's home gap … and that no landing runs on the item"_. It doesn't say which item. With a middle item, the head runs the landing.
- **Why it is routed.** The implementer's report reads _"a neighbor"_ as the neighbor that the landing moves the placeholder against. It cites #632's _What happens_ and property 4's _"whose gap's neighbor"_. `#returnPlaceholder` reads the same neighbor, and `DRI-22` calls it the anchor, so the return and the landing skip the same state, as `DRD-75`'s _"One rule for one `settle`"_ asks. The text of property 2 says _"a neighbor"_. Whether property 2 covers both neighbors of the gap or only the anchor is the architect's call. If it covers both, the size of the repair is not read here.
- **Required property.** `DRD-75` property 2 as the architect reads it. Under the wording at `1a39fad2c`, a home landing whose gap has lost either neighbor runs no landing.

### `reviewer-2`: `DRD-75`'s status sentence names the branch and replaces the sentence it follows (tier C)

- **Finding.** At `1a39fad2c`, the status says _"Property 2 and property 4's last sentence are #632's, and are not implemented yet."_ On the branch, `c5cd3b23b` and the merges replace that sentence with _"… are #632's, and are **implemented** by #639, #632's pull request, on `drag/home-landing-neighbour-1` (a link to its report), with the owner's approval of its size on 2026-12-07."_
- **Why it is a problem.** [documentation.md §6, _A decision's status_](../../../../../.agents/docs/documentation.md#a-decisions-status): _"a status never names a branch, which is deleted on merge"_, and the implementer adds _"**Implemented** by #N"_ after the sentence, which _"stays as written"_. The owner approved the size of the form at this head on 2026-12-08: +5, +3 and +4 B ([report](../../home-landing-neighbour-1/report.md), _Main's single landing move and the `try` form_). The approval of 2026-12-07 was for the earlier form, at +3, +6 and +4 B.
- **Required property.** `DRD-75`'s status keeps its sentence as written at `1a39fad2c`, adds _"**Implemented** by #639"_ for property 2 and property 4's last sentence, and names no branch. Any approval that the status names is the one for the form that it implements.
