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

## Part C: a hook's own markup at a marker

Planned 2026-12-05 by the architect, on `RD-129` as amended a third time, properties 3, 5 and 6, in the commit that adds this part. The owner answered O1 (a): this lands in #560 before it merges. With (b) it would have been a unit of its own after #560's merge, with the same content. Every step of this part is #560's only because of that answer. The probes and their outputs are [`checks/markers.txt`](checks/markers.txt), and the probes are in [`probes/`](probes/), named `markers-*`.

**What Part B left, at `e9cdabdde`.** `9d3247b0f` put the hooks' own markup in seventeen templates:

- `<div class="ripple">` in `button.tpl.html`, `icon-button.tpl.html`, `link-button.tpl.html`, `switch-button.tpl.html`, `switch-icon-button.tpl.html`, `button-card.tpl.html`, `link-card.tpl.html`, `checkbox.tpl.html`, `fab.tpl.html`, `list-button-item.tpl.html`, `list-link-item.tpl.html`, `navigation-item.tpl.html` (in `.indicator`), `radio.tpl.html` and `switch.tpl.html` (in `.handle`);
- the notched outline in `select.tpl.html`, `text-field.tpl.html` and `multiline-text-field.tpl.html`;
- the live region in `sortable-list.tpl.html`.

Each component finds the element with `querySelector` and passes it to the hook directly or through its core's behavior function.

### The work

1. **Core: `replaceMarkers` in `src/utils/DOM.ts`,** with the contract of `RD-129` property 6, its JSDoc stating the preconditions, and a mention in `README.md`'s row for `@ydinjs/core/utils/DOM.js`. The module and its export already exist, so `files.json` and `exports` don't change. Rebuild core before material-x's typecheck.
2. **`vite-custom-element-assets`:** `keep_ssi_comments: true` in `MINIFY_CONFIG`.
3. **The three hooks hold their markup again.**
   - `ripple.tpl.html` holds `<div class="ripple"></div>`.
   - `notched-outline.tpl.html` and `aria-notify.tpl.html` hold what they held before `9d3247b0f`.

   `useRipple(host, rippleHost = host)`, `useNotchedOutline(host, label)` and `useAriaNotifyPolyfill(host)` each insert their markup with `replaceMarkers(host.shadowRoot!, { name: template })` and act on the element returned. The marker names are the keys: `ripple`, `notchedOutline` and `ariaNotify`. A hook reads `host.shadowRoot!` where it uses it, with no local name for it (`RD-128` property 2). The behavior functions that pass a ripple element on stop taking it: `useButtonBehavior`, `useCheckableBehavior`, `useInteractiveCardBehavior` and `useInteractiveListItemBehavior`.

4. **The seventeen templates mark the place.** Each inlined element above becomes its marker, at the same place in the tree, so no drawing changes. The `querySelector` calls for `.ripple`, `.notched-outline` and `.aria-notify` go from the constructors.
5. **Lint:** the rule of `RD-129` property 6, in the configuration that lints `packages/material-x/src`, with a message that cites `repo:RD-129`. Use an existing restriction rule, ESLint's or Oxlint's, not a new plugin. If no existing rule can express the scope, stop and return with what it would match.
6. **The amendment's status:** after step 5, the implementer adds _"**Implemented** by #560"_ to the third amendment's status sentence, as `documentation.md` §6 says.
7. **The report:** a Part C section in `owner-review-report.md`, with each place changed, the rows, the witnesses and the sizes.

### Rows and witnesses

- **Existing rows pass unchanged** in the three engines, visual rows included, with no baseline recorded again. The markup returns to the same places in the tree.
- **New rows, core** (`tests/utils/DOM.browser.test.ts`):
  - one call replaces every marker: three markers, each of its own name, in different parents;
  - a template's own markers are replaced before it is inserted, two levels deep, and the returned nested element is in the tree;
  - a comment without `#`, and a marker whose name `templates` doesn't hold, stay as they are;
  - a marker whose name is only an inherited key, such as `#toString`, stays;
  - the returned object maps each name to the element inserted at its marker.
- **Witnesses, core,** each failing the row it names:
  - the owner's draft's walker loop, which goes on from a replaced node, fails the first row;
  - inserting a clone before filling it fails the nesting row;
  - dropping the `#` test fails the comment row;
  - an `in` lookup in place of an own key fails the inherited-key row.
- **Witnesses, material-x:**
  - with `keep_ssi_comments` removed, the ripple's, the outline's and the live region's rows fail;
  - with one component's marker removed for each hook (`mx-button`'s ripple, `mx-select`'s outline, `mx-sortable-list`'s live region), that component's rows fail. This is F5's failure without a check. A hook whose removed marker fails no row is a gap: stop and return.
- No row or witness covers a cycle. It is outside the contract, and the probe shows the stack overflow in the three engines.
- **Engines.** The implementer runs Chromium, and CI runs the other two, as `test-architecture.md` says.

### Size

Report the Brotli size of each changed material-x entry and of `@ydinjs/core/utils/DOM.js`, before and after, with each package's size bench. A hook's entry gains a template import and a call, and the templates lose their inlined markup. Explain any entry that grows by more than 1%.

### Order

- **Part C can start now.** It doesn't wait for #546 and #557 to land.
- **The merge of `main` applies the properties in force** to what the merge brings. If Part C is in by then, #546's link icon button and FAB core mark their ripple's place and pass no ripple element. If the merge comes first, Part C covers them with the others.
- **The select rows' comments** (`reviewer-2`) are independent of Part C.
- **The feature proof reads Part C again** against `RD-129` properties 3, 5 and 6, and the probes cited here, together with the merge.

### Stopping boundary

The implementer stops and returns to the architect when:

- an existing row changes its outcome in an engine;
- a hook's markup can't be put where its marker is with the same drawing;
- the lint scope can't avoid non-DOM calls without types;
- an entry grows by more than 1% with no reason that the report can give.

**Out of scope:**

- the list items' shared markup, which stays inlined (`RD-129` property 3);
- `useShadowDOM`, which keeps cloning the component's templates;
- the owner's untracked draft in `/workspaces/material-x`, which this plan replaces and which nobody edits.
