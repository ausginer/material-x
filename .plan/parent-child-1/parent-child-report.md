# A parent tracks its children: the report

**Implemented 2026-12-06 by the implementer, on `material-x/parent-child-1`,** on the coordinator's task for #555. It starts from `585795951` with `main` at `78e43f05b` merged, and implements the [plan](parent-child-plan.md) and [`repo:RD-126`](../decisions/RD-126.md) with its amendment of 2026-12-05. P-1's reading is [`p1-focus-visible.txt`](checks/p1-focus-visible.txt). The witnesses and the sizes are in [`pc-witnesses.txt`](checks/pc-witnesses.txt).

## What changed

- **`src/core/utils/useChildren.ts`,** the one helper that every parent uses:
  - It finds the parent's children among the elements assigned to the slot that the parent passes: those that have a receiver in the family's `WeakMap`.
  - It reads the slot on each `slotchange` and each connection. For each assigned element that doesn't match `:defined`, it waits once per connection for the definition and reads again.
  - It compares each read with the last, and calls the parent's `join` and `leave` for the elements that came and went, then `update` with the children in slot order.
- **The receivers.** Each child registers its receiver at construction. A receiver maps the element to its own part, and maps no child to a parent. Each map is in a module that no entry's public types reach:
  - **`groupMembers` in `button/ButtonCore.ts`.** `useButtonBehavior` registers `receive(attr, value)` for the group's `color`, `size`, `shape`, `disabled` and `value`, and `leave()`. The button still writes every state that those values give. A switch takes the group's `value` through `useButtonBehavior`'s new `onGroupValue`, with the group's previous value, as the context gave it.
  - **`optionReceivers` in `select/utils.ts`.** The receiver has `label()` and `watch(callback)`. The option calls the callback when its label's text, its `value` or its `disabled` changes. It observes each node assigned to its label slot by itself, an element's text and children at any depth, by `RD-126` property 9 as amended on Q3 (_Feature proof's fixes_). `mx-option`'s exported `label` accessor goes, so `select/option.ts` exports no accessor.
  - **`listItems` in `list/utils.ts`.** The receiver has `sort(writer)`. The list gives each item `sortItem` when it joins and `null` when it leaves. The item applies the writer to its own elements, and its `lead` and `trail` slot changes run the writer's update.
  - **`navigationItems` in `navigation/utils.ts`.** An item registers with no receiver.
- **The groups.** `useButtonGroupMembers` in `ButtonGroupCore.ts` gives each member the group's five values when it joins and on each change, and calls `leave()` when it goes.
  - `mx-button-group` writes `group-before-pressed` and `group-after-pressed` on a pressed member's neighbours, where it wrote two inline custom properties.
  - `mx-connected-button-group` writes `group-first` and `group-last` on the first and the last member without `hidden`, where it wrote `data-first` and `data-last`. It observes the `hidden` attribute of its members alone.
  - Its own `focus-visible` state comes from its members' `:state(focus-visible)`, and the group reads no shadow tree. Each member of the button family has that state while its control matches `:focus-visible`, as P-1 found every engine styles.
  - `mx-split-button`'s focused part is now selected as `:is(mx-button, mx-icon-button):state(focus-visible)`, with the same specificity as before.
- **`mx-select`** gets its options through `useChildren`, and an option tells it of a change through `watch`. It observes only its own name attributes, `aria-label`, `aria-labelledby` and `aria-describedby`, and the `slotchange` of its label and support slots. It no longer observes its subtree.
- **`mx-sortable-list`** sorts the items that `useChildren` finds. `sortItem` no longer checks the item's parent: a nested plain list's items are assigned to that list's slot and are never the sortable list's children.
- **`mx-navigation-bar` and `mx-navigation-rail`,** through `NavigationCore`, write `layout-horizontal` on their items. The item's vertical styles apply when the state is absent, so an item in no container stays vertical, as at `07befdfaf`.
- **Removed:**
  - in material-x: `core/utils/useContext.ts`, `button-group-context.ts`, `select-context.ts`, `sortable-list-context.ts`, `navigation-context.ts` and `button-group/utils.ts`;
  - in core: `controllers/useContext.ts` and `emitter.ts`, with their `exports` entries, `files.json` entries, the README's row, their two test files, and `emitter`'s row in `.size-limit.json`.

## Choices within the plan

- **State names:** `group-first`, `group-last`, `group-before-pressed`, `group-after-pressed` and `layout-horizontal`. The plan proposed `group-leading`, `group-trailing`, `bar-horizontal` and `bar-vertical`. The neighbours' names say where each neighbour is. `layout-` fits the rail, which is also a container, and one state is enough, because "not horizontal" is the vertical layout that an item outside any container takes.
- **The sortable list doesn't write on its items.** The plan has the list apply `sortItem`. Here the list hands the item `sortItem` through the receiver, and the item applies it to its own elements, as at `07befdfaf`. So the list writes no attribute on an assigned element, which `RD-126` property 6 and `CONTRIBUTING.md` require of a parent.
- **A list item applies the writer again on its own reconnection,** a microtask after it connects. A move inside the list changes none of the list's children, so the list sees no join, and a reconnection is when `07befdfaf`'s context applied the semantics again. The microtask puts it after the controller that forwards the host's `aria-*` to the control. Without it, _"should describe a button item's control that loses the host's description in a move"_ fails.
- **`mx-navigation-rail` is a parent too.** Reading 1 names the bar, at `07befdfaf`. The rail merged since then and gives its items the same value through `NavigationCore`, so this unit handles both. The link has no new value and no new direction.
- **The declarations.** tsdown's declaration build keeps only what an entry's public types reach. No declaration names an accessor, and the build needed no change (PC-T10, witness T10). The maps carry `@internal` to say what they are.

## Rows

| Row | Where | Witness |
| --- | --- | --- |
| PC-T1 | `select/select-option-order`, `list/sortable-list-item-order`, `navigation/navigation-item-order`, the last row of `button-group/button-group-late-switch`. Each defines the child after the parent's last slot change: by a dynamic import, or by a subclass under a new name where the parent's module imports the child's. | T1 |
| PC-T2 | `parent-child.browser.test.ts`, _a child that leaves its parent_. One row per link unassigns the child by `slot`, and a button moves to a second group. #422's rows stay. | T2 |
| PC-T3 | _slotted content that is no child_ | T3 |
| PC-T4 | _a group writes no attribute on its children_ | T4-data-first, T4-inline-style |
| PC-T5 | _the connected group's ends_ | T5 |
| PC-T6 | _a member's keyboard focus_, with the split button's and the group's focus rows | T6 |
| PC-T7 | _an option's label_ | T7 |
| PC-T8 | `package-entries.node.test.ts` and _a plain list nested in a sortable list_ | T8 |
| PC-T9 | `parent-child.node.test.ts` | T9 |
| PC-T10 | `parent-child.node.test.ts`, on the built package | T10 |

**Existing rows that changed their reading, not their outcome:**

- The button group's rows read `:state(group-before-pressed)` and `:state(group-after-pressed)` instead of the inline properties.
- The connected group's and `slotted-content`'s rows read `:state(group-first)` and `:state(group-last)` instead of `data-first` and `data-last`.
- The navigation rows read `:state(layout-horizontal)` and `:not(:state(layout-horizontal))` instead of `:state(horizontal)` and `:state(vertical)`.
- `tests/browser.ts`'s `contextResolved` is now `slotChanged`, with the same microtask.

These are the renames of `RD-126` properties 5 and 6. No row changed its outcome.

**PC-T4 leaves out `tabindex`,** which `useRovingTabindex` writes on the connected group's members. This unit doesn't change it. See the findings below.

## Sizes

Brotli bytes from `just size-reading`, at `main` `78e43f05b` and at the unit. Every changed entry is in [`pc-witnesses.txt`](checks/pc-witnesses.txt).

- **Down:**
  - the button family by 3 to 4% (`mx-button` 5690 → 5464);
  - `mx-list-item` 7.5% (3082 → 2850), `mx-option` 6.3% (2317 → 2170) and `mx-navigation-item` 5.7% (4359 → 4109);
  - `mx-sortable-list` 0.6% (10437 → 10370);
  - `complete` 0.2% (44528 → 44439);
  - core's `emitter` row is gone.
- **Up:** `mx-button-group` 0.7% and `mx-connected-button-group` 0.4%. `mx-navigation-bar` is the one entry over 1%: +1.2% (1467 → 1484). It carries `useChildren` where it carried the provider, and the emitter it used was a separate module. The other entries move by under 0.5%, as the shared chunks change.
- A first reading kept `listItems` in `ListItemCore.ts`, and `mx-sortable-list` grew 14.7%, because the map pulled the item's core and styles into the list. The map moved to `list/utils.ts`.

## Verification

- **In Chromium, at the final tree:** material-x's `browser` project, 67 files with 3054 passed and 12 skipped. `spec`, `visual` and `node`: 47 files with 3674 passed and 1 skipped. Core: 35 files with 548 passed. The rows of the last edits, the lists, the parent-child files and the node rows, ran again after them.
- Root `fmt-check`, `lint` and `typecheck`, as the closing message states.
- **Firefox and WebKit** run in CI only. P-1 read them for the focus state.

## Findings for the architect

- **`menu/menu-item.ts` exports `label`,** a package-internal accessor in an entry, and `menu/menu-item.d.ts` publishes it as `export declare let label`. `RD-126` property 5's wording, _"no material-x entry exports one, and no published declaration of material-x names one"_, would cover it, but the menu isn't one of property 1's links. This unit leaves it.
- **The connected group's roving tab stop writes `tabindex` on its members** (`useRovingTabindex` in core). `CONTRIBUTING.md` says that a parent writes no attribute on a child. `RD-126` doesn't name the case, and this unit leaves it.
- **Owed, as the plan says:** `CONTRIBUTING.md` Part I, _Parent and child components_, names `useProvider` and `useContext`, which core no longer has.

## Feature proof's fixes

The fixes for [the feature proof](../reviews/parent-child-1/feature-proof-claude.md)'s `review-1` to `review-4`.

- **`review-1`, a child moved into a parent that connects in the same task.** `useChildren` records which parent last joined each child, per link's receiver map. A parent's read releases a child only while that parent is the one that joined it last. In the reviewer's order, the new parent's connection joins the child first, then the old parent's late `slotchange` finds the child gone and leaves it to the new parent. New rows, _"a child moved into a parent that connects in the same task"_, one for each of the four links. With the head's `useChildren`, all four fail in Chromium.
- **`review-2`, an option's label inside an element.** By the owner's answer to `RD-126` Q3, the option observes each node assigned to its default slot with `characterData`, `childList` and `subtree`. New rows, _"an option's label inside an element"_: a change of the text inside a `<span>`, and a replacement of the span's children. With the head's `option.ts`, both fail in Chromium.
- **`review-3`.** PC-T7's row says that WebKit also fires the slot's `slotchange` when a slotted text node's data changes, so in WebKit it passes without the option's observer.
- **`review-4`.** The `oxlint-disable-next-line` directive before `GROUP_ATTRIBUTES`'s closing line is gone.

In Chromium, material-x's full suite passes with the `review-1` fix: 118 files, 6752 rows. Firefox and WebKit run on CI.

## The hold's repair

By the implementer on 2026-12-06, on the coordinator's task, at `3cdc4fce8`. It answers the [recheck](../reviews/parent-child-1/recheck-claude.md)'s `recheck-1` and `recheck-2` with [_The hold_](parent-child-plan.md#the-hold-ruled-2026-12-06)'s design, and `RD-126` properties 3 and 4 as they were amended on the same day.

- **`useChildren` keeps no map.** The `parents` map from each child to the parent that last joined it is gone. Each link's part, which the link's map from an element to its own part already reaches, has a `release` field. A join first runs the `release` in the child's part, which is the release of the parent that holds the child, and then puts in its own. The release takes the element out of that parent's children, runs `leave` and runs `update` with the children that remain, and it clears the field. A read that finds an element gone clears the field and runs `leave`, and the read's own `update` follows. So a parent's children are always the elements that it holds, and only that parent writes to them.
- **`useChildren.ts` exports the field's type, `Held`,** and the parts of the list item, the option and the navigation item take it. The navigation item's part was `true`, and is now an empty object that holds only the field. `ButtonCore.ts`'s `GroupMember` declares the field itself: its declaration is published, and an import of `Held` left `import "../core/utils/useChildren.js"` in `button/ButtonCore.d.ts`, which PC-T10 refuses.
- **PC-T11** is `tests/parent-child-sequences.browser.test.ts`, with one test for each link. Each runs every sequence of one to three operations, 793 for the links that have a value and 561 for the sortable list, in one document and one task. The row reads which parent X is assigned to from the sequence. It compares X with a child of that parent that never moves, or with the element in N, then again after a change of each parent's value. It checks the connected groups' ends and, for the select, a change of X's label. B's member is `hidden`, so X moved into B is both of B's ends, which the architect's sequence 3 needs.
- **The rows of _"a child moved into a parent that connects in the same task"_ stay.**

**Witnesses, at `d7c8a0a6b`'s sources** ([`checks/pc-hold.txt`](checks/pc-hold.txt)), in Chromium: PC-T11 fails in each link.

- Sequence 1, _into B → B into the document → into A_, fails in all four links.
- Sequence 2, _into B → B into the document → A's value_, fails in the groups and the navigation bar.
- Sequence 3 fails in the groups in 13 sequences: X in a connecting B has only `group-last`, because A's late `markEnds` takes `group-first` from it.

The sortable list and the select have no other failing sequence.

**Mutations,** in Chromium, in the same file. H-no-release and H-stale-list fail PC-T11 in all four links. H-no-update fails it in the button groups alone: the connected group is the only link whose `update` derives states from its children.

**Verification, in Chromium.** material-x's `browser`, `spec` and `node` projects passed, 6757 tests in 118 of 119 files and 13 skipped. The one failure was PC-T10, at the `Held` import in `button/ButtonCore.d.ts`. After the fix, the `node` project passes, 495 tests, and so do `just typecheck` and the lint of every changed file. The fix changes a type alone. Firefox and WebKit run in CI.

**Sizes,** without and with the repair, in [`checks/pc-hold.txt`](checks/pc-hold.txt): every changed entry moves by under 1%. `mx-connected-button-group` is −0.5%, `mx-navigation-rail` −0.8% and `complete` +0.1%.
