# The interactive list items' press on the runtime spring — plan

**Status: decided as [`repo:RD-164`](../decisions/RD-164.md), with no question open. The work below is ready for an implementer.** Written by the architect on 2026-12-11, on the coordinator's task for #686, on `material-x/spring-list-press-1` from `origin/main` at `f59553231`. Where `RD-164` and this plan differ, the decision governs. Size: medium. It changes the list items' sheets, tokens and behaviour, and moves the button family's press module into material-x's `src/core/` with no change to its behaviour.

## Input

- **The task:** decide what the next unit of #520 contains, among #523, the switch handle, #686, the list items' press, and anything that #520 still owes first.
- **#520's units so far:** S1, #524 (`repo:RD-106`, `RD-107` points 1, 2 and 5); S2, #698 (`repo:RD-156`), the button family's press; #709's row, #715. The [spring motion plan](../spring-motion-1/spring-motion-plan.md) and the [press plan](../spring-press-1/spring-press-plan.md), whose section _Left for S3_ proposes #686.

## What this unit contains, and why

**This unit is #686 alone.** #523 follows as a unit of its own, and #520 owes nothing before either.

- **#520 owes nothing else first.** `RD-107` point 3 puts a value that a gesture retargets on the runtime spring. At `f59553231`, the values that a press changes with a motion are the button family's corners and paddings, done by #698, the list items' corners, and the switch handle's size. The other pressed values have no motion:
  - the chips' corners don't move, by the owner's answer to [`repo:RD-154`](../decisions/RD-154.md)'s Q1 (property 13);
  - the search bar has no motion of its own (`search/styles/bar/tokens.ts`);
  - the slider's pressed handle width and the checkbox's pressed outline width have no transition;
  - the menu, navigation and select items change only colours on `:active`.
- **#686 first.** It is medium and needs no reading in an engine that `RD-156`'s readings don't already give. It moves the press module into `src/core/`, which #523 can then take, and it names the exception to `repo:RD-125` that the module's listeners have needed since #698.
- **#523 on its own.** It is large and has its own design questions: the switch takes focus on its host, not on its `<button>`, so `RD-156`'s key source doesn't reach it as it is, and whether the handle's position becomes a runtime value is still open. Joining it to #686 would make one large pull request wait on the switch's readings. The section [Left for #523](#left-for-523) lists what its plan starts from.

## Readings

All at `f59553231`.

- **The tokens,** from tproc's store. `md.comp.list.list-item.container.expressive.shape` is 4px, `hovered` 12px, `focused` 16px, `pressed` 16px and `disabled` 4px. Each `selected` state is 16px. No `md.comp.list` token names a spring. `md.sys.motion.spring.fast.spatial.stiffness` and `.damping` are 800 and 0.6 in the expressive scheme.
- **[The compiled sheets](checks/list-sheets.txt),** with `just debug`:
  - the item's main sheet, which `mx-list-item` shares with the interactive items, sets the corner on `:host`, `:host(:hover)`, `:host(:focus-within)`, `:host(:active)` and `:host(:state(disabled))`. The interactive sheet sets it for each selected state, `:host(:state(selected):active)` included. The token package renders no dragged corner;
  - `.host` draws the corner, and so does the host while `actions` has content (`:host:has(.actions:has-slotted)`, or `:state(has-actions)` from the polyfill). Each has `transition: border-radius` on `--md-list-item-press-duration` and `-easing`, which fall back to the table's `expressive.fast-spatial` row, 348 ms;
  - `mx-list-item`'s static sheet draws the corner with no transition, so its corners change at once on hover, focus and `:active`.
- **The press module,** `src/button/press.ts`, with `src/button/press.runtime.ts`:
  - `usePress(host, target, isDisabled, onChange?)` moves the host's `--_press` with `Spring`, from `--_press-stiffness` and `--_press-damping`. Its keyboard source exists when `target` is an `HTMLButtonElement`. It takes the ripple's `TOUCH_DELAY_MS` from `src/core/animations/ripple/ripple.ts`;
  - from a press's `pointerdown` to its end, it listens on `host.ownerDocument` in the capture phase for `pointerup` and `pointercancel`. No decision names that as an exception to `RD-125` property 1;
  - the runtime module registers `--_press`, `--_squeeze-before` and `--_squeeze-after` as `<number>`, and the button's corner and space values as `<length>`. `CSS.registerProperty` throws `InvalidModificationError` for a name that is already registered, so a second module that registered `--_press` would throw when both load.
