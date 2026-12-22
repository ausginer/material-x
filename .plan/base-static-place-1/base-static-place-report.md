# An error about a base's static names its place (#942): the report

**By the architect, 2026-12-22, on `repo/base-static-place-1`,** from `6a73c437c`, under the [plan](base-static-place-plan.md). The contract is #942 r2. The [feature proof](../reviews/base-static-place-1/feature-proof-claude.md) didn't accept `4e7c1928b`, and [the repair](#the-repair-after-the-feature-proof) changed the plan before its code.

## What a user of the build plugin sees

- An error about the kind of a base's static names the static's place. When the static is in the component's own file, the error has its line and column in the file as written, and a build and Vite's overlay show the line. When it is in another file, the message ends with `, at <file>:<line>:<column>`.
- The message names the class that declares the static, also when it is a superclass of the base.
- When that class comes from built JavaScript, a refused type is named in its `.d.ts`, which has the type.
- Every other error or warning of the plugin about the file that it transforms has its line and column as written too, and a build prints the line.

No build that succeeded changes: the built `@ydinjs/core` and `@ydinjs/material-x` are byte-identical ([reading](checks/built-packages.txt)).

## What changed in the code

- `baseStaticKind` reports a refusal with the offset and the file of the static that it refuses, under the name of the class that declares it. The path of #931 does the rest.
- `DeclarationScope` has the file that the declarations are in. `staticField` finds a static field of a class, where `staticTypes` gave only the types, so the refusal has the field's offset.

## Verification

- **Rows at `4e7c1928b`:** 26 in `packages/vite-traits-plugin/tests/trait-place.node.test.ts` and 10 in `packages/macros/tests/builds.node.test.ts`. With the source of `6a73c437c`, 32 of them fail. The other four read the two errors that stay at the composition.
- **Suites after the repair:** `vite-traits-plugin` 343 rows and `macros` 268, all passing.
- **Mutations:** nine, each caught ([readings](checks/mutations.txt)), and caught again after the repair with ten more ([readings](checks/repair.txt)).
- **The probe,** [before](checks/before.txt) and [after](checks/after.txt).
- Format, lint and typecheck of both packages. No row of the unit runs in a browser.

## The repair after the feature proof

- **`reviewer-1`:** the plugin takes the place of every diagnostic in the component's module from the host's combined source map, so the offset, the line and the column are the file's as written after an accessor, a macro and the `load` stage. This replaces the code that moved a position back through the `load` stage alone.
- **`reviewer-2`:** a build's diagnostic has the line, the column and a code frame, which `vite build` and `tsdown` print. The dev server's frame has the line numbers of the file as written.
- **`reviewer-3`:** a row reads a refused value beside a `.d.ts` that declares the static with no type, and another an unreadable superclass of the base. The feature proof's two mutations each fail a row (m17 and m18).
- **Rows:** 19 more in `vite-traits-plugin` and 12 in `macros`. With the plugin's source of `4e7c1928b`, 24 and 12 rows fail.
- **Found while writing the repair:** a map with several sources needs the text of the source that the place is in. With the first source's text, the report of the error threw an error of its own. A row reads it (m19).
- **The probe [before the repair](checks/combined-map.txt)** and [the readings after it](checks/repair.txt).

## Limits

- After a plugin that changes the text and gives no map, a build's diagnostic has the file and no position. Vite's dev server takes such a text as unchanged, so its line is off by what that plugin changed.
- The host counts the column that it prints from 0, and the place at the end of a message counts it from 1, as an editor does.
- Not read: a base that the component imports from another package's build by the package's name, and a base whose module a plugin loads and the disk doesn't have.
