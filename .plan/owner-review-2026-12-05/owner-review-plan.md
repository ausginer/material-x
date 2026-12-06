# The owner's review of 2026-12-05: the plan

The unit of #560, on `material-x/owner-review-2026-12-05`. It finishes the owner's edits and carries out his review on the same branch, as he asked.

## Inputs

- The owner's review, [`owner-review-2026-12-05.md`](../owner-review-2026-12-05.md): six TS points and one CSS point.
- The owner's commits `280b59fc6`, `3fc8a5f2c`, `3d734a2ea` and `4bedbc4a1` on `78e7529b7`. The last one repairs `mx-top-app-bar`, which `3d734a2ea` broke.
- The coordinator's prompts of 2026-12-05, and Mx Architect Explainer's F2, which the coordinator relayed.
- Read at `4bedbc4a1`. Its tree differs from `3d734a2ea` only in `top-app-bar.ts`.
- Decisions: `repo:RD-128` to `repo:RD-132`, minted for this unit, and the owner's answers of 2026-12-05. They build on `repo:RD-79`, `repo:RD-93`, `repo:RD-125` and `repo:RD-126`. `repo:RD-133`, the move that `RD-129` Q2's answer gives a unit of its own, is outside this unit.

## Readings

The checks are in [`checks/owner-commits.txt`](checks/owner-commits.txt).

- **Static, at `3d734a2ea`.** Core's and material-x's typechecks pass, and so does lint over the edited files. `fmt-check` fails on `list/ListCore.ts` and on `.storybook/preview-frame.css`. The formatter has `singleQuote: true`, so the owner's double quotes in the Storybook sheet go back to single quotes.
- **Behavior rows, Chromium, at `3d734a2ea`:** 42 of 1336 fail in 13 component directories. These are 22 rows of `mx-switch`, 19 of `mx-top-app-bar` and 1 of `mx-badge`. **At `4bedbc4a1`**, the top app bar's 84 behavior and spec rows pass. The switch and badge rows weren't run again, because the commit doesn't touch them.
- **CI** skipped every job on the draft. No other engine and no visual row has run on these commits.

## Part A: what the owner's edits still lack

Each item states the property that the finished state has, and the row that shows it. "Existing" means that a row already shows it and must pass.

1. **`mx-switch` activates again** (`RD-129` property 4). `switch.tpl.html` has `commandfor="#activator"`. `commandfor` takes an `id`, so the activator's `command` never runs. Rows: the existing activation and click rows of `switch.browser.test.ts`, 19 of the 22 failures.
2. **`mx-switch`'s host is its focus stop again** (`RD-129` property 4). `useHostCheckableCore` now adds `delegatesFocus: true`, which the switch's root didn't have at `78e7529b7`. Rows: the existing _"should be reached by Tab"_, _"should take focus on a press where a native checkbox does, with no ring"_ and the two _"focused track"_ rows. Items 1 and 2 together account for the 22 failures. The implementer confirms which change each row needs.
3. **`mx-badge`'s `large` state follows text written before the badge connects.** `useMutationObserver` observes only while the badge is connected, where the old observer ran from construction. So the badge also updates the state when it connects. Rows: the existing _"should be large with text"_, and a new row for text that changes while the badge is disconnected, read after the badge reconnects.
4. **The top app bar's guard keeps its reason.** `4bedbc4a1` dropped the comment that says why the guard exists: another element's connect callback can remove the host first, and a disconnected popover can't be shown. The comment goes back above the guard. Rows: existing, passing at `4bedbc4a1`.
5. **`useIntersectionObserver` is a finished entry of core.** It needs:
   - a browser test in `tests/controllers/`, as `useMutationObserver` has. Rows: it observes the given target, and the host by default, only while the host is connected; it reports an intersection change; it reports nothing after the host disconnects;
   - a row in the README's controller table;
   - its `files.json` and `exports` entries before `useKeyboard`, in alphabetical order.

   It returns its observer, as `useResizeObserver` does, and keeps that return.