- **`@ydinjs/drag`** takes the pointer's capture on its root for a drag (`packages/drag/src/kernel/session.ts`, `setPointerCapture`) and listens for `lostpointercapture`. Its lift keeps the visual's transitions of custom properties and drops the others (`packages/drag/src/lift.ts`).
- **The rows today:**
  - `tests/list/list-item.spec.browser.test.ts`, _press transition contract_, reads `.host`'s `transition` as `border-radius` on the table's fast spatial row;
  - `tests/reduced-motion.browser.test.ts` has a case _mx-list-button-item, pressed_ that expects `border-radius`, and a public duration row for `--md-list-item-press-duration`;
  - `tests/list/list-item.browser.test.ts`, _disabled pointer input_, reads that a disabled item keeps its shape when hovered and pressed.

  No row reads the pressed corner's value or its course.

- **[`press-extent.ts`](probes/press-extent.ts)** ([output](checks/press-extent.txt)), from `RD-106` point 1's closed form with stiffness 800 and damping 0.6. A press from rest peaks at 1.0948. A release at any time goes down to −0.1038 at the least, when it comes at 139 ms. A second press after a release goes up to 1.1046. From 4px to 16px, the corner stays between 2.75px and 17.26px.
- **Read from the sheets, not run:** `focused` maps to `:focus-within`, whose corner, 16px, is the pressed one. Where an engine focuses a `<button>` or an `<a>` on a mouse press, the resting value moves to 16px by its transition during the press, and the mix is then 16px whatever the press value. A row that reads the geometry has to keep the resting value away from the pressed one (rows L-1 to L-3).

## The design

`RD-164` states it. In short:

- each interactive item has the button family's press value on its host, moved by the same press module from the item's native element (properties 2 and 3);
- each corner is `rest + (pressed − rest) × press`, and the `:active` corner rules become pressed values that apply at rest too (property 4);
- the resting and pressed values are registered `<length>`s with the transitions that the corner has today, and the corner has none (property 5);
- `mx-list-item` loses its `:active` corner (property 7);
- the press module moves to `src/core/`, its document listeners are a named exception, and the two public timing properties go (properties 8 to 10).

## Rows and witnesses

The rows name no engine. A row controls time by pausing the press value's `Animation` and setting its `currentTime`, and it never waits on the clock. A timer, such as the touch delay, is controlled rather than awaited. The oracle is `RD-106` point 1's closed form, written in the test with stiffness 800 and damping 0.6, and the token values that the spec rows resolve. A row reads the press value's animation from the host's `getAnimations()` after the call that made it.

**The resting value in a row that reads the geometry.** A press can focus the native element, and the focused corner equals the pressed corner. Such a row reads the resting value's computed value at the moment it reads the corner, and uses it in the mix. A row whose witness needs the two values apart, L-1's in particular, first moves focus and the pointer off the item, with the press held, so that the resting value is 4px.

The rows cover both items, `mx-list-button-item` and `mx-list-link-item`, each without `actions` and with an element in it, unless a row names fewer.

