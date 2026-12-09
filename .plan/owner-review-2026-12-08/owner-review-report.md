# The owner's review of 2026-12-08: the report

**Implemented 2026-12-08 by the implementer,** on `owner-review-2026-12-08`, against [`owner-review-plan.md`](owner-review-plan.md) Part A, with decisions at `e71459ebf` (`drag:DRO-22`, `drag:DRD-77`, `drag:DRD-78`; `repo:RD-106` and `repo:RD-137`). The branch merges `origin/main` at `1a39fad2c` in `35e28a5f0`. The work is `6d1c62edd` (core), `add65edc3` (macros) and `2b8760515` (drag).

## The merge

`35e28a5f0` merges `origin/main` at `1a39fad2c`. Three files conflicted:

- `packages/macros/package.json` and `package-lock.json`: main's #649 pinned `magic-string` at `1.4.5`, and the branch drops it. The resolution keeps the removal. Everything else in both is main's, and `node .scripts/exact-versions.ts` passes. `aube install --frozen-lockfile --force` succeeds, and `node_modules/@ydinjs/` lists the ten workspace packages.
- `packages/drag/.plan/contract.md`: the change record keeps the branch's `DRD-77` row and main's two `DRI-13` rows (#642 and #620).

## Part A, item by item

| Item | Before this unit | Now | Rows |
| --- | --- | --- | --- |
| 1. No `persist()` | `persist()` in the constructor | Removed. The recreate on removal stays | New: _"should leave one animation of two springs on one property"_ and _"should show and move its value after a later animation of the property"_. Both fail with `persist()` ([`checks/spring-rows-before.txt`](checks/spring-rows-before.txt)). The existing _"should keep one animation and write no attribute"_ passes |
| 2. The JSDoc's precondition | `flex-grow` among the examples | The class JSDoc says that the property accepts every value the spring passes through, overshoot included, and computes to a `<number>`, that a range-limited property is driven through a registered custom property, as `flex-grow: max(0, var(--grow))`, and that the class doesn't check it. `flex-grow` leaves the examples and the constructor's `@param` | None, as the plan says |
| 3. `expand()`'s map | Swapped, undocumented | `SourceMap` in `expand.ts` has a JSDoc, and the README's _Testing a macro with `expand()`_ says that `map` serializes with `toString()`, and that `JSON.stringify` gives `{}` | macros' suite, 113 rows, after a clean `just build`. No built file names `magic-string` |
| 4. Last in first out | Both walks first in first out | Both walk from the end | Existing rows in `release`, `destruction` and `callbacks` fail when either walk runs first in first out ([`checks/witnesses.txt`](checks/witnesses.txt)) |
| 5. Every `use` is its own entry | Both `use`s skipped a waiting disposer | Both push | The two _"once per call"_ rows in `callbacks.browser.test.ts` fail when `use` skips one |
| 6. `raise` bound | Done by the owner | Unchanged | New in `verdict.browser.test.ts`: _"should report a verdict's fault raised while idle as a DragFault of the error thrown"_. It fails without `@bind`, as does the existing thrown-and-rejected row |
| 7. No third party's member passed detached | `sortable.ts` passed a receiver argument beside the sink's wrapper and the controller's `invalidate` wrapper | `sortable.ts` wraps the sink's `retire` once per controller. `behavior.ts` wraps the axis's `retire` and `invalidate` once per operation | Existing, with `y()` and `xy()`. New: _"should call an axis that is an object literal on itself"_, whose `retire` and `invalidate` read `this` |
| 8. No receiver at any signature | `DraggableController` kept its receiver overloads | `DraggableController` has one signature each, and its JSDoc, `Drag`'s and `Gesture.enter`'s say what `DRD-77` properties 1 to 4 say | `callbacks.declaration.test.ts` is rewritten: a second argument is refused at a `Drag` and at the controller |
| 9. `kernel/callbacks.ts` goes | Removed by the owner, its tests still there | `callbacks.browser.test.ts` loses the list's rows. Its rows of coalescing by identity, order, totality and a late `use` stay, without receivers | — |
| 10. Lint | See [Lint](#lint) | `just lint` in `packages/drag` exits 0 | Existing, with the arrow |
| 11. The README | Receivers in three paragraphs and the lift's example | No receiver anywhere. The example passes `() => lifter.cancelLanding()`. `Lifter.cancelLanding`'s JSDoc and the lift's module and class JSDoc say it is called on the lifter | — |
| 12. Size | — | Every row shrinks. See [Size](#size) | `tests/size.node.test.ts` |

### Found while doing it

- **A disposer was called on the array.** `this.#disposers[i]!(outcome)` calls the disposer with the array as its receiver, against `DRD-77` property 2. The new no-receiver row in the operation cleanup found it. Each walk now reads the disposer out first. The witness _"each disposer called on the array"_ fails that row.
- **`SortableBehavior.invalidate` is bound with `@bind`** and passed alone to `requestStep`, as `DRD-77` property 6 lists it. The owner's edit had a wrapper made once per controller and a receiver argument. The drop-target tracker's `#resolve` and `#release` are bound the same way, and lose their receiver arguments.
- **A controller's disposer receives nothing** (`DRD-77` property 1). The controller row used to expect `null`.

### Lint

- **Where the owner put the rules.** The owner's `81a357ae6` turns `unbound-method` on in the root `.oxlintrc.json`, and drops ESLint's block from the root `eslint.config.ts`. So **oxlint runs the rule everywhere, and ESLint doesn't run it.** It also allows `void` as a `this` parameter in the root's TypeScript override, not in `packages/drag/.oxlintrc.json`. `DRD-78` property 1 names ESLint's rule and drag's ESLint block, and property 6 names drag's own oxlint file. In drag the effect is what the decision asks: `this: void` is accepted, `string | void` would still be reported, and every detached method is reported. `packages/drag/eslint.config.ts` has no block that turns the rule off.
- **The suppressions.** The 13 sites in `tests` carry `DRD-78` property 3's line-scoped `eslint-disable-next-line @typescript-eslint/unbound-method -- <reason>`, which oxlint honors. **ESLint reports each as an unused directive, a warning,** because ESLint no longer runs the rule. `just lint` exits 0. No `src` site suppresses the rule.
- Each internal method that `src` passes detached has its `this: void` overload directly above its `@bind`: `Gesture`'s `raise`, `#press` and `#command`, the session's `#move`, `#up` and `#endPending`, `SortableBehavior.invalidate`, and the tracker's `#resolve` and `#release`.
- `Lifter.cancelLanding` is a plain method. The 26 test sites and the two compositions pass `() => lifter.cancelLanding()`.

### Size

`aube exec just size` in `packages/drag`, Brotli bytes ([`checks/size.txt`](checks/size.txt)):

| Row | `main` (`1a39fad2c`), its ceiling | This branch, the new ceiling | Change |
| --- | --: | --: | --: |
| draggable alone (the control) | 2189 | 2111 | −78 |
| draggable + lift | 4054 | 3974 | −80 |
| example: resize handle | 3265 | 3195 | −70 |
| example: drop zone | 4694 | 4599 | −95 |
| example: canvas group | 3261 | 3176 | −85 |
| freeDrag | 5115 | 5043 | −72 |
| freeDrag + bounds + landing | 5583 | 5516 | −67 |
| sortable + y | 6772 | 6707 | −65 |
| sortable + xy | 6719 | 6653 | −66 |
| complete | 7637 | 7572 | −65 |

No row grows, so each ceiling moves down to its reading (`drag:DRD-76` property 1), from the removal of `kernel/callbacks.ts` and the receivers (`DRD-77`). The control moves with them: this unit changes files in _draggable alone_'s graph, which `DRD-68` property 4 allows. That graph loses `kernel/callbacks.js` and `kernel/drag.js`, which now holds only types, so `tests/size.node.test.ts`'s module list loses both. `DRD-68` property 2 says that list doesn't change. It changes here because `DRD-77` property 5 removes one of its modules. `@ydinjs/core` has no size bench.

## Verification

- **drag, Chromium:** the whole suite passes, 70 files and 1288 tests, the size rows included.
- **drag, Firefox and WebKit:** the browser and shipped projects pass, 66 files with 1230 tests passed and 22 skipped.
- **core:** the whole suite passes in Chromium, 38 files and 590 tests. `spring.browser.test.ts` passes in Firefox and WebKit too, 82 tests, because whether a replaced animation is removed is the engine's.
- **macros:** 4 files and 113 tests pass after a clean build.
- **Witnesses** ([`witnesses.sh`](witnesses.sh), [`checks/witnesses.txt`](checks/witnesses.txt)), in Chromium, each mutation on the committed tree: the walks first in first out fail 8 rows, `use` skipping a waiting disposer fails 2, `raise` without `@bind` fails 4, and a disposer called on the array fails 1. Clean, the same files pass.
- **Static checks:** typecheck passes in drag, core and macros. fmt is clean. `just lint` passes in drag, with 13 warnings (see [Lint](#lint)). **The root `just lint` fails** in core and macros, and its other 18 tasks pass ([`checks/root-lint.txt`](checks/root-lint.txt)); see [Open](#open).

## Other changes

- **`packages/drag/.plan/probes/callback-list/allocation.ts` is now `allocation.ts.txt`,** and `packages/drag/tsconfig.json` no longer includes it. The probe measures `queue()` and `stack()` from `kernel/callbacks.ts`, which `DRD-77` removes, so it no longer compiles. The links to it in drag's records point to the new name. `DRD-60` property 2's check of `tsconfig.json` was a one-time check of the rollback, and `DRD-60` calls its result historical.

## Part B: the lint, `repo:RD-150`

**Implemented 2026-12-09 by the implementer,** on the plan's Part B, with decisions at `fc817fe4c` (`repo:RD-150`, `drag:DRD-77` as its note of 2026-12-09 amends it, `drag:DRD-78`). The Spring is outside it.

| Item | Now | Checks |
| --- | --- | --- |
| 13. The check of property 4 | The root `eslint.config.ts` exports `bindOverloadRestriction`, the architect's selector, and sets `no-restricted-syntax` to it for every TypeScript file, after oxlint's derived set. `packages/material-x/eslint.config.ts` adds it to its own list for `src` | With `@bind` removed from `Gesture`'s `raise`, and with it replaced by another decorator, drag's `just lint` fails with `no-restricted-syntax` on the implementation's line. `eslint --print-config` for `packages/material-x/src/button/button.ts` lists the entry beside the two `RD-136` entries ([`checks/rd-150-witnesses.txt`](checks/rd-150-witnesses.txt)) |
| 14. The comments | `eslint.base.config.ts` says that oxlint runs `unbound-method` and that `eslint.config.ts` turns ESLint's form off, naming `RD-150`. `.oxlintrc.json`'s comment on `no-invalid-void-type` names `RD-150`. The root `eslint.config.ts` says the same at the `off` | — |
| 15. `@bind` methods read detached | A `this: void` overload above the `@bind`: core's bind test (`increment`, `#decrement`), the macros example (`counter.ts`'s `#report`, `public.ts`'s `increment`, `main.ts`'s `increment` and `#describe`) and `.scripts/fixtures/macros/counter.ts`'s `increment`. The suppressions at `bind.browser.test.ts`, `example/lib/run.ts`, `example/src/main.ts` and `.scripts/macros.node.test.ts` go | Core's bind test passes. The macros suite passes after a clean build, and the example's expansion, library build, `run.ts` and page build pass; the library's `public.d.ts` declares `increment(this: void)` ([`checks/macros-example.txt`](checks/macros-example.txt)). `.scripts/macros.node.test.ts` passes |
| 16. The other detachments | `// oxlint-disable-next-line typescript/unbound-method -- <reason>`: drag's 13 sites in `tests`, `activation.browser.test.ts`'s save of `requestAnimationFrame` (which gains its reason), `main.ts`'s read of `#firstSeen` (its reason names `@once`), `site/src/snapshot/page.ts`'s three, and `.scripts/ce-hmr.ts`'s two, whose reasons move into the directive. `git grep` finds no `eslint-disable` directive that names `unbound-method` in a code file | Below |
| 17. `this: void` on the step and disposer types | `Drag.requestStep`, `Drag.use`, `DraggableController.requestStep` and `.use`, `DragDisposer`, and `Gesture`'s `Step`, `Disposer` and `enter`, and the session's `Disposer` and `requestStep`, declare `this: void`. `DRD-77`'s status loses its exception | New in `callbacks.declaration.test.ts`: a method declared `(this: Axis, …)` is refused at the four public signatures, and an arrow and a method with a `this: void` overload are accepted. With the four public types back without `this: void`, its four `@ts-expect-error` lines go unused |

`callbacks.declaration.test.ts`'s four refused reads carry `@ts-expect-error` and, below it, an oxlint suppression whose reason is that the row is never run. Both directives apply to the line under them.

**Checks:**

- The root `just fmt`, then `just lint-fix`, changed no file. The root `just lint` then exits 0, 20 of 20 tasks, with no warning.
- Typecheck passes in core, macros, drag and the root.
- drag, Chromium: the whole suite passes, 70 files and 1290 tests.
- `aube exec just size` in drag reads every row as in [`checks/size.txt`](checks/size.txt): the overloads are types.

## Part A items 1 and 2: the Spring's order (2026-12-09)

**Implemented 2026-12-09 by the implementer,** on the plan's Part A items 1 and 2 as rewritten on 2026-12-09, with decisions at `d7e8f1a22` (`repo:RD-106` with its note of 2026-12-09, the owner's choice (c+cancel)). The work is `a5c6b58d8`.

| Item | Before this unit | Now | Rows |
| --- | --- | --- | --- |
| 1. One effect, and a new animation at each call | `6d1c62edd`'s form: one `Animation` made at construction, and a new one only when the browser had removed it | One `KeyframeEffect` with `fill: 'forwards'`, made at construction. `to` and `set` set its keyframes and duration, cancel the current `Animation`, and make a new one of the effect on `element.ownerDocument.timeline`. `#animation` is undefined before the first call, and `to` then starts from the computed value. No `persist()`, and no recreate on removal | Five new rows below. The three existing rows pass |
| 2. The JSDoc | The precondition as `6d1c62edd` wrote it | The precondition stays. The class JSDoc adds the order: a call puts the value's animation above every animation of the property made before it, so the latest call wins, and an animation made after the call covers it until the next call. It says that each call replaces the `Animation`, so a caller reads it from `getAnimations()` after the call to pause or seek it | None, as the plan says |

The new rows, in `packages/core/tests/utils/spring.browser.test.ts`, and the forms that fail them ([`spring-witnesses.sh`](spring-witnesses.sh), [`checks/spring-witnesses.txt`](checks/spring-witnesses.txt), Chromium):

| Row | `6d1c62edd`'s form | With `persist()` | Without the cancel |
| --- | :-: | :-: | :-: |
| _should show its target and value above an animation of the property made after it_ | fails | passes | passes |
| _should show and move its value above an infinite animation of the property_ | fails | passes | passes |
| _should show the spring of one property that was called last_ | fails | passes | passes |
| _should leave one animation of 200 springs on one property_ | passes | fails | passes |
| _should leave the animation that to replaces idle with no effect_, and its `set` case | fails | passes | fails |

Each fails where the plan says it must. `6d1c62edd`'s form also fails the last row, because its one `Animation` is never replaced. With `persist()`, the existing _"should leave one animation of two springs on one property"_ fails too. The existing _"should keep one animation and write no attribute"_ and _"should show and move its value after a later animation of the property"_ pass on every form.

## The merge of 2026-12-09

`7aa8a8088` merges `origin/main` at `f6f07551d`, which carries #635 (`DRD-74`). One file conflicted: `packages/drag/bench/size/measure.ts`, at the three sortable ceilings, which #635 raised to 6785, 6736 and 7653 and this branch had lowered to 6707, 6653 and 7572. `package.json` and `package-lock.json` don't change in the merge.

`aube exec just size` in drag, after the merge ([`checks/size-merge-2.txt`](checks/size-merge-2.txt)):

| Row | `main`'s ceiling | This branch's before the merge | Reading, the new ceiling |
| --- | --: | --: | --: |
| sortable + y | 6785 | 6707 | 6727 |
| sortable + xy | 6736 | 6653 | 6674 |
| complete | 7653 | 7572 | 7589 |

Each reading is at or below `main`'s ceiling, so each ceiling moves to its reading. The other seven rows read their ceilings, the control 2111 among them: #635 changes only sortable's files.

**Checks, on the merge:**

- core, `spring.browser.test.ts` in Chromium, Firefox and WebKit: 141 tests pass, 47 in each, on `a5c6b58d8`. The merge changes no file of core.
- drag, Chromium: the whole suite passes, 72 files and 1326 tests, the size rows included, after `aube exec nx run @ydinjs/macros:build`.
- The root `just lint` exits 0, 20 of 20 tasks (`repo:RD-150`). Typecheck passes at the root. The root `just fmt-check` is clean.

## The core feature proof's remediation (2026-12-09)

**Implemented 2026-12-09 by the implementer,** on the plan's [rulings on the feature proof](owner-review-plan.md#rulings-on-the-feature-proof-2026-12-09), items 18 and 19, and the [feature proof](../reviews/owner-review-2026-12-08/feature-proof-core-claude.md)'s `reviewer-3` and `reviewer-5`, with decisions at `93afe2dac` (`repo:RD-106` and `repo:RD-150`, each with its note on the feature proof). The work is `576e20a2e` (core) and `be4b2c384` (the root ESLint configuration).

| Item | Before this unit | Now | Rows and witnesses |
| --- | --- | --- | --- |
| 18. A replaced animation is cancelled | `#play` set the shared effect's keyframes and duration, then cancelled the `Animation` that still held it. In WebKit, that `Animation` finished when the effect's end moved to or before its current time | `#play` cancels the current `Animation` first, then sets the effect's keyframes and duration, then makes the new `Animation`. The class JSDoc adds: _"A later call cancels it, and its `finished` then rejects."_ | New: _"should cancel the animation that a set replaces in the next frame"_ and _"should cancel the animation that a shorter spring replaces after its end"_. Each reads the replaced `Animation`'s `finished` rejecting with `AbortError` and its events within two frames, `cancel` and no `finish`. The second seeks the replaced one to 300 ms and checks that the new spring ends before that. With the effect changed before the cancel, both fail in WebKit and pass in Chromium and Firefox. With the cancel first, all 49 rows pass in each of the three engines ([`spring-cancel-order.sh`](spring-cancel-order.sh), [`checks/spring-cancel-order.txt`](checks/spring-cancel-order.txt)) |
| 19. The overload check | `bindOverloadRestriction` reported an implementation without `@bind` directly after a `this: void` overload | The architect's proposed selector: a `this: void` overload followed by anything other than another `this: void` overload or an implementation with `@bind`. The message: _"The `this: void` overloads sit directly above the implementation, which has `@bind`"_. The JSDoc above the entry says the same | The reading's cases, linted with the root configuration: S1 to S6, S8 and S13 reported, and nothing else. `@bind` removed from `Gesture`'s `raise` fails drag's `just lint` at 194:3 with `no-restricted-syntax`. The root `just lint` exits 0, 20 of 20 tasks ([`checks/bind-overload-root.txt`](checks/bind-overload-root.txt)) |
| `reviewer-3` | `RD-150`'s status said that #653 is its unit | _"**Implemented** by #653"_ follows it | — |
| `reviewer-5` | `to()` read the computed value when the `Animation` was `idle` | It does only before the first call, when there is no `Animation`. A caller's cancel isn't a state that `RD-106` specifies | No row held the branch, as the feature proof found |

`RD-106`'s note on the feature proof and `RD-150`'s note each have _"**Implemented** by #653"_ after their status sentence. So does `RD-106`'s note of 2026-12-09 on the composite order: [Part A items 1 and 2](#part-a-items-1-and-2-the-springs-order-2026-12-09) had replaced its sentence with that one, and the sentence is now back as written, with the addition after it, as `documentation.md` §6 says.

**Checks:** the Spring file passes in Chromium, Firefox and WebKit, 49 rows each. The root `just lint` exits 0, 20 of 20 tasks. Typecheck passes at the root, and the root `just fmt-check` is clean.

## The drag feature proof's remediation (2026-12-09)

**Implemented 2026-12-09 by the implementer,** on the [drag feature proof](../reviews/owner-review-2026-12-08/feature-proof-drag-claude.md)'s `reviewer-1`, `reviewer-2`, `reviewer-3` and `reviewer-5`, with decisions at `9534ccc5b` (`drag:DRD-77` with its notes, `drag:DRD-78`, `DRI-9`, `DRI-10`, `repo:RD-150`). The work is `8a6049baf`. It adds rows and changes one JSDoc paragraph. The code doesn't change.

| Finding | Rows now |
| --- | --- |
| `reviewer-1`: the teardown walk's order, its totality and `DRI-10`'s landing first | _"should run controller cleanup last in first out at teardown, once per call, and a late one at once"_ now registers `a`, the adder, `c` and `a`, so the walk's two orders read differently. New: _"should continue the teardown walk past a throwing disposer, and call each with no receiver"_ and _"should cancel the landing before it retires the sink at destruction"_ (the probe's P6 and P5) |
| `reviewer-2`: no receiver at teardown, and for a late `use` at either scope | The throwing-disposer row above reads the teardown receiver. New: _"should call a late controller disposer with no receiver"_ and _"should call a late disposer with no receiver"_ (the probe's P3 and P4) |
| `reviewer-3`: `#endPending`'s binding | _"should admit a primary press while a press whose release was missed is pending"_ also reads that no fault was reported (the probe's P1) |
| `reviewer-5`: `SortableBehavior`'s class JSDoc | _"Each step it requests is the same function on every request, so the kernel coalesces a step requested again before it runs."_ The phrase about the axis's method passed with the axis is gone |

**Witnesses.** [`drag-rows-witnesses.sh`](drag-rows-witnesses.sh) applies each of the review's seven surviving mutations from [`drag-mutations.py`](drag-mutations.py), a copy of the review's `probes/mutations.py`, to a clean `src`. It then runs `callbacks.browser.test.ts` and `input.browser.test.ts`. Unmutated, 36 rows pass in each engine. Each mutation fails the same rows in Chromium, Firefox and WebKit ([Chromium](checks/drag-rows-chromium.txt), [Firefox](checks/drag-rows-firefox.txt), [WebKit](checks/drag-rows-webkit.txt)):

| Mutation | Rows that fail |
| --- | --- |
| `walk-teardown-fifo` | the controller cleanup row, and the landing-first row |
| `teardown-throw-stops` | the throwing-disposer row |
| `cancelLanding-first` | the landing-first row |
| `teardown-receiver` | the throwing-disposer row |
| `late-use-receiver-controller` | the late controller disposer row |
| `late-use-receiver-operation` | the late operation disposer row |
| `unbound-endPending` | the pending-press row, with the `DragFault` the review names |

**Checks:** drag's suite passes in Chromium, 72 files and 1330 tests, and its `just typecheck` exits 0 ([`checks/drag-rows-suite.txt`](checks/drag-rows-suite.txt)). The root `just lint` exits 0, 20 of 20 tasks, and `oxfmt --check` is clean ([`checks/drag-rows-lint.txt`](checks/drag-rows-lint.txt)). The root `just typecheck` passes, 20 of 20 tasks. Size is unchanged: every reading equals its ceiling ([`checks/drag-rows-size.txt`](checks/drag-rows-size.txt)).

`reviewer-4` and `reviewer-6` are the architect's, and this unit doesn't touch them.

## Part C: `drag.outcome` and the disposer stack (2026-12-09)

Plan items 20 to 23, on `drag:DRO-23`, `drag:DRD-79` and `drag:DRD-80`, at `d4748dbcd`.

- **Item 20.** `Drag` has `outcome?: Outcome | null`, and `Session#release` writes it right before `#presentation.abort()`. `#releasedWith` is gone. `DragDisposer` and `Drag.use` take `(this: void) => void`. The README's rollback example, `tests/fixtures/canvas-group.ts` and the sites that read the argument read `drag.outcome`, with the same expectations: 13 sites in `operation-lifecycle`, `faults`, `destruction`, `scoped-requests`, `release` and `callbacks.declaration`, and `callbacks.browser.test.ts`'s `Cleanup`, whose three DRI-9 rows read the operation's `drag`. `callbacks.declaration.test.ts` has a new row, which refuses a disposer that declares a parameter. With `DragDisposer` taking an argument again, the row fails as an unused `@ts-expect-error`.
- **Item 21.** `src/kernel/disposable-drag-stack.ts` declares `DisposableDragStack` and `createDisposableDragStack`. The factory tests `'DisposableStack' in globalThis` once, at the module's evaluation. `src/kernel/disposable-stack-polyfill.ts` is the polyfill, with its removal `TODO`. `tests/disposable-drag-stack.browser.test.ts` checks that the polyfill runs its callbacks last in first out, that a second `dispose()` does nothing, and that the factory returns the native stack where the engine has one. It is on the source-only list in `.scripts/vitest-config.ts`, because no entry publishes the modules it imports.
- **Item 22.** `Gesture.use` and the session's `use` each wrap a disposer once in a `try`/`catch` that reports through `raise`. Each runs the wrapper at once when its own condition says closed, and defers it otherwise. `Gesture#teardown` and `Session#release` call `dispose()`. The DRI-9 and DRI-10 rows pass unchanged.
- **The polyfill in the owners.** Chromium, Firefox and Playwright's WebKit all have `DisposableStack`, so in a normal run the owners never use the polyfill, and the factory's polyfill row is skipped in each engine. To check it, the factory's test was replaced by `false` for one run: the six disposer files passed in Chromium, 81 tests, through the polyfill. The test was restored after the run ([`checks/part-c-polyfill-probe.txt`](checks/part-c-polyfill-probe.txt)).
- **Item 23, size.** Every row grew. `draggable alone`'s module list in `size.node.test.ts` adds the two kernel modules. The owner approved the ceilings in advance, so each ceiling, and `draggable alone`'s control, is set to its reading ([`checks/part-c-size.txt`](checks/part-c-size.txt)):

| Row | Ceiling at `d4748dbcd` | Reading, Brotli | Change |
| --- | --- | --- | --- |
| draggable alone (and its control) | 2111 | 2156 | +45 |
| draggable + lift | 3974 | 4016 | +42 |
| example: resize handle | 3195 | 3224 | +29 |
| example: drop zone | 4599 | 4656 | +57 |
| example: canvas group | 3176 | 3220 | +44 |
| freeDrag | 5043 | 5080 | +37 |
| freeDrag + bounds + landing | 5516 | 5553 | +37 |
| sortable + y | 6730 | 6774 | +44 |
| sortable + xy | 6678 | 6718 | +40 |
| complete | 7593 | 7643 | +50 |

Minified, each row grew by 18 to 24 B. Each row also has two more modules.

**Checks.** drag's suite passes in Chromium, with 73 files, 1348 tests and 1 skipped (the factory's polyfill row), and no type errors. The disposer files and the stack file pass in Firefox and WebKit, with 164 tests and 6 skipped. drag's `just typecheck` and the root `just typecheck` exit 0. fmt, lint-fix, fmt and lint ran on every changed file. Lint is clean. The record's status sentences for `DRD-79`, `DRD-80` and `DRO-23` name #653.

**Limit.** [`drag-rows-witnesses.sh`](drag-rows-witnesses.sh) and [`drag-mutations.py`](drag-mutations.py) mutate the disposer walks and `#releasedWith` as they were at `d4748dbcd`, so most of their mutations no longer apply to this tree. They are evidence for that revision, and weren't rerun.

## Part C's remediation and plan item 24 (2026-12-09)

The [Part C feature proof](../reviews/owner-review-2026-12-08/feature-proof-part-c-claude.md) at `90ef06878`, and plan item 24 with `DRD-80`'s note of 2026-12-09, at `6781d1412`. The implementation is `0926d4558`.

- **`reviewer-1`.** `release.browser.test.ts`'s `Drag` import is in `import-x/order`'s place. Part C's _Checks_ above said that lint was clean, but that lint ran before the import was added. This time drag's `just lint`, the root `just lint` and the root `just fmt-check` each exit 0 on the committed tree ([reading](checks/part-c-remediation-size-lint.txt)).
- **`reviewer-2`.** A new `DRI-9` row in `release.browser.test.ts` reads `drag.outcome` from `drag.signal`'s `abort` listener at release, and expects `{ type: 'skipped' }`. The mutation `outcome-after-abort` swaps the write and the abort, and fails that row in Chromium, Firefox and WebKit.
- **Item 24.**
  - `disposable-drag-stack.ts` exports `Stack`, native first, chosen once at the module's evaluation. `createDisposableDragStack` is gone, and `Gesture` and `Session` build their stacks with `new Stack()`. The polyfill's `TODO` names the test in `Stack`'s definition.
  - The `Stack` row reads the module's own `Stack` through `vi.importActual`, because the source projects mock the module.
  - **The substitution.** `tests/support/oracles.source.ts`, the source projects' setup file, mocks `disposable-drag-stack.ts` before it imports `Gesture`. Its `Stack` is a `Proxy` over the module's own, whose `construct` builds `stackSubstitute.Stack`, from `tests/support/stack-substitute.ts`, when a row sets one, and the module's own `Stack` otherwise. This follows the reviewer's probe, which showed that a row file's own mock can't reach the owners. Every other row builds the native stack as before.
  - **The rows** in `disposable-drag-stack.browser.test.ts` set the polyfill for their own run. They check that the controller and the session build their stacks from the polyfill, that each owner's disposers run last in first out, that every disposer runs when one throws and the throw is reported once, and that a disposer used in the walk or after the release or teardown runs at once. Each owner has a row for each of the last three.
- **The mutations** ([script](part-c-mutations.sh), [mutations](part-c-mutations.py), [transcript](checks/part-c-mutations.txt)) run the stack file and the release file, one engine at a time. Unmutated, 26 rows pass and 1 is skipped (the `Stack` polyfill row) in each engine. Each of these fails in Chromium, Firefox and WebKit, with the same rows in each:

| Mutation | What breaks | Rows that fail |
| --- | --- | --- |
| `outcome-after-abort` | the write follows the abort | the new `DRI-9` row |
| `polyfill-fifo` | the polyfill's order | the unit row for order, and the six owners-over-polyfill order, throw and late rows |
| `polyfill-dispose-nothing` | the polyfill runs nothing | both unit rows and the six owner rows |
| `session-defer-runs-now` / `gesture-defer-runs-now` | the owner runs the wrapper instead of deferring it | the session's three owner rows and six `DRI-9` rows / the controller's three owner rows |
| `session-unwrapped` / `gesture-unwrapped` | the raw disposer is deferred | the owner's throw row |
| `release-no-dispose` / `teardown-no-dispose` | no `dispose()` in the walk | as for the defer mutations |
| `session-late-defers` / `gesture-late-defers` | a late `use` is deferred | the owner's late row, and the `DRI-9` late rows |

- **`reviewer-4`.** In the `consumer` project, `callbacks.browser.test.ts` passes against the build in the three engines, with 18 tests each. It reads nothing that the package doesn't publish, so it is off the source-only list, and its stale comment is gone.
- **Status sentences.** `DRD-79`, `DRD-80` and `DRO-23` say _"**Implemented** by #653."_ without the stale _"Unimplemented"_.
- **Size.** Removing the factory shrinks every row but `complete`, which grows by 1 B. On the owner's advance approval for Part C, every ceiling, and `draggable alone`'s control, is set to its reading ([reading](checks/part-c-remediation-size-lint.txt)):

| Row | Ceiling at `6781d1412` | Reading, Brotli | Change |
| --- | --- | --- | --- |
| draggable alone (and its control) | 2156 | 2142 | −14 |
| draggable + lift | 4016 | 3997 | −19 |
| example: resize handle | 3224 | 3213 | −11 |
| example: drop zone | 4656 | 4636 | −20 |
| example: canvas group | 3220 | 3211 | −9 |
| freeDrag | 5080 | 5068 | −12 |
| freeDrag + bounds + landing | 5553 | 5543 | −10 |
| sortable + y | 6774 | 6758 | −16 |
| sortable + xy | 6718 | 6707 | −11 |
| complete | 7643 | 7644 | +1 |

**Checks.** drag's suite passes in Chromium after the ceilings moved: 74 files, 1375 tests and 1 skipped, with no type errors. The stack file and the release file pass in Firefox and WebKit. drag's `just typecheck` exits 0.

## Open

- _Resolved on 2026-12-09:_ the Spring's order, by `repo:RD-106`'s note of 2026-12-09, implemented in [Part A items 1 and 2](#part-a-items-1-and-2-the-springs-order-2026-12-09) above.
- _Resolved on 2026-12-09:_ the root lint, the lint's place and the suppression form by `repo:RD-150`, implemented in Part B above. The probe's retirement and the module list by `DRD-77`'s note of 2026-12-09.