6. **`mx-split-button`'s chevron turns again.** `3fc8a5f2c` renamed the chevron's selector to `.arrow`, but the template gives it the class `icon`, so the transition selects nothing. The commit also removed the rule that turns the chevron 180° while the trailing part is pressed and while the split button is open. The class and the selector take one name, and the turn comes back as it was at `78e7529b7`. Rows: a new behavior row reads the chevron's computed `transform` when open and when closed. The visual row _"should match the sizes, closed and open"_ runs on CI's runner.
7. **The cores' documentation matches the split.** The old JSDoc of `useButtonCore` is now above `useButtonBehavior`. It still describes the shadow root, `.host` and `createDisabledTreatment`, so each of the two functions gets its own. `useHostCheckableBehavior`'s JSDoc says that it returns the shadow root, and it returns nothing. `ButtonCoreResult` and `HostCheckableCoreInit` have no user, and both go.
8. **`FocusForwarding` is listed once per element.** `ButtonCoreTraits` now includes it, and `mx-button`, `SwitchCoreTraits` and `IconButtonCoreTraits` list it again. The later entries go.
9. **No dead lint suppressions.** `.oxlintrc.json` allows `max-params` for TypeScript, so the three `oxlint-disable-next-line max-params` comments in material-x suppress nothing. One is now above a function with two parameters. All three go.
10. **Formatting.** `just fmt` over the changed files, and `oxfmt` over `.storybook/preview-frame.css`, as `handoff.md` says.
11. **TS 2's sweep.** `mx-option` now uses `setAttribute` from `@ydinjs/core/attribute.js`. `mx-select`'s `color` handler repeats the same branch, and it uses `setAttribute` too.

## Part B: the review's points

| Point | Kind | Where |
| --- | --- | --- |
| TS 1, logic in the constructor | Settled | `RD-128` property 1: `mx-select` and `mx-menu` |
| TS 2, `setAttribute` | Settled, done by the owner | Part A item 11 for the sweep |
| TS 3, form controllers in core | Decided by the architect | `RD-130` |
| TS 4, aliases | Settled | `RD-128` property 2 |
| TS 5, no reparenting | Settled on Q1 (c) and Q2 (d) | `RD-129`; the switch's core's name is `RD-133`'s, after this unit |
| TS 6, `menu-item-core.ts` | Settled on Q1 (a) | `RD-131` |
| CSS, nesting | Settled | `RD-128` property 3 |
| F2, the top app bar's scroll observation | Settled, an exception, no code | `RD-132` |

**TS 1 (`RD-128` property 1).** `mx-select` and `mx-menu` have no member outside the constructor that needs a private one. Their fields, accessors and methods become local variables and closures in the constructor. `mx-select`'s `#sync` is the context provider's callback until `RD-126` replaces the provider, and it is a closure like the others.

**TS 4 (`RD-128` property 2).** The places at `4bedbc4a1`:

- `select.ts`'s `const root = this.shadowRoot!` beside `useCore`;
- `this.shadowRoot!` after `useCore` in `connected-button-group.ts`, `option.ts`, `menu-item.ts` and `circular-progress-indicator.ts`;
- any alias that the work of Part B adds or that the merges of `main` bring.

A helper that receives only the host reads no `host.shadowRoot!` for an element any longer, by `RD-129` property 5. It still reads it to adopt its own sheet.

**CSS (`RD-128` property 3).** At `4bedbc4a1`, six sheets repeat a host selector over two or more top-level rules: the navigation item, the navigation rail, the linear and circular progress indicators, the radio and the checkbox. The census is [`probes/host-groups.mjs.txt`](probes/host-groups.mjs.txt), run as `node host-groups.mjs $(find src -name '*.css')` from `packages/material-x`. It reads top-level rules only, so the implementer also reads the rules inside each `@media` block, and runs it again after each merge of `main`.

**TS 3 (`RD-130`).** Core gets `useFormDisabled` and `useFormReset`, and `formDisabledCallback` passes `disabled` on. The four users in material-x move to them.

