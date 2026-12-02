# A button taken out of a button group drops the group's disabled, colour, size and shape — report

**Input:** the [plan](button-group-leave-plan.md) at `c875c806f`, approved by the owner on 2026-12-02. **Governing record:** #413 at revision 2, with Amendments 1 and 2. It names no decision. **Implementation:** `6ed7aac6f`.

**Outcome: both required properties hold in Chromium.** A button moved from a group to `document.body` is disabled exactly when its own `disabled` is set. It has only the states of its own colour, size and shape, including when those equal the group's values.

## What changed

- **`packages/material-x/src/core/utils/useContext.ts`:** a connection that no provider answers gets the join delivery of a provider that has none of the attributes. Each attribute is delivered once, with the old and the new value both converted from `null`, and no subscription follows. A connection that a provider answers is delivered as before.
- **`packages/material-x/src/button/ButtonCore.ts`:**
  - The button keeps the group's current `color`, `size` and `shape` in `groupValues`, beside `isGroupDisabled`. A delivery replaces the kept value with its new value, because a join's old value is `null`.
  - One writer, `updateState`, sets the custom state of each of the three attributes from both sources. A source's change deletes its old state only when the other source doesn't name it.
  - The button's own attributes and the group's deliveries both go through the writer.
  - The JSDoc of `useButtonCore` says that the group is a second source of the four attributes.
- **`packages/material-x/tests/button-group/button-group-leave.browser.test.ts`:** #413's witnesses, 14 rows.
  - Property 1: a row per group element and per element. Each row moves the element from a group with `disabled` to `document.body`. It reads the `disabled` state and the target's treatment after the move, after its own `disabled` is set, and after its own `disabled` is removed.
  - Property 2: two rows per group element, each moving an `mx-button` out of a group with `color="tonal" size="large" shape="square"`. In the first row the button has no own values; in the second it has the same three own values. Each row reads the button's colour, size and shape states.

`useSwitchCore` gets the no-provider delivery for the group's `value` as `null` to `null`, which its effect ignores. So, as the owner confirmed, a switch keeps `checked` when it leaves a group.

## Readings, Chromium

| Check | Result | Transcript |
| --- | --- | --- |
| #413's rows | 14 of 14 pass | [`checks/witness-after.txt`](checks/witness-after.txt) |
| The helper reverted to `c875c806f` | 12 fail: the 10 property 1 rows read the state and the target as disabled after the move and after the own removal, and the 2 rows without own values read `tonal`, `large` and `square`. The 2 rows with own values equal to the group's pass, as #413 says they pass today | [`checks/mutation-helper-reverted.txt`](checks/mutation-helper-reverted.txt) |
| The group's delivery deletes the group's old state unconditionally | The 2 rows with own values equal to the group's fail and read no state. The other 12 pass | [`checks/mutation-unconditional-delete.txt`](checks/mutation-unconditional-delete.txt) |
| `tests/button` and `tests/button-group`, behavior and spec projects, the split button and the switch included | 537 of 537 pass, and no existing row changed | [`checks/after.txt`](checks/after.txt) |

`just fmt`, `just lint-fix`, `just fmt` and `just lint` pass for the three changed files, and `just typecheck` passes in `packages/material-x`.

## Size

`just size-reading` at `c875c806f` and at the implementation, Brotli bytes ([`checks/size-before.json`](checks/size-before.json), [`checks/size-after.json`](checks/size-after.json)). No material-x row has a limit.

| Row                                      | Before | After | Change |
| ---------------------------------------- | ------ | ----- | ------ |
| `material-x` `button/button`             | 4931   | 4996  | +65    |
| `material-x` `button/icon-button`        | 5194   | 5259  | +65    |
| `material-x` `button/link-button`        | 4877   | 4955  | +78    |
| `material-x` `button/switch-button`      | 5475   | 5541  | +66    |
| `material-x` `button/switch-icon-button` | 5882   | 5923  | +41    |
| `material-x` `button/split-button`       | 7735   | 7792  | +57    |
| `material-x` `text-field/text-field`     | 8565   | 8627  | +62    |
| `material-x` `complete`                  | 33176  | 33165 | −11    |

The cost is the kept group values and the writer. `text-field` imports `mx-icon-button`. The button group rows are the control: they import only the helper's types, and they don't move. In `complete`, the helper's shorter body and the shared writer compress better than the source that they replace.

## #413 revision 3, and the feature proof's `reviewer-2`

**Dated 2026-12-02 by the implementer,** on the [feature proof](reviews/feature-proof-claude.md) at `496d3aa16` and the plan's revision at `263cbb32c`, relayed by the coordinator. **Governing record:** #413 at revision 3, whose Amendment 3 adds properties 3 and 4. The rows and the JSDoc are in `db7852453`.

- **Property 3, the overlap inside a group:** a row per group element. It connects an `mx-button` whose own `color`, `size` and `shape` equal the group's, removes the group's three attributes, and reads the states. Then it sets the group's attributes again, removes the button's own three, and reads the states again. Both readings are `tonal`, `large` and `square`.
- **Property 4, the straight move:** a row per group element as the source. It connects an `mx-button` with no own values in that group, with `color="tonal"`, `size="large"` and `shape="square"`. Then it moves the button into the other group element, which has `color="outlined"` and no `size` or `shape`. Once the second group's values have reached the button, it reads `outlined` alone.
- **`reviewer-2`:** `useButtonCore`'s JSDoc no longer says that a button outside a group has only its own values. It says that each connection resolves the group, and that a group which answers replaces the earlier group's values when they reach the button. A connection that no group answers drops them. So a disconnected button, and a button moved into another group before that group's values arrive, keep the earlier group's values.
- **The test file's fixtures** now share `connectInGroup` and `connectGroup`, which the earlier rows' `connectAndLeave` uses. The earlier rows' steps are the same.

| Check, Chromium | Result | Transcript |
| --- | --- | --- |
| #413's rows | 18 of 18 pass | [`checks/mutations-r3.txt`](checks/mutations-r3.txt), and the suites below |
| The review's MG: the own attribute's change deletes its old state even when the group names it | The 2 property 3 rows fail. The other 16 pass | [`checks/mutations-r3.txt`](checks/mutations-r3.txt) |
| The review's MO: the group's delivery deletes the delivery's old value, not the kept one | The 2 property 4 rows fail, and so do property 2's 2 rows without own values. The other 14 pass | [`checks/mutations-r3.txt`](checks/mutations-r3.txt) |
| The base: both source files at `c875c806f` | 16 fail, the property 3 and 4 rows among them. Only property 2's 2 rows with own values equal to the group's pass, as #413 says | [`checks/mutations-r3.txt`](checks/mutations-r3.txt) |
| `tests/button` and `tests/button-group`, behaviour and spec projects | 541 of 541 pass | [`checks/after-r3.txt`](checks/after-r3.txt) |

The mutations ran with the review's script, adapted to run #413's file alone and to add the base: [`checks/mutate-413-r3.ts.txt`](checks/mutate-413-r3.ts.txt). `fmt`, `lint-fix`, `fmt` and `lint` are clean on the two changed files, and `typecheck` passes. The JSDoc change ships no bytes, so the size wasn't read again.

## Head and `verify`

The pull request carries no `record-baselines` label, because no visual row changes what it draws. `verify` 46867655648 passed on the merge of `ddcda9dd1` into `main`, in the three engines. The head after revision 3 and its `verify` run are named in the coordinator's closing message. Firefox and WebKit are read from that run.

## Not covered

Firefox and WebKit locally. A switch's `checked` on leave has no row: #413 doesn't require one, and the plan keeps it unchanged.
