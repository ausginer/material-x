# PR #538 — feature proof of roving focus over any composite's items (`repo:RD-111`, `repo:RD-116`, `repo:RD-117`, #529, #536)

**Files read at:** `caba955d0`, the head of PR #538 (`core/roving-focus-1`), in worktree f. Its merge base with `main` is `138bb965a`. The branch didn't change during the review. Read on 2026-12-05.

**Subject:**

- [`repo:RD-111`](../../decisions/RD-111.md), [`repo:RD-116`](../../decisions/RD-116.md) and [`repo:RD-117`](../../decisions/RD-117.md);
- [the plan](../../roving-focus-1/roving-focus-plan.md): `RD-111`'s properties R1 to R10, its _Work_ and stopping boundary, and [the extension of 2026-12-04](../../roving-focus-1/roving-focus-plan.md#the-extension-for-search-and-the-repair-of-536-2026-12-04), R11 to R15;
- finding #536, whose required property `RD-117` states;
- [the implementer's report](../../roving-focus-1/roving-focus-report.md), both sections;
- the change from `138bb965a` to `caba955d0`: 12 files, among them `useRovingTabindex.ts`, its rows, `connected-button-group.ts` and its rows.

The browsers are Playwright's Chromium, Firefox and WebKit, headless, on Linux.

**Verdict: findings.** The controller and the group meet `RD-111`, `RD-116` and `RD-117` in the three engines. `verify` passes on the head. Every mutation that the plan names fails the rows that the plan names, in each engine, and no mutation is caught in one engine and missed in another. The findings:

- reviewer-1 (B): `RD-116` property 1's computed `display` of `none` on an element between a nested item and the slot has no row;
- reviewer-2 (B): `RD-111` property 7's signal on the group's `value` has no row;
- reviewer-3 (A, plausible): with nested items, an element whose custom element name is never defined remains reachable for the life of the page;
- reviewer-4 (C): the implementer's report doesn't give `verify`'s state on its head;
- reviewer-5 (C, routed to the architect): the connected group pays for `nested` and the ends that stop, which it doesn't use.

## `verify`

Run [47532117871](https://github.com/ausginer/material-x/actions/runs/47532117871) on `caba955d0` (`pull_request`). It is a full run: `caba955d0` changes only records, and every job ran ([extract](checks/verify-47532117871.txt)).

- **passed:** `scope`, `static`, `system-deps` (3), `docs`, `measurements`, `chromium`, `firefox`, `webkit` and `verify`;
- **skipped:** `records` and `deploy`;
- `chromium`: 259 files, 8177 passed, 16 skipped. `firefox`: 6563 passed, 1 expected fail, 298 skipped. `webkit`: 6543 passed, 7 expected fail, 312 skipped;
- **the affected files in `firefox` and `webkit`:** core's `useRovingTabindex.browser.test.ts` (149 rows), the eleven files of `tests/button-group/` that run there, `slotted-content.browser.test.ts`, `press-target.browser.test.ts`, `core/press-target.spec.browser.test.ts` and `button/SwitchCore.browser.test.ts` passed in each engine. `axe.browser.test.ts` is skipped there, as in every run, and passed in `chromium`.

## Baselines

No proposal exists, and none is owed. The unit changes no visual row. In `chromium`, `button-group.visual.browser.test.ts` passed against the recorded references, and no `baselines` run or proposal pull request exists for the branch. The `baselines` pass was not launched.

## Readings

1. **The affected files, unmutated, in Chromium** ([transcript](checks/unmutated.txt)): core's `useRovingTabindex.browser.test.ts`, 149 of 149; material-x's `tests/button-group`, 11 files, 317 of 317; `slotted-content.browser.test.ts`, `axe.browser.test.ts`, `core/press-target.spec.browser.test.ts` and `button/SwitchCore.browser.test.ts`, 211 of 211. The same core file and `tests/button-group` passed unmutated in Firefox and WebKit locally too, as the base of the mutation runs.

2. **Mutations, repeated in the three engines.** [`mutate.py`](mutate.py) applied each mutation alone to the head, rebuilt core when a core mutation ran against material-x's rows, ran the files one engine at a time, and restored the file with `git checkout`. Every mutation of both plan sections is repeated in the three engines: each removes a required property's mechanism, and focus, Tab, `focusout`'s related target, mutation observation and definition timing are mechanisms that engines implement differently. M16 to M19 are the reviewer's. No mutation is read from the implementer's record alone. Full lists: [transcript](checks/mutations.txt).

   | Mutation | Property | Rows that fail, in each of Chromium, Firefox and WebKit |
   | --- | --- | --- |
   | M1: the default guard accepts only elements with `checked` and `value` | R1 | 25: R1's 2, R4, R5's 5 function rows, R6's 8 moving rows and the axis-change row, R13's 8 rows that use the default guard |
   | M2: the focused item not kept on a re-choice | R2 | 2: R2's _"should stay on the focused item when the current item changes"_ and the changed late-definition row |
   | M3: no re-choice when focus leaves | R3, R10 | core: R3's _"should give the tab stop back to the current item"_; group: R10's _"should give the tab stop back to the button of the value when focus leaves"_ |
   | M4: the returned function does nothing | R4 | core: 3, R4 and two rows whose fixture signals on `value`; group: **none** (reviewer-2) |
   | M5: the function called on `focusin` as well | R5 | 6: R5's function rows |
   | M6: the axis read as `both` always | R6 | 5: R6's four rows that leave a key to the page, and _"should read the axis at each key"_ |
   | M7: the prevented-default check removed | R7 | 1: R7 |
   | M8: a key from outside the items moves from the tab stop | R8 | 2: R8's rows |
   | M9: the group's function dispatches nothing | R10 | group: 2, the event row and _"should keep the tab stop on the button of the value that the page sets"_ |
   | M10: nested items read from the assigned elements alone | R11, R12 | 9: R11's 2 rows on the items, R12's 6, the nested late-definition row |
   | M11: the subtrees unobserved, as without `nested` | R12 | 3: R12's added, removed and hidden-container rows |
   | M12: no element between the item and the host read | R12 | 2: the hidden-container row and its arrow row |
   | M13: wrapping kept with stopping ends | R13 | 9: the four rows that move nothing, the four end-function rows, the row where the function moves focus |
   | M14: the end function not called | R13 | 6: the four end-function rows, the rows where it moves focus and where it prevents the default |
   | M15: ArrowUp and ArrowDown mirrored again on `both` | R14, R15 | core: R14's 2; group: R15's 2 |
   | M16: no nested element awaited for its definition | the implementer's addition | 1: _"should manage a nested item defined after the host is connected"_ |
   | M17: the default of a key at a stopping end prevented | R13 | 4: the four rows that move nothing |
   | M18: an element between the item and the host not read for `display` | `RD-116` property 1 | **none** (reviewer-1) |
   | M19: the group gives no signal on `value` | `RD-111` property 7 | group: **none** (reviewer-2) |

   **Against the implementer's record,** the rows that M1 to M15 fail agree, with two differences that the extension explains. The implementer's M1 and M6 were run at `50fa24f75`. At the head, M1 also fails R13's 8 rows, which use the default guard. M6 no longer fails the two vertical RTL rows, since `RD-117` leaves the vertical keys unmirrored on every axis. The rows that the implementer reports surviving survive here too, for the reasons the report gives.

3. **Probes,** in the three engines, at the head and under M18 and M19 ([`probe.sh`](probe.sh), [probes](probes/), [transcript](checks/probes.txt)):
   - a nested container hidden by `style.display = 'none'`: an arrow passes its items. A container hidden by a class, followed by an observed change: the tab stop leaves its items. Both pass at the head and fail under M18, in each engine;
   - `mx-connected-button-group` with focus outside, whose `value` attribute changes from `one` to `three`: the tab stop moves from the first button to the third at once. It passes at the head and fails under M19, in each engine.

4. **Read, not run:** the API and its JSDoc against `RD-111` properties 1 to 6, `RD-116` properties 1 and 2 and `RD-117` property 1. The README's row, the three status sentences and the pull request's `Closes #529` and `Closes #536`. The changed core rows against the plan's list: `RD-111` changed the three named rows, and the extension changed only R14's two.

## Findings

### reviewer-1 (B) — a nested item under an element whose computed `display` is `none` has no row

- **Current behaviour:** `canTakeFocus` reads `hidden` and the computed `display` of the item and of each element up to the host (`useRovingTabindex.ts` lines 95 to 107). The keys pass such items at once, and the tab stop leaves them at the next observed change. The probes show it in the three engines.
- **Why it is a problem:** `RD-116` property 1, _Hiding_, states both conditions for an element between the item and the slot. R12's rows set only `hidden`, so M18, which reads only `hidden` above the item, fails no row in any engine. The plan's R12 names only `hidden`, so the rows meet the plan's list and leave half of the decision's hiding rule unwitnessed. The source comment on that loop gives the reason for the `display` read: _"A nested item's computed `display` isn't `none` when only an ancestor's is."_
- **Evidence:** M18 in [`checks/mutations.txt`](checks/mutations.txt), all 149 rows pass in each engine. The first probe in [`checks/probes.txt`](checks/probes.txt).
- **Required property:** a row fails when an element between a nested item and the slot isn't read for its computed `display`.

### reviewer-2 (B) — the group's signal on `value` has no row

- **Current behaviour:** the group calls the returned function from `useAttributes` on `value` (`connected-button-group.ts`), so a `value` that the page sets while focus is outside moves the tab stop at once. The probe shows it in the three engines.
- **Why it is a problem:** `RD-111` property 7 says the group _"tells the controller when `value` changes"_, and R4 is that property for any component. R10's row on a `value` that the page sets reads the tab stop after focus leaves the group, and the re-choice on leaving puts the tab stop on the new button with or without the signal. So M19, which drops the group's signal, and M4, which drops every signal, fail no group row in any engine. Before this unit the controller read `value` itself, and core's rows covered it. The unit moved that reaction into the group, and the reaction now has no row there.
- **Evidence:** M4 (group) and M19 in [`checks/mutations.txt`](checks/mutations.txt), 317 of 317 in each engine. The second probe in [`checks/probes.txt`](checks/probes.txt).
- **Required property:** a group row fails when the group doesn't signal a change of `value` that the page makes while focus is outside the group.

### reviewer-3 (A, plausible) — with nested items, an element whose custom element name is never defined remains reachable for the life of the page

- **Current behaviour:** with `nested`, `read()` takes every element in the assigned elements' subtrees as a candidate. For each candidate whose name has a hyphen and that isn't `:defined`, it calls `customElements.whenDefined(name).then(() => readDefined(node))` once (lines 343 to 357). The guard isn't consulted first. The registry keeps a name's pending promise until that name is defined, and the reaction closes over the element. So an element whose name is never defined, together with its detached subtree, stays reachable after it leaves the group. `awaited` doesn't release it, because the reaction holds the element itself.
- **Why it is a problem:** the report says that _"a result list that changes at each keystroke doesn't add a wait per change"_. That holds while the same elements stay. Search's view, the first user of `nested`, replaces its results as the query changes. Each replaced result that holds an element with a never-defined name, such as a page's own markup tag, adds one wait that never ends. A consumer then sees memory grow with each keystroke for as long as the page lives. Before this unit only the assigned elements were awaited, a small set that rarely changes. The nested await is the implementer's addition beyond the plan, from `RD-111` property 2's _"Late definitions are handled as before"_.
- **Evidence:** by reading `useRovingTabindex.ts` at `caba955d0` and the `whenDefined` algorithm of the HTML standard. **Not measured:** no heap reading was made, and no row or probe observes retention.
- **Required property:** an element that has left the items isn't kept reachable by the controller when its name is never defined.

### reviewer-4 (C) — the implementer's report doesn't give `verify`'s state on its head

- **Current behaviour:** both _Engines_ sections of [the report](../../roving-focus-1/roving-focus-report.md) end _"`verify`'s state on the head is in the pull request"_. Neither the report nor the pull request's description names a head or a run.
- **Why it is a problem:** the plan's _Work_ item 5 and the extension's item 3 ask the report for `verify`'s state on the head, and so does `handoff.md`'s _Record the handoff_. The record can't say which run on which head the unit's verification read.
- **Evidence:** the report at `caba955d0`, lines 68 and 135. The pull request's body.
- **Required property:** the report names its head and `verify`'s state there, pending or its result. This review records run 47532117871's success on `caba955d0`.

### reviewer-5 (C, routed to the architect) — the connected group pays for options it doesn't use

- **Current behaviour:** the report measures the controller at +239 B Brotli for the extension, `button-group/connected-button-group` at +256 B and `complete` at +194 B. It explains that the group gives neither `nested` nor `stopAtEnds`, but _"the options are read inside one function, so a bundler can't drop them"_. Not measured again here.
- **Why it is routed:** `CONTRIBUTING.md` §7 says _"optional features should pay for themselves"_. Today's one user pays for features only search will use, and tabs and toolbars will pay the same. No limit applies before the first release (`repo:RD-24`). Making the features pay for themselves would change the controller's public shape, as a separate entry or composition, which `CONTRIBUTING.md` §13 makes a design finding and not a defect. The plan left the API's shape to the implementer within `CONTRIBUTING.md`. The architect decides whether the shape stands.
- **Evidence:** the report's second _Size_ table and its closing paragraph.
- **Required property:** the architect's call.

## Scope

**Covered:** the decisions' properties against the source and the rows. The plan's fifteen mutations and four of the reviewer's, each in the three engines. The affected files unmutated in Chromium, and in Firefox and WebKit locally and from CI. Two probes in the three engines. `verify` on the head. The record's status sentences, README row and pull request keywords.

**Not covered:**

- Screen readers and Safari.
- Search's own use of the API, which W3's S12 owns.
- The size figures, which weren't measured again.
- Retention (reviewer-3), which wasn't measured.
- Disabled items that take focus and `aria-*`, which the decisions leave to components.
