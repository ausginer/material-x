# #653's feature proof: the `Spring`, `@ydinjs/macros` and the repository's lint

**Read at `b9e5f62d1`** (`origin/owner-review-2026-12-08`), on 2026-12-09, by the reviewer (Claude, slot c), on Mx Coordinator's task. The plan is [`owner-review-plan.md`](../../owner-review-2026-12-08/owner-review-plan.md), Part A items 1 to 3 and Part B items 13 to 16. The decisions are `repo:RD-106` with its note of 2026-12-09, `repo:RD-137` and `repo:RD-150`. The implementer's record is [`owner-review-report.md`](../../owner-review-2026-12-08/owner-review-report.md). The evidence is in [`core-claude/`](core-claude/).

**Scope.** `packages/core/src/utils/spring.ts` and its rows, with `ActiveDescendant.ts`, `Typeahead.ts` and `tests/bind.browser.test.ts`. `packages/macros` (`expand.ts`, the README, `package.json` and the example), and `.scripts/macros.node.test.ts` with its fixture. The lint: the root `.oxlintrc.json`, `eslint.config.ts` and `eslint.base.config.ts`, `packages/material-x/eslint.config.ts`, every suppression, and `just lint` in each package. **Not covered:** `@ydinjs/drag`'s source, rows and records (Part A items 4 to 12 and Part B item 17), which Mx Reviewer B reviews. Drag appears here only where `RD-150` names it: property 4's witnesses at `Gesture.raise`, and its suppressions in `tests`. **Baselines:** no proposal exists for #653, and the pull request has no `record-baselines` label. These parts change no visual row, so there is nothing to inspect.

## Verdict

Part A items 1 to 3 and Part B items 13 to 16 are implemented as the plan states them. Every row passes, and every mutation fails where the plan says it must, in Chromium, Firefox and WebKit. The source maps resolve as magic-string's did. Every tracked TypeScript file is under oxlint's type-aware `unbound-method`. The witnesses of `RD-150` property 4 fail `just lint`. `just lint-fix` keeps every suppression.

