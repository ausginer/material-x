A press on a disabled button, icon button, switch button or link button, or on one that a disabled button group disables, passes through and clicks what lies beneath it, and once it stops passing through, the button would show its pressed shape, and its hover layer and ripple when its group disables it. When done, a press on any disabled button reaches only the button, dispatches no click, and changes nothing that the button shows. Size: medium.

## What happens

Read at `6579daf5c` and again at `863c09c7b` in Chromium, Firefox and WebKit, which agree:

- **A disabled `mx-button`, `mx-link-button`, `mx-icon-button`, `mx-switch-button` or `mx-switch-icon-button`** in a wrapper `<div>`, pressed at the centre of its internal `.host`, hit-tests to the `<div>`. A bubbling listener on the `<div>` receives `pointerdown` and `click` targeted at the `<div>`.
- **An `mx-button` or `mx-link-button` in a disabled `mx-button-group`** hit-tests to the group, and the listener receives `pointerdown` and `click` targeted at the group.
- **The cause:** the host computes `display: contents`, and `src/button/styles/default/disabled.styles.css` gives the disabled `.host` `pointer-events: none`, under `:host(:disabled), :host(:state(disabled))`. So nothing of the element takes the press.
- **`mx-fab` and `mx-split-button` dispatch no `click`.** `mx-fab` doesn't adopt that sheet, and its native button is disabled. A press on either part of `mx-split-button` lands on its group, and the split button is a disabled form-associated element.
- **With that `pointer-events: none` removed and nothing else,** every element hit-tests to itself, and no `click` reaches it or the wrapper. But a press shows the pressed shape on every element but `mx-fab`, because the `:host(:active)` blocks that set `--_container-shape` match a disabled host. A button disabled by its group alone, and each part of a disabled split button, also show the hover state layer and start the ripple: the ripple's sheet hides it on `:host([disabled])` and its script checks `hasAttribute('disabled')`, and a group's `disabled` reaches a button only as its `disabled` custom state. A press then also focuses a disabled `mx-link-button`, which is #166.

## Why it is a problem

A press on a disabled native button gives no element a `click`. A consumer with a click handler on a container, a card or a row acts on a press of a disabled button, and on a press of a button in a disabled group.

## Required property

No decision states these properties. They are `repo:RF-71`'s ruling of 2026-11-22 for the interactive list items, for the button family. _The elements_ are `mx-button`, `mx-link-button`, `mx-icon-button`, `mx-switch-button` and `mx-switch-icon-button`, each disabled by its own `disabled` and by the `disabled` of an `mx-button-group` or `mx-connected-button-group` that it is in; `mx-link-icon-button` in the same two ways, once it is on `main` (#546); `mx-split-button` and `mx-fab`, each disabled by its own `disabled`.

1. In each engine at `repo:RD-20`'s floor, a pointer press and release at the centre of a disabled element dispatches no `click` that reaches the element, a bubbling listener on any of its ancestors, or any other element. The press's `pointerdown` targets the element: no rule takes a disabled element out of hit-testing. `mousedown`, and a capture-phase listener that sees a link button's `click` before its anchor stops it, are outside the property. Witness: a row for each element and source, with a bubbling listener on a wrapper `<div>`, which fails at `6579daf5c` and at `863c09c7b` in each engine for the five elements that are disabled by their own `disabled`, and for `mx-button` and `mx-link-button` in a disabled `mx-button-group`.
2. In each engine at the floor, while an element is disabled, pointing at it and pressing it change neither the border radius of its `.host`, or of each part's `.host` for `mx-split-button`, nor its state layer, and start no ripple: each of its ripples is hidden or draws its layer at opacity 0, and no `::after` animation runs in its shadow tree. Witness: a row for each element and source. With only `pointer-events: none` removed from the disabled sheet at `6579daf5c`, the radius row fails in each engine for each element but `mx-fab`, and the state layer and ripple rows fail for `mx-button` and `mx-link-button` in a disabled `mx-button-group` and for `mx-split-button`.

## Evidence

- At `6579daf5c`, on `material-x/disabled-press-1`: the [probe](https://github.com/ausginer/material-x/blob/material-x/disabled-press-1/.plan/disabled-press-1/probes/disabled-press.browser.test.ts.txt), its [reading](https://github.com/ausginer/material-x/blob/material-x/disabled-press-1/.plan/disabled-press-1/checks/disabled-press.txt) in its modes `main` and `no-pe`, and its [summary](https://github.com/ausginer/material-x/blob/material-x/disabled-press-1/.plan/disabled-press-1/checks/disabled-press-summary.txt).
- At `6579daf5c`, from the sources: the pressed shape in `:host(:active)` of `src/button/styles/default/main.css.ts` and `:host(:state(<size>):active)` of `size/main.css.ts`; `mx-icon-button:active` and `mx-icon:active` in `split/main.styles.css`; `isHostDisabled` and `:host([disabled])` in `src/core/animations/ripple/`.
- At `863c09c7b`, merged into `material-x/disabled-press-1` as `ec82621aa`: the same probe's [reading](https://github.com/ausginer/material-x/blob/material-x/disabled-press-1/.plan/disabled-press-1/checks/disabled-press-863c09c7b.txt) and [summary](https://github.com/ausginer/material-x/blob/material-x/disabled-press-1/.plan/disabled-press-1/checks/disabled-press-summary-863c09c7b.txt). Every case reads as at `6579daf5c`, except values read partway through a transition.
- The plan: [`disabled-press-plan.md`](https://github.com/ausginer/material-x/blob/material-x/disabled-press-1/.plan/disabled-press-1/disabled-press-plan.md).

## Not read

Touch and pen; Safari; forced colours; a keyboard activation of a disabled element; `mx-icon-button` and the switch buttons in a disabled group; `mx-connected-button-group`; the drawn pixels; `mx-link-icon-button`, which isn't on `main`.

Revision 1

— ARCHITECT
