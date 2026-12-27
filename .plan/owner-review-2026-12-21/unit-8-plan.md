# Unit 8: the observers of the light DOM

**By the architect, 2026-12-23, on `core/roving-children-1`, from `main` at `c0c661a77`.** It implements [`repo:RD-230`](../decisions/RD-230.md) and what is left of [`repo:RD-207`](../decisions/RD-207.md): properties 4 to 6, and `hidden` in property 2. The unit is one pull request, on this branch.

## When it starts

**After unit 6 and unit 7 are on `main`,** with this branch then merged up to it.

- **Unit 6 is needed.** It removes the observers of the select and the dialog, without which the lint rule can't be on. It also adds the manifest's plugin that this unit extends.
- **Unit 7 isn't needed by the design, but edits eight of the same files.** It moves `useGroupMember.ts` and `useSortable.ts` to `hooks/`, takes the constructors of the connected group, the input chip and the search view apart, and changes `chip-set.ts`, `ListItemCore.ts` and core's `useRovingTabindex.ts`. If unit 7 is held up, this unit can go first, and unit 7 then starts from its result.
- **#973 and #974 aren't needed.** They change `TabCore.ts` and `input-chip.ts` in other places.

## What changes

| Where | What |
| --- | --- |
| core, `controllers/useRovingTabindex.ts` | `useRovingTabindex(host, getItems, options)`. The options `slot`, `isItem` and `nested` go, with the slot's listener, the observer and the wait for definitions |
| core, `utils/slottedItems.ts`, new | `trackSlottedItems(slot, onChange, { isItem, nested })`, which returns `getItems`. Its entries in `files.json` and the manifest's `exports`, and its row in the README's table of utils |
| `ToolbarCore.ts`, `chip-set.ts`, `TabsCore.ts`, the connected group | Each gives its children's `get()` as the items, the connected group only those that accept `value`. Each asks for a choice on `update` and on `change`. Their guards and the four comments on the two reads go |
| the connected group's ends | They follow `change` in place of the observer, in the task of the report |
| `search-view.ts` | `trackSlottedItems` on its `.results` slot, with `nested` |
| the six buttons, the four chips, `mx-tab` and `mx-link-tab` | `hidden` in the class's own `observedAttributes` |
| `useGroupMember.ts`, `ChipCore.ts`, `input-chip.ts`, `TabCore.ts` | They report `hidden`, and all but the tabs `disabled` |
| `ListItemCore.ts`, `ListInteractiveItemCore.ts`, `useSortable.ts` | The item runs its sortable semantics again after a change of `disabled`, and `sortItem`'s observer goes |
| `cem.config.ts` | Unit 6's plugin also removes `hidden` |
| `ydin/no-mutation-observer` | On at `error` for the source of `core` and `material-x`, without the stories |

The [prototype](prototypes/roving-items.patch.txt) has the source of the first eight rows. It is evidence and a starting point, isn't linted, and names the slot reader `useSlottedItems`. The documentation comments of core's two functions are still to write.

**The suppressions of the lint rule,** each with its reason from RD-207 property 5 or RD-230 property 7: `useMutationObserver.ts`, which is the hook itself; `useARIA.ts`, `AttributeClaimer.ts` and `slottedItems.ts` in core; `badge.ts`, `option.ts`, `useARIAReferences.ts`, the text fields' description hook and `useTooltipBehavior.ts`, for the tooltip's anchor, in material-x. These are nine, and a tenth place is a finding.

_(Corrected 2026-12-25, on `reviewer-5` of the [feature proof](../reviews/owner-review-2026-12-21/feature-proof-unit-8-claude.md). The list left out the tooltip and ended "A ninth place is a finding." RD-207 property 5 allows the tooltip's observer since its amendment of 2026-12-23, and RD-230 property 7 keeps it. The code was right.)_

## Three traps

- **A tab's report is also the report of a selection.** `TabsCore.ts` takes each report of a selected tab as a new selection, and scrolls the bar to it. When a page hides and shows the selected tab, a scrolled bar would then jump: in the [reading](checks/roving-items.txt), from 0 to 1309 px. The container acts only when the tab became selected since its last look. A tab that is deselected and selected again still comes into view.
- **A sortable item reads `:state(disabled)`,** so its semantics run after the item wrote that state. `useListItemBehavior` runs before `useInteractiveListItemBehavior`, so a listener that it adds for `disabled` runs too early.
- **The report of a button's `disabled`** also reaches a standard group, whose `change` recomputes its members' presses. That gives each member the values that it has, which the link doesn't deliver again.

## Rows owed

**Core:**

- Items that are in no slot, such as buttons of the host's own shadow tree: one tab stop, and an arrow moves. A `hidden` set on the tab stop changes nothing until the component says so.
- Several calls of the returned function in one task: the component's function gets each item once, after the task, and `getComputedStyle` isn't called in the task.
- An element leaves the items while another item is focused, and the focus leaves in the same task, before the component says anything: the component's function isn't called for the element that left. **Mutation:** the controller keeps the items of its last choice.
- An element that the component no longer returns gets its former `tabindex` back.
- `trackSlottedItems`: the existing rows on the slot, the late definitions and the nested items, through a host that uses both functions. No row goes. The three rows that read the tab stop in the task of the signal wait for a microtask.

**material-x:**

- **Each of the 12 children in its parent:** the child that is the tab stop gets `hidden`, and Tab enters the parent at the next one. Without `hidden`, Tab enters at the first again. The same with `disabled` for the buttons and the chips. The four parents each appear, and both toolbars count as one. **Mutation:** `hidden` taken out of one class's list fails that class's row.
- **A child that changes while its parent is out of the document:** Tab enters at the right child after the parent returns.
- **The selected tab of a scrolled bar, hidden and shown:** the bar stays where it was, and the indicator doesn't move. **Mutation:** the first trap.
- **No `hidden` in `custom-elements.json`.** The `traits-baseline` snapshot gains `hidden` on the 12 elements and changes nowhere else.
- **The sortable list:** the existing rows on disabled items pass unchanged. **Mutation:** the second trap fails one of them.

No appearance changes, so no baseline changes.

**A feature proof is asked for.** Engines differ in what they fire when a focused item is removed (RD-144's reading), and the architect read Chromium only.

**Measurement:** `just size`, against the [prototype's figures](checks/roving-items.txt).

## What a user sees

- **A user of `@ydinjs/core`:** `useRovingTabindex` takes the items as its second argument, and `trackSlottedItems` finds them for a component that has them in a slot. The returned function acts in a microtask.
- **A user of the components:** almost nothing. The tabs, the chip set, the connected group and the toolbars are about 300 B smaller each. The implementer's record lists [what a page can see](unit-8.md#what-a-page-can-see), and the feature proof found two more differences from `main`. Neither needs a repair or a change of RD-230:
  - **`disabled` that a page writes on a tab** moves the tab stop only at the next choice, where `main` moved it at once. RD-230's limits accept this: a tab has no `disabled`, and the tabs' page lists disabled tabs among what the component doesn't have.
  - **A key that a script dispatches in the task that inserts an item** reaches that item, where on `main` it didn't. RD-230 property 2 asks for this: the items are read at each key. A user's key can't come within that task.

_(Corrected 2026-12-25, on the same feature proof. The item on the components said "nothing".)_
