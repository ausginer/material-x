# #572, a parent tracks its children: feature proof

**Files read at `b42a192d5`** in slot c. `984409842`, the architect's ruling on the report's findings, changes only records, and the review reads it. The unit is `be61282f7..b42a192d5`: the merge of `main` at `78e43f05b`, the implementation `67c8b46af` and the status `b42a192d5`. Browsers: Playwright's Chromium, Firefox and WebKit, one engine at a time. Written by the reviewer on 2026-12-06.

**Governing records:** [`repo:RD-126`](../../decisions/RD-126.md) with its amendments of 2026-12-05 and 2026-12-06, the [plan](../../parent-child-1/parent-child-plan.md) with §"The report's findings, ruled 2026-12-06", [`repo:RD-125`](../../decisions/RD-125.md) properties 1, 2 and 6, and the implementer's [report](../../parent-child-1/parent-child-report.md) with [`pc-witnesses.txt`](../../parent-child-1/checks/pc-witnesses.txt).

**Verdict: not accepted.** The unit's rows pass, and every mechanism that a mutation removes is caught, in the three engines. But two behaviours of `07befdfaf` regress, and no row covers them:

- `review-1`, tier A, for the implementer: a child moved into a parent that connects in the same task loses that parent's values, in all four links.
- `review-2`, tier A, for the architect: an option whose label text is inside an element no longer updates the select.

`verify` on the head is pending.

## `verify`