**TS 5 (`RD-129`).** The owner's commit already moved `mx-switch`'s activator into its template and split the three cores. Part A items 1, 2 and 7 finish that. On Q1 (c), property 3 moves the lasting elements of four helpers into templates: the ripple's `.ripple` element, the notched outline, the live region and the list items' shared parts. Property 5 makes every helper take the elements that it acts on as arguments. Both decisions list their places. On Q2 (d), the switch's core keeps its names and its structure, except for Part A. `RD-133` renames it when `mx-checkbox` and `mx-radio` move onto it, in a unit after this one.

**TS 6 (`RD-131`).** The places are `menu-item-core.ts`, `reorder-event.ts` and `sortable-item.ts`, all in material-x's component directories. The rule is in `CONTRIBUTING.md`.

## The owner's answers, 2026-12-05

Relayed by the coordinator. The architect recorded each in its decision.

- **Q0:** the unit goes to the implementer.
- **Q1, `RD-129` Q1: (c).** In the owner's words: he had already started this migration in his pull request, so let's finish it. The options named three helpers, and `useRipple` is a fourth: it adds a lasting `.ripple` element. `RD-129` property 3 now names it.
- **Q2, `RD-129` Q2: (d),** after a pause. The owner wasn't asking for a new name. He asked why `CheckableCore` can't become part of the switch, since both cores do the same job, and discussed it with Mx Architect Explainer, who put (d) to him. This unit renames nothing, and the switch's core keeps its names and its structure. `mx-checkbox` and `mx-radio` move onto it in a unit of their own, and the one core then takes the name `CheckableCore`: `repo:RD-133`.
- **Q3, `RD-131` Q1: (a).** The rule covers only the component directories, and only in material-x.
- **Q4: (a).** This unit goes before #555's implementation, after #559, #546, #547 and #557 merge. #555's plan is amended to match, on its branch.
- **Q5, F2: (a).** An exception to `RD-125`, which `RD-132` records. It needs no code. In the owner's words: every rule has exceptions, and that's normal.

What the options and recommendations were is in the plan at `2e3e65f1c`.

## The work

1. Part A, items 1 to 11. Run the switch, badge, top-app-bar and split-button rows, and core's controller rows, before item 2 of this list starts.
2. `RD-130`: the two controllers in core, their tests, README rows and entries. Then the four users in material-x. Core is rebuilt before material-x's typecheck.
3. `RD-128` property 1: `mx-menu`, then `mx-select`.
4. `RD-128` property 2: the places above.
5. `RD-129` properties 3 and 5, in this order:
   - `useRipple` takes its `.ripple` element. The template of each component that has a ripple holds it, in the container where `useRipple` appends it at `4bedbc4a1`.
   - `useNotchedOutline`, `useAriaNotifyPolyfill` and `useListItemCore` take their elements. The templates of `mx-select`, the text fields, `mx-sortable-list`, `mx-list-button-item` and `mx-list-link-item` hold them.
   - The helpers that find elements take them instead, from property 5's list and from the implementer's own search.

   Nothing of the switch's core changes beyond Part A, on `RD-129` Q2 (d).

6. `RD-131`: the three modules of property 3. The rule is already in `CONTRIBUTING.md`.
7. `RD-128` property 3: the sheets.
8. The status sentences of `RD-128` to `RD-131`, after the pull request is ready, as `documentation.md` §6 says. `RD-132` holds without code, and its sentence stays as it is.
9. The report, `owner-review-report.md`, with the rows, the sizes and each place that a property reached.

## Rows

- **Existing rows pass unchanged.** That covers every behavior, spec and visual row of material-x and core, with no visual baseline recorded again. Parts A and B change no drawing except item 6, which brings back the drawing of `78e7529b7`. Moving an element into a template must not change a drawing. The ripple's element keeps its place in the tree, so its visual rows stay as they are.
- **New rows:** Part A items 3, 5 and 6. For `RD-130`, core's rows:
  - `useFormDisabled`'s callback gets `true` and then `false` as the element's own `disabled` attribute is set and removed;
  - it gets the same as a `<fieldset>` around the element is disabled and enabled;
  - `useFormReset`'s callback runs once at `form.reset()`;
  - neither runs for a form that the element isn't in.
