# A press on a disabled button or link — plan

**Planned 2026-12-02 by the architect, on `material-x/disabled-press-1`,** for #166 (`repo:RF-101`) and #167 (`repo:RF-102`), requested by the coordinator. Read at `origin/main` `6579daf5c`, after #412 and #422. The plan's readings take both findings to revision 1, whose bodies and first amendments are drafted in [`issue-drafts/`](issue-drafts/) and not yet posted. Until they are posted, after the owner's checkpoint, each issue is at revision 0, its entry on `main`. The plan names the drafts' properties and restates none, and an implementation prompt pins `#166 r1` and `#167 r1` once they are posted. The labels `DP-…` are local to this plan.

## The answer in short

- **Both findings still reproduce on `main`.** #167 does for `mx-button`, `mx-link-button`, `mx-icon-button`, `mx-switch-button` and `mx-switch-icon-button` disabled by their own `disabled`, and for `mx-button` and `mx-link-button` in a disabled `mx-button-group`. It doesn't for `mx-fab` or `mx-split-button`. #166 does for `mx-list-link-item`. `mx-link-button` is reached only once #167's rule goes.
- **One unit, on this branch and one pull request.** #167's repair is what lets a press reach a disabled link button, and #166's repair is what keeps that press from focusing it. Apart, one pull request's link-button rows can't fail, or the other's merge makes a press focus a disabled link button.
- **#167's repair is three changes, not one.** Deleting the rule ends the click-through in the three engines, and exposes the pressed shape of every disabled button and the state layer and ripple of a button disabled by its group. The `:active` and `:hover` rules and the ripple read the `disabled` custom state, which #404's one writer sets from both sources.
- **One question waits for the owner:** #166's Q1, whether `focus()` still focuses a disabled link element. The recommendation is that it does, and the rest of the plan is ready for an implementer.

## Inputs

#166 and #167 at revision 1, as drafted; #404 r1, whose property 1 gives a disabled link button's anchor `tabindex="-1"`; `repo:RF-71`'s ruling of 2026-11-22, the list items' measure for the same property; [`repo:RD-61`](../decisions/RD-61.md) property 3, which keeps `tabindex="-1"` on a disabled handle and accepts that `focus()` reaches it; the comment on #167 that relays the architect's ruling on #412: the ripple's check has to cover a group's `disabled`. Sources at `6579daf5c`: `core/src/traits/linkable.ts`, `material-x/src/button/` and its sheets, `src/core/animations/ripple/`, `src/fab/fab.ts`, `src/list/`.

## Readings

The [probe](probes/disabled-press.browser.test.ts.txt) puts each element in a wrapper `<div>` after a focused `<button>`, moves the pointer onto the centre of its `.host`, presses and releases, and then calls the element's `focus()`. It has four modes, each run as its own invocation in Chromium, Firefox and WebKit ([reading](checks/disabled-press.txt), [summary](checks/disabled-press-summary.txt)). The engines agree in every reading but the radius partway through its transition.

1. **`main`.** A disabled `mx-button`, `mx-link-button`, `mx-icon-button`, `mx-switch-button` and `mx-switch-icon-button` hit-test to the wrapper, which receives `pointerdown` and `click` targeted at itself. An `mx-button` and an `mx-link-button` in a disabled `mx-button-group` hit-test to the group, and the wrapper receives `pointerdown` and `click` targeted at the group. `mx-fab` hit-tests to itself and dispatches no `click`: it doesn't adopt the button's disabled sheet, and its native button is disabled. `mx-split-button` hit-tests to itself and dispatches no `click`, from either part: its parts' `.host` take no pointer, so the press lands on its group, and the split button is a disabled form-associated element. A disabled `mx-list-link-item` takes focus from a press, and `focusin` reaches the wrapper. `focus()` focuses a disabled `mx-list-link-item` and a disabled `mx-link-button`, alone and in a disabled group, and doesn't focus a disabled `mx-button`.
2. **`no-pe`: the disabled sheet's `pointer-events: none` removed from the adopted sheet, and nothing else.** Every element hit-tests to itself and no `click` reaches it or the wrapper. A link button's anchor stops its own click, and every other target is a disabled native button. But:
   - the pressed shape shows on every element but `mx-fab`: a small round button's radius goes from 20px to 8px, and the split button's trailing part's from 8px to its full shape;
   - a button disabled by its group alone, and each part of a disabled split button, show the hover state layer (`.ripple::before` at 0.08) and start the ripple (two `::after` animations per part);
   - a press focuses a disabled `mx-link-button`, alone and in a disabled group, which is #166.
