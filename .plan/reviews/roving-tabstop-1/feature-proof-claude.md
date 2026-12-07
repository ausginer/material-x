# #595, a connected group's members apply their own tab stop: feature proof

**Files read at `aaeffc8f1`**, the head of `material-x/roving-tabstop-1` and of #595, from `origin`, detached in slot f. `origin/main` is one commit ahead (#579, `993d5cd51`), and the branch hasn't merged it.

Written by the reviewer on 2026-12-07.

**Governing records:** #574 r3, decisions at `aaeffc8f1`: [`repo:RD-144`](../../decisions/RD-144.md) with property 2 as amended on 2026-12-07, [`repo:RD-111`](../../decisions/RD-111.md) and [`repo:RD-125`](../../decisions/RD-125.md) property 5. Also the [plan](../../roving-tabstop-1/roving-tabstop-plan.md) with [_The ruling on the blocker_](../../roving-tabstop-1/roving-tabstop-plan.md#the-ruling-on-the-blocker-2026-12-07), the [report](../../roving-tabstop-1/roving-tabstop-report.md) and its [witnesses](../../roving-tabstop-1/checks/implementation-witnesses.txt).

**Verdict: findings.** The implementation meets #574's four properties and `RD-144`'s two in Chromium, Firefox and WebKit, by the rows, the mutations and three probes.

