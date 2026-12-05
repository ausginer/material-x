# The owner's review of 2026-12-05: the plan

The unit of #560, on `material-x/owner-review-2026-12-05`. It finishes the owner's edits and carries out his review on the same branch, as he asked.

## Inputs

- The owner's review, [`owner-review-2026-12-05.md`](../owner-review-2026-12-05.md): six TS points and one CSS point.
- The owner's commits `280b59fc6`, `3fc8a5f2c`, `3d734a2ea` and `4bedbc4a1` on `78e7529b7`. The last one repairs `mx-top-app-bar`, which `3d734a2ea` broke.
- The coordinator's prompts of 2026-12-05, and Mx Architect Explainer's F2, which the coordinator relayed.
- Read at `4bedbc4a1`. Its tree differs from `3d734a2ea` only in `top-app-bar.ts`.
- Decisions: `repo:RD-128`, `repo:RD-129`, `repo:RD-130` and `repo:RD-131`, minted for this unit. They build on `repo:RD-79`, `repo:RD-93`, `repo:RD-125` and `repo:RD-126`.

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
| TS 5, no reparenting | Rule and split settled; reach and name open | `RD-129`, with Q1 and Q2 |
| TS 6, `menu-item-core.ts` | Rule settled; reach open | `RD-131`, with Q1 |
| CSS, nesting | Settled | `RD-128` property 3 |
| F2, the top app bar's scroll observation | Question | Q5 below |

**TS 1 (`RD-128` property 1).** `mx-select` and `mx-menu` have no member outside the constructor that needs a private one. Their fields, accessors and methods become local variables and closures in the constructor. `mx-select`'s `#sync` is the context provider's callback until `RD-126` replaces the provider, and it is a closure like the others.

**TS 4 (`RD-128` property 2).** The places at `4bedbc4a1`:

- `select.ts`'s `const root = this.shadowRoot!` beside `useCore`;
- `this.shadowRoot!` after `useCore` in `connected-button-group.ts`, `option.ts`, `menu-item.ts` and `circular-progress-indicator.ts`;
- any alias that the work of Part B adds or that the merges of `main` bring.

A helper that receives only the host, such as `useNotchedOutline`, keeps reading `host.shadowRoot!`, unless `RD-129` Q1 (c) makes it take the element.

**CSS (`RD-128` property 3).** At `4bedbc4a1`, six sheets repeat a host selector over two or more top-level rules: the navigation item, the navigation rail, the linear and circular progress indicators, the radio and the checkbox. The census is [`probes/host-groups.mjs.txt`](probes/host-groups.mjs.txt), run as `node host-groups.mjs $(find src -name '*.css')` from `packages/material-x`. It reads top-level rules only, so the implementer also reads the rules inside each `@media` block, and runs it again after each merge of `main`.

**TS 3 (`RD-130`).** Core gets `useFormDisabled` and `useFormReset`, and `formDisabledCallback` passes `disabled` on. The four users in material-x move to them.

**TS 5 (`RD-129`).** The owner's commit already moved `mx-switch`'s activator into its template and split the three cores. Part A items 1, 2 and 7 finish that. Q1 decides whether the outline, the live region and the list items' shared parts move into templates, and Q2 decides the switch core's name.

**TS 6 (`RD-131`).** The places are `menu-item-core.ts`, `reorder-event.ts` and `sortable-item.ts`. Q1 decides whether the rule reaches `src/core/`.

## Questions for the owner

Each question is in its decision with its options and costs. Here is each one, with the architect's recommendation.

- **Q1, `RD-129` Q1: which helpers may no longer add lasting elements to a shadow tree?** Recommended: **(a)**, all three that do today. The outline, the live region and the list items' shared parts move into templates, for about twenty-five lines of repeated markup.
- **Q2, `RD-129` Q2: what is the switch's core called?** Recommended: **(a)** `CheckableHost.ts`, with `useCheckableHostCore` and `useCheckableHostBehavior`.
- **Q3, `RD-131` Q1: do module names in `src/core/` follow the rule too?** Recommended: **(a)** no. Nothing there reads as an element.
- **Q4: the order against #555.** Below.
- **Q5, F2: does `mx-top-app-bar` keep observing the document's scroll?** Its IntersectionObserver has `root: document`, and its target is a one-pixel `popover="manual"` element of its own shadow tree, which the top layer places against the initial containing block. Under `RD-125` property 1 the component takes no account of the document, and property 6 doesn't list this place.
  - **(a) An exception by `RD-125`'s rule. Recommended.** A new decision names the need: Material's on-scroll container colour and the public `@cssstate scrolled`, which means that the page is scrolled away from its start. It also names the bound: one pixel of the component's own shadow tree, observed against the document's scroll, and nothing else of the page. `RD-125`'s list gets the place with that decision beside it. No code changes.
  - **(b) Rework the component** so that the page gives the scroll state, through an attribute that the page sets. **Cost:** the public `scrolled` state stops being automatic, every page writes a scroll listener, and the top app bar's 84 rows change.
  - **(c) Drop the scrolled state.** **Cost:** Material's on-scroll colour is lost.

  **Recommendation: (a).** The state is the component's documented contract, and the bound keeps the exception to one element of the component's own tree. The architect records it as a decision on the owner's answer. It needs no code, so it goes with this unit. Under (b) or (c) the work leaves the unit, and the architect registers it as a finding.

