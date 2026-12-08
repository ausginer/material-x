#### DRD-78 — `unbound-method` applies to `packages/drag`, a member that works detached declares `this: void` above its `@bind`, and every other detachment carries its reason

**Status:** active, decided on 2026-12-08 by the architect on the owner's direction `DRO-22`, on `owner-review-2026-12-08`. **Unimplemented:** [`owner-review-plan.md`](../../../../.plan/owner-review-2026-12-08/owner-review-plan.md) Part A lists the work. Supersedes `DRD-37`, and `DRD-69` properties 1 to 3 for `Lifter.cancelLanding`. Amends the contract's public surface in this record's commit.

**Decided on 2026-12-08 by the architect.** Property 1 and property 3's suppressions are the owner's direction (`DRO-22`). Property 2, the `this: void` declaration, is the Explainer's proposal, which the owner read before he asked for everything to be written down. **The owner confirmed it on 2026-12-08** (the note of that date). `.scripts/next-id.sh` handed out the number.

**The reading** ([`checks/unbound-method.txt`](../../../../.plan/owner-review-2026-12-08/checks/unbound-method.txt)). With the rule at `error` over the owner's edits, ESLint reports 65 sites: 7 in `src` and 58 in `tests`.

- **One is a fault:** `gesture.ts`'s `this.enter(this.raise, error)` passes `raise`, which isn't bound and reads `this.#session`. `enter` would catch the `TypeError` and raise it in place of the error it was given.
- **27 pass `cancelLanding`,** which the composition passes to `use` by design: 2 in `src` and 25 in `tests`.
- **17 pass a receiver argument** in `callbacks.browser.test.ts` and `callbacks.declaration.test.ts`, which test the API that `drag:DRD-77` removes.
- **The rest** save a native prototype method for a test's patch (`getBoundingClientRect`, `animate`, `focus`, `requestAnimationFrame`, `Gesture.prototype.enter`), destructure `oracles.ts`'s spies, or pass a member of a third party's interface: the axis's `retire` and `invalidate`, and the sink's `retire`.

**What a type can and can't say** ([`checks/this-void.txt`](../../../../.plan/owner-review-2026-12-08/checks/this-void.txt)):

- `retire(this: void): void` in an interface doesn't constrain an implementation. Under `tsc --strict`, a class whose `retire` reads `this.#n` implements it, and so does an object literal whose `retire` reads `this`.
- **A `this: void` overload above an `@bind` implementation** compiles. The `.d.ts` holds only `cancel(this: void): void`. `unbound-method` accepts `use(probe.cancel)` and still reports a plain method beside it, and `@bind`'s expansion is unchanged by the overload.

**Required properties:**

1. **The rule applies.** `packages/drag/eslint.config.ts` loses its block that turns `@typescript-eslint/unbound-method` off, with its comment that cites `drag:DRD-37`. The package lints its TypeScript files with the shared configuration's `error`.
2. **A member that the library promises works detached declares it.** Such a member is bound by `@bind`, and a `this: void` overload directly above the implementation is its public signature:

   ```ts
   /** Cancels the running landing, if any. Works detached: pass it to the controller's `use`. */
   cancelLanding(this: void): void;
   @bind
   cancelLanding(): void { … }
   ```

   - **`Lifter.cancelLanding` is the one such public member.** The composition passes it to the controller's `use`, and the contract says so. Under `DRO-21` it made no promise. With no receiver argument (`drag:DRD-77`), it can't work otherwise.
   - **An internal method that the library passes detached** declares it in the same way when sites pass it from more than one place. It may take a suppression instead at a single site, by property 3.
   - _Why:_ the declaration is in the `.d.ts`, so a consumer whose own lint runs `unbound-method`, as typescript-eslint's `recommended-type-checked` does, can pass `lifter.cancelLanding` with no suppression. At `e2d372ee9` it was a read-only arrow property, and the owner's edit made it a method, which that rule reports.
   - **What it doesn't check:** TypeScript doesn't require `@bind` under the overload. The two lines are adjacent, and a browser row that passes the member detached shows it.

3. **Every other detachment carries its reason.** A site that reads a method without calling it, and isn't covered by property 2, has one `eslint-disable-next-line @typescript-eslint/unbound-method -- <reason>`, line-scoped. No file disables the rule. The reason says why the detachment is safe, as _"restored as the original and called with `.call`"_. A suppression without a reason is a finding.
4. **A member of a third party's interface is never detached** (`drag:DRD-77` property 6), so no `src` site suppresses the rule for one.
5. **No suppression in `src` is expected** once properties 2 and 4 hold. The tests keep their suppressions for saved prototype methods and spies.
6. **oxlint accepts `this: void`.** `packages/drag/.oxlintrc.json` sets `typescript/no-invalid-void-type` to `["error", { "allowAsThisParameter": true }]` in an `overrides` entry for the package's TypeScript files. The rule stays on, so `void` elsewhere, as in `string | void`, is still reported. ESLint doesn't run the rule in this package (`--print-config` gives `0`).
   - _Why an `overrides` entry:_ the shared `.oxlintrc.migrated.json` sets the rule inside an `overrides` entry for TypeScript files, and that entry outranks a top-level `rules` in the package's configuration. A top-level setting left both reports; the entry left only the union's ([reading](../../../../.plan/owner-review-2026-12-08/checks/this-void.txt), section 4).

**What this supersedes:**

- **`DRD-37`,** whole. Its reason, a receiver argument that the rule doesn't read, is gone with `drag:DRD-77`.
- **`DRD-69` properties 1 to 3, for `cancelLanding` only:** the contract, the README and the JSDoc say that it works detached. A row passes it detached. The other members stay as `DRO-21` and `DRD-69` have them.

**Not adopted.**

- **The rule off, with documentation of which interfaces need bound members.** The owner's failure on 2026-12-08 is the evidence: the author forgot, and no instrument saw it.
- **`this: void` on a third party's interface,** for the reason in the reading.
- **A read-only arrow property for `cancelLanding`,** as at `e2d372ee9`. It gives the same `.d.ts` without a declaration, but the owner chose `@bind`, which keeps the method on the prototype.

**Dated 2026-12-08 by the architect: the owner confirms property 2 and asks for oxlint to accept it.** The owner, translated: _"Got it, I confirm `this: void`. Only we'll also need to turn off the `(oxc typescript(no-invalid-void-type))` rule, because it complains about `void`."_ (Russian: «Ага, понял, подтверждаю `this: void` 👍 Только надо ещё будет выключить `(oxc typescript(no-invalid-void-type))` правило, а то оно ругается на `void`».) Property 6 is added. It keeps the rule on with the option that allows a `this` parameter, which answers the complaint and keeps every other report. The decision is amended in place, because it isn't on `main`, and the owner's answer is to this decision's own question, so it mints no id.

- **What this note changed:** the second paragraph said _"It stays open to his correction until the plan's work starts."_ It now says that the owner confirmed it. Property 6 is new.
