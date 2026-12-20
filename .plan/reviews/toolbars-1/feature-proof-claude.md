# The docked and floating toolbars — feature proof

**Files were read at:** `181811b1e` (`material-x/toolbars-1`, slot `h`, clean, equal to `origin`), the head of #897. **Diff reviewed:** `b5ff174c6`, the merge of `main` at `57a653a31`, to `181811b1e`. The last commit before the head that changed more than records is `3a0780139`. **Requested by** the coordinator.

**Governing records:**

- `repo:RD-198` and `repo:RD-199` at the head. Between `3c05fe071` and the head, the only changes to either are the status sentences that name #897.
- The [plan](../../toolbars-1/toolbars-plan.md), with the owner's answer (a) to Q1: no hiding on scroll in this unit.
- The implementer's [report](../../toolbars-1/toolbars-report.md) and its `checks/` and `probes/`.

**Lens:** feature proof. Each claim below comes from my own reading or run, or from the CI run that I cite. The commands, outputs, mutations and probes are in [`checks/feature-proof-checks.txt`](checks/feature-proof-checks.txt). I changed nothing that I committed in the tree. Each mutation and probe edit was restored, and `git status` was clean after each one.

**Verdict: not accepted.** Two findings hold the unit, and both return to the implementer:

- `reviewer-1`, tier A: a link button disabled in a toolbar and moved out of it doesn't get its tab stop back.
- `reviewer-2`, tier B: T7's focused rows fail in Firefox and WebKit, in CI and locally, because they read the state layer before its transition ends. `verify` fails on the head in `firefox` and `webkit` for that reason alone.

`verify`'s `chromium` job also fails, on the eight toolbar visual rows only, which have no reference until proposal #898 merges into the branch. Two tier C findings go to the architect and hold nothing (`reviewer-3`, `reviewer-4`).

Apart from `reviewer-1`, the required properties T1 to T14 hold, in the engines that their rows run in. All 16 mutations that I repeated fail the same rows in Chromium, Firefox and WebKit, except where a row's own condition explains the difference. The button family behaves as before outside a toolbar. The baselines pass approves the eight images of #898, against the toolbars page's tables and prose but not its figures.

## Scope

**Covered.**

- The source diff: `src/toolbar/`, the changes to `src/button/`, `src/button-group/connected-button-group.ts`, `src/fab/`, `preflight-restore.css`, and tproc's `TokenPackage.render`. I read it against `RD-198` properties 1 to 12, `RD-199` properties 1 to 5, and the plan's T1 to T14 and witnesses.
- The rows: `tests/toolbar/` and the changes to the listing suites and to `forced-colors.spec.browser.test.ts`.
- Locally in Chromium: the 84 affected files, unmutated.
- Locally in Chromium, Firefox and WebKit:
  - the toolbar files, unmutated;
  - 16 mutations: the implementer's ten witnesses and six of my own;
  - my probe of a link button's tab stop through the hold;
  - my probe of the T7 rows with the layer settled.
- Each engine's own accessibility tree of both toolbars (T9), and a Firefox control without material-x.
- The reach of tproc's change: the built package with and without it.
- CI's `verify` run `50663943002` on the head: every job, and the failing rows of the three engine jobs.
- Proposal #898, through the `baselines` pass. I viewed four of its images myself.

**Not covered.**

- Format, lint and typecheck: CI's `static` job passes on the head. I didn't run them again.
- Visual rows: they are CI's, and they wait for #898.
- The `.mdx` pages', stories' and the site entry's prose, beyond the presence of what the plan lists. CI's `docs` job passes.
- The size reading: I compared the report's table with `checks/size-after.json` for the two toolbar entries, `button/switch-icon-button` and `complete`, and they agree. I didn't measure again.
- A screen reader's announcement, as the plan says.

## Engines

**From CI** (`verify` `50663943002`, head `181811b1e`, conclusion failure). `static`, `docs` and `measurements` pass.

