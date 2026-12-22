# An error about a base's static names its place (#942): the report

**By the architect, 2026-12-22, on `repo/base-static-place-1`,** from `6a73c437c`, under the [plan](base-static-place-plan.md). The contract is #942 r3. The [feature proof](../reviews/base-static-place-1/feature-proof-claude.md) didn't accept `4e7c1928b`, and [the repair](#the-repair-after-the-feature-proof) changed the plan before its code. The [recheck](../reviews/base-static-place-1/feature-proof-recheck-claude.md) didn't accept `475123482`, and [its repair](#the-repair-after-the-recheck) did the same.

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
- **Suites now:** `vite-traits-plugin` 360 rows and `macros` 280, all passing.
- **Mutations now:** 21, each failing a row ([readings](checks/recheck-repair.txt)). Those of the [first code](checks/mutations.txt) and of the [first repair](checks/repair.txt) are the earlier readings.
- **The probe,** [before](checks/before.txt) and [after](checks/after.txt).
- Format, lint and typecheck of both packages. No row of the unit runs in a browser.

## The repair after the feature proof

- **`reviewer-1`:** the plugin takes the place of every diagnostic in the component's module from the host's combined source map, so the offset, the line and the column are the file's as written after an accessor, a macro and the `load` stage. This replaces the code that moved a position back through the `load` stage alone.
- **`reviewer-2`:** a build's diagnostic has the line, the column and a code frame, which `vite build` and `tsdown` print. The dev server's frame then had the line numbers of the file as written, which the repair after the recheck gave up.
- **`reviewer-3`:** a row reads a refused value beside a `.d.ts` that declares the static with no type, and another an unreadable superclass of the base. The feature proof's two mutations each fail a row (m17 and m18).
- **Rows:** 19 more in `vite-traits-plugin` and 12 in `macros`. With the plugin's source of `4e7c1928b`, 24 and 12 rows fail.
- **Found while writing the repair:** a map with several sources needs the text of the source that the place is in. With the first source's text, the report of the error threw an error of its own. A row reads it (m19).
- **The probe [before the repair](checks/combined-map.txt)** and [the readings after it](checks/repair.txt).

## The repair after the recheck

- **`reviewer-4`:** the plugin gives Vite's dev server the offset in the text that both have, and no line, column or frame of its own. Vite maps the line and column back and makes the frame from that text, so the frame marks the static after a map with no text, after no map and after `map: null` (#942 property 4). The frame's line numbers are those of the changed text.
- **`reviewer-5`:** when a build's map puts the static in another source, the message names that source's file, line and column, and the error has no position and no frame.
- **`reviewer-6`:** the rows of `@ydinjs/macros` have a macro call alone too.
- **Rows:** 17 more in `vite-traits-plugin` and 12 in `macros`. With the plugin's source of `475123482`, 12 and 0 rows fail.
- **Found while writing the repair:** when a map of two sources has no text, rolldown can keep the module's text under the other source's name ([reading](checks/map-sources.txt)). So the plugin uses a map's text only for the module's own source.
- **The recheck's probe** marks the static on the dev server in all of its 17 forms of map ([readings](checks/recheck-repair.txt)).

## Limits

- **The line and column are right only as far as the maps of the plugins before the flattener give them** (#942 property 5):
  - In a build, after a plugin that returns text with no map or with an empty one, the error has the file and no position, also when the plugin left the text unchanged.
  - In a build, after a plugin that changes the text and returns `map: null`, the line is off by what the plugin changed.
  - On Vite's dev server, the line is off by what the plugin changed in each of these forms.
- The host counts the column that a build prints from 0, and the place at the end of a message counts it from 1, as an editor does.
- A map whose text doesn't match its places makes a build's report fail with an error of its own. Such a map is wrong, and the recheck doesn't count it as a finding.
- A class in a package that Vite's dev server has pre-bundled is #966. A `.ts` component whose class gets two methods of one name can't be built as a library, which is #967.
- Not read: a base whose module a plugin loads and the disk doesn't have.
