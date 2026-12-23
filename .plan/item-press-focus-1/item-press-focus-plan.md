# A press on an element in a list item's actions, and the focus: the plan

**By the architect, 2026-12-23, on `material-x/item-press-focus-1`, from `material-x/press-across-1` at `46a493889`,** for #989 and #1004. The decision is [`repo:RD-234`](../decisions/RD-234.md), and the witnesses are in the two issues. One branch and one pull request, which closes both.

## The base

- **The branch is stacked on #974,** because the repair and both issues are about its code and its rows. It builds on `repo:RD-227` property 2 and on `repo:RD-220` as #974 amends it.
- **The implementer can start now, on this branch.** The pull request opens against `main` after #974 has merged and `main` is merged into this branch. #974 is accepted, so nothing of it is expected to change.
- **#1009 gives this unit nothing and needs nothing from it.** At `b7b5e810b` it changes `ListItemCore.ts`, `sortable-list.ts` and the place of `useSortable.ts` in `src/list`, and no row of `tests/list`. It doesn't touch `ListInteractiveItemCore.ts`, where this repair is. Neither waits for the other.

## The work

1. **The focus,** in `useInteractiveListItemBehavior` in `src/list/ListInteractiveItemCore.ts`. That function is the hook that has the item's presses, and `repo:RD-205` asks for no other file. A form that meets RD-234's properties in the three engines is at the end of the [readings](checks/form.txt). It isn't a required text. Its points that matter:
   - **Both listeners are in the capture phase,** so that a page's listener that stops the event at its own element doesn't hide it.
   - **`mousedown`:** on the space, it is cancelled as today. On anything else inside the `actions` slot, the native element is `inert` until the next task. The browser moves the focus right after the event, in the same task, with a touch too.
   - **`pointerdown`:** it is cancelled when an element between the target and the `actions` slot matches `:disabled`. A `<fieldset>` doesn't count, because it can hold a link that takes focus. The elements outside the slot don't count either: the item's own native element and what is around the list.
   - **An item without an element in `actions`** isn't affected. A press on the page's own padding there still focuses the native element, as RD-220 has it.
2. **The JSDoc of that function** says what RD-234 properties 1, 3 and 4 say, and has the limit of property 6. `list.mdx` and the JSDoc of the two elements stay true as they are.
3. **The rows** of #989 and #1004, in `tests/list/list-item-actions.browser.test.ts`. The present rows pass unedited: in the form, those of the lists, the chips, the buttons and the tooltips pass in Chromium.
4. **Mutations,** each alone, each failing a row: a disabled control's `pointerdown` not cancelled; every `pointerdown` in `actions` cancelled; the `<fieldset>` not left out; the native element not made `inert`; the native element left `inert`; each of the two listeners not in the capture phase; and #1004's, the item gives away a component's click whatever its target is.
5. **The record:** a report in this directory, and the status sentence of RD-234 with the pull request's number.

## Baselines

None is expected to change: nothing here draws.

## Size of the work

About 30 lines in one function, its JSDoc, and about seventeen rows.

## Not read

A pen, a touch in Firefox and WebKit, a screen reader, and Safari itself.
