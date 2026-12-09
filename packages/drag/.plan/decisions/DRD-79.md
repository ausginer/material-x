#### DRD-79 — `drag.outcome` holds the outcome that the operation was released with, and a disposer takes no argument

**Status:** active, decided on 2026-12-09 by the architect on the owner's direction `DRO-23`, on `owner-review-2026-12-08` at `6d737fb4e`. **Unimplemented.** **Implemented** by #653. Supersedes `DRD-7`'s argument, and amends `DRD-16`'s last sentence and `DRD-77` property 1. Amends the contract's public surface, `DRI-9` and `DRI-10` in this record's commit. `.scripts/next-id.sh` handed out the number.

**Why the argument existed.** `DRD-7`: destruction runs no `settle` and no `end`, so a rollback has to live in a disposer, and the disposer needed the outcome. At `6d737fb4e` no disposer in `src` reads it. The `canvas-group` fixture and the README's rollback example read it, and 14 sites in 7 test files assert its value. Each owner of a disposer list kept the outcome for its late `use`, which made the list hold a value that belongs to the operation: `Session`'s `#releasedWith`, and the stack class the architect first sketched for `DRO-23`.

**Required properties:**

1. **The field.** `Drag` has `readonly outcome?: Outcome<unknown> | null`. It is `undefined` until the operation's release. Then it is the outcome that the operation was released with, or `null` when destruction released it. It never changes after that.
2. **When it is written.** The release writes it right before `drag.signal` aborts, so an `abort` listener, every disposer and `end` read it. A press that never activated reaches no behavior, and its `Drag` keeps `undefined`.
3. **A disposer takes no argument.** `Drag.use(dispose)` takes `(this: void) => void`, as `DraggableController.use` does. `DragDisposer` stays exported, as `(this: void) => void`. A disposer that needs the outcome reads `drag.outcome`, which every `activate` has in scope:

   ```ts
   drag.use(() => {
     if (drag.outcome?.type !== 'verdict') {
       // roll back
     }
   });
   ```

4. **A late `use` runs its disposer at once,** as `DRD-7` decided. The disposer reads the same `drag.outcome` as the release walk read. A destruction after the release leaves it as it was, which is `DRD-16`'s rule: `null` means only that destruction released the operation.
5. **Nothing keeps the outcome for the disposers.** `Session`'s `#releasedWith` goes, and no disposer list stores an argument (`drag:DRD-80`).

**What this supersedes:**

- **`DRD-7`'s argument.** Its reason stands: destruction runs no `end`, and one disposer states a rollback. The rollback reads `drag.outcome` instead of an argument. Its late `use` that runs at once stands.
- **`DRD-16`'s last sentence:** _"A late `use` disposer receives the operation's outcome, and `null` only when destruction released that operation."_ The late disposer reads that value from `drag.outcome` instead.
- **`DRD-77` property 1's** _"`Drag.use(dispose)`, where `dispose` receives `Outcome | null`"_: it receives nothing.

**Costs.**

- **Public surface:** `Drag` gains a member, and a disposer that read its argument reads `drag.outcome`. The package is `private` at `0.1.0`, so no published version changes.
- **Size:** one field write per release, and the argument goes from every disposer call. Not measured. `DRO-20` moves the ceilings with the change that the owner approves.

**Not adopted.**

- **`drag.signal.reason`,** with `abort(outcome)` at the release. Only the library can abort the signal: its `AbortController` is private, and an `AbortSignal` has no `abort()`. The owner withdrew it for two reasons. The reason then stops being an `AbortError`, so a `fetch` given `drag.signal` would reject with an `Outcome`, or with `null` after destruction. And `AbortSignal.reason` is typed `any`, so the `Drag` type would have to replace the member to type it.
- **Running `end` on destruction with `null`,** so that the rollback could live in `end`. That reverses `DRD-7`'s answer to open question 5, which no one asked to reopen.
- **The argument kept, and the stack storing it** (the architect's first sketch). The stored argument is valid only after the run, and a method that reads it doesn't own it (`DRO-23`).
