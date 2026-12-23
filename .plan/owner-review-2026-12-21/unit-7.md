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
| dialog | `useDialogEvents`, after the feature proof |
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

`complete` goes from 56,596 to 56,935 B, 339 more, and to 56,834 B after the changes that follow the feature proof, 238 more. The [readings](checks/unit-7.txt) have every row that differs.

## Verification

- **Chromium:** material-x's behaviour rows, 5581 passing and 22 skipped; its spec rows, 4198 passing and one skipped; core's 569 rows. **Node:** material-x's 598 rows and the lint plugin's 32.
- **Mutations:** 17 of the hooks. Ten fail a row in Chromium and one more in Firefox. Six failed none ([readings](checks/unit-7.txt)), and [five of them have a row now](#after-the-feature-proof). The sixth, `m15`, is owed none. Until 2026-12-23 this said that `m13` fails no row. It fails a spec row, and the mutations had run on the behaviour rows only (`reviewer-2` of the [feature proof](../reviews/owner-review-2026-12-21/feature-proof-unit-7-claude.md)).
- The root `just lint`, `just typecheck` and `just fmt-check` exit 0.
- Not run locally: WebKit, the rest of Firefox, the visual rows and the documentation site, which CI runs. No baseline changes are expected.

## After the feature proof

The [plan's section](owner-review-plan.md#unit-7-after-the-feature-proof) of that name, and `reviewer-1` of unit 6's feature proof, which is on #996's branch. The [readings](checks/unit-7.txt) have each mutation.

- **The six rows** of the plan's table are in the test files of the chip set, the toolbars, the connected group, the tabs and the search view. Two of the behaviours have two rows: an arrow in each direction in the chip set, and the connected group and the tabs. They were committed before the source changes below. Each fails with its mutation.
- **The dialog's `cancel` and `close`** are `dialog/hooks/useDialogEvents.ts`. Without its `cancel` listener eight rows of the dialog fail, and without its `close` listener six, so it owes no new row.
- **`press.ts`'s `pointerdown` listener** takes the event's fields in its parameter. In the inner listener, `pointerId` is `endedId`. No row that I ran read that comparison, so `press.browser.test.ts` has one more: the release of another pointer doesn't end the press.
- **The select's five parts** that no row read have rows, and each fails without its part.
- **The row for a restore calls `formStateRestoreCallback` itself,** after it writes another form value. No navigation that I tried shows the property. For a select that upgrades after the form is parsed, with options or without, the mutation passes in the three engines. By reading, the select's own connection writes its form value again after the restore. A page that writes its form after the definition gets no restore in Chromium.

**Verification, in Chromium:** material-x's behaviour rows, 5605 passing and 22 skipped, before the row of `press.browser.test.ts`, which passes with its file; its spec rows, 4198 passing and one skipped. **Node:** its 598 rows. Firefox and WebKit ran the restore file's rows of a controlled element alone, for the point above.
