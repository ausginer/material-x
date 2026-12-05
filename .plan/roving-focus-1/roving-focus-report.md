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

## The extension for search, and the repair of #536

**Written 2026-12-05 by the implementer, on `core/roving-focus-1` from `9e0922b03`,** on the coordinator's task. It implements [`repo:RD-116`](../decisions/RD-116.md) and [`repo:RD-117`](../decisions/RD-117.md) as the plan's [extension](roving-focus-plan.md#the-extension-for-search-and-the-repair-of-536-2026-12-04) says. None of its stopping conditions arose: no shadow tree is searched, the subtrees are followed by one `MutationObserver`, and no existing row other than the two that R14 replaces changed.

### The API's additions

| Option | What it is |
| --- | --- |
| `nested` | the items are the elements that `isItem` accepts among the assigned elements and their light-DOM descendants, in tree order, as one group |
| `stopAtEnds` | an arrow that would move past the first or the last item that can take focus moves nothing and doesn't prevent its default |
| `onEnd(end, event)` | called, when the ends stop, with `'first'` or `'last'` and the key's event. It may move focus and prevent the default |

`RovingEnd` is the type of `end`. The `both` axis mirrors only `ArrowLeft` and `ArrowRight` in `rtl`. Search's view gives `isItem`, `nested: true`, `getAxis: () => 'vertical'`, `stopAtEnds: true` and an `onEnd` that focuses the field at `'first'`.

**Hiding.** An item can't take focus while it, or an element between it and the host, has `hidden` or a computed `display` of `none`. The walk stops at the host, so for an item that is an assigned element it reads the item alone, as before. Only the item's own `disabled` counts.

**Changes in the subtrees.** With `nested`, the observer watches each assigned element's subtree for added and removed nodes and for `hidden` and `disabled`. A change of nodes reads the items again, and an attribute change chooses the tab stop again. Without `nested`, it watches the items' two attributes, as before.

**Late definitions.** A nested custom element that isn't defined is awaited like an assigned one, so an item whose class is defined later is managed once it is. Each element is awaited once: a result list that changes at each keystroke doesn't add a wait per change. The row _"should manage a nested item defined after the host is connected"_ covers it. The plan doesn't name it: it follows from `RD-111` property 2's _"Late definitions are handled as before"_, which `RD-116` keeps.

### Rows

Core, in `useRovingTabindex.browser.test.ts`:

- **R11 and R12** under _"nested items"_: two `div` containers that the guard rejects, each with two buttons, on the `vertical` axis. R11's rows read that the containers get no `tabindex`, that the four buttons have one tab stop, that `ArrowDown` crosses from the first container to the second, and that without `nested` only the slotted button is an item. R12's rows add an item first in a container, remove one, hide a container, show it again, pass a hidden container's items on an arrow, and disable an item in a container. The late-definition row is there too.
- **R13** under _"ends that stop"_: on the `vertical` and `horizontal` axes, each end, with no function and with one, a function that moves focus outside, one that prevents the default, and `Home` and `End`. The wrapping rows that were there already are the rows without stopping ends.
- **R14:** _"should mirror ArrowUp to next-item navigation in RTL"_ and _"should mirror ArrowDown to previous-item navigation in RTL"_ are now _"should not mirror ArrowUp in RTL"_ and _"should not mirror ArrowDown in RTL"_.

**R15,** in `packages/material-x/tests/button-group/button-group-rtl.browser.test.ts`: _"mx-connected-button-group vertical arrow keys, dir="rtl" on the group"_, one row each for `ArrowUp` and `ArrowDown`.

In Chromium: core's 529 rows and material-x's `tests/button-group` 317 rows pass, with core rebuilt.

### Witnesses

Each mutation applied alone to the head, then the core file run in Chromium. For the last, core was rebuilt and the group's `tests/button-group` run too. Script: a scratch file, not kept.

| Mutation | Rows that fail |
| --- | --- |
| Nested items read from the assigned elements alone | R11's two rows on the items, R12's six rows, and the late-definition row: 9 |
| The subtrees unobserved (with `nested`, the items' attributes observed, as without it) | R12's added, removed and hidden-container rows: 3 |
| No element between the item and the host read for `hidden` or `display` | R12's hidden-container row and its arrow row: 2 |
| Wrapping kept with stopping ends | R13's four rows that move nothing, its four end-function rows, and the row where the function moves focus: 9 |
| The end function not called | R13's four end-function rows, the row where it moves focus, and the row where it prevents the default: 6 |
| `ArrowUp` and `ArrowDown` mirrored again on `both` | R14's two rows; in the group, R15's two rows |

With the subtrees unobserved, R12's row that shows the container again passes, since the tab stop never left the first item, and the disabled row passes, since the item's own attributes are still observed. Two of R11's rows pass under every mutation: the one on the containers, since no form gives a container `tabindex`, and the one without `nested`, which is `50fa24f75`'s behaviour. Its two rows on the items fail on `50fa24f75` as the first mutation shows, since `50fa24f75` takes the items from the assigned elements alone. The wrapping mutation is `50fa24f75`'s behaviour for R13, and the last is its behaviour for R14 and R15.

### Size

Brotli bytes, before at `8de7cbec0`, whose `packages/` is `50fa24f75`'s, from the table above, and after on the head, read the same way.

| Composition | Before | After | Delta | Why |
| --- | --: | --: | --: | --- |
| `@ydinjs/core/controllers/useRovingTabindex.js` | 1320 | 1559 | +239 | the nested walk and its observation, the ancestor walk, the stopping ends and the end function |
| material-x `button-group/connected-button-group` | 4251 | 4507 | +256 | the controller's growth; the group gives none of the new options |
| material-x `complete` | 40726 | 40920 | +194 | the same |

The controller's minified size is 3710 bytes, from 3180. The group pays for `nested` and the stopping ends without using them: the options are read inside one function, so a bundler can't drop them. No limit applies before the first release (`repo:RD-24`).

### Engines

Chromium only. The feature proof repeats R11's to R13's mutations in the three engines, as the plan says. `verify`'s state on the head is in the pull request.
