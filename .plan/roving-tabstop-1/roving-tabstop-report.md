# A connected group's members apply their own tab stop: the report

**Implemented by the implementer, on `material-x/roving-tabstop-1`,** from `45b6b1bb1` merged with `origin/main` at `065796092`, on the coordinator's task: #574 r2, decisions at `45b6b1bb1`, and the [plan](roving-tabstop-plan.md). The witnesses and mutations are in [`checks/implementation-witnesses.txt`](checks/implementation-witnesses.txt).

**Status: implemented, on #574 r3, decisions at `7d0d9e52e`.** The unit first stopped at the plan's stopping boundary ([_The blocker_](#the-blocker)). The architect's [ruling](roving-tabstop-plan.md#the-ruling-on-the-blocker-2026-12-07) amended `RD-144` property 2 and its witness, and left the controller and the group as they are. The two core rows changed to the new witness ([_After the ruling_](#after-the-ruling-2026-12-07)). `RD-144`'s status sentence names the pull request.

## What changed

The design is the plan's, with no departure.

- **Core.** `RovingTabindexOptions` has `applyTabStop`. `RovingItems.setTabStop` calls it for each item of the last read, and the default writes `tabIndex` as before. The JSDoc of `useRovingTabindex` says that the write is the default.
- **The member.** `GroupMember` has an optional `setTabStop`. `useButtonBehavior` takes it as a sixth argument, registers it, and its `leave` calls it with `true`, the state of a button outside a group. Only `useSwitchBehavior` gives it: it sets the switch's `<button>` `tabindex="-1"` when the switch isn't the tab stop, and removes it when it is. Nothing writes on the host.
- **The group.** `isItem` accepts an element whose receiver has `setTabStop`, in place of `isMember`. `applyTabStop` calls a member's `setTabStop` only while the group holds it. `useButtonGroupMembers`'s `update` calls the controller's returned function after `markEnds`.
- **`mx-search-view`** doesn't change, as the plan rules. Its rows pass.

**The guard.** No row, story or page puts an element without a receiver in a connected group: the tests' connected groups hold `mx-switch-button`, `mx-switch-icon-button`, and in `mx-split-button` and the `late-` rows `mx-button` and `mx-icon-button`, which weren't items before either.

## Rows

- **Reading 4's rows** read the member that Tab reaches from an element before the group, as the body's property 2 says. A shared `tabInto` in `button-group.browser.test.ts` serves the template, roving and selection rows. `slotted-content` reads the value of the button that Tab reaches, and `button-group-late-switch` the switch that Tab reaches before its arrow key.
- **#572's row** in `parent-child.browser.test.ts` no longer leaves `tabindex` out. It adds a key that moves the tab stop and a change of the group's `value` to the press, the `hidden` change and the slot change. It leaves out `checked`, which a switch reflects from its group's `value` as its own state, and the page's `hidden`.
- **The body's property 1**, in `button-group-leave.browser.test.ts`: per way of leaving, by removal, by a move and by a change of its `slot` attribute, a switch that was the tab stop or another member has the `tabindex` that it had before it joined, none or the page's `0`, and Tab reaches it. That's 18 rows.
- **`RD-144` property 1**, in core's `useRovingTabindex.browser.test.ts`: no attribute write on the items through a key, a change of the current item and a slot change. Also, the function is called for each item, in slot order, with whether it is the tab stop, through each of the three.
- **`RD-144` property 2**, in core: no call for an element from the controller's first read of the slot after it stops being an item, by removal, by a move and by a change of its `slot` attribute, through that read, a change of the current item and focus on another item. The item is focused before it leaves, and the calls during the leave aren't counted.

**Mutations, in Chromium.** M1: with the member and the group as at the merge, the controller writes `tabIndex`. #572's row and 12 of the 18 leave rows fail. The 6 that pass are the 3 tab stop rows with the page's `0`, which the controller also wrote, and the 3 Tab rows of the tab stop. M2: the controller writes `tabIndex` as well as calling the function. Core's no-write row fails, and so do the same 13 material-x rows.

## The blocker

_As the unit stopped at `ea6f0cedf`. The ruling settles it, below._

**`RD-144` property 2's row fails for removal and for a move, in Chromium.** Removing or moving a focused item fires `focusout` during the removal, before `slotchange`. The controller's `focusout` handler chooses the tab stop over the items of its last read, which still hold the removed item. That item is the item that focus was in last, and its `canTakeFocus` is true out of the tree, so the function is called with it as the tab stop and with every other item as not. The `slotchange` read then chooses again without it. A change of the `slot` attribute passes: the unassigned item loses focus only after the read. Firefox and WebKit weren't run.

