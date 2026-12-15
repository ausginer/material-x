# useChildren on core's lifecycle hook, and the array copy in the consumer that keeps it — plan

**Status: ready for an implementer, with no question open.** _(Dated 2026-12-13:)_ the implementer's stop on W-3 is ruled on in [ruling 4](#4-the-first-stop-w-3-reads-a-drag-that-measured-the-parents-array), and W-3's row is amended. Written by the architect on 2026-12-13, on the coordinator's task for #738, on `material-x/use-children-1` from `origin/main` at `3a8f000fd`. The owner approved the input proposal for planning, and this plan rules on each of its points. It mints no decision: the change touches no public surface and no decision's property, and `repo:RD-126` properties 3 and 4 and #611 r2 hold as they read. Size: _medium_, as #738 says. The plan and its implementation share this branch.

## Input

- **#738:** material-x's `useChildren` does some of its work by hand where core's hooks would do it, and keeps a copy-on-write flag for one consumer.
- **The proposal** of Mx Architect Explainer, approved by the owner and relayed by the coordinator. It was written against `useChildren.ts` and `useConnectionAnnouncement.ts` at `5b774957c`, and neither file, `list/useSortable.ts`, nor core's `useSlot.ts` and `useConnected.ts` differ at `3a8f000fd`.
  1. `use(host, { connected: read })` becomes `useConnected(host, read)`, and `slot.addEventListener('slotchange', read)` becomes `useSlot(host, slot, read)`. The capture listener for the announcement stays a plain `addEventListener`.
  2. The shared copy-on-write flag goes and a join by announcement appends in place. `useSortable`'s `update` stores a copy only when its comparison finds a change. First, every caller of the getter and of `update` is audited: any other caller that keeps the array across callbacks needs the same treatment, or the flag stays.
  3. Not proposed: factoring the two lines that `read()` shares with the release (`CONTRIBUTING.md` §6).
- **What stays:** the announcement, the join by announcement, the held set, the queued read, `append` and `Held.release`, which are #611 r2's measured design ([second ruling](../group-corner-first-frame-1/review-ruling.md#the-second-ruling-recheck-1-what-an-announcement-costs)) and `repo:RD-126` properties 3 and 4. Moving the announcement into core's `useSlot`, moving `useChildren` to `@ydinjs/core`, and `customElements.whenDefined` were discussed with the owner and aren't proposed.

## Rulings

### 1. `useConnected`: adopted. `useSlot`: not adopted

