# A connected group's members apply their own tab stop: the plan

**By the architect, 2026-12-06, on `material-x/roving-tabstop-1`, from `d7c9010ae`.** It repairs #574, whose body holds the properties and their witnesses, and implements [`repo:RD-144`](../decisions/RD-144.md), which the owner's answer (a) to the issue's Q1 called for. This plan holds the readings, the probe, the design that the architect recommends and the work. It restates no property, no answer and no witness.

## Inputs

- #574, revision 2, whose Amendment 2 adds `RD-144` and records P-1.
- [`repo:RD-125`](../decisions/RD-125.md) property 5, [`repo:RD-126`](../decisions/RD-126.md), [`repo:RD-111`](../decisions/RD-111.md) and [`repo:RD-116`](../decisions/RD-116.md), read at `d7c9010ae`.
- `CONTRIBUTING.md` Part I, _Parent and child components_, at `d7c9010ae`.

## Readings at `d7c9010ae`

### 1. Who writes the tab stop

- `packages/core/src/controllers/useRovingTabindex.ts`, `RovingItems.setTabStop`, sets `tabIndex` on every item of the last read. `choose`, which `focusin` and a key run, and `chooseTabStop`, which a read, `focusout`, the connection and the returned `update` run, both end in it. A key runs `choose(target)` before `target.focus()`.
- `packages/material-x/src/button-group/connected-button-group.ts` gives the controller `isItem: isMember`, which accepts any `ControlledElement` that is `Valuable`, `Checkable` and `Disableable`: of the button family, `mx-switch-button` and `mx-switch-icon-button`, and also an element that isn't of the button family, such as a checkbox, which has no receiver in `groupMembers`.
- `mx-search-view` gives the controller `nested: true`. Its items are list items inside the page's lists, which aren't its children.

### 2. The two reads of one slot

The connected group reads its default slot twice: the controller's `useSlot` and `useButtonGroupMembers`'s `useChildren`. Both run on the slot's `slotchange` and on the host's connection, in an order that no code states. The controller's items are every assigned element that `isMember` accepts. The group's members are the assigned elements that have a receiver in `groupMembers` and that the group holds: `useChildren` runs the release of a former parent before it joins a child (`RD-126` properties 3 and 4).

### 3. The member

- `useButtonBehavior` in `packages/material-x/src/button/ButtonCore.ts` registers each button's receiver, with `receive` and `leave`. `useSwitchBehavior` in `SwitchCore.ts` calls it for both switch members, whose target is a `<button role="switch">` in a shadow root with `delegatesFocus`, and whose host is `display: contents`.
- A link button's disabled treatment writes `tabindex` on its anchor. A link button isn't `Checkable`, so it is never an item.

### 4. Rows that read a member's `tabindex`

These read a host's `tabIndex` or `tabindex` for the tab stop, and P-1 shows that no host carries one after the repair:

- `tests/button-group/button-group.browser.test.ts`: _should have one tab stop_ (cloned from a template), the three rows of _mx-connected-button-group roving tabindex_, and the three tab stop rows of _selection following focus_;
- `tests/button-group/button-group-late-switch.browser.test.ts`: the row that reads `tabStops`;
- `tests/slotted-content.browser.test.ts`: _should have one tab stop when the content …_, for each change and each way;
- `tests/parent-child.browser.test.ts`: _a group writes no attribute on its children_, which leaves `tabindex` out.

`button-group-leave` and `button-group-disabled` read an anchor's `tabindex` as its disabled treatment, and are unaffected. `button-group-focus.spec` writes the page's `tabIndex` on another element.

## P-1, read 2026-12-06

The architect ran it before fixing the design, as #574 asked: the [probe](probes/delegates-focus.browser.test.ts) and its [reading](checks/p1-delegates-focus.txt). On three real `mx-switch-button` elements, every read was the same with the tab stop on the hosts, as today, and on the inner controls, as the repair has it, in Chromium 158, Firefox 159 and WebKit 27.2. A member whose control has `tabindex="-1"` is skipped by Tab and Shift+Tab, and is focused by a script's `focus()`, a click and the group's key. The design below rests on it.

