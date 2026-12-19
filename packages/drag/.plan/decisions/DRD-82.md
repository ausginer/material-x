#### DRD-82 — drag uses the engine's `DisposableStack`, and the polyfill and `DisposableDragStack` go

**Status:** active, decided on 2026-12-19 by the architect on #803, at `origin/main` `5c8e2e5b8`, on the input that the owner approved on 2026-12-16 ([sources](../native-disposable-stack-1/sources.md#the-input)). **Unimplemented:** [`native-disposable-stack-plan.md`](../native-disposable-stack-1/native-disposable-stack-plan.md) implements it. **Implemented** by #869. Supersedes `DRD-80`, whole. Amends `DRD-77` property 5 and the second direction of `DRO-23`. `.scripts/next-id.sh` handed out the number.

**`DRD-80` property 3's condition holds.** The polyfill was to go once every engine that drag supports ships `DisposableStack`, and Safari was the one missing on 2026-12-09. Before 1.0.0, drag supports the current stable release of each browser in Baseline's core set, Safari on macOS and iOS included (CONTRIBUTING.md §Language and platform, `repo:RD-20`, `repo:RD-27`). Safari 27.3 is that release since 2026-12-14, and it ships `DisposableStack`. Two sources that don't depend on each other say so ([sources](../native-disposable-stack-1/sources.md)):

- **Apple's release notes for Safari 27.3,** for iOS 27.3 and macOS, list "Explicit Resource Management" under JavaScript's new features. WebKit's notes for Safari Technology Preview 250 say that this support includes `DisposableStack`.
- **MDN's browser-compat-data 8.1.14** gives Safari 27.3 and Safari on iOS 27.3 for `DisposableStack`, its constructor, `defer` and `dispose`. Chrome and Edge have them since 134, and Firefox since 141.

web-features 3.51.0 now lists the feature as Baseline newly available since 2026-12-14. No engine run has read Safari 27.3: the runner of `safari.yml` had Safari 27.2 on 2026-12-16. Property 6 makes that reading a merge condition.

**`DisposableDragStack` goes with the polyfill.** It named the part of `DisposableStack` that a second implementation had to provide, so that one field type covered both (`DRO-23`). Without the polyfill there is one implementation, the engine's, and an interface that only narrows a built-in type is an abstraction that exists once (CONTRIBUTING.md Part II §2). The two rules that its JSDoc stated belong to the owners, whose `use` keeps them, and property 3 keeps them there. `Stack` was the choice between two classes, and it goes too.

**Required properties:**

1. **No polyfill.** `src/kernel/disposable-stack-polyfill.ts` is deleted. No module of drag defines a stack class or tests whether `globalThis.DisposableStack` exists.
2. **No `DisposableDragStack` and no `Stack`.** `src/kernel/disposable-drag-stack.ts` is deleted. `Gesture` and the session each construct their disposer list with `new DisposableStack()`, and the field's type is the engine's `DisposableStack`. Drag calls `defer` and `dispose` on it and nothing else: it reads no `disposed`, and calls no `use`, `adopt` or `move`.
3. **The owners state the two rules.** A comment at each owner's disposer list or `use` says that no callback throws, because `use` wraps each disposer to report its throw, and that whether the list is closed is the owner's state, so `use` runs a late disposer at once instead of deferring it. The reasons are the engine's: `dispose` would collect throws into a `SuppressedError`, and `defer` after `dispose` throws a `ReferenceError`. The comment states the rule once per owner and copies no record text.
4. **`DRD-80` properties 4 to 7 hold unchanged:**
   - `use`, on the controller and on a `Drag`, defers a wrapper that calls the disposer and reports a throw through `raise`, so `dispose()` never throws and each throw is reported once, in the order of the walk;
   - the session's `use` runs the wrapper at once when `drag.signal` has aborted, and the controller's when destruction is applied. Neither reads a state of the stack, so a `use` that a disposer makes during the walk runs at once;
   - last in first out, every disposer runs, each throw is reported once, and every `use` call is its own entry (`DRD-77` property 4). A released session and a destroyed controller hold no disposer;
   - each `use` call allocates its wrapper, and each session and each controller allocates one stack. Nothing is allocated per sample, and an idle request allocates nothing (`DRD-77` property 7, `DRI-17`).
5. **The rows.** The polyfill's unit rows, the rows on `Stack`, the rows that run the owners over the polyfill, `tests/support/stack-substitute.ts` and the module mock of `disposable-drag-stack.ts` in `tests/support/oracles.source.ts` are deleted. Each property that the owners' rows over the polyfill assert keeps a row over the engine's stack, for the session and for the controller. Where another row already asserts it, that row is the witness. A deleted row that has no such witness is kept, without the substitute. Rows name no engine.
6. **Real Safari before merge.** The pull request isn't armed for merging until a `safari.yml` run on its head reads Safari 27.3 or later in its step "macOS and Safari versions", and `shipped/drag/safari`, `browser/drag/safari` and `consumer/drag/safari` each pass. Only the owner can waive this.
7. **Size.** `size.node.test.ts`'s module list for "draggable alone" loses `kernel/disposable-drag-stack.js` and `kernel/disposable-stack-polyfill.js`. `aube exec just size` in `packages/drag` reads every composition. The owner approved the removal on 2026-12-16, so the ceilings move to the readings under `DRO-20`, and the report gives each row's change.

**What changes for users of drag.** In Chrome, Edge, Firefox and Safari 27.3 or later nothing changes in behavior. Chrome, Edge and Firefox already ran the engine's stack. Every composition loads less code. In an engine without `DisposableStack`, such as Safari or Safari on iOS before 27.3, constructing a controller throws a `ReferenceError`. That engine is outside drag's Baseline. drag is unpublished, so no released version changes.

**Costs.**

- **Older Safari stops working,** on macOS and on iOS, until the user updates to 27.3. The package's Baseline accepts that before 1.0.0. From 1.0.0 each major pins the Baseline of a year that has ended. Baseline 2026 includes `DisposableStack` and an earlier year doesn't, so a 1.0.0 that pins 2025 or earlier needs a decision on it first.
- **The merge waits for GitHub's runner image,** which had Safari 27.2 on 2026-12-16. On 27.2 every drag row that builds a controller would fail in the real-Safari job, and the job would stop showing anything else about drag.
- **No runtime cost** in Chromium and Firefox, which run the same code as before. In Safari, `defer` and `dispose` are the engine's.

**Not adopted.**

- **Keep `DisposableDragStack` as a type.** It costs no bytes, and it would stop a change from reading `disposed` against property 4. But it is a second name for a built-in type, its module would hold one declaration, and the rule it would guard is stated at the owners and witnessed by rows.
- **Keep the polyfill until Baseline widely available.** That is the floor from 1.0.0 only, as a pinned year. Before 1.0.0 the floor is the current stable release.
- **Keep the polyfill until the runner reads 27.3.** The runner is an instrument and not the support policy. Property 6 waits for it at the merge, and the decision and its implementation don't wait.
- **A check that throws a clearer error where `DisposableStack` is missing.** It would guard against an engine outside the Baseline, which CONTRIBUTING.md Part II §1.1 rejects.