3. **`no-pe+mousedown`: also, an anchor without `href` cancels its `mousedown`.** A press focuses no link element, and focus stays on the `<button>` that had it. `focus()` still focuses each of them.
4. **`no-pe+no-tabindex`: instead, an anchor without `href` has no `tabindex`.** A press focuses no link element, and focus goes from the `<button>` to `body`, as a press on a disabled native button moves it. `focus()` leaves focus on the `<button>`.
5. **An elevated button's elevation level stays 0** while disabled, pointed at and pressed, in every mode. An enabled one reads 1, 3 and 1.
6. **The probe's modes run apart.** Run in one page, Firefox kept the style it had computed before the probe edited the shared sheet, and a press still went through in the `no-pe` cases that followed `main`'s. Alone, Firefox reads as the other two.
7. **By the sources,** not run:
   - The pressed shape is `--_container-shape` in `:host(:active)` blocks: `default/main.css.ts` gives 8px, and `size/main.css.ts` gives the medium, large and extra large values under `:host(:state(<size>):active)`. A disabled host matches `:active` when a press reaches it. The disabled sheet sets no shape.
   - `split/main.styles.css` gives `mx-icon-button:active` the full shape and rotates `mx-icon:active` by 180°.
   - The ripple hides its layer on `:host([disabled])` and its script checks `host.hasAttribute('disabled')`. A group's `disabled` reaches a button only as the `disabled` custom state (`useButtonCore`'s `updateDisabled`). `mx-fab` has the attribute and not the state. A list item has both.

## Design

### DP-D1 — The disabled `.host` takes the pointer

The disabled sheet `src/button/styles/default/disabled.styles.css` loses `pointer-events: none`, and no rule takes a disabled element out of hit-testing (#167 property 1). `cursor: default` and `outline: none` stay.

### DP-D2 — No hover or press shape while disabled

While an element is disabled, from either source, the rules that the button family draws for hover and press don't apply: the `:host(:hover)` and `:host(:active)` blocks that `BUTTON_STATE_MAP` renders in each button sheet, the size sheet's `:active` blocks, and the split button's two `:active` rules on its parts (#167 property 2). Each reads the `disabled` custom state, which #404's one writer sets from both sources, and not the attribute or `:disabled`, which a group's `disabled` doesn't set. The form is free: a `:not(:state(disabled))` in the state map's `hovered` and `pressed` conditions is one way. The disabled colours don't change.

### DP-D3 — The ripple reads both sources

The ripple's sheet hides its layer, and its script starts nothing, when the host has the `disabled` attribute or the `disabled` custom state (#167 property 2). The attribute stays for `mx-fab`, which has no state. A list item has both, so its rows don't change.

### DP-D4 — A press doesn't focus a disabled link

`useDisableableLinkable` keeps a disabled anchor from taking focus from a press (#166 property 1), and the anchor stays out of the tab order (#166 property 2). By #166's Q1:

- **(b), recommended:** while disabled, the trait cancels the default of the anchor's `mousedown`, and the anchor keeps `tabindex="-1"`, as #404 property 1 states. The `disabled` JSDoc of `mx-list-link-item`, _"Disables navigation and focus"_, then says that it disables navigation, and focus by <kbd>Tab</kbd> or a press. `mx-link-button`'s, _"Disables interaction and removes navigation"_, holds.
- **(a):** while disabled, the anchor has no `tabindex`. The rows of #404 property 1 that read `tabindex="-1"` read no `tabindex`, and #166's body gains Q1's property for `focus()`. The JSDoc holds as it is.

The rest of the trait doesn't change: its click handler, `aria-disabled`, and the restored `href` and `tabindex`.

### DP-D5 — `mx-fab` and `mx-split-button`

Neither source changes apart from DP-D2's split rules. Both get #167's rows, because DP-D2 and DP-D3 change sheets and a script that they use.

## Tests by layer

The rows name no engine, and CI runs each in Chromium, Firefox and WebKit. A row presses with a real pointer at the centre of the element's `.host`, a split button's part's for a split button, and listens on a wrapper `<div>` in the bubbling phase. The witnesses are the bodies'. The implementer runs each and records it.

- **#167 property 1 and 2, `browser`:** for each element of #167 and each of its sources: `mx-button`, `mx-link-button`, `mx-icon-button`, `mx-switch-button` and `mx-switch-icon-button`, alone and in a disabled `mx-button-group` and `mx-connected-button-group`; `mx-split-button`; `mx-fab`. The press rows go in `tests/button/` and `tests/fab/` as the `test-component` skill places them. A table of elements and sources keeps them to one row each per property.
- **#166 property 1, `browser`:** `mx-link-button`, alone and in a disabled `mx-button-group`, with the press rows of #167; `mx-list-link-item` in `tests/list/list-item.browser.test.ts`, beside `repo:RF-71`'s disabled pointer rows.
- **What stays:** #404's anchor rows, `repo:RF-71`'s disabled list rows, and `repo:RD-61`'s handle rows pass unedited under (b).

## Size

`just size-reading` before and after on the same tree, recorded with the implementation, as `repo:RF-71`'s was. The rows that change are the button family's, `fab/fab`, the list items and `complete`. No row has a limit that the change could reach by reading.

## Stopping boundary

The implementer stops and returns to the architect if:

- a row that passes on `main` fails other than #404's `tabindex` rows under (a);
- #167's properties hold in an engine only with a rule that takes a disabled element out of hit-testing;
- DP-D3 shows or hides a ripple on `mx-fab` or a list item that `main` doesn't;
- a press on a disabled link button or link item focuses it, or navigates, in an engine, with DP-D4 in place.

## Not read

Touch and pen, whose `mousedown` comes after the press; Safari; forced colours; a keyboard activation of a disabled element; `mx-icon-button` and the switch buttons in a disabled group, which reach the same writer as `mx-button`; `mx-connected-button-group`; the drawn pixels.