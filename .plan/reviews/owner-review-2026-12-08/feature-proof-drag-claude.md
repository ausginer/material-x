# #653, the owner's review of 2026-12-08, the `@ydinjs/drag` part: feature proof

**Files read at `b9e5f62d1`**, the head of `owner-review-2026-12-08` and of #653 when the coordinator's task was sent, from `origin`, in slot d with a detached head. Diff reviewed: `packages/drag` from `f6f07551d`, the merge base with `main`, to `b9e5f62d1`, all of it. The root lint configuration was read only where `drag:DRD-78` and `repo:RD-150` touch drag.

Written by the reviewer (Mx Reviewer D) on 2026-12-09, as an adversarial read on the coordinator's task. The Spring, the macros and the repository-wide lint are another reviewer's, and this review doesn't read them.

**Governing records:**

- [`owner-review-plan.md`](../../owner-review-2026-12-08/owner-review-plan.md) Part A items 4 to 12 and Part B item 17.
- [`drag:DRO-22`](../../../packages/drag/.plan/decisions/DRO-22.md); [`drag:DRD-77`](../../../packages/drag/.plan/decisions/DRD-77.md) with its note of 2026-12-09; [`drag:DRD-78`](../../../packages/drag/.plan/decisions/DRD-78.md); [`drag:DRD-68`](../../../packages/drag/.plan/decisions/DRD-68.md) property 2 as `DRD-77` property 5 amends it; [`repo:RD-150`](../../decisions/RD-150.md) where it touches drag. The rulings recorded in `DRD-77`'s and `DRD-78`'s notes and in `RD-150` aren't argued again here.
- The implementer's [report](../../owner-review-2026-12-08/owner-review-report.md), its [witnesses](../../owner-review-2026-12-08/checks/witnesses.txt) and its [size readings](../../owner-review-2026-12-08/checks/size-merge-2.txt).

**Verdict: the drag code meets `DRD-77` and `DRD-78` at `b9e5f62d1`, but its rows don't show all of `DRD-77`'s required properties. Not accepted.** Every mutation of the steps, the operation's release walk, the bound methods but one, and the wrappers of third parties' members fails rows in the three engines. Seven mutations of the controller's teardown walk, of the late `use`, and of `#endPending`'s binding fail no row in any engine. My probe shows that each changes what a consumer observes.

