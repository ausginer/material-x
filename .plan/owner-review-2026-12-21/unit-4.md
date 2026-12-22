# Unit 4: `ChildContext`, implemented

**By the implementer, 2026-12-22, on `material-x/child-context-1`,** from unit 2's branch at `4ffe214fe` with unit 3's `5747185a7` merged. It implements [`repo:RD-204`](../decisions/RD-204.md) as the [plan](owner-review-plan.md#unit-4-childcontext) gives it. Its pull request is #961.

## What changed

- **`core/utils/useChildContext.ts`** is the child's side of the protocol, and `useChildren.ts` the parent's. The Explainer's prototype is the starting design.
- **Every link moved:** `groupContext` for the button groups and the toolbars, `chipContext`, `listItemContext`, `navigationContext`, `optionContext`, `tabContext`, `linkTabContext` and `panelContext`.
- **The squeeze is two values,** `pressedBefore` and `pressedAfter`. The member moves its own springs, and `nativeElements.ts` goes.
- **`ydin/host-first` is on** in `core`'s and `material-x`'s source, with no exception. The three parameters of core that were named `element` are `host`.

## Where it differs from the prototype

- **Names:** a child's functions are `handlers`, a link's declared values are read by `accepts(name)`, and a parent asks a child by `actionsOf(child)`.
- **The look of a button** has no hook for each attribute, which would add three controllers to each button.
- **The select keeps its structure.** The prototype's hooks are unit 6's.

## What a page can see

- An item that leaves a sortable list during a drag has no drag state, and has it again after its return (property 9).
- **Beyond the plan:** a button that joins a standard group while it is pressed narrows its neighbours. Before, only a press that started in the group did. The group now asks each member whether it is pressed. A press ends when its button disconnects, so a button that is moved into a group is never pressed when it joins. Two cases are left: a group that is defined while a button in it is held, which the [feature proof](../reviews/owner-review-2026-12-21/feature-proof-unit-4-claude.md) found, and a held button that a change of its `slot` attribute takes out of the group and back.

## Size

`complete` goes from 56,610 to 56,383 B, 227 less. The prototype's went down by 33. The [readings](checks/unit-4-size.txt) have every row that differs.

| Alone             | The prototype              | Unit 4      |
| ----------------- | -------------------------- | ----------- |
| an option         | +113                       | +121        |
| a navigation item | +133                       | +96         |
| a tab panel       | +148                       | +131        |
| `mx-select`       | +269, 62 of them its hooks | +154        |
| the buttons       | −37 to +41                 | +44 to +104 |

The buttons now hold the squeeze, which the prototype left in the group: `mx-button-group` alone is 1052 B smaller. `mx-text-field` grows by 82 B because it includes the icon button.

## Verification

- **Chromium, the behaviour and spec rows, and the node rows, of material-x:** 10104 rows passing, 23 skipped and one failing, which is the row below. The row of m14 came after that run, and its file passes, 43 rows.
- **Firefox:** `press.spec` and `button-group`, which hold #728's rows, 112 rows passing.
- **Node:** `oxlint-plugin`'s 32 rows, two of them new, for the scope of `host-first`. **Core:** the 297 rows of `tests/controllers`.
- **Mutations:** fifteen ([readings](checks/unit-4-mutations.txt)). Fourteen failed a row at once. The fifteenth, a connected group that takes every button, survived, and a new row catches it.
- The root `just lint`, `just typecheck` and `just fmt-check` exit 0.
- `parent-child.node.test.ts` leaves out the paths of modules, because `useChildContext.js` in an import is no name that a consumer can import.
- Not run locally: WebKit, the rest of Firefox, the visual rows and the documentation site, which CI runs. No baseline changes are expected.

## After the feature proof

The [proof](../reviews/owner-review-2026-12-21/feature-proof-unit-4-claude.md) at `b8c4c936d` found two things, both repaired.

- **`reviewer-1`:** a row for each side of the squeeze when the neighbour leaves the group, and a row for a button that joins while it is pressed. Each fails for its own mutation, the last three of the [readings](checks/unit-4-mutations.txt). The button group's file passes in Chromium, 45 rows.
- **`reviewer-2`:** `button-group/spec-consistency.md` names `groupContext`.

## After the merge of main

`main` at `6a73c437c` holds units 1 to 3, and the unit's diff against it is the same as against their last heads. The one conflict was the status sentence of [`RD-136`](../decisions/RD-136.md), which names #932 and #933. No code of `main` needed a change. On the merge, material-x's behaviour, spec and node rows pass in Chromium, 10308 passing and 23 skipped, with core's controllers, the lint plugin's rows and the root `just lint`, `just typecheck` and `just fmt-check`. The sizes above are from before the merge.

## A row that fails at times, before this unit too

In `tabs-reduced-motion.browser.test.ts`, _secondary tabs in a primary tab’s panel, during the motion_ fails in some runs: 2 of 24 on the source before this unit, and 1 of 8 on this unit's ([readings](checks/unit-4-tabs-flake.txt)). It isn't changed here.