- **`useConnected(host, read)` replaces `use(host, { connected: read })`.** Core documents `useConnected` as a thin helper over exactly that call, so the runtime is the same. Eight other material-x call sites register a connection with it, and `useChildren` is the one place that writes the `use` form. Of the parents' entries, only `navigation/navigation-bar` and `navigation/navigation-rail` don't already reach `controllers/useConnected.ts` (a static walk of the entries' imports at `3a8f000fd`). The size reading books what those two pay.
- **The `slotchange` listener stays `slot.addEventListener('slotchange', read)`.** `useSlot` calls its callback with `slot.assignedNodes()` (`packages/core/src/controllers/useSlot.ts:46`). `read` doesn't use that array, and calls `assignedElements()` itself. So each `slotchange` of each parent would allocate one more array of every assigned node, text nodes included, and discard it. That is new O(n) work in the read that #611 r2 kept to a count that doesn't grow with the children. It buys no behaviour. It doesn't save bytes either: `useSlot`'s module would join the `button-group/button-group`, `list/sortable-list` and `navigation/navigation-bar` entries, which don't reach it today. `CONTRIBUTING.md` §0 and §14 give runtime the priority when the two conflict, and here nothing weighs against it. The proposal kept the capture listener plain because `useEvents`'s contract, attached only while connected, doesn't fit. The same reason applies here: `useSlot`'s contract, a callback given the assigned nodes, isn't what this reader needs.
- **Rejected: changing core's `useSlot` so that it doesn't read `assignedNodes()`.** That changes a published hook's callback contract, which is outside #738.

### 2. The flag goes, and `useSortable` keeps its own copy

**The audit holds:** `useSortable` is the one caller that needs its own copy. Every caller of the getter and of `update` at `3a8f000fd`, with what it does with the array:

| Caller | Keeps the array across callbacks | Compares it with a later one, or gives it to code that needs it unchanged | Under an in-place append |
| --- | --- | --- | --- |
| `list/useSortable.ts:358–365` | yes, `items` | **yes, both.** `update` compares `current` with `items` element by element, and `items` is the collection that `@ydinjs/drag` holds from activation to the drop | **Breaks.** See below |
| `select/select.ts:266–293` | yes, `options` | compares, to find departures: an option in `options` and not in the next array is deselected | Safe. An append adds only a child that the select holds. If that child is absent from the next array, it has left, and deselecting it is right |
| `tabs/TabsCore.ts:126` | yes, `items`, and through `update` `tabs.ts:86`'s `tabs` | no. `includes` tests whether the container holds an item | Safe. Between a join by announcement and the read that it queues, `items` includes the joined item, which the container holds |
| `tabs/tabs.ts:101` | yes, `panels` | no. It pairs panels with tabs by index | Safe, as above |
| `button-group/connected-button-group.ts:168` | yes, `members` | no. `includes` for the tab stop, `some` for `focus-visible`, `filter` for the ends | Safe. A member that joins by announcement has its end from `append` already, so `markEnds` in that window finds the same ends. The `hidden` observer still starts at the queued read, as today |
| `chip/chip-set.ts:136` | yes, `chips` | no. `includes`, and an `indexOf` that an append at the end can't shift | Safe |
| `button-group/button-group.ts:141, 150` | no. `settle` reads the array during the call | no | Safe |
| `tabs/TabsCore.ts:138`, `navigation/NavigationCore.ts:63`, `button-group/ButtonGroupCore.ts:119` | no. Each loops over the getter's array in one call | no | Safe. No loop body connects an element, so no append happens during a loop |

`button-group/ButtonGroupCore.ts` and `tabs/link-tabs.ts` pass `update` and `append` through, and are covered by their callers' rows.

**Why `useSortable` breaks without a copy of its own.** After a read, `items` and the parent's `children` are one array. A join by announcement during a drag appends the item to it in place, and the read that the join queues then finds `current` equal to `items`: no `items = current` and no `controller.invalidate()`. `SortableConfig.items`'s contract (`packages/drag/src/sortable/behavior.ts:33`) allows a change in place while a drag holds the array only when `invalidate()` follows. Without it the operation isn't rebased: the collection's version doesn't change, so the axis keeps the slots that it measured at the last pull, without the appended item, and a pointer move below that item displaces nothing (ruling 4). #614's second recheck read the drop of an item appended during a drag under that mutation and found it right, `["B","C","A"]` in each engine ([recheck](../reviews/group-corner-first-frame-1/recheck-2-claude.md#mutations)). So the drop alone doesn't witness it, and W-3 reads the displacement instead.

**The ruling.**

- **`useChildren` keeps no flag.** A join by announcement appends to `children` in place. The getter returns `children`. A read and a release still replace the array, so `update` never receives the same array twice.
- **The array's contract is stated where it is given.** `ChildrenCallbacks.update`'s and `useChildren`'s JSDoc say that the array is the parent's own, and that until the next read or release replaces it, each join by announcement appends the joined child to it. A holder that compares it with a later array, or gives it to code that needs it unchanged, copies it.
- **`useSortable` holds its own copy of the children,** made when its comparison finds a change, and only then. Its comment names the reason, drag's hold of the collection until the drop. That is an ownership reason under `CONTRIBUTING.md` §9: drag's contract needs a snapshot that is stable across the parent's in-place append. The copy now sits with the one consumer that needs it, and not in every parent.
- **Rejected: keeping the flag.** Only one consumer needs it, and the flag makes every parent pay for it, in state and in a copy check at every join by announcement.

### 3. `read()` and the release stay as they are

The proposal doesn't factor the two lines that they share, and this plan doesn't either: a helper for two statements is the machinery that `CONTRIBUTING.md` §6 advises against.

### 4. The first stop: W-3 reads a drag that measured the parent's array

_Dated 2026-12-13, on the implementer's stop under_ [_Stopping boundary_](#stopping-boundary)_'s first bullet, at `502414e62`._ The plan's W-3 passed under `nocopy` in Chromium in three setups ([`checks/w3-nocopy.txt`](checks/w3-nocopy.txt)).

**The ruling: a row is owed, and W-3 observes the displacement of an item appended after drag has measured the parent's own array.** `useSortable`'s copy is required by `SortableConfig.items`'s contract, and that requirement can fail in a way that a visitor sees: a row that the pointer crosses doesn't move aside. The architect's probe makes the row fail under `nocopy` in each of 4 runs and pass unmutated in each of 4 ([`checks/w3-rebased.txt`](checks/w3-rebased.txt)). So the copy doesn't rest on the contract alone, and W-3's row is amended below.

- **Why the plan's setup couldn't fail.** The in-place append reaches the array that drag holds only when `useSortable` holds the parent's own array, which it does only after a read that found a change. Each read builds a new array, and a read that finds no change, such as the read that follows the lift's placeholder, leaves `useSortable` with its older one. In the plan's setup no read during the drag found a change before D's append.
- **Why the implementer's third setup couldn't fail either.** After C's removal, drag measures its collection again only at a later step. A cache that hasn't measured since the pull reads the array as it is then, D included. The defect shows only when drag has measured the parent's array before D's append: the axis's cache is keyed by the collection's version (`packages/drag/src/sortable/rect-index.ts`, `linear-shift.ts`), which only a pull changes, and the in-place append changes no version.
- **The plan's prediction named the wrong mechanism.** `operation.ts:217`'s rows are read at the drop and at the placeholder's return, not during the drag. The drop stays right under `nocopy`, as #614's recheck found, so only the displacement discriminates.
- **The gap stays at A's home while D joins.** In a variant read once, unmutated, with the gap at the list's end, D's append ended the drag. That is drag's response to a collection that changes under its gap, and no part of W-3.
- **Rejected: the copy resting on the contract alone.** A row that fails is available, and the copy is the one mechanism of ruling 2 that no other row reads.

Before this ruling, ruling 2's paragraph said _"Without it the operation isn't rebased, and its displaced rows (`packages/drag/src/sortable/operation.ts:217`, filtered at activation) don't include the appended item."_, and W-3's row said _"a pointer drag lifts A in a list of A, B and C. During the drag, an item D is appended after C, in order, so it joins by announcement. Two frames later, the pointer moves below D. D's row is `MOVING`, displaced by the layout animation, and the drop gives `["B","C","D","A"]` when the page commits"_.

## The work

1. **`packages/material-x/src/core/utils/useChildren.ts`:**
   - `useConnected(host, read)` from `@ydinjs/core/controllers/useConnected.js` in place of `use(host, { connected: read })`. The import of `use` goes if nothing else in the file uses it.
   - `shared` goes, with its four assignments and the copy before the append.
   - The JSDoc of `ChildrenCallbacks.update` and of `useChildren`'s return value gains the array's contract from ruling 2.
   - The `slotchange` listener and the capture listener don't change.
2. **`packages/material-x/src/list/useSortable.ts`:** `update` stores a copy of `current` when its comparison finds a change. The comment says why.
3. **No other caller changes,** by the audit. If `main` has gained a caller of `useChildren` by the time the implementation starts, the implementer audits it under the table's two questions, and stops under _Stopping boundary_ if it keeps the array and compares it or gives it to code that needs it unchanged.

## Rows and witnesses

The rows name no engine. W-1 to W-3 are owed in Chromium, Firefox and WebKit: the implementer runs Chromium, and CI's `verify` runs the other two ([rule](../../.agents/docs/test-architecture.md#engines-in-development-and-in-review)).

| # | Property | Row | Witness |
| --- | --- | --- | --- |
| W-1 | `RD-126` properties 3 and 4, #611 r2 properties 1 to 3: unchanged | `tests/parent-child.browser.test.ts`, `tests/parent-child-sequences.browser.test.ts` and `tests/button-group/button-group-first-frame.browser.test.ts` pass with no change to any row. That includes #611 property 3's read count, _"should read the slot of %s as often for 200 children as for 50"_, and property 2's stack row, which looks for `useChildren` on the stack. `read` is still a frame of `useChildren.ts` when `useConnected` calls it, so the stack row stays able to fail | The rows pass at `3a8f000fd`. The two rows whose reading the change could blind still fail under their mutations at the head, in Chromium: `r1` fails the read count and `upgrade` fails the stack row, as in the recheck's [recheck2.sh](../reviews/group-corner-first-frame-1/probes/recheck2.sh), adapted to the edited file |
| W-2 | The parents' behaviour: unchanged | The wide suites pass with no change to any row: `tests/button`, `tests/button-group`, `tests/list`, `tests/select`, `tests/navigation`, `tests/tabs` and `tests/chip` | They pass at `3a8f000fd` |
| W-3 | Ruling 2: the collection that drag holds never changes in place | **New**, in `tests/list/sortable-list.browser.test.ts`'s `motion` block, with `createSlow`, `readRow` and `MOVING` (amended by ruling 4): a pointer drag lifts A in a list of A, B and C, and C is removed during the drag. Two frames later, the pointer moves within A's row, so that the gap stays A's. Two frames after that, an item D is appended after B, in order, so it joins by announcement. Two frames later, the pointer moves below D. D's row is `MOVING`, displaced by the layout animation, and the drop gives `["B","D","A"]` when the page commits | **Two mutations, each failing the row in each engine:** at `3a8f000fd`, the copy-on-write disabled (the recheck's `nocopy`), which shows that the row can fail before the change ([`checks/w3-rebased.txt`](checks/w3-rebased.txt), in Chromium); and at the head, `useSortable` storing `current` without a copy |
| W-4 | The size | `aube exec just size` in `packages/material-x` at the head and at its merge base with `origin/main`, in one run. The report gives the rows of the entries that reach `useChildren` and `complete`, in Brotli bytes, with the reason for each delta: the flag removed, the copy moved, `useConnected` imported | A reading, not a row. It has no ceiling, and the joint figure is the one booked (`CONTRIBUTING.md` §15) |

An option that joins by announcement and is removed before its queued read now gets `ariaSelected = 'false'` from the select's departure loop, where today no update has written anything on it yet. Every other option that leaves a select ends in that state already, so no row is owed for it. If a select row fails on it, that is a stop.

## Stopping boundary

The implementer stops and returns to the architect, with the reading, if:

- **W-3 can't be made to fail** under the `nocopy` mutation at `3a8f000fd` in an engine, before `useChildren` changes. `useSortable`'s copy then rests on drag's contract alone, and the architect decides whether a row is owed for it. Ruling 4 ruled on the plan's first setup, and this bullet applies to W-3 as amended;
- **a row of W-1 or W-2 that passes at `3a8f000fd` fails** at the head;
- **a caller found after `3a8f000fd`** keeps the array and compares it, or gives it to code that needs it unchanged (_The work_, step 3).

The unit ends when W-1 to W-3 pass at the head in Chromium and in CI's `verify`, W-3's two mutations fail it, W-4 is in the report, and the pull request is open with `Closes #738`. It changes no decision, no README and no `custom-elements.json` entry.

## Not in this unit

- `useSlot` in `useChildren`, and any change of core's `useSlot` (ruling 1).
- Moving the announcement into core's `useSlot`, moving `useChildren` to `@ydinjs/core`, and `customElements.whenDefined`. The owner discussed them, and they aren't proposed.
- A helper shared by `read()` and the release (ruling 3).

## Not read

- Safari.
- The time of an in-order insertion after the change. Removing the flag only removes a branch and one copy per batch, and #611 property 3's read count is W-1's.
- W-3 as amended, in Firefox and WebKit, and its head mutation. The architect's probe read it in Chromium at `3a8f000fd` (ruling 4).