- **Most of these properties lost their rows in this unit.** On `main`, `Gesture` and `Session` both walked `kernel/callbacks.ts`'s `stack()`, and the list's own rows showed its order, its receiver and its totality for both. Item 9 removes those rows with the list. Each walk is now its own loop, and only the session's loop has rows. `reviewer-1` and `reviewer-2` are the tier B findings this leaves, and `reviewer-3` is the third.
- **`reviewer-4` goes to the architect:** the contract's sketch of the public surface lacks `DRD-77` property 1's `this: void`. `reviewer-5` and `reviewer-6` are tier C.
- **`verify` run [48200837011](https://github.com/ausginer/material-x/actions/runs/48200837011) passed on `b9e5f62d1`.** In its `firefox` and `webkit` jobs, all 33 of drag's browser files pass in the `browser` project, and so do the `consumer` and `shipped` projects' files ([CI](checks/drag-ci.txt)).
- **No baselines proposal is owed, so this review inspects none.** #653 has no `record-baselines` label, and drag has no visual rows.
- **The branch moved while this review ran.** `origin/owner-review-2026-12-08` is at `9d742bd6b`. Its five later commits change no file under `packages/drag`, and none of the records cited in `reviewer-4` and `reviewer-6`. They change the root `eslint.config.ts`'s `@bind` overload selector, which drag's lint reads. This review didn't read drag's lint at `9d742bd6b`.

## Scope

- **Read:**
  - all of `src/kernel/gesture.ts`, `src/kernel/session.ts` and `src/kernel/drag.ts`;
  - the diffs of `src/lift.ts`, `src/sortable.ts`, `src/sortable/behavior.ts`, `src/free-drag.ts` and `src/free-drag/drop-targets.ts`;
  - every call site in `src` that passes a function to `enter`, `requestStep` or `use`, and every `@bind`;
  - `tests/callbacks.browser.test.ts`, `tests/callbacks.declaration.test.ts`, and the changed rows of the other test files;
  - the 18 `typescript/unbound-method` suppressions in `tests`, each checked against its use;
  - the README's _Requests_, _Cleanup with `use`_ and _Lift_ sections;
  - the contract's public surface, `DRI-8`, `DRI-9`, `DRI-10` and its change record;
  - `bench/size/measure.ts`, `tests/size.node.test.ts`, and `@bind`'s expansion in `packages/macros/src/bind.macro.ts`.
- **Ran,** in slot d, one engine at a time, with nothing else of this review running:
  - drag's whole suite unmutated in Chromium: 72 files and 1326 tests pass, and `just typecheck` exits 0 ([transcript](checks/drag-full-chromium.txt));
  - 27 mutations, each against drag's whole `browser` project in Chromium ([transcript](checks/drag-mut-chromium.txt));
  - 23 of them in Firefox and WebKit, on the 11 files where Chromium caught them plus my probe ([Firefox](checks/drag-mut-firefox.txt), [WebKit](checks/drag-mut-webkit.txt));
  - two throw mutations in Chromium against the whole project, and in the three engines on 5 files plus the probe ([whole project](checks/drag-mut-throws-chromium.txt), [Chromium](checks/drag-mut-throws-chromium-targeted.txt), [Firefox](checks/drag-mut-throws-firefox-targeted.txt), [WebKit](checks/drag-mut-throws-webkit-targeted.txt)). The script and the mutations are in [`probes/`](probes/);
  - my probe, six rows in a temporary test file that isn't committed in the package ([probe](probes/review-probe.browser.test.ts.txt)). It passes unmutated in the three engines. Each of its rows fails under the mutation it targets, in each engine ([Chromium](checks/drag-probe-mut-chromium.txt), and the Firefox and WebKit transcripts above);
  - the type rows' witness, and the built declarations ([reading](checks/drag-type-witness.txt));
  - `aube exec just size` at the head, and with `src` and `bench` as at `f6f07551d` ([head](checks/drag-size.txt), [`main`'s source](checks/drag-size-main-src.txt)).
- **Not read:**
  - Safari, touch and a pen;
  - drag's lint, which `verify`'s `static` job passes at `b9e5f62d1`. This review didn't run `just lint` or the `RD-150` witnesses;
  - the shipped and consumer projects under mutation. They run the same rows against the built package.

## Item by item

| Item | Code at `b9e5f62d1` | Rows |
| --- | --- | --- |
| 4. Last in first out | Both walks go from the end | The release walk's: 6 rows fail in each engine. **The teardown walk's: no row fails** (`reviewer-1`) |
| 5. Every `use` its own entry | Both `use`s push | Each scope: 1 row fails in each engine |
| 6. `raise` bound | `this: void` overload above `@bind` | 3 rows fail in each engine, the new idle row among them |
| 7. Third parties' members not detached | The axis wrappers are made once per operation, and the sink's once per controller | Axis `retire` or `invalidate` detached, or the sink's `retire` detached: 3 to 58 rows fail in each engine. The object-literal row is among those that fail |
| 8. No receiver at any signature | One signature each. The JSDoc of `Drag`, `DraggableController` and `Gesture.enter` says what properties 1 to 4 say | The second argument is refused at a `Drag` and at the controller (declaration rows) |
| 9. `kernel/callbacks.ts` goes | Gone, with `runDisposers` and `runDragDisposer`. `kernel/drag.ts` holds only types | The rows for steps, coalescing, order and a late `use` stay. The list's rows went, and nothing replaced them for the controller's walk (`reviewer-1`, `reviewer-2`) |
| 10. Lint | Nine `@bind` methods with a `this: void` overload directly above, matching `DRD-77` property 6's list. `cancelLanding` is a plain method, and every site passes an arrow. The 18 test suppressions carry true reasons | `verify`'s `static` job passes. `#endPending`'s binding has no row (`reviewer-3`) |
| 11. README and JSDoc | Agree with `DRD-77` properties 1 to 4 and 8, and with `DRD-78` property 2 | — |
| 12. Size | Each reading equals its ceiling | Below |
| 17. `this: void` on step and disposer types | On `Drag.use`, `Drag.requestStep`, `DraggableController.requestStep` and `.use`, `DragDisposer`, and `Gesture`'s and the session's internal types. In the built `.d.ts` too | With `this: void` removed from the four public signatures, all four `@ts-expect-error` lines go unused (TS2578) |

## Attacks that the code and its rows hold

- **Order under reentrancy (`DRI-8`).** A request adds a step at the front, and the reader pops from the back, so steps run in request order. Push in place of `unshift` fails 5 rows. A step is popped before it is called, so a step that requests itself is queued again behind the steps already waiting. The row _"should run a step again when it requests itself, and coalesce a waiting one"_ shows it.
- **Coalescing by identity.** Removing the `includes` check fails 5 rows, the sortable controller's _"should pull once for two invalidate calls in one callback"_ among them. A per-call arrow for the controller's `invalidate` fails that row. `@bind` makes one function per instance (`bind.macro.ts`: a field per instance holding `method.bind(this)`), so `behavior.invalidate` coalesces.
- **No receiver on the steps' paths.** `enter` calls `step(argument)`, and the reader calls `this.#steps.pop()!(…)`. Neither passes a receiver. Giving either one a receiver fails 2 rows in each engine.
- **Throws.** A throw from a step in `enter` or in the reader is raised, and the loop goes on. In the release walk, a disposer's throw is raised, and the walk goes on: a `break` after the raise fails 5 rows in each engine.
- **A late `use`.** At both scopes, a `use` after the walk runs the disposer at once: a `use` from a disposer during the walk, or a later one. The release walk's version has rows. `reviewer-2` is the receiver.
- **Teardown with reentry.** Teardown clears the step list and the slot first. A step requested from a disposer during teardown is dropped, which a row shows, and a `use` from a disposer runs at once. The cleared lists hold nothing for the garbage collector. `DRD-77`'s note says no row is owed for that, and none is.
- **Each detached site is bound.** Removing `@bind` from `raise`, `#press`, `#command`, `#move`, `#up`, `SortableBehavior.invalidate`, the tracker's `#resolve` or its `#release` fails from 3 to 438 rows in each engine. **`#endPending` is the exception** (`reviewer-3`).
- **No other `src` site passes a third party's member detached.** `FrameTask`, `listenForInvalidation`, the landing's `start` and `timing`, `MotionConstraint` and `DropTargetTracker` are all called on their objects or through arrows. `material-x` uses only the `sortable` controller and passes no receiver.
- **The axis wrapper made per event** (`axis-wrapper-per-event`) survives in the three engines. A resize or scroll listener runs in its own task, outside any pass, so the step runs at once and there is nothing for it to coalesce with. So the mutation changes nothing a consumer observes. It allocates one closure per event, which `DRD-77` property 7 rules out, and no row measures allocation on that path. This review doesn't count it as a finding.

## Findings

### reviewer-1 — tier B: no row shows the controller's teardown order or its totality

- **Current behavior.** `Gesture#teardown` walks the controller's disposers last in first out, and raises each throw and goes on. The code is right.
- **Why it is a problem.** `DRD-77` property 4 and `DRI-10` require both. `DRI-10` also says that a lifted composition's `cancelLanding` is registered last, so it runs first. The plan's item 4 names existing rows in `destruction.browser.test.ts`. The report says that rows in `release`, `destruction` and `callbacks` fail when either walk runs first in first out. For the teardown walk none does. The implementer's witness turned both walks first in first out at once, so the release walk's 8 failing rows hid this. The one controller row, _"should run controller cleanup last in first out at teardown, once per call, and a late one at once"_, registers `a`, the adder and `a` again. That sequence reads the same in either order.
- **Evidence.** Each mutation runs against the whole `browser` project in Chromium, and against the targeted files in Firefox and WebKit:
  - `walk-teardown-fifo`, the teardown walk first in first out: no suite row fails in any engine. Probe P2, two controller disposers, and P5, `sortable` with a sink, fail in each engine;
  - `cancelLanding-first`, `sortable` registering `cancelLanding` before the sink's `retire`: no suite row fails. P5 fails in each engine;
  - `teardown-throw-stops`, the teardown walk stopping after the first throw, which it reports: no suite row fails. P6 fails in each engine.
- **Required property.** A row fails when the controller's teardown walk runs first in first out, when it stops at a throw, and when a built-in composition registers `cancelLanding` before another controller disposer.

### reviewer-2 — tier B: no row shows that a controller disposer, or a late disposer at either scope, is called with no receiver

- **Current behavior.** The teardown walk reads each disposer out before calling it. Both late `use` paths call `dispose(…)` with no receiver. The code is right.
- **Why it is a problem.** `DRD-77` property 2 names each path: _"a disposer in a release walk or in teardown, and a late `use`"_. The report's _Found while doing it_ fixed a disposer called with the array as its receiver, in both walks. Its witness changed both walks at once, so the operation row's failure hid the teardown walk. The late-`use` rows register arrows, whose receiver can't be observed. On `main`, _"should run a late disposer at once, on its receiver"_ and the list's _"each entry on its receiver"_ rows observed it.
- **Evidence:**
  - `teardown-receiver`, the teardown walk calling `this.#disposers[i]!()`: no suite row fails in any engine. P3 fails in each;
  - `late-use-receiver-controller`, a late `use` called on the gesture: no suite row fails. P3 fails;
  - `late-use-receiver-operation`, a late `drag.use` called on the session: no suite row fails. P4 fails.
- **Required property.** A row fails when a controller disposer at teardown, a late controller disposer, or a late operation disposer is called with a receiver.

### reviewer-3 — tier B: no row shows `#endPending`'s binding, and a missing `@bind` reports a fault at the next press

- **Current behavior.** `Session.handleEvent` passes `this.#endPending` to `enter` when a primary press arrives while one is pending. `#endPending` is bound.
- **Why it is a problem.** `DRD-78` property 2 says that _"a row that runs the method through the site that passes it shows a missing `@bind`"_. The row that runs this site, `input.browser.test.ts`'s _"should admit a primary press while a press whose release was missed is pending"_, passes without `@bind`. The detached call throws a `TypeError`. `enter` raises it, which decides the pending session as a fault, so the reader still ends it. The harness collects the `DragFault`, and the row doesn't read it. A consumer sees a `DragFault` of `Cannot read properties of undefined (reading '#motion')` at `reportError` at every such press. `RD-150`'s lint reports the missing `@bind` statically: `no-restricted-syntax` when the overload stays, and `unbound-method` when both go.
- **Evidence.** `unbound-endPending` removes the overload and `@bind`. No suite row fails in any engine. P1 is the row above plus `expect(faultMessages()).toEqual([])`. It fails in each engine with that fault.
- **Required property.** A row fails when `#endPending` isn't bound, as `DRD-78` property 2 says of each method passed detached.

### reviewer-4 — tier B, for the architect: the contract's public surface lacks `this: void`

- **Current behavior.** The contract's `draggable` sketch declares `use(dispose: (outcome: Outcome<unknown> | null) => void)`, `requestStep(step: (operation: Operation | null) => void)`, and the controller's `requestStep` and `use(dispose: () => void)`, with no `this` parameter. `main`'s sketch declared `this: undefined` on each. The 2026-11-09 row of the change record corrected the sketch to match the code. The code and the published `.d.ts` declare `this: void` on all four.
- **Why it is a problem.** `DRD-77` property 1, as its note of 2026-12-09 amends it, requires `this: void`. Property 8 says that the contract states properties 1 to 4. The note's list of what the implementer owes doesn't name the contract, so the gap is in the record, not in the implementation.
- **Required property.** The contract's sketch states the signatures that `DRD-77` property 1 requires.

### reviewer-5 — tier C: `SortableBehavior`'s class JSDoc describes the receiver form

- **Current behavior.** `src/sortable/behavior.ts` lines 84 to 86 say that each step the behavior requests is _"the same function on every request, or the axis's method passed with the axis"_. The axis's method is no longer passed: a function made once per operation calls it on the axis, and the comment beside that function says so.
- **Required property.** The JSDoc describes the steps as the code requests them (`DRD-77` properties 3 and 6). `SortableBehavior` isn't exported, so no consumer reads it.

### reviewer-6 — tier C, for the architect: two status sentences are stale at the head

- `DRD-78`'s status says _"Property 3's directive form is owed (the note of 2026-12-09)."_ Part B item 16 implements it, and every drag suppression has the oxlint form.
- `DRO-22`'s status says _"Unimplemented: the owner's edits are in progress"_. Its three directions are implemented by #653.
- Both read the same at `9d742bd6b`. **Required property:** each status sentence states the decision's implementation as it is (`documentation.md` §6).

## Size

Brotli bytes from `aube exec just size` ([head](checks/drag-size.txt), [`main`'s `src`](checks/drag-size-main-src.txt)). In the second column, `src` and `bench` are as at `f6f07551d`, and the test fixtures are the head's.

| Row | `main`'s `src` | `b9e5f62d1` | Change | Ceiling at the head |
| --- | --: | --: | --: | --: |
| draggable alone (the control) | 2189 | 2111 | −78 | 2111 |
| draggable + lift | 4054 | 3974 | −80 | 3974 |
| example: resize handle | 3265 | 3195 | −70 | 3195 |
| example: drop zone | 4696 | 4599 | −97 | 4599 |
| example: canvas group | 3261 | 3176 | −85 | 3176 |
| freeDrag | 5115 | 5043 | −72 | 5043 |
| freeDrag + bounds + landing | 5583 | 5516 | −67 | 5516 |
| sortable + y | 6785 | 6727 | −58 | 6727 |
| sortable + xy | 6736 | 6674 | −62 | 6674 |
| complete | 7653 | 7589 | −64 | 7589 |

- No row grows, and each ceiling equals its reading (`DRD-76`).
- The control moves, and `DRD-68` property 4 allows that because the unit changes files in _draggable alone_'s graph.
- The graph goes from 7 modules to 5, the two that `DRD-77` property 5 names. `DRD-68` property 2's list loses those two, as that property's amendment says.
- `main`'s `src` reads 4696 on _drop zone_ against `main`'s 4694. The head's fixture passes `() => lifter.cancelLanding()`, so this column isn't a reading of `main` itself.

## Mutations

**Repeated in the three engines:** every mutation in the table except `unbound-press`, `unbound-command`, `unbound-move` and `unbound-up`. Those four ran in Chromium only. They break every pointer or keyboard operation, and Chromium fails 98 to 438 rows for each. For each of the others, Firefox and WebKit failed the same rows, and Chromium failed each of them too. Where Chromium's count is higher, the extra rows are in files outside the targeted set.

**Read from the implementer's record:** the four in [`checks/witnesses.txt`](../../owner-review-2026-12-08/checks/witnesses.txt). This review ran each one again, split by walk.

| Mutation | Suite rows that fail |
| --- | --- |
| `walk-release-fifo` | 6 |
| `walk-teardown-fifo` | **none** (`reviewer-1`) |
| `use-skip-controller`, `use-skip-operation` | 1 each |
| `release-receiver` | 1 |
| `teardown-receiver`, `late-use-receiver-controller`, `late-use-receiver-operation` | **none** (`reviewer-2`) |
| `enter-receiver`, `list-step-receiver` | 2 each |
| `step-no-coalesce`, `step-lifo` | 5 each |
| `unbound-raise` | 3 |
| `unbound-endPending` | **none** (`reviewer-3`) |
| `unbound-sortable-invalidate` | 19 in Chromium's whole project; 8 on the targeted files |
| `unbound-resolve`, `unbound-release` | 8 and 5 |
| `axis-retire-detached`, `axis-invalidate-detached`, `sink-retire-detached` | 58, 3 and 4 in Chromium's whole project; 19, 3 and 3 on the targeted files |
| `controller-invalidate-per-call` | 1 |
| `cancelLanding-first` | **none** (`reviewer-1`) |
| `release-throw-stops` | 5 |
| `teardown-throw-stops` | **none** (`reviewer-1`) |
| `axis-wrapper-per-event` | none, equivalent in behavior (above) |

## Next

- `reviewer-1` to `reviewer-3` go to the implementer. They are rows on #653's branch, and the code doesn't change.
- `reviewer-4` and `reviewer-6` go to the architect: the contract and two status sentences.
- `reviewer-5` is the implementer's, beside the rows.
- After that, a recheck runs this review's survivors again, and reads `verify` on the new head.
