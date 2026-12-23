# One source for each key of a flattened class (#967): the report

**By the implementer, 2026-12-23, on `repo/duplicate-member-1`,** from `c0c661a77`. The contract is #967 r1 and `repo:RD-26` property 4.

## The design

The flattened class has one source for each key, instance and static keys apart: the component when it defines the key, and otherwise the last trait that supplies it. The plugin leaves out every other trait's method, accessor pair or simple static with that key, and the imports that only they read. `checkLayers` decides it, because it already finds the last trait of each key for the warning.

- **Every pair of one key, not only two methods.** `rolldown` refuses a `.ts` class for a method with a field, a getter, an `accessor` or a static of the same key too. Only a getter with its own setter is accepted, which is why an accessor pair over another pair built.
- **The checks read every trait's members, as before.** A member that is left out still has to be copyable, and `super.key` in the component is still an error for it.
- **A `declare` field of the component defines nothing at runtime,** so the trait's member stays, as on `main`.
- **A static method and a simple static of one key** now follow the list's order. On `main`, Vite's build gave the simple static in either order, and there was no warning when the static method came later.

## Verification

- **Rows:** `tests/shared-key.node.test.ts` has nine cases, each in a `rolldown` build, a `tsdown` build and Vite's build. Each runs the built class and reads the warnings. With `main`'s source, 17 of the 27 rows fail. `tests/diagnostics.node.test.ts` has four rows of the emitted text, one of which replaces the row that read both methods in it.
- **Suites:** `vite-traits-plugin` 400 rows and `macros` 280, all passing. Five [mutations](checks/mutations.txt) each fail at least one row.
- **The finding's probe** at the branch: [readings](checks/after.txt).
- **The built packages:** `@ydinjs/core` is byte-identical. In `@ydinjs/material-x`, `option.js`, `slider.js` and `TextFieldCore.js` each lose a trait's `value` pair that the component's own pair already replaced ([reading](checks/built-packages.txt)). The `browser` rows of `select`, `slider`, `text-field` and the shared trait rows pass in Chromium.
- Format, lint and typecheck of `vite-traits-plugin`.

## Limits

- **A component's `declare` field with a trait's method of the same key** still fails in `rolldown` and `tsdown` in a `.ts` file, as on `main`, and builds with Vite.
- **Not read:** a trait in another package's built JavaScript, a component in a `.js` file, and an array or object static with a static method of the same key.

## Sentences that no longer hold

None is changed here: a decision is the architect's, and `.agents/docs/` has a pull request of its own.

- `repo:RD-26` property 2: _"It copies each trait's members in list order, before the component's own."_
- `.agents/docs/trait-flattener-plugin.md`, _Layers keep their meaning_: _"The flattened class holds every trait's members in list order, before the component's own, and its `super` is the base."_
- The same document, _The emitted component_: _"At the start of its body go the merged statics, each trait's private fields and members, the trait's fields first, …"_
- `.agents/docs/architecture.md`, on layer (a): _"copies each trait's members in list order"_, and `packages/core/README.md`: _"it copies each trait's members into the class, in list order"_.
