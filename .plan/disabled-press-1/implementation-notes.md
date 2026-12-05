# A press on a disabled button or link — implementation notes

**Written 2026-12-05 by the implementer, on `material-x/disabled-press-1`,** for #166 r1 and #167 r1, against [the plan](disabled-press-plan.md) at `cbb9ae9f5`. **Stopped at the plan's stopping boundary:** five existing rows fail other than #404's `tabindex` rows ([below](#the-stop)). The pull request isn't open. The implementation is committed on the branch so that the architect can read it.

## What changed

- **DP-D1:** `src/button/styles/default/disabled.styles.css` loses `pointer-events: none`.
- **DP-D2:** a hover or press rule of the button family carries `:where(:not(:state(disabled)))`, which leaves its specificity as it is:
  - `createScopedDeclarationRenderer` in `src/button/styles/utils.ts`, through `pointerStateGuard`, for the `hovered` and `pressed` paths. This covers every button sheet, the switch sheets and the size sheet.
  - the icon button's width renderer in `src/button/styles/icon/tokens.ts`;
  - the split button's pressed part rule in `split/tokens.ts`, and the `:active` rules on its parts and its chevron in `split/main.styles.css`;
  - **not named in DP-D2:** the button groups' `::slotted(:active)` rules, in `button-group/styles/utils.ts` and both groups' `main.styles.css`. The connected group's rule changes a pressed member's inner corners, so it reaches #167 property 2's radius. The standard group's rule widens a pressed member. `BUTTON_STATE_MAP` doesn't change, so `mx-fab`'s sheets don't change (DP-D5).
- **DP-D3:** the ripple's sheet hides it on `:host(:state(disabled))` as on `:host([disabled])`, and `isHostDisabled` reads the `disabled` custom state as well as the attribute. Only `useButtonCore` and `useInteractiveListItemCore` write that state.
- **DP-D4:** `useDisableableLinkable` removes the disabled anchor's `tabindex` and no longer sets `tabIndex = -1`. Its remark says so.

## Rows

- `tests/support/disabled-press.ts`: `describeDisabledPress` (#167 properties 1 and 2) and `describeDisabledLinkFocus` (#166 properties 1 and 2), with a listener on a wrapper `<div>` after a focused `<button>`.
- `tests/button/button-disabled-press.browser.test.ts`: `mx-button`, `mx-link-button`, `mx-icon-button`, `mx-switch-button` and `mx-switch-icon-button`, each by its own `disabled`, in a disabled `mx-button-group` and in a disabled `mx-connected-button-group`; `mx-split-button` pressed at each part; #166's rows for `mx-link-button` from the three sources.
- `tests/fab/fab-disabled-press.browser.test.ts`: `mx-fab`.
- `tests/list/list-item.browser.test.ts`: #166's rows for `mx-list-link-item` in an `mx-list`.
- #166 property 3: #404's two rows in `tests/button/button.browser.test.ts` and `tests/button-group/button-group-disabled.browser.test.ts`, and core's three rows in `tests/traits/linkable.browser.test.ts`, read no `tabindex`.

A radius row reads all four corners of each part's `.host` once its transitions end. With only the top-left corner, the split button's leading part didn't fail its witness, because a pressed leading part changes only its inner corners.

## Witnesses, Chromium

Each with the rest of the implementation in place.

| Reverted | Rows that fail |
| --- | --- |
| `pointer-events: none` restored | target and click, 15 each: the five elements × three sources. Split button and FAB pass, as #167's reading says |
| DP-D2, DP-D3 and DP-D4, with `pointer-events: none` still removed | pressed radius 17: all but the FAB; state layer hovered and pressed and ripple 12 each: the five elements in each disabled group, and both split parts; #166's four rows × four cases |
| DP-D4 alone | #166's four rows × four cases, and #404's nine rows that read no `tabindex`; core: three rows |

The hovered-radius rows fail under no mutation, because no hover rule of the family sets a shape. They guard DP-D2's hovered path.

## The stop

The full `browser` project in Chromium: 5 failed, 2590 passed, 3 skipped. `spec`: 2463 passed, 1 skipped. Core: 516 passed.

1. **`tests/press-target.browser.test.ts`, `repo:RD-95`:** _"should not match :hover with the pointer 1px inside the target"_ for a disabled `mx-button`, an `mx-button` in a disabled group and an `mx-link-button` in a disabled group. Once a disabled element takes the pointer (#167 property 1: _no rule takes a disabled element out of hit-testing_), it matches `:hover` in its press target. `RD-95` property 2 says _"A disabled control … draws no hover on its target"_, and the #167 property 2 rows show that nothing is drawn. Only the row's `:hover` reading is incompatible. The sibling row _"should take no press 1px inside the target"_ passes. **For the architect:** whether these rows should read what is drawn (state layer and radius) in place of `:hover`, and whether `RD-95`'s witness changes.
2. **`tests/button-group/button-group-leave.browser.test.ts`, #413:** _"should be disabled exactly when its own disabled is set, after the move, own on and own off"_ for `mx-link-button`, after leaving each disabled group. Its `expectedDisabled` reads the disabled anchor's `tabindex` as `-1`. #166 property 3 requires no `tabindex`, but names only #404's rows, and the plan says that they are the only rows that change. **For the architect:** whether property 3 also covers these rows, so that they read `null`.

Neither row was edited.

## Not done

- `just size-reading` before and after.
- The engines other than Chromium, which CI runs.
- `mx-link-icon-button` (#546) isn't on this branch.
