# An error about a base's static names its place (#942): the report

**By the architect, 2026-12-22, on `repo/base-static-place-1`,** from `6a73c437c`, under the [plan](base-static-place-plan.md). The contract is #942 r1. The plan didn't change after the code started.

## What a user of the build plugin sees

- An error about the kind of a base's static names the static's place. When the static is in the component's own file, the error has its position, and Vite's overlay shows the line. When it is in another file, the message ends with `, at <file>:<line>:<column>`.
- The message names the class that declares the static, also when it is a superclass of the base.
- When that class comes from built JavaScript, a refused type is named in its `.d.ts`, which has the type.

No build that succeeded changes: the built `@ydinjs/core` and `@ydinjs/material-x` are byte-identical ([reading](checks/built-packages.txt)).

## What changed in the code

- `baseStaticKind` reports a refusal with the offset and the file of the static that it refuses, under the name of the class that declares it. The path of #931 does the rest.
- `DeclarationScope` has the file that the declarations are in. `staticField` finds a static field of a class, where `staticTypes` gave only the types, so the refusal has the field's offset.

## Verification

- **Rows:** 26 in `packages/vite-traits-plugin/tests/trait-place.node.test.ts` and 10 in `packages/macros/tests/builds.node.test.ts`. With the source of `6a73c437c`, 32 of them fail. The other four read the two errors that stay at the composition.
- **Suites:** `vite-traits-plugin` 324 rows and `macros` 256, all passing.
- **Mutations:** nine, each caught ([readings](checks/mutations.txt)).
- **The probe,** [before](checks/before.txt) and [after](checks/after.txt).
- Format, lint and typecheck of both packages. No row of the unit runs in a browser.

## Limits

- **In the component's own module, a build gives the offset in the text that the plugin transforms.** After an `@attribute` accessor or a call macro in that module, it isn't the offset in the file as written. Every error in the component's module does this, and a trait's member is the probe's control. The dev server maps its line and column back. The unit doesn't change it.
- Not read: a base that the component imports from another package's build by the package's name, and a base whose module a plugin loads and the disk doesn't have.