None of the questions blocks Part A or the settled parts of Part B. Each answer changes only the item that it names.

## The work

1. Part A, items 1 to 11. Run the switch, badge, top-app-bar and split-button rows, and core's controller rows, before item 2 of this list starts.
2. `RD-130`: the two controllers in core, their tests, README rows and entries. Then the four users in material-x. Core is rebuilt before material-x's typecheck.
3. `RD-128` property 1: `mx-menu`, then `mx-select`.
4. `RD-128` property 2: the places above.
5. `RD-129`: the answer to Q2. Then the answer to Q1. Under (a), `useNotchedOutline`, `useAriaNotifyPolyfill` and `useListItemCore` take their element as an argument, and the templates of `mx-select`, the text fields, `mx-sortable-list`, `mx-list-button-item` and `mx-list-link-item` hold it.
6. `RD-131`: the three modules, and Q3's answer. The rule goes into `CONTRIBUTING.md` Part I, _Naming and self-documentation_, with its change-record row.
7. `RD-128` property 3: the sheets.
8. The status sentences of `RD-128` to `RD-131`, after the pull request is ready, as `documentation.md` §6 says.
9. The report, `owner-review-report.md`, with the rows, the sizes and each place that a property reached.

## Rows

- **Existing rows pass unchanged.** That covers every behavior, spec and visual row of material-x and core, with no visual baseline recorded again. Parts A and B change no drawing except item 6, which brings back the drawing of `78e7529b7`.
- **New rows:** Part A items 3, 5 and 6. For `RD-130`, core's rows:
  - `useFormDisabled`'s callback gets `true` and then `false` as the element's own `disabled` attribute is set and removed;
  - it gets the same as a `<fieldset>` around the element is disabled and enabled;
  - `useFormReset`'s callback runs once at `form.reset()`;
  - neither runs for a form that the element isn't in.
- **Witnesses** for each new row: the row fails when the property is removed. Examples: the badge's update at connection, the split button's turn rule, `formDisabledCallback` passing `disabled`.
- **Engines.** The implementer runs Chromium, and CI runs the other two, as `test-architecture.md` says.

## Size

Report the Brotli size of each material-x entry that changes, and of core's new entries, before and after, with each package's size bench. `RD-128` property 1 should shrink `mx-select` and `mx-menu`, because a minifier renames local variables and keeps `#private` names. Q1 (a) moves markup from helpers into templates. The report explains any entry that grows by more than 1%.

## Order against other work

These units touch the same files. At `4bedbc4a1`:

- **#559** (`disabled-press-1`, the disabled press) changes `split/main.styles.css`'s `:active` rules, which Part A item 6 edits, and the button groups' slotted styles.
- **#546** (`link-icon-button-1`) adds `mx-link-icon-button`, which calls `useButtonCore` with the signature from before the split, and `FABCore.ts`, which takes `fab.ts`'s body.
- **#547** (`interactive-card-1`) adds the interactive cards. **#557** (`forced-colors-1`) adds `@media (forced-colors: active)` rules to fifteen sheets, among them the navigation item's.
- **#555**'s plan (`RD-126`) rewrites the button family's group link in `useButtonBehavior`, the select and the option, the sortable list and the navigation. It starts after #559 merges, and it has no implementation yet.

**Recommended order:**

1. #559, #546, #547 and #557 merge first, in their own order. Each is ready or near it.
2. Then this unit merges `main` and applies its properties to what they added: the link icon button's and the link FAB's cores, the cards, and the new forced-colours rules.
3. **Q4: #560 before #555's implementation. Recommended.** #555 then writes its accessors in the shapes that `RD-128`, `RD-129` and `RD-130` set, and its plan's readings of the links stay true, because this unit changes no link. The cost is that #555 waits for this unit. **The other order** lets #555 start as soon as #559 merges. This unit then applies `RD-128` property 1 to `mx-select` after `RD-126` rewrites the select's link, and resolves `useButtonBehavior` against #555's version. If the owner takes the recommended order, #555's plan's _Order against other work_ gets an amendment on its own branch.

## Stopping boundary

The implementer stops and returns to the architect when:

- an existing row changes its outcome in an engine and this plan doesn't name the change;
- a place that a property reaches can't meet it without a change in behavior or drawing;
- the answer to Q1, Q2, Q3 or Q4 hasn't come when the work reaches the step that needs it. The steps before it go on;
- the sizes grow by more than 1% in an entry, with no reason that the report can give.

The unit is done when Part A and Part B hold, every row passes in the three engines on `verify`, and the report is written. Q5 doesn't hold up the unit.

**The owner's review points are this unit's work items, not findings,** on his word of 2026-12-05, relayed by the coordinator. They are repaired in place on this branch. A finding is registered only for work that leaves the unit, such as F2 under Q5 (b) or (c).

**The feature proof** reads the owner's four commits, `280b59fc6`, `3fc8a5f2c`, `3d734a2ea` and `4bedbc4a1`, together with the implementer's repairs, against `78e7529b7`. Where one of the owner's changes is meant to change behavior, a row may change with it, and the report names each changed row and the change that it follows. Part A restores the behavior of `78e7529b7` everywhere else.

## Out of scope

- `RD-126`, #555's unit.
- Places of `RD-125` property 6 other than F2.
- The owner's split-button classes `.lead` and `.tail` in place of type selectors stay. The review states no rule for them, so this unit applies none to other sheets.
