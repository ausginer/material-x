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
- **The row for a restore calls `formStateRestoreCallback` itself,** after it writes another form value, as Chromium and Firefox do for a select that is defined before its form.
- **A navigation needs the hook** when the page defines `mx-select` in a classic script before its form. The page sets `value`, goes away and comes back, and the markup selects nothing. Without the hook, the form then submits the old value: in Chromium with options or without, and in Firefox only without options. With the hook it submits nothing, in the three engines. With the script after the form, no engine needs the hook. The [review](../reviews/owner-review-2026-12-21/feature-proof-unit-7-claude.md#the-restore-row-is-enough-reviewer-5-tier-c) has the [probe](../reviews/owner-review-2026-12-21/probes/unit-7-restore.browser.test.ts.txt). Until 2026-12-24 this said that no navigation shows the property, and that a page that writes its form after the definition gets no restore in Chromium (`reviewer-5`).

**Verification, in Chromium:** material-x's behaviour rows, 5605 passing and 22 skipped, before the row of `press.browser.test.ts`, which passes with its file; its spec rows, 4198 passing and one skipped. **Node:** its 598 rows. Firefox and WebKit ran the restore file's rows of a controlled element alone, for the point above.

## After the merge of main

**2026-12-24.** `main` at `458ef2d87` is merged into the accepted branch at `0290f8801`. The conflicts:

| File | Resolution |
| --- | --- |
| `chip/input-chip.ts` | `usePressParts(this, [remove])` (#974) is first, and `useButtonARIA(this, primary, remove)` (#1047) takes the place of `useARIA`. `useTabStops` and `useChipActions` hold the rest, as before the merge |
| `dialog/dialog.ts`, `menu/menu.ts` | the unit's side: `main` has #996's code there, which the unit had already changed |
| `select-a11y.browser.test.ts` | the unit's row for a later label stays |
| `RD-205.md`, `RD-206.md` | the unit's status sentences, and #1005's amendment of 2026-12-23 |

Git carried #991's observer of the anchor into `tooltip/hooks/useTooltipBehavior.ts` without a conflict.

**Mutations,** in Chromium, on the 160 rows of `chip.browser.test.ts`, which pass without them:

- **`usePressParts` after `useChipActions`:** 13 rows fail, all of #974's. One is _should fire nothing on the chip for a press from primary to remove_.
- **`useARIA` in place of `useButtonARIA`:** 7 rows fail: 5 on the references and 2 on a tooltip's text. On a loaded machine 3 others failed too, after 28 to 56 s each. They pass with the same mutation in a later run.

**Lint, the format check and the typecheck** pass in `core` and `material-x`.

**How the unit's diff differs from the accepted one.** The accepted diff is `d80bf83bd..b7b5e810b`, and the merged one is `458ef2d87..fabcdbccc`. Without the records and the line numbers, they have the same 72 files, and three files differ, each only by what `main` changed under the unit:

- **`chip/input-chip.ts`:** the import lines next to the unit's. `useARIA`'s import isn't there, and `useAttributes`, `usePressParts` and `useButtonARIA` are.
- **`tooltip/useTooltipBehavior.ts`, removed, and `tooltip/hooks/useTooltipBehavior.ts`, added:** the same change in both, which is #991's: the observer of the anchor, its comments, and no `append` callback.

**The rows, in Chromium,** at `fabcdbccc`, all passing:

| Rows | Result |
| --- | --- |
| `sortable-list.browser.test.ts` alone | 241 |
| `parent-child-sequences.browser.test.ts` alone | 10 |
| material-x's behaviour rows | 5768, and 22 skipped, in 116 files |
| material-x's spec rows | 4201, and one skipped |
| material-x's Node rows | 598 |
| core's rows | 573 |
| the lint plugin's rows | 32 |

An earlier whole run on a machine with a load of about 100 ended with an error after 5 files. Three rows of `sortable-list.browser.test.ts` and two of `parent-child-sequences.browser.test.ts` had timed out. Both files pass alone and in the whole run, so the merge doesn't cause it.

**CI:** `verify` passes at `fabcdbccc`, in the three engines ([run](https://github.com/ausginer/material-x/actions/runs/51590765523)).

**Size:** `complete` is 57,036 B, 202 more than at the accepted head. `main` brings 260 of them, and the unit's own part goes from 238 to 180. The [readings](checks/unit-7.txt) have each row that the unit changes.

## After the second merge of main

**2026-12-24.** `main` at `29c2de1b7` is merged into the accepted head `6c0eb908b`, as `ce27f7ea9`. It brings #1013, which changes the tooltips' hook (`repo:RD-155`), and #1053, which changes the build plugins.

**One conflict, in `tooltip/hooks/useTooltipBehavior.ts`.** #1013 changed the file at its old path and replaced `isWritten` with `readPageWrite`. The unit had added a comment in `isWritten`. The hook is now `main`'s file whole, apart from the unit's two import paths. The unit's comment is gone with the function, and `main`'s `readPageWrite` has its own reason for the variable. The old file stays removed.

**#1053 and the rest merged without a conflict.** Neither side changed a file of the other's, apart from the hook.

**How the unit's diff differs from the accepted one.** `458ef2d87..6c0eb908b` and `29c2de1b7..ce27f7ea9`, compared without the records and the line numbers, have the same 72 files. Only the hook differs, at its old path and at its new one. There the unit's own change is the move and the two import paths, and no longer the comment in `isWritten`.

**The mutation:** with the hook as it was at `6c0eb908b`, without #1013's change, 9 rows of `rich-tooltip.browser.test.ts` fail in Chromium. One is _should set the list to the new element when the page replaces the text_. The [readings](checks/unit-7.txt) name all nine.

**The rows,** all passing:

| Rows | Result |
| --- | --- |
| `tests/tooltip`, behaviour and spec, in Chromium | 307, and 2 skipped |
| the same in Firefox | 259, 11 expected failures and 39 skipped |
| the same in WebKit | 268, and 41 skipped |
| material-x's behaviour rows, in Chromium | 5785, and 22 skipped, in 116 files |

The root `just lint`, `just fmt-check` and `just typecheck` exit 0. `verify` reads the rest.

**Size:** `complete` is 57,111 B, against 56,886 on `main`, so the unit's own part goes from 180 to 225. Of the other rows, only the two tooltips' differ from the readings of the first merge.

## After the third merge of main

**2026-12-24.** `main` at `e7fe2aaed` is merged into the accepted head `0900aec4c`, as `4dff6a1b5`. It brings #1034: springs that start together compute the style once (`repo:RD-233`).

**One conflict, in `core/src/utils/spring.ts`,** at the variable `time` in `to`. The code is `main`'s, and its comment joins the unit's reason for the variable. The unit's comment on `position` stays.

**One change that isn't in the conflict.** #1034's new method `#start` had `const target = this.#target` and `const motion = this.#motion`. `repo:RD-206` doesn't allow such a second name, and `ydin/no-alias`, which this unit turns on, reports both. `#start` now reads the two fields in place. Nothing writes them while it runs, so its behavior is the same.

**`press.ts` merged without a conflict.** Its three calls of `startTogether` are as on `main`, and the unit's diff of the file is the same as before.

**How the unit's diff differs from the accepted one.** `29c2de1b7..0900aec4c` and `e7fe2aaed..4dff6a1b5`, compared without the records and the line numbers, have the same 72 files, and only `spring.ts` differs. The accepted diff added two comments there. The merged one has the same two, the first joined with `main`'s, and the change of `#start`.

**The rows, in Chromium,** all passing: the 69 of core's `spring.browser.test.ts`, and the 288 of the six files that `button-group-press-styles.browser.test.ts` and `press.browser.test.ts` select. The root `just lint`, `just fmt-check` and `just typecheck` exit 0. `verify` reads the rest.

**Size:** `complete` is 57,178 B, against 56,919 on `main`, so the unit's own part goes from 225 to 259. The [readings](checks/unit-7.txt) have each row that changes.