- **`chromium`:** 8 failed and 14416 passed. The eight are `tests/toolbar/toolbar.visual.browser.test.ts`'s V1 to V7 rows, with _"No existing reference screenshot found"_. Every affected browser file passes.
- **`firefox`:** 8 failed, 11527 passed and 12 expected to fail. The eight are T7's focused rows, checked and unchecked, in both colour sets and both toolbars (`reviewer-2`).
- **`webkit`:** 8 failed and 11281 passed, with the same eight rows as `firefox`.

Every other affected file passes in both of those jobs, the button family's, the FAB's and the groups' among them. That includes `toolbar.browser.test.ts`, the rest of both toolbar spec files, `parent-child` and its sequences, and `private-properties`. The files skipped whole are `axe.browser.test.ts`, `closing-place.browser.test.ts` and the site's `back-forward-cache.node.test.ts` in both jobs, and `forced-colors.spec.browser.test.ts` in `webkit`.

**Locally, Chromium, unmutated.** 84 files, 4558 rows passed. The files are every test file that imports `src/button`, `src/fab`, `src/button-group` or `src/toolbar`, the toolbars' own files, the listing suites, and `visual-contracts.node.test.ts`.

**Locally, Firefox and WebKit, unmutated.** The toolbar files fail T7's focused rows in both engines, and in Firefox some hovered rows too, by 0.01 to 0.03 of opacity, and not the same ones from run to run. With T7's `enter()` ending in `settleAnimations`, the 103 rows of both spec files pass in the three engines (`reviewer-2`).

**Mutations repeated in the three engines.** I repeated every mutation of the implementer's record. Each one removes the mechanism of a required property, and focus, slotted styles, inheritance through shadow trees and the accessibility tree all differ between engines. I added a mutation for each property that the record has no witness for: T5, T8's own-colour reset, T10's single tab stop and T14. I also split the role from the orientation. T7's `enter()` was settled during these runs, and only then, so that `reviewer-2`'s timing didn't hide a mutation. With that edit, the control passes in each engine.

| Mutation | Property | Chromium | Firefox | WebKit |
| --- | --- | --- | --- | --- |
| The icon button's allowance reads `0px` for both target sizes | T1 to T4, `RD-198` p. 8 | 13 | same 13 | same 13 |
| `:host([arrangement='centered'])` never matches | T1 `centered` | 2 | same | same |
| The host's `gap: var(--_fab-between-space)` removed | T5, p. 11 | 4 | same | same |
| No button colour properties, and no FAB colours, declared | T6 to T8 | 50 | same | same |
| No reset of the toolbar's colours under a colour state | T6, `RD-199` p. 1 | 4 | same | same |
| The colour sets on `::slotted(*)` in place of the host | T1, T6, T8, `RD-199` p. 4 | 12 | same | same |
| The FAB set's elevations not declared | T8 | 3 | same | same |
| No reset of the toolbar's FAB colours under a FAB's colour | T8, `RD-199` p. 3 | 1 | same | same |
| The guard accepts every assigned element | T12 | 4 | same | same |
| Every button a tab stop | T10, T12, T13 | 12 | same | same |
| The floating toolbar's axis fixed horizontal | T11 | 2 | same | same |
| The internals' role not given | T9 | 5 | 2 | 2 |
| The internals' orientation not given | T9 | 2 | 1 | 1 |
| The release doesn't give the tab stop back | T13 | 4 | same | same |
| The forced-colors `@media` never matches, both toolbars | T14 | 2 | same | 0, the suite is skipped |

The differences are the rows' own conditions:

- The role and orientation mutations each fail Chromium's tree rows as well, which run only in Chromium (`describe.runIf`).
- The forced-colors suite is `describe.skipIf(server.browser === 'webkit')`, because Playwright doesn't emulate forced colors in WebKit.

**Against the implementer's record.**

- The allowance, `arrangement`, FAB elevation, guard, axis and release mutations fail as many rows as the record says.
- The reset and `::slotted` witnesses fail more rows here (4 and 12 against 2 and 5), because the record ran the docked toolbar's spec file alone: 47 rows.
- The record's colour witness fails 44 rows to my 50, because mine also removes the FAB's colours.
- My first form of the `::slotted` mutation wasn't valid, and isn't counted. It is described in the checks.

