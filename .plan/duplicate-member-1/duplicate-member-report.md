# One source for each key of a flattened class (#967): the report

**By the implementer, 2026-12-23, on `repo/duplicate-member-1`,** from `c0c661a77`. The contract is #967 r1 and `repo:RD-26` property 4. Revised the same day for `fp-1` and `fp-2` of the [feature proof](../reviews/duplicate-member-1/feature-proof-claude.md).

## The design

The flattened class has one source for each key, instance and static keys apart: the component when it defines the key, and otherwise the last trait that supplies it. The plugin leaves out every other trait's method, accessor pair or simple static with that key, and the imports that only they read. `checkLayers` decides it, because it already finds the last trait of each key for the warning.

- **Every pair of one key, not only two methods.** `rolldown` refuses a `.ts` class for a method with a field, a getter, an `accessor` or a static of the same key too. Only a getter with its own setter is accepted, which is why an accessor pair over another pair built.
- **The checks read every trait's members, as before.** A member that is left out still has to be copyable, and `super.key` in the component is still an error for it.
- **A component's element that can exist only in the types doesn't remove a trait's method or accessor pair** (`fp-1`). There are three: a method with no body, a `declare` field and a field with no value.
  - **The host decides a field with no value.** It defines `undefined` with `useDefineForClassFields` on, and nothing with it off. The plugin doesn't read the option, so it leaves both the field and the trait's member in the class, as on `main`. Vite's build then gives `undefined` or the trait's member. `rolldown` and `tsdown` refuse the class with either setting, as on `main`.
  - **A trait's simple static is the exception:** a component's element of its key removes it, also one that exists only in the types, as on `main` (`fp-4`).
- **A static method and a simple static of one key** now follow the list's order. On `main`, Vite's build gave the simple static in either order, and there was no warning when the static method came later.
- **One error goes with it.** A trait's static accessor pair, a later trait's simple static and the component's lone static getter or setter were `class-accessor-half` on `main`. The pair has already lost to the simple static, so the component's getter or setter now wins and the build succeeds.

## Verification

- **Rows:** `tests/shared-key.node.test.ts` has 11 cases, each in a `rolldown` build, a `tsdown` build and Vite's build, and three of a field with no value in Vite's build with `useDefineForClassFields` off. Each runs the built class and reads the warnings. With `main`'s source, 17 of the 36 rows fail. `tests/diagnostics.node.test.ts` has seven rows of the emitted text, one of which replaces the row that read both methods in it.
- **The rows of `fp-1`:** 11 of the rows above fail with the source of `5d3a4c389`: the method with no body and the static one in the three builds, the field with no value over a method, an accessor pair and a static method in Vite's, and two of the emitted text. The feature proof's probes, run again, give the trait's member wherever `main` does ([readings](checks/types-only-members.txt)).
- **Suites:** `vite-traits-plugin` 412 rows and `macros` 280, all passing. Seven [mutations](checks/mutations.txt) each fail at least one row.
- **The finding's probe** at the branch: [readings](checks/after.txt).
- **The built packages:** read at `5d3a4c389`, `@ydinjs/core` is byte-identical. The revision changes one JSDoc comment of its declarations. In `@ydinjs/material-x`, `option.js`, `slider.js` and `TextFieldCore.js` each lose a trait's `value` pair that the component's own pair already replaced ([reading](checks/built-packages.txt)). The `browser` rows of `select`, `slider`, `text-field` and the shared trait rows pass in Chromium.
- Format, lint and typecheck of `vite-traits-plugin`.

## Limits

- **A component's `declare` field, `abstract` field or field with no value over a trait's method or accessor pair** still fails in `rolldown` and `tsdown` in a `.ts` file, as on `main`, and builds with Vite. The feature proof's `fp-3` has the first two.
- **An array static with another trait's static method of the same key** has two sources in the class, as on `main` (`fp-5`).
- **Not read:** an object static with a static method of the same key.

## Sentences that no longer hold

None of these is changed here: a decision is the architect's, and `.agents/docs/` has a pull request of its own.

- `repo:RD-26` property 2: _"It copies each trait's members in list order, before the component's own."_ (Amended on 2026-12-23 by the architect, after this report.)
- `.agents/docs/trait-flattener-plugin.md`, _Layers keep their meaning_: _"The flattened class holds every trait's members in list order, before the component's own, and its `super` is the base."_
- The same document, _The emitted component_: _"At the start of its body go the merged statics, each trait's private fields and members, the trait's fields first, …"_
- `.agents/docs/architecture.md`, on layer (a): _"copies each trait's members in list order"_, and `packages/core/README.md`: _"it copies each trait's members into the class, in list order"_.
- `.agents/docs/trait-flattener-plugin.md`, _A composition_, on a trait's members: _"methods, getters and setters, instance and static, are copied as their source text"_. One that loses its key isn't copied.
- The same document, _Statics merged by kind_, on the simple kind: _"the last trait's value, or nothing when the component declares the key"_. Nothing is emitted either when a later trait's static method or accessor wins.
- The same document, _The copy_ and the `trait-binding-shadowed` row, on a name that _"copied source reads"_. The check also refuses a name that only a left out member reads.

**Two source comments are corrected here:** `compose`'s JSDoc in `packages/core/src/traits/composition.ts`, and `sortedKeys`' in `packages/material-x/tests/traits-baseline.browser.test.ts`.
