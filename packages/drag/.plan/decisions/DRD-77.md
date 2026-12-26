#### DRD-77 — `requestStep` and `use` take a function and no receiver, the lists are arrays, and only the library's own bound methods are passed detached

**Status:** active, decided on 2026-12-08 by the architect on the owner's direction `DRO-22`, on `owner-review-2026-12-08`. **Unimplemented:** the owner's uncommitted edits implement part of it, and [`owner-review-plan.md`](../../../../.plan/owner-review-2026-12-08/owner-review-plan.md) Part A lists what they still lack. **Implemented** by #653. Supersedes `DRD-35`, `DRD-36` and `DRD-53`, and `DRD-69` properties 2 and 5. Amends the contract's public surface, `DRI-8`, `DRI-9` and `DRI-10` in this record's commit, and `DRD-68` property 2 for _draggable alone_'s module list (property 5).

**Decided on 2026-12-08 by the architect, on the owner's direction (`DRO-22`)** and his uncommitted edits on `e2d372ee9`: `kernel/gesture.ts`, `kernel/session.ts`, `kernel/drag.ts`, `lift.ts`, `sortable/behavior.ts`, `sortable/y.ts`, `sortable/xy.ts` and `sortable/layout-animation.ts`. `.scripts/next-id.sh` handed out the number.

**Required properties:**

1. **Signatures.** Each takes a function and nothing else, and the function's type declares `this: void`:
   - `Drag.requestStep(step)` and `DraggableController.requestStep(step)`, where `step` receives `Operation | null`;
   - `Drag.use(dispose)`, where `dispose` receives `Outcome | null`, and `DraggableController.use(dispose)`, where it receives nothing.

   The internal signatures take no receiver either: `Gesture`'s `enter(step, argument)`, `requestStep(step)` and `use(dispose)`, and the session's `Drag`, and their function types declare `this: void` too. No overload with a receiver remains, so passing a second argument fails typecheck. A function that declares another `this`, as a method declared `(this: Axis, …)`, fails typecheck. An arrow, and a method whose `this: void` overload `drag:DRD-78` property 2 requires, pass.

2. **Calling.** The kernel calls each step and each disposer as a function, with no receiver, on every path that `DRD-35` property 2 named: an idle request, a step from the list, a disposer in a release walk or in teardown, and a late `use`.
3. **Steps coalesce by identity.** A step requested during a pass is dropped when the same function is waiting. Request order is kept. An entry is removed before its step is called, so a step that requests itself again is added again. A step requested while idle runs at once and enters no list (`DRI-17`).
4. **Disposers are unchanged from `DRD-35` property 4,** without the receiver. Every `use` call adds an entry, so a disposer registered twice runs twice. A walk runs last in first out, runs every disposer whatever another one throws, and reports each throw once through `raise` called on the controller. A late `use` runs its disposer at once. `DRI-9` step 5 and `DRI-10`'s order of `cancelLanding` depend on the last in first out order.
5. **The lists are arrays.** `Gesture`'s steps, `Gesture`'s controller disposers and each `Session`'s operation disposers are each one private array of functions. `kernel/callbacks.ts`, its `List`, `queue()` and `stack()`, and `drag.ts`'s `runDragDisposer` and `runDisposers` go, with their tests. _draggable alone_'s module list in `tests/size.node.test.ts` loses `kernel/callbacks.js`, and `kernel/drag.js`, which then holds only types. The list's allocation probe stays in the record as `probes/callback-list/allocation.ts.txt`, outside the typecheck, because the module that it measures is gone. A release walk and a teardown leave their arrays empty, so a released session and a destroyed controller hold no step and no disposer.
6. **Which functions the library passes detached.**
   - **Its own methods,** bound by `@bind` from `@ydinjs/macros`: `Gesture`'s `#press`, `#command` and `raise`, the session's `#move`, `#up` and `#endPending`, `SortableBehavior.invalidate`, the drop-target tracker's release and resolve, and any other that a site passes to `enter`, `requestStep` or `use`.
   - **Never a member of an interface that a third party implements.** `InsertionGeometry.invalidate` and `.retire`, `DisplacementSink.retire`, and the members of `DropTargetTracker` and `MotionConstraint` are called on their objects. A site that needs one as a step or a disposer wraps it in a function that it makes once for the lifetime it serves: once per operation for the axis, once per controller for the sink. A wrapper made per event would defeat property 3's coalescing.
   - _Why:_ a third party's implementation can be a class or an object literal, and no type can require it to be bound (`drag:DRD-78`). The library knows only its own classes.