| # | Property | Row | Witness |
| --- | --- | --- | --- |
| L-1 | `RD-164` 4: the end values | For each item, unselected and selected, at press values 0 and 1, seeked: each corner is the resting value and the pressed token value, on `.host`, or on the host with `actions`. | The pressed value left out, or still keyed on `:active`: the row fails. |
| L-2 | `RD-164` 2 and 4: the course | A real pointer press. Seeked to 139 ms, the press value is 1.0948 within S1's sampling bound, and each corner is the mix at that value within 0.5px. At 50 and 250 ms too. | A linear press value, or `border-radius`'s transition kept, fails. |
| L-3 | `RD-164` 3: a release mid-flight | Pressed, seeked to 100 ms, released: the new animation starts at 1.0111, moving at +4.988 per second within S1's bound. | A release by `set(0)`, by reversed playback, or by a restart at rest fails. |
| L-4 | `RD-164` 3: a pointer held off the item | A real press moved off the item keeps the press value going to 1. A release off the item ends it. | A press that ends at `pointerleave` fails. |
| L-5 | `RD-164` 3: keys | `Space` held on a focused `mx-list-button-item`: the press value goes to 1, and to 0 at `keyup` and at a loss of focus while held. `Enter` presses nothing. On `mx-list-link-item`, `Space` and `Enter` press nothing. | No keyboard source fails. A source on `Enter` fails. |
| L-6 | `RD-164` 3: a touch | A touch held past the delay starts the press at the delay. A touch released before it starts and ends the press at once. A touch that the browser cancels during the delay presses nothing. | A touch press that starts at `pointerdown` fails. |
| L-7 | `RD-164` 3: disabled and disconnected | A pointer or `Space` on a disabled item leaves the press value at 0, and the _disabled pointer input_ rows still pass. An item disabled while pressed goes back to 0. An item removed while pressed and connected again is at 0, with no running animation. | A press that ignores `disabled` fails. |
| L-8 | `RD-164` 3: an action's press | In an item with an `mx-icon-button` in `actions`, a real press on the icon button leaves the item's press value at 0, and the icon button's press value moves. A press on the item leaves the icon button's press value at 0. | A press taken from the host's `pointerdown` fails the first half. |
| L-9 | `RD-164` 3: forced colours | Under forced colours, a pointer press moves the press value. The row emulates forced colours, as #656's rows do. | A press source that stops under forced colours fails. |
| L-10 | `RD-164` 5: a press and a change of state | An item pressed and seeked to 100 ms, then `selected` set: the resting value's transition is running, and the corner is the mix of its seeked value and the seeked press value within 0.5px. The corner has no CSS transition. With `actions` too. | `border-radius`'s transition kept beside the press value fails. |
| L-11 | `RD-164` 2: the spring | The press value's animation lasts 348 ms, the reading for stiffness 800 and damping 0.6. A private stiffness given in the item's sheet changes it to that stiffness's reading. | Another token for the spring fails. |
| L-12 | `RD-164` 4: the public shape | With `--md-list-item-container-shape` set, the corners are its value at press values 0, 1 and 1.0948. | A pressed value that doesn't read the property fails. |
| L-13 | `RD-164` 5: the transitions | `.host`, and the host with `actions`, transition the resting and pressed values on the table's `expressive.fast-spatial` easing and duration, read from the table, and no `border-radius`. This row replaces _press transition contract_. | The old transition fails. |
| L-14 | `RD-164` 6: reduced motion | Under `prefers-reduced-motion: reduce`, stubbed as S1's R8 stubs it, a press sets the value to 1 at once and leaves no running animation. `reduced-motion.browser.test.ts` reads the resting values' transitions at `0s` with the preference. | `Spring` ignoring the preference fails. A resting value's transition that the build doesn't multiply fails. |
| L-15 | `RD-164` 7: the static item | A real press on `mx-list-item`, with the pointer and focus held as L-1 holds them, leaves its corners at the resting value. | The main sheet's `:active` corner kept fails. |
| L-16 | `RD-164` 8: one module, one registration | A node row reads the built package: each name that a runtime module registers is the renamed name that the sheets use for it, and no name is registered by two modules. A browser row imports the list items alone in a fresh document and with the button family, and neither throws. `private-properties.browser.test.ts` passes with no new exception. The button family's press rows, `tests/button/press*.test.ts`, pass unchanged. | A second registration of `--_press` fails the browser row. A name written outside a whole string literal fails the node row. |
| L-17 | `RD-164` 9: the document's listeners | With the document's `addEventListener` and `removeEventListener` wrapped, a pointer press adds `pointerup` and `pointercancel` listeners in the capture phase at its `pointerdown` and removes both when it ends, by a release and by a disconnection. A `Space` press adds none. | A listener left after the press, or added at construction, fails. |
| L-18 | `RD-164` 10: the public surface | `custom-elements.json` and the published types name no `--md-list-item-press-duration` or `--md-list-item-press-easing`. | — |

**Existing rows whose expectations change, with the reason in the report:**

- `list-item.spec.browser.test.ts`'s _press transition contract_, which L-13 replaces.
- `reduced-motion.browser.test.ts`: the case _mx-list-button-item, pressed_ reads the resting values' transitions in place of `border-radius`, and the public duration row for `--md-list-item-press-duration` goes with the property.

