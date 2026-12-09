#### DRD-78 — `unbound-method` applies to `packages/drag`, an internal method that the library passes detached declares `this: void` above its `@bind`, and every other detachment carries its reason

**Status:** active, decided on 2026-12-08 by the architect on the owner's direction `DRO-22`, on `owner-review-2026-12-08`. **Unimplemented:** [`owner-review-plan.md`](../../../../.plan/owner-review-2026-12-08/owner-review-plan.md) Part A lists the work. **Implemented** by #653: properties 1, 2 and 4 to 6. Property 3's directive form is owed (the note of 2026-12-09). Supersedes `DRD-37`.

**Decided on 2026-12-08 by the architect.** Property 1 and property 3's suppressions are the owner's direction (`DRO-22`). Property 2, the `this: void` declaration, is the Explainer's proposal, which the owner read before he asked for everything to be written down. **The owner confirmed it on 2026-12-08** (the note of that date). `.scripts/next-id.sh` handed out the number.

**The reading** ([`checks/unbound-method.txt`](../../../../.plan/owner-review-2026-12-08/checks/unbound-method.txt)). With the rule at `error` over the owner's edits, ESLint reports 65 sites: 7 in `src` and 58 in `tests`.

- **One is a fault:** `gesture.ts`'s `this.enter(this.raise, error)` passes `raise`, which isn't bound and reads `this.#session`. `enter` would catch the `TypeError` and raise it in place of the error it was given.
- **27 pass `cancelLanding`** to `use`: 2 in `src` and 25 in `tests`. Property 2 makes each an arrow that calls it on the lifter.
- **17 pass a receiver argument** in `callbacks.browser.test.ts` and `callbacks.declaration.test.ts`, which test the API that `drag:DRD-77` removes.
- **The rest** save a native prototype method for a test's patch (`getBoundingClientRect`, `animate`, `focus`, `requestAnimationFrame`, `Gesture.prototype.enter`), destructure `oracles.ts`'s spies, or pass a member of a third party's interface: the axis's `retire` and `invalidate`, and the sink's `retire`.

**What a type can and can't say** ([`checks/this-void.txt`](../../../../.plan/owner-review-2026-12-08/checks/this-void.txt)):

- `retire(this: void): void` in an interface doesn't constrain an implementation. Under `tsc --strict`, a class whose `retire` reads `this.#n` implements it, and so does an object literal whose `retire` reads `this`.
- **A `this: void` overload above an `@bind` implementation** compiles. The `.d.ts` holds only `cancel(this: void): void`. `unbound-method` accepts `use(probe.cancel)` and still reports a plain method beside it, and `@bind`'s expansion is unchanged by the overload.

**Required properties:**

1. **The rule applies, as [`repo:RD-150`](../../../../.plan/decisions/RD-150.md) says.** oxlint's type-aware `typescript/unbound-method` reports in `packages/drag` at `error`. `packages/drag/eslint.config.ts` imports the root's, and has no block of its own that turns a form of the rule off or on.
2. **An internal method that the library passes detached declares it.** Such a method is bound by `@bind`, and a `this: void` overload directly above the implementation is its signature:

   ```ts
   #press(this: void, event: PointerEvent): void;
   @bind
   #press(event: PointerEvent): void { … }
   ```

   - **No public member works detached.** `DRO-21` stands for every member of a controller, of a `Lifter` and of a `Drag`. `Lifter.cancelLanding` is a plain method, called on the lifter. The library's compositions and a consumer pass `() => lifter.cancelLanding()` to the controller's `use`.
   - **What it doesn't check:** TypeScript doesn't require `@bind` under the overload, and the decorator receives the implementation's type, not the overload's, so its own signature can't require one either ([reading](../../../../.plan/owner-review-2026-12-08/checks/this-void.txt), section 5). The two lines are adjacent, and a row that runs the method through the site that passes it shows a missing `@bind`.

3. **Every other detachment carries its reason,** in `repo:RD-150` property 3's form: one `// oxlint-disable-next-line typescript/unbound-method -- <reason>`, on the line above the site. No file disables the rule. The reason says why the detachment is safe, as _"restored as the original and called with `.call`"_. A suppression without a reason is a finding.
4. **A member of a third party's interface is never detached** (`drag:DRD-77` property 6), so no `src` site suppresses the rule for one.
5. **No suppression in `src` is expected** once properties 2 and 4 hold. The tests keep their suppressions for saved prototype methods and spies.
6. **oxlint accepts `this: void`** by the root `.oxlintrc.json`'s override that `repo:RD-150` property 1 names, which keeps `typescript/no-invalid-void-type` on with `allowAsThisParameter: true`. `packages/drag/.oxlintrc.json` sets nothing of its own for it, and `void` elsewhere, as in `string | void`, is still reported.

**What this supersedes:**

