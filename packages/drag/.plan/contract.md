# `@ydinjs/drag` contract

**Current state: the behavior the production package owes.** Decisions and their reasons are in [`00-index.md`](00-index.md). Production tests cite these entries by address, such as `drag:DRI-7`. **As of 2026-11-07 this states the behavior after remediation**: `DRD-14` to `DRD-23` and `DRD-25` changed the entries listed under [Change record](#change-record). [`remediation-report.md`](remediation-report.md) records the implementation of `DRD-14` to `DRD-23`, and [`composition-handoff.md`](composition-handoff.md) implements `DRD-25`. `DRD-27` and `DRD-28` changed the public surface, DRI-9, DRI-10, DRI-13, DRI-17 and DRI-18, and [`ownership-handoff.md`](ownership-handoff.md) implements them. `DRD-29` changed `lift.js`'s surface and was implemented at `b33890461`. On 2026-11-08, `DRD-30` moved the hooks after activation to the operation that `activate` returns, and [`activation-result-handoff.md`](activation-result-handoff.md) implements it. `DRD-31` changed DRI-14, and `DRD-32` changed DRI-6's development count. On 2026-11-09, `DRD-33` made the built-ins and the lift extensible by capability slots, moved the landing animation out of the lift into the `Landing` capability, added `freeDrag`'s drop targets as DRI-21, and repaired `bounds` after a scroll between operations (`DRF-5`). [`feature-composition-handoff.md`](feature-composition-handoff.md) implements it. On the same day `DRD-34` withdrew the detached-call guarantee for `DraggableController`. It was implemented at `fd7ae3e43`, as [`gesture-receiver-assessment.md`](gesture-receiver-assessment.md) records. Later that day `DRD-35` let `requestStep` and `use` take a receiver, changing the public surface, DRI-8, DRI-9 and DRI-10, and [`callback-list-handoff.md`](callback-list-handoff.md) implemented it at `53c87f988`. `DRD-38` then made `Drag` and `Lift` types of values the library creates, and [`callback-list-completion-handoff.md`](callback-list-completion-handoff.md) implements it. On 2026-11-10, after the combined review, `DRD-39` exported the types that published signatures name, and DRI-9 was corrected to the lift's two disposers. [`combined-review-remediation-handoff.md`](combined-review-remediation-handoff.md) implements `DRD-39`. The implementation at `d7e7b0d3a` is described in [`implementation-report.md`](implementation-report.md). On 2026-11-12, `DRD-47` added DRI-14's **Geometry** paragraph, implemented at `bf9d1caed` as [`performance-drop-report.md`](performance-drop-report.md) records. On the same day `DRD-48` made `freeDrag`'s drop measure its bounds and drop targets again, changing DRI-20 and DRI-21, as [`free-drag-drop-report.md`](free-drag-drop-report.md) records. `DRD-49` then narrowed DRI-14's **Geometry** paragraph: `y()` measures a window of items from the placeholder toward the pointer, under the term that the items' centers increase along y in the collection's order, as [`performance-window-report.md`](performance-window-report.md) records.

## Vocabulary

| Term | Meaning |
| --- | --- |
| **Behavior** | What is passed to `draggable`. It lasts as long as its controller, and admits and activates. `sortable` and `freeDrag` are behaviors |
| **Behavior operation** | What `activate` returns: the hooks from `start` to `end` for one activated operation |
| **Operation** | One press or command, from admission to its end |
| **Pass** | One synchronous run of library work, from a native event, a frame, a settled verdict or a request made while idle. Passes do not nest |
| **Step** | One unit inside a pass. The library reads requests only between steps |
| **Request** | `requestStep`, `requestCancel` or `requestDestroy`. A request does not change the running step |
| **Decision** | The operation's first cancel, fault or verdict |
| **Lift** | Top-layer promotion of the visual, with the visual's rendering preserved, except a descendant's transition of a property that promotion changed |
| **Landing** | The animation from the drop position to the visual's target. It outlives the operation |
| **Host** | A built-in behavior or the lift, which declares a closed set of named slots |
| **Capability** | A value imported on its own that fills one slot of a host, such as `landing()`, `bounds()` or `dropTargets()`. It holds no controller or operation state |

## Public surface

| Entry | Exports |
| --- | --- |
| `draggable.js` | `draggable`, and the types `Behavior`, `BehaviorOperation`, `VerdictAwaiter`, `Admission`, `Drag`, `DragDisposer`, `DraggableController`, `Outcome`, `SkippedOutcome`, `VerdictOutcome`, `CanceledOutcome` and `CancelOrigin` |
| `lift.js` | `Lifter`, and the types `Lift` and `Landing` |
| `lift/landing.js` | `landing` |
| `fault.js` | `DragFault` |
| `sortable.js` | `sortable`, `ReorderResolution`, and the types that `sortable`'s options, request and results name, including `SortableOperationKind` |
| `sortable/y.js`, `sortable/xy.js` | `y`, `xy` |
| `sortable/landing.js`, `sortable/layout-animation.js` | `landing`, `layoutAnimation` |
| `free-drag.js` | `freeDrag`, `FreeDragResolution` |
| `free-drag/bounds.js`, `free-drag/landing.js` | `bounds`, `landing` |
| `free-drag/drop-targets.js` | `dropTargets` |

Each landing entry also exports the types `Landing`, `LandingOptions` and `LandingTimingContext`. `sortable/layout-animation.js` exports the type `LayoutAnimationOptions`, whose one option is `timing`: `() => Readonly<{ duration: number; easing: string }>`, 160 ms and `ease-out` without it (DRI-22). `free-drag/drop-targets.js` exports the types `DropTargets`, `DropTargetTracker`, `DropTargetDrag` and `DropTargetsOptions`. `free-drag.js` exports the types that `freeDrag`'s options, request and results name, including `DragAxis`, `FreeDragSubject` and `ResolveHome`.

**A type that a published signature names is exported from an entry,** so a consumer can name every type it is given or must supply. The exception is the `axis` and `displacement` slots' installer types, which are not published (`DRD-39`).

`@ydinjs/box-quad` is the coordinate API for behaviors. This package does not re-export it. The `sortable` and `freeDrag` options are those of the prototype's `sortable.ts` and `free-drag.ts`, with the changes below. **A callback in those options receives only the values its type documents, in an object of its own.** It never receives the kernel's `Drag` or a behavior's operation.

**`sortable`'s `onStart(item, kind)` says how the operation runs** (`DRD-71`). `kind` is `'pointer'` for an operation that `admit` admitted, by mouse, touch or pen, and `'command'` for one that `command` admitted, which is an arrow key. The kinds are told apart by how the operation runs, not by its device: a `'command'` is complete in one run, and its drop follows `onStart` with no pointer between them, unless `onStart` ends the operation. No method of `SortableController` starts an operation, so a consumer has no command of its own. `freeDrag`'s `onStart` has no kind, because `freeDrag` runs no command.

**Capabilities.** An option of `sortable` or `freeDrag` that holds a capability, and `land`'s `Landing`, are slots. A host calls a capability only from its own hooks and steps. A capability holds no controller or operation state, so one configuration serves every controller. A per-operation capability receives the operation's `Drag` narrowed by type, and that operation holds what it returns. **A geometry cache that lasts as long as the controller,** such as `bounds`' box, is measured again in each operation before that operation first uses it. The required properties are C1 to C10 of `DRD-33`. A third party may fill a slot whose type is published. The `axis` and `displacement` slots' types are not published.

### `draggable`

Names may change only for clarity. The members may not grow without a decision. **The kernel reads each hook when it calls it, and calls it as a method: `admit`, `command` and `activate` of the behavior, and the others of the operation `activate` returned**, so either may be a class instance. **A member of a controller, of a `Lifter` or of a `Drag` is called on its object.** The contract makes no statement about calling a member detached (`DRD-69`). **A step or a disposer is a function, and is called with no receiver** (`DRD-77`). A method is passed bound, and a member of an interface that a third party implements is wrapped. **`Drag` and `Lift` are types of values the library creates and gives to a behavior.** A consumer uses them and doesn't implement or augment them (`DRD-38`).

```ts
type Outcome<Verdict> =
  | { type: 'skipped' }
  | { type: 'verdict'; value: Verdict }
  | {
      type: 'canceled';
      reason: unknown;
      origin: 'request' | 'escape' | 'interrupted' | 'fault';
    };

type Behavior<State, Verdict, Operation extends BehaviorOperation<Verdict>> = {
  threshold?: number;
  admit(event: PointerEvent): Admission<State> | null;
  command?(event: KeyboardEvent): Admission<State> | null; // One complete operation with no pointer.
  activate(drag: Drag<Operation>, state: State): Operation | null; // `null` declines. A throw is a fault. Neither gets `start` or `end`.
};

type BehaviorOperation<Verdict> = {
  start?(): void;
  move?(): void;
  drop?(): ((signal: AbortSignal) => Verdict | PromiseLike<Verdict>) | null;
  settle?(outcome: Outcome<Verdict>): void; // The presentation is still held.
  end?(outcome: Outcome<Verdict>): void; // After release.
};

type Admission<State> = {
  item: HTMLElement;
  handle?: HTMLElement;
  state?: State; // Passed to `activate` by identity. The kernel never reads it.
};

type Drag<Operation> = Readonly<{
  item: HTMLElement;
  pointerId: number; // -1 for a command.
  x: number;
  y: number;
  originX: number;
  originY: number; // Viewport.
  timeStamp: number; // Of the event that last wrote `x` and `y`, or of a command's key.
  signal: AbortSignal; // Aborts when the operation releases its presentation.
  outcome?: Outcome<unknown> | null; // Written at release, before `signal` aborts. `null`: destruction released this operation.
  use(dispose: (this: void) => void): void; // Each call is its own registration.
  requestStep(step: (this: void, operation: Operation | null) => void): void; // Acts only while this operation is the controller's current one.
  requestCancel(reason?: unknown): void; // The same scope.
}>;

type DraggableController<Operation> = {
  // Methods: call them on the controller.
  requestStep(step: (this: void, operation: Operation | null) => void): void;
  requestCancel(reason?: unknown): void;
  requestDestroy(): Promise<void>;
  use(dispose: (this: void) => void): void; // Runs on destruction.
};

// `lift.js`. Nothing in `draggable.js` names these.
class Lifter {
  constructor(window: Window); // One per controller.
  acquire(drag: Drag<unknown>, visual?: HTMLElement, box?: HTMLElement): Lift; // First in `activate`. `visual` defaults to `drag.item`, `box` to `visual`.
  cancelLanding(): void; // Call it on the lifter: pass `() => lifter.cancelLanding()` to the controller's `use`.
}

type Lift = Readonly<{
  visual: HTMLElement;
  box: HTMLElement;
  rect: DOMRectReadOnly;
  boxWidth: number;
  boxHeight: number;
  visualSpace: Space;
  itemSpace: Space; // From `@ydinjs/box-quad`.
  translate(x: number, y: number): void; // Viewport delta.
  land(x: number, y: number, landing: Landing): void; // From `settle`: the viewport position of the visual's top-left. `landing.timing` is called once, now, and its values are copied. `landing.start` is called when the lift is released.
}>;

interface Landing {
  timing(
    fromX: number,
    fromY: number,
    toX: number,
    toY: number,
  ): { duration: number; easing: string };
  start(
    visual: HTMLElement,
    visualSpace: Space,
    dx: number,
    dy: number, // Viewport offset of the visual from where it lands.
    duration: number,
    easing: string,
    window: Window,
  ): (() => void) | null; // The cancel, or `null` when nothing animates.
}
```

**Type requirement:** `Drag`, `Behavior`, `BehaviorOperation` and `Admission` name no lift member, and `draggable` has one signature. Declaration tests assert that a `Drag` has no `lift`, `visual`, `translate` or `state`, that an admission has no `visual` or `box`, and that a behavior has no `start`, `move`, `drop`, `settle` or `end`. The mechanism is the implementer's.

**The behavior and its operation.** The kernel builds a `Drag` when the operation opens, and until release writes only its `x`, `y` and `timeStamp` afterwards, together. `timeStamp` is the `timeStamp` of the event that last wrote `x` and `y`: the press, then each pointer sample, then the release. For a command it is the key's. The sample that activates reaches `start`, and each later sample `move` (`DRD-83`). It carries the admission's `state` to `activate` and never reads or writes it. It keeps the operation `activate` returns until the operation ends, and reads only its hooks. A step receives that operation. No kernel module names the lift, the landing or a behavior's resources (`DRD-27`, `DRD-30`). Each resource of an operation is released by a `use` disposer registered when it is acquired, by `activate` or by the operation, so a declined or failed activation is restored at release.

**Composing the lift.** A behavior that lifts creates one `Lifter` with its controller, and passes `() => lifter.cancelLanding()` to the controller's `use`. In `activate` it calls `acquire` before any other `drag.use`, and the operation it returns keeps the `Lift`. `acquire` registers the lift's release with `drag.use` before it writes anything. So the release runs after every disposer that the behavior adds later, and it also restores a failed acquisition. `land` from the operation's `settle` names the landing with a `Landing`, and the lift calls its `start` right after its release. Without `land`, nothing lands, and a lift composed without a landing carries no animation code. The next `acquire` cancels a running landing after it has measured, and so does `cancelLanding`.

**What a behavior does not receive:** the session, its slots, its state or its next step, in types or at runtime.

**Admission:** the kernel refuses an admission when a hop before `handle ?? item` in the event path has `data-drag-ignore`. A primary button press is required. `sortable` and `freeDrag` also decline `altKey`. An event that one controller admitted is offered to no other controller (DRI-19).

## Guarantees

### Requests and outcomes

#### DRI-1 — A request does not change the running step

A request made from a hook, a custom-element reaction, a listener or an `error` listener during a step is applied after that step and before the next. A request made while no pass runs applies before the call returns.

#### DRI-2 — One reader and fixed precedence

One reader takes requests between steps, in this order: destruction, deferred steps, the decision, the next step of the sequence. A request made by anything it runs is seen on its next turn.

#### DRI-3 — Terminals

`end` runs exactly once for an operation that reached `start`, unless destruction is applied first. `end` does not run without `start`. `start` runs only after `activate` returned an operation. An item disconnected at activation declines the operation quietly for every behavior: no `activate`, no `start`, no `end`, no report.

#### DRI-4 — Cancel

The first decision wins and keeps its reason and origin. A cancel on an idle controller or after the decision does nothing. `Escape` cancels with `origin: 'escape'`. An `Escape` that decides an operation that reached `start` has its default prevented, so it doesn't also close the dialog or popover that holds the list. It still propagates. `pointercancel` and `lostpointercapture` cancel with `origin: 'interrupted'`.

#### DRI-5 — Verdict

The first completion wins. `then` is read once. A throwing `then` accessor or call is a fault. A completion behind a decision or past its operation reaches nothing, including a later drag. The verdict's signal aborts on cancel or destruction and never on acceptance. `drag.signal` is a different signal, which aborts when presentation is released.

#### DRI-6 — Reentrant input

Reentrant input, including a nested press, is refused, and the next real press works. No event with `isTrusted` true is refused in any engine. A press whose release the library missed is DRI-19's.

#### DRI-7 — Faults

A throw from a hook, a step, a disposer, a verdict or a platform call reaches the library realm's `reportError` exactly once, when caught, as a `DragFault` whose `cause` is the thrown value by identity, whatever that value is. The message includes the original's message when it can be read safely. The first fault decides the outcome if nothing has, and `onEnd` carries the same instance. A later fault is reported and does not change the outcome. A listener's cancel after the deciding fault changes nothing. A listener's destruction applies before the terminal, so no `onEnd` runs. A fault with no operation is only reported.

#### DRI-8 — Deferred writes

Code outside a hook writes behavior state through `requestStep`.

- When no pass is running, the step runs at once. During a pass, it runs between steps, in request order.
- A step is a function, and it is called with no receiver. A method is passed bound.
- The same function requested again before it runs runs once. So a stable `invalidate` coalesces, and closures such as `moveTo` keep their order.
- **Through the controller,** the step receives the operation that `activate` returned only from the end of activation until the drop or the decision, whichever comes first. Otherwise it receives `null`, including before activation, while a verdict is pending and behind a cancel. So a `moveTo` behind a cancel changes nothing, and neither the view nor a landing moves.
- **Through a `Drag`,** a request acts only while that operation is the controller's current one, and the same window applies. Afterwards it does nothing, and so does `drag.requestCancel`. A retained `Drag` never reaches a later operation.
- A throw is a fault under DRI-7.
- A pass with no deferred step allocates nothing for this mechanism.

A hook may write its own state directly. Foreign code cannot be stopped from writing state directly, and this rule is documented for authors.

### Ending an operation

#### DRI-9 — Release order and cleanup

When a decision is applied, the order is:

1. Motion closes and the pointer capture is released. The verdict's signal aborts if the decision is a cancel.
2. The operation's `settle` runs if `start` was reached. A lifted behavior names the landing there with `lift.land`.
3. `drag.outcome` is written, and `drag.signal` aborts.
4. `use` disposers run last in first out. Every `use` call is its own entry, so a disposer registered twice runs twice.
5. With the lift composed, `acquire` registered two disposers before any other `drag.use`: the landing's start, and then the release. So they are the last two of step 4, and the release runs first. After it, the visual's inline declarations and popover state are exactly as they were.
6. The landing starts in its own disposer, right after the release, through the `Landing` that `land` named, with its target measured only if `settle` named one. It starts even when the release threw, and each throw is reported once.
7. `end` runs as the next step, in the same task as the decision. A landing does not delay it.
8. Focus is restored under DRI-12 when `end` returns or throws, in the same step. Without `start`, it is restored right after step 4.

**The lift owns what it writes.** From activation to release the lift owns the visual's inline declarations of every property it writes: position and inset, size, margin, `zoom`, `box-sizing`, `transform` and the individual transforms, `transform-origin`, the transitions of every property but custom properties, and padding, border, overflow, `color` and `background-color` where promotion changed them. Step 5 restores them over any write made during the lift. **A commit to one of those properties is made after release, in `end`.** A commit the lift doesn't own, such as DOM order, attributes, classes, custom properties, another element or a model, may be made in the verdict.

Every disposer runs, whatever another one throws. A disposer added after release runs at once. A disposer reads the outcome from `drag.outcome`, which is `null` only if destruction released the operation. After an operation, no placeholder, listener, capture or inline style from the library remains. The only exceptions are a running landing and the click guard, under DRI-11.

#### DRI-10 — Destruction

`requestDestroy` returns one promise, by identity, on every call. It settles after teardown. Teardown closes the controller first. It then closes motion, aborts a pending verdict, releases the operation and runs controller disposers last in first out. A lifted composition's `cancelLanding` is a controller disposer, and the built-ins register it last, so it runs first.

- Once destruction is applied, no hook runs except `use` disposers. An operation that destruction releases has `drag.outcome` `null`.
- Destruction does not deliver `settle` or `end`, so framework cleanup receives no callback during unmount. An `end` already running finishes.
- Destruction applied before the decision's terminal step removes that terminal.
- Disposers, and the lift among them, are released with the same totality as DRI-9, each once per registration. A fault during teardown is reported and doesn't stop it.
- A later request does nothing. A later `use` runs its disposer at once.
- Focus is not restored.
- **The click guard stays until it expires.** It holds no reference to the item, the behavior or the controller, and it runs no consumer code.

#### DRI-11 — Input policy

A press is never prevented. Only the move that crosses the threshold is prevented. Crossing arms a click guard for that pointer.

The guard swallows one click from that pointer, including after a cancel or destruction with the button held. **It expires at the first of:** that click, the task after that pointer's `pointerup`, that pointer's `pointercancel`, or the next primary `pointerdown`. A press below the threshold keeps its click. No later click is swallowed.

#### DRI-12 — Focus

The library does not choose where focus goes. It only keeps focus through its own operation.

- **The lift does not move focus.** Promotion runs the popover focusing steps, which focus an `autofocus` descendant, so the lift puts focus back.
- **A reorder does not lose focus, in any hook.** Removing a focused element sends focus to `body`, in pointer and keyboard reorders, in all three engines. The kernel records the focused element inside `item` at the drop, through open shadow roots. After `end` (DRI-9 step 8), if that element is connected and the document's focus is on nothing (`activeElement` is `null` or `body`), the kernel focuses it. A reorder in the verdict or in `end` is covered.
- A pointer operation restores with `preventScroll`. A command restores with normal focus scrolling, so that a row moved by keyboard stays visible.
- The library never takes focus from an element the user or the consumer has focused since the drop.

The consumer still owns `tabindex`, roles and any announcement of the new order.

#### DRI-13 — Landing

A landing runs only when `settle` named one with a `Landing`. `sortable` names a landing for every outcome but a fault: an accepted drop lands at its new place, and a rejection, a cancel and a drop on the item's own gap land home. An item that left the collection and stays in its list has no home gap, and lands at its own place, where it stands. It starts from the position last translated to. A landing that can't run, including a throw from `start`, is reported and skipped, and the outcome stands. A landing whose item has left its list, or whose placeholder is gone, or a home landing whose gap's anchor, the row after the item's place or the row before it when the item is last, has left the list, is skipped with no report. It is cancelled by the same `Lifter`'s next `acquire` or by its `cancelLanding` at destruction, and not by a press that never activates. **A grab during a landing keeps the visual under the pointer:** the activation measures the visual with the flight's current offset, then cancels the flight before the first lifted frame.

The library's `landing()` is additive and has these properties. A third-party `Landing` owns its own animation. Its cancel is held and called as above.

- **Elevation.** For the whole flight the visual is above its siblings in its stacking context, including siblings with their own `z-index`.
- **No residue.** Elevation leaves no inline style. It uses a replacing animation for `z-index`, separate from the additive flight, and `position: relative` only when the computed position is `static`.
- **Limit.** The visual has left the top layer, so an ancestor can still clip it or stack above it during the flight. `drag:DRO-2` records this choice.
- **Reduced motion.** With `prefers-reduced-motion: reduce`, every landing that `landing()` starts has zero duration.

### Sortable and free drag

#### DRI-14 — Collection

`items()` is pulled at each admission and again at activation, for a pointer and a command alike, so a consumer who changes the list between drags or during a press has to call nothing. An item no longer in the collection at activation declines the operation: no `onStart`, no `onEnd`, no report. A command computes its target from the activation pull, and declines the same way when the move is no longer possible.

**The library borrows the array and doesn't copy it.**

- **An admission's array** is read only within that admission.
- **The retained array.** The operation keeps the array from activation, or from its last rebase, until the drop. Before the drop, the library may read it in any step it runs for the drag: a frame, a pointer event, the activation, and a command's drop. That includes reading it right after a consumer callback returns.
- **What never reads it:** applying a cancel, `Escape`, a verdict or destruction. A landing at home uses the item's gap saved from the pull that is the operation's collection, at activation or at the last rebase. After the drop, the library doesn't read the array. **With `displacement`,** the operation keeps a list of its own of the rows, without the item, from the activation's pull and from each rebase, and a return measures those. It ends with the operation. Without `displacement` the library keeps no such list.

**Consistency.** Between drags, during a press, and from the drop on, the consumer may change its array however it likes. From activation until the drop, it changes the collection in one of two ways:

- **In place,** when the change completes before the library can read again. Completing it means changing the array, making the DOM show the change, and calling `invalidate()`.
  - **Code that the library called** completes the change before it returns, because the drag continues when the code returns. Such code includes `onStart`, the placeholder factory, and a listener that a library DOM write triggers. A command's drop follows `onStart` synchronously. `invalidate()` called there runs before the library's next step.
  - **Code the library didn't call** may complete the change in the microtasks it queues, provided no animation frame or pointer event reaches the library before `invalidate()`. Such code includes an event handler, a timer, and an `await` continuation. A `requestCancel()` or `requestDestroy()` before `invalidate()` is allowed.
  - **No in-place change from `handle`, `visual`, `box` or the placeholder element's own callbacks,** which run in the middle of a read.
- **By replacement, otherwise.** The consumer leaves the retained array unchanged, makes later `items()` calls return a new array, and calls `invalidate()` once the DOM shows the change. Rendering may then be deferred, for example a framework update scheduled from `onStart`, because the retained array still matches the DOM.

An in-place change that the library can read before `invalidate()` is outside this contract, and so is a change during a drag without `invalidate()`. The library doesn't detect either.

**Geometry.** `sortable` measures an item when a resolution first needs it, and measures again after a scroll, a resize or `invalidate()`. With `xy()`, the operation's first resolution measures every item. With `y()`, a resolution measures the items between the placeholder and the pointer, and one beyond. Their centers increase along y in the collection's order. A reversed column, an item that isn't rendered, or an authored transform that carries an item's center past a neighbour's, is outside this contract. **Moving the placeholder from one gap to another moves the items between them by one distance along y, and moves nothing else.** A list that wraps doesn't meet this term. Nor does a block column in which vertical margins collapse into each other on both sides of an item: the space between two neighbours is then the larger of their two margins, so where the placeholder sits changes the spacing of items it didn't cross. Such a list meets the term with the library's placeholder when every item has the lifted visual's vertical margins: the placeholder has them too, so they collapse as the item's did. A flex column, a flow `gap`, and margins on one side of each item meet it. `y()` predicts each center it compares to within 1/16 px of a measurement, so where the pointer is within 1/8 px of equidistant from two of them, the placeholder's own center included, either of their gaps may result. A pointer drop resolves at the release position. It first measures one measured item again, and measures again when that one moved, so the drop sees a scroll whose event hasn't reached the library yet. A change in the items' sizes or relative positions during a drag that no scroll or resize causes needs `invalidate()`. Without it, the change is outside this contract.

During a drag, `invalidate()` re-reads the collection. A surviving gap rebases. A lost adjacency or a removed item cancels. After the drop, a collection change no longer affects the operation. The request carries `item`, `from`, `to`, `previous` and `next`, so `insertBefore(item, next)` is correct.

#### DRI-15 — Placeholder integrity

A placeholder that removes or moves itself, or takes the list with it, ends the activation clean with a fault and no `onStart`. An anchor that leaves the container cancels the drag and reports the fault. The placeholder is `aria-hidden` and mirrors the item's slot. At activation, before the lift writes the visual's inline geometry, `sortable` reads the visual's four computed margins, and writes them inline on the placeholder with the visual's size, on the default placeholder and on a factory's. They replace a margin that the factory's element has inline, and outrank a `[data-drag-placeholder]` rule that isn't `!important`. No option changes the placeholder's inline size or margins.

#### DRI-22 — Displacement

With `displacement` composed, each row that a placeholder write of the library displaces is reported once, with the distance that the write moved it, in viewport units, whatever made the write: a resolution, a pointer drop's last resolution, a command or a return. It holds for `y()` and `xy()`, with a landing and without.

- **A return.** An operation that ends with the placeholder away from where the item goes moves it there at `settle`, before the landing's target is read, and reports the rows. The place is home for a cancel, a rejection and a fault. It is the item's own place for an accepted item that isn't beside the placeholder, and for an item that left the collection. The visual's path doesn't change.
- **A commit that moves the rows around the placeholder,** such as one that appends every row in its new order, draws no row away from where it was drawn when its verdict comes in the same task: the return reads the rows with the placeholder at the gap of the drop. So does a rejection after which the page has put the rows back. When a frame draws such a commit before its verdict, the rows may jump.
- **The order in a drop:** after the request is built and before the verdict is asked.
- **What isn't reported:** a destruction, and a return with no place to go, which is one whose anchor left the container, or whose placeholder or item the consumer moved out of it or removed. The rows may then jump once, and the return adds no fault.
- **An item lifted while its own row animation runs** is drawn where it was, and the animation ends there. A press that is declined ends none.
- **`layoutAnimation`'s animations** outlive the operation, and destruction cancels them. They are true through the consumer's commit and the placeholder's release, also when the commit moves the row's own node.
- **Timing.** `timing` is called when a row's animation starts, its values are copied, and a throw is a fault (DRI-7), after which the operation's rows may jump and slide.
- **Reduced motion.** With `prefers-reduced-motion: reduce`, read at each report, the row starts no animation and its running one ends. `timing` isn't called then.
- **A commit after the verdict accepted** is a move of the consumer's own. The rows are sent to the item's own place by the return, and the commit then moves them, so they may be drawn up to the commit's distance away and slide. `onReorder` commits first and then accepts.
- **Limit: the placeholder's footprint.** The placeholder stands for the lifted visual, with its size and its margins, and never for the item. With a visual that isn't the item, the item stays in the list and keeps its box, its cell and its gaps, and the library removes none of them. Rows are then drawn without a jump only where the item takes no space without its visual and adds no gap: no padding, border or size of its own, in a list with no gap, and not a grid. Elsewhere rows jump at a lift, a key move, a drop and a release, by the item's footprint, by a gap or by a grid cell, and in a grid to the next cell. To avoid it, make the item the visual, or give the item nothing of its own outside the visual (`DRD-74`).
- **Limit.** In Firefox, a return while a scroll that the page itself anchors hasn't settled may be reported short.

### Geometry and cost

#### DRI-16 — One coordinate model

Every coordinate conversion in this package and its examples uses `@ydinjs/box-quad`. No ratio or other simplified model exists beside it.

| To write | Basis | Read with |
| --- | --- | --- |
| `translate`, `left` or `top` on an element | That element's `Space` | `ancestry` |
| `width`, `height` or anything else in the element's own box | That element's `Box` | `coordinates` |

`localDelta(basis, dx, dy, out)` converts a viewport delta for either basis, with no allocation. A behavior without `lift` reads its basis in `activate`. A `false` from `ancestry` or `coordinates` is its fault to raise.

**Limit.** A `Space` excludes the element's own `zoom`, so a behavior that moves an element with its own `zoom` divides by it. The lift covers ancestor and own transforms and zoom with no code from the behavior.

**Required environments:** ancestor rotate, scale, skew and `zoom`, including combinations. Own transform. Scrolling containers. Shadow DOM. A same-origin iframe controlled by its parent.

#### DRI-17 — Hot path

The kernel allocates nothing per pointer sample. **An allocation here is an object, an array, a function or a string that the code creates.** The numbers that the kernel reads from the sample's event, its coordinates and its `timeStamp`, aren't counted, whatever memory an engine takes for them, and the kernel keeps no event. The lift's `translate` allocates only the CSS string it writes. A sample reads no layout. The spatial search is coalesced to a frame. No consumer callback runs per sample unless a behavior makes one. `sortable` measures a landing target only when a landing is composed. It measures rows for a command's drop and for a return only when a displacement is composed: before and after the placeholder's write, the rows that the write crosses with `y()`, and every row with `xy()`. A composition without one reads, copies and measures nothing for it. **A capability** called on a sample reads no layout and allocates nothing, and coalesces any spatial search to a frame.

#### DRI-18 — Custom behaviors get the same guarantees

DRI-1 to DRI-13, DRI-17 and DRI-19 hold for a behavior through this API, with no code from its author beyond its behavior and its operation, and no `try`. **The lift's guarantees** are DRI-9's steps 5 and 6, DRI-12's promotion and DRI-13. They hold for a behavior that composes the lift as `lift.js` documents: one `Lifter` per controller whose `cancelLanding` is passed to the controller's `use`, and `acquire` first in `activate`. `sortable` and `freeDrag` import only public `draggable` and `lift` values and types from the kernel. Importing `draggable` alone brings no lift, `box-quad`, sortable, axis, cache or landing code. **A capability's code** reaches a bundle only through the consumer's import of it. A composition that omits it carries only the host's call sites. A lifted composition without a landing carries no landing animation.

### Input

#### DRI-19 — Input ownership

- **Listening.** An operation reads its pointer stream and `Escape` on the window in the capture phase. A `stopPropagation` in the page doesn't hide them.
- **Button held.** A press never activates without the button that admitted it. A sample without that button ends a pending press quietly.
- **A missed release doesn't block.** A primary press while a press is pending ends the pending press quietly and is admitted itself.
- **Nested roots.** An event that one controller admitted, by `admit` or `command`, is offered to no other controller of the same library copy. The innermost admitting root wins, and an outer root still admits what its inner roots declined.
- **Native drag is the consumer's.** A natively draggable item or handle, such as a link or an image, needs `draggable="false"` from the consumer, as touch needs `touch-action: none`.

### Free drag

#### DRI-20 — Committed position

`localDeltaX` and `localDeltaY` in the request are the offset from home to the drop position, in the space a transform authored on the visual acts in. The request's `target` is DRI-21's, and `null` without `dropTargets`. With `bounds`, the drop reads the box again before it clamps the drop position. Home is `config.home()`, read once at the drop, or the activation rect without `home`. Without `home`, the value is exact only when nothing moved the home during the drag, such as a scrolling ancestor. A home landing reads `home()` at `settle`. `onMove`'s geometry is pointer travel. An accepted position is committed in `onEnd` (DRI-9).

#### DRI-21 — Drop targets

With `targets: dropTargets({ targets })`:

- **The pull.** `targets()` is pulled once per operation, at activation, after the lift's acquisition. Where targets overlap, the first in the array wins.
- **The mark.** The target under the pointer has the `data-drop-over` attribute, and at most one target has it. The mark follows the pointer at most once per frame. A sample reads no layout, and the targets are measured only when stale.
- **Staleness.** A scroll or resize during the operation, or the controller's `invalidate()`, makes the next resolution measure the targets again. Each operation starts stale. With the pointer still, a scroll updates the mark at the next sample.
- **The drop.** The request's `target` is the target under the release position. The drop measures every target again before it resolves, so it sees a scroll whose event hasn't reached the library yet. It is `null` outside every target. A drop with no frame before it is resolved too.
- **Release.** The operation's release removes the mark, whatever ends it: a terminal, a cancel, a fault or destruction. No attribute from the library remains.
- **A throw from `targets()`** is the operation's fault under DRI-7. The operation is released as a failed activation is: the lift is restored, nothing is marked, and no `onStart` or `onEnd` runs. The controller's next drag works.
- **An accepted drop** keeps `freeDrag`'s accepted semantics: the visual stays where it was dropped, and the consumer commits in `onEnd` (DRI-9, DRI-20). A rejected drop or a cancel lands home as before. `drag:DRO-11` records this default.

`freeDrag` has no keyboard command, so drop targets are pointer-only.

## Accepted differences from drag2

- Destruction delivers no terminal, even after `start` (DRI-10).
- There is no FIFO between kinds of request (DRI-2).
- A landing can be clipped by an ancestor (DRI-13).
- A step's own platform throw is a fault, and the controller survives (DRI-7).
- An `Escape` that cancels a started operation doesn't reach the platform's close request (DRI-4).
- `moveTo` reads its point when the move applies, not at the call (DRI-8). A point changed between the two moves the visual to the changed value.

## Change record

| Date | Entry | Change |
| --- | --- | --- |
| 2026-12-23 | `DRI-17` | **Added:** what an allocation is, that the numbers read from a sample's event aren't counted, and that the kernel keeps no event. It said only that the kernel allocates nothing per pointer sample, which was already false for a coordinate with a fraction. `DRD-83`, amended the same day |
| 2026-12-23 | Public surface | **Added:** `Drag.timeStamp`, the `timeStamp` of the event that last wrote `x` and `y`, and which hook a pointer sample reaches. A `Drag` carried no time, and the contract said nothing of the hook. `DRD-83` |
| 2026-12-09 | Public surface, `DRI-9`, `DRI-10` | **Changed:** a `Drag` disposer takes no argument. **Added:** `drag.outcome`, written at release before `drag.signal` aborts: the outcome, or `null` if destruction released the operation. A disposer used to receive that value as its argument. `DRD-79`, `DRO-23` |
| 2026-12-09 | Public surface | **Changed:** the step and the disposer that `requestStep` and `use` take, on the controller and on a `Drag`, declare `this: void`, so a function that declares another `this` fails typecheck. They declared no `this` parameter after the row of 2026-12-08, and `this: undefined` before it. `DRD-77` property 1 |
| 2026-12-08 | Public surface, `DRI-8`, `DRI-9`, `DRI-10` | **Changed:** `requestStep` and `use`, on the controller and on a `Drag`, take a function and nothing else, and call it with no receiver. A step coalesces with the same function. The composition passes `() => lifter.cancelLanding()` to the controller's `use`. They used to take an optional receiver, coalesce a step by step and receiver, and call each disposer on its receiver, and `cancelLanding` was passed with the lifter as its receiver. `DRD-77`, `DRO-22` |
| 2026-12-08 | `DRI-13` | **Changed:** an item that left the collection and stays in its list lands at its own place, where it stands. It used to land at the gap before the collection's first item, so the visual was drawn away from the drop and flew from there. `DRD-72` property 2, `DRF-56`, #276 |
| 2026-12-07 | `DRI-13` | **Changed:** a home landing whose gap's anchor, the row after the item's place or the row before it when the item is last, has left the list is skipped with no report too. It used to be reported as `sortable/anchor-outside-container`. `DRD-75` property 4, #632 |
| 2026-12-07 | `DRI-14`, `DRI-15`, `DRI-22` | **Changed:** at activation, `sortable` writes the lifted visual's four computed margins inline on the placeholder with its size, on the default placeholder and on a factory's, and the placeholder stands for the visual and never for the item. A block column whose margins collapse on both sides of an item meets `y()`'s term with the library's placeholder when every item has the lifted visual's vertical margins. `DRI-22`'s limit states where rows still jump when the visual isn't the item, and its remedy. The placeholder used to have the visual's size and no margins, a consumer gave `[data-drag-placeholder]` the rows' margins, and such a column met the term only then. `DRD-74`, #289 |
| 2026-12-07 | `DRI-13` | **Changed:** a landing whose item has left its list, or whose placeholder is gone, is skipped with no report. It used to say that every landing that can't run is reported and skipped. `DRD-75`, #200 |
| 2026-12-01 | Vocabulary | **Changed:** the _Lift_ preserves the visual's rendering except a descendant's transition of a property that promotion changed. When the visual's own rules don't set `color`, a descendant's `color` transition that is running at the grab is replaced by one toward the same color, and may end later than it would have, by at most the time it had run and a frame. It used to say that the lift preserves the visual's rendering, with no exception. `DRD-73`, #373 |
| 2026-11-30 | `DRI-9` | **Changed:** the lift writes padding, border, overflow, `color` and `background-color` only where promotion changed them, and keeps the visual's transitions of custom properties. It used to write all five from their values before promotion, and `transition: none`. `DRD-73`, #373 |
| 2026-11-25 | Public surface, `DRI-14`, `DRI-17`, `DRI-22` | **Added:** `DRI-22`, that every row move that the library makes is reported with `displacement`, that `layoutAnimation` takes a `timing` and honors reduced motion, the rows that the operation keeps, and what a command and a return measure. **Changed:** `layoutAnimation`'s options are `timing` alone. They used to be `duration` and `easing`, and its animations didn't change with reduced motion. A command, a drop whose last resolution moved the gap, and a return used to report nothing. `DRD-72`, #265 |
| 2026-11-25 | `DRI-22` | **Added,** after the feature proof: a commit that moves the rows around the placeholder, the limit of the placeholder's footprint, and what a throw of `timing` shows. `DRD-72`, #265 |
| 2026-11-24 | Public surface | **Added:** `sortable`'s `onStart` takes a second argument, the operation's kind, and `sortable.js` exports its type `SortableOperationKind`. It used to take the item alone. The row of `sortable.js` also names the types it already exported. `DRD-71` |
| 2026-11-15 | Public surface | **Changed:** a member of a controller, of a `Lifter` or of a `Drag` is called on its object, and the contract makes no statement about calling one detached. `cancelLanding` is passed to `use` with the lifter as its receiver. It used to say that `DraggableController`'s methods may depend on the controller as their receiver, and that the members of the `sortable` and `freeDrag` controllers and `Lifter.cancelLanding` work when detached. `DRD-69` |
| 2026-11-15 | `DRI-6` | **Removed:** development builds no longer count refused events. The suite counts them from outside the library, against the source and the published build. It used to say that development builds count each event a running pass refuses once. `DRD-67` |
| 2026-11-15 | `DRI-14` | **Added:** the term `y()` depends on, that moving the placeholder moves only the items it crosses, by one distance; that a block column whose margins collapse on both sides of an item doesn't meet it unless the placeholder has the items' margins; and the precision of `y()`'s geometry, 1/16 px, under which a pointer within 1/8 px of equidistant from two centers may give either gap. No behavior changes. The paragraph used to state no term that excluded collapsing margins, and no precision. `DRD-65`, `DRF-46`, `DRF-47` |
| 2026-11-12 | `DRI-14` | **Changed:** with `y()`, a resolution measures the items between the placeholder and the pointer, and one beyond, and the items' centers increase along y in the collection's order. A reversed column, an item that isn't rendered, or an authored transform that carries an item's center past a neighbour's, is outside the contract. The pointer drop measures one measured item again. The paragraph used to say that `sortable` measures the items at the operation's first resolution, and that the drop measures every item when the one it checks moved. `DRD-49` |
| 2026-11-12 | `DRI-20`, `DRI-21` | **Changed:** the drop marks the bounds and the drop targets stale before it resolves, so it clamps against the box and names the target under the release position as the tree stands at the drop, including after a scroll whose event hasn't reached the library yet. `DRI-21`'s drop used to resolve against geometry measured after any invalidation, and `DRI-20` said nothing about when the drop reads the box. `DRD-48`, `DRF-22` |
| 2026-11-12 | `DRI-14` | **Added:** the **Geometry** paragraph. A pointer drop measures one item again and measures every item only when that item moved, and a change in the items' sizes or relative positions during a drag that no scroll or resize causes needs `invalidate()`. The contract used to state nothing about the sortable drop's geometry, and the drop measured every item. `DRD-47` |
| 2026-11-10 | Public surface | **Added:** `draggable.js` exports the type `VerdictAwaiter`, and `free-drag.js` exports `DragAxis`, `FreeDragSubject` and `ResolveHome`. A type that a published signature names is exported, except the `axis` and `displacement` installers. Published signatures used to name these four, and no entry exported them. `DRD-39`, `DRF-10` |
| 2026-11-10 | `DRI-9` | **Corrected:** the lift's release and the landing's start are two disposers. The release runs first, and the landing still starts when the release threw. This was already `DRD-27`'s rule and the code's. It used to say that the lift is released as the last disposer and that the landing starts "in the same disposer", which implied that a throwing release stops the landing. `DRF-11` |
| 2026-11-09 | Public surface | **Added:** `Drag` and `Lift` are types of values the library creates, wrapped in `Readonly<>`, and a consumer doesn't implement or augment them. The code declared them as interfaces, which a consumer could augment. **Corrected:** the overloads without a receiver declare `this: undefined` on the callback, as `DRD-35` property 1 and the code have it. The sketch had no `this` there. `DRD-38`, and the callback list report's finding 2 |
| 2026-11-09 | Public surface, `DRI-8`, `DRI-9`, `DRI-10` | **Added:** `requestStep` and `use`, on the controller and on a `Drag`, take an optional receiver, which is an object, and call the callback on it. A disposer registered twice runs twice. **Changed:** steps coalesce by step and receiver. It used to say that a step and a disposer are called with no receiver, and that the same function requested again before it runs runs once. `DRD-35` |
| 2026-11-09 | Public surface | **Changed:** `DraggableController`'s methods are called on the controller and may depend on it as their receiver. **Added:** a step and a disposer are called with no receiver. It used to say that no controller method depends on `this`, so each works when detached, for `draggable`'s controller too. The `sortable` and `freeDrag` controllers and `cancelLanding` still work when detached. `DRD-34` |
| 2026-11-09 | Vocabulary, public surface, `DRI-9`, `DRI-13`, `DRI-17`, `DRI-18`, `DRI-20` | **Changed:** the built-ins and the lift are extended by capabilities, each filling one named slot. `land(x, y, landing)` requires a `Landing`, `{ timing, start }`, and the lift starts no animation of its own. `lift.js` exports the type `Landing`, and `landing` is also exported from `lift/landing.js`. DRI-13's elevation, residue and reduced-motion properties are `landing()`'s. Without a `Landing`, nothing animates. It used to say that `land(x, y, timing?)` took an optional `LandingTiming` and applied the default duration and easing without one, that `lift.js` exported `LandingTiming`, and that reduced motion covered a landing that a custom behavior named with no timing. **Added:** `Host` and `Capability` in the vocabulary, the capability paragraph, `free-drag/drop-targets.js`, the request's `target`, and capability clauses in DRI-17 and DRI-18. **Repaired:** a controller-lifetime geometry cache is measured again in each operation. `bounds` used to clamp against a box read before a scroll between operations. `DRD-33`, `DRF-5` |
| 2026-11-09 | `DRI-21` | **Added:** `freeDrag`'s drop targets. `DRD-33`, `DRO-11` |
| 2026-11-08 | `DRI-6` | **Changed:** development builds count each refused event once. An event refused by both the session's listener on the window and the root's listener used to count only where the root refused it, because the session passed no event. `DRD-32` |
| 2026-11-08 | `DRI-14` | **Changed:** the library borrows the `items()` array, keeps it from activation or the last rebase until the drop, and lands at a home gap saved at those pulls. The consumer keeps the retained array consistent: it completes an in-place change before the library can read again, or it replaces the array. It used to say that each pull copies the array, and that the consumer may change it at any time. `DRD-31` |
| 2026-11-08 | Vocabulary, public surface, `DRI-3`, `DRI-8`, `DRI-9`, `DRI-18` | **Changed:** `activate` returns the behavior's operation, which holds `start`, `move`, `drop`, `settle` and `end`, or `null` to decline. It used to return `undefined` or `false`, and those hooks were the behavior's, called with the `Drag`. A step receives the operation, and used to receive the `Drag`. The `Drag` has no `state`: `activate` receives it. `activate` is required. **Added:** the type `BehaviorOperation`. `DRD-30` |
| 2026-11-08 | Public surface | **Changed:** `lift.js` exports the class `Lifter` and the type `LandingTiming`. `Lift` has no `translatedX` or `translatedY`, and `land(x, y, timing?)` copies the timing's values at the call. It used to export `createLifter` and `Landing`, and `land` took a `Landing`. This entry was not updated when `DRD-29` was implemented at `b33890461`. `DRD-29`, `DRF-3` |
| 2026-11-07 | Public surface, `DRI-9`, `DRI-10`, `DRI-13`, `DRI-17`, `DRI-18` | **Changed:** the kernel has no lift. A behavior composes it with `createLifter`, acquires it in `activate`, keeps the `Lift` in its state and calls `land` in `settle`. The lift's release and landing are its first `use` disposer, and its landing's cancel is a controller disposer. It used to be the behavior's `lift` member: the kernel acquired it, released it after the disposers, started the landing that `settle` returned and cancelled it at destruction, and the ten lifted members were on the `Drag`. `Behavior.lift`, the lifted types and `Admission`'s `visual` and `box` are removed, and `settle` returns nothing. `Landing` is exported from `lift.js`, and it used to be exported from `draggable.js`. **Added:** each entry's types. This replaces the text at `6d5ba89e7`, never implemented, in which the members moved to `drag.lift`. `DRD-27`, `DRD-28` |
| 2026-11-07 | Public surface | **Added:** an option callback of `sortable` or `freeDrag` receives only its documented values. The `placeholder` factory had received the operation's `Drag` at `3084191bb`. `DRD-25` |
| 2026-11-07 | `DRI-14` | **Added:** each pull copies the array that `items()` returns. `DRD-25` |
| 2026-11-07 | Public surface | **Added:** hooks are called as methods of the behavior, and controller methods don't depend on `this`. `DRD-20` |
| 2026-11-07 | `DRI-3`, `DRI-14` | **Added:** the kernel's quiet decline for a disconnected item. A command is pulled at activation too. It used to skip the second pull. `DRD-18` |
| 2026-11-07 | `DRI-4`, `DRI-19` | **Added:** `Escape` is consumed when it decides a started operation, and the input rules. `DRD-17` |
| 2026-11-07 | `DRI-8` | **Changed:** requests through a `Drag` are scoped to its operation. A retained `Drag`'s step used to receive a later operation's `Drag`. `DRD-16` |
| 2026-11-07 | `DRI-9`, `DRI-12` | **Changed:** the landing starts before focus, and focus is restored after `end`. Focus used to be step 6, before the landing and before `end`. **Added:** the lift owns what it writes. `DRD-14`, `DRD-15` |
| 2026-11-07 | `DRI-13` | **Added:** a grab during a landing keeps the visual under the pointer. `DRD-18` |
| 2026-11-07 | `DRI-20` | **Added:** free drag's offset is measured against home at the drop. `DRD-19` |
| 2026-11-15 | Accepted differences from drag2 | **Added:** `moveTo` reads its point when the move applies. `DRF-44` |