- **The ripple's wiring,** added 2026-12-06 on `recheck-1` (below). For each element whose template holds `<div class="ripple">`, a press on the element starts the ripple's animations on that template's `.ripple` element, and on no other element. Existing rows don't show this: they show where the element is, and only for five elements that a press starts an animation somewhere in the shadow root.
- **Witnesses** for each new row: the row fails when the property is removed. Examples: the badge's update at connection, the split button's turn rule, `formDisabledCallback` passing `disabled`.
- **Engines.** The implementer runs Chromium, and CI runs the other two, as `test-architecture.md` says.

## Size

Report the Brotli size of each material-x entry that changes, and of core's new entries, before and after, with each package's size bench. `RD-128` property 1 should shrink `mx-select` and `mx-menu`, because a minifier renames local variables and keeps `#private` names. `RD-129` properties 3 and 5 move markup from helpers into templates and lookups from helpers into constructors. The report explains any entry that grows by more than 1%.

## Order against other work

These units touch the same files. At `4bedbc4a1`:

- **#559** (`disabled-press-1`, the disabled press) changes `split/main.styles.css`'s `:active` rules, which Part A item 6 edits, and the button groups' slotted styles.
- **#546** (`link-icon-button-1`) adds `mx-link-icon-button`, which calls `useButtonCore` with the signature from before the split, and `FABCore.ts`, which takes `fab.ts`'s body.
- **#547** (`interactive-card-1`) adds the interactive cards. **#557** (`forced-colors-1`) adds `@media (forced-colors: active)` rules to fifteen sheets, among them the navigation item's.
- **#555**'s plan (`RD-126`) rewrites the button family's group link in `useButtonBehavior`, the select and the option, the sortable list and the navigation. It starts after #559 merges, and it has no implementation yet.

**The order:**

1. #559, #546, #547 and #557 merge first, in their own order. Each is ready or near it.
2. Then this unit merges `main` and applies its properties to what they added: the link icon button's and the link FAB's cores, the cards, and the new forced-colours rules.
3. **#560 goes before `RD-133`'s unit,** which moves `mx-checkbox` and `mx-radio` onto the switch's core as #560 leaves it.
4. **#560 goes before #555's implementation,** on the owner's answer to Q4. #555 then writes its accessors in the shapes that `RD-128`, `RD-129` and `RD-130` set. Its plan's readings of the links stay true, because this unit changes no link. #555's plan's _Order against other work_ is amended on its branch to match.

## Stopping boundary

The implementer stops and returns to the architect when:

- an existing row changes its outcome in an engine and this plan doesn't name the change;
- a place that a property reaches can't meet it without a change in behavior or drawing;
- the work would need a change to the switch's core other than Part A's, which is `RD-133`'s unit. The other steps go on;
- the sizes grow by more than 1% in an entry, with no reason that the report can give.

The unit is done when Part A and Part B hold, every row passes in the three engines on `verify`, and the report is written.

**The owner's review points are this unit's work items, not findings,** on his word of 2026-12-05, relayed by the coordinator. They are repaired in place on this branch. A finding is registered only for work that leaves the unit. None does at present: F2 is `RD-132`'s exception. The move of `mx-checkbox` and `mx-radio` leaves the unit, and it is a decision, `RD-133`, and not a finding.

**The feature proof** reads the owner's four commits, `280b59fc6`, `3fc8a5f2c`, `3d734a2ea` and `4bedbc4a1`, together with the implementer's repairs, against `78e7529b7`. Where one of the owner's changes is meant to change behavior, a row may change with it, and the report names each changed row and the change that it follows. Part A restores the behavior of `78e7529b7` everywhere else.

## Out of scope

