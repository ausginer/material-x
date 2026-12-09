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
  - a target set again every frame moves as one call does, within 0.001;
  - two `to` calls in one task start the second from the first's start and velocity;
  - a held value survives a move in the DOM, a removal and reinsertion, `display: none` and `moveBefore`;
  - an element moved into an iframe keeps moving.
- **What the JSDoc invites and the class can't do:**
  - **`flex-grow` overshoot.** An underdamped spring of `flex-grow` towards 0 passes below 0, which `flex-grow` doesn't parse, so those keyframes are dropped. A retarget from a position below 0 drops the first keyframe, and the value starts from the stylesheet's `flex-grow` for a frame. It showed 1 against 0.015 in all three engines. `RD-106` names `opacity`, and the JSDoc's `flex-grow` goes beyond it.
  - **A computed value that isn't a number.** `line-height: 1.5` computes to `24px`, so the first `to` starts at `line-height: 24`. `scale` computes to `none`, so it jumps. `RD-106` says "whose value is a number".
  - **A seek before 0** shows the stylesheet's value, and the next spring starts from the spring's extrapolation backwards (3.2 against 0.25). This is a use outside the spring, and it isn't addressed (CONTRIBUTING §1.1).
- **`currentTime` is cheap:** 50 to 80 ns a read, and 0.34 to 2.4 µs with the style dirtied each time, against 35 to 73 µs for a `getComputedStyle` read ([probe](probes/spring-current-time.mjs.txt)).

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

1. **No `persist()`** in `Spring`'s constructor. The recreate on removal stays. Rows, new:
   - two `Spring`s made on one element and property, each `set`, leave one animation on the element after two frames;
   - after a later `fill: 'forwards'` animation of the property, `set` shows the `Spring`'s value, and `to` moves it.

   The existing _"should keep one animation and write no attribute"_ passes.

2. **The JSDoc states `RD-106` property 5's precondition** without going beyond it. The property accepts every value the spring passes through, overshoot included, and its computed value is a `<number>`. `flex-grow` leaves the examples. A range-limited property is driven through a registered custom property, as `flex-grow: max(0, var(--x))`. No row: the class doesn't check the precondition.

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

## Open

- **The exact-version check** waits for the architect's issue.

## Next

The owner finishes his edits against Part A. Then the branch is pushed, and the pull request names this plan. Its review reads Part A item by item.
