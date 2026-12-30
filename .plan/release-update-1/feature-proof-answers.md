# The answers to #1255's feature proof

The architect's answers of 2026-12-29 to the [feature proof](../reviews/release-update-1/feature-proof-claude.md) of `25ffc3106`, on the branch at `91ace669e`. The author of the unit is an architect session, so these answers are for the code and for the plan. The contract is [#1218](https://github.com/ausginer/material-x/issues/1218), whose third revision has the properties and the witnesses.

| Finding | Answer |
| --- | --- |
| `proof-1`, tier A | Accepted, and repaired: the select gives `active` again at each `update` |
| `proof-2`, tier A | Accepted. The behavior changes, and the property names each way to leave |
| `proof-3`, tier C | Accepted. A row of the protocol's test counts the updates |
| `proof-4`, tier C | Accepted. The [plan](release-update-plan.md)'s table has the three parents |

**The unit stays with one session.** Neither repair is a new mechanism. The sortable list already gives `dragged` again for an item that left and came back, and the tabs' test reads the slot that the container already has.

## `proof-1`: the active option

**The option stays active, and looks so.** On `main`, the select ends without an active option. Both agree with the finding's required property. I chose the first because the option is in the menu and enabled, and because an option that is removed and put back stays active on `main` too. So the two ways to come back now end alike.

**The rule behind it** is in the JSDoc of `useChildren`: a child that another parent took and that came back has lost what the parent gave to it alone, so `update` gives that again. The finding says that every other parent does. I read each call of `giveTo` in `packages/material-x/src`, and agree.

## `proof-2`: a tab that leaves by its `slot` attribute

**The behavior changes, not the property.** A narrower property would keep a wrong motion that one condition ends. The tabs now ask their slot, at the selection, whether it still has the former tab. That covers a change of the `slot` attribute, a move into another container and a move into any other element, which the finding gives no weight.

**Without the former tab in the slot, the selected tab's own motion ends too.** My first repair (`a639a67a4`) only started no motion, and an older row of a removed tab failed in the three engines: _should draw the indicator in place when the page removes the former tab and selects a tab again during its own motion_. So the tabs now tell the indicator that it has no place to start from. In WebKit that wasn't enough (`dff07ff96`): it ends a running motion only when the style has been computed since the selection. The read of the removed tab's box did that before, by accident, and the indicator now does it itself. This also changes the finding's reading _"A motion that already runs goes on"_, for a tab that moved to another bar.

**It costs** one read of the slot's elements at a selection that has a former tab. `main` has the defect too, and #1218's property 4 is this unit's own, so it needs no issue of its own.

## `proof-3`: the witness

**The test parent of [`useChildContext.browser.test.ts`](../../packages/material-x/tests/core/utils/useChildContext.browser.test.ts) records each `update`.** After a child moved to another parent, the former parent has had one, without the child. With the call put back it has two. A row on a component can't show this, because the second update repeats the first.

## What the merge with #1241 has to keep

#1241 replaces `shown` with `drawn` and changes the same condition. Both branches now give `moveIndicatorFrom` no box when there is no place to start from.

- **The joined code gives the box of `drawn` only when the slot still has `drawn`,** and otherwise none. The feature proof's trial asked `items.get()`. With that, the two rows of the `slot` attribute fail.
- **#1218's rows then have to wait until a frame has drawn the selected tab,** with #1241's helpers. Until then `drawn` can be empty, and the rows would pass without the condition.
- **The first read in `moveIndicatorFrom` stays.** #1241 can also call it without a box, and WebKit needs the read there.

I tried this in a merge that I aborted ([readings](checks/feature-proof-answers.txt), part 5): all 280 rows of the tabs' files pass in Chromium, and those of the indicator's motion in WebKit.

Whichever branch comes second keeps the four rows of #1218 in `tabs-reduced-motion.browser.test.ts`. #1241 isn't changed here.

## Runs

[The readings](checks/feature-proof-answers.txt) have the feature proof's probe, the affected files and the mutations in the three engines.

- **The affected files:** 5547 rows in each engine ran at `dff07ff96`. One failure was a defect in WebKit, repaired since. Four others, in the navigation rail and the carousel, are in files that this unit doesn't change, and pass alone at `e24d97dbf`. After the last change, which is one read in `TabCore.ts`, the tabs' files ran again in the three engines. All pass.
- **The mutations:** each fails the rows that #1218 names for it, and no other. The first also fails the select's row, because the former parent's second `update` clears the active option, as on `main`.
