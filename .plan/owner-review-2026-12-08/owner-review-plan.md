# The owner's review of 2026-12-08: the plan

The unit of the branch `owner-review-2026-12-08`, from `main` at `e2d372ee9`. The owner gathers his edits to `@ydinjs/core`, `@ydinjs/macros` and `@ydinjs/drag` on it, as he did on #560. Written on 2026-12-08 by the architect (Mx Architect Explainer) at the owner's request: _"Let's write it all down. I know it's against your session's rules, but I allow it. Otherwise I make a lot of mistakes along the way."_ (Russian: «давай всё запишем. Знаю, это против правил твоей сессии, но я разрешаю 😅 А то я по дороге много косяков делаю».)

## Inputs

- The owner's uncommitted edits on `e2d372ee9`, as they stood on 2026-12-08:
  - `packages/core/src/utils/spring.ts` and `Typeahead.ts`;
  - `packages/macros/src/expand.ts` and `package.json`;
  - `packages/drag/src`: `kernel/drag.ts`, `kernel/gesture.ts`, `kernel/session.ts`, `lift.ts`, `sortable/behavior.ts`, `sortable/y.ts`, `sortable/xy.ts` and `sortable/layout-animation.ts`.
- The Explainer's changes, made at the owner's request:
  - `packages/drag/package.json` lists `"@ydinjs/macros": "0.0.0"` in `devDependencies`;
  - `package-lock.json` records it and the removal of `magic-string` from `@ydinjs/macros`.
- Decisions: `repo:RD-106` and `repo:RD-137` govern the Spring and the macros. `drag:DRO-22`, `drag:DRD-77` and `drag:DRD-78` are minted for this unit. `.scripts/next-id.sh` handed out the numbers.

## Readings

### `Spring` (`@ydinjs/core`)

The probes are in [`probes/`](probes/), and their output is in [`checks/spring.txt`](checks/spring.txt). They load `spring.ts`, with its types stripped, into Chromium, Firefox and WebKit.

- **The owner's change conforms to `RD-106`.** It keeps one `Animation` and one `KeyframeEffect` per `Spring`, and replaces the keyframes and the duration at each `to` and `set`. The `sample` rewrite gives the same stops with 4× fewer evaluations. Its quarter-point check stays within 1.09 of the tolerance between stops over 20,000 random springs, and drops no oscillation. `RD-106` property 5's "at most one live `Animation`" holds.
- **`persist()` keeps an animation that the browser would remove.** A finished `fill: 'forwards'` animation that a later one covers is removed by the browser for good, unless it is persisted. With `persist()` in the constructor:
  - 200 `Spring`s made on one property keep 200 animations. A style recalculation of that element took 61 µs, 1265 µs and 470 µs in Chromium, Firefox and WebKit, against 3 µs, 5 µs and 25 µs with none;
  - a later script animation of the same property covers the `Spring` for good, so `set(0.9)` shows the later one's 0.5.
- **The owner added a recreate on removal, and kept `persist()`.** So the first `Animation` is never removed, and the recreate never runs. The current source still keeps 200 animations, and the later animation still covers it. The same source without `persist()` keeps 1, shows 0.9 after `set(0.9)`, and moves after `to(0.2)`. Per-frame retargets keep one live animation either way ([`checks/spring.txt`](checks/spring.txt), `spring-persist-alt`).
- **What holds:**
  - a target set again every frame moves as one call does, within 0.001 until the frame before the single call settles, and within 0.0019 from there, under `RD-106`'s settle threshold 0.002·A. Corrected on 2026-12-09: this line said "within 0.001" throughout. Each form reads the same, the current one included ([`checks/spring-order.txt`](checks/spring-order.txt), its last section);
  - two `to` calls in one task start the second from the first's start and velocity;
  - a held value survives a move in the DOM, a removal and reinsertion, `display: none` and `moveBefore`;
  - an element moved into an iframe keeps moving.
- **What the JSDoc invites and the class can't do:**
  - **`flex-grow` overshoot.** An underdamped spring of `flex-grow` towards 0 passes below 0, which `flex-grow` doesn't parse, so those keyframes are dropped. A retarget from a position below 0 drops the first keyframe, and the value starts from the stylesheet's `flex-grow` for a frame. It showed 1 against 0.015 in all three engines. `RD-106` names `opacity`, and the JSDoc's `flex-grow` goes beyond it.
  - **A computed value that isn't a number.** `line-height: 1.5` computes to `24px`, so the first `to` starts at `line-height: 24`. `scale` computes to `none`, so it jumps. `RD-106` says "whose value is a number".
  - **A seek before 0** shows the stylesheet's value, and the next spring starts from the spring's extrapolation backwards (3.2 against 0.25). This is a use outside the spring, and it isn't addressed (CONTRIBUTING §1.1).