**Read from the implementer's record and not repeated:** nothing.

## The three points the implementer flagged

**T14 under the forced-colors suite's WebKit condition.** The condition is the suite's, `describe.skipIf(server.browser === 'webkit')`. It was there before the unit, and `RD-123`'s rows run under it. The new row adds no condition of its own, and the plan's T14 names _"the existing emulation command"_, which exists only in Chromium and Firefox. `RD-198` property 12 names no engine. The mutation fails both rows in Chromium and Firefox. No engine reads the edge in WebKit, and V7 is Chromium's. I read no defect. Whether the stopping boundary's _"a row needs an engine condition"_ covers a suite's existing condition is the architect's to say, and nothing waits on it.

**The reset and `::slotted` witnesses fail fewer T6 rows than the plan predicted.** Both explanations in the report hold in the three engines:

- **The reset.** `button/styles/icon`'s tonal package declares each colour on its own scope, so a tonal group's members draw tonal without the reset. The reset holds the default package's colours, and `color="filled"`'s four rows fail without it.
- **`::slotted`.** A custom property declared on a slotted item is inherited by what that item holds. So a connected group's members and a split button's buttons still read the colours, and their T6 rows pass under the mutation in each engine. What fails is the vibrant surface, the floating container's colours, the checked toggle and `color="filled"`: a declaration on the slotted host is in an outer context, and it wins over the button's own `:host` reset.

The mutation is still caught, so the witness stands. `RD-199`'s rejected alternative is a different mechanism: `::slotted()` rules that set the button's own private properties. Its stated reason, that they reach only the slotted buttons, holds for that alternative. The plan's witness sentence about the nested rows doesn't hold. That is a record correction for the architect, not a defect.

**P-1's "gap plus 8" and `RD-198` property 8.** Property 8 gives an icon button under 48dp its 48dp of the axis, with its box centred. That is `(48 − size) / 2` on each side, so 8 for a 32dp box and none for the 52dp one. Horizontally, the plan's P-1 sentence _"the gap plus 8 … with the default, narrow and wide widths"_ holds only for the default width. The plan says that the decisions govern, and P-1's readings, the sheet and T1 to T4 follow property 8. The allowance mutation fails T1 to T4 in each engine. No defect. The plan's sentence is the architect's to correct.

## Property by property

| Property | Reading |
| --- | --- |
| `RD-198` p. 1, surface | Holds. Both tags, the attributes, the slots, the `container` part, the entries in `files.json`, `package.json` and `react.ts`, and `ToolbarCore` shared. Without the attribute, `color`, `arrangement` and `layout` behave as their default keywords, because the code reads only `vibrant`, `centered` and `vertical`. No row reads that (`reviewer-3`). |
| p. 2, role, name and orientation | Holds. The internals rows pass in the three engines. Chromium's tree: `toolbar` named _Edit_, with an orientation that follows `layout` through a change both ways. Firefox's tree: `toolbar`, _Edit_, horizontal or vertical as built, but not after a change of `layout`. The control without material-x reads the same in Firefox for an internals change and for an `aria-orientation` attribute change, so it is the engine or this way of reading, not the element. WebKit's inspector gives `toolbar` and _Edit_, and has no field for orientation. |
| p. 3, one tab stop over the buttons | Holds for the six button elements: T10 to T12 pass in each engine, and the guard and single-stop mutations fail them. `mx-split-button` isn't in `groupMembers`, so it isn't an item, as p. 3 lists. |
| p. 4, the hold | Holds for the buttons that T13 reads. It doesn't hold for a link button disabled while the toolbar holds it, then moved out and enabled (`reviewer-1`). |
| p. 5, 6, 8 and 11, geometry | Hold in each engine: T1 to T5, and the allowance, `arrangement` and FAB gap mutations. |
| p. 12, forced colors | Holds in Chromium and Firefox. WebKit has no emulation (above). |
| `RD-199` p. 1 and 2 | Hold: T6 and T7 in Chromium, and in Firefox and WebKit with the layer settled. Unsettled, T7 fails there (`reviewer-2`). |
| `RD-199` p. 3, the FAB | Holds: T8, the FAB elevation and own-colour mutations. |
| `RD-199` p. 4, inheritance | Holds as a mechanism. The floating toolbar declares the button colours on its host and not on its `container` (`reviewer-4`). |
| `RD-199` p. 5, documentation | Holds. Each of the seven button elements' and both FABs' `@attr color` lines carries the sentence. |
| Unchanged outside a toolbar | Holds. The button family's, FAB's and groups' suites pass: in Chromium locally, and in CI's `firefox` and `webkit` jobs. tproc's change alters only the five button sheets that use it: `default/main`, `default/disabled`, `default/switch`, `icon/main` and `icon/switch`. T6's _"outside a toolbar"_ rows pass in each engine. The group release's `setTabStop(true)`, now made for every member, writes a `tabindex` that only the button itself writes, so nothing changes for a member that wasn't a tab stop. |

