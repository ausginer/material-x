# Unit 8: the observers of the light DOM, implemented

**By the implementer, 2026-12-25, on `core/roving-children-1`,** from `main` at `42c8d6a58`. It implements [`repo:RD-230`](../decisions/RD-230.md) and the rest of [`repo:RD-207`](../decisions/RD-207.md), as the [plan](unit-8-plan.md) gives them.

## What changed

- **`useRovingTabindex(host, getItems, options)`** takes its items from the component. The options `slot`, `isItem` and `nested` are gone.
- **`trackSlottedItems`** in `@ydinjs/core/utils/slottedItems.js` finds the items of a slot. The search view uses it, and its ArrowDown from the field takes the first result from the same items in place of a second search of the slot.
- **The four parents** give their children as the items: the toolbars, the chip set, the tabs containers and the connected group.
- **The twelve children** report `hidden`, and the buttons and the chips `disabled` too.
- **A sortable item** runs its semantics again after a change of its `disabled`.
- **`ydin/no-mutation-observer`** is on in both packages.

Unit 7 had moved the hooks that the plan names, and nothing else on `main` changed what the plan reads.

## Where the plan didn't hold

- **Items in the host's own shadow tree need more than the prototype has.** The plan owes a row in which an arrow moves between them. At the host, the target of their key is the host, and focus that moves between them fires nothing there. So the controller finds a key's item in the event's path, and hears `focusin` and `focusout` at the host's shadow root. An event of a slotted item passes through that root too.
- **An item that left could still be chosen.** The prototype's choice took the item that focus was in last without a check that it is still one. When it had left in the same task, no item was the tab stop until the next choice. The controller now checks it against the items.
- **The prototype's guard on a tab's report covers only the tab that was drawn last.** A page can select a new tab, hide the former one and then deselect it. The former tab's report of `hidden` was then a new selection, and the next indicator didn't move from the right place. The container now knows of each tab whether it was selected at its last look.
- **The lint rule has nine suppressions, not eight.** The ninth is `useTooltipBehavior.ts`'s observer of the anchor, which #991 added after the plan and [`repo:RD-207`](../decisions/RD-207.md)'s amendment of 2026-12-23 allows.
- **Three more of core's rows wait for a microtask,** because they would pass without the choice that they are about.

## What a page can see

- **A user of `@ydinjs/core`** sees the new second argument, the new entry, and a tab stop that moves in a microtask after the component asks.
- **A user of the components** sees almost nothing:
  - A new `value` of a connected group moves its tab stop in a microtask, where it did so at once.
  - A connected group's outer corners, and a sortable item's semantics, follow `hidden` and `disabled` at once, where they waited for a microtask.
  - Another value of `selected` on a tab that is already selected no longer scrolls the bar to it.
  - `hidden` is in the `observedAttributes` of the twelve children.

## Size

The toolbars, the chip set, the connected group and the tabs containers are 244 to 335 B smaller, and the split button is 273 B smaller. `complete` goes from 57,396 to 57,425 B, 29 more. The [readings](checks/unit-8.txt) have every row that differs.

## Verification

Core's suite and material-x's behaviour, spec and node rows pass in Chromium, and the affected files pass in Firefox and WebKit too. The plan's four mutations and eight more each fail a row. The [readings](checks/unit-8.txt) have both. No appearance changes, so no baseline changes. The plan asks for a feature proof.