**Witnesses for the implementer's report, in Chromium.** Each is the row's witness above, and the report names the rows that each fails. L-9 and L-14 emulate a media feature, so they run where #656's rule runs them.

## Work

1. **The press module moves** from `src/button/` to `src/core/animations/press/`, beside the ripple, with no change to its behaviour. Its runtime module there registers `--_press`. The button family's runtime module keeps the names that only the button family uses. `ButtonCore.ts` and `button-group.ts` import from the new path.
2. **The list items' press.** `useInteractiveListItemBehavior` attaches the press module to the native element, with the item's `disabled`, and ends the press when `disabled` is set. The item's host sheet declares `--_press: 0`, and the private stiffness and damping from the system fast spatial tokens.
3. **The registrations** of the resting and pressed corners, as `<length>`s that inherit, in a runtime module of the list, with whole string literals for names. Their names are used by no other sheet of the package.
4. **The sheets and tokens.** The pressed corner of each selection renders as a declaration that applies at rest, not under `:active`, so the main sheet has no `:active` corner. `.host` and the host with `actions` draw each corner as the mix, with transitions of the resting and pressed values on the fast spatial row and none of `border-radius`. `--md-list-item-container-shape`, when set, gives both values. The transitions take their duration and easing from the item's token package, which gives the table's `expressive.fast-spatial` row as `press.duration` and `press.easing` give it today, under private names that the implementer chooses.
5. **The public surface:** `RD-164` property 10, in `ListInteractiveItemCore.ts`, the sheets and the elements' JSDoc, with `custom-elements.json` regenerated. The elements' sentence on reduced motion stays true and is kept.
6. **The rows** of the table above.
7. **The report,** `report.md` in this directory: the witnesses and the rows they fail, the size readings, the existing rows whose expectations changed and why, and `verify`'s state on the head.
8. **`RD-164`'s status sentence,** once the pull request has its number. The pull request says `Closes #686` and `Refs #520`.

## Size

No ceiling applies before the first publication (`repo:RD-24`). The report gives Brotli for `list/list-button-item`, `list/list-link-item`, `list/sortable-list`, `list/list-item`, each row of the button family, `button-group/button-group` and `complete`, against the base on the same build, with the control rows `badge/badge`, `card/card` and `list/list`. #698's [report](../spring-press-1/report.md#size) has the last readings of the button rows, and `list/list` at 889 B.

Expected growth: the list items' rows gain `Spring` and its solver, the press module, the registrations and the mixes, about what a button row gained in #698, 1.4 kB. `complete` gains the mixes and the registrations only. The button family's rows don't change but for the module's path. **The bound for this unit:** no list row grows by more than 2500 B, `complete` by no more than 600 B, and no button row or `button-group/button-group` by more than 100 B. Beyond a bound, the implementer stops and reports each row's composition.

## Stopping conditions

The implementer stops and returns to the architect when:

- a visual baseline changes;
- a resting value's transition doesn't run on `.host` or on the host with `actions`, in an engine;
- a row of `mx-sortable-list` fails, or its lift drops a transition that this unit adds;
- a store update gives `md.comp.list` a spring token, or changes the system fast spatial spring;
- the corners of `mx-list-item` change in a state other than `:active`;
- a row needs an engine condition, other than #656's rule for emulated media features;
- an existing row fails for a reason other than those this plan lists;
- a row grows beyond its bound.

## Work in flight

- **#713, tabs, and #704, tooltips,** each add rows to `tests/reduced-motion.browser.test.ts`, beside the ones this unit changes. Whichever lands second merges the other's lines. Neither changes `src/list/` or the press module.
- **#716** changes no file of `packages/material-x/src/`.

## Left for #523

These are the architect's starting points for #523's plan, not decisions.

- **The press module** is in `src/core/` after this unit. The switch takes focus on its host, and its `<button>` is `aria-hidden` with `tabindex="-1"`, so the module's keyboard source, which listens on a `<button>` target, doesn't reach it. `CheckableCore` already tracks `Space` held as the `pressed` state, and the switch keys its pressed handle size on `:active` and on that state. #523's plan reads how the switch's press reaches the module.
- **The handle's size** is a resting value by selection and icon, 16, 24 or 24px wide, and 28px pressed (`md.comp.switch`). It fits `RD-156` property 6's pattern of a typed resting value under a press value.
- **Whether the handle's position is a runtime value,** for a selection toggled mid-flight, stays #523's question. `md.comp.switch` names no spring, so the system fast spatial spring governs it (`RD-107` point 4).
- **#523 closes #520,** as the spring motion plan's _Units_ says of the last unit.