## Baselines

**Proposal #898** has its head `baselines/material-x/toolbars-1` at `55aed5489` and its base `material-x/toolbars-1`. The `baselines` run `50663896689` recorded it on `3a0780139`, the last commit before the head that changed more than records. It adds eight images and changes none.

The `baselines` pass, launched on #898 with its number, base and recorded commit, **approves all eight images and holds none**. It read them against V1 to V7 and against `m3-spec/pages/components/toolbars.md`. That copy, read from slot `c`, is byte-identical to slot `h`'s. **The scope of the approval:** the page's token tables and prose, not its figures `specs-5`, `specs-7`, `specs-10` and `guidelines-23`, which the committed copy doesn't hold. So the approvals rest on the tables and on the plan's own readings of the figures.

The pass notes one point of judgement, with no sentence to quote. In `docked-toolbar-forced-colors`, only its square corners distinguish the filled square button from the other buttons. V7's request covers only the floating toolbar's checked toggle, which stays distinct. I viewed that image, V1, V3 and V5 myself, and agree with what the pass describes. It holds nothing, so no defect of the pass is mine to confirm. The owner reviews each image and merges the proposal.

## Findings

### reviewer-1

**A link button disabled while a toolbar holds it, then moved out and enabled, stays out of the tab order.**

- **Tier:** A. A page that disables a link action in a toolbar and moves it elsewhere gets a link that Tab never reaches.
- **Current behaviour:** `mx-link-icon-button`'s and `mx-link-button`'s `setTabStop` writes nothing while the link is disabled. `useDisableableLinkable` keeps the anchor's `tabindex` from the moment it was disabled, and writes it back when the link is enabled. A link that isn't the toolbar's tab stop has `tabindex="-1"`. Disabled, it keeps `-1`. Moved out of the toolbar, it gets the release's `setTabStop(true)`, which does nothing because the link is disabled. Enabled, it gets `-1` back. Inside the toolbar, the roving controller writes the tab stop again when `disabled` changes, so the toolbar itself recovers. Outside it, nothing writes the tab stop.
- **Why it is a problem:** `RD-198` property 4 says _"An element that stops being its item gets back the tab stop that it had before the toolbar held it"_. The plan's T13 says that a button moved out _"is a tab stop of its own again, with its own `tabindex` state as before it joined"_. Before this unit, link buttons had no `setTabStop`, so this path is new.
- **Evidence:** [`probes/review-link-probe.browser.test.ts.txt`](probes/review-link-probe.browser.test.ts.txt), section 6 of the checks. In each toolbar, in Chromium, Firefox and WebKit, the anchor reads `-1` after the steps, and Tab from a button before the link doesn't reach it. `mx-link-button` has the same setter, by reading. No row of T13 uses a link button.
- **Required property:** a link button that leaves a toolbar is a tab stop of its own once it is enabled, whatever its `disabled` state when it left, in each engine. A row witnesses it.
- **Routed to** the implementer.

### reviewer-2

**T7's focused rows read the state layer before it settles, and fail in Firefox and WebKit.**

