# `@ydinjs/core` without `useEvents`, `useSlot` and `useKeyboard` — plan

**Status: decided as [`repo:RD-176`](../decisions/RD-176.md), with no question open. Ready for an implementer.** Written by the architect on 2026-12-13 for [`repo:RD-174`](../decisions/RD-174.md), and revised on 2026-12-14, on the coordinator's task, after the owner widened #739 to remove `useEvents` as well. `RD-176` supersedes `RD-174`, and this plan replaces the one for `RD-174` alone, which is at `6e13eb868`. The branch is `core/drop-use-slot-1`, from `origin/main` at `ee813207c`, with `origin/main` at `e1be99747` merged as `535fc62f7`. **Amended 2026-12-15,** on #755's feature proof, with `RD-176` property 8: rows W-9 to W-11 and [_The amendment's work_](#the-amendments-work) are new and wait for the implementer. **Amended 2026-12-15 a second time,** on #755's recheck: item 2 of that work is corrected, and [_The second amendment's work_](#the-second-amendments-work) is new and waits for the implementer. **Amended 2026-12-15 a third time,** on the feature proof of #782, the documentation unit: [_The third amendment's work_](#the-third-amendments-work) is new and waits for the implementer, on #782. Where `RD-176` and this plan differ, the decision governs. Size: _large_ by the work queue's table, because it spans `@ydinjs/core` and `@ydinjs/material-x` and a decision came first. The plan and its implementation share this branch.

## Input

- **#739:** core's `useSlot` and `useEvents` tie a component's listeners on its own host and shadow root to its connection, so events that arrive while the host is out are lost, and its listeners run after the page's once the element has been moved. #746, the documentation of when a listener uses `useEvents`, is closed as superseded by #739.
- **The owner's scope,** from a proposal that he approved, relayed by the coordinator, and how this plan answers each item:
  - _About 30 `useEvents` calls in about 24 files, and core's `useKeyboard`, `useClickActivation`, `useFormActivation` and `useRovingTabindex`:_ 32 calls in 23 files, in [the first table](#the-calls-of-useevents). `useKeyboard` is removed rather than converted (`RD-176`, _Rejected_).
  - _Listeners added at construction and kept for the element's lifetime:_ `RD-176` property 2.
  - _An audit of handlers that misbehave while the host is out:_ [the first table's _While out_ and _Ruling_](#the-calls-of-useevents), and `RD-176` property 5.
  - _An audit of listener order:_ [below](#the-order-of-the-listeners), and `RD-176` properties 3 and 4.
  - _The rule documented in `architecture.md`, and in `CONTRIBUTING.md` if it is a source convention:_ it is one. `RD-176` property 7, and a documentation unit of its own ([_Not in this unit_](#not-in-this-unit)).
  - _Witnesses: `RF-131`'s 29 rows, a move row, a disconnected click row for `mx-checkbox`, a mutation, a size reading:_ W-1, W-2, W-4 and W-8, each with its mutation, and W-3, W-5 to W-7 besides.
- **`RD-174`'s input** stands for `useSlot`: the proposal of Mx Architect Explainer that the owner approved, its rows, and the alternatives that `RD-174` rejected.

## Readings

At `e1be99747`, unless a line says otherwise.

- **`useEvents`** (`packages/core/src/controllers/useEvents.ts`) adds each listener at each connection with an `AbortController`'s signal, and aborts it at the disconnection.
- **Every target of a `useEvents` call is the host or a node of its shadow root.** Each target other than the host is found with `root.querySelector` in the component's own root, or is a hook's parameter that its callers find there (the tooltip's `popover` in `tooltip.ts:72` and `rich-tooltip.ts:112`).
- **The listeners that components add directly,** with `addEventListener` in `src`: `mx-chip-set`'s capture `remove` on the host (`chip/chip-set.ts:99`), `mx-navigation-rail`'s `transitionend` and `transitioncancel` on the host, `TabCore`'s `animationend` and `animationcancel` on its indicator, `usePress`'s `pointerdown`, `dragstart`, `keydown`, `keyup` and `focusout` on its target, `useChildren`'s two listeners on its slot, the tooltip's `slotchange` listeners, and `useDisableableLinkable`'s `click` on its anchor while disabled. **None shares a target, an event and a phase with a `useEvents` call,** so moving the `useEvents` listeners to construction changes no order between a component's own listeners. The document's listeners of `usePress`, held for one press, are the only listeners on a node outside a component's tree.
- **The platform while a control is out of the document** ([reading](checks/disconnected.txt), [probe](probes/disconnected.mjs)), the same in Chromium, Firefox and WebKit unless said:
  - a checkbox's `click()` changes its checkedness and fires `click`, and no `input` or `change`;
  - a button with a command on itself, in a shadow tree whose host is out, fires `command` at `click()` in two of the three engines, Chromium and WebKit. In the document it fires it in each, also with `type` `submit` or `reset` and no form owner;
  - a submit button of a form that is out submits nothing, and `requestSubmit()` submits nothing. A reset button resets the form in two engines and does nothing in Firefox;
  - a popover shown in an earlier task and removed with its host fires neither `beforetoggle` nor `toggle`. Shown in the task of the removal, it fires its `toggle` with `newState` `open` after the removal;
  - `showPopover()` throws `InvalidStateError`, and `hidePopover()` of a hidden popover throws nothing;
  - a dialog that is open and out fires `close` at `close()`;
  - at its target, a capture listener runs before a bubbling one that was added earlier.
- **`useFormActivation`'s submitter** ([the same reading](checks/disconnected.txt), section 9): after a `requestSubmit()` that an invalid form refuses, the capture listener for one `submit` stays, and the form's next submission by a native button names the host as its submitter, in each engine.
- **Core's row** _"should not submit the form for a click that a consumer cancelled first"_ (`tests/controllers/useFormActivation.browser.test.ts:77`) adds the consumer's listener before the host connects. Its fixture says so: _"a listener that it adds runs before the host's own"_.
- **`useSlot`'s calls** are as `RD-174`'s plan read them at `ee813207c`, at the same lines.

### The calls of `useEvents`

32 calls in 23 files. _While out_ names how an event can reach the listener while the host is out of the document, other than an event that the page creates and dispatches itself: _click_, a `click()` on the host or on an element of its light tree, a `<label>`'s activation included; _toggle_, a popover's `toggle` after a removal; _method_, a method of the component. The rulings are `RD-176` property 5.

| Call | Target | Events | While out | Ruling |
| --- | --- | --- | --- | --- |
| `core/…/useClickActivation.ts:19` | host | `click`, capture | click: replaced by the target's `click` | as in the document |
| `core/…/useFormActivation.ts:27` | host | `click` | click: submits or resets | at the target's command, and nothing while out (property 4, 5.1) |
| `core/…/useKeyboard.ts:32` | host or target | `keydown`, `keyup` | — | removed with the hook |
| `core/…/useRovingTabindex.ts:450` | host | `keydown`, `focusin`, `focusout` | — | as in the document |
| `button-group/connected-button-group.ts:124` | host | `focusin`, `keydown` | — | as in the document |
| `button/ButtonCore.ts:323` | host | `focusin`, `focusout`, `keydown` | — | as in the document |
| `button/SwitchCore.ts:115` | target | `command` | click, in the engines whose button fires its command while out | no `input` or `change` while out (5.1) |
| `button/split-button.ts:95` | trailing button | `click` | — | as in the document |
| `chip/chip-set.ts:62` | host | `keydown` | — | as in the document, and before `useRovingTabindex`'s, as now |
| `chip/chip-set.ts:111` | host | `focusout` | the `focusout` at a focused chip's removal, as now | as in the document |
| `chip/filter-chip.ts:96` | target | `command` | click, as `SwitchCore`'s | no `input` or `change` while out (5.1) |
| `chip/input-chip.ts:174` | remove button | `click` | — | as in the document |
| `chip/input-chip.ts:230` | host | `click` capture, `keydown`, `focusin`, `focusout` | click: replaced by the primary button's | as in the document |
| `chip/input-chip.ts:260` | each of the two buttons | `focus` | — | as in the document |
| `core/animations/ripple/ripple.ts:356` | host | `click`, `contextmenu`, `pointerdown`, `pointerleave`, `pointerup`, `pointercancel` | click: starts and ends a ripple on an element without a box | as in the document |
| `core/elements/CheckableCore.ts:201` | host | `keydown`, `keyup`, `blur`, `click` capture | click: replaced by the activator's | as in the document |
| `core/elements/CheckableCore.ts:255` | activator | `focusin` | — | as in the document |
| `core/elements/CheckableCore.ts:269` | activator | `command` | click, as `SwitchCore`'s | no `input` or `change` while out (5.1) |
| `dialog/dialog.ts:169` | dialog | `cancel`, `close` | method: `close()` fires the dialog's `close`, as a native dialog's | as in the document |
| `dialog/dialog.ts:193` | content slot | `scroll` | — | as in the document |
| `menu/menu-item.ts:88` | host | `click`, capture | click: stops a disabled item's | as in the document |
| `menu/menu.ts:167` | host | `click`, `toggle`, `keydown`, `focusout`, `focusin` | click: an item's, which hides only an open popover, a task later; toggle: `open`, whose `focus()` does nothing while out | as in the document |
| `search/search-bar.ts:70` | target | `focus` | — | as in the document |
| `search/search-view.ts:175` | field | `keydown` | — | as in the document |
| `search/search-view.ts:207` | dialog | `close` | method, as the dialog's | as in the document |
| `select/select.ts:408` | menu | `beforetoggle` | — (none at a removal) | as in the document |
| `select/select.ts:425` | host | `keydown`, `pointerdown`, `click`, `focusout` | click: on an option, chooses it; on an element of the `lead`, `label` or `support` slot, opens the menu, whose `showPopover()` throws | opens nothing while out (5.2); chooses as in the document |
| `slider/slider.ts:323` | input | `focus`, `input`, `change`, `keydown`, `pointerdown`, `pointermove`, `pointerup`, `pointercancel` | — | as in the document |
| `snackbar/snackbar.ts:104` | popover | `focusin`, `keydown` | — | as in the document |
| `text-field/TextFieldCore.ts:268` | field | `input`, `change` | — | as in the document |
| `tooltip/useTooltipBehavior.ts:175` | host | `pointerover`, `pointerout`, `focusin`, `focusout`, `pointerdown`, `pointerup`, `pointercancel`, `touchend`, `click` | click: on the anchor of a persistent tooltip, shows it, and `showPopover()` throws | shows nothing while out (5.2) |
| `tooltip/useTooltipBehavior.ts:266` | popover | `beforetoggle`, `toggle` | toggle: its listener already reads `host.isConnected` | as in the document |

### The calls of `useSlot`

As in `RD-174`'s plan, at the same lines at `e1be99747`:

| Call | Slot | Uses the nodes |
| --- | --- | --- |
| `core/src/controllers/useRovingTabindex.ts:444` | its `slot` option, a selector | yes, as `assigned`, and keeps the slot in `slot` |
| `material-x/src/core/polyfills/has-slotted.ts:30` | each slot given | yes, their count |
| `material-x/src/select/option.ts:90` | its default slot | yes, it observes each |
| `material-x/src/list/ListItemCore.ts:107` | `lead` | yes, for `lead-large` |
| `material-x/src/list/ListItemCore.ts:116`, `:117` | `trail`, `actions` | no |
| `material-x/src/text-field/TextFieldCore.ts:168` | each slot of each ARIA parameter, in a loop | no |
| `material-x/src/select/select.ts:377`, `:378` | `label`, `support` | no, `sync` takes no parameter |
| `material-x/src/slider/slider.ts:321` | `label` | no, `resolveReferences` takes no parameter |

## The order of the listeners

The owner's four, and the others whose order a page can see. _Today_ is with `useEvents`. _After_ is with `RD-176` property 2 alone, before property 4.

| Listener | Today | After | Ruling |
| --- | --- | --- | --- |
| `useCheckableBehavior`'s, `useSwitchBehavior`'s and `mx-filter-chip`'s `command` on the activator | runs as the button's activation behaviour, after the `click`'s dispatch, whatever the order of the listeners | the same | unchanged |
| `useClickActivation`'s and `useCheckableBehavior`'s capture `click` on the host | after each capture listener that the page added to the host before the connection, or before a move. That listener sees the `click` aimed at the host and then its replacement | before every listener that the page adds to the host. A listener on the host sees the replacement once | after, as `useCheckableBehavior`'s JSDoc says: every listener sees one `click`. W-2. _(2026-12-15:)_ That is every listener on the host and every bubbling one above it. A capture listener above the host sees the `click` and its replacement, and `mx-button` and `mx-icon-button`, which call the hook since item 3, gain that second `click`: `RD-176` property 8, W-9 to W-11 |
| `useFormActivation`'s `click` on the host | reads `defaultPrevented`, which shows only the cancellations of the listeners that ran before it | no listener that the page adds to the host runs before it, and core's row of a consumer's cancellation fails | moves to the native button's command (property 4). W-3 |
| the ripple's `click` on the host | reads forced colours, the host's disabled state and its own state, none of which a page's `click` listener changes | the same | unchanged |
| `useRovingTabindex`'s `keydown` on the host, which skips a key whose default was prevented | after a bubbling listener that the page added to the host before the connection | before it. The page cancels the controller's move from the item, as core's row _"should leave an arrow that an item prevented to the item"_ does, or in the capture phase | after |
| `mx-menu`'s `click` on the host | decides a task later whether to hide the menu (`RD-147`), so the order doesn't matter. Its comment says that its listener runs before the page's on the host, which holds only after a connection that came before the page's listener | the comment holds always | unchanged |
| a component's own listeners among themselves | in the order of their calls, the direct listeners before the `useEvents` ones | in the order of their calls | unchanged, by [the readings](#readings): no direct listener shares a target, an event and a phase with a `useEvents` call |

## The work

1. **Core removes `useEvents`, `useSlot` and `useKeyboard`.** The three modules, their `exports` entries, their `files.json` entries, their README rows, and `tests/controllers/useEvents.browser.test.ts`, `useSlot.browser.test.ts`, `useSlot.declaration.test.ts` and `useKeyboard.browser.test.ts`.
2. **Core's hooks.**
   - `useClickActivation` adds its capture `click` listener to the host directly.
   - `useRovingTabindex` finds its slot when it is called, from its `slot` option in `host.shadowRoot`, and adds its `slotchange` listener, which reads `assignedNodes()` into `assigned` and calls `read`. The `let slot!` that the callback filled goes. Its `keydown`, `focusin` and `focusout` listeners go on the host directly.
   - `useFormActivation(host, target)` takes the host's native button. It gives the button a command on itself, as `useSwitchBehavior` does (`target.commandForElement = target`, `target.command = '--activate'`), and submits or resets the host's form in the button's `command` listener, as its `click` listener does now, and only while the host is in the document. Its listener for the submitter is on the form only while `requestSubmit()` runs, so nothing stays when the form refuses the submission. A `click` aimed at the host reaches the button through `useClickActivation`, which the component calls. The JSDoc says both.
3. **material-x's components.** Each call of [the first table](#the-calls-of-useevents) becomes one `addEventListener` per event on its target, where the call was, with its options. Each call of [the second table](#the-calls-of-useslot) becomes a `slotchange` listener on its slot, and the four that use the nodes read `slot.assignedNodes()` in it. The imports of the removed hooks go. Besides:
   - `useCheckableBehavior`'s, `useSwitchBehavior`'s and `mx-filter-chip`'s `command` listeners fire `input` and `change` only while the host is in the document.
   - `mx-select`'s `click` listener opens the menu only while the host is in the document.
   - The tooltip's `click` listener shows the tooltip only while the host is in the document.
   - `mx-button` and `mx-icon-button` call `useClickActivation(this, target)` and `useFormActivation(this, target)` with their `.host` button.
4. **JSDoc, comments and the README.** Core's README says that a component calls its hooks in its constructor, where it says that every controller is registered with `use`. A comment or a JSDoc that names a removed hook, or says that a listener is added at a connection, says what the code does now. `useRovingTabindex`'s JSDoc says when its slot is read, if it says so through `useSlot` today.
5. **Nothing else changes:** no other handler, no other hook, no other behaviour. A listener gains no check other than those of item 3 (`CONTRIBUTING.md` §1.1).

## Rows and witnesses

The rows name no engine. Each is owed in Chromium, Firefox and WebKit: the implementer runs Chromium, and CI's `verify` runs the other two ([rule](../../.agents/docs/test-architecture.md#engines-in-development-and-in-review)). A mutation is read in each engine, and the report says in which it fails.

| # | Property | Row | Witness |
| --- | --- | --- | --- |
| W-1 | `RD-176` property 2, for the `slotchange` listeners that rows reach | `RF-131`'s 29 rows in `tests/slotted-content.browser.test.ts`, and core's `useRovingTabindex` row _"should choose the tab stop in a host that was built while out"_, pass with no change | **One mutation per call that a row reaches,** each the call's listener added at each connection and removed at the disconnection: `useRovingTabindex` fails core's row and the connected group's rows; `TextFieldCore` the label rows and the support and counter rows; `ListItemCore`'s lead the two large-image rows; `useHasSlottedPolyfill` the _"content is shown"_ rows where the polyfill is active |
| W-2 | `RD-176` property 3: the move | **New, in material-x:** a capture `click` listener that the page adds to an `mx-checkbox`'s host sees one `click` for each `click()` of the host, when the page added it before the host's first connection, when it added it after, and after the element has been removed and appended again | **Mutation:** `useCheckableBehavior`'s host listeners added at each connection and removed at the disconnection. The row fails for the listener added before the first connection and after the move, in each engine |
| W-3 | `RD-176` property 4 | **Core:** the row _"should not submit the form for a click that a consumer cancelled first"_ passes, its fixture with a native button; **new:** the consumer's listener added after the host connects, and after a move, cancels the submission, for a `click` of the host and for a `click` of the button; **new:** after an activation that an invalid form refused, the form's next submission by another button names that button as its submitter. **material-x, new:** a `click` listener that the page adds to an `mx-button` of type `submit` after it connects, and that cancels the click, prevents the submission | **Mutations:** the submission and the reset in a `click` listener on the host, as now, fail the rows of a listener added after the connection and after a move; the listener for one `submit`, as now, fails the refused submission's row |
| W-4 | `RD-176` property 5.1 | **New, in material-x:** a `click()` of an `mx-checkbox` that is out of the document fires one `click` at a listener on it, and no `input` or `change`. The same for an `mx-switch-button` and an `mx-filter-chip`. An `mx-button` of type `submit` in a form that is out submits nothing at `click()`, and once the form is in the document, its `requestSubmit()` has no submitter; one of type `reset` leaves the form's values | **Mutation per check:** each check of item 3 removed fails its rows in each engine whose button fires its command while out of the document ([reading](checks/disconnected.txt)). `mx-radio` and `mx-switch` share `mx-checkbox`'s check, in `useCheckableBehavior` |
| W-5 | `RD-176` property 5.2 | **New, in material-x:** a `click()` of an element in an `mx-select`'s `label` slot while the select is out, and a `click()` of a persistent tooltip's anchor while the tooltip is out, report no error | **Mutation per check:** each removed, the row fails in each engine |
| W-6 | `RD-176` properties 2 to 6: nothing else changes | Core's whole suite, and material-x's whole browser suite without the visual project, pass. The only rows that change are those that this table names and the four removed files | They pass at `e1be99747` |
| W-7 | `RD-176` property 1 | `rg -n 'useEvents\|useSlot\|useKeyboard' packages --glob '!**/node_modules/**'` finds nothing in source, tests, manifests or READMEs. `aube exec just typecheck`, `typecheck-declarations` and the docs build pass | A reading in the report |
| W-8 | The size | `aube exec just size` in `packages/core` and in `packages/material-x`, at the head and at its merge base with `origin/main`, in one run. The report gives each row that moves, in Brotli bytes, with its reason | A reading with no ceiling. The joint figure is booked (`CONTRIBUTING.md` §15) |
| W-9 | `RD-176` property 8.1 | **New, in material-x,** for `mx-button` and `mx-icon-button`: at a `click()` of the host, a capture listener on an ancestor sees two `click` events, and a listener on the host and a bubbling listener on the ancestor see one each | **Mutation per component:** its call of `useClickActivation` removed. The row fails, with one `click` at the capture listener |
| W-10 | `RD-176` properties 4 and 8.2 | **New, in core:** when a capture listener on the host's parent cancels the first `click` only, a `click()` of the host gives the target no `click`, and the parent's bubbling listener sees one `click`, cancelled. **New, in material-x:** with the same listener around an `mx-button` of type `submit`, the form isn't submitted. **The listener must cancel the first `click` only:** one that cancels each `click` also cancels the replacement, so the form isn't submitted with the defect either | **Mutation:** `useClickActivation` replaces a cancelled `click`, as at `850f1126e`. Both rows fail |
| W-11 | `RD-176` property 8.3 | **New, in material-x,** for `mx-button` and `mx-icon-button` of type `submit` in an `mx-button-group` with `disabled`, with no `disabled` of their own: a `click()` of the host fires no `click` at a listener on the host and submits nothing | **Mutation per component:** as W-9's. The row fails by the `click` at the host |

**No row is owed for a listener that the first table rules _as in the document_.** Each becomes an `addEventListener` at its call, read in review, and W-6 holds what it does in the document. `RD-174`'s ruling on the `slotchange` listeners that no row reaches stands.

## The amendment's work

Added 2026-12-15, for the implementer, on #755. `RD-176` property 8 is the contract, and the [reading](checks/host-click.txt) ([probe](probes/host-click.browser.test.ts.txt)) has each case at the head and with the repaired hook.

1. **`useClickActivation` leaves a `click` aimed at the host alone when it is already cancelled,** as `useCheckableBehavior`'s listener does. Nothing else in the hook changes. Its JSDoc states properties 8.1 to 8.3. Its sentence _"so consumers observe one native event sequence"_ goes, because a capture listener above the host sees both clicks.
2. **The `@event click` of `mx-button`, `mx-icon-button`, `mx-switch-button`, `mx-switch-icon-button` and `mx-filter-chip`** tells a page's author, in terms of the element and not of the hook:
   - a `click` aimed at the element itself is replaced unless a listener has cancelled it, so a capture listener above the element sees it and then its replacement. The four buttons name its sources as _"a `<label>`'s or the page's `click()`"_, as `mx-switch`'s JSDoc does. `mx-filter-chip` names the page's `click()` and no `<label>`, because it isn't form-associated. _(Corrected 2026-12-15 on `reviewer-4`: this item asked for the `<label>` in all five;)_
   - a disabled element fires no `click`, and for the four that a button group can hold, also when its group disables it.
3. **Rows W-9 to W-11,** with their mutations added to [`witnesses.mutations.ts`](witnesses.mutations.ts) and run in Chromium. CI and the recheck read the other engines.
4. **W-6 and W-8 again:** the suites that reach the hook pass, with no change to an existing row, and the report gives the size rows that move from `c9abb435b`.
5. **The records:** the report gains the amendment's results, and `RD-176`'s amendment paragraph gains its status sentence, naming #755. `reviewer-1`'s two JSON files go in the same push, so that `verify` can pass on the head.

No other component changes. `mx-input-chip`'s own listener stays (`RD-176` property 8).

## The second amendment's work

Added 2026-12-15, for the implementer, on #755, from `reviewer-4` of the [recheck](../reviews/drop-use-slot-1/recheck-claude.md#findings). `RD-176` property 8, as amended the second time, is the contract. Only JSDoc changes.

1. **What each `@event click` says of a `click` aimed at the element:**

   | Component | Sources that it names | A disabled element fires no `click` | Change |
   | --- | --- | --- | --- |
   | `mx-button` | a `<label>`'s or the page's `click()` | also when its button group disables it | none |
   | `mx-icon-button` | a `<label>`'s or the page's `click()` | also when its button group disables it | none |
   | `mx-switch-button` | a `<label>`'s or the page's `click()` | also when its button group disables it | none |
   | `mx-switch-icon-button` | a `<label>`'s or the page's `click()` | also when its button group disables it | none |
   | `mx-filter-chip` | the page's `click()`, and no `<label>` | with no group named | the sources |

   All five keep the rest: the `click` is replaced unless a listener has cancelled it, so a capture listener above the element sees it and then its replacement. For the chip, the sentence can begin _"A `click` aimed at the element itself, such as the page's `click()`, is replaced unless …"_.

2. **`useClickActivation`'s JSDoc** says that a `<label>`'s activation is a source when the host is form-associated. At `95cc91e8f` it names the `<label>` for every host.
3. **The records:** the report gains this work, and the second amendment's paragraph in `RD-176` gains its status sentence, naming #755.

No row and no mutation is owed, because no behaviour changes: the recheck's [probe](../reviews/drop-use-slot-1/checks/recheck-probe.txt) has the chip's `<label>` lines, each `[]`, and the four buttons', in each engine. `verify` passes on the new head.

## The third amendment's work

Added 2026-12-15, for the implementer, on #782, from the [feature proof](../reviews/component-listeners-docs-1/feature-proof-claude.md#findings) of the documentation unit. `RD-176`, as amended the third time, is the contract. Only the section _Component listeners_ of `CONTRIBUTING.md` changes. The [reading](checks/listener-order.txt) ([probe](probes/listener-order.browser.test.ts.txt)) has each case.

| Finding | What the section says |
| --- | --- |
| `reviewer-1` | The whole of property 8.3: a capture listener that runs before the component's still sees a `click` dispatched at a disabled host, and when it cancels that `click`, the later listeners get it, cancelled. Nothing is activated in either case |
| `reviewer-2` | Property 3: the component's listeners run before every listener that the page adds **once the host is constructed**. One that the page added before then, to an element that is upgraded later, runs first. The sentences on the replaced, the cancelled and the disabled `click` follow properties 8.1 to 8.3, and count a capture listener on the host from before its construction with those above the host |
| `reviewer-3` | Property 2's exception, by name: the drag controller of `mx-sortable-list` adds its two listeners to the host at each connection, because only the controller's destruction ends a drag without a landing. The rules on the order and on a host that is out of the document don't cover these two. No other component has an exception |
| `reviewer-4` | What the finding requires. This amendment doesn't change it |

**The records:** `RD-176`'s third amendment gains its status sentence, naming #782 for the section.

**Not on #782:** `useClickActivation`'s JSDoc, which is code and is #785. It starts once this amendment is on `main`. No comment in `useSortable` changes: it already says why each connection has its own controller. No row and no mutation is owed, because no behaviour changes.

## Stopping boundary

The implementer stops and returns to the architect, with the reading, if:

- a row that passes at `e1be99747` fails at the head, other than the four removed files and the fixture of W-3. A row of `mx-button` or `mx-icon-button` that reads the `click` of a host that is disabled, or what a capture listener above the host sees, is such a row. _(2026-12-15: the feature proof reached this case with no row, and `RD-176` property 8 decides it. An existing row that fails against property 8 still returns here;)_
- a mutation fails none of its rows in an engine where the table says that it should;
- a caller of a removed hook that the tables don't have is on `main` when the implementation starts, and it needs something other than a listener at its call.

The unit ends when W-1 to W-7 and W-9 to W-11 hold at the head in Chromium and in CI's `verify`, the mutations fail their rows, [the second amendment's work](#the-second-amendments-work) is done, W-8 is in the report, `RD-176`'s status sentence names the pull request, and the pull request is open with `Closes #739`.

## Not in this unit

- **The documentation unit** of `RD-176` property 7, with its own pull request, which merges with or after this unit's:
  - `CONTRIBUTING.md` Part I gains a section on a component's listeners, after _Component encapsulation_. It states `RD-176` properties 2 to 5 as source conventions: where each listener goes and how long it lives; that the component's listeners on its host come first, so a page cancels a component's handling from the event's target or in the capture phase; that work in place of a native control's activation behaviour runs at a native button's command; and what a listener does while the host is out. _(2026-12-15:)_ It also states property 8: a `click` aimed at the host is replaced by the native button's, unless it is cancelled, and a capture listener above the host sees both. A `<label>` aims one only at a form-associated host. _(2026-12-15, the third amendment:)_ It also says which listeners run before the component's, and names the one exception, as [the third amendment's work](#the-third-amendments-work) has it. It names `RD-176`, and the change record gains an entry.
  - `.agents/docs/architecture.md`'s _Controllers_ names no controller for events, slots or keys, and points to that section.
  - `.agents/docs/accessibility.md:183` no longer lists `packages/core/src/controllers/useSlot.ts` among the text field's sources.
- `useConnected`, the observers' hooks and `use` itself, which aren't listeners.
- An event that the page creates and dispatches itself at a host that is out of the document (`RD-176` property 5).

## Not read

- Safari, and screen readers.
- Whether a ripple that a `click()` starts while the host is out shows any part of itself when the host is appended soon after. The ripple's element has no box while out.
- Whether an `mx-select` removed while open keeps `:state(open)`: a removal fires no `beforetoggle` ([reading](checks/disconnected.txt)), and the select sets the state there. It is the same with `useEvents`, and this unit doesn't change it.
- The size before the implementation. W-8 reads it.
