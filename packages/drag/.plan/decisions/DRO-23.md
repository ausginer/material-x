#### DRO-23 — The owner moves the outcome onto the `Drag`, and the disposer lists onto a `DisposableStack` subset with a micro-polyfill

**Decided by the owner on 2026-12-09,** with Mx Architect Explainer, on `owner-review-2026-12-08`, while reading `kernel/gesture.ts` at `6d737fb4e`. Recorded the same day by the architect (Mx Architect Explainer), at the owner's request. `.scripts/next-id.sh` handed out the number. `drag:DRD-79` and `drag:DRD-80` carry it into requirements. **Unimplemented.** **Implemented** by #653.

**The owner's words, translated:**

- On the disposer walks that `Gesture` and `Session` each write twice: _"I really want to gather this code into one place, but the version before it [`runDragDisposer` and `runDisposers`] is an inside-out approach, and I don't like it."_ (Russian: «я очень хочу этот код собрать в отдельную кучу, но в то же время тот вариант, который был до этого … это какой-то наизнанку вывернутый подход, и он мне не нравится».)
- On the architect's first sketch, a stack class that kept the argument of its last run: _"`#call` knows about `#argument` but doesn't own it, so if it were called on its own, `this.#argument` would be invalid."_ (Russian: «`#call` знает про `#argument`, но не владеет им, следовательно, будь он вызван отдельно, `this.#argument` будет невалидным».)
- _"Why does dispose take an argument at all?"_ (Russian: «Почему у нас dispose вообще принимает аргумент?»)
- On `drag.signal.reason` as the outcome's place, after the architect's answer that only the library can abort the signal but that the reason then stops being an `AbortError` and is typed `any`: _"All right, I admit it's a bad idea. Let's just add a field."_ (Russian: «Ладно, признаю, плохая идея. Давай действительно просто поле заведём.»)
- _"`DisposableStack` is a good thing, but it doesn't work in Safari now. To avoid pulling in a polyfill, we can build it right into drag: a small interface `DisposableDragStack` that names only the parts of the stack we need, and a separate file with the smallest micro-polyfill, with a TODO to remove it, as we already do with `useHasSlottedPolyfill`."_ (Russian: «DisposableStack - штука хорошая, но в Safari сейчас не работает. Чтобы не тянуть полифилл, можно его прямо в drag встроить: сделаем небольшой интерфейс `DisposableDragStack`, который обозначает только нужные нам детали стэка, и отдельным файликом напишем самый микро-полифилл с TODO на удаление, как мы уже делаем с `useHasSlottedPolyfill`».)
- On the architect's two proposals: _"Yes, go ahead."_ (Russian: «Давай, ага 👍».)

**The directions:**

1. **A disposer takes no argument.** The released operation's outcome is a field of its `Drag`. `drag:DRD-79`.
2. **The disposer lists are a `DisposableDragStack`:** the part of `DisposableStack` that drag uses, native where the engine has it, and otherwise a polyfill in its own module that is marked for removal. `drag:DRD-80`.

**Dated 2026-12-19 by the architect: the second direction's polyfill and interface are retired by `drag:DRD-82`.** The direction made the polyfill temporary, until Safari ships `DisposableStack`, and Safari 27.3 does. The owner approved the removal on 2026-12-16, with Mx Architect Explainer, and left to the architect whether `DisposableDragStack` stays ([input](../native-disposable-stack-1/sources.md#the-input)). It goes with the polyfill, and the disposer lists are the engine's `DisposableStack`. The directions above are unchanged.
