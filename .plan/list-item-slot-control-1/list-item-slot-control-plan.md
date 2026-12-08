# A control in an interactive list item: the `actions` slot — plan

**Status: decided as [`repo:RD-146`](../decisions/RD-146.md), with no question open. Ready for an implementer.** Written by the architect on 2026-12-07, on the coordinator's task for #279, on `material-x/list-item-slot-control-1` from `origin/main` at `614c22266`. #279's decisions were read at `e2d372ee9`. Where `RD-146` and this plan differ, the decision governs. #279's body has the witnesses. Size: _large_. The plan and its implementation share this branch.

**Amended 2026-12-07 by the architect,** on the implementer's [layout report](layout-reading-report.md) at `b0ca4616c`, which reached the stopping boundary, relayed by the coordinator. `RD-146` properties 3, 5 and 6 are amended, and the decision says why. In _The design_, _The layout_ now follows property 6 as amended, and _The state layer_ is new. Work items 2 and 8 name the ripple's helper. _The layout_ said before: _"The `trail` width rules of `list.mdx` are measured over `trail` and `actions` together. … The implementer reads the layout in the three engines before choosing between a grid and a flex row."_ The implementer may continue.

## Inputs

- **The finding:** #279, the contract that `repo:RF-144` became, with its readings at `8bed561de` ([readings](../axe-checks-1/checks/nested.txt), [probe](../axe-checks-1/probes/nested.browser.test.ts.txt)).
- **Records:** `RD-31` and `RD-61`, the sortable handle; `RD-57`, the axe check and its `ITEM_NESTED` line; `RD-81`, the native containers and the list items' box host; `RD-113`, the search bar's `trail` inside its button; `RD-120` property 6, interactive content in a card that is one target; `RD-125`, what a component takes account of; `RD-13`, baselines.
- **Code at `614c22266`:** `packages/material-x/src/list/`, its templates, `ListItemCore.ts`, `ListInteractiveItemCore.ts`, `useSortable.ts` (`handleOf`), `styles/item/`, `list.mdx` and `list.stories.tsx`; `search/search-view.ts`, which groups the result items; `tests/axe.browser.test.ts`.
- **Material:** `m3-spec/pages/components/lists.md`, at release `2026-12-01_23-50-07`: _List selection_, _Slot accessibility_, _Selection lists_, _Primary & secondary action areas_, _Selection controls_, and the accessibility tab's _Focus_ and _Labeling elements_.

## Readings

### Material's lists page

- **Two kinds of action list.** "In a **single-action list**, each item is a single tappable area." "**Multi-action list** items include a primary action, and one or more secondary actions." Its accessibility tab adds: "The list item as a whole isn't selectable; only the individual actions are." Each action takes focus and is activated by Space or Enter.
- **The slots.** The trailing slot can hold a "Checkbox, icon, icon button, radio button, or switch", and trailing text. The leading slot can hold an "Avatar, checkbox, icon, image, radio button, switch, or video thumbnail". The page warns: "Don't add interactive elements that make the list item difficult to navigate, especially for people using screen readers".
- **The action areas.** The _Primary & secondary action areas_ figure gives the primary area the leading element and the content, and puts the secondary area at the trailing end.
- **Selection lists** are a third kind. On the web the list is a listbox, each item is an option, and the item's checkbox or radio button only draws its state. The package has no such list. `RD-146` property 9 leaves it out.

### What the package does today

- **The templates.** `list-button-item.tpl.html` and `list-link-item.tpl.html` put every slot inside the `<button class="host" part="impl">` or the `<a>`. `list-item.tpl.html` puts the same slots in the host's shadow root, beside one another.
- **The documentation.** `list.mdx` says the slots are "the same in the three items", and that `trail` takes a "trailing icon, control, or text". The JSDoc of both interactive items says `trail` takes a control. For sortable lists, it says a `data-handle` child is the item's handle, made a focusable _Reorder_ button, and that a list used by touch should give its items handles.
- **The handle.** `handleOf` in `useSortable.ts` takes `:scope > [data-handle]:is([slot=lead],[slot=trail])` from any item.
- **The box.** `useListItemBehavior` takes the native element as the interactive item's box, and `styles/item/interactive-box.styles.css` draws the container on it.
- **Activation does what is right today.** A press on a control nested in the item activates the control, and not the item's button or link, because the DOM's dispatch takes the first element in the event's path that has an activation behaviour, and the control comes first. That is read from the DOM standard, and wasn't run. #279 is about the accessibility tree and HTML's content model, and not about which element a press activates.
- **The readings at `8bed561de`.** In Chromium's tree, the button item with a handle is `button "Move A A"` holding `button "Move A"`. With an icon button it is `button "A More"` holding `button "More"`. The link item shows the same shape. axe reports `nested-interactive` on the button item in the three engines and nothing on the link item. `mx-list-item` with the same three controls has the control beside the content and no violation.

### Precedents

- `RD-113`: the search bar's `trail` is "trailing content that isn't interactive", inside the button, "so a click anywhere on the bar is the button's".
- `RD-120` property 6: interactive content inside an interactive card is unsupported, and the card doesn't check for it.

`RD-146` takes both: inside the native element, content isn't interactive. It adds the place for the content that is, which Material's multi-action list and the package's own handle need.

## The design

`RD-146` states the properties. This section says how they are met. Where an implementer finds a better mechanism that keeps the properties, it is theirs to choose.