Two more readings matter to the design. A host with no `tabindex` reads `tabIndex` -1 in each engine, the tab stop's included, which is why the rows of reading 4 change. A page's `tabindex="0"` on a member's host doesn't put back a member whose control has `-1`, and a page's `tabindex="-1"` on the tab stop's host takes the group out of the tab order, which is the page's choice.

## The design

The architect recommends this. The implementer may take another that keeps #574's properties and `RD-144`, and says so in the report.

### Core

- `RovingTabindexOptions` gains `applyTabStop?: (item: T, isTabStop: boolean) => void`, with JSDoc that says when it is called and that the controller then writes no `tabindex`.
- `setTabStop` calls it for each item in place of the write when it is given. Nothing else in the controller changes: no call for an element that leaves the items.
- The module's JSDoc for `useRovingTabindex` says that the write is the default. The README row of the entry doesn't change.

### The member

- `GroupMember` gains an optional `setTabStop(isTabStop: boolean)`. Only a switch member registers it, in `useSwitchBehavior` or through `useButtonBehavior`'s arguments, so the anchor of a link button keeps one writer of its `tabindex`.
- The switch writes the tab stop on its own target, in its shadow tree: `tabindex="-1"` when it isn't the tab stop, and no `tabindex` when it is. Its `leave` removes the target's `tabindex`, so a member that leaves is in the tab order as a button outside a group is. Writing `0` for the tab stop is equivalent for a `<button>` and is the implementer's choice.
- The host's `tabindex` is the page's, and nothing in the package writes it.

### The group

- **The items are the members that can take a tab stop.** `isItem` accepts an element whose receiver in `groupMembers` has `setTabStop`, in place of `isMember`. An element of reading 1 without a receiver becomes slotted content: it keeps its own place in the tab order, and the keys don't reach it. The implementer confirms that no row puts such an element in a connected group, and lists any that does.
- **The group applies a tab stop only to a member it holds.** `applyTabStop` calls the item's `setTabStop` when the item is among `getMembers()`, and does nothing otherwise. The controller's read of reading 2 can run before the group's join, or keep a member that another group has since joined, and this keeps a group from writing on a member that another group holds.
- **The group chooses the tab stop again after each read of its members.** `useButtonGroupMembers`'s `update` calls the function that `useRovingTabindex` returns, beside `markEnds`. A member that joins after the controller's read of the same `slotchange` then gets its tab stop, and a member's `leave`, which a join in another group runs, can't leave the former group's choice on it.

### `mx-search-view`

**No change, ruled 2026-12-06.** #574 left open whether the view's result items need the same change. They don't, in this unit:

- the items are list items inside the page's lists, and not the view's children, so `CONTRIBUTING.md`'s rule on a parent's writes on a child doesn't cover them, and the view has no link through which an item could apply its own tab stop;
- the view takes them by `RD-116`'s exception, whose controller writes `tabIndex` as `RD-111` property 3 says, and `RD-144` keeps that write as the default.

A result item that the page takes out of the results keeps the `tabindex` that the view wrote, as a member did before this unit. Whether that is a defect of the view is outside #574, and the closing message raises it with the coordinator.

## Rows

The witnesses are #574's, in its body, and each runs in Chromium, Firefox and WebKit by the [rule](../../.agents/docs/test-architecture.md#engines-in-development-and-in-review). The rows of reading 4 change as the body's witness of its property 2 says. The core rows go in `packages/core/tests/controllers/useRovingTabindex.browser.test.ts`, and the leave rows beside `tests/button-group/button-group-leave.browser.test.ts`'s.

P-1 doesn't become a row: the witnesses of the body's properties 1 and 2 read the same facts on the group.

## The work

