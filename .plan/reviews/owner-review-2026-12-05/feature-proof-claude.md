# #560's feature proof: the owner's review of 2026-12-05

**Files read at `90f975e69`**, the head of `material-x/owner-review-2026-12-05` and of #560, from a detached checkout in slot f with a clean tree. Subject: the [plan](../../owner-review-2026-12-05/owner-review-plan.md) at `933799c11`, `repo:RD-128` to `repo:RD-131`, the owner's commits `280b59fc6`, `3fc8a5f2c`, `3d734a2ea` and `4bedbc4a1`, and the implementation `341113b2b`, `9d3247b0f`, `b7c40536f` and `16262e56a` with the merge `d21c4b549`, against `78e7529b7`. The implementer's record is [`owner-review-report.md`](../../owner-review-2026-12-05/owner-review-report.md). Written by the reviewer on 2026-12-05.

**Verdict: Part A and Part B hold, and `verify` passed on the head. I accept #560 at `90f975e69`.** Two findings, both tier C, and neither blocks: `reviewer-1` is the architect's, and `reviewer-2` was there before this unit.

## `verify`

Run [47567929030](https://github.com/ausginer/material-x/actions/runs/47567929030) on `90f975e69` is a full run, not a reduced one: no earlier commit of the branch was fully verified. **Success**, with `chromium`, `firefox`, `webkit`, `docs`, `static` and `measurements` passing. The `firefox` and `webkit` jobs pass the affected files, among them `switch.browser`, `badge.browser`, `split-button.browser`, `traits-baseline` and core's `useIntersectionObserver`, `useFormDisabled` and `useFormReset`. The `chromium` job's visual rows pass against the runner's baselines, with none recorded again. These include the split button's, the switch's, the badge's and the navigation bar's and rail's, the 11 rows that the report says change against its local baselines.

## Readings

All transcripts are in [`checks/`](checks/), and the scripts in [`probes/`](probes/).

1. **Static.** Core rebuilt; core's and material-x's typechecks pass; `fmt-check` passes in both packages.
2. **Chromium, unmutated** ([`checks/suites.txt`](checks/suites.txt)): core, 37 files and 582 passed. material-x's browser, spec and node projects, 101 files, 5752 passed and 4 skipped. The implementer's counts.
3. **Existing rows are unchanged.** Against the merge base `5ba74dbf4`, the branch changes five test files, and only adds rows to them: core's three new controller files, and a new row each in `badge.browser` and `split-button.browser` (28 lines). `traits-baseline.json` is `main`'s.
4. **The mutations, in the three engines** ([`checks/mutations.txt`](checks/mutations.txt), [`checks/mutations-core.txt`](checks/mutations-core.txt)). Unmutated, the files below pass in each engine.

   | Mutation | Property | Chromium | Firefox | WebKit |
   | --- | --- | --: | --: | --: |
   | A1: `commandfor="#activator"` | Part A 1, `RD-129` 4 | 16 | 16 | 16 |
   | A2: `delegatesFocus: true` on the switch's root | Part A 2, `RD-129` 4 | 12 | 12 | 11 |
   | A3: the badge updates in its constructor, not at connection | Part A 3 | 16 | 16 | 16 |
   | A5: `useIntersectionObserver` observes from construction and never disconnects | Part A 5 | 2 | 2 | 2 |
   | A6a: the open chevron's turn rule left out | Part A 6 | 1 | 1 | 1 |
   | A6b: the chevron turned while closed | Part A 6 | 1 | 1 | 1 |
   | A8: the groups and the split button on `ButtonCoreTraits` again | Part A 8 | 1 | 1 | 1 |
   | B3: `formDisabledCallback` passes `false` | `RD-130` 3 | core 2, material-x 14 | 2, 16 | 2, 16 |
   | B2: `formResetCallback` reaches no controller | `RD-130` 2, 4 | core 1, material-x 14 | 1, 14 | 1, 14 |
   - A1 fails the same 16 activation and click rows in each engine. A2 fails _"should be reached by Tab"_, _"should take focus on a press where a native checkbox does, with no ring"_ and the focused-track spec rows. In WebKit the forced-colours row is skipped, and the row says why.
   - A3 fails both _"should be large with text"_ rows and the badge's 14 large-badge spec rows. A5 fails _"should observe nothing while the host is disconnected"_ and _"should report nothing after the host disconnects"_. A6a fails _"should turn the chevron 180° while open"_, and A6b _"should turn the chevron back when it closes"_. A8 fails `traits-baseline`.
   - B3 and B2 run through material-x with core rebuilt, because material-x imports core's built files. The first run's material-x lines for them are void, and its transcript says so. Under B3, Chromium doesn't fail three rows that Firefox and WebKit fail: the switch's _"should neither be pressed nor draw a pressed handle once disabled while Space is held"_, whose comment says why, and the select's two _"should close the menu when …"_ rows, which say nothing (`reviewer-2`).
   - Read from the implementer's record, Chromium only: no mutation of his is outside this table. A6b, A8, B2 and B3's material-x rows are mine.

5. **`RD-128` property 3, the sheets.** [`probes/census.mjs.txt`](probes/census.mjs.txt), my own census of the top level and each `@media` block, lists no component sheet at the head. At `4bedbc4a1` it lists the plan's six. The implementer's computed-style probe, with the two interactive cards added, ran in each engine with the head's sheets and then with the eight sheets as they were before nesting ([`checks/css.txt`](checks/css.txt)). In Firefox and WebKit, no value differs. Chromium reported a mismatch on its first pair of runs, the session's first runs of the probe. Three more runs, two with the head's sheets and one with the sheets before nesting, differ in 0 values of 618 elements. The probe reads no `:hover`, `:active` or `:focus-visible` state, and no media query.
6. **`RD-129`.**
   - Property 3: 14 templates hold `<div class="ripple">`, one for each component that calls `useRipple`. Each is the last child of the container that the helper used to append it to. No material-x source creates or moves an element: `createElement`, `append`, `prepend`, `insertBefore`, `cloneNode` and `innerHTML` have no hit outside the token builders.
   - Property 5: every `querySelector` and `shadowRoot` read in material-x's source is in a constructor, apart from the report's two exceptions (`handleOf` and `mx-connected-button-group`'s members) and the helpers' sheet adoption.
   - Property 2: `useButtonCore`, `useCheckableCore` and `useHostCheckableCore` each return the root, and have their own JSDoc. `ButtonCoreResult` and `HostCheckableCoreInit` are gone.
7. **`RD-128` properties 1 and 2.** `select.ts` and `menu.ts` have no `#` member. No `= this.shadowRoot` or `= host.shadowRoot` remains. `mx-navigation-rail` reads `this.shadowRoot!` once (`reviewer-1`).
8. **`RD-130`.** Core has the two modules, their tests, README rows, and `files.json` and `exports` entries in alphabetical order, with `useIntersectionObserver` before `useKeyboard`. material-x registers no `formDisabled` or `formReset` through `use`, and its four users take the argument.
9. **`RD-131`.** `menu/utils.ts`, `list/ReorderEvent.ts`, and `useSortable.ts` with the sortable item's helpers. No reference to the old names remains outside `.plan/`. The other kebab-case modules in component directories are element entries, trait modules, `*-context.ts` (`RD-126`'s), or build scripts under `styles/` and `shape/`.
10. **`CONTRIBUTING.md`** states the rules of `RD-128`, `RD-129` and `RD-131`, with their records and change-log rows.

## Findings

### reviewer-1 — C — `mx-navigation-rail` reads its shadow root again, and `RD-128` property 2 names no exception

- **Current behavior:** `navigation-rail.ts`'s constructor calls `useHasSlottedPolyfill(this, this.shadowRoot!.querySelectorAll('slot'))`. `NavigationCore` is a base class whose constructor calls `useCore` and keeps the root, so the rail reads `shadowRoot` again. The report names this place and its reason.
- **Why it is a problem:** `RD-128` property 2, and `CONTRIBUTING.md`'s rule, say that a component uses the root that its core returns and doesn't read `shadowRoot` again. They list three exceptions, and this isn't one of them. The plan names no exception either. Nothing that a consumer sees changes.
- **Evidence:** reading 7. `grep -rn shadowRoot src` gives this line as the only read of a component's own root outside the helpers' sheet adoption.
- **Required property:** property 2 holds at every place, or the decision states the exception. Which one is the architect's call.

### reviewer-2 — C, pre-existing — The select's disabling rows catch a missing close only in Firefox and WebKit, and don't say why

- **Current behavior:** with B3, where `formDisabled` always receives `false` and the select never calls `menu.hidePopover()` from it, _"should close the menu when it becomes disabled"_ and _"should close the menu when its fieldset becomes disabled"_ pass in Chromium and fail in Firefox and WebKit. The select's `focusout` handler also closes the menu. The switch's row says that Chromium blurs a control that is disabled while focused, which explains this.
- **Why it is a problem:** `test-architecture.md` says that a mutation that a row catches in one engine and not in another is a finding, unless the row or the contract says why. The switch's row says why, and these two rows don't. Both rows and the close path are at `78e7529b7` (#429), so this unit didn't cause it.
- **Evidence:** reading 4, B3, [`checks/mutations-core.txt`](checks/mutations-core.txt).
- **Required property:** each row catches the missing close in every engine, or says why it can't in Chromium.

## Not read

- **Sizes:** read from the report, not measured again. The three entries over 1% have reasons, as the plan's stopping boundary asks.
- **The defect behind item 8:** the report says that `280b59fc6` made the groups' `focus()` throw. I read the traits that cause it at `4bedbc4a1`, and I didn't run that commit. At the head, the groups and the split button compose `[ButtonLike, Disableable]`, which is `78e7529b7`'s `ButtonCoreTraits`, and the baseline is `main`'s.
- **Local visual rows:** visual is CI's, and the _`verify`_ section above reads it. Safari isn't covered.

## Scope

**Covered:** Part A's eleven items, Part B's points, `RD-128` to `RD-131` at the places the plan and the report name, the existing and new rows, the witnesses, the sheets' computed styles in the three engines, `CONTRIBUTING.md`'s rules, and CI's run on the head.

**Not covered:** `RD-132`, which needs no code, and `RD-133`, which is a later unit's. #546, #557 and #559, which hadn't merged into the branch. The plan's step 2 applies the properties to them after they merge, and that merge needs its own reading.
