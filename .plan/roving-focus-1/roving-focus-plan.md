# Roving focus that selection may or may not follow — plan

**Status: decided as [`repo:RD-111`](../decisions/RD-111.md), with no question open. Ready for an implementer.** Written by the architect on 2026-12-04, on the coordinator's task for #529, on `core/roving-focus-1` from `origin/main` at `138bb965a`. It is unit W2 of the landing site's components (`repo:RD-110`, on `repo/landing-design-1`, #528, not yet on `main`) and N5 of the [navigation report](../navigation-1/navigation-report.md#units-and-order). Where the decision and this plan differ, the decision governs. Size: medium.

## Inputs

- `RD-110` and the landing design plan's _The components the site needs_, on `repo/landing-design-1` at `4cd50b9dc`: W2 is what W4, tabs, needs. The toolbar (N7, J2) needs it too.
- The navigation report's _Selection and keyboard_ and N5, with the owner's answers to 481-Q1 to 481-Q5, which don't bear on N5.
- `packages/core/src/controllers/useRovingTabindex.ts`, its rows in `packages/core/tests/controllers/useRovingTabindex.browser.test.ts`, and its one user, `packages/material-x/src/button-group/connected-button-group.ts`, with its rows in `packages/material-x/tests/button-group/`.
- `CONTRIBUTING.md` §4, §6, §7 and §8, and `repo:RD-75` on what `@ydinjs/core` holds.
- No owner hypotheses for this unit.

## Readings

- **The spec copy at release `2026-12-01_23-50-07`,** read with the `use-m3-spec` skill:
  - [`components/tabs`](https://m3.material.io/components/tabs/accessibility), _Accessibility_: _"Keyboard/Switch: Tab, Space/Enter, Arrow"_, and _"Don't use Space/Enter for navigating tabs. Space/Enter is only used for completing actions."_ Arrows move focus, and Space or Enter selects.
  - The same page, _Guidelines_, on scrollable tabs: _"It's **not recommended** to loop a tab set where it scrolls infinitely. This can trap users who are navigating linearly with a screen reader."_ It is about a set whose scroll goes round, which a screen reader's linear reading never leaves. It isn't about arrow keys. The navigation report read it as _"Material advises against looping"_. That reading isn't kept: see `RD-111`'s _Rejected_ and the report's dated note.
  - [`components/toolbars`](https://m3.material.io/components/toolbars/accessibility), _Accessibility_: _"Tab or Arrows: Navigate between interactive elements"_, _"Focus lands on the first interactive element"_, and the `toolbar` role on the web. The page has horizontal and vertical toolbars.
- **The ARIA Authoring Practices,** read on 2026-12-04 by a fetch of the pattern pages:
  - [Tabs](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/): _"When focus moves into the tab list, places focus on the active `tab` element."_ The arrows wrap at both ends. A horizontal tablist _"does not listen for Down Arrow or Up Arrow"_.
  - [Toolbar](https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/): in a horizontal toolbar, Left and Right move, and Up and Down _"can duplicate Left Arrow and Right Arrow, respectively, or can be reserved for operating controls"_. A vertical toolbar is the same with the axes exchanged. Wrapping is optional. _"Typically, disabled elements are not focusable"_.
  - The tabs example's script wasn't read: its address answered 404.
- **The controller as it is,** at `138bb965a`:
  - It manages slotted elements that are `ControlledElement`, `Valuable`, `Checkable` and `Disableable`, and ignores the rest.
  - Its tab stop is the item of the host's `value`, else the item focus chose last, else the first. Focus entering an item moves the tab stop there. It is chosen again on the host's `value` attribute and the other changes `RD-111` property 3 keeps.
  - A key that lands on an item that isn't checked dispatches `input` (bubbling, composed) and then `change` (bubbling) at it. That is selection following focus, with no way to turn it off.
  - The four arrows move in every direction, and all four are mirrored in RTL. `Home`, `End` and the arrows act on any `keydown` at the host, whatever its source and whether or not its default was prevented.
  - The connected group's rows read the tab stop on `ArrowRight` and `End`. No group row reads the `input` and `change` that a key dispatches: core's rows read them.

## The decision in short

`RD-111` keeps one controller and moves three answers to the component that uses it: which slotted elements are its items, which item is current, and what a key's move selects. It adds the axis, the focus rule, and the conditions under which a key is the controller's.

|  | Connected button group | Tabs (W4) | Toolbar (N7) |
| --- | --- | --- | --- |
| Items | its buttons | its tabs | its controls |
| Current item | the button of `value` | the selected tab | none |
| A key's move | dispatches `input` and `change` | moves focus only | moves focus only |
| Axis | both | horizontal | horizontal or vertical |

W4 and N7 decide their own columns. This table only shows that each has an answer.

**The shape of the API is the implementer's,** within `CONTRIBUTING.md` and the properties: how the guard, the current item, the axis and the function are given, and how the component says that its current item may have changed. Two constraints:

- **A component that gives none of them gets roving focus over every slotted element,** both axes, no current item and no selection.
- **Saying that the current item may have changed is one call by the component.** The controller doesn't observe attributes on its behalf.

## Required properties and their witnesses

Every row is a browser row with real key presses and real focus, as the controller's rows are now. The core rows use fixture hosts. The rows name no engine.

| # | Property (`RD-111`) | Witness |
| --- | --- | --- |
| R1 | **Any element is an item.** Slotted elements with no trait are managed when the component gives no guard. With a guard, only the elements it accepts are managed. | A row with plain focusable elements: one tab stop, and the arrows move between them. A row whose guard rejects one element: it gets no `tabIndex` from the controller. The first fails on the base. |
| R2 | **The tab stop follows focus.** While focus is in an item that can take focus, that item is the tab stop, whatever the current item is. A focused item that is disabled loses it, as today. | A row: with the current item first, focus the third item and read the tab stop. A row: the component says its current item changed while focus is in another item, and the tab stop stays on the focused one. |
| R3 | **The tab stop returns when focus leaves.** Focus leaves the items for an element outside the host: the tab stop is the current item. With no current item, it stays on the item focus was in last. | A row with a current item: arrow to another item, Tab out, Shift+Tab back, and focus is on the current item. The same with no current item, and focus is on the last focused one. The first fails on the base. |
| R4 | **The component's signal.** With focus outside, the component changes its current item and says so: the tab stop moves to it at once, before any focus. | A row. It fails if the signal is ignored. |
| R5 | **Selection follows focus only when asked.** Without a function, arrows, `Home` and `End` move focus and dispatch nothing at the item. With one, it is called once per key that moves focus, with the item, and `document.activeElement` is that item when it is called. Tab, a click and `focus()` don't call it. | Rows for each. The first fails on the base, which dispatches `input` and `change`. |
| R6 | **The axis.** Horizontal: `ArrowLeft` and `ArrowRight` move, mirrored in RTL, and `ArrowUp` and `ArrowDown` move nothing and keep their default. Vertical: `ArrowUp` and `ArrowDown` move, and aren't mirrored in RTL, and `ArrowLeft` and `ArrowRight` move nothing and keep their default. Both: today's rows, unchanged. A change of axis between two keys applies to the second. | Rows per axis, in LTR and RTL. The horizontal and vertical rows fail on the base. |
| R7 | **A prevented key is the item's.** An item's own `keydown` listener prevents an arrow's default: focus doesn't move. | A row with a listener on the item. It fails on the base. |
| R8 | **A key from outside the items is ignored.** A focusable element in the host's shadow root, and a slotted element that the guard rejects, receive an arrow: focus doesn't move, and the default isn't prevented. | Two rows. They fail on the base. |
| R9 | **The rest is unchanged:** `Home`, `End`, wrapping, modifiers, disabled and hidden items, display changes, late definitions, clones and the slot selector. | The existing rows, with their fixture host giving the guard, the current item and the function that the group gives. |
| R10 | **The connected group keeps its behaviour** (`RD-111` property 7). An arrow onto a button that isn't checked dispatches `input`, with `bubbles` and `composed`, and then `change`, with `bubbles` and not `composed`, at that button. An arrow onto the checked button dispatches nothing. When the page sets `value` from them, the tab stop is the new button. When it doesn't, focus leaving the group returns the tab stop to the button of `value`. | Rows in `button-group.browser.test.ts`'s roving block. The events move from core's rows to the group's, since the group now dispatches them. |

**Core rows that change,** and no others: the row that ignores elements without the traits, which becomes R1's guard row; the rows that read `input` and `change`, which become R5's function rows and R10's; and _"should give the tab stop back to the item of the host value when focus moved it away"_, where focus is on another item, so R2 now gives that item the tab stop. If another existing row has to change, that is a stop.

**Witnesses for the implementer's report, in Chromium,** each mutation with the rows it fails:

- the trait filter restored: R1;
- the focused item not kept as the tab stop on a re-choice: R2;
- no re-choice when focus leaves: R3 and R10's last row;
- the component's signal ignored: R4;
- the function called on `focusin` as well as on keys: R5;
- the axis ignored, four arrows always: R6;
- the prevented-default check removed: R7;
- the source check removed: R8;
- the group's function removed: R10.

**Engines.** Focus, Tab order, `focusout`'s related target and its retargeting across shadow roots differ between engines, so the unit asks for a feature proof. No row has an engine condition.

## Work

1. `packages/core/src/controllers/useRovingTabindex.ts` as `RD-111` says, with its JSDoc. The published comment states the properties a caller relies on: the items, the tab stop's order, the axes, the key conditions and when the function is called.
2. `packages/core/README.md`: the row's purpose becomes roving focus over a composite's items, with or without selection following focus.
3. Core's rows as above.
4. `packages/material-x/src/button-group/connected-button-group.ts`: the guard, the current item, the signal on `value`, and the function. R10's rows. Rebuild core before material-x's typecheck (`handoff.md`).
5. A report in this directory: the witnesses' failing rows, the size reading, and `verify`'s state on the head.
6. `RD-111`'s status sentence once the pull request has its number. The pull request says `Closes #529`.

## Size

No limit applies before the first release (`repo:RD-24`). The report gives Brotli for `@ydinjs/core/controllers/useRovingTabindex.js`, and for material-x's `button-group/connected-button-group` and `complete`, by composition (`CONTRIBUTING.md` §15).

## Not in this unit

- **Tabs and toolbars,** and their roles, `aria-orientation` and activation. W4 and N7 use the controller.
- **Leaving a nested group by an arrow,** such as a connected group inside a toolbar. Property 4 keeps a key that the inner group handles away from the outer one, and N7 decides what a toolbar does at an inner group's ends.
- **A text field in a toolbar.** Its caret keys aren't prevented, so a horizontal toolbar would take `ArrowLeft` and `ArrowRight` from it. N7 decides, with the guard or a key condition of its own.
- **Disabled items that take focus,** and a wrap option (`RD-111`, _Rejected_).
- **`ArrowUp` and `ArrowDown` in RTL on both axes.** Today both are mirrored with the horizontal arrows, and rows read it. Native radio buttons, as far as is known here, mirror only the horizontal ones. The unit keeps today's behaviour, and the closing message proposes the question as a finding.

## Stopping boundary

The implementer stops and returns to the architect if any of these happen:

- a row needs an engine condition;
- focus leaving the items can't be told without a timer or a poll of `document.activeElement`;
- the group's behaviour changes beyond `RD-111` property 7's one difference;
- an existing row other than the three named above has to change;
- the component's function needs more than the item.

## The extension for search, and the repair of #536, 2026-12-04

**By the architect,** on the owner's answers W2-Q3 (a) and 536-Q1 (a), relayed by the coordinator: both join this unit. [`repo:RD-116`](../decisions/RD-116.md) adds nested items and ends that stop, for search's S12 (`repo:RD-113` property 9, on `material-x/search-1` at `4af9ff1e7`). [`repo:RD-117`](../decisions/RD-117.md) repairs #536. The input is #538's head at `50fa24f75`, where `RD-111` is implemented. The API's shape is the implementer's, as it was for `RD-111`: how a component asks for nested items and stopping ends, and how it gives the end function.

**What search takes from it,** so that W3's plan can read it: a guard for the interactive list items, nested items, the `vertical` axis, ends that stop, and an end function that focuses the field at the first item. ArrowDown in the field is the view's own key, because it doesn't come from an item. The view focuses the first item itself, and focus entering it makes it the tab stop (`RD-111` property 3). What ArrowDown does on the last item is W3's.

### Required properties and their witnesses

The rows are core's browser rows with fixture hosts, except R15's, and name no engine.

| # | Property | Witness |
| --- | --- | --- |
| R11 | **Nested items are one group** (`RD-116` property 1). A host's slot holds two containers that its guard rejects, each with two items that the guard accepts. With nested items, the containers get no `tabIndex`, one of the four items is the tab stop, and ArrowDown from the first container's last item moves to the second container's first item. Without the request, only assigned elements are items, as before. | Rows. The first fails on `50fa24f75`. |
| R12 | **Changes in the subtrees** (`RD-116` property 1). An item added inside a container is an item at once: with no item focused, it gets the tab stop when it comes first. A removed item leaves the group. `hidden` set on a container takes its items out of the keys and the tab stop, and its removal brings them back. An item's own `disabled` set inside a container takes it out. | A row each. They fail with the subtrees unobserved. |
| R13 | **Ends that stop** (`RD-116` property 2). With stopping ends, ArrowUp on the first item and ArrowDown on the last move nothing and don't prevent the default. With an end function too, it is called once with the first end and the event, or the last end and the event, and focus moves only as it moves it. `Home` and `End` act as before. Without stopping ends, the arrows wrap, as before. | Rows on the `vertical` and `horizontal` axes. They fail on `50fa24f75`. |
| R14 | **Vertical keys aren't mirrored on `both`** (`RD-117` property 1). In `rtl`, ArrowUp moves to the previous item and ArrowDown to the next, and ArrowLeft and ArrowRight stay mirrored. | Two rows that replace _"should mirror ArrowUp to next-item navigation in RTL"_ and _"should mirror ArrowDown to previous-item navigation in RTL"_. They fail on `50fa24f75`. |
| R15 | **The group in `rtl`** (`RD-117` property 2). In `mx-connected-button-group` with `dir="rtl"`, ArrowUp moves focus to the previous button and ArrowDown to the next. | Two rows in `button-group-rtl.browser.test.ts`. They fail on `50fa24f75`. |

**Core rows that change,** and no others: the two RTL rows that R14 replaces. Every other row of `RD-111`'s passes unchanged.

**Witnesses for the report, in Chromium:**

- nested items read from the assigned elements alone: R11 fails;
- the subtrees unobserved: R12 fails;
- an ancestor's `hidden` not read: R12's container row fails;
- wrapping kept with stopping ends: R13 fails;
- the end function not called: R13 fails;
- ArrowUp and ArrowDown mirrored again on `both`: R14 and R15 fail.

**Engines.** Mutation observation, `hidden` and the keys' order differ between engines, so the feature proof repeats R11's to R13's mutations in the three engines, as for `RD-111`.

### Work

1. `useRovingTabindex.ts` and its JSDoc, which states the nested items, the hiding rule, the stopping ends and the end function, and the `both` axis as `RD-117` says.
2. The rows above, with the core rows that R14 replaces.
3. The report gains a section for this pass: the API's additions, the witnesses and `verify`'s state on the new head. The size reading is taken again.
4. The status sentences of `RD-116` and `RD-117`, with #538. The pull request's description gains `Closes #536`.

### Stopping boundary

`RD-111`'s stopping boundary applies, and the implementer also stops and returns to the architect if:

- nested items need a shadow tree searched;
- the subtrees can't be followed without polling;
- an existing row other than the two that R14 replaces has to change.

## Feature proof's rulings, 2026-12-05

On the [proof](../reviews/roving-focus-1/feature-proof-claude.md) of `caba955d0`, by Mx Reviewer B, ruled by the architect on the coordinator's task, at `d8603776f`. `verify` passed on `caba955d0` (run 47532117871), and no visual row changes. **`RD-111`, `RD-116` and `RD-117` stand, and no decision changes.** reviewer-1 to reviewer-4 are repaired on this branch and none outlives it, so none is registered.

- **reviewer-1 (B), accepted.** R12 gains a row: a nested item under a container whose computed `display` is `none`, with no `hidden` attribute, is passed by the arrows and leaves the tab stop at the next observed change. It is the proof's first probe as a row. **Witness:** M18 fails it in Chromium.
- **reviewer-2 (B), accepted.** R10 gains a group row: with focus outside `mx-connected-button-group`, a `value` that the page sets moves the tab stop to the button of the new value at once, before focus returns. It is the proof's second probe as a row. **Witness:** M19 and the group's M4 fail it in Chromium.
- **reviewer-3 (A), accepted, and repaired here before the merge.** The proof's reading holds: a reaction to `customElements.whenDefined()` per element keeps each element whose name is never defined reachable, with its subtree, for as long as the page lives, and search replaces its results at each keystroke. Awaiting a nested element's definition stays, because a guard may accept an element only once it is defined, and `RD-111` property 2's _"Late definitions are handled as before"_ covers nested items under `RD-116`. Its bound is R16:

  | # | Property | Witness |
  | --- | --- | --- |
  | R16 | **Waits for late definitions hold no element.** With or without nested items, the controller waits at most once per custom element name at a time, and a wait keeps no element reachable. An element that leaves the items, or the subtrees with nested items, isn't kept reachable by the controller, whether or not its name is ever defined. A wait may keep the host reachable until its name is defined. | A core row with nested items replaces a container's content five times, each time with a new element of a name that is never defined. `customElements.whenDefined` is wrapped for the row and counts its calls per name: one for that name. It fails at `caba955d0`, with five. |

  The rows of late definitions, clones and upgrades, from _"should manage items defined after the host is connected"_ to _"should not reject for a customized built-in element that is not defined"_, _"should not give the tab stop to a hidden item of a later definition"_ and _"should manage a nested item defined after the host is connected"_, pass unchanged. M16 still fails the nested one. The JSDoc states the bound if it states the waits.

- **reviewer-4 (C), accepted.** The report's two _Engines_ sections name the head that the implementer's verification read and `verify`'s state there, pending or its result. The repair's head is new, so the report names it.
- **reviewer-5 (C), the shape stands.** One function with options stays the controller's API, and the connected group pays for `nested` and the stopping ends.
  - **The figure:** the extension's +239 B Brotli for the controller is the nested walk and its observation, the ancestor walk, the stopping ends and the end function. The ancestor walk serves every component, because `canTakeFocus` walks from any item to the host. No reading separates the options' own share. After the whole unit, the controller is 1559 B against `main`'s 1651, and the group 4507 B against 4173.
  - **Why it stands:** items nested in containers are one of the two item sources of composites, as the grouped listbox and the grouped menu are (`RD-116`'s reason), and the stopping ends are a few branches. Making `nested` pay for itself takes a second public entry, such as an item reader that the component passes in, and the reader would carry the choice of what to observe, which is the controller's. That is a second contract over the controller's internals, for bytes that no reading has isolated. No limit applies before the first release (`repo:RD-24`).
  - **When it reopens:** a size pass that measures the options' share in a composition that doesn't use them, and proposes a split with that figure, as `CONTRIBUTING.md` §13 makes a design finding.

### The implementer's list

On `core/roving-focus-1`, from `d8603776f`.

1. `useRovingTabindex.ts`: the waits as R16 says. How is the implementer's.
2. The rows: R16's, reviewer-1's and reviewer-2's, each failing at `caba955d0` or under its mutation in Chromium, with the witness recorded in the report.
3. The report: a section for this pass, with the witnesses, the size reading taken again, and the head and `verify`'s state there (reviewer-4).
4. **Stop** and return to the architect if R16 can't hold without changing a late-definition, clone or upgrade row, or if a guard that accepts undefined elements loses an item.

**A recheck is owed,** because the source changes. It reads R16 against its witness and M16 in the three engines, and checks that reviewer-1's and reviewer-2's rows fail under M18 and M19.
