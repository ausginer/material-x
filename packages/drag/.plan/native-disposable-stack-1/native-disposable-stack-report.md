# drag uses the engine's `DisposableStack`: report

**Date:** 2026-12-19. **Base:** `17fb4d9a8`. **Branch:** `drag/native-disposable-stack-1`. **Decision:** `drag:DRD-82`, from #803 at `17fb4d9a8`. **Plan:** [`native-disposable-stack-plan.md`](native-disposable-stack-plan.md). **Status:** implemented. The merge waits for `DRD-82` property 6.

## Commits

- `6e99451b3`: `Gesture` and the session construct `#disposers` with `new DisposableStack()`. `src/kernel/disposable-stack-polyfill.ts`, `src/kernel/disposable-drag-stack.ts`, `tests/disposable-drag-stack.browser.test.ts` and `tests/support/stack-substitute.ts` are deleted, with the module mock in `tests/support/oracles.source.ts`. The module list of "draggable alone" in `tests/size.node.test.ts` loses the two modules.
- `2440722c6`: the ceilings and the control in `bench/size/measure.ts` move to their readings.

Each owner's comment at `#disposers` states the two rules of property 3: no callback throws, because `use` wraps each disposer to report its throw, and whether the list is closed is the owner's state, so `use` runs a late disposer at once. The comments at the two `dispose()` calls are unchanged. `use` and the walks are unchanged (property 4).

## The rows of `drag:DRD-80 the owners over DisposableStackPolyfill`

Every row has a witness over the engine's stack, so no row is kept and the file is deleted whole.

| Deleted row | Witness |
| --- | --- |
| should build the controller's and the session's stacks from the polyfill | None needed: the row counted the substitute's constructions |
| should run a session's disposers last in first out at release | `release.browser.test.ts`, "should run disposers last in first out, past a throw"; `callbacks.browser.test.ts`, "should run operation cleanup last in first out, once per call" |
| should run every session disposer when one throws, and report the throw once | `release.browser.test.ts`, "should run disposers last in first out, past a throw": a disposer on each side of the throw, the log `['last added', 'first added']` and one fault |
| should run a session disposer used in the walk or after release at once | `callbacks.browser.test.ts`, "should run a late disposer at once, inside the walk that adds it": a `use` from a disposer runs between its `adder before` and `adder after`, and a `use` after release runs at once |
| should run the controller's disposers last in first out at teardown | `callbacks.browser.test.ts`, "should run controller cleanup last in first out at teardown, once per call, and a late one at once" |
| should run every controller disposer when one throws, and report the throw once | `callbacks.browser.test.ts`, "should continue the teardown walk past a throwing disposer, and call each with no receiver"; `faults.browser.test.ts`, "should report disposer throws during destruction once each" |
| should run a controller disposer used in the walk or after teardown at once | `callbacks.browser.test.ts`, "should run controller cleanup last in first out at teardown, once per call, and a late one at once": a disposer's `panel.use(b.dispose)` logs `b` between `adder before` and `adder after`, and the `panel.use(b.dispose)` after teardown logs `b` at once |

**The plan's open case has a witness.** The architect found none for a controller `use` made by a disposer during teardown. The last row of the table shows one: lines 369 to 373 and 378 of `callbacks.browser.test.ts` at `6e99451b3`.

## Discriminating check

In `Gesture.use`, the condition `this.#destroyed && !this.#resolveDestroyed` was replaced by `false`, so the controller's `use` always defers, and `callbacks.browser.test.ts` ran in `browser (chromium)` with `-t 'controller cleanup'`. Then the change was reverted.

- "should run controller cleanup last in first out at teardown, once per call, and a late one at once" fails on the order: the log is `['a', 'c', 'adder before', 'a']`. The engine's `defer` threw `ReferenceError: Cannot call DisposableStack.prototype.defer on an already-disposed DisposableStack` inside the disposer, and `use`'s wrapper reported it as a fault.
- "should call a late controller disposer with no receiver" fails on the same `ReferenceError`, from a `use` after teardown.
- The other three rows of the block pass.

## Size

`aube exec just size` in `packages/drag`, Brotli quality 11, which the ceilings gate. Before is `17fb4d9a8`'s `src` and `tests`, read in this worktree; after is `6e99451b3`. Each ceiling moved to its reading under `DRO-20`, and the control of "draggable alone" too.

| Row | Brotli before | Brotli after | Change | gzip before | gzip after |
| --- | --: | --: | --: | --: | --: |
| draggable alone (control) | 2142 | 2092 | −50 | 2386 | 2337 |
| draggable + lift | 3997 | 3956 | −41 | 4458 | 4404 |
| example: resize handle | 3213 | 3167 | −46 | 3572 | 3521 |
| example: drop zone | 4636 | 4583 | −53 | 5153 | 5097 |
| example: canvas group | 3211 | 3152 | −59 | 3543 | 3492 |
| freeDrag | 5068 | 5025 | −43 | 5631 | 5576 |
| freeDrag + bounds + landing | 5543 | 5491 | −52 | 6152 | 6092 |
| sortable + y | 6758 | 6714 | −44 | 7476 | 7428 |
| sortable + xy | 6707 | 6680 | −27 | 7434 | 7390 |
| complete | 7644 | 7581 | −63 | 8447 | 8400 |

Every row shrinks because every composition loaded the two modules through `Gesture`. Before the change each ceiling equalled its reading. "draggable alone" has 5 modules after the change.

## Checks

- `just fmt`, `just lint-fix`, `just fmt` and `just lint` on the four changed code files and `bench/size/measure.ts`, and `just typecheck`, in `packages/drag`: clean.
- `git grep -n 'DisposableStackPolyfill\|DisposableDragStack\|disposable-drag-stack\|disposable-stack-polyfill\|stackSubstitute' packages/drag/src packages/drag/tests` finds nothing.
- `aube exec just test` in `packages/drag`, at `6e99451b3` with the ceilings of `2440722c6`: the projects `browser (chromium)`, `consumer (chromium)`, `shipped (chromium)`, `node` and `declaration`, 74 files and 1367 tests pass.

## Not read

- **Firefox and WebKit:** CI's `verify` reads them.
- **Safari:** no run here. `DRD-82` property 6 makes the merge wait for a `safari.yml` run on the pull request's head that reads Safari 27.3 or later in "macOS and Safari versions", with `shipped/drag/safari`, `browser/drag/safari` and `consumer/drag/safari` passing. The implementer doesn't start that run. On Safari before 27.3, every row that builds a controller throws a `ReferenceError`.