- **Tier:** B. The rows are an instrument of `RD-199` property 2, and they fail where the property holds. `verify` fails on the head because of them.
- **Current behaviour:** `tests/toolbar/button-colors.ts`'s `enter()` brings a button into the state, waits one `nextFrame()`, and reads `.ripple::before`. That pseudo-element has `transition: opacity 15ms linear`. The rows fail as follows:
  - **CI:** in `firefox` and `webkit`, all eight focused rows read opacity 0 where the set gives 0.1.
  - **Locally:** the same eight fail. In Firefox, some hovered rows also read 0.05 to 0.07 against 0.08, and not the same rows each run.
- **Why it is a problem:** these rows fail where the property holds, because of the engines' timing, so their failure is no evidence about the property. `verify` must pass before the unit is accepted. `tests/core/focus-layer.spec.browser.test.ts` reads the same layers after `settleAnimations`.
- **Evidence:** CI job logs `156332968537` and `156332968547`, and sections 2 to 4 of the checks. With `enter()` ending in `settleAnimations(button)`, all 103 rows of both spec files pass in each engine. The colour mutation still fails 50 of them, so the rows still detect a missing property.
- **Required property:** T7's rows read the layer in its settled state in every engine, pass in CI's three engine jobs, and still fail with the colour mutation.
- **Routed to** the implementer.

### reviewer-3

**No row reads the toolbars' default keywords.**

- **Tier:** C. The keywords draw as their absence, by reading. Each attribute's code and selectors read only the other value.
- **Current behaviour:** `RD-198` property 1 says that _"both keywords can be written (`repo:RD-194`)"_, for `color`, `arrangement` and `layout`. `tests/default-keywords.browser.test.ts` (#872) says that it reads _"every component's enumerated attribute but the button family's"_, and it doesn't import either toolbar. The plan's list of suites predates that file, which reached `main` after the plan.
- **Why it is a problem:** the property has no witness, and the suite's statement of its scope is no longer true once the toolbars merge.
- **Evidence:** the imports and `CASES` of `tests/default-keywords.browser.test.ts` at the head.
- **Required property:** each toolbar attribute's default keyword has a row, or the suite's scope says why the toolbars are left out.
- **Routed to** the architect, to say whether the unit owes the rows.

### reviewer-4

**The floating toolbar declares the button colours on its host, where `RD-199` property 4 names its `container`.**

- **Tier:** C. I found no element that the contract allows that observes the difference.
- **Current behaviour:** `toolbar/styles/floating/tokens.ts` calls `createColorTokens(':host', …)`, so the `--_toolbar-` button colours are declared on the floating toolbar's host. That means the element in the `fab` slot inherits them too. The FAB doesn't read them.
- **Why it is a problem:** `RD-199` property 4 says _"the buttons' on the docked toolbar's host and on the floating toolbar's `container`"_. The record and the code describe different places.
- **Evidence:** `floating/tokens.ts` lines 91 to 97 and `docked/tokens.ts` line 10, at the head.
- **Required property:** the decision and the code name the same element.
- **Routed to** the architect.

## Observations, not findings

- In WebKit's tree, each `mx-icon-button` host named by `aria-label` is a `group` with that name, around the native `button` of the same name. That is the button family's own behaviour, which this unit doesn't change.
- Firefox's tree, as read through `nsIAccessible`'s states, doesn't follow a change of orientation, even for a plain `aria-orientation` attribute (section 7). A later reading of trees in Firefox shouldn't count it against an element without a control like this one.
- The implementer's two observations, the toolbar-coloured `mx-button`'s hovered elevation of 1 and the floating toolbar's `--_shadow-color` reset, stand as written. `RD-199` says nothing of a button's elevation.

## Next

The implementer fixes `reviewer-1` and `reviewer-2` on the branch, and adds `record-baselines` again only if a change alters what a visual row draws. A recheck reads them, and `verify` on the new head once #898 has merged into the branch. The architect answers `reviewer-3` and `reviewer-4`, and the plan-text points above.