1. Core: the option, its JSDoc and its rows. Core is rebuilt before material-x's typecheck.
2. The member: `setTabStop` and its `leave`.
3. The group: the guard, `applyTabStop` and the call in `update`.
4. The rows of reading 4, and the body's witnesses that no row reads yet.
5. `RD-144`'s status sentence, in a commit after the pull request opens.
6. The report, `roving-tabstop-report.md`, with the rows, the sizes and any departure from this design.

## Size

Report the Brotli size of `@ydinjs/core/controllers/useRovingTabindex.js` and of the material-x entries of `mx-connected-button-group`, `mx-switch-button`, `mx-switch-icon-button` and `mx-split-button`, before and after, with each package's size bench. The option is a few lines in core and in the switch, and the write moves rather than grows, so no ceiling is set ahead. A growth over 1% of an entry is explained in the report.

## Stopping boundary

The implementer stops and returns to the architect when:

- an existing row other than those of reading 4 changes its outcome in an engine;
- a row of the body fails in an engine for a reason that P-1 didn't read;
- the guard of _The group_ leaves out an element that a row or a story puts in a connected group.

## The ruling on the blocker, 2026-12-07

**Ruled by the architect** on the report's [_The blocker_](roving-tabstop-report.md#the-blocker), read at `ea6f0cedf`. `RD-144` property 2 is amended, and #574's witness of it changes in the issue's Amendment 3.

- **The controller doesn't change.** In Chromium, a focused item's removal fires `focusout` while the item is still assigned to the slot, and Firefox and WebKit fire none ([reading](checks/removal-focusout.txt), [probe](probes/removal-focusout.browser.test.ts)). The controller's choice at that `focusout` calls the function for an item of its last read, which `RD-144` property 2 now allows until the next read. The report's first two repairs wouldn't leave the item out, because it is still assigned.
- **The two failing core rows change** as #574's witness of `RD-144` property 2 now says: they count the calls from the controller's first read of the slot after the leave, and not the calls during the leave itself. They still fail under a mutation that calls the function for the element at that read.
- **The group doesn't change.** In Chromium, the call gives the removed switch the tab stop while the group still holds it, and the others none. The `slotchange` read runs the switch's `leave` and chooses again, in a microtask of the same task, so no rendering and no input sees the group without a tab stop. The switch ends as #574's property 1 says, as the report reads.
- **Firefox and WebKit** run the rows in CI's `verify`, as the plan's _Rows_ says.

## The ruling on `reviewer-2`, 2026-12-07

**Ruled by the architect** on #595's [feature proof](../reviews/roving-tabstop-1/feature-proof-claude.md#reviewer-2), read at `3e52af821`. #574's witness of its property 2 changes, in the issue's Amendment 4, and the repair is in this unit.

- **The witness changes.** The member that Tab enters is the group's first tab stop, so it is the same with one tab stop or with several, and mutation R2, which drops the group's choice in `update`, passes every row in each engine. A row that reads the tab stop now also finds that Shift+Tab from an element after the group reaches the member that Tab reaches from an element before it. With more than one tab stop the two differ, because each reaches the end of the group's tab stops that is nearest to it. The row reads the tab order as a reader meets it, and reads no member's shadow tree. Rows read it after a member joins a connected group that is already connected, and after a member that isn't the group's current one moves in from another group. They fail under R2.
- **In this unit, not after it.** The gap is in #574's own witness, its repair is in this branch's rows, and R2 removes code that this unit added. A finding that outlived the branch would leave #574 accepted on a witness that its own mutation passes.
- **No code changes.** The unmutated tree has one tab stop in each group, as the review's probes B and C read.
- **`core/roving-undo-1` (#594) is stacked on this branch,** and takes the rows when it merges this branch again.

## Out of scope

- `mx-search-view`'s write, as ruled above.
- How the controller finds the focused item, which #554 holds.
- `mx-split-button`'s buttons, which aren't items.
