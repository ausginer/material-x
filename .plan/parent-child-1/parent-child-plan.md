# A parent tracks its children: the plan

**By the architect, 2026-12-05, on `material-x/parent-child-1`, from `07befdfaf`.** It implements [`repo:RD-126`](../decisions/RD-126.md), which implements [`repo:RD-125`](https://github.com/ausginer/material-x/blob/4c994e217/.plan/decisions/RD-125.md) property 5 and the last two places of its property 6. The owner's answers are quoted in `RD-125`. This plan holds the readings, the design that the architect recommends within `RD-126`'s properties, the rows and the work. It restates no property.

## Inputs

- `RD-125`, with its amendment of 2026-12-05, read at `4c994e217` on `repo/component-encapsulation-2`, and `RD-126`.
- Mx Architect Explainer's findings F1 to F6 and proposals P1 to P6, relayed by the coordinator. The architect read F1 to F5 at `07befdfaf` (below). F6 is read from `packages/core/src/element.ts`.
- `CONTRIBUTING.md` Part I, _Component encapsulation_ and _Parent and child components_, as `repo/component-encapsulation-2` writes them at `4c994e217`.

## Readings at `07befdfaf`

### 1. The links

| Parent | Provider | Children | Consumer | What passes |
| --- | --- | --- | --- | --- |
| `mx-button-group`, `mx-connected-button-group` | `button-group/button-group-context.ts`, `useButtonGroupProvider`, with an `EventEmitter` of attribute changes | `mx-button`, `mx-icon-button`, `mx-link-button`, `mx-switch-button`, `mx-switch-icon-button` | `button/ButtonCore.ts` (`color`, `size`, `shape`, `disabled`), `button/SwitchCore.ts` (`value`) | each attribute's value, at the connection and on each change |
| `mx-select` | `select/select.ts`, `useProvider(this, SELECT_CTX, () => this.#sync())` | `mx-option` | `select/option.ts` | the option calls the select's sync on its connection and its disconnection |
| `mx-sortable-list` | `list/useSortable.ts`, a provider that returns `sortItem(host, item, control)` | the list items | `list/ListItemCore.ts` | the sortable semantics, applied to the item's control, and the update that the item's `lead` and `trail` slot changes run |
| `mx-navigation-bar` | `navigation/NavigationCore.ts`, with an `EventEmitter` | `mx-navigation-item` | `navigation/navigation-item.ts` | `layout`, which the item turns into its `horizontal` or `vertical` state |

- Every consumer goes through `useContext` in `@ydinjs/core`, which reads `host.parentElement?.localName` and waits for that element's definition when it is in the consumer's list of parents. material-x's `src/core/utils/useContext.ts` wraps it for attribute broadcasts.
- `list/sortable-item.ts` line 51 drops an item whose parent isn't the list that answered, for a plain `mx-list` nested in a sortable list.
- Each relation is a parent and its directly slotted child. `mx-split-button`'s buttons are slotted into the connected group in the split button's shadow tree.

### 2. What parents write on their children

- `connected-button-group.ts` lines 130 to 133 toggle `data-first` and `data-last` on every assigned element, the page's own included (F1). Its sheet reads them as `::slotted([data-first])` and `::slotted([data-last])`.
- `button-group.ts` lines 69 to 88 set `LEADING_PROP` and `TRAILING_PROP` to `-1` in the inline style of a pressed button's neighbours, and remove them on `pointerup` and `pointercancel`.

### 3. What parents observe and read

- `connected-button-group.ts` observes `hidden` on its host with `subtree: true`, so on every element under it (F2).
- `connected-button-group.ts` `updateFocusVisible` iterates `this.children` and reads each one's `shadowRoot.activeElement` (F3). `button/styles/split/tokens.ts` line 80 reads the group's `:state(focus-visible)`.
- `select/select.ts` observes its host with `OBSERVED`: `subtree`, `childList`, `characterData` and seven attributes, which reaches the text inside each option.

### 4. The accessors in core (F6)

`use` and `internals` are `let` bindings that `ControlledElement`'s static block sets over its `#private` fields. Each throws a `TypeError` for an element that isn't an upgraded instance of that class from the same copy of core.

### 5. `EventEmitter`

Its users are the two providers of reading 1 that broadcast attributes. `RD-126` Q1 has the rest, and its answer deletes it.

## The design

The architect recommends this. The implementer may take another that keeps `RD-126`'s properties, and says so in the report.

### Finding the children

On each `slotchange`, the parent reads `slot.assignedElements()` and keeps those that its accessor recognises (below). For each assigned element that doesn't match `:defined`, it waits once per connection for `customElements.whenDefined(element.localName)` and reads again. This needs no list of names, and the child does nothing. An upgrade of an element already in the document happens when its definition runs, before that promise settles.

The parent keeps its children from the last read and compares. An element that left is released (`RD-126` property 4), and one that came is given the parent's values and states.

### The accessor

One small module in `src/core/utils/`, used by every link:

- the child registers, at construction, a receiver for its parent, as a controller is registered with `use`;
- the parent asks for an element's receiver, and gets `undefined` for any element that registered none: a native element, an element not yet upgraded, or one from another copy of the package. No brand check throws.

The module may keep a `WeakMap` from an element to its own receiver. That maps an element to its own part, which `CONTRIBUTING.md` allows; it maps no child to a parent. Its exports reach no entry's public surface.

Each family's receiver carries what its link passes:

- **a button family member:** the group's `color`, `size`, `shape` and `disabled`, and for a switch, the group's `value`, each with `null` to withdraw it; and a registration for its keyboard focus, if P-1 fails;
- **an option:** a registration for its label, `value` and `disabled`;
- **a list item:** its control, and a registration for its `lead` and `trail` slot changes. `sortItem` stays in the sortable list's modules and is applied by the list;
- **a navigation item:** none, if the layout is a state that the bar writes. It still needs the accessor's registration, so that the bar recognises it.

### The parent's own states

The parent writes them with `internals(child)` once the accessor recognises the child, and removes them on release. Their names can't be names that the child writes: the plan proposes `group-first`, `group-last`, `group-leading` and `group-trailing` for the groups, and `bar-horizontal` and `bar-vertical` for the navigation item, whose styles move to them from `horizontal` and `vertical`. The implementer may choose others that meet the rule, and names them in the report.

## Rows

Each runs in Chromium, Firefox and WebKit, by the [rule](../../.agents/docs/test-architecture.md#engines-in-development-and-in-review), except where a row says otherwise. A row that fails at `07befdfaf` says so, and its failure is its witness. Each order row is in a file of its own, which imports the second element's module dynamically, as `tests/button-group/button-group-order.browser.test.ts` does.

- **PC-T1, order:** for each of the four links, the child gets the parent's values when the child is defined after the parent, after the parent's last slot change. The rows that exist for the groups defined after their buttons stay.
- **PC-T2, leaving:** for each link, a child unassigned by a change of its `slot` attribute loses the parent's states and values, and a child moved to a second parent of the same kind takes the second's. #422's rows stay.
- **PC-T3, other elements:** a native `<button>` and an element that is never defined, in each group, in the select and in the sortable list, throw nothing, get no state and are laid out. An `mx-button` defined after it was slotted gets the group's values.
- **PC-T4, no writes:** a `MutationObserver` on each group's assigned elements sees no attribute that the group writes, `style` included, through a press, a change of `hidden` and a slot change. It fails at `07befdfaf`.
- **PC-T5, ends:** the connected group's rows on corners stay. A member hidden inside another member's subtree, which isn't a child, moves no corner.
- **PC-T6, focus:** the split button's and the connected group's rows on keyboard focus stay. A member's `:state(focus-visible)` follows its control's `:focus-visible`, if P-1 holds.
- **PC-T7, select:** a change of the text inside an option changes the select's field when that option is selected. The select's rows stay.
- **PC-T8, sortable:** the sortable list's rows stay, a plain `mx-list` nested in a sortable list keeps plain items, and a node row finds that no module that `mx-list` or a list item imports is a sortable module.
- **PC-T9, no context:** a node row finds that no module under `packages/material-x/src` imports `@ydinjs/core/controllers/useContext.js` or `@ydinjs/core/emitter.js`. It fails at `07befdfaf`.
- **PC-T10, surface:** the published declarations of material-x name no accessor. The existing declaration checks run on the built package.
- **PC-T11, sequences:** every sequence of moves within one task, in [_The hold_](#the-hold-ruled-2026-12-06). _(Added 2026-12-06.)_

The existing rows of the button family, the groups, the select, the lists and the navigation bar pass in each engine.

## The work

1. **P-1, a probe,** before any code: in each engine at `RD-20`'s floor, a member's own `:state(focus-visible)` is matched by `::slotted(:state(focus-visible))` in the group's sheet and by a selector in `mx-split-button`'s shadow tree, and follows the control's `:focus-visible` after a pointer press followed by a key. Its reading goes in `checks/`. It decides `RD-126` property 10's form.
2. The accessor module.
3. The two groups and the button family: the values, the states of properties 5 and 6, the `hidden` observation and the keyboard focus.
4. The select and the option.
5. The sortable list and the list items.
6. The navigation bar and the navigation item.
7. The removals of `RD-126` property 11, in material-x and in core: `useContext` and `EventEmitter` with their exports, `files.json` entries, README row and tests. Core is rebuilt before material-x's typecheck.
8. The report, `parent-child-report.md`, with the rows, the probe and the sizes.

## Size

Report the Brotli size of each affected entry of material-x and of core before and after, with the package's size bench. Context code goes and accessors come, so no ceiling is set ahead. A growth over 1% of an entry is explained in the report.

## Stopping boundary

The implementer stops and returns to the architect when:

- an existing row changes its outcome in an engine and the plan doesn't name the change;
- P-1 fails in an engine and the registration's fallback can't keep the split button's drawing;
- a link needs a value or a direction that reading 1 doesn't list;

## Order against other work

**Amended 2026-12-05 by the architect,** on the owner's answer to Q4 of #560's plan, relayed by the coordinator. The unit's start point changed, and what the section said before is at the end of this plan.

The unit starts from `main` after #560 merges (`material-x/owner-review-2026-12-05`, the owner's review). #560 merges after #559 (`material-x/disabled-press-1`, #166 and #167), #546, #547 and #557. So every reason to wait for #559 still holds: #559 changes the groups' slotted styles and the button's disabled sources. The unit names every member that the button groups take on that `main`, the link icon button of #546 among them.

#560 changes no link of reading 1, so the readings at `07befdfaf` hold. It does move code that this plan names, and the implementer reads it at the start point:

- the button family's group code is in `useButtonBehavior`, which #560 split off `useButtonCore`;
- `mx-select`'s private members, `#sync` among them, become local variables and closures in its constructor (`repo:RD-128` property 1);
- `list/sortable-item.ts` goes into `useSortable.ts`, `list/reorder-event.ts` becomes `list/ReorderEvent.ts`, and `menu/menu-item-core.ts` becomes `menu/utils.ts` (`repo:RD-131`).

The unit's new code follows the rules that #560 records:

- `repo:RD-128`: logic in the constructor, one name per value, and nested sheets;
- `repo:RD-129`: a helper, the accessor module among them, finds no element of a shadow tree and takes the parent's slot from the parent;
- `repo:RD-130`, for any `formDisabled` or `formReset`.

#240's forced colours and #552's split button sizes touch the same styles, and the implementer merges `main` before the pull request opens.

## Out of scope

- `RD-125` property 6's first three places, #553 and #554.
- `RD-116`'s nested items in `useRovingTabindex`, an exception by `RD-125` property 2.

## The owner's answers, 2026-12-05

Relayed by the coordinator, and recorded in [`RD-126`](../decisions/RD-126.md)'s amendment of the same day.

- **The unit goes to an implementer** as #555, after #166's and #167's unit (`material-x/disabled-press-1`) merges, as _Order against other work_ says.
- **Q1 (a) and Q2 (a):** core deletes `EventEmitter` and `useContext` in this unit, in step 7. Nothing else in the plan changes, and PC-T9 stands.
- **`main` has moved** since `07befdfaf`: #551 merged `RD-125`, and #556, its Q1 answer and clarifications, is queued. The implementer merges `main` before starting, and the readings stay those of `07befdfaf` except where `main` changed a file they read.

**Owed after the merge, by the architect:** `CONTRIBUTING.md` Part I, _Parent and child components_, as #556 writes it, names `useProvider` and `useContext`, which this unit deletes. A documentation unit of its own rewords the sentence without them.

## The report's findings, ruled 2026-12-06

By the architect, on the coordinator's task, at `b42a192d5`. The [report](parent-child-report.md) lists three under _Findings for the architect_.

- **`mx-menu-item`'s exported `label`** is a defect, and not this unit's. `CONTRIBUTING.md` Part I, _Parent and child components_, forbids an entry to export a parent's accessor, and the menu and its items are such a link. It isn't one of `RD-126` property 1's links, it was there before this unit, and this unit's rows don't reach it. Finding #573 holds it. It is small, and it can go with #553, which changes the same parent.
- **The connected group's `tabindex` on its members** is a defect, and not this unit's. `useRovingTabindex` writes it, a member that leaves keeps it, and `CONTRIBUTING.md` forbids a parent's write on a child. Its repair is a change of core's public controller or an exception, which is the owner's choice, and `mx-search-view` shares the controller. Finding #574 holds it, with the question. `RD-126` property 6 is amended to leave it out, so this unit meets the property as written.
- **`CONTRIBUTING.md`'s stale names** are owed, as the note above says, by a documentation unit of its own after this unit merges, and not by this unit, because a pull request that changes the file is the owner's to merge. The unit adds a second stale name. Part I, _Class encapsulation_, gives `mx-option`'s `label` as its example of a package-internal accessor in a static block, and this unit removes it. The documentation unit replaces the example with one that still exists, such as `TextFieldCore`'s `input`.

## The hold, ruled 2026-12-06

By the architect, on the coordinator's task, at `899013de0`, whose sources are those of `d7c8a0a6b`. It answers the [recheck](../reviews/parent-child-1/recheck-claude.md)'s `recheck-1` and `recheck-2`. [`RD-126`](../decisions/RD-126.md) properties 3 and 4, as amended on the same day, state the rule. This section gives the readings, the design that the architect recommends and the rows.

### Readings at `d7c8a0a6b`

`useChildren` records, in the module-level `parents` map, the parent that last joined each child, and a read releases an element only while its parent is that last joiner. Each failure below has one cause: a parent's list of children can keep an element that another parent has joined since, and nothing tells the first parent. Each sequence runs in one task. It starts with a child X of a parent A in the document, and a parent B of the same link that isn't in the document.

1. **X into B, B into the document, X into A** (`recheck-1`, probe R). B's connection joins X. A's read finds X before and after, so it doesn't join X again, and B's read releases X, which clears A's values. It fails in the three engines.
2. **X into B, B into the document, then a change of A's `size`**, for a button group. A writes the new size to X, which is still in its list. A's read then finds X gone, with B as its last joiner, so A doesn't release it, and X keeps A's size in B. Read from the code, not run.
3. **X into B, B into the document**, where A and B are connected groups and A has a second member Y after X. B's connection makes X both of B's ends. A's read finds X gone, and A's `markEnds` moves `group-first` from X to Y, so X loses B's first end. B's read finds no change and doesn't give it back. Read from the code, not run.

Sequence 3 also shows why a former parent can't simply skip every write to an element that another parent joined. If A were a connected group and B a plain group, X would then keep A's end states in B, because B writes no end state. The former parent's release has to run, and has to run before the new parent's join.

`recheck-2` stands as read: `parents` maps each child to a parent host, which `CONTRIBUTING.md` Part I, _Parent and child components_, forbids.

### The design

The architect recommends this. The implementer may take another that keeps `RD-126` properties 3 and 4, and says so in the report.

- **One mechanism, in the accessor module, for the four links.** The part that a child registers for its link holds the release of the parent that holds the child. A join through it runs that release, if any, and then keeps the joining parent's release. A release clears it. No link writes its own. The release is kept in the child's part, which the link's map from an element to its own part already reaches, and not in a second map keyed by the element. The `parents` map goes.
- **One release per parent.** `useChildren`'s release of an element removes it from the parent's children, runs `leave` and runs `update` with the children that remain. A read that finds an element gone runs it, and so does another parent's join. Each parent then derives its own states and its pushes from its list, as now, and the list is always the set of elements it holds. _(Amended 2026-12-29.)_ Since [#1218](https://github.com/ausginer/material-x/issues/1218), another parent's join doesn't run the former parent's `update`.
- **The former parent's release runs before the new parent's `join`,** so each registration, such as the option's `watch` and the item's `sort`, is cleared before it is set again.

The mechanism is a few lines, and the map goes, so no size change is expected beyond the report's usual measurement.

### Rows

**PC-T11, sequences.** For each of the four links: every sequence of one to three operations, within one task, from this list. Each starts with a child X held by a parent A in the document.

- Move X into A; into C, a second parent of the link in the document; into B, a parent of the link that isn't in the document; or into N, a plain element in the document.
- Remove X from the document.
- Give X a `slot` attribute that no slot of A, B or C has, or remove its `slot` attribute.
- Put B in the document. This operation appears once at most in a sequence.
- Change A's value: a button group's `size`, a navigation bar's `layout`, a select's `value` to X's. The sortable list has no value, and its sequences don't use this operation.

For the button family, A and B are connected groups that each have a second member, and C is a plain group, so the groups' values and the connected groups' end states both show. Each parent's values differ from the others'.

After the task and a frame:

- X has the states, the values and the registrations of the parent whose slot it is assigned to, or none. The row computes that parent from where the sequence put X and from X's `slot` attribute, and doesn't read it from a component.
- Each connected group's end states are on the first and the last of its members without `hidden`, and on no other element.
- A change of each parent's value then reaches X from the parent that it is assigned to and from no other. For the select, a change of X's label changes the field of the select that it is assigned to, when that select's `value` is X's. For the sortable list, X has the sortable semantics only in a sortable list.

The fixtures are independent of each other, so a row may build every sequence's fixture in one document, run every sequence in one task and wait for one frame. Three operations reach every failure read here: each needs one parent's stale list across another parent's join, and a move back. A reviewer may run four operations once as a probe.

**Witnesses.** At `d7c8a0a6b`, sequence 1 fails in each link (probe R), and sequences 2 and 3 are expected to fail. The implementer records in the report which sequences fail there, in each link. At `735ef3a78`, _X into B, B into the document_ fails in each link (`review-1`, probe Q). The rows of _"a child moved into a parent that connects in the same task"_ stay, or the report names the sequences of PC-T11 that replace them.

**Mutations,** each run in the three engines, each failing PC-T11:

- **H-no-release:** a join keeps the new parent's release without running the one that the part holds.
- **H-stale-list:** the release that another parent's join runs takes back the values but leaves the element in its parent's children.
- **H-no-update:** that release doesn't run `update`. _(Amended 2026-12-29.)_ It is no longer a mutation of PC-T11. By [#1218](https://github.com/ausginer/material-x/issues/1218) the release doesn't run `update`, and the parent runs it at its own read.

### Stopping boundary

The implementer stops and returns to the architect when:

- a sequence of PC-T11 fails under the design for a reason that this section doesn't read;
- a link's registration can't be cleared and then set again in that order;
- the mechanism needs code in a link beyond its `join`, `leave` and `update`.

### Owed after the merge

The documentation unit owed after the merge, in _The report's findings, ruled 2026-12-06_ above, also names the release in `CONTRIBUTING.md` Part I, _Parent and child components_: a parent's release, registered with the child's accessor, is a callback of that section's third item, and the child's accessor runs it when another parent joins the child. A reader of the section then sees why the link needs no map from a child to its parent.

## What _Order against other work_ said before the amendment of 2026-12-05

The unit starts from `main` after #166's and #167's unit (`material-x/disabled-press-1`) merges, because both change the groups' slotted styles and the button's disabled sources. It names every member that the button groups take on that `main`, the link icon button of #546 among them if it has merged. #240's forced colours and #552's split button sizes touch the same styles; the implementer merges `main` before the pull request opens.