- `RD-126`, #555's unit.
- The places of `RD-125` property 6. F2 isn't one of them: it is `RD-132`'s exception.
- The owner's split-button classes `.lead` and `.tail` in place of type selectors stay. The review states no rule for them, so this unit applies none to other sheets.

## The feature proof's findings, ruled 2026-12-05

The architect's rulings on the two tier-C findings of the [feature proof](../reviews/owner-review-2026-12-05/feature-proof-claude.md), which accepts #560 at `90f975e69`, read at `7a1620046`. The branch fixes both, so each keeps its local id and neither is an issue.

- **reviewer-1, a record change, made.** `mx-navigation-rail`'s `this.shadowRoot!` stays. `NavigationCore`'s constructor keeps the root and returns nothing, so the read is the root's only name in the rail's constructor and not a second one. `repo:RD-128` property 2 and `CONTRIBUTING.md`'s _Shape_ now say so, and RD-128's clarification gives the reasons and the alternatives that lost.
- **reviewer-2, a row change, owed by the implementer with the merge of `main`.** _"should close the menu when it becomes disabled"_ and _"should close the menu when its fieldset becomes disabled"_, in `tests/select/select.browser.test.ts`, each say why only Firefox and WebKit catch a missing close from `formDisabled`, as the switch's row _"should neither be pressed nor draw a pressed handle once disabled while Space is held"_ does. Chromium blurs a control that is disabled while focused, so the select's `focusout` handler closes the menu there too. The rows keep opening the menu as a user does. A menu opened by a script, with the focus elsewhere, would make Chromium catch the missing close, but no user reaches that state. The B3 result in [`checks/mutations-core.txt`](../reviews/owner-review-2026-12-05/checks/mutations-core.txt) stands as the witness, and the reading of the merge checks the two comments.

## The recheck's finding, ruled 2026-12-06

The architect's ruling on `recheck-1`, tier B, of the [recheck](../reviews/owner-review-2026-12-05/recheck-claude.md) of the merges of `main`, read at `bc39b4bc0` and recorded at `5b2296e13`. The coordinator relayed the question. `recheck-2` is the owner's, at the merge, and isn't ruled here.

**`recheck-1`: this unit owes the row,** _Rows_' "the ripple's wiring". It keeps its local id and isn't an issue, because the work stays in the unit.

- **Why this unit.** Before #560, `useRipple` created its element, so no component could give it the wrong one. `RD-129` properties 3 and 5 move that guarantee into each of the 17 constructors that find `.ripple` and pass it on. This plan said that the existing rows show it, and M5a to M5c and M5f show that they don't for `mx-link-fab`, `mx-link-icon-button`, `mx-search-bar` and `mx-link-button`. The gap is this plan's, so it is repaired on this branch, as the owner's word of 2026-12-05 asks of the unit's own work.
- **Why not reading.** The wiring holds at `bc39b4bc0` by reading (the recheck's reading 6). But the next units change these constructors again: `RD-133` moves `mx-checkbox` and `mx-radio` onto the switch's core, and `RD-136` composes the `.ripple` element into the templates at build. `RD-136`'s Q5 keeps the component finding the element and passing it, so the row still holds after `RD-136` and guards both units, where a reading would have to be made again in each.
- **Scope.** Every element whose template holds `.ripple`, 17 at `bc39b4bc0`, and not only the four that the recheck mutated. The five rows of `ripple.browser.test.ts`'s _"should show the press of %s that connected in a hidden iframe"_ observe an animation anywhere in the shadow root, so an element that passes another element of its own tree passes them. The new row observes the target.
- **Witnesses.** For each element, its row fails when its constructor passes a new element outside the tree instead of `.ripple`, as M5a to M5f do. For at least one element, the row also fails when the constructor passes another element of its own tree, such as `.host`. The implementer runs them in Chromium, and the recheck reads them in the three engines.
- **What doesn't change.** No source file, no decision and no drawing. `RD-129` stands as it is.
- **Next.** The implementer adds the row and its witnesses on this branch, and the reviewer rechecks the delta. Nothing else that the recheck read prevents acceptance.
