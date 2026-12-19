#### DRD-80 — The disposer lists are a `DisposableDragStack`: native `DisposableStack` where the engine has it, and a micro-polyfill marked for removal

**Status:** **superseded on 2026-12-19 by `DRD-82`,** whole. Safari 27.3 ships `DisposableStack` on macOS and iOS, so property 3's condition holds: drag uses the engine's stack, and the polyfill, `DisposableDragStack` and `Stack` go. Before: active, decided on 2026-12-09 by the architect on the owner's direction `DRO-23`, on `owner-review-2026-12-08` at `6d737fb4e`. **Unimplemented.** **Implemented** by #653. Requires `drag:DRD-79`, because the stack's callbacks take no argument. Supersedes `DRD-77` property 5 for the two disposer lists. `.scripts/next-id.sh` handed out the number.

**What it replaces.** At `6d737fb4e`, `Gesture` and `Session` each hold a disposer array and write two `try`/`catch` blocks around it: one in `use`, for a late disposer, and one in the walk. `runDragDisposer` and `runDisposers`, before `DRD-77`, gathered them as free functions that took the list, the controller and the receiver, and the owner called that inside out (`DRO-23`).

**Two differences from `DisposableStack`, closed by the owners, not by the stack:**

- **A throw.** `DisposableStack.prototype.dispose` runs every callback, chains their throws in a `SuppressedError` and throws it at the end. The contract reports each throw once, as its own `DragFault` (`DRI-9`, `DRI-10`). Safari has no `SuppressedError` either, so a polyfill couldn't match native here.
- **A late `defer`.** After `dispose()`, `defer` throws a `ReferenceError`. The contract runs a late disposer at once.

**Required properties:**

1. **The interface.** A module of `src/kernel` declares `DisposableDragStack`, with `defer(onDispose: () => void): void` and `dispose(): void`, and nothing else. Its JSDoc says that it is the part of `DisposableStack` that drag uses, that no callback throws, and that whether it is closed is its owner's state. It isn't exported from a published entry.
2. **Native where it exists.** A factory returns `new DisposableStack()` when `globalThis.DisposableStack` is defined, and the polyfill otherwise. The test is made once, at the module's evaluation or at the first call, not per operation.
3. **The polyfill** is a module of its own under `src/kernel`, as `has-slotted.ts` is in `@ydinjs/material-x`. It keeps the callbacks in one array, and `dispose()` calls them last in first out, empties the array, and does nothing when called again. It doesn't catch, and it has no `SuppressedError`. A `TODO` at its head says to delete it, with the factory's test, once every engine that the package supports ships `DisposableStack`, and names Safari as the one missing on 2026-12-09.
4. **No callback throws.** `use`, on the controller and on a `Drag`, wraps each disposer once in a function that calls it and reports a throw through `raise`, called on the controller. That wrapper is what it defers. So `dispose()` never throws, natively or in the polyfill, and each throw is reported once, in the order of the walk.
5. **Whether a list is closed is its owner's.** `use` decides between running the wrapper at once and deferring it, by the condition it reads at `6d737fb4e`:
   - the session's `use`: `drag.signal` has aborted;
   - the controller's `use`: destruction is applied, that is, the destruction slot was cleared.

   Neither reads a state of the stack. So the controller is closed before `terminate()`, as it is at `6d737fb4e`, and its stack is disposed after it. A `use` that a session's disposer makes on the controller during `terminate()` runs at once.

6. **Order and totality are `DRD-77` property 4's:** last in first out, every disposer runs, each throw is reported once, and every `use` call is its own entry. A released session and a destroyed controller hold no disposer.
7. **Allocation.** Each `use` call allocates its wrapper, and each session and each controller allocates one stack. Nothing is allocated per sample, and an idle request allocates nothing (`DRD-77` property 7, `DRI-17`).
8. **Size.** `aube exec just size` in `packages/drag`. The polyfill ships in every composition until it is deleted. `DRO-20` moves the ceilings with the change that the owner approves.

**Not adopted.**

- **A stack class of the library's own that keeps the argument of its run** (the architect's first sketch). Its stored argument is valid only after the run, and `DRD-79` removes the argument.
- **The free functions `runDragDisposer` and `runDisposers`.** `DRD-77` property 5 removed them, and the owner rejects their shape (`DRO-23`).
- **Native `dispose()` with the `SuppressedError` chain unwrapped into reports.** Safari has no `SuppressedError`, a disposer that throws a `SuppressedError` of its own would be unwrapped wrongly, and the reports would come last first.
- **A `DisposableStack` polyfill package.** The owner wants none, and drag uses two members.

**Dated 2026-12-09 by the architect, on the owner's directions of the same day: an exported constant, not a factory, and a witness for the polyfill path.** Relayed by the coordinator, on `owner-review-2026-12-08` at `90ef06878`, which implements property 2 as `createDisposableDragStack()` over a module-level `Stack`. The decision is amended in place, because it isn't on `main`.

- **The owner's words, translated:** _"We can just do `export const Stack`."_ (Russian: «Можем же просто сделать `export const Stack`».) He sees no reason for a separate function when the class already exists.
- **Property 2, as it now reads.** `disposable-drag-stack.ts` exports a constant, `Stack`, typed `new () => DisposableDragStack`. It is the engine's `DisposableStack` when `globalThis.DisposableStack` is defined, and the polyfill class otherwise, chosen once, at the module's evaluation. `Gesture` and `Session` construct their stacks with `new Stack()`. No factory function remains. Native first stands: where the engine has `DisposableStack`, drag uses it.
- **The witness for the polyfill path.** An engine that the suite runs may have a native `DisposableStack` while the engine shipped to users doesn't: Safari has it only behind a flag on 2026-12-09, and the suite's WebKit reports a native one. So no engine run is guaranteed to reach the polyfill through `Stack`. Two kinds of row cover it in every engine:
  - **the polyfill as a unit,** constructed directly: last in first out, and a second `dispose()` does nothing;
  - **the owners over the polyfill:** rows that replace `Stack` with the polyfill class through a module mock, so that `Gesture`'s and the session's wrap, defer and `dispose()` run through it. They assert `DRI-9` step 4 and `DRI-10`'s order, every disposer running when one throws with each throw reported once, and a late `use` running at once.
  - The row on `Stack` itself reads which class it is in the engine at hand, and isn't the polyfill's witness.
- **What this note changed:** property 2 said _"A factory returns `new DisposableStack()` … The test is made once, at the module's evaluation or at the first call"_. Property 3's `TODO` named _"the factory's test"_: it now names the test in `Stack`'s definition.
- **What it doesn't change:** properties 1 and 3 to 8, and `DRD-79`.