- **`currentTime` is cheap:** 50 to 80 ns a read, and 0.34 to 2.4 µs with the style dirtied each time, against 35 to 73 µs for a `getComputedStyle` read ([probe](probes/spring-current-time.mjs.txt)).

### The `Spring`'s composite order (2026-12-09)

Architect B found it in an adversarial read of #653 (`architect-1`) and measured the options in Chromium, Firefox and WebKit. The architect ran the measurements again. The readings are in [`checks/spring-order.txt`](checks/spring-order.txt), the probes in [`probes/`](probes/) (`spring-order-*`), and the variants in [`probes/spring-order-variants.diff.txt`](probes/spring-order-variants.diff.txt).

- **An `Animation` made at construction keeps its place in the composite order.** An animation of the property made after the `Spring` is above it for good, so `to` and `set` don't show. The recreate on removal restores the order only when the browser has removed the `Spring`'s animation. The current form (`6d1c62edd`) passes none of the six ordering cases: it shows the later animation's 0.5 where 0.9 is wanted, in all three engines. `main`'s form (#524) made its animation at each call, and didn't have this.
- **Three forms pass all six:** (b) cancels and calls `element.animate()` at each call, as `main` did; (c) keeps one `KeyframeEffect` and makes a new `Animation` of it at each call; (c+cancel) does (c) and cancels the previous `Animation` first. Each keeps at most one animation on the element while `to` and `set` alternate, and 200 `Spring`s on one property, each `set`, leave one.
- **The replaced `Animation`:** in (c+cancel) it is `idle` and has no effect, as in (b), where it keeps its effect. In (c) it is `finished` and has no effect. After 200 calls, WebKit still held all 189 replaced `Animation`s of (c) in two runs of forced collection, and none of (c+cancel)'s. Chromium collected every form's. Firefox's collection depends on the timing for every form: the same run collected all of one form's and none of another's.
- **The owner chose (c+cancel)** on 2026-12-09, relayed by the coordinator. It keeps the owner's one `KeyframeEffect` (`88fad0d93`), and its time per call is within the spread of (b)'s.

### `@ydinjs/macros` in `@ydinjs/drag`

- **The shared configurations already run `macros()`:** `.scripts/tsdown-library.ts`, `.scripts/vite-config.ts` and `.scripts/vitest-config.ts`, and `drag/project.json` orders `@ydinjs/macros`'s build. A package that uses `@bind` lists `@ydinjs/macros` at its exact workspace version in `devDependencies`. The release check reads `dependencies`, `peerDependencies` and `optionalDependencies` only (`.scripts/release-check.ts`), and no `@bind` survives the build.
- **`aube install` drops the root's workspace links** (`.plan/aube-workarounds.md`, its first entry). After the install that recorded the dependency, `node_modules/@ydinjs/` was gone, and `drag`'s `vitest.config.ts` failed to load `@ydinjs/vite-custom-element-assets`. `aube install --frozen-lockfile --force` restored the ten links.
- **`magic-string` can go.** `RolldownMagicString` from `rolldown`, which `@ydinjs/macros` already peers and imports at runtime, has the five methods that `expand.ts` calls. Its `generateMap(...).toString()` gives the JSON map. **Its map is a native object,** so `JSON.stringify(map)` gives `{}`. No decision names `magic-string`. The owner's edit makes the swap.
- **`drag`'s tests read the built `@ydinjs/macros/vite`.** `just test` doesn't rebuild it, so the build at the time still held `magic-string`. `aube exec nx run @ydinjs/drag:test` orders the build first.

### `@ydinjs/drag`

- **The suite on the owner's edits:** 136 of 1266 rows fail in 17 files, all on behavior. The owner had forgotten `@bind` on `y()`'s and `xy()`'s `invalidate` and `retire`, and added it.
- **`unbound-method`:** 65 sites, one of them a fault. `drag:DRD-78` has the reading, and [`checks/unbound-method.txt`](checks/unbound-method.txt) lists them.
- **What a type can say about a detached member:** `drag:DRD-78`, and [`checks/this-void.txt`](checks/this-void.txt).

### The repository

- **Nothing checks that a dependency's version is exact.** `.npmrc`'s `savePrefix=` replaced `save-exact` in #31, and `aube add` honors it. A hand edit doesn't, and #579 wrote `"magic-string": "^1.4.5"`. Relayed to the coordinator on 2026-12-08 as a finding that isn't urgent, with a proposed check. Its issue is the architect's to open.

## Part A: what the owner's edits still lack

Each item states the property and the row that shows it. "Existing" means a row already shows it and must pass.

**`@ydinjs/core`**

1. **One effect, and a new animation at each call** (`RD-106`'s note of 2026-12-09, the owner's choice (c+cancel)). Rewritten on 2026-12-09: the item asked for no `persist()` and a recreate on removal, which `6d1c62edd` implements and which passes none of the [ordering cases](#the-springs-composite-order-2026-12-09).

   A `Spring` keeps one `KeyframeEffect` with `fill: 'forwards'`. `to` and `set` set its keyframes and duration, cancel the current animation, and make a new `Animation` of the effect on the element's document timeline. So the latest call's animation is above every animation of the property made before it. No `persist()`, and no recreate on removal. Rows, new:
   - a `Spring` made, then a later `fill: 'forwards'` animation of the property: `to` shows the `Spring`'s target once it settles while the other animation runs, and `set` shows its value when the other has finished in the same task;
   - with an infinite animation of the property running, `set` shows its value at once, and `to` moves it to its target;
   - two `Spring`s on one element and property: the one called last shows, whichever was made first;
   - 200 `Spring`s on one element and property, each `set`, leave one animation on the element after two frames;
   - after `to` and after `set`, the replaced animation is `idle` and has no effect.

   The first three new rows fail on `6d1c62edd`'s form, the fourth fails with `persist()`, and the last fails without the `cancel`. The existing _"should keep one animation and write no attribute"_, _"should leave one animation of two springs on one property"_ and _"should show and move its value after a later animation of the property"_ pass.

2. **The JSDoc states `RD-106` property 5's precondition** without going beyond it, as `6d1c62edd` wrote it: the property accepts every value the spring passes through, overshoot included, its computed value is a `<number>`, and a range-limited property is driven through a registered custom property, as `flex-grow: max(0, var(--grow))`. **It states the order too** (2026-12-09): _"A call to `to` or `set` puts the value's animation above every animation of the property made before the call, so the latest call wins. An animation of the property made after the call covers it until the next call. Each call replaces the `Animation`, so read it from `getAnimations()` after the call to pause or seek it."_ No row: the class doesn't check the precondition, and item 1's rows show the order.

**`@ydinjs/macros`**

3. **`expand()`'s map is `RolldownMagicString`'s.** The README's _Testing a macro with `expand()`_ says that the map serializes with `toString()`, and the exported `SourceMap` type is the one `expand.ts` now names. Rows: the macros suite passes after `aube exec just build` in `packages/macros`. Its row that checks the published files' imports ([row 17](../macros-1/macros-report.md)) no longer lists `magic-string`.

**`@ydinjs/drag`** (`drag:DRD-77`, `drag:DRD-78`)

4. **Disposers run last in first out.** `Session`'s release walk (`session.ts`, `for (const dispose of this.#disposers)`) and `Gesture`'s teardown walk run first in first out. `DRI-9` step 5 puts the lift's release before its landing, and `DRI-10` runs `cancelLanding` first, on this order. Rows: existing, in `release.browser.test.ts`, `landing.browser.test.ts` and `destruction.browser.test.ts`.
5. **Every `use` call is its own entry.** `Gesture.use` and the session's `use` skip a disposer that is already waiting (`includes`). Rows: `callbacks.browser.test.ts`'s rows for a disposer registered twice, rewritten without a receiver.
6. **`Gesture.raise` is bound** (`@bind`), because `raiseInPass` passes it to `enter`. Row, new: a verdict's fault raised while idle reaches `reportError` as a `DragFault` of the error thrown, not of a `TypeError`.
7. **No third party's member is passed detached** (`DRD-77` property 6). `behavior.ts` wraps the axis's `retire` and `invalidate` once per operation, and `sortable.ts` the sink's `retire` once per controller. Rows: existing, with `y()` and `xy()` as the axes. A new row uses an axis that is an object literal whose `retire` and `invalidate` read `this`.
8. **No receiver at any signature.** `drag.ts`'s `Drag` type and the controller's types lose the overloads with a receiver, and their JSDoc says what `DRD-77` properties 1 to 4 say. Rows: `callbacks.declaration.test.ts` becomes a declaration test that a second argument is refused.
9. **`kernel/callbacks.ts` goes,** with `callbacks.browser.test.ts`'s rows of the list itself. The rows of coalescing by identity, order, totality and a late `use` stay, without receivers.
10. **Lint.** `packages/drag/eslint.config.ts` loses the block that turns `unbound-method` off. `packages/drag/.oxlintrc.json` allows `void` as a `this` parameter (`DRD-78` property 6). Each internal method passed detached has its `this: void` overload above its `@bind`. `Lifter.cancelLanding` is a plain method, and the 25 test sites pass `() => lifter.cancelLanding()`. Each remaining site in `tests` has a suppression with its reason. `just lint` passes. Rows: existing, in `landing.browser.test.ts` and `destruction.browser.test.ts`, with the arrow.
11. **The README** passes bound methods and arrows, and `controller.use(() => lifter.cancelLanding())` (`DRD-77` property 8). `Lifter.cancelLanding`'s JSDoc says that it is called on the lifter.
12. **Size:** `aube exec just size` in `packages/drag`. The ceilings move with the owner's approval (`DRO-20`).

**The order of checks.** `aube exec nx run @ydinjs/macros:build` before `drag`'s tests, or `aube exec nx run @ydinjs/drag:test`. After any aube command that writes `package-lock.json`, `aube install --frozen-lockfile --force`, and `node_modules/@ydinjs/` lists the workspace packages.

## Part B: the lint, `repo:RD-150` (2026-12-09)

Added by the architect at `53b916a7b`, on the owner's answer (a) to OR-lint, which the coordinator relayed. [`repo:RD-150`](../decisions/RD-150.md) is the rule, and `drag:DRD-78` properties 1, 3 and 6 defer to it. The owner's `81a357ae6` already holds `RD-150` property 1's configuration. Each item states what #653's implementer owes.

13. **The check of property 4.** The root `eslint.config.ts` has a `no-restricted-syntax` entry that reports a `this: void` overload whose implementation has no `@bind` ([reading](checks/bind-overload-selector.txt)). `packages/material-x/eslint.config.ts`, whose `src` block sets its own `no-restricted-syntax`, includes the entry in its list.
14. **The comments of property 6.** `eslint.base.config.ts`'s comment that places the rule at the end of `eslint.config.ts`, and the root `.oxlintrc.json`'s comment on `no-invalid-void-type`, name `RD-150` and say that oxlint runs the rule.
15. **The `@bind` methods read detached** (property 2) get a `this: void` overload directly above their `@bind`, and their sites lose the suppression: in `packages/core/tests/bind.browser.test.ts`, `#decrement` and `increment`; in `packages/macros/example/lib/src`, `counter.ts`'s `#report` and `public.ts`'s `increment`, which `example/lib/run.ts` reads; in `packages/macros/example/src/main.ts`, `#describe` and `increment`; and `.scripts/fixtures/macros/counter.ts`'s `increment`, which `.scripts/macros.node.test.ts` reads.
16. **The other detachments** (property 3) carry `// oxlint-disable-next-line typescript/unbound-method -- <reason>`: drag's 13 sites in `tests` now in the ESLint form, and `tests/activation.browser.test.ts` line 234, which has the oxlint form and no reason; `packages/macros/example/src/main.ts`'s read of `#firstSeen`, whose reason names `@once`; `packages/site/src/snapshot/page.ts`'s three; and `.scripts/ce-hmr.ts`'s two, whose reasons move from the comment above into the directive. No `eslint-disable` directive names `unbound-method` afterwards.
17. **`drag:DRD-77`'s `this: void` on the step and disposer types,** with its declaration rows, as its note of 2026-12-09 lists.

**Checks.** The root `just lint` exits 0. `RD-150`'s witnesses: `@bind` removed from `Gesture`'s `raise`, and replaced with another decorator, each fail `just lint` in drag on its line; `eslint --print-config` for a file in `packages/material-x/src` lists the entry; `just lint-fix` at the root removes no suppression, and `just lint` then exits 0. Typecheck passes in core, macros, drag and the root. `packages/core/tests/bind.browser.test.ts`, the macros suite after `aube exec just build` with the example's library build and run, and `.scripts/macros.node.test.ts` pass. `aube exec just size` in `packages/drag` reads every row unchanged, because an overload is a type.

## Rulings on the feature proof (2026-12-09)

The architect ruled on the core [feature proof](../reviews/owner-review-2026-12-08/feature-proof-core-claude.md) at `b9e5f62d1`, on the coordinator's task. `reviewer-3`, `RD-150`'s status sentence, and `reviewer-5`, `to()`'s branch for an idle `Animation`, are the implementer's. Each item states what #653's implementer owes.

18. **A replaced `Spring` animation is cancelled, and it doesn't finish** (`reviewer-1`, `RD-106`'s note of 2026-12-09 on the feature proof). `#play` cancels the current `Animation` before it changes the shared effect's keyframes and timing. Rows, new: `to` then `set` in the next frame, and a `to` replaced by a `to` with a shorter spring after the replaced one's `currentTime` has passed the new duration. In each, the replaced `Animation`'s `finished` rejects with an `AbortError`, and the animation fires `cancel` and no `finish`. Both rows fail in WebKit with the effect changed before the cancel, and pass in the three engines with the cancel first. The class JSDoc's sentence on reading the `Animation` from `getAnimations()` adds that a later call cancels it, and its `finished` then rejects.
19. **The overload check reports a `this: void` overload that isn't directly above `@bind`** (`reviewer-2`, `RD-150`'s note of 2026-12-09). `bindOverloadRestriction`'s selector reports a `this: void` overload that is followed by anything other than another `this: void` overload or an implementation with `@bind`, as the [reading](checks/bind-overload-sequence.txt)'s _proposed_ selector does. Its message says that the `this: void` overloads sit directly above the `@bind` implementation. Witnesses: the reading's cases S1 to S13 linted with the root configuration report S1 to S6, S8 and S13, and nothing else. `@bind` removed from `Gesture`'s `raise` still fails drag's `just lint` on its line. The root `just lint` exits 0. `reviewer-4` needs nothing: the check reads the name `bind`.

