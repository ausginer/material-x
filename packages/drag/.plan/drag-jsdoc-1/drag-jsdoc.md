# The JSDoc of `@ydinjs/drag` by the rule: what was taken, and where each fact went

Written by the implementer on 2027-01-01, for [#1296](https://github.com/ausginer/material-x/issues/1296), on `drag/jsdoc-1` from `2ab179851`. The contract is [`repo:RD-260`](../../../../.plan/decisions/RD-260.md) properties 1 to 6 and 9, and [`documentation.md` §5](../../../../.agents/docs/documentation.md#5-source-comments). Only comments changed, in 14 source files, and one paragraph of the package's README.

## What was taken

The three comments that the issue counts are `draggable`, `Drag.requestStep` and `SortableConfig.items`. The others break the rule too.

| Declaration | What broke the rule |
| --- | --- |
| `draggable` | It didn't say when one needs it, and a use of several hooks had no example |
| `Drag.requestStep` | When one needs it was in the last paragraph, with no example |
| `SortableConfig.items` | The two ways to change the array were one paragraph, with no example |
| `sortable`, `freeDrag` | One line each. A correct use needs a commit in a callback, and neither said so |
| `dropTargets`, `Lifter`, `Lifter.acquire` | How it works came first, and a use that needs several calls had no example |
| `y` | Every condition was in one paragraph |
| `landing`, `layoutAnimation`, `PlaceholderFactory` | The first sentence didn't say what the thing does for the caller |
| `DraggableController`, its `requestStep`, `requestCancel` and `requestDestroy`, `Drag.requestCancel`, `Behavior.activate`, `invalidate` of `SortableController` and `FreeDragController` | Each started with a condition or a detail, and not with what it does |

`landing`, `layoutAnimation`, `y` and the members of the last row have no example, because one call with the signature's arguments is their whole use.

**`gesture.ts` is taken for `DraggableController` alone.** #869 changes other lines of that file. Nothing in `session.ts` is used by a reader outside the kernel, and it is unchanged.

## What was left

- **Short, and by the rule:** `Drag` and its other members, `DragDisposer`, `DraggableController.use`, `Behavior`, `BehaviorOperation` and `Admission` with their other members, the outcomes, `DragFault`, `Lift`, `Landing`, `xy`, the options and the results of the two built-ins, and `onReorder`. `onDrop` changed only for `reviewer-6`, below.
- **Long, and for the package's own modules:** `Gesture.enter` and `RectIndex.holds`. Each says first what it does, and then what each caller passes, or why a slot is chosen.
- **The comments at the top of a module,** which are the JSDoc of no declaration.
- **A declaration without a JSDoc** stays without one, such as `bounds`.

## Where each fact went

Each quotation is from the new JSDoc. A script compared each one with the sources, with the line breaks taken out.

### `draggable`

|  | The old fact | Now at | The text, or why it went |
| --- | --- | --- | --- |
| D1 | It makes `root` draggable with one behavior | `draggable` | "Makes `root` draggable with a behavior of your own." |
| D2 | The behavior renders by itself | `draggable` | "and `behavior` draws it." |
| D3 | It may read its coordinate basis with `@ydinjs/box-quad` in `activate` | `draggable` | "To draw in a transformed or zoomed parent, read the coordinate basis with `@ydinjs/box-quad` in `activate`." |
| D4 | Presentation of other entries is composed in `activate` and kept in the operation | `draggable` | "call `Lifter.acquire` from `@ydinjs/drag/lift.js` in `activate`, and keep the lift in the operation." The lift is the only such presentation. |
| D5 | `root` is connected, and stays in its document while a drag holds pointer capture on it | `draggable`, conditions | "`root` is connected, and stays in its document while a drag holds pointer capture on it." |
| D6 | A press is never prevented, so the handle needs `touch-action`, `user-select` and `draggable="false"` | `draggable`, conditions | "The handle has `touch-action: none` for touch input and `user-select: none` for text, and a natively draggable element, such as a link or an image, has `draggable="false"`. The library never prevents a press." |
| D7 | The activating sample reaches `start`, and the later ones `move`. Drawing only in `move` misses the first | `draggable`, conditions, the example | "The pointer sample that activates the operation reaches `start`, and only the later ones reach `move`." |
| D8 | The hooks are called as methods, each read when it is called, so either object may be a class instance | `draggable` | "The behavior and the operation may be class instances: each hook is called as a method, and is read when it is called." |
| D9 | An event that one controller admitted is offered to no other, so nested roots need no marking | `draggable` | "Roots may nest without any marking, because an event that one controller admitted is offered to no other." |
| D10 | An `Escape` that cancels a started operation has its default prevented | `draggable` | "An `Escape` that cancels a started operation has its default prevented, so a dialog around `root` stays open." |

### `Drag`, `Behavior.activate` and `DraggableController`

|  | The old fact | Now at | The text, or why it went |
| --- | --- | --- | --- |
| D11 | `step` runs at once when no pass is running, otherwise between steps, in request order | `Drag.requestStep` | "The step runs at once when the library is running nothing for the controller, and otherwise between steps, in the order of the requests." |
| D12 | The same step requested again before it runs runs once, by identity | `Drag.requestStep`, `DraggableController.requestStep` | "The same function requested again before it runs runs once." And: "an arrow made at each request runs each time." |
| D13 | What the step receives, and when it is `null` | `@param step` of both | "Receives the operation that `activate` returned, from the end of activation until the drop or the decision, and `null` otherwise." |
| D14 | It is called with no receiver | `@param step` of both | "It is called as a function, with no receiver, so pass a bound method or an arrow." |
| D15 | `Drag.requestStep` acts only while the operation is the current one, and does nothing afterwards | `Drag.requestStep` | "It acts only while this operation is the controller's current one, so a `Drag` that you keep never reaches a later operation. Afterwards it does nothing: cleanup after an operation belongs in `use`." |
| D16 | Code outside a hook must write the operation's state through it, because foreign code can run during any DOM write | `Drag.requestStep`, first paragraph | "Such code can run during any DOM write that the library makes, and a direct write would then change the running step." |
| D17 | The controller's `requestStep` is for whichever operation is current | `DraggableController.requestStep` | "Runs `step` with the current operation" And: "`Drag.requestStep` does the same for one operation alone" |
| D18 | `Drag.requestCancel` acts only while the operation is current and undecided | `Drag.requestCancel` | "It acts only while the operation is current and undecided." |
| D19 | The controller's first decision wins, and nothing happens when it is idle | `DraggableController.requestCancel` | "An outcome that is already decided stands. Nothing happens on an idle controller." |
| D20 | Each call of `requestDestroy` returns one promise, settled after teardown | `requestDestroy` | "Every call returns one promise, settled after that teardown." |
| D21 | Call each method on the controller | `DraggableController` | "Call each method on the controller, as in `controller.requestDestroy()`: a method may depend on the controller as its receiver." |
| D22 | `activate` does everything that can fail, and returns the operation, whose hooks run until `end` | `activate` | "Do everything that can fail here. Return the operation, whose hooks run until `end`, or `null` to decline quietly." |
| D23 | A throw is a fault, and neither it nor `null` gets `start` or `end` | `activate` | "A throw is a fault. After `null` or a throw, neither `start` nor `end` runs." |
| D24 | `state` is the admission's | `@param state` | "The `state` of the admission." |

### `sortable`, its `items`, `PlaceholderFactory`, `y` and `layoutAnimation`

|  | The old fact | Now at | The text, or why it went |
| --- | --- | --- | --- |
| D25 | `items` holds no duplicates and is in DOM order under `root` | `items` | "Returns the items of the collection, in DOM order under `root` and without duplicates." |
| D26 | It is pulled at each admission, at activation and on `invalidate()` during a drag | `items` | "It is called at each press and each arrow key, again when the drag starts, and on the controller's `invalidate()` during a drag." |
| D27 | The library keeps the array of the activation, or of the last `invalidate()`, until the drop, without a copy | `items` | "The library doesn't copy the array. It keeps the one returned when the drag started, or at the last `invalidate()`, until the drop." |
| D28 | A change in place is complete before the library can read again: the array, the DOM and `invalidate()` | `items`, _In place_ | "when the change is complete before the library can read again: the array changed, the DOM showing the change, and `invalidate()` called." |
| D29 | In a callback of the library, it is complete before the callback returns | `items`, _In place_ | "In a callback that the library called, such as `onStart`, complete it before the callback returns." |
| D30 | In the page's own code, it is complete within the microtasks that the code queues | `items`, _In place_ | "In your own code, such as an event handler, a timer or an `await` continuation, complete it within the microtasks that the code queues." |
| D31 | Otherwise leave the array unchanged, return a new one, and call `invalidate()` once the DOM shows the change | `items`, _With a new array_, the example | "Leave the kept array unchanged, return a new one from later calls, and call `invalidate()` once the DOM shows the change." |
| D32 | Never change it in place from `handle`, `visual`, `box` or the placeholder element's callbacks | `items`, _In place_ | "Never change the array in place from `handle`, `visual`, `box` or the placeholder element's own callbacks." |
| D33 | Between drags, during a press and from the drop on, change it freely | `items` | "Between drags, during a press and from the drop on, change it freely." |
| D34 | `sortable` makes `root` a sortable collection | `sortable` | "Lets the user reorder the items of a list or a grid" |
| D35 | `SortableController.invalidate` re-reads the collection and the geometry during a drag, and isn't needed between drags or during a press | `invalidate` | "Reads the collection and measures it again during a drag." And: "Between drags and during a press nothing needs to be called." |
| D36 | A placeholder factory returns a detached element, which the library then owns | `PlaceholderFactory` | "It must return a detached element, which the library then owns." |
| D37 | The library writes the size and the margins inline over the element's own, and a rule needs `!important` | `PlaceholderFactory` | "The library writes the visual's size and its four computed margins inline on it, replacing a size or a margin that the element has inline. A `[data-drag-placeholder]` rule changes them only with `!important`." |
| D38 | `y` is for a single column | `y` | "The axis rule for a list in a single column." |
| D39 | The rows' centers increase along y in the collection's order, with the three cases that break it | `y`, conditions | "A reversed column, a row that isn't rendered, or a transform that carries a row's center past a neighbor's is outside this rule." |
| D40 | The placeholder moves only the rows that it crosses, all by one distance. A wrapping list is outside | `y`, conditions | "Moving the placeholder moves only the rows that it crosses, all by one distance. A wrapping list is outside this rule." |
| D41 | A block column whose margins collapse on both sides of a row is outside, unless the placeholder has the rows' margins, which are the visual's | `y`, conditions | "So is a block column whose vertical margins collapse on both sides of a row, unless its rows have the margins of the lifted visual, which the library gives to the placeholder." |
| D42 | A resolution measures only the rows not measured since the last scroll, resize or `invalidate()` | `y`, conditions | "Otherwise the placeholder can go to the wrong place." Which rows are measured went, because the caller does nothing differently for it. |
| D43 | `layoutAnimation` is written `displacement: layoutAnimation()` | `layoutAnimation` | "Give it to `sortable` as its `displacement`: `displacement: layoutAnimation()`." |
| D44 | Row animations outlive their operation, and destruction cancels them | `layoutAnimation` | "A slide can go on after the drag that started it. The controller cancels the running ones when it is destroyed." |
| D45 | With `prefers-reduced-motion: reduce`, a row starts none and its running one ends | `layoutAnimation` | "With `prefers-reduced-motion: reduce`, a row that moves starts none." That its running one ends went, for the same reason as in D42. |

### `freeDrag`, `dropTargets`, `landing` and the lift

|  | The old fact | Now at | The text, or why it went |
| --- | --- | --- | --- |
| D46 | `freeDrag` makes `root` draggable anywhere | `freeDrag` | "Lets the user drag `root` anywhere on the page." |
| D47 | `FreeDragController.invalidate` makes the bounds, and during a drag the targets, stale until their next read | `invalidate` | "Makes the library read the bounds and the drop targets again at their next use in a drag." |
| D48 | The target under the pointer is tracked, at most once per frame | `dropTargets` | "the target under the pointer has the `data-drop-over` attribute during the drag" And: "The attribute follows the pointer at most once per frame" |
| D49 | The targets are measured at the first resolution of each operation, after a scroll, a resize or `invalidate()`, and at the drop | `dropTargets` | "The targets are measured at the first use in each drag, after a scroll, a resize or the controller's `invalidate()`, and at the drop." |
| D50 | The release removes the mark | `dropTargets` | "is removed however the drag ends." |
| D51 | An accepted drop stays where it was dropped, and the page commits it in `onEnd` | `dropTargets` | "Commit an accepted drop in `onEnd`, as here." The first half was false: an accepted drop that nothing commits is back at its old place. |
| D52 | `landing` is an additive flight from where the visual was released, above its siblings | `landing` | "Makes a released visual fly to the place where it lands" The rest went, for the same reason as in D42. |
| D53 | Without it, no landing target is measured and no animation starts | `landing` | "where it would otherwise jump." The measurement went, because the caller does nothing differently for it. |
| D54 | With `prefers-reduced-motion: reduce`, the duration is zero and the `duration` function is still called | `landing` | "every landing has zero duration." That the function is still called went, for the same reason as in D42. |
| D55 | It returns a new value per call and holds no state | `landing` | "One value can serve several controllers." |
| D56 | A `Lifter` is for one controller and is created with it | `Lifter`, conditions | "Each controller has one `Lifter` of its own, created with it." |
| D57 | `() => lifter.cancelLanding()` goes to the controller's `use`, because a landing outlives its operation | `Lifter`, conditions | "A landing outlives its operation, and the `Lifter` keeps the running one." |
| D58 | `acquire` is the first statement of `activate`, before any other `drag.use` | `acquire`, and `Lifter` | "Call it as the first statement of `activate`, before any other `drag.use`" |
| D59 | It registers the release before it writes, so the release runs after every later disposer and restores a failed call | `acquire` | "The lift is released with the operation, after every disposer that you add later. A failed call is restored then too." |
| D60 | It cancels the running landing after it measures | `acquire` | "This call cancels the running landing of this `Lifter` after it has measured." |
| D61 | `visual` defaults to `drag.item`, and `box` to `visual` | `@param visual`, `@param box` | "By default, `drag.item`." And: "By default, `visual`." |
| D62 | It throws without a single 2D box, which is a fault | `@throws` | "When the visual has no single 2D box: it is fragmented, `display: none` or in 3D. In `activate`, the throw is a fault." |

## What the old text didn't say

| The new text | What shows it |
| --- | --- |
| `sortable` and `freeDrag`: `root` stays in its document, and the three styles of an item or a handle | `draggable`'s conditions, because both call it on `root`, and the README |
| `sortable`: the arrow keys need an item or a handle that can take focus, one controller serves a changing list, and a destruction gives no `onEnd` | The README, and `Session.terminate`, which runs no `end` |
| `freeDrag`: a position written in `onDrop` is lost, and `home` is needed in a scrolling container | `FreeDragConfig.onDrop`, `ResolveHome` and the README |
| `y` and the two `invalidate`: call it when rows, bounds or targets move for another reason than a scroll or a resize | The README for `sortable`. For `freeDrag`, `listenForInvalidation` listens to those two alone |
| `dropTargets`, `FreeDragConfig.onDrop` and the README: an accepted drop that nothing commits is back at its old place | A row of the probe |
| `items` and `SortableController.invalidate`: which changes cancel a drag, and that `onEnd` is the place for them | The README, `SortableOperation.rebase`, `reconcileCollection` and rows of the probe |
| `FreeDragController.invalidate`: nothing needs to be called between drags | `FreeDragBehavior.activate`, and a row of the probe |
| `requestDestroy`: what it ends | `Gesture.#teardown` |
| `Lifter`: the top layer, and that `sortable` and `freeDrag` lift by themselves | The comment at the top of `lift.ts`, and the two factories |

## The answers to the feature proof

Each finding of the [proof](../reviews/drag-jsdoc-1/feature-proof-claude.md) is accepted and repaired, in comments alone.

- **`reviewer-1`:** `dropTargets` says to commit an accepted drop in `onEnd`, and that the element is otherwise back at its old place. A row drops without a commit.
- **`reviewer-2`:** the rule is at `SortableController.invalidate`, where the cancel arises, with what to do: leave the change until `onEnd`. `items` names the case in its example and points there. The example's code stays, because a row that is added at any place can be next to the placeholder. Rows show the cancel for the example's own `prepend`, for a neighbor that is removed or moved and for a removed item, and that `prepend` in `onEnd` and a change far from the placeholder keep the drag.
- **`reviewer-3`:** the four sentences are gone. `y` says instead what goes wrong without the call, and a row shows it with a row that grows.
- **`reviewer-4`:** `FreeDragController.invalidate` asks for the call during a drag only, for the bounds and the targets. A row changes the bounds between two drags without a call, and during one with it.
- **`reviewer-5`:** `Drag.requestStep` says that `drag` is the one that `activate` receives, and that the code is there. `items` had the same gap for `controller`, and says now what it is.

**`reviewer-6`,** from the [recheck](../reviews/drag-jsdoc-1/feature-proof-claude.md#recheck-at-14c5b5462), is accepted and repaired too. `FreeDragConfig.onDrop` and the README's paragraph on drop targets said that an accepted drop stays where it was dropped. Both now say to commit it in `onEnd`, and that it is back at its old place without a commit. The row of `reviewer-1` shows this, so no probe ran again. `free-drag/behavior.ts` is equal to the one of `c02defbf0` without comments.

## The witnesses

- **The examples:** `.scripts/checks/jsdoc-examples.ts` ends without an error. The [probe](probes/examples.browser.test.ts.txt) has the seven examples, copied by a script without their imports. Its 17 rows, 7 for the examples and 10 for the answers above, pass in Chromium against the sources and against the published build ([output](checks/examples.txt)). It ran as a file of `packages/drag/tests/` and isn't kept there.
- **Comments alone:** the [comparison](probes/same-build.mjs.txt) of drag's build from `2ab179851` and from this branch finds the 61 JavaScript and declaration files equal without comments, and finds a difference when one number is changed ([output](checks/same-build.txt)). The build before the answers to the review and the one after them are equal in the same way ([output](checks/same-build-repairs.txt)).
- **What an editor shows:** the [hover](checks/hover.txt) on the built declarations gives the whole text before the tags for each JSDoc that changed ([probe](probes/hover.mjs.txt)). TypeDoc ends with 0 errors and 2 warnings, both on types of `sortable/axis.ts` that no entry exports.
- **The site:** its build passes, on a run without `data-store.json`. The full run of its rows had 1347 of 1359 pass, while the machine's load was about 80. The 12 others failed on a time limit or on the frames of a load. Run again alone, 7 of them passed at a lower load, and the other 5 in a third run at a load of about 16. No row failed in all three runs.
- `fmt`, `lint` and `typecheck` of drag pass.