Run [47693519163](https://github.com/ausginer/material-x/actions/runs/47693519163) on `984409842` is a full run. Its `scope` job says _"mode: full, because the range changes paths that are neither records nor Markdown"_. `static`, `docs`, `measurements` and `webkit` passed. `chromium` and `firefox` were still running when this report was written. The runs on `67c8b46af` (47692814015) and `b42a192d5` (47692837056) were cancelled by the next push. **Pending:** the Firefox reading of the affected files waits for that run.

## Readings

1. **Unmutated, in Chromium, at the head:**
   - material-x's `browser` project: 71 files, 3074 passed and 12 skipped;
   - the `spec` files of `button`, `button-group`, `navigation`, `forced-colors`, `select` and `list`: 16 files, 1830 passed;
   - the `node` project: 9 files, 495 passed.

   The implementer counted 67 files and 3054 rows in `browser`. I didn't trace the difference: every file passes.

2. **The design against `RD-126`.**
   - `useChildren` finds the children by a `WeakMap` of each family. Each child registers itself in its constructor, mapping the element to its own receiver.
   - The groups and `NavigationCore` write `group-first`, `group-last`, `group-before-pressed`, `group-after-pressed` and `layout-horizontal` on `internals(child)`, which property 5 asks for.
   - The button keeps writing its own states from its group's values, as at `07befdfaf`.
   - The connected group observes `hidden` on its members alone. It reads `:state(focus-visible)` on its members and no shadow tree, so property 10 holds.
   - Property 11's removals are complete in source. `git grep` finds `useContext`, `useProvider` and `emitter.js` only in `CONTRIBUTING.md`, which the documentation unit owes, and in `.oxlintrc.json`'s ignore list of built files, which already names packages that don't exist.
3. **The implementer's choices within the plan hold:**
   - The state names meet the rule.
   - The sortable list hands its item the writer, and the item writes on its own elements, so the list writes nothing on an assigned element (property 6).
   - `mx-navigation-rail` is a parent through `NavigationCore`, with no new value or direction.
4. **The architect's ruling of 2026-12-06** puts `mx-menu-item`'s exported `label` in #573 and the connected group's `tabindex` in #574, and amends property 6 to leave `tabindex` out. So PC-T4's exclusion of `tabindex` meets the property as amended. The stale names in `CONTRIBUTING.md` go to a documentation unit. None of the three is a finding here.
5. **Mutations in the three engines** ([`checks/mutations.txt`](checks/mutations.txt), from [`probes/mutate.sh`](probes/mutate.sh) and [`probes/mutations.py`](probes/mutations.py)). I repeated the implementer's T1 to T7 and added six of my own:
   - **M-ends:** the ends' states aren't written.
   - **M-pressed:** the neighbours' states aren't written.
   - **M-layout:** the layout state isn't written.
   - **M-split-focus:** the split button's focus selector never matches.
   - **M-group-focus:** the connected group's `focus-visible` is always false.

   T1 to T7 cover properties 3, 4, 2, 6, 9, 10 and 9. M-ends, M-pressed and M-split-focus cover the `::slotted(:state())` and `:state()` selectors, and M-layout and M-group-focus the remaining state writes. Every mutation fails rows in each engine, except two:
   - **T7-no-text survives in WebKit.** That is `review-3`.
   - **M-group-focus** fails 17 rows in Chromium and WebKit and 16 in Firefox. The row _"should follow the focused control after a click and a letter"_ says why: whether the letter makes the control match `:focus-visible` is the engine's.

   T2 fails 15 rows rather than the implementer's 3, because I also ran `button-group-leave.browser.test.ts`.

6. **From the implementer's Chromium record, not repeated:** T8-sortable-import, T9-context-import and T10-entry-export. They are node rows, and no engine runs them.

## Findings

### `review-1` — A child moved into a parent that connects in the same task loses that parent's values (tier A)

- **Current behaviour.** A child of a connected parent A is appended to a parent B that isn't in the document, and B is appended to the document in the same task. The child then has none of B's values, in each of the four links:
  - a button has neither the group's size nor its `disabled`;
  - a navigation item isn't horizontal in a horizontal bar;
  - a list item has no sortable semantics;
  - an option's label change doesn't update the select.

  When a frame passes between the move and the append, the child has B's values.

- **Why it is a problem.** `RD-126` property 3 requires the link to hold _"in every order of the parent's and the child's definitions and of the child's insertion and the parent's connection"_. Property 4 requires that _"a child moved to another parent takes that parent's values"_. Property 1 requires that a page sees what it saw at `07befdfaf`, and at `be61282f7` all four cases hold. Building a group off the document from buttons that are already on the page, and then inserting it, is an ordinary page operation.
- **Evidence.** In [`checks/probes.txt`](checks/probes.txt), from [`probes/regressions.browser.test.ts.txt`](probes/regressions.browser.test.ts.txt):
  - _probe Q_ fails 4 of 4 in Chromium, Firefox and WebKit;
  - _control Q_, the same with a frame before the append, passes 4 of 4 in each;
  - at `be61282f7`, in Chromium, both pass.

  The source agrees with that difference. B's connection reads its slot and joins the child (`useChildren.ts`, `connected: read`). Then A's `slotchange` runs its read, and A's `leave` clears what B gave: `GroupMember.leave`, `item.sort(null)`, `option.watch(null)`, and `NavigationCore`'s `leave` writing `layout-horizontal` false. B's own `slotchange` then finds no change. No row covers this order. The moving rows of PC-T2 and of the navigation bar move a child between parents that are both in the document.

- **Required property.** Once both parents' slot changes and the second parent's connection have run, in whatever order, a child has the values, states and registrations of the parent that it is assigned to, and of no other.

### `review-2` — An option whose label text is inside an element no longer updates the select (tier A, for the architect)

- **Current behaviour.** In `<mx-select value="a"><mx-option value="a"><span>Apple</span></mx-option></mx-select>`, a change of the span's text leaves the select's field showing `Apple`. The option's label is still the text of every node assigned to its slot, descendants included: `readLabel` in `menu/utils.ts` reads `textContent`. That label feeds the field, typeahead and the option's default `value`. But the option observes only the text nodes that are directly assigned (`select/option.ts`), and the select no longer observes its subtree.
- **Why it is a problem.** `RD-126` property 9 says that _"an option follows its own label"_. Property 1 says that a page sees what it saw at `07befdfaf`, except where properties 6 and 10 change it, and at `be61282f7` the field follows the change. The label that the option reports and the label that it follows now differ.
- **Evidence.** In [`checks/probes.txt`](checks/probes.txt), _probe L_ fails in Chromium, Firefox and WebKit at the head, and passes at `be61282f7` in Chromium. PC-T7's row changes a directly assigned text node, so it can't see the case.
- **Why it goes to the architect.** `RD-125` property 1 forbids a component to read or observe _"the descendants of an assigned element"_. Observing the span's text, as `07befdfaf` did through the select, would need an exception by its property 2. Reading only the directly assigned text would change what an option's label is, for `mx-option` and for `mx-menu-item`, which shares `readLabel`. Either choice changes a contract.
- **Required property.** The text that an option reports as its label is the text whose changes it follows, and a page sees the select follow it.

### `review-3` — PC-T7's row doesn't witness the option's text observer in WebKit, and doesn't say so (tier C)

- **Current behaviour.** With the option's text observer removed (T7-no-text), PC-T7's row fails in Chromium and Firefox and passes in WebKit. WebKit fires `slotchange` when a slotted text node's data changes, so the option's `useSlot` callback reports the change by itself. Chromium and Firefox fire none.
- **Why it is a problem.** By [the engines rule](../../../.agents/docs/test-architecture.md#engines-in-development-and-in-review), a mutation that a row catches in one engine and not in another is a finding, unless the row or the contract says why. The row says nothing. The property holds in WebKit, so nothing that a consumer sees changes.
- **Evidence.** [`checks/mutations.txt`](checks/mutations.txt), and _slotchange on a text node's data_ in [`checks/probes.txt`](checks/probes.txt), from [`probes/slotchange-text.browser.test.ts.txt`](probes/slotchange-text.browser.test.ts.txt).
- **Required property.** The row states that in WebKit the slot's own `slotchange` also carries the change, so a reader knows why the row can't fail there.

### `review-4` — A lint directive suppresses nothing (tier C)

- **Current behaviour.** `button-group/ButtonGroupCore.ts` line 76 holds `// oxlint-disable-next-line typescript/no-unsafe-type-assertion` before the `});` that closes `GROUP_ATTRIBUTES`'s `Object.keys` call. That line has no type assertion, and the repository's `types.d.ts` line 52 types `Object.keys`, so the declaration needs none.
- **Why it is a problem.** The directive names an assertion that doesn't exist, and would hide one added on that line.
- **Required property.** A disable directive stands only on the line whose rule it suppresses.

## Scope

**Covered:**

- `67c8b46af`'s source and tests in material-x and core, against `RD-126` as amended, the plan and the report;
- the architect's ruling `984409842`;
- the affected files unmutated in Chromium;
- 13 mutations and two probes in the three engines;
- the probes at the unit's start in Chromium;
- the run of `verify` on the head, pending.

**Not covered:**

- the merge `be61282f7`, whose `main` side #560's reviews read;
- the sizes, which I read from the implementer's record and didn't measure again;
- the node mutations T8 to T10, read from the record;
- visual rows, which are CI's;
- `CONTRIBUTING.md`, whose names the architect gives to a documentation unit.