## Not read

- **A real touch screen,** and a scroll that starts on an item, in any engine. L-6 controls the delay's timer.
- **Safari** on macOS and iOS. Where a mouse press doesn't focus the native element, the press shows its own course from 4px.
- **Which engines focus the native element on a mouse press** in CI's three. The rows don't depend on it.
- **`mx-list-item`'s corners on hover and focus,** which change at once with no transition. They are outside this unit.

## The owner's questions

None. The touch delay follows the owner's answer to `RD-156`'s question, and the other choices follow `RD-156`, `RD-146` and `RD-125`.

## Feature proof's rulings

On the [proof](../reviews/spring-list-press-1/feature-proof-claude.md) of `49256110c`, by the architect, 2026-12-12, on the coordinator's task, read at `f32ac1b2f`. `reviewer-1` and `reviewer-4` aren't the architect's, and neither ruling changes them.

- **`reviewer-2`: `RD-164` property 4 holds, and property 5's `<length>` goes.** [`repo:RD-167`](../decisions/RD-167.md) registers the resting and pressed values as `<length-percentage>`, and states which values `--md-list-item-container-shape` takes on an interactive item ([reading](checks/percent-shape.txt), in the three engines). Where this plan says `<length>`, in _Work_ item 3, `RD-167` governs. The implementer owes:
  1. **`list/press.runtime.ts`** registers `--_rest-container-shape` and `--_pressed-container-shape` with the syntax `<length-percentage>`, and its comment says so where it names the type. Nothing else in the sheets changes.
  2. **Row L-19, `RD-167` property 2: a percentage in the public shape,** in `list-item-press.browser.test.ts`, beside L-12, for each of L-12's four item cases. With `--md-list-item-container-shape: 50%` on the item, each of the container's four corners computes to `50%`, at press values 0, 1 and 1.0948, seeked. Witness: the runtime module's syntax back at `<length>` fails the row in each engine, with the corners at 0px. The transition of a change of the property is L-13's declared list on a registered value, and the [reading](checks/percent-shape.txt) shows that a change between a length and a percentage runs, so it owes no row of its own.
  3. **The report** gives L-19's witness and the rows that it fails in each engine. No size reading is owed for one word of the syntax.
  4. **`RD-167`'s status sentence:** _"**Implemented** by #721"_ after its sentence, in the commit that implements it or a later one.
- **`reviewer-3`: #721 can be accepted with #722 open. #722 follows in its own pull request, stacked on this branch, and acceptance doesn't wait for it.** Nothing in #721 changes for it.
  - **#721 meets its contract.** The proof finds no defect against `RD-164` property 3, which names `pointerup` and `pointercancel` as a pointer's ends, and WebKit dispatches neither after a link's drag.
  - **#721 makes nothing worse than `main`.** At `f59553231`, `mx-list-link-item`'s pressed corner is keyed on `:active`, and its `<a>` still matches `:active` after the drag's release in WebKit and Firefox (#722's _Evidence_; the [evidence review](https://github.com/ausginer/material-x/blob/3dd460ea5/.plan/reviews/press-findings-1/evidence-claude.md) of #724, at `3dd460ea5`, _Beyond the issues_ 1). So `main`'s list link item stays pressed after a drag in both engines. #721 ends the Firefox case at `pointercancel` and leaves WebKit's as it is on `main`. `mx-link-button` on `main`, since #698, has the same WebKit case from the same press module.
  - **The repair is decided and under way.** [`repo:RD-166`](https://github.com/ausginer/material-x/blob/material-x/link-drag-press-1/.plan/decisions/RD-166.md), on `material-x/link-drag-press-1`, ends a pointer's press at the start of a drag, and supersedes `RD-164` property 3's sentence from the merge of its own pull request. That branch is stacked on this one, so it can't merge first. Holding #721 for it would hold #721 and the three branches stacked on it, and WebKit's users would see the same thing in the meantime.
- **The recheck** reads what the remediation changes. It repeats W2 and W15 on L-2 and L-3 in the three engines for `reviewer-1`, and L-19's witness in the three engines for `reviewer-2`.
