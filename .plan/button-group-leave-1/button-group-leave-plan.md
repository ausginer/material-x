# A button taken out of a button group drops the group's disabled, colour, size and shape — plan

**Planned 2026-12-02 by the architect, on `material-x/button-group-leave-1`,** for #413, requested by the coordinator. Read at `origin/main` `76d414a5d`, after #412. The finding's body is the contract. This plan holds the readings, the design and the work list, and restates no property or witness. No decision is minted: the repair changes one internal helper of material-x and `useButtonCore`, and no public surface or package contract.

## Readings

All from the source at `76d414a5d`.

1. **Core's lookup already tells the consumer that no provider answered.** `useContext` in `packages/core/src/controllers/useContext.ts` runs its effect once for each connection, with the provider's value or with `undefined`, and its JSDoc says so. A parent that isn't one of the named `parents` runs the lookup synchronously on connect. So a button moved to `document.body` learns synchronously that no group answers.
2. **Material-x's helper drops that answer.** `useContext` in `packages/material-x/src/core/utils/useContext.ts` calls the effect only when `data` is defined. When a provider answers, it first gives the effect a join delivery: once for each attribute, with the old value converted from `null` and the new value converted from the provider's attribute. An attribute that the group doesn't have is delivered as `null` to `null` today.
3. **`useButtonCore` treats the group as a second source of `disabled` only.** `isGroupDisabled` keeps the group's last `disabled`, and `updateDisabled` writes the custom state and the target's treatment from the two sources (#412). For `color`, `size` and `shape`, the button's own attribute and the group's delivery both call `switchState` on the same custom states, with the old and new value that each source gives. Neither source knows the other's value.
4. **So a state that both sources name has two writers.** When the button's own `color` and the group's `color` are both `tonal`, either source's change from `tonal` deletes the `tonal` state that the other still names. A repair that deletes the group's states when the button leaves would delete the button's own state in that case. #413's property 2 rules that out, after Amendment 2.
5. **The group's join gives `null` as the old value, whatever the button had before.** A button moved straight from one group into another gets the second group's values with `null` as the old value, so `switchState` doesn't delete the first group's states.
6. **The other consumer of the helper is `useSwitchCore`,** for the group's `value`. Its effect sets `checked` when the new value is set, and clears `checked` when the old value was set and equal to the switch's `value`. A delivery from `null` to `null` does nothing.
7. **The five elements reach one code path.** `mx-button`, `mx-icon-button`, `mx-link-button`, and through `useSwitchCore` `mx-switch-button` and `mx-switch-icon-button`, call `useButtonCore`. `mx-link-button`'s treatment, from `useDisableableLinkable`, returns early when the disabled value doesn't change, so a repeated `false` costs nothing.
8. **`mx-split-button`'s parts are buttons in a `mx-connected-button-group` in its shadow root.** A disabled split button gives `disabled` to that group. When the split button moves, its parts disconnect and connect again, and the group is their named parent, so their lookup waits for `whenDefined` and the group's values come back in a microtask.

## Design

**Core's `useContext` doesn't change.** Its contract is right, and the fault is downstream of it.

**The helper treats a connection that no provider answers as a provider that has none of the attributes.** It gives the effect the same join delivery as for such a provider: once for each attribute, with the old value and the new value both converted from `null`, and no subscription after it. A connection that a provider answers is delivered as today. So the helper's effect learns at each connection what the group gives now, and `useSwitchCore` sees a delivery that it ignores: a switch's `checked` doesn't change when the switch leaves a group.

**In `useButtonCore`, the group is a second source of `color`, `size` and `shape`, as it is of `disabled`.** The button keeps the group's current value of each of the four. A delivery replaces it with the delivery's new value, whatever its old value says, because a join's old value is `null`. One writer for each of `color`, `size` and `shape` sets the host's custom states from the two sources: the state that the button's own value names and the state that the group's value names are present, and no other state of that attribute's values is. A source's change deletes the state that the source named only when the other source doesn't name it. `disabled` keeps its one writer, and the no-provider delivery sets the group's `disabled` to `false`.

**When the group's values are dropped:** at the first connection whose lookup no group answers. For a move to a parent that isn't a group, that is synchronous on connect. A button that is only disconnected keeps the group's values until it connects again. A button reordered in its group, or a split button moved, keeps them with no gap, because its next connection's lookup is answered by the same group. A button moved straight into another group has the first group's values until the second group's join replaces them.

The writer also ends the overlap of reading 4 while the button is in a group: a group's change no longer deletes a state that the button's own attribute names, and the reverse. #413's property 3 guards it, and its property 4 the straight move into another group, both since revision 3 (_Revisions_).

## Rejected

- **Changing core's `useContext`.** It already runs the effect with `undefined` when no provider answers, and its JSDoc documents it. The helper discards that call.
- **The helper delivering each attribute's last value to `null` when the group's connection ends,** at the disconnect or at the next connection. `useSwitchCore` reads that as the group's `value` being removed, and unchecks the switch that the group selected. Whether a switch keeps `checked` when it leaves a group is a behaviour that #413 doesn't cover, and this repair keeps it as it is.
- **Dropping the group's values when the button disconnects,** in `useButtonCore` or in the helper's cleanup. It needs no change to the helper, but a button reordered in a disabled group, and the parts of a disabled split button that is moved, would read enabled until the group's join, a microtask later, because the group is their named parent.
- **Dropping the group's values when the parent isn't a group element.** A group answers a button that it contains at any depth, and only the lookup tells whether one answers.
- **Deleting the group's states on leave, with the two writers kept.** It deletes a state that the button's own attribute names when the two values are equal, which property 2 rules out.

## Not in scope

- A switch button's `checked` when it leaves a group. The design leaves it as it is.
- A button moved into a group element that isn't defined yet. Core doesn't run the effect while the parent's name is undefined, so the button keeps the previous group's values until that definition.
- `mx-split-button`'s parts, whose group doesn't leave the split button. They take the same code path and owe no row.

## Work list

1. The helper's no-provider delivery, in `packages/material-x/src/core/utils/useContext.ts`, with a short internal comment that states it.
2. In `packages/material-x/src/button/ButtonCore.ts`, the group's values of `color`, `size` and `shape` kept beside its `disabled`, and one writer for each of the three. The JSDoc of `useButtonCore` says that the group is a second source of the four attributes.
3. #413's witnesses, under `packages/material-x/tests/button-group/`, in a new file or in `button-group-disabled.browser.test.ts`, as the implementer chooses. The rows' titles name #413.
4. A note on the unit in this directory, and `Closes #413` in the pull request.

## Checks

- #413's rows in Chromium. Each property's rows fail with the helper's change reverted. Property 2's row for own values equal to the group's fails with a writer that deletes the group's states unconditionally. Both mutations' readings are committed in this directory.
- The existing button, button-group, split-button and switch rows pass unedited.
- Format, lint and typecheck of the changed files, and the package's size reading, committed in this directory.
- No visual row changes what it draws, so the pull request has no `record-baselines` label.

## Revisions

- **2026-12-02** — written.
- **2026-12-02, on #422's feature proof,** `reviewer-1`, relayed by the coordinator: #413 is amended to revision 3 with properties 3 and 4, the overlap inside a group and the straight move from one group into the other, each with its rows. The implementer adds the rows to #413's file under work list item 3. Until then, _Design_ said of the overlap: _"#413 owes no row for it."_
