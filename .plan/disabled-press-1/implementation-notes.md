# A press on a disabled button or link — implementation notes

**Written 2026-12-05 by the implementer, on `material-x/disabled-press-1`,** for #166 r2 and #167 r1, against [the plan](disabled-press-plan.md). The implementation at `6b2270f6c` followed the plan at `cbb9ae9f5` for #166 r1, and stopped at two existing row sets ([below](#the-stop)). **Continued the same day** for #166 r2, against the architect's amendment at `e899f6fdf`: the five rows that the amendment names are edited (DP-D4, DP-D6), their witnesses run, and the size is read. The unit is finalized, and its pull request closes #166 and #167. **Continued again the same day** for #166 r2 and #167 r2, on the architect's ruling at `0ade97060` on the [feature proof](../reviews/disabled-press-1/feature-proof-claude.md): [the connected group's rows](#the-connected-groups-rows) are added, and [§Size](#size) names both changes that the text field's growth carries. **And again** for #167 r3, on the architect's ruling at `ff129b1dd` on the [recheck](../reviews/disabled-press-1/recheck-claude.md): each connected-group row is also read with a consumer's inner corner.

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
- `tests/button/button-disabled-press.browser.test.ts`: `mx-button`, `mx-link-button`, `mx-icon-button`, `mx-switch-button` and `mx-switch-icon-button`, each by its own `disabled`, in a disabled `mx-button-group` and in a disabled `mx-connected-button-group`; `mx-split-button` pressed at each part; an `mx-button` pressed as the first and as the middle of three in a disabled `mx-connected-button-group`, on a group with no `--md-button-group-inner-corner-size` and on one where a consumer sets it to 12px (#167 r3); #166's rows for `mx-link-button` from the three sources.
- `tests/fab/fab-disabled-press.browser.test.ts`: `mx-fab`.
- `tests/list/list-item.browser.test.ts`: #166's rows for `mx-list-link-item` in an `mx-list`.
- #166 property 3: #404's two rows in `tests/button/button.browser.test.ts` and `tests/button-group/button-group-disabled.browser.test.ts`, and core's three rows in `tests/traits/linkable.browser.test.ts`, read no `tabindex`. #413's two `mx-link-button` rows in `tests/button-group/button-group-leave.browser.test.ts`, one for each group, read no `tabindex` on the disabled anchor too (#166 r2, DP-D4).
- DP-D6: in `tests/press-target.browser.test.ts`, the three disabled rows of `repo:RD-95` for a disabled `mx-button`, an `mx-button` in a disabled group and an `mx-link-button` in a disabled group, which read `:hover`, are now two rows each: _"should draw no hover state layer with the pointer 1px inside the target"_ and _"should draw no hover shape with the pointer 1px inside the target"_. The state layer row reads the ripple as #167 property 2's rows do: `hidden`, or the opacity of its `::before`. The shape row reads the four corner radii of the `.host` against its rest radii, once its transitions end. The `:hover` row stays for the disabled `mx-checkbox`, the checkbox in a disabled fieldset and the disabled `mx-slider`, which still don't match `:hover`. The sibling rows that take no press don't change.

A radius row reads all four corners of each part's `.host` once its transitions end. With only the top-left corner, the split button's leading part didn't fail its witness, because a pressed leading part changes only its inner corners.

## Witnesses, Chromium

Each with the rest of the implementation in place.

| Reverted | Rows that fail |
| --- | --- |
| `pointer-events: none` restored | target and click, 15 each: the five elements × three sources. Split button and FAB pass, as #167's reading says |
| DP-D2, DP-D3 and DP-D4, with `pointer-events: none` still removed | pressed radius 17: all but the FAB; state layer hovered and pressed and ripple 12 each: the five elements in each disabled group, and both split parts; #166's four rows × four cases |
| DP-D4 alone | #166's four rows × four cases, and #404's nine rows that read no `tabindex`; core: three rows |

The hovered-radius rows fail under no mutation, because no hover rule of the family sets a shape. They guard DP-D2's hovered path.

### DP-D4 and DP-D6, after the amendment

| Reverted | Rows that fail | Record |
| --- | --- | --- |
| DP-D4: `useDisableableLinkable` sets `tabIndex = -1` again, core rebuilt | #413's two `mx-link-button` rows, one per group | [`witness-413.txt`](checks/witness-413.txt) |
| DP-D2's hovered path: `pointerStateGuard` guards `pressed` only | none | [`witness-dp-d6.txt`](checks/witness-dp-d6.txt) |
| DP-D2's hovered path and DP-D3's sheet: the ripple's `:host(:state(disabled))` rule removed | the state layer row of the `mx-button` and the `mx-link-button` in a disabled group | the same |
| DP-D3's sheet alone | the same two rows | the same |

**DP-D6's witness doesn't read as the plan says.** The plan expects the two group rows to fail with DP-D2's hovered path reverted. They don't, because nothing that path renders is drawn on these three elements while they are disabled. The rule that draws a hover layer here is the ripple's own `:host(:hover) .ripple::before`, and only DP-D3's sheet keeps it from being drawn in a disabled group, where the host has the state and not the attribute. With DP-D3's sheet reverted, the ripple shows and that rule draws it, whether DP-D2's hovered path is in place or not. Reading `::before`'s opacity without the ripple's `display` doesn't separate the two either: it reads 0.1 under the pointer with every change in place, because the ripple's rule applies to a hidden ripple, and 0.08 with the hovered path reverted. So the group rows guard DP-D3's sheet, and DP-D2's hovered path keeps no row of the three. The row of the `mx-button` disabled by its own `disabled` fails under no mutation here: the ripple's `:host([disabled])` rule, which `main` has, hides its ripple, and the disabled sheet's colours draw no hover. The shape rows fail under no mutation, as #167's hovered-radius rows don't either.

### The connected group's rows

#167 r3 property 2's witness: four cases of `describeDisabledPress`, an `mx-button` that is the first and one that is the middle of three in a disabled `mx-connected-button-group`, each on a group with no `--md-button-group-inner-corner-size` and on one where a consumer sets it to 12px. Each case presses that member, and its radius row reads the four corners of all three members. A member alone in the group has no inner corner, so the rows of a single member pass with the group's guard removed.

The guard is two rules, one for each path by which an inner corner reaches the pressed member. The pressed path of the group's token renderer keeps the pressed token off the group's own inner corner, and the connected sheet's `::slotted(:active)` rule keeps a member's `--_inner-corner` from switching away from a consumer's value.

| Reverted | Rows that fail, in Chromium, Firefox and WebKit | Record |
| --- | --- | --- |
| none | none: 28 passed in each engine | [`witness-connected-group.txt`](checks/witness-connected-group.txt) |
| both rules | the radius row while pressed of the four cases, and no other | the same |
| the renderer's pressed path alone | the radius row while pressed of the first and the middle member on the group's own inner corner | the same |
| the sheet's `::slotted(:active)` rule alone | the radius row while pressed of the first and the middle member on a consumer's 12px | the same |

The probe is [`probes/witness-connected-group.sh`](probes/witness-connected-group.sh). Firefox and WebKit ran here because the witness names each engine.

## The stop

At `6b2270f6c`, the full `browser` project in Chromium had 5 failures, all of them rows that pass on `main`. The architect ruled on both stops at `e899f6fdf`.

1. **`tests/press-target.browser.test.ts`, `repo:RD-95`:** _"should not match :hover with the pointer 1px inside the target"_, for a disabled `mx-button`, an `mx-button` in a disabled group and an `mx-link-button` in a disabled group. Once a disabled element takes the pointer (#167 property 1), it matches `:hover`. **Ruled (DP-D6):** `RD-95` doesn't change, and the three rows read what is drawn.
2. **`tests/button-group/button-group-leave.browser.test.ts`, #413:** _"should be disabled exactly when its own disabled is set, after the move, own on and own off"_ for `mx-link-button`, whose `expectedDisabled` read the disabled anchor's `tabindex` as `-1`. **Ruled (#166 r2, DP-D4):** property 3 replaces #413's property 1 too, so these rows read no `tabindex`.

The architect also accepted the button groups' `::slotted(:active)` guards under DP-D2.

## Verification, Chromium

After the amendment's edits, over `6b2270f6c`, with core rebuilt:

- `browser` and `spec` projects of material-x: 88 files, 5061 passed, 13 skipped. That includes the 6 new rows of DP-D6. The skipped rows include the 9 that `runIf` skips in the disabled cases.
- core: 34 files, 516 passed.
- material-x typecheck, and format and lint of the changed test files.

After the connected group's rows, over `0ade97060`: `button-disabled-press`, `fab-disabled-press` and `list-item`, 3 files, 175 passed; material-x typecheck; format and lint of the two changed test files. After the consumer's variant, over `ff129b1dd`: the same 3 files, 189 passed; material-x typecheck; format and lint of the changed test file.

## Size

[`checks/size.txt`](checks/size.txt): `just size-reading` with the sources at `ec82621aa` and at `6b2270f6c`, in this worktree. `complete` grows by 111 B Brotli. The button family's rows grow by 13 to 47 B, the groups' by 6 and 16, `fab/fab` by 7, and the list items' by 3 and 39. The plan names those rows. **Also changed, which the plan doesn't name:** `checkbox/checkbox` +28, `radio/radio` +27, `switch/switch` +21, `text-field/text-field` +19 and `navigation/navigation-item` +16. Each one reaches the ripple, whose script now reads the `disabled` custom state through `internals` (DP-D3): the checkbox and the radio through `CheckableCore`, the text field through `mx-icon-button`, and the switch and the navigation item directly. The text field's growth also carries DP-D2's guarded hover and press selectors in `mx-icon-button`'s sheets, which it imports with the element. No row has a limit, and `core` rows don't change.

## Not done

- The engines other than Chromium, which CI runs.
- `mx-link-icon-button` (#546) isn't on this branch.
