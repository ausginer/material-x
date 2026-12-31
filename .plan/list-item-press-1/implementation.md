# A list item's presses follow the page's `pointer-events`: the implementation

**By the implementer, 2026-12-22, on `material-x/list-item-press-1`,** for #935 r2, from the [plan](list-item-press-plan.md) at `c27d23596`. The decision is [`repo:RD-220`](../decisions/RD-220.md) as amended. The first implementation, at `c0c9118be` for #935 r1, wasn't accepted by its [feature proof](../reviews/list-item-press-1/feature-proof-claude.md), and this report describes the unit after the repair.

## What changed

- **The sheet,** `src/list/styles/item/interactive-box.styles.css`: the three `pointer-events` declarations and their comment are gone.
- **The behavior,** `useInteractiveListItemBehavior` in `src/list/ListInteractiveItemCore.ts`: the item gives a `click` to its parent, and stops and cancels the browser's, only when the plan's four conditions hold. The cancelled `mousedown` has the same limit to an item with `actions`. The parent is read with `?.`, because a page's capture listener above the item can remove the item first. No row reads that case, and the feature proof did (its H lines).
- **The ripple,** `useRipple` in `src/core/animations/ripple/ripple.ts`: the release outside `pressArea` of a press that started in it ends the wave.
- **The two items,** `list-button-item.ts` and `list-link-item.ts`, pass their `actions` slot to the behavior.
- **The rows** of #935 r2, in `tests/list/list-item-actions.browser.test.ts` and `tests/list/sortable-list.browser.test.ts`. Three are the implementer's, for each of the two items: the parent's click has the values of the browser's, a click that a listener on the list cancels opens no `<details>`, and a click that a script dispatches with a press's `detail` stays the item's. Without the last one, no row fails when the test of `isTrusted` goes, because `click()` has a `detail` of 0.
- **The JSDoc of `useSwitchBehavior`** in `src/button/SwitchCore.ts`, which the coordinator added to the unit after #925's feature proof. It said that the form value follows the host's `checked` only. The form value follows `checked` and `value`, and the sentence now says so. No code changed there.

## Where it differs from the plan

- **The items' modules are edited.** The plan says that this unit doesn't touch them, and the form in the [readings](checks/ruling.txt) finds the slot in the shadow root inside the behavior. A helper finds no element of a shadow tree ([`repo:RD-129`](../decisions/RD-129.md)), so the components pass it. #925 and #933 change other lines of the two files.
- **The list items aren't the only callers that pass a `pressArea`.** `mx-input-chip` passes its primary button, so the ripple's change reaches it. There, a press released on the remove button ended the wave at the chip's `click`, and now ends it at the release just before. The present rows of `tests/chip` pass.

## What was run

In slot q, in Chromium unless it says otherwise.

- **Behavior:** `tests/list`, `tests/chip` and `tests/core/animations`, 602 rows, pass. `list-item-actions.browser.test.ts` also passes in Firefox, 57 rows, and in WebKit, 53 rows with the 4 of the access key skipped. It ran there because the access key's keys differ in Firefox, and the wave that stays after a press from a link's label to an action was read at the base in WebKit alone.
- **The base, the head before the repair and the mutations:** [checks/mutations.txt](checks/mutations.txt). 14 of the 57 rows fail at the base, and 14 others at `c0c9118be`. Each of the plan's ten mutations fails a row, and so do three others.
- **Spec:** `tests/list`, `tests/chip` and `tests/forced-colors`, 1195 of 1196 rows pass. One row of `sortable-list.spec.browser.test.ts`, _should render the state layer … in a pointer drag_, read the wave's opacity just below its token once. The file then passed six times in a row with the repair, and six at the base. The row reads the wave before any release, and the repair's code in the ripple runs only at a release, so the failure isn't put down to it.
- **The visual rows of `tests/forced-colors`:** this machine doesn't reproduce the baselines, which GitHub's runner records. 25 of the 27 rows fail here, with the change and at the base alike, and the images that the runs drew are byte-identical. CI compares them with the baselines.
- **Format, lint and typecheck** pass on the changed files. ESLint has no configuration for the sheet and ignores it.
- **Size,** in bytes, against `a016182f9` built the same way: `list/list-button-item` 7531 (+125), `list/list-link-item` 7763 (+89), `complete` 56630 (−2). The other entries with the ripple move by between −41 and +59.

## Not read

Touch input and Safari, and the access key in WebKit, as in #935.