**In the group,** the call reaches `setTabStop(true)` on the removed switch, which the group still holds, and `setTabStop(false)` on the others. `useChildren`'s read then runs the switch's `leave`, which also removes its `tabindex`, and the group chooses again. So the switch ends as #574's property 1 says, and the group has no tab stop between the removal and the `slotchange` microtask. With the default write, the same path writes `tabIndex` 0 on the removed item, as before this unit.

**Why it is the architect's.** The plan says that nothing else in the controller changes, and `RD-144` property 2 says that the controller tells the function nothing about an element that stops being an item by its removal. Each repair below changes the controller or the property:

- the controller's tab stop leaves out an item that is no longer assigned to its slot, or, with `nested`, under an assigned element. That's a check per item at each choice;
- `focusout` reads the slot again when its target item is no longer assigned;
- `RD-144` property 2 holds from the controller's next read of the slot, and the component's leave undoes what the function applied in between, as the group's does.

## After the ruling, 2026-12-07

- **The rows.** The two failing rows and the slot change's row count the calls from the controller's first read of the slot after the leave: the row clears its record right after the leave, before `slotchange`, so a call from a `focusout` inside the removal isn't counted. They then read the calls through that read, a change of the current item and focus on another item. They pass in Chromium.
- **The mutation** M3: the controller calls the function, with `false`, for each element of its last read that a read no longer finds, at that read. It fails the three rows ([witnesses](checks/implementation-witnesses.txt)).
- **No source changed.** The controller and the group are as at `ea6f0cedf`, as the ruling says.

## After the feature proof, 2026-12-07

- **[`reviewer-1`](../reviews/roving-tabstop-1/feature-proof-claude.md#reviewer-1).** `applyTabStop`'s JSDoc says what `RD-144` property 2 says as amended: an element that stops being an item is still an item until the controller's next read of the slot, and a choice before that read calls the function for it. No call tells the function that the element left, and the component ignores a call for an element that it no longer counts among its items. Only the comment changed. Format, lint and core's typecheck pass on it.
- **[`reviewer-2`](../reviews/roving-tabstop-1/feature-proof-claude.md#reviewer-2),** on [the ruling](roving-tabstop-plan.md#the-ruling-on-reviewer-2-2026-12-07) and #574's Amendment 4. In `button-group.browser.test.ts`, two rows read the member that Shift+Tab reaches from an element after the group, and then the member that Tab reaches from an element before it, and expect the group's first member both times. The first row reads after two switches join a group that is already connected. The second reads after a switch that isn't the group's current one moves in from another group. Shift+Tab is read first because focus entering a member gives that member the tab stop and takes it from every other member. With Tab read first, R2's extra tab stops are gone before Shift+Tab is read, and R2 passes both rows. No production code changed.
- **The mutation R2,** which removes the `updateTabStop()` call in the group's `update`, fails both rows in Chromium, and the unmutated tree passes 409 of 409 ([transcript](checks/reviewer-2-mutations.txt), [script](probes/reviewer-2-mutate.py)). Under R2, the switches that join have no `tabindex` on their controls, and neither does the switch that moves in, so each of them is a tab stop. The rows ran only in Chromium, which shows the property. CI's `firefox` and `webkit` jobs run them in the other engines.

## Size

Brotli, in bytes, before at `147b3b080` and after. material-x's entries are from its size bench. Core's bench has no row for the module, so its figures are the published file and, for the code alone, `esbuild --minify` of the source.

| Entry | Before | After | Change |
| --- | --- | --- | --- |
| `@ydinjs/core/controllers/useRovingTabindex.js`, published file | 2735 | 2810 | +75 |
| the same, minified | 1303 | 1325 | +22 (1.7%) |
| `button/switch-button` | 6015 | 6039 | +24 |
| `button/switch-icon-button` | 6428 | 6459 | +31 |
| `button/split-button` | 9011 | 8978 | −33 |
| `button-group/connected-button-group` | 5227 | 5195 | −32 |

The controller grows by more than 1%: the option's default function, the constructor's parameter and the call. The published file grows by more than that because it keeps the option's JSDoc. The group shrinks because `canTakeTabStop` replaces four `instanceof` checks and their trait imports.

## Verification

In Chromium: the rows above, with `tests/search`, `tests/button` and `tests/axe` in material-x's browser project, and the button and button-group spec rows. `fmt`, `lint-fix`, `fmt` and `lint` pass on every changed TypeScript file, and `just typecheck` passes in core, rebuilt, and in material-x. Firefox and WebKit are CI's `verify`'s, on the pull request.