7. **Allocation.** Nothing is allocated per sample, and an idle request allocates nothing (`DRI-17`). The wrappers of property 6 are allocated once per operation or per controller.
8. **The contract and the README.** The contract states properties 1 to 4 (this record's commit). The README's examples pass a bound method or an arrow, and its composition passes `() => lifter.cancelLanding()` to the controller's `use`.

**What this supersedes:**

- **`DRD-35`,** whole: the receiver argument, coalescing by pair, `CallbackList` and its built-in call sites. Its property 4 continues in property 4 above without the receiver. The amendments that `DRD-35` made to `DRD-16`, `DRD-34` properties 6 and 8, and the contract go with it: the list holds functions, and a step coalesces by identity.
- **`DRD-36` and `DRD-53`,** whole: the list's representation and module.
- **`DRD-69` property 5,** the public receiver argument, and **property 2's** receiver at the README's `use(lifter.cancelLanding, lifter)`. Its properties 1, 3, 4 and 6 to 8 stand: `Lifter.cancelLanding` is called on the lifter, and the composition passes an arrow that calls it.
- **`DRD-63`'s receiver forms,** as `DRD-69` left them: `sortable`'s `invalidate` step and the tracker's release and resolve are bound methods passed alone.

**Costs.**

- **Size:** not measured. `DRO-12`'s figures measured the list that this removes. The plan's Part A owes `aube exec just size`, and `DRO-20` moves the ceilings with the change that the owner approves.
- **Public surface:** a consumer that passed a receiver now passes a bound method or an arrow. The package is `private` at `0.1.0`, so no published version changes.
- **A consumer's stable step** is a function that the consumer keeps, as `DRD-34` property 8 had it before `DRD-35`. A method passed with its receiver no longer coalesces by the pair.

**Not adopted.**

- **Keeping the receiver argument beside `@bind`.** It's two ways to pass one method, and the owner removes the one that he calls his own invention.
- **Requiring `this: void` on the third-party interfaces' members,** so that a site may pass them detached. TypeScript doesn't check it against an implementation (`drag:DRD-78`), so it would move the failure to the implementer's runtime.

**Dated 2026-12-08 by the architect: `cancelLanding` is called on the lifter** (`drag:DRD-78`'s second note of that date). The decision is amended in place, because it isn't on `main`.

- **What this note changed:** property 6 listed `Lifter.cancelLanding` among the library's own bound methods. Property 8 said _"`controller.use(lifter.cancelLanding)` takes no second argument"_. The supersession of `DRD-69` ended _"except where `drag:DRD-78` names `cancelLanding`."_

**Dated 2026-12-09 by the architect: the rulings on Architect B's read at `e71459ebf` and on the implementer's open items at `184a58e1d`,** on the coordinator's task for #653. The decision is amended in place, because it isn't on `main`.

- **`this: void` on the step and disposer types (Architect B's `architect-5`).** `main`'s types declared `this: undefined`, and a method declared `(this: Axis, …)` failed typecheck there. Property 1's _"with no `this` parameter"_ dropped that check: `(operation: Op | null) => void` accepts such a method. The architect's `tsc --strict` [probe](../../../../.plan/owner-review-2026-12-08/probes/this-void-callback.ts.txt) of 2026-12-09, TypeScript 7.0.2, read ([reading](../../../../.plan/owner-review-2026-12-08/checks/this-void-callback.txt)) that `(this: void, operation: Op | null) => void` refuses it with TS2345, and accepts an arrow, a method with no `this` declared and a method with a `this: void` overload. `void`, not `undefined`, because it is the form of `drag:DRD-78` property 2's overloads, and the oxlint configuration on the branch allows it as a `this` parameter. A method with no `this` declared still passes, and `unbound-method` is the check for it.
- **Property 6's list (`architect-6`) stands.** The read said that `sortable.ts` wraps `behavior.invalidate` once per controller. At `184a58e1d`, `sortable.ts` passes the bound `behavior.invalidate` alone, and the arrow there is the controller's public `invalidate`. The list names the nine methods that carry `@bind` in `src`, and it ends with _"and any other"_. The wrappers once per lifetime are the second bullet's.
- **Teardown empties the list (`architect-7`).** At `184a58e1d`, `Gesture#teardown` empties `#steps` before the walk and `#disposers` after it, and a session's release walk empties its own. Property 5's last sentence now states it. No row is owed, because what a destroyed controller retains is visible only to the garbage collector.
- **The module list and the probe (the implementer's open items).** Both follow from property 5's removal of `kernel/callbacks.ts`. `DRD-68` property 2 keeps the module list from changing under a re-base of the ceilings. A list that loses a module that a decision removes brings in no code, so property 5 now names the two modules and amends `DRD-68` property 2 for them. The probe keeps the readings of `DRO-12`'s figures, as the record keeps other retired probes under `.txt`.
- **What this note changed:** the status had no _Implemented_ sentence, and named no amendment of `DRD-68`. Property 1 said _"with no `this` parameter"_, and its internal signatures declared nothing about `this`. Property 5 ended at _"go, with their tests."_
- **What the implementer owes, in #653:** property 1's `this: void` on `Drag.requestStep`, `Drag.use`, `DraggableController.requestStep` and `.use`, and `Gesture`'s and the session's step and disposer types, and rows in `callbacks.declaration.test.ts`: a method declared `(this: Axis, …)` is refused at each of the four public signatures, and an arrow and a method with a `this: void` overload are accepted. `aube exec just size` reads every row unchanged. Then the status sentence's exception goes.

**Amended 2026-12-09 by `drag:DRD-79` and `drag:DRD-80`,** on the owner's direction `DRO-23`. The text above is unchanged.

- **Property 1:** `Drag.use`'s `dispose` receives nothing, as the controller's does. The released outcome is `drag.outcome` (`DRD-79`).
- **Property 5:** the two disposer lists are a `DisposableDragStack` each, not arrays (`DRD-80`). `Gesture`'s steps stay an array. Property 4's order and totality hold.

**Amended 2026-12-19 by `drag:DRD-82`,** which supersedes `DRD-80`. The text above and the note of 2026-12-09 are unchanged.

- **Property 5:** each of the two disposer lists is the engine's `DisposableStack`, and no longer a `DisposableDragStack`. Property 4's order and totality hold.
