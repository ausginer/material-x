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

## Open

- **The root `just lint` fails in `@ydinjs/core` and `@ydinjs/macros`,** on the branch as the owner committed it at `e71459ebf`. The owner's `81a357ae6` turns oxlint's `unbound-method` on for the whole repository, and four sites read a `@bind`-bound private method without calling it: `packages/core/tests/bind.browser.test.ts:22` (a getter returns `this.#decrement`), `packages/macros/example/lib/src/counter.ts:19`, and `packages/macros/example/src/main.ts:22` and `:28`. Each detaches on purpose, to show that `@bind` keeps the method bound. `DRD-78` covers `packages/drag` only, so I didn't choose between a `this: void` overload and a suppression with its reason there. That is the architect's, or the owner's.

- **The lint's place** (above): `DRD-78` properties 1 and 6 name ESLint and drag's own oxlint file, and the owner's `81a357ae6` puts both rules in the root's oxlint configuration. ESLint then reports each decided suppression as unused. That's for the architect: amend `DRD-78` to the owner's configuration, or move the rules back.
- **The probe's retirement and the module list** (above) follow from `DRD-77` property 5, and no decision names them.
