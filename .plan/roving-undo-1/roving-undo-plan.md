# Roving focus undoes its own `tabindex`: the plan

**By the architect, 2026-12-07, on `core/roving-undo-1`, from `45b6b1bb1`.** It repairs #594, whose body holds the properties and their witnesses, and implements [`repo:RD-145`](../decisions/RD-145.md), which the owner's answer (a) to the issue's Q1 called for. This plan holds the base, the readings, the probe, the design that the architect recommends and the work. It restates no property, no answer and no witness.

## Base

This branch is stacked on `material-x/roving-tabstop-1`, #574's unit, at `45b6b1bb1`, its plan and [`repo:RD-144`](../decisions/RD-144.md) ([Stacks](../../.agents/docs/agent-workflow.md#stacks)).

- `RD-145` adds to the write that `RD-144` property 1 keeps for a component without its function, and #574's implementation changes `RovingItems.setTabStop`, the place where both changes go. A branch from `main` would add the undo to a controller that doesn't have the function yet, and would conflict with #574's change in the same lines.
- **The implementation starts after #574's implementation is pushed.** The implementer first merges `origin/material-x/roving-tabstop-1` into this branch, and builds the undo on the controller that the merge brings. This pull request's base is that branch until #574 merges, and then `main`.
- **Merged 2026-12-07 by the architect:** `origin/material-x/roving-tabstop-1` at `7d0d9e52e`, #574's implementation and `RD-144`'s amendment of that day, came into this branch at `e9728bd95`. The implementer merges it again only when it has moved since.
- At `45b6b1bb1`, the controller, `mx-search-view`, the list items and `useDisableableLinkable` are the same as at `main`'s `065796092`, which #594's readings name.

## Inputs

- #594, revision 2. Its Amendment 1 records the answer (a) and adds `RD-145`, and its Amendment 2 adds the removal of a focused item to the witness of `RD-145` property 1.
- [`repo:RD-111`](../decisions/RD-111.md) property 3, `RD-144`, [`repo:RD-116`](../decisions/RD-116.md), [`repo:RD-113`](../decisions/RD-113.md) property 9 and [`repo:RD-124`](../decisions/RD-124.md) property 1, read at `45b6b1bb1`.

## Readings at `45b6b1bb1`

### 1. When the controller learns that an element left

`read` in `packages/core/src/controllers/useRovingTabindex.ts` assigns the new items to `RovingItems`' `value` setter, and then chooses the tab stop. It runs on the slot's `slotchange`, through `useSlot`, on a `childList` record of the nested subtrees' observer, and after a later definition. The host's connection runs only `update`, which reads no item. So the setter is the one place where the previous items and the new ones are both known.

### 2. The write

`RovingItems.setTabStop` sets `tabIndex` on every item of the last read. `choose`, which `focusin` and a key run, and `chooseTabStop` both end in it. Before its first write, an element's attribute is the page's, or absent.

### 3. The anchor's copy

`useDisableableLinkable` in `packages/core/src/traits/linkable.ts` removes the anchor's `tabindex` when it disables it, and on re-enable writes the host's `tabindex` attribute on the anchor. Nothing writes the anchor's `tabindex` before a disable in `mx-link-button`, `mx-link-icon-button` or `mx-list-link-item`, and `useLinkable` forwards only `href` and `target`.

### 4. The write during a removal, read at `7d0d9e52e`

`RD-144` property 2, as amended on 2026-12-07, says that a choice of the tab stop between an element's leave and the controller's next read still reaches that element. Chromium fires `focusout` inside `remove()` while the focused item is still assigned to the slot, and Firefox and WebKit fire none ([reading](../roving-tabstop-1/checks/removal-focusout.txt)). The controller's `focusout` handler then chooses the tab stop, and, with the default write, writes `tabIndex` on the leaving item before the read that sees it leave. A call of the returned function in the task of the leave does the same in every engine.

`RD-145` property 1 covers that write: _"Each time the controller reads its items, it gives each element of the previous read that isn't among them that attribute back"_. The element is still of the previous read when the write runs, so the next read gives it back the value recorded before the controller's first write, whatever the later writes were. The design below needs nothing more for it. #594's witness of `RD-145` property 1 removes a focused item so that a row reads it.

### 5. Rows that read what changes

- `packages/core/tests/traits/linkable.browser.test.ts`, _should restore host-provided tabindex when re-enabled_, reads the host's `3` on the re-enabled anchor.
- `packages/material-x/tests/button/link-icon-button.browser.test.ts`, _should give the anchor back the host's href and tabindex when re-enabled_, reads the host's `0` on the re-enabled anchor.
- `packages/material-x/tests/search/search-view.browser.test.ts`, _should keep one tab stop in the results, the item that focus was in last_, reads each item's `tabIndex` while every item is in the results. It doesn't change.
- The button groups' rows that read a disabled anchor's `tabindex`, in `button-group-disabled` and `button-group-leave`, read no `tabindex` and don't change.