- **The template.** The interactive items' native element keeps `lead`, the content `div` and `trail`. After it, as its sibling in the shadow root, comes `<slot class="actions" name="actions">`. `mx-list-item`'s template gains the same slot after `trail`. `useHasSlottedPolyfill` already takes every slot of the tree.
- **The box.** The item's container is drawn by the element that holds both areas: the host, or a wrapper of the native element and `actions`. `interactive-box.styles.css` moves the container's colour, its selected and disabled states, and its shape there, and keeps the state layer, the ripple and the focus indicator on the native element. With `actions` empty, the slot takes no space, and the native element fills the item as today. Every existing spec and visual row of the three items and of `mx-search-view` then passes unedited.
- **The layout.** `actions` is placed after the native element in the host's row, with the item's between-space before it and the trailing space after it. When `actions` has elements, the native element's own trailing space goes. `trail` keeps today's rules, measured against the box that holds it, which is the primary area of `RD-146` property 6: the native element of an interactive item. `mx-list-item` needs a box for its primary area too, such as a wrapper of `lead`, the content and `trail`, so that `trail`'s percentage resolves against the part before `actions`. `actions` takes no part of the row's shrinking until the primary area has none left, and is bounded at half of the item, with its controls narrowed as `trail`'s are. The [layout reading](probes/layout-reading.txt) shows the flex row with today's rule holding in the three engines. The existing `trail-long` readings and rows are the reference for an item with `actions` empty ([reading](../records-batch-1/checks/trail-long.txt)).
- **The state layer.** The ripple's state layer and press listeners read the host, and an action's hover, press and `click` reach the host (`core/animations/ripple/`). `RD-146` property 5 needs them to read the native element alone. The implementer's proposal meets it: `useRipple` takes an optional element outside whose composed path an event draws nothing, the item passes its native element, and the item's sheet draws the hover from `.host:hover` instead of `:host(:hover)`. Another mechanism that keeps property 5 is the implementer's to choose. Either way, `useRipple`'s other callers keep their behaviour, and their rows pass unedited.
- **The handle.** `handleOf` takes the item's kind into account: from an interactive item, `[data-handle]` children of `actions` alone, and from `mx-list-item`, those of `lead`, `trail` and `actions`. `useListItemBehavior` adds the `actions` slot to the slots whose change runs the item's update, as `lead` and `trail` do today.
- **The `click`.** Nothing changes in the code. The JSDoc of the interactive items' `click` says that the item's own activation has the item as its target, and that an action's `click` bubbles through the host with the action as its target.
- **`mx-search-view`.** It needs no change. Its results' items have an empty `actions` slot.

## Work

1. The three templates, `ListItemCore.ts` (the `actions` slot's update) and `ListInteractiveItemCore.ts` (the box).
2. `styles/item/`: the container on the element that holds both areas, `actions`' place, spaces and bound, and the drawing of a disabled item over `actions`. `core/animations/ripple/`: the element whose events draw the state layer and the ripple, as _The state layer_ says.
3. `useSortable.ts`: `handleOf` per item kind.
4. The tests: the rows that #279 r2 names as witnesses, and the removal of `ITEM_NESTED` from `tests/axe.browser.test.ts` once the fixtures put their control in `actions`. The existing rows of the list, the sortable list, the search view and the axe check pass in each engine at `RD-20`'s floor.
5. The documentation that the feature owes, in this pull request: the JSDoc of the three items, with `@slot actions` and the narrower `lead` and `trail`; the interactive items' `click`; `list.mdx`'s anatomy, with an example of a multi-action item and of a handle in `actions` of a button item in the sortable section; and the stories `Interactive` and `DraggableButtons`, or new ones beside them.
6. The visual baselines of any new or changed story. The owner records them (`RD-13`), and the implementer proposes them as `test-component` says.
7. The record: `RD-146`'s status sentence, after the pull request opens. The pull request says `Closes #279`.
8. Sizes: the entries `list/list-button-item`, `list/list-link-item`, `list/list-item`, `list/sortable-list` and `complete`, and the entry of each other component that calls `useRipple` when the helper's change moves it, against `origin/main`, as `CONTRIBUTING.md` Part II asks.

## Stopping boundary

The implementer stops and reports to the architect when a property of `RD-146` can't hold in an engine at `RD-20`'s floor, when an existing row of a list item or of the search view has to change for an item with an empty `actions` slot, or when a row of another caller of `useRipple` has to change. _(Amended 2026-12-07: the boundary named the layout's reading over both slots, which the [report](layout-reading-report.md) reached.)_

## Not read

- The accessibility trees of Firefox and WebKit, and what a screen reader announces. The witnesses read Chromium's tree, and axe in the three engines.
- The layout of `mx-list-item` with a box for its primary area. The [reading](probes/layout-reading.txt) used a stand-in of an interactive item.
- Where focus goes on a press in the space around `actions`' elements, which the interactive items' `delegatesFocus` may send to the native element. `RD-146` property 3 says only that the press activates nothing.
- Whether `handleOf`, which the list's drag configuration also calls for an item, is a read of the descendants of the list's assigned elements under `RD-125` property 1. This unit changes only which slot the function reads, and doesn't rule on that.

## Owed after the merge

Nothing in project documentation: `list.mdx` and the JSDoc go with the feature. A selection list, Material's arrow keys between a multi-action list's actions, and actions in the search view's results are later items, if the owner orders them (`RD-146` property 9).