## Part C: the outcome field and the disposer stack, `DRO-23` (2026-12-09)

The owner's direction of 2026-12-09, recorded as `drag:DRO-23`, `drag:DRD-79` and `drag:DRD-80` on `6d737fb4e`. The contract's public surface, `DRI-9` and `DRI-10` are amended in the records' commit. What the code owes:

20. **`drag.outcome`** (`DRD-79`). `Drag` gains `readonly outcome?: Outcome<unknown> | null`, and its JSDoc says when it is written. `Session#release` writes it right before `#presentation.abort()`, and `#releasedWith` goes. `Drag.use` and `DragDisposer` take `(this: void) => void`. The README's rollback example (`README.md:184`) and `tests/fixtures/canvas-group.ts:116` read `drag.outcome`. The 14 test sites that read the argument, in `operation-lifecycle`, `faults`, `destruction`, `scoped-requests`, `release` and `callbacks.declaration`, read `drag.outcome` with the same expectations. `callbacks.declaration.test.ts` gains a row: a disposer that declares a parameter is refused by `Drag.use`.
21. **`DisposableDragStack`** (`DRD-80` properties 1 to 3, with its note of 2026-12-09). The interface, the exported constant `Stack`, and the polyfill in its own module under `src/kernel`, with its removal `TODO`. Rows, new: the polyfill alone runs its callbacks last in first out and a second `dispose()` does nothing, and `Stack` is the native class where `globalThis.DisposableStack` is defined.
22. **The two owners** (`DRD-80` properties 4 and 5). `Gesture.use` and the session's `use` wrap each disposer once with the `try`/`catch` that reports through `raise`, run it at once when their own condition says closed, and defer it otherwise. `Gesture#teardown` and `Session#release` call `dispose()` where their walks are. The rows of `DRI-9` and `DRI-10` stand unchanged, including a late `use` and the order of `cancelLanding`.
23. **Size:** `aube exec just size` in `packages/drag`, with the polyfill in every composition. The ceilings move with the owner's approval (`DRO-20`).
24. **`Stack` replaces the factory** (`DRD-80`'s note of 2026-12-09, after `90ef06878`). `createDisposableDragStack` goes, `disposable-drag-stack.ts` exports `Stack`, and `Gesture` and `Session` call `new Stack()`. `disposable-drag-stack.browser.test.ts` reads `Stack` instead of the factory. The polyfill's `TODO` names the test in `Stack`'s definition. Rows, new: the owners over the polyfill, with `Stack` replaced by `DisposableStackPolyfill` through a module mock, in every engine. `Gesture`'s teardown and a session's release run their disposers last in first out, run every disposer when one throws and report each throw once, and run a late `use` at once.

## Open

- _Resolved:_ the exact-version check. #648 registered it, and #649, which merged on 2026-12-08, makes the root lint check that workspace dependencies are exact versions.

## Next

The owner finishes his edits against Part A. Then the branch is pushed, and the pull request names this plan. Its review reads Part A item by item.
