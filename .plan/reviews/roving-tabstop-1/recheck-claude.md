# #595, a connected group's tab stop in its members (#574 r4): recheck

**Files read at `4254a2f0f`**, the head of `material-x/roving-tabstop-1` and of #595, detached in slot e. **Diff reviewed:** `27e3aa4ac..4254a2f0f`, three commits:

- `3e52af821`: `applyTabStop`'s JSDoc.
- `d6036a483`: the architect's ruling on `reviewer-2` in the plan.
- `4254a2f0f`: two rows in `button-group.browser.test.ts`, the report's _After the feature proof_, and the implementer's R2 script and transcript.

Written by the reviewer on 2026-12-07, in place of the feature proof's author.

**Governing records:**

- The [feature proof](feature-proof-claude.md)'s `reviewer-1` (tier B) and `reviewer-2` (tier C).
- [#574](https://github.com/ausginer/material-x/issues/574) r4, read with `.scripts/finding.ts`, with its Amendment 4.
- Decisions at `d6036a483`: [`repo:RD-144`](../../decisions/RD-144.md) property 2 as amended on 2026-12-07.
- The plan's [_The ruling on `reviewer-2`_](../../roving-tabstop-1/roving-tabstop-plan.md#the-ruling-on-reviewer-2-2026-12-07).

**Verdict: `reviewer-1` and `reviewer-2` are resolved, in the three engines, and nothing else is broken. I accept the unit at `4254a2f0f`.** `verify` run [47795585553](https://github.com/ausginer/material-x/actions/runs/47795585553) passed on `4254a2f0f`. Its `firefox` and `webkit` jobs passed `button-group.browser.test.ts` (37 tests) and core's `useRovingTabindex.browser.test.ts` (159 tests), and its `chromium` job passed too.

## Readings

1. **`reviewer-1`.** `RovingTabindexOptions.applyTabStop`'s JSDoc (`packages/core/src/controllers/useRovingTabindex.ts`, lines 77 to 90) now says each part of `RD-144` property 2 as amended:
   - **When the calls end.** An element that stops being an item, by its removal, its move or a change of its `slot` attribute, is still an item until the controller's next read of the slot. A choice before that read calls the function for it.
   - **Which calls those are.** The `focusout` during a focused item's removal, and a call of the returned function in the same task. These are the property's two examples. _"The returned function"_ is the one that the function's `@returns` names (line 301).
   - **What the controller doesn't do.** No call tells the function that the element left.
   - **The component's part.** It undoes what it applied, and it ignores a call for an element that it no longer counts among its items.

   The sentence that the finding quoted, _"It isn't called for an element that stops being an item"_, is gone. Only the comment changed, and core's controller rows pass: 159 of 159, in Chromium.

2. **`reviewer-2`, the rows.** _mx-connected-button-group with one tab stop_ (line 394) reads the member that Shift+Tab reaches from an element after the group (`shiftTabInto`, line 55), then the member that Tab reaches from an element before it. It expects the group's first member both times.
   - **The first row** reads after two switches join a connected group that is already connected.
   - **The second row** reads after a switch that isn't the destination group's tab stop moves in from another connected group.
   - These are the two cases that Amendment 4 names. The rows read the tab order through focus, and no member's shadow tree.
3. **`reviewer-2`, under R2,** which removes the `updateTabStop()` call in the group's `update` ([transcript](checks/recheck.txt)):
   - Both rows fail in Chromium, Firefox and WebKit, and no other row of the file fails.
   - In Chromium and WebKit, a log added to the rows shows why. Shift+Tab reaches the last tab stop: _four_ after the join, _a1_ after the move. That member's control has no `tabindex` in either case.
   - So each row fails because the group has a second tab stop. That is the required property: _"The witness of #574 property 2 fails when a connected group has more than one tab stop among its members, through a member's join after the group's connection and a member's move from another group."_
   - Tab then reaches the same member, because focus gave it the tab stop. The report says so, and explains why Shift+Tab reads first.
4. **Unmutated, in Chromium:**
   - Core's `useRovingTabindex.browser.test.ts`: 159 passed.
   - material-x's `tests/button-group`, `tests/button`, `slotted-content`, `parent-child` and `parent-child-sequences`: 1126 passed.
   - `eslint` passes on both changed source and test files. `oxfmt --check` passes on them and on the plan and the report. material-x's `just typecheck` passes.
5. **The rest of the remediation.**
   - `createSwitch` is taken out of `createConnected` with no change of behavior, and the existing rows that use it pass.
   - The ruling and the report's new section agree with the rows and with Amendment 4.
   - No production code changed after the feature proof, so its readings of `RD-144` property 1 and #574 properties 1, 3 and 4 stand.

## Findings

None. The feature proof's two findings are closed on this branch, and the recheck finds no new one.

## Mutations

[Script](probes/recheck.py), [transcript](checks/recheck.txt). Each run was made one engine at a time, from a clean tree, and the tree was clean afterwards.

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| **R2:** the group's `update` doesn't choose the tab stop again | both new rows fail | both new rows fail | both new rows fail |

R2 is repeated in the three engines. It is the mutation that survived in the feature proof, and its mechanism is Tab order. The implementer's own run of R2 in Chromium agrees ([transcript](../../roving-tabstop-1/checks/reviewer-2-mutations.txt)). The feature proof's other mutations aren't repeated: the remediation changes no code that they mutate.

## Scope

**Covered:**

- the diff `27e3aa4ac..4254a2f0f`;
- `reviewer-1` against `RD-144` property 2 at `d6036a483`;
- `reviewer-2` against #574 r4's property 2 witness and the ruling;
- R2 in the three engines;
- the affected files unmutated, in Chromium;
- format, lint and typecheck;
- `verify` on the head.

**Not covered:**

- The feature proof's other readings and mutations, which the remediation doesn't touch.
- `core/roving-undo-1` (#594), stacked on this branch, which the ruling says takes the rows when it merges this branch again.
- Safari on macOS.

## For the coordinator

Both findings are closed on this branch. Nothing is routed.
