# Roving focus that selection may or may not follow — implementer's report

**Written 2026-12-04 by the implementer, on `core/roving-focus-1` from `02021a181`,** on the coordinator's task for #529. It implements [`repo:RD-111`](../decisions/RD-111.md) as the [plan](roving-focus-plan.md) says, and none of the plan's stopping conditions arose.

## The API

`useRovingTabindex(host, options?)` returns the function that says the current item may have changed. The options are each optional:

| Option | What it is | The connected group gives |
| --- | --- | --- |
| `slot` | selector of the slot, the first `slot` by default | nothing |
| `isItem(element)` | the type guard; without it, every assigned HTML element | its trait check, as the controller's was |
| `getCurrent(items)` | the current item, called with the items at each choice of the tab stop | the member whose `value` is the group's |
| `getAxis()` | `horizontal`, `vertical` or `both`, read at each key; `both` by default | nothing |
| `onKeyFocus(item)` | selection following focus, called once focus is on the item that a key moved it to | `input` and then `change` at a member that isn't checked |

The group calls the returned function from `useAttributes` on `value`. `getCurrent` takes the items so that a component finds its current item without a second walk of its slot. The default guard accepts `HTMLElement`, so an SVG element in the slot isn't an item: the controller sets `tabIndex` and calls `focus()` on its items.

**Focus leaving the items** is a `focusout` at the host whose related target, retargeted to the host's tree, is in no item. That holds for focus that moves to the host's own shadow tree as well as to the page. No timer and no poll is used. A probe in Chromium confirmed both: Tab from an item to a control in the host's shadow root, then Shift+Tab, lands on the current item.

## Rows

Core rows, in `packages/core/tests/controllers/useRovingTabindex.browser.test.ts`. The fixture host gives the group's guard and current item, and signals on `value`, unless a row gives its own options. It gives no `onKeyFocus` of its own: no existing row reads one, and the R5 rows give theirs.

- **The three named rows changed,** and no other existing row:
  - _"should ignore slotted elements that do not implement the required traits"_ is now R1's guard row, _"should leave a slotted element that the guard rejects alone"_, and reads that the element has no `tabindex` attribute;
  - the three rows that read `input` and `change` are removed. R5's rows replace them in core, and R10's in the group;
  - _"should give the tab stop back to the item of the host value when focus moved it away"_ is now _"should keep the tab stop on the focused item rather than the item of the host value"_.
- **New rows:** R1 (`items without a guard`), R2 (`the tab stop while focus is in an item`), R3 (`focus leaving the items`), R4 (`the component's signal`), R5 (`selection following focus`), R6 (`axis`), R7 and R8 (`keys that are not the controller's`). R3's and R5's Tab rows press real keys through `vitest/browser`, with text fields outside the host so that every engine's Tab reaches them. The fixture's shadow-root control is out of the Tab order for that reason.
- **Group rows** for R10 are in `packages/material-x/tests/button-group/button-group.browser.test.ts`, under _"mx-connected-button-group selection following focus"_.

In Chromium: core's 442 rows and material-x's `tests/button-group` 315 rows pass.

**The new rows weren't run on the base.** Its signature takes a slot selector where the rows pass options, so they can't run there. The mutations below are what shows that each row discriminates.

## Witnesses

Each mutation applied alone to the head, then the core file or the group's `button-group.browser.test.ts` run in Chromium. Core was rebuilt for the group's run of the third mutation. Script: a scratch file, not kept.

| Mutation | Rows that fail |
| --- | --- |
| The trait filter restored (the default guard accepts only elements with `checked` and `value`) | R1's two rows, R4, R5's five function rows, R6's eight moving rows and its axis-change row: 17 |
| The focused item not kept on a re-choice | R2 _"should stay on the focused item when the current item changes"_, and the changed late-definition row: 2 |
| No re-choice when focus leaves | R3 _"should give the tab stop back to the current item"_; in the group, R10 _"should give the tab stop back to the button of the value when focus leaves"_ |
| The component's signal ignored (the returned function does nothing) | R4, and two rows whose fixture signals on `value`: 3 |
| The function called on `focusin` as well as on keys | R5's six function rows |
| The axis ignored, four arrows always | R6's four rows that leave a key to the page, its two vertical RTL rows, and _"should read the axis at each key"_: 7 |
| The prevented-default check removed | R7 |
| The source check removed (a key from outside the items moves from the tab stop) | R8's two rows |
| The group's function removed | R10's event row, and _"should keep the tab stop on the button of the value that the page sets"_ |

R3's row without a current item doesn't fail when focus leaving re-chooses nothing, since the tab stop is already on the item focus was in last. R2's first row, _"should be the focused item rather than the current one"_, passes with the focused item dropped from the re-choice, since `focusin` gives that item the tab stop.

## Size

Brotli bytes, before at `02021a181` and after on the head.

| Composition | Before | After | Delta | Why |
| --- | --: | --: | --: | --- |
| `@ydinjs/core/controllers/useRovingTabindex.js` | 1651 | 1320 | −331 | the trait imports, `useKeyboard`, `useAttributes` and the events leave the controller |
| material-x `button-group/connected-button-group` | 4173 | 4251 | +78 | the guard, the current item, the signal and the events move into the group |
| material-x `complete` | 40775 | 40726 | −49 | the same, with the traits shared with other components |

The material-x rows are `just size-reading`'s, which is size-limit's. Core has no size-limit row for the controller, so its figures are the built `controllers/useRovingTabindex.js` bundled and minified by esbuild, then Brotli at quality 11. Minified, it is 4543 bytes before and 3180 after. No limit applies before the first release (`repo:RD-24`).

## Engines

Chromium only, as the rule says. The unit asks for a feature proof, since focus, Tab order and `focusout`'s related target differ between engines. No row has an engine condition. `verify`'s state on the head is in the pull request.

## Proposed finding

**`ArrowUp` and `ArrowDown` are mirrored in RTL on the `both` axis,** with the horizontal arrows, as before this unit. Native radio buttons, as far as is known here, mirror only the horizontal arrows. The plan kept today's behaviour and asks for the question to be proposed as a finding, for the architect to register.
