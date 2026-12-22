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

## Other branches

- **#925** adds a JSDoc line to the two items and calls its focus hook in `useCore`. This unit touches neither file. A press on the space moves no focus, so it changes nothing of that state.
- **#933** changes the two items' modules and templates, and not the two files here.

So the unit waits for none of them, and none for it.

## Baselines

None is expected to change: no visual row rests the pointer on the space. The implementer runs the visual rows that draw an interactive item, those of `tests/forced-colors/`.

## Not read

Touch input and Safari. A page's own double click or context menu on the space. An item that is the direct child of something other than a list.
