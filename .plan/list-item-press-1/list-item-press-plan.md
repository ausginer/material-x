# A list item's presses follow the page's `pointer-events`: the plan

**By the architect, 2026-12-22, on `material-x/list-item-press-1`, from `main` at `a016182f9`,** for #935. The decision is [`repo:RD-220`](../decisions/RD-220.md), and the witnesses are in #935. One branch and one pull request, which closes #935.

## The work

1. **The sheet,** `src/list/styles/item/interactive-box.styles.css`: the three `pointer-events` declarations and their comment go. Nothing else in the rule changes.
2. **The behavior,** `useInteractiveListItemBehavior` in `src/list/ListInteractiveItemCore.ts`: the two items share it. Its JSDoc says what a press on the space does. The form that the architect read is at the end of the [readings](checks/space-press.txt). It isn't a required text, but two of its points are needed:
   - **The space includes the `actions` slot's own box.** A test that asks only whether the event started on the item misses the gap between two actions, where the event starts on the slot.
   - **The item's click listener runs before the page's.** It is added in the constructor, and in the capture phase.
3. **The rows** of #935, in `tests/list/list-item-actions.browser.test.ts` and, for the drag, `tests/list/sortable-list.browser.test.ts`. The present rows of `tests/list` pass unedited.
4. **The documentation:** nothing in it becomes false. `list.mdx` and the two items' JSDoc say that a press between the actions activates nothing, and `list.mdx` that a mouse drags an item without a handle by its whole surface.
5. **Mutations,** each alone, each failing a row: the sheet's rules back; no cancelled `mousedown`; the click not stopped; no click for the parent; the test of the space without the slot's box; `click()` treated as a user's.
6. **The record:** a report in this directory, and RD-220's status with the pull request's number.

## The repair after the feature proof

**Added 2026-12-22 by the architect,** on the [feature proof](../reviews/list-item-press-1/feature-proof-claude.md) of `c0c9118be`. RD-220 is amended, and #935 has the witnesses that follow from it.

| Finding | Ruling |
| --- | --- |
| `feature-1`, the ripple stays | Repaired: property 2, the drawing |
| `feature-2`, the access key | Repaired: property 4 |
| `feature-3`, an ancestor activated twice | Repaired: property 2, above the item. It isn't taken as a cost |
| `feature-4`, a capture listener from before the upgrade | A limit, which property 2 and the costs state. No code. The JSDoc states it |
| A page's own padding on an item without `actions` | Such an item has no space, so a press there does what it did at `a016182f9` |

**What the repair has to meet as a whole:** the item takes a `click` away from its own listeners only when all four hold: the browser fired it, a press made it, the item has an element in `actions`, and the click has the item as its target and didn't pass through the native element. It then stops and cancels that click, and gives the parent its copy. The cancelled `mousedown` has the same limit to an item with `actions`. Every other click and press is as at `a016182f9`.

A form that meets this is at the end of the [readings](checks/ruling.txt), read in the three engines. It isn't a required text. Two points of it matter:

- **The ripple ends its own press.** With a `pressArea`, a release outside it ends the wave in `useRipple`, and doesn't wait for a `click` that may not come. Three elements pass one: the two list items and `mx-input-chip`, whose area is its primary button. So the change reaches the chip too: a press from its primary button to its remove button ends its wave at the release, and no longer at the `click` after it. The [recheck](../reviews/list-item-press-1/feature-proof-recheck-claude.md) read the chip in the three engines, where no wave stays, and in Chromium its events are those of the base. _(Corrected 2026-12-22: the text said that the list items were the only callers.)_ The change also ends the wave that stays in WebKit at `a016182f9` after a press that goes from a link item's label to an action.
- **A press is known by the click's `detail`,** and the test for a script's click, `isTrusted`, stays beside it: a script can dispatch a click with any `detail`.

**The JSDoc** of `useInteractiveListItemBehavior` says which clicks the item gives away, that an access key's isn't one, and the limit of `feature-4`. The one of `useRipple` says that a release outside `pressArea` ends the wave.

**Mutations,** each alone, each failing a row: no end of the wave at the release; no test of `detail`; the browser's click not cancelled; the space without the test for `actions`. The feature proof then rechecks the four findings, properties 2 and 4 and these mutations. What it proved of properties 1 and 3 and of the sortable list stands, if the rows still pass.

## Other branches

- **#925** adds a JSDoc line to the two items and calls its focus hook in `useCore`. This unit changes other lines of the two items' modules, which pass their `actions` slot to the behavior, and the branches merge without a conflict. A press on the space moves no focus, so it changes nothing of that state.
- **#933** changes the two items' modules and templates, on other lines than this unit, and merges without a conflict. It changes neither the sheet nor the behavior's file. _(Both corrected 2026-12-22: the text said that this unit doesn't touch the items' modules.)_

So the unit waits for none of them, and none for it.

## Baselines

None is expected to change: no visual row rests the pointer on the space. The implementer runs the visual rows that draw an interactive item, those of `tests/forced-colors/`.

## Not read

Touch input and Safari. A page's own double click or context menu on the space. An item that is the direct child of something other than a list.