- **`DRD-37`,** whole. Its reason, a receiver argument that the rule doesn't read, is gone with `drag:DRD-77`.

**Not adopted.**

- **The rule off, with documentation of which interfaces need bound members.** The owner's failure on 2026-12-08 is the evidence: the author forgot, and no instrument saw it.
- **`this: void` on a third party's interface,** for the reason in the reading.
- **`Lifter.cancelLanding` bound, with a public `this: void` overload,** so that a consumer passes it to `use` as it is. It was property 2 until the owner tried it (the second note of 2026-12-08). It makes a promise about a detached call, which `DRO-21` declined, and it adds a bound field to each `Lifter`.
- **A read-only arrow property for `cancelLanding`,** as at `e2d372ee9`. It makes the same promise.

**Dated 2026-12-08 by the architect: the owner confirms property 2 and asks for oxlint to accept it.** The owner, translated: _"Got it, I confirm `this: void`. Only we'll also need to turn off the `(oxc typescript(no-invalid-void-type))` rule, because it complains about `void`."_ (Russian: «Ага, понял, подтверждаю `this: void` 👍 Только надо ещё будет выключить `(oxc typescript(no-invalid-void-type))` правило, а то оно ругается на `void`».) Property 6 is added. It keeps the rule on with the option that allows a `this` parameter, which answers the complaint and keeps every other report. The decision is amended in place, because it isn't on `main`, and the owner's answer is to this decision's own question, so it mints no id.

- **What this note changed:** the second paragraph said _"It stays open to his correction until the plan's work starts."_ It now says that the owner confirmed it. Property 6 is new.

**Dated 2026-12-08 by the architect, the second note of the day: no public member works detached.** The owner tried property 2 on `cancelLanding` and made it a plain method, which `sortable` and `freeDrag` call through an arrow. Asked to choose between (a) restoring `@bind` and the public overload and (b) keeping it a plain method that a consumer wraps, he answered, translated: _"Yes, I'm for (b) too. Maybe when I made that decision it sounded fine, but now I've tried it and seen that it's a mess."_ (Russian: «Ага, я тоже за (б). Возможно, в момент, когда я принимал это решение, оно звучало норм, но вот теперь я попробовал и понял, что это треш 😅».) The decision is amended in place, because it isn't on `main`.

- **What this note changed:**
  - the title said _"a member that works detached declares `this: void`"_;
  - the status sentence also superseded _"`DRD-69` properties 1 to 3 for `Lifter.cancelLanding`"_ and amended the contract's public surface, and the supersession list said so;
  - property 2 said that _"`Lifter.cancelLanding` is the one such public member"_, with the overload as its public signature, and gave the consumer's lint as the reason;
  - the reading's bullet on `cancelLanding` said that the composition passes it _"by design"_.
- **`DRO-21` and `DRD-69` stand in full** for `cancelLanding`, except `DRD-69` property 2's receiver argument, which `DRD-77` removes.

**Dated 2026-12-09 by the architect: properties 1, 3 and 6 defer to [`repo:RD-150`](../../../../.plan/decisions/RD-150.md),** the owner's answer (a) to OR-lint, which puts the rule in oxlint for the whole repository, as his `81a357ae6` does. The decision is amended in place, because it isn't on `main`. Properties 2, 4 and 5 stand.

- **What this note changed:** property 1, property 3 and property 6, and the status's last sentence, which said _"Properties 1, 3 and 6 name where the lint is configured, which waits on the owner."_ The texts they replace:

  > 1. **The rule applies.** `packages/drag/eslint.config.ts` loses its block that turns `@typescript-eslint/unbound-method` off, with its comment that cites `drag:DRD-37`. The package lints its TypeScript files with the shared configuration's `error`.
  >
  > 2. **Every other detachment carries its reason.** A site that reads a method without calling it, and isn't covered by property 2, has one `eslint-disable-next-line @typescript-eslint/unbound-method -- <reason>`, line-scoped. No file disables the rule. The reason says why the detachment is safe, as _"restored as the original and called with `.call`"_. A suppression without a reason is a finding.
  >
  > 3. **oxlint accepts `this: void`.** `packages/drag/.oxlintrc.json` sets `typescript/no-invalid-void-type` to `["error", { "allowAsThisParameter": true }]` in an `overrides` entry for the package's TypeScript files. The rule stays on, so `void` elsewhere, as in `string | void`, is still reported. ESLint doesn't run the rule in this package (`--print-config` gives `0`).
  >    - _Why an `overrides` entry:_ the shared `.oxlintrc.migrated.json` sets the rule inside an `overrides` entry for TypeScript files, and that entry outranks a top-level `rules` in the package's configuration. A top-level setting left both reports; the entry left only the union's ([reading](../../../../.plan/owner-review-2026-12-08/checks/this-void.txt), section 4).