- **[`reviewer-1`](#reviewer-1), Tier B:** the JSDoc of `applyTabStop`, a public option of core, says the function isn't called for an element that stops being an item. Amended property 2 says it is called until the controller's next read, and it is, in each engine.
- **[`reviewer-2`](#reviewer-2), Tier C:** the rows that witness #574 property 2 read only the member that Tab enters. A mutation that leaves the group with several tab stops passes every affected row in each engine.

**`verify` passed on `aaeffc8f1`:** run [47790476341](https://github.com/ausginer/material-x/actions/runs/47790476341), every job. In its `firefox` and `webkit` jobs, core's `useRovingTabindex.browser.test.ts` and material-x's `button-group-leave`, `button-group`, `button-group-late-switch`, `slotted-content` and `parent-child` files pass ([readings](checks/unmutated.txt)).

## Findings

### reviewer-1

**Tier B. `applyTabStop`'s JSDoc says the function isn't called for an element that stops being an item, and `RD-144` property 2 as amended says, and the controller does, that it is called until the controller's next read of the slot.**

- **Current behavior.** `packages/core/src/controllers/useRovingTabindex.ts`, lines 76 to 82, the JSDoc of `RovingTabindexOptions.applyTabStop`: _"It isn't called for an element that stops being an item, which keeps what the function applied until the component undoes it."_ The amendment of 2026-12-07 changed property 2 to: _"Until that read, the element is an item of the controller's last read, and each choice of the tab stop calls the function for it,"_ and it names a `focusout` during a removal and _"a call of the returned function in the task of the leave"_. The report says that no source changed after the ruling, and the JSDoc is the text from before it.
- **Evidence.** [Probe A](probes/apply-after-leave.browser.test.ts.txt) ([output](checks/probes.txt)): with a host that gives `applyTabStop`, item `b` leaves without focus, by removal, a move or a change of its `slot` attribute. Then, in the same task, the returned function runs or another item is focused. In Chromium, Firefox and WebKit, all six cases call the function once for `b`, with `false`, in the leave's task, and never after the read. The architect's [reading](../../roving-tabstop-1/checks/removal-focusout.txt) adds Chromium's `focusout` during a focused item's removal.
- **Why it is a problem.** The option is part of `@ydinjs/core`'s public controller. Property 2 makes the component ignore a call for an element that it no longer counts among its items. The JSDoc tells an integrator that no such call comes. A component written to the JSDoc applies a tab stop to an element that has left, and the element keeps it: the defect that #574 repairs, now in the integrator's component. No program behavior of the package changes, and a correct integrator is misled, so the tier is B.
- **Required property.** The option's documentation says what `RD-144` property 2 says: when the calls for an element that stopped being an item end, and that the component ignores a call for an element that it no longer counts among its items.

### reviewer-2

**Tier C. The rows that witness #574 property 2 read only the member that Tab enters, so a group with more than one tab stop passes them.**

- **Current behavior.** #574 r3 property 2's witness: _"A row that reads a member's `tabIndex` or `tabindex` for the tab stop reads instead the member that Tab reaches from an element before the group."_ `button-group.browser.test.ts`'s `tabInto`, `slotted-content` and `button-group-late-switch` read that one member. Before the unit, the template and roving rows read every member's `tabIndex` (`['0', '-1', '-1']`), which also read that the other members weren't tab stops.
- **Evidence.** R2 removes the `updateTabStop()` call that `useButtonGroupMembers`'s `update` makes. That call is the plan's: _"A member that joins after the controller's read of the same `slotchange` then gets its tab stop."_ Under R2, in Chromium, Firefox and WebKit:
  - the affected files pass, 407 of 407 ([transcript](checks/mutations.txt));
  - [probe C](probes/guard.browser.test.ts.txt) ([output](checks/probes.txt)) reads every member's control. Three switches appended to a connected group are three tab stops (`x1=null x2=null x3=null`). A switch moved into a second group that isn't given the tab stop there is that group's second one (`B[b1=null b2=-1 a1=null]`). Unmutated, each group has exactly one.
- **Why it is a problem.** #574 property 2: _"The group has one tab stop among its members."_ Tab enters the group at the first tab stop either way, so the witness reads the same member with one tab stop or with several. Under R2, each member's control that has no `tabindex` is in the tab order. The unmutated tree is correct, so nothing that a consumer runs changes, and the tier is C. The rows read what the body's witness says, so the gap is in the witness's text, not in the implementer's rows.
- **Required property.** The witness of #574 property 2 fails when a connected group has more than one tab stop among its members, through a member's join after the group's connection and a member's move from another group.

## The design against the contract

- **`RD-144` property 1.** With `applyTabStop`, `RovingItems.setTabStop` calls it for each item of the last read, in slot order, and writes nothing. The default, `writeTabIndex`, keeps `RD-111` property 3's write. `mx-search-view` gives no function and keeps the write, as the plan rules.
- **`RD-144` property 2.** The controller makes no call that reports a leave. The group's `applyTabStop` calls a member's `setTabStop` only while `members`, its `useChildren` list, holds it. `useChildren`'s `release` runs the former parent's `update` before the join, so the former group's choice skips a member that another group now holds.
- **#574 property 1.** A switch's `leave` calls `setTabStop(true)`, which removes its control's `tabindex`, and nothing writes on the host. [Probe B](probes/move-between-groups.browser.test.ts.txt): a switch moved from one group to another, focused or not, leaves each group with exactly one member whose control has no `tabindex`, and its host has no `tabindex`, in each engine.
- **#574 properties 3 and 4.** The switch writes `tabindex` on its own `<button>` in its shadow tree, through the `GroupMember` accessor's `setTabStop`. #572's row observes no attribute write on the hosts through a press, a key, a value change, a `hidden` change and a slot change. It leaves out `checked`, which the switch reflects as its own state, and the page's `hidden`.

## Readings

In Chromium, after `aube install` and a build of core, the traits plugin and the assets plugin:

- **core,** `tests/controllers/useRovingTabindex.browser.test.ts`: 159 passed;
- **material-x,** `tests/button-group`, `tests/slotted-content`, `tests/parent-child`, `tests/parent-child-sequences`, `tests/button`, `tests/axe` and `tests/search`, in the browser and spec projects: 32 files, 1475 passed. The visual files don't run locally.

## Mutations

[Script](probes/mutate.py), [transcript](checks/mutations.txt). Each mutation runs alone, in Chromium, Firefox and WebKit, over core's file and over material-x's `tests/button-group`, `slotted-content` and `parent-child`.

**Repeated in the three engines.** Focus, Tab and slot timing are each mechanism's, so every mutation of the review runs in each engine.

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| M1: the group gives no `applyTabStop`, so the controller writes `tabIndex` (#574 properties 1 and 3) | 13 | 13 | 13 |
| M2: the controller writes `tabIndex` as well as calling the function (`RD-144` property 1) | core 1, material-x 13 | the same | the same |
| M3: at each read, the controller calls the function with `false` for each element of its last read that the read no longer finds (`RD-144` property 2) | core 3 | core 3 | core 3 |
| R1: the group's guard removed | 0 | 0 | 0 |
| R2: the group's `update` doesn't choose the tab stop again | 0 | 0 | 0 |
| R3: a switch's `leave` doesn't put its control back in the tab order (#574 property 1) | 3 | 3 | 3 |

The numbers are the rows that fail. Under M3, material-x's rows pass in each engine: the group's guard ignores the call for a switch that it no longer holds. M1 is the mechanism that the implementer's M1 removes, reached through the group, and it fails the same 13 rows. M2 fails one core row where the implementer's record has three: at the record's commit, the two other rows failed unmutated, before the ruling changed them.

**Read from the implementer's record:** none beyond M1 to M3, which are repeated above.

**R1 is equivalent in each order that the review found.** [Probe C](probes/guard.browser.test.ts.txt) moves a switch from group A to group B in one task, A's slot first or B's, with B's `value` naming the moved switch or not. Under R1, the moved switch's control gets one or two more `tabindex` writes than unmutated, each with the value that it ends with, and each group ends as unmutated, in each engine. The guard is `RD-144` property 2's _"the component ignores a call for an element that it no longer counts among its items"_, and #574 names no witness for it. **R2 survived**, which is [`reviewer-2`](#reviewer-2).

## Observations

- **`mx-search-view`'s items keep the controller's write.** A result item that the page takes out of the results keeps the `tabindex` that the view wrote. The plan rules it outside #574 and has the closing message raise it, and the report doesn't record that it was raised.
- **`canTakeTabStop` asserts `Member`** from a receiver's `setTabStop` alone. Only the switches give one, and they are `Checkable`, `Valuable` and `Disableable`, so no consumer can reach an item that isn't a `Member`. Nothing is reported.

## Scope

**Covered:** the delta `d7c9010ae..aaeffc8f1` in core's controller, the group, `ButtonCore.ts` and `SwitchCore.ts`; #574 r3's four properties and `RD-144`'s two, against the code, the rows, the mutations and three probes in the three engines; `RD-111`'s dated supersession; `verify` on the head.

**Not covered:** the sizes, which the report gives and which weren't measured again. `mx-search-view` beyond its rows, as the plan rules. #579 on `main`, which the branch hasn't merged.

## Routing

- **The implementer:** `reviewer-1`. The property is settled in `RD-144` property 2. Only the documentation is owed, and the review proposes no text.
- **The architect:** `reviewer-2`. #574's witness of property 2 is the contract's text, so changing it is the architect's call. Whether `reviewer-2` may outlive the branch is also the architect's.
- **The coordinator:** #595 isn't accepted at `aaeffc8f1`. A recheck follows the remediation.
