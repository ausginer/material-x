# The sortable list asks each item for its handle (#607, #593 r1): feature proof

**Files were read at:** `6018fd423` (`material-x/sortable-handle-1`, slot `e`, detached, clean). **Diff reviewed:** `origin/main...6018fd423`, three commits:

- `2bac9fc0d`, the repair;
- `8101ec6e1`, the architect's ruling and `RD-125` property 2's amendment;
- `6018fd423`, the JSDoc of property 3.

**Governing records:** #593 r1, read with `.scripts/finding.ts`, with decisions at `8101ec6e1`, as the coordinator pinned them. It names [`repo:RD-125`](../../decisions/RD-125.md) properties 1, 2 and 6, and `repo:RD-31` property 4's handle. The implementer's dated paragraph and the architect's ruling are both in `RD-125`. The branch has no report of the unit.

**Lens:** feature proof under the [engines rule](../../../.agents/docs/test-architecture.md#engines-in-development-and-in-review). The unit changes `src/list/useSortable.ts`, `ListItemCore.ts`, `utils.ts` and `sortable-list.ts`, so the affected files are material-x's `tests/list`. Nothing is repaired, and no record is amended. The evidence is in [`checks/`](checks/) and [`probes/`](probes/).

**Verdict: not accepted at `6018fd423`.**

- **Properties 2 and 3 hold.** Each of property 2's mechanisms fails its rows in Chromium, Firefox and WebKit.
- **The repair removes the read that #593 names.** The list's `handle` callback no longer queries the item.
- **Property 1 doesn't hold as #593 states it.** `@ydinjs/drag`'s focus handling, which `mx-sortable-list` runs, reads the focused element inside an item and its ancestors, and focuses it. That is neither the item's read of its own `lead` and `trail` elements nor the `[data-drag-ignore]` exception: `reviewer-1`, tier C. Whether that read becomes a second exception by decision or a change is the architect's call, so the finding is routed and not answered. Acceptance waits for that ruling, and for whatever it requires of this branch.
- **`reviewer-2`, tier C:** the unit has no report on its branch. It doesn't block.
- **`verify` run 47810018747 passes on the head** ([CI](#ci)).

No baselines proposal exists for the unit, and none is owed: it changes no visual row.

## Scope

**Covered.**

- The diff, against #593's properties 1 to 3 and `RD-125` properties 1 and 2 at `8101ec6e1`.
- **Property 1's witness:** each read of an assigned item, or of anything inside one, by `sortable-list.ts`, `useSortable.ts`, `utils.ts`, `ListItemCore.ts`, `ListCore.ts`, `useChildren.ts`, the `aria-notify` polyfill, and `@ydinjs/drag`'s 28 modules that the list imports. Each was grepped for DOM reads and then read in context ([`checks/reads.txt`](checks/reads.txt)).
- **Unmutated, in Chromium:** material-x's `tests/list`, `Test Files 9 passed (9)`, `Tests 1002 passed (1002)`.
- **Three mutations,** in Chromium, Firefox and WebKit, one engine at a time, with no other test run on the machine ([`probes/run.sh`](probes/run.sh), [transcript](checks/mutations.txt)).
- `verify` on the head ([CI](#ci)).

**Not covered.**

- Safari. It needs macOS.
- Size. The implementer's _"Brotli +10–40 B per list entry"_ is in the coordinator's relay only, and the branch records no reading. CI's `measurements` job passes on the head.
- The timing of a `data-handle` toggled on an element that stays in its slot. By the ruling, no row pins it, and none was run.

## The required properties

**Property 1, no code that the list runs reads, queries or observes a descendant of an assigned element, except drag's `[data-drag-ignore]` test, and the item's own read of its `lead` and `trail` elements: doesn't hold.**

What the list and the item read is within the property:

- **The list** reads the slot's assigned elements and each item itself: `:state(disabled)`, `getComputedStyle`, `internals`, `:defined`. For the handle, it asks the item's receiver (`listItems.get(item)?.handle()`). It no longer queries the item. That is the repair.
- **The item** reads only its own children in `lead` and `trail` (`handleOf(host)`) and writes their attributes. It also observes its own `disabled` attribute. #593's _Not read_ leaves `handleOf`'s query of the host's children, rather than the slots' assigned elements, out of this finding.

What drag reads:

- **`ownsInteraction`** (`kernel/gesture.ts:74`) is `RD-125` property 2's exception.
- **`#admission`** compares the event's composed path with the items and with the handle by identity. It reads nothing of the path's elements, and the event is one that reaches the host. The reviewer reads that as within property 1's last paragraph, and doesn't report it.
- **`placement.ts`, `operation.ts`, `layout-animation.ts` and `lift.ts`** read the item itself and its parent, the list's host.

The reads outside the property are `reviewer-1`'s.

**Property 2, the handle that drag gets is the one that the item found at its last update: holds.** The item updates when it joins, on its `lead` and `trail` slots' `slotchange` (`ListItemCore.ts`'s `useSlot`), and on its `disabled` attribute, for an item other than a static one. The receiver's `handle()` returns the handle that `sortItem` found at that update. The rows by handle and without one pass in each engine, at `6018fd423`, in CI. The two new rows are the witness: one adds a handle after the item joined, and the other replaces the handle. Both fail under m1 in each engine.

**Property 3, the JSDoc's _Handles_ item: holds.** At `6018fd423`, `sortable-list.ts` says: _"The item takes its handle when an element enters or leaves its `lead` or `trail` slot, so a page sets `data-handle` on an element before the element goes into the slot."_

## Mutations

**Repeated in the three engines.** Pointer and keyboard admission are engine-specific, so the reviewer ran all three mutations in each. Each engine fails the same rows.

| Mutation | Result in Chromium, Firefox and WebKit |
| --- | --- |
| m1: the receiver gives drag the handle that the item had when it joined (property 2's mechanism, the implementer's) | the 2 new rows fail |
| m2: the receiver gives no handle, so drag gets the item | 3 rows fail: the new _"added after the item joined"_ row, _"should not move an item with a handle from another focused element"_ and _"should not start a drag when the press misses the handle"_ |
| m3: drag gets a disabled item's handle (the reviewer's) | 10 rows of _"disabled items"_ fail |

**From the implementer's record:** m1. The branch records no transcript of it, only the relay's _"a mutation giving drag the join-time handle fails both"_. The reviewer repeated it.

No mutation survived, and none was caught in one engine and missed in another.

## CI

`verify` run 47810018747 on `6018fd423`, event `pull_request`, concluded **success**, with `scope`'s _"mode: full"_. The runs on `2bac9fc0d` and `8101ec6e1` were cancelled. [Transcript](checks/ci.txt).

- **`chromium`** (job 146598254262): `Test Files 308 passed (308)`. `tests/list/sortable-list.browser.test.ts` passes, 230 tests.
- **`firefox`** (job 146598254392): `Test Files 214 passed | 1 skipped (215)`. The same file passes, 230 tests and 14 skipped.
- **`webkit`** (job 146598254343): `Test Files 213 passed | 2 skipped (215)`. The same file passes, 230 tests and 14 skipped.

## Findings

### `reviewer-1`: drag's focus handling reads the focused element inside an item, which #593 property 1 doesn't except (tier C, routed to the architect)

- **Finding.** `@ydinjs/drag` keeps focus across a lift and restores it after a drop. To do that, it reads the focused element inside the item and that element's ancestors, and calls `focus()` on it:
  - `deepActiveElement(document)` reads `document.activeElement` and then each active element's `shadowRoot.activeElement` (`shared/focus.ts:2-9`);
  - `focusedWithin(item)` walks `parentNode` and a shadow root's `host` from that element up to the item (`kernel/session.ts:24-37`, called at `:453` and `:563`);
  - `restoreFocus` reads `document.activeElement` and calls `focused.focus()` (`:44-52`, called at `:599` and `:605`);
  - `showKeepingFocus` reads the deep active element before and after `showPopover()` and calls `focus()` or `blur()` (`lift.ts:184-198`).
- **Current behavior.** For an item with a handle, the focused element is the handle, a child of the item. For an `mx-list-button-item` or `mx-list-link-item`, it is the control in the item's shadow root, reached through that root's `activeElement`. Each is a descendant of an element assigned to the list's slot. The code came with `5b581fbdf` (#17), and the unit doesn't change it.
- **Why it is a problem.**
  - #593 property 1 requires that no code that `mx-sortable-list` runs, drag's kernel included, reads, queries or observes such a descendant. Its only exceptions are `[data-drag-ignore]` and the item's own `lead` and `trail` read. Its witness asks the review to name each read and find each to be one of those, and these aren't.
  - `RD-125` property 2 says that only a decision makes an exception. The ruling at `8101ec6e1` names the `[data-drag-ignore]` test and says that it _"reads nothing else of those elements"_.
  - `RD-125` property 6 lists `useRovingTabindex`'s read of `document.activeElement` as code outside the rule. Drag's read is the same kind, and no decision names it.
  - No consumer observes it.
- **Evidence.** [`checks/reads.txt`](checks/reads.txt), the `@ydinjs/drag` section, at `6018fd423`.
- **Required property.** #593 property 1 at r1, as stated. A ruling may instead change what the property excepts. The ruling is the architect's, and this review doesn't propose one.

### `reviewer-2`: the unit has no report on its branch (tier C)

- **Finding.** The branch's record of the repair is the implementer's dated paragraph in `RD-125`, which describes the change and the two cases. No report names the head, `verify`'s state, the m1 run or the size reading.
- **Why it is a problem.** The [handoff](../../../.agents/docs/handoff.md#record-the-handoff) asks for a record with the head and `verify`'s state, the witnesses and their limits. A decision's file isn't a unit's report.
- **Evidence.** `git diff --stat origin/main...6018fd423`: `RD-125.md` and four source files and one test file under `packages/material-x/`.
- **Required property.** The unit's report is on its branch, with its head, `verify`'s state on it, its witnesses' results and its size reading.
