# Unit 8 of the owner's review, the observers of the light DOM: feature proof

**Files read at `582f5c547`,** the head of `core/roving-children-1` (#1110), in slot d. The unit's diff is `42c8d6a58..582f5c547`. Written by the reviewer on 2026-12-25, on the coordinator's task.

**Governing records:** [`repo:RD-230`](../../decisions/RD-230.md), [`RD-207`](../../decisions/RD-207.md) with its amendment, and the [plan](../../owner-review-2026-12-21/unit-8-plan.md). The implementer's record is [`unit-8.md`](../../owner-review-2026-12-21/unit-8.md).

**Verdict: not accepted yet, for one finding of tier A.** It is in the new use of `useRovingTabindex`, with items in the host's own shadow tree, and no component of material-x has such items. The rest holds in the three engines. `verify` passed on this head.

| Finding | Tier | Whose |
| --- | --- | --- |
| `reviewer-1`: focus in content that is slotted into an item of the host's own shadow tree doesn't move the tab stop | A | the implementer |
| `reviewer-2`: `useRovingTabindex` throws for a host without an open shadow root, and its documentation doesn't say that it needs one | B | the implementer |
| `reviewer-3`: two parts of the unit have no row that fails without them | C | the implementer |
| `reviewer-4`: two comments name fewer reports than there are now | C | the implementer |
| `reviewer-5`: the plan's list of eight suppressions is one short | C, on the plan | the architect |

## Findings

### Focus in an own item's slotted content doesn't move the tab stop: `reviewer-1`, tier A

- **Contract.** `RD-111` property 3: _"While focus is in an item that can take focus, that item has it."_ The controller's documentation says the same, and that the items can be in the host's shadow tree.
- **Current behavior.** The host's items are elements of its own shadow tree, and an item has a `<slot>` whose content can take focus. When focus enters that content, the tab stop stays where it was. The focus events look for the item that contains the target, and a slotted element is no descendant of the item that shows it.
- **The controller disagrees with itself.** An arrow key from the same content does move from that item, because a key's item comes from the event's path. A choice that the component asks for also gives that item the tab stop, because it reads `:focus-within`.
- **Why it is a problem.** Shift+Tab from the second item goes to the first item, and not out of the host. So the composite is no longer one stop for Tab.
- **Evidence.** Section 3 of the [readings](checks/unit-8-readings.txt), the same in the three engines.
- **Limits.** The items must take focus themselves and have a slot whose content takes focus too. An item that is a `<button>` with a slotted text has no such defect. `main` had no items in the host's shadow tree, so nothing that worked is broken.
- **Required property.** The item that focus is in is the same one for a key, for a focus event and for a choice. Otherwise the documentation leaves such items out.

### The controller needs an open shadow root and doesn't say so: `reviewer-2`, tier B

- **Current behavior.** `useRovingTabindex` listens at `host.shadowRoot`. With a closed root, or before the root is attached, it throws a `TypeError` about `null`.
- **Contract.** `RD-230` property 1 says that the controller reads no slot, and its documentation says that the items come _"from the host's slots or its shadow tree"_. Neither says that the root must be open and must exist at the call.
- **Why it is a problem.** `main` needed the root too, but its `slot` option said why. A user of `@ydinjs/core` can't now see the reason.
- **Required property.** The documentation states what the host must have at the call.

### Two parts of the unit have no row: `reviewer-3`, tier C

The code is right in both. Each mutation passes every row that I ran with it, and changes what a page sees ([readings](checks/unit-8-readings.txt), sections 2 and 5).

- **The search view asks for a choice after a change of its items** (`x11`). Without it no result gets a `tabindex`, so each result is a stop for Tab until one has had focus. The one row on the results' tab stop reads it after the arrow keys have moved focus. The rows of #594 pass too, because nothing was written that they could find. `mx-search-view` is the one user of `trackSlottedItems`, and the unit writes this connection new.
- **The tabs container looks at a tab when it is appended** (`x7`, `append: look`). Without it, a selected tab that a page appends hidden and shows in the same task is taken as a new selection, and the bar scrolls to it, by 2293 px in the probe.
- **Required property.** A row fails for each.

### Two comments are out of date: `reviewer-4`, tier C

- `useButtonGroupMembers` in `ButtonGroupCore.ts` says that a member _"reports the changes of its press"_. It now reports `hidden` and `disabled` too.
- `TabsCallbacks.update` in `TabsCore.ts` _"runs after each read of the items, and each change of a selection"_. It now also runs when a tab's `hidden` changes.
- **Required property.** The comments name what is reported.

### The plan's list of suppressions is one short: `reviewer-5`, on the plan

The plan lists eight places and calls a ninth a finding. The ninth, the tooltip's anchor, is right: `RD-207` property 5, as amended on 2026-12-23, allows it, and `RD-230` property 7 keeps RD-207's other exceptions. The code needs no change.

## The implementer's three points

- **Items in the host's own shadow tree.** An arrow moves between them, and so does the tab stop when a script moves focus. Without the event's path one row fails, and without the listeners at the root another does (`m2`, `m3`). `reviewer-1` is what is left. For slotted items, the move of the listeners from the host to its root changes nothing that I found.
- **The tab stop.** The check of the last item against the items is needed (`m5`). The set of the selected tabs is needed too: the simpler guard loses a scroll and the start of a motion (`x6`).
- **Nine suppressions.** See `reviewer-5`. Each states its reason.

## What a page sees

**His list is right.** I compared `main` and the unit with random sequences of actions on seven parents, the six with roving items and the sortable list, 280 in each engine ([probe](probes/unit-8-compare.browser.test.ts.txt), section 4). After two frames, 832 of the 840 give the same state. **Two more differences, neither a finding:**

- **`disabled` on a tab** no longer moves the tab stop off it at once. It moves at the next choice. `RD-230` states this in its limits, because a tab has no `disabled`, but the implementer's report doesn't list it.
- **A key that a script dispatches in the task that inserts an item** now reaches that item. A user's key can't come within that task.

The other two of the eight differ in the order of a handle's attributes alone. The probe reads settled states, so it doesn't show what differs within a task.

## The contract

| Property | Result |
| --- | --- |
| `RD-230` 1, the component gives the items | **Holds** |
| `RD-230` 2, the items at the moment of use | **Holds** (`m1`, `m5`) |
| `RD-230` 3, when the tab stop is chosen | **Holds** (`m4`, `m7`, `m10`), except `reviewer-1` |
| `RD-230` 4, `trackSlottedItems` | **Holds** (`m8`, `m9`). Its use in the search view has no row (`reviewer-3`) |
| `RD-230` 5, the former `tabindex` | **Holds** (`m6`) |
| `RD-230` 6, a child's reports | **Holds** for the 12 children (`x1` to `x5`) |
| `RD-230` 7 and `RD-207` 5, the exceptions | **Holds** |
| `RD-230` 8, a sortable item | **Holds** (`x9`, `x10`) |
| `RD-207` 2, no `hidden` in the manifest | **Holds** |

- **The rows that the plan owes are there,** and the `traits-baseline` snapshot changes for the 12 elements alone.
- **The size** of `complete` agrees with the implementer's. I didn't measure the other rows again, nor `main`.

## What ran

- **`verify` on `582f5c547`,** run [51811497325](https://github.com/ausginer/material-x/actions/runs/51811497325), passed. I read the affected files' pass in Firefox and WebKit from it, and the visual rows.
- **Chromium, unmutated:** 67 files of material-x, 3887 rows, and core's file, 187 rows. All passed.
- **Mutations repeated in the three engines:** `m1` to `m6`, `x1`, `x2`, `x5`, `x6` and `x9`, which are the implementer's, and mine, `m7` to `m10`, `x3`, `x4`, `x7`, `x8`, `x10` and `x11`. Each fails the same rows in each engine, except for the failure below, and the two of `reviewer-3` fail none.
- **One failure that I can't explain:** in Firefox, a row of `tabs-reduced-motion` about nested tabs failed once, in a run with `x8`. It passed in eight more runs, four of them with `x8`.
- **Mutations read from his record:** the manifest's plugin, and the suppression that names another rule.
- **Baselines:** the branch has no proposal, and the visual rows pass on the committed images, so there was nothing to inspect.
- **Not run:** the rest of the suite locally, which `verify` ran.
