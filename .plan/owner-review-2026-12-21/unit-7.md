# Unit 7: the other components' hooks, and the names, implemented

**By the implementer, 2026-12-23, on `material-x/component-hooks-1`,** from unit 6's branch at `d80bf83bd`. It implements the rest of [`repo:RD-205`](../decisions/RD-205.md) and [`repo:RD-206`](../decisions/RD-206.md) for `core` and `material-x`, as the [plan](owner-review-plan.md#unit-7-the-other-components) gives them. It is one pull request, with a commit for the hooks and one for the names.

## What changed

| Component | Its hooks |
| --- | --- |
| slider | `useSliderPress`, `useSliderARIA` |
| slider and text fields | `core/utils/useValueRestore` |
| text fields | `useTextFieldARIA`, moved |
| search view | `useDockedPlace`, `useResultsKeyboard` |
| checkbox | `useMark` |
| circular progress indicator | `useArcShape` |
| input chip | `useTabStops`, `useChipActions` |
| chip set | `useBackwardKey`, `useRemovedFocus` |
| menu | `useMenuKeyboard` |
| connected button group | `useConnectedMembers`, `useMembersFocusVisible` |
| navigation rail | `useEndWidthLayout` |
| link button and link icon button | `useLinkTreatment` |
| buttons, sortable list, tooltips | `useGroupMember`, `useSortable` and `useTooltipBehavior`, moved |

- **The names** follow RD-206 in every source file of the two packages. A kept variable has its reason in a comment or in a suppression.
- **`ydin/no-alias` and `ydin/no-use-this` are on** in both packages. The messages of `no-alias` say that a parameter's fields may be read in place, and name the read taken out of a hot loop.

## Where the plan didn't hold

- **Four constructors that its table doesn't name keep a state or several listeners of one behaviour:** the chip set's, the navigation rail's and the two link buttons'. RD-205 property 1 covers them, so the unit does them too.
- **More event parameters** than its list are used only for their fields: in the snackbar, the menu, the navigation rail, `press.ts`, `ripple.ts` and `useRovingTabindex.ts`. The unit destructures them.
- **`accessibility.md` names all three moved files,** and not `useSortable.ts` alone.
- **An element of an array that a variable names,** such as `const p = points[i]`, is in none of its lists. The unit left those as they are.

## What a page can see

Nothing.

## Size

`complete` goes from 56,596 to 56,935 B, 339 more. The [readings](checks/unit-7.txt) have every row that differs.

## Verification

- **Chromium:** material-x's behaviour rows, 5581 passing and 22 skipped; its spec rows, 4198 passing and one skipped; core's 569 rows. **Node:** material-x's 598 rows and the lint plugin's 32.
- **Mutations:** 17 of the hooks. Nine fail a row in Chromium and one more in Firefox. Seven fail none ([readings](checks/unit-7.txt)): no row reads that behaviour, before this unit or after it.
- The root `just lint`, `just typecheck` and `just fmt-check` exit 0.
- Not run locally: WebKit, the rest of Firefox, the visual rows and the documentation site, which CI runs. No baseline changes are expected.