## P-1, read 2026-12-07

The architect ran it before fixing the design: the [probe](probes/view-leave.browser.test.ts) and its [reading](checks/p1-view-leave.txt). On the real view, list and items, in Chromium 158, Firefox 159 and WebKit 27.2, an item that leaves by each of #594's three ways keeps the view's `0` or `-1`, and the one with `-1` is skipped by Tab on the page. A page's `tabindex="0"` on an item is overwritten and isn't given back. An `mx-list-link-item` disabled and re-enabled while it isn't the tab stop gets `-1` on its anchor. Once it becomes the tab stop, Tab from the open view's field reaches no result, and after it leaves, Tab skips it. Without the re-enable, both reach it. So the anchor's copy is this unit's: #594's property 1 can't hold for such an item without `RD-145` property 2.

## The design

The architect recommends this. The implementer may take another that keeps #594's properties and `RD-145`, and says so in the report.

### Core: the controller

- At `7d0d9e52e`, the default write is `writeTabIndex`, which `useRovingTabindex` gives `RovingItems` in place of a missing `applyTabStop`. The undo belongs to that default alone.
- `RovingItems` keeps a map from an item to its former `tabindex` attribute, a string or `null`. The default write records an item's attribute before its first write, when the map doesn't have the item yet. A write during a removal (reading 4) finds the item in the map and records nothing.
- The `value` setter, before it replaces the items, gives each element of the previous items that isn't among the new ones its recorded attribute back, with `setAttribute` or `removeAttribute`, and deletes it from the map. An element that the map doesn't hold is left alone.
- With `applyTabStop`, the map stays empty, so nothing is given back.
- The map holds only items, so it keeps no element that left reachable.
- The module's JSDoc for `useRovingTabindex` says that an element that stops being an item gets its `tabindex` back, beside the sentence on the write. The JSDoc of `applyTabStop` says that, with it, nothing is given back. The README row doesn't change.

### Core: the anchor

- `useDisableableLinkable` keeps the anchor's `tabindex` attribute when it disables the anchor, and gives it back on re-enable, in place of the host's. It no longer reads the host's `tabindex`.
- Its JSDoc remark says that re-enable gives back the host's `href` and the anchor's own `tabindex`.

### material-x

Nothing changes in `mx-search-view` or the list items. The view's JSDoc says nothing about the write, so it stays as it is.

## Rows

The witnesses are #594's, in its body, and each runs in Chromium, Firefox and WebKit by the [rule](../../.agents/docs/test-architecture.md#engines-in-development-and-in-review).

- `RD-145` property 1's core rows go in `packages/core/tests/controllers/useRovingTabindex.browser.test.ts`, beside `RD-144` property 2's.
- `RD-145` property 2's core row replaces _should restore host-provided tabindex when re-enabled_ in `packages/core/tests/traits/linkable.browser.test.ts`, and the row of reading 5 in `link-icon-button.browser.test.ts` reads the host's `href` and no `tabindex`.
- #594's property 1 rows, and the row of the re-enabled link item, go in `packages/material-x/tests/search/search-view.browser.test.ts`, with the view's fixtures. They read Tab with the view closed for an item on the page, and with it open for Tab from the field.

P-1 doesn't become a row: the body's witnesses read the same facts.

## The work

1. Merge `origin/material-x/roving-tabstop-1` again, when it has moved since `7d0d9e52e`.
2. Core: the controller's map, the setter's undo, the JSDoc and the rows.
3. Core: the anchor's own `tabindex`, its JSDoc and the rows. Core is rebuilt before material-x's typecheck.
4. material-x: the rows of reading 5 and the view's rows.
5. `RD-145`'s status sentence, in a commit after the pull request opens.
6. The report, `roving-undo-report.md`, with the rows, the sizes and any departure from this design.

## Size

Report the Brotli size of `@ydinjs/core/controllers/useRovingTabindex.js` and `@ydinjs/core/traits/linkable.js`, and of the material-x entries of `mx-search-view`, `mx-list-link-item`, `mx-link-button` and `mx-link-icon-button`, before and after, with each package's size bench. The undo is a map and a loop, and the anchor's change replaces one read with another, so no ceiling is set ahead. A growth over 1% of an entry is explained in the report.

## Stopping boundary

The implementer stops and returns to the architect when:

- #574's implementation, once merged in, leaves no single place where the controller's write and the item set are both known;
- an existing row other than those of reading 5 changes its outcome in an engine;
- a row of the body fails in an engine for a reason that P-1 didn't read.

## Out of scope

- A `tabindex` that the page writes on an item while it is one, which the controller still overwrites (`RD-145`, _Why_).
- An item that moves from one view to another in one task, whose order between the two controllers' reads nothing states (#594's Q1 (a), its cost).
- The connected button group, which gives `RD-144`'s function after #574, and so keeps and gives back nothing.