There are five findings. reviewer-1 is an engine divergence that the class's public handle shows. reviewer-2 is a gap in `RD-150` property 4's check. reviewer-3 is a stale decision status. reviewer-1, reviewer-2 and reviewer-4 need the architect's ruling. reviewer-3 and reviewer-5 are the implementer's. `verify` succeeded on the head ([CI](#ci)).

## Findings

### Tier A, reviewer-1: in WebKit, a replaced `Spring` animation finishes instead of being cancelled

- **Finding.** `to` or `set` replaces the `Spring`'s `Animation`. When the new call's duration is at or below the replaced animation's `currentTime`, WebKit resolves the replaced animation's `finished` and fires `finish`, then `cancel`. Two cases meet that condition: `set` after any running `to`, and a `to` with a shorter spring. Chromium and Firefox reject `finished` with `AbortError` and fire only `cancel`.
- **Current behaviour.** `#play` sets the shared effect's keyframes and duration while the replaced `Animation` still holds it, and only then cancels that `Animation` (`spring.ts`, `#play`). WebKit finishes the replaced animation on the timing change, before the cancel. With the cancel moved above `setKeyframes` and `updateTiming`, WebKit rejects with `AbortError` like the other two engines, and the 47 rows still pass in all three. That is a control, not a proposed fix ([`checks/spring-mutations.txt`](core-claude/checks/spring-mutations.txt), [`checks/spring-probes.txt`](core-claude/checks/spring-probes.txt)).
- **Why it is a problem.** The class JSDoc tells a caller to read the `Animation` from `getAnimations()` after a call, to pause or seek it. A caller who awaits its `finished` is told in WebKit that a spring reached its target when `set` interrupted it. The other two engines say it was aborted. `RD-106`'s note says the replaced animation _"is idle and has no effect"_. That holds in all three engines afterwards, but it doesn't say how the animation gets there, and no row reads its events or its promise.
- **Evidence.** [`probes/spring-replaced-events.mjs.txt`](core-claude/probes/spring-replaced-events.mjs.txt): for _to then set_, WebKit gives `finished:resolved@32 finish@48 cancel@48`, and Chromium and Firefox give `finished:AbortError cancel`. [`probes/spring-replaced-to-to.mjs.txt`](core-claude/probes/spring-replaced-to-to.mjs.txt) reads `to` replaced by a 30 ms `to` at about 80 ms: WebKit gives `finished:resolved finish cancel`, and the others give `finished:AbortError cancel`. No engine reports an unhandled rejection.
- **Required property.** For the architect: whether `RD-106` point 5 states how a replaced `Animation` ends (cancelled, its `finished` rejected) in every engine. If it does, a row reads it.

### Tier B, reviewer-2: a `this: void` overload that isn't the last overload passes both linters without `@bind`

- **Finding.** Take `s4(this: void): number; s4(x: number): number; s4(x?: number): number { … }` with no decorator. The `no-restricted-syntax` entry doesn't report it, because its selector requires the `this: void` overload to be directly before the implementation (`+`). oxlint's `unbound-method` accepts a detached read of `s4` because one of its signatures declares `this: void`. A detached call then reads `this` as `undefined`, which is the failure `RD-150` property 4 exists to prevent.
- **Current behaviour.** The selector reports no decorator, another decorator, a private method, and `this: void` on both overloads. Only the case above passes ([`probes/bind-overload-selector.ts.txt`](core-claude/probes/bind-overload-selector.ts.txt), case S4, [`checks/lint.txt`](core-claude/checks/lint.txt)). No method in the tree has this shape today: every `this: void` overload sits directly above its `@bind`.
- **Why it is a problem.** Property 4 says: _"reports a class method whose last `this: void` overload is followed by an implementation without the decorator `bind`"_. In S4, the last `this: void` overload is followed by such an implementation, through a second overload. Read that way, the instrument misses a case the decision covers (Tier B: an instrument the repository relies on is unsound).
- **Required property.** For the architect: whether property 4 covers a `this: void` overload with other overloads between it and the implementation. If it does, the check reports S4.

### Tier B, reviewer-3: `RD-150`'s status sentence still says it is unimplemented

- **Finding.** `.plan/decisions/RD-150.md`'s status says _"**Unimplemented:** #653 is its unit"_, and no _"**Implemented** by #653"_ follows it. The report's Part B says properties 1 to 6 are implemented at `b4212279b`, and this review confirms them.
- **Why it is a problem.** `documentation.md` §6, _A decision's status_: the pull request that implements a decision adds _"**Implemented** by #N"_ in a commit after it opens. `RD-106`'s note carries it, and `RD-150` doesn't.
- **Required property.** `RD-150`'s status names #653 as its implementation.

### Tier C, reviewer-4: the check reports a `@bind` imported under another name

- **Finding.** `@b`, with `import { bind as b } from '@ydinjs/macros/bind.js'`, and `@macros.bind`, from a namespace import, are reported as having no `@bind` (cases S5 and S6). The macro binds both: `RD-137` resolves a decorator by its import, and the macros example expands `bind as b` (`packages/macros/example/expand.ts`).
- **Why it is a problem.** The failure is loud and not silent, and no code in the repository aliases `bind`. `RD-150` property 4 names _"the decorator `bind`"_, which reads as the name. So this is the decision's wording rather than a defect of the selector, and the ruling is the architect's.

### Tier C, reviewer-5: `to()` keeps a branch for an idle `Animation`, with no row

- **Finding.** `to()` reads the computed value when `this.#animation.playState === 'idle'`. In `6d1c62edd`'s form, which made one `Animation` at construction, idle meant _"no call yet"_. Now `#animation` is `undefined` before the first call, so the branch is taken only when a caller has cancelled the handle. Removing the condition fails no row in any of the three engines ([`checks/spring-mutations.txt`](core-claude/checks/spring-mutations.txt), _without the idle branch_).
- **Why it is a problem.** `RD-106` doesn't specify an externally cancelled animation, and the JSDoc invites pause and seek, not cancel. The branch is behaviour that no requirement asks for and no row holds. With it, the next `to` starts from the stylesheet's value. Without it, `null < duration` takes the old spring's start ([`checks/spring-probes.txt`](core-claude/checks/spring-probes.txt), `afterExternalCancel`).

## Part A

| Item | Reading |
| --- | --- |
| 1. One effect, a new animation at each call | `spring.ts` keeps one `KeyframeEffect` with `fill: 'forwards'`. `#play` sets its keyframes and duration, cancels the current `Animation`, makes a new one of the effect on `element.ownerDocument.timeline`, and plays it. There is no `persist()` and no recreate. The five new rows and the three existing ones pass in the three engines locally, and in CI's `chromium` and `webkit` (47 tests). |
| 2. The JSDoc | The class JSDoc states `RD-106` property 5's precondition without going beyond it: a `<number>` computed value, overshoot accepted, and a range-limited property through `flex-grow: max(0, var(--grow))`. It states the order in the plan's words (_"puts the value's animation above every animation of the property made before the call, so the latest call wins … covers it until the next call"_) and _"read it from `getAnimations()` after the call to pause or seek it"_. `flex-grow` is gone from the examples and from `@param`. It says nothing about how a replaced animation ends (reviewer-1). |
| 3. `expand()`'s map | `expand.ts` imports `RolldownMagicString` from `rolldown`. `SourceMap` is `ReturnType<RolldownMagicString['generateMap']>`, with its JSDoc. The README says that `map` is a native object, that `toString()` gives its JSON and `JSON.stringify` gives `{}`. That is true: its getters are on the prototype, and it has `toUrl`. `package.json` drops `magic-string`. The macros suite passes after a clean build, 113 tests. `package.node.test.ts`'s row requires every published import to be in `dependencies` or `peerDependencies`, and no built file names `magic-string`. |

**The source maps** ([`probes/source-map.ts.txt`](core-claude/probes/source-map.ts.txt), [`checks/source-map.txt`](core-claude/checks/source-map.txt)). `expand.ts` ran twice on the same four sources: once as committed, and once with `magic-string` 1.4.3 in place of `RolldownMagicString`. The four sources are a private `@traced @bind`, a public `@bind`, a shared import specifier, and two classes. One of them has non-ASCII and astral characters before every edit, to catch a UTF-8 offset. The code is identical. The `mappings` strings differ, but every one of the 109 identifier-like tokens resolves to the same source position in both maps, and none resolves wrongly. Both maps have `sources: ["module.ts"]` and the source in `sourcesContent`. `vite.ts` passes `map.toString()` to the bundler, as it did before, and `builds.node.test.ts`'s map row passes. The `rolldown` peer range starts at 1.1.4, and `rolldown` 1.1.4's `dist/index.d.mts` and `index.mjs` export `RolldownMagicString`.

## The Spring, attacked

[`probes/spring-attack.mjs.txt`](core-claude/probes/spring-attack.mjs.txt) loads the committed `spring.ts` with its types stripped into each engine, one at a time ([`checks/spring-probes.txt`](core-claude/checks/spring-probes.txt)). The results are the same in all three engines, except where noted:

- **One animation.** 50 alternating `to` and `set` calls, in one task and across frames: `getAnimations()` is 1 after every call.
- **The order.** I didn't run the six cases again. The new rows pass in the three engines, and the mutations below break them in each.
- **Abandoned springs.** 200 `Spring`s on one property, each `to` (running, not `set`), hold 200 animations while they run. After they settle, they leave 1, showing the last one's target.
- **Retarget every frame.** `to(1)` again every frame settles on the same frame as one `to(1)`, frame 13. It stays within 0.00128 before that frame and 0.0015 after it in Chromium, 0.00116 and 0.0015 in Firefox, and 0.00055 and 0.00152 in WebKit. This matches the plan's corrected reading for the committed source. A target that moves every frame keeps moving and never sticks at a pending start.
- **The cancelled Animation's events.** `cancel` is fired on the `Animation` object, never on the element. A `finished` that nobody awaits leaves no unhandled rejection. An awaited one: reviewer-1.
- **A value held across DOM moves.** `set(0.7)` holds 0.7 after a move, a removal and reinsertion, `display: none`, and `moveBefore`. WebKit has no `moveBefore`. The next `to` starts at 0.7. Adopted into an iframe, the value holds, and the next `to` runs on the iframe's timeline and settles.
- **Removed under a later animation.** A later finished animation covers the `Spring`, and the browser removes the `Spring`'s animation. When the later one is then cancelled, the stylesheet's value shows until the next call, which starts from the `Spring`'s own target. This is what the note's _"covers it until the next call"_ allows, and `RD-106`'s rejected items name the recreate on removal.

## Mutations

**Repeated in the three engines** ([`probes/spring-mutations.sh.txt`](core-claude/probes/spring-mutations.sh.txt), [`checks/spring-mutations.txt`](core-claude/checks/spring-mutations.txt), `spring.browser.test.ts`, one engine at a time). Animation and timers are implemented differently by each engine, so every mechanism mutation runs in all three:

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| clean | 47 pass | 47 pass | 47 pass |
| `6d1c62edd`'s form | the 3 order rows and the 2 idle rows fail | same | same |
| `persist()` on each new animation | the 200-spring row and the two-spring row fail | same | same |
| without the cancel | the 2 idle rows fail | same | same |
| without the idle branch (reviewer-5) | survives | survives | survives |
| the cancel before the effect changes (control for reviewer-1) | 47 pass | 47 pass | 47 pass |

No mutation is caught in one engine and missed in another.

**`RD-150`'s witnesses, mine, which no engine affects:** `@bind` removed from `Gesture.raise`, and `@bind` replaced with another decorator, each fail drag's `just lint` with `no-restricted-syntax` at 194:3. A suppression without its reason passes `just lint`, as property 3 leaves it to review, and the tree has none.

**Read from the implementer's record, Chromium:** none for these parts beyond the table above, which repeats `spring-witnesses.sh`. Drag's witnesses are Reviewer B's.

## Part B

| Item | Reading |
| --- | --- |
| 13. The check of property 4 | `bindOverloadRestriction` is exported from the root `eslint.config.ts` and set after oxlint's derived set. `packages/material-x/eslint.config.ts` adds it to its `src` list. `eslint --print-config` for the first file of each of 40 directories (the root's files, `.scripts`, `.storybook`, and each package's root files, `src`, `tests`, `bench`, `docs`, `example`, `fixture` and `scripts`) lists the entry. Only those two configurations set the rule. Cases: reviewer-2 and reviewer-4. |
| 14. The comments | `eslint.base.config.ts` and the root `.oxlintrc.json` name `RD-150` and say that oxlint runs the rule. The root `eslint.config.ts` says the same at the `off`. |
| 15. `@bind` methods read detached | `this: void` overloads sit directly above `@bind` in `bind.browser.test.ts` (`increment`, `#decrement`), `counter.ts` (`#report`), `public.ts` and `main.ts` (`increment`, `#describe`), and `.scripts/fixtures/macros/counter.ts`, with no suppression at their sites. Core's bind rows pass. The example's expansion, library build, `run.ts` (_"count is 1"_, _"2"_) and page build pass, and `public.d.ts` declares `increment(this: void)`. `.scripts/macros.node.test.ts` passes. |
| 16. The other detachments | 24 directives of the form `oxlint-disable-next-line typescript/unbound-method -- <reason>`. Each has a reason. `@once`'s reason names the macro. No code file has an `eslint-disable` directive that names `unbound-method`. |

**Does any package pass `just lint` by accident?** No. A detached method read was appended to each of the 897 tracked TypeScript files (`.d.ts` and `.plan` excluded). Then oxlint ran as `just lint` runs it, in each of the 11 packages and at the root. Every file reported `typescript(unbound-method)` at `Error`, so type-aware linting reaches every file, `macros/example`, `drag/bench`, `mutator/fixture` and `tproc/scripts` included. The tree was restored afterwards ([`checks/lint.txt`](core-claude/checks/lint.txt)).

**`lint-fix`.** The root `just lint-fix` exits 0 and leaves `git status` empty. The root `just lint` then exits 0, with 20 of 20 tasks and no warning.

## Other checks

- Typecheck passes in core, macros and drag, and at the root. The root `just fmt-check` is clean.
- Core, Chromium, locally: `spring`, `bind`, `ActiveDescendant` and `Typeahead`, 85 tests. `ActiveDescendant.ts` and `Typeahead.ts` only inline their local aliases.
- macros: the suite passes after `aube exec just build`, 113 tests.

## CI

`verify` run 48200837011 on `b9e5f62d1`:

- **`webkit`:** succeeded. `spring` (47), `ActiveDescendant` (21), `Typeahead` (15) and `bind` (2) passed.
- **`chromium`:** succeeded. The same four core files and the four macros suites passed (63, 16, 31 and 3 tests), and so did `.scripts/macros.node.test.ts`.
- **`static`, `docs` and `measurements`:** succeeded.
- **`firefox`:** succeeded. The same four core files passed, `spring` with 47 tests. `verify` succeeded on the head.

## Next

- reviewer-1, reviewer-2 and reviewer-4 go to the architect for a ruling on `RD-106` point 5 and `RD-150` property 4.
- reviewer-3 goes to the implementer as a records-only fix before merge.
- reviewer-5 goes to the implementer, or to the architect if the behaviour after an external cancel should be specified.
- A recheck reads what the remediation changes, in the engines the rule names.
