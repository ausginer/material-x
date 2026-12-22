# A list item's presses follow the page's `pointer-events`: the implementation

**By the implementer, 2026-12-22, on `material-x/list-item-press-1`,** for #935 r1, from the [plan](list-item-press-plan.md) at `b39a0dd47`. The decision is [`repo:RD-220`](../decisions/RD-220.md).

## What changed

- **The sheet,** `src/list/styles/item/interactive-box.styles.css`: the three `pointer-events` declarations and their comment are gone.
- **The behavior,** `useInteractiveListItemBehavior` in `src/list/ListInteractiveItemCore.ts`: the form in the [readings](checks/space-press.txt), with one difference. The parent is read with `?.` instead of `!`, because a page's capture listener above the item can remove the item before the item's own listener runs. The item then has no parent, and no click is dispatched. No row reads this case.
- **The rows:** 19 in `tests/list/list-item-actions.browser.test.ts` and 2 in `tests/list/sortable-list.browser.test.ts`. They are the witnesses of #935, and one more for each of the two items: the click that the list gets has the values of the browser's click.
- **The JSDoc of `useSwitchBehavior`** in `src/button/SwitchCore.ts`, which the coordinator added to the unit after #925's feature proof. It said that the form value follows the host's `checked` only. The code writes the form value again when `checked` or `value` changes: `value`, or `on` without one, while the switch is checked, and none while it isn't. The sentence now says so. No code changed there.

The documentation that the plan names stays true and isn't edited.

## What was run

All in Chromium, in slot q.

- **`tests/list`:** the 401 behavior rows, the present ones unedited, and the 15 Node rows pass. With `tests/forced-colors`, the 946 spec rows pass.
- **The base and the mutations:** [checks/mutations.txt](checks/mutations.txt). At the base, 14 of the 41 rows that hold an item with actions fail. Each of the plan's six mutations fails a row, and so do four others: the sheet alone, `stopPropagation` in place of `stopImmediatePropagation`, a click without the browser's values, and the click listener outside the capture phase.
- **The visual rows of `tests/forced-colors`:** this machine doesn't reproduce the baselines, which GitHub's runner records. 25 of the 27 rows fail here, with the change and at the base alike, and the 24 images that the two runs drew are byte-identical. So the change draws nothing different in them, and CI compares them with the baselines.
- **Format, lint and typecheck** pass on the changed files. ESLint has no configuration for the sheet and ignores it.
- **`just size`,** in bytes, against the architect's reading of the base: `list/list-button-item` 7481 (+75), `list/list-link-item` 7707 (+33), `complete` 56655 (+23).

## Not read

Firefox and WebKit: CI runs the rows there. The row for the click's values is the only one whose property the architect's probes didn't read in them. Touch input and Safari, as in #935.
