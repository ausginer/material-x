#### DRO-22 — The owner removes `callbacks` and the receiver argument for `@bind`, and turns `unbound-method` on with a reason at each suppression

**Decided by the owner on 2026-12-08,** with Mx Architect Explainer, on `owner-review-2026-12-08`, as uncommitted edits to `packages/drag/src` on `e2d372ee9`. Recorded the same day by the architect (Mx Architect Explainer), at the owner's request. `.scripts/next-id.sh` handed out the number. `drag:DRD-77` and `drag:DRD-78` carry it into requirements. **Unimplemented:** the owner's edits are in progress, and [`owner-review-plan.md`](../../../../.plan/owner-review-2026-12-08/owner-review-plan.md) lists what they still lack. **Implemented** by #653. `DRO-21` stands in full (the note of the same day below).

**The owner's words, translated:**

- _"My own invention, `callbacks`, can be cut out, and our beloved `@bind` added."_ (Russian: «моё собственное изобретение, `callbacks`, можно выпилить и добавить наш любимый `@bind`».)
- After the drag suite failed: _"The failure was because I forgot to mark `invalidate` and `retire` with `@bind`. Given that this is public API, that isn't great."_ (Russian: «Ошибка была потому, что я забыл `invalidate` и `retire` пометить `@bind`. C учётом того, что это public API, это не очень прикольно.»)
- _"I propose turning it on and writing a suppression with its reason, so we'll see clearly where it's a mistake and where we decided it ourselves."_ (Russian: «Я предлагаю включить и писать супрессор с обоснованием - так будем чётко видеть, где косяк, а где мы сами решили».) "It" is `@typescript-eslint/unbound-method`.
- _"Let's write it all down."_ (Russian: «давай всё запишем».)

**The directions:**

1. **No receiver argument.** `requestStep` and `use`, on a controller and on a `Drag`, take a function and nothing else, and the kernel calls it as a function. `kernel/callbacks.ts` goes. `drag:DRD-77`.
2. **The library's own methods that it passes detached are bound with `@bind`** from `@ydinjs/macros`, which `@ydinjs/drag` lists as a development dependency. `drag:DRD-77`.
3. **`@typescript-eslint/unbound-method` applies to `packages/drag`** as it does to every other package. A site that detaches a method on purpose carries a line-scoped suppression that gives its reason. `drag:DRD-78`.

**What this changes in `DRO-21`.** `DRO-21` gave no guarantee about detached calls. With no receiver argument, a member that a consumer passes to `use` works only when detached. So `Lifter.cancelLanding`, which the composition passes to the controller's `use`, works detached, and its declaration says so (`drag:DRD-78`). `DRO-21` still holds for every other member of a controller, of a `Lifter` and of a `Drag`: they are called on their objects, and the library makes no statement about calling them detached.

**Dated 2026-12-08, the owner's second direction of the day: `cancelLanding` doesn't work detached.** _"Yes, I'm for (b) too. Maybe when I made that decision it sounded fine, but now I've tried it and seen that it's a mess."_ (Russian: «Ага, я тоже за (б). Возможно, в момент, когда я принимал это решение, оно звучало норм, но вот теперь я попробовал и понял, что это треш 😅».) The paragraph _"What this changes in `DRO-21`"_ above no longer holds. `DRO-21` stands in full: `Lifter.cancelLanding` is called on the lifter, and a consumer passes `() => lifter.cancelLanding()` to `use` (`drag:DRD-78`'s second note). The text above is unchanged.
