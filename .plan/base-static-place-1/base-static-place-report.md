# An error about a base's static names its place (#942): the report

**By the architect, 2026-12-22, on `repo/base-static-place-1`,** from `6a73c437c`, under the [plan](base-static-place-plan.md). The contract is #942 r6. The [feature proof](../reviews/base-static-place-1/feature-proof-claude.md) didn't accept `4e7c1928b`, and [the repair](#the-repair-after-the-feature-proof) changed the plan before its code. The [recheck](../reviews/base-static-place-1/feature-proof-recheck-claude.md) didn't accept `475123482`, and [its repair](#the-repair-after-the-recheck) did the same. The [second recheck](../reviews/base-static-place-1/feature-proof-recheck-2-claude.md) didn't accept `859666eed`, and [its repair](#the-repair-after-the-second-recheck) again changed the plan first. The [third recheck](../reviews/base-static-place-1/feature-proof-recheck-3-claude.md) didn't accept `e7b27a307`, and [its repair](#the-repair-after-the-third-recheck) replaces what the second one did for a build's map with one rule.

## What a user of the build plugin sees

- An error about the kind of a base's static names the static's place. When the static is in the component's own file, the error has its line and column in the file as written, and a build and Vite's overlay show the line. When it is in another file, the message ends with `, at <file>:<line>:<column>`.
- The message names the class that declares the static, also when it is a superclass of the base.
- When that class comes from built JavaScript, a refused type is named in its `.d.ts`, which has the type.
- Every other error or warning of the plugin about the file that it transforms has its line and column as written too, and a build prints the line.

No build that succeeded changes: the built `@ydinjs/core` and `@ydinjs/material-x` are byte-identical ([reading](checks/built-packages.txt)).

## What changed in the code

- `baseStaticKind` reports a refusal with the offset and the file of the static that it refuses, under the name of the class that declares it. The path of #931 does the rest.
- `DeclarationScope` has the file that the declarations are in. `staticField` finds a static field of a class, where `staticTypes` gave only the types, so the refusal has the field's offset.
- `hostDiagnostic` gives the host each diagnostic in the component's module, and reads the host's map in a build. It replaces the code that moved a position back through the `load` stage alone.

**The size of the plugin's source against `6a73c437c`:** 170 lines added and 178 removed, so 8 lines fewer, and 231 bytes more. At `e7b27a307` it was 35 lines and 1825 bytes more ([reading](checks/recheck-3-repair.txt)).

| File in `packages/vite-traits-plugin/src` | Added | Removed |
| ----------------------------------------- | ----- | ------- |
| `plugin.ts`                               | 100   | 41      |
| `declaration-doc.ts`                      | 12    | 83      |
| `composition/annotation.ts`               | 27    | 25      |
| `composition/declarations.ts`             | 25    | 25      |
| `composition/trait-class.ts`              | 4     | 2       |
| `diagnostics.ts`                          | 2     | 2       |

## Verification

- **Rows at `4e7c1928b`:** 26 in `packages/vite-traits-plugin/tests/trait-place.node.test.ts` and 10 in `packages/macros/tests/builds.node.test.ts`. With the source of `6a73c437c`, 32 of them fail. The other four read the two errors that stay at the composition.
- **Suites now:** `vite-traits-plugin` 370 rows and `macros` 280, all passing.
- **Mutations now:** 26, each failing a row: 14 of the code that reports a place ([readings](checks/recheck-3-repair.txt)), and 12 of code that the last two repairs didn't change, as read before them ([readings](checks/recheck-repair.txt)). Those of the [first code](checks/mutations.txt), of the [first repair](checks/repair.txt) and of the [third](checks/recheck-2-repair.txt) are the earlier readings.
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

## The repair after the second recheck

**The unit relied on what it had not read:** that a map has a text for each source, that the text has the place, and that a source's name is a path. Where one of these failed, the report ended with an error of the plugin's own. The repair read the forms first, 27 valid and 11 wrong ones, from a `transform` and from a `load` ([readings](checks/map-forms.txt)). The map now adds only a position, and the message doesn't depend on it.

- **`reviewer-7`:** a build's diagnostic has as much of a position as the map gives, and always its message. With no text for the module it has the line and column. With a text that doesn't have the place, or a source with no name, it has the file alone. A build with only the warning succeeds after each.
- **`reviewer-8`:** a source is the module's own when its name stands for the module's file, also with a query, as a `file:` URL or under a `sourceRoot`. Vite's build prints the line and the frame of a module imported with a query.
- **`reviewer-9`:** the plan and _Diagnostics_ say what a build prints after a map whose only source is another file, from a `transform` and from a `load`.
- **Found by the reading, and not in the findings:** an ordinary map of a `load` with no texts ended the report too. A `file:` URL, a `sourceRoot` and a source with no name each gave a wrong file in the message.
- **Rows:** 24 more in `vite-traits-plugin`. With the plugin's source of `859666eed`, 20 fail.
- **Random maps:** of the 4749 builds of 5000 in which the plugin of `6a73c437c` reports, the repair reports in each, and `859666eed` lost 478 reports ([readings](checks/recheck-2-repair.txt)). In the other 251, rolldown refuses the map itself.

## The repair after the third recheck

**The author and the reviewer agreed on one rule,** which #942 r6 has in property 5. In a build, a diagnostic has its offset, line, column and frame when the host's map names the module by its id, with a query or without one, and has a text for it with that place. In every other case it has its message and the module's file, and no position. What the section above says of names, of a map with no text and of another source's name no longer holds.

- **`reviewer-10`:** the plugin compares the source's name with the module's id and makes no path of it. A module whose id is `\0virtual:consumer.ts` has its line and frame in a build, and so has each of the 12 forms of an id that the recheck read.
- **The code that goes:** `sourceFile`, which read a name as a path or a URL, the type of a host's map, and the message that named another source. `plugin.ts` has 23 lines more and 66 fewer than at `e7b27a307`. The dev server's path didn't change.
- **Rows:** 14 fewer in `vite-traits-plugin`. The rows of the names by which a map can give the module or another file are gone, except the module imported with a query. With `plugin.ts` of `e7b27a307`, 7 rows fail:

  | Witness | What the error has now | At `e7b27a307` |
  | --- | --- | --- |
  | A module with the id `\0virtual:consumer.ts` | The offset, line, column and frame | No position, and a file that doesn't exist in the message |
  | `null` for the module's text, in a map of two sources | The message and the file, and no position | The line and column too |
  | No list of texts, from a `load` | The same | The line and column too |
  | The place in another source, with its text | The same, and no other file in the message | The other file's place in the message |

  The last three have a row for the error and one for the warning. Four rows pass at both: the error and the warning after a text without the line, and after one whose line is too short. So does the row of a module imported with a query.

- **Found by the rows, and not named in the discussion or in #942's amendment 5:** a build also gives up the position after a `transform`'s map of several sources that names the module by a relative path, such as `consumer.ts`, because rolldown keeps that name. #942 property 5's _"In every other case"_ covers it, and `6a73c437c` had no position there either. The plan and _Diagnostics_ say it. After a `load`, or in a map of one source, a relative name gives the position.
- **Random maps:** no report is lost in 5000 builds of this unit's probe and 3000 of the reviewer's, against the plugin of `6a73c437c`.

## Limits

- **The line and column are right only as far as the maps of the plugins before the flattener give them** (#942 property 5):
  - In a build, after a plugin that returns text with no map or with an empty one, the error has the file and no position, also when the plugin left the text unchanged.
  - In a build, after a plugin that changes the text and returns `map: null`, the line is off by what the plugin changed.
  - On Vite's dev server, after a plugin that changes the text and returns no map, an empty one or `map: null`, the line is off by what the plugin changed.
  - In a build, after a map that doesn't name the module by its id once rolldown has read it, or has no text for it with the place, the error has the file and no position.
- The host counts the column that a build prints from 0, and the place at the end of a message counts it from 1, as an editor does.
- After a `transform` whose map has another file as its only source, a build prints that file's line and column after the module's file, because rolldown gives that source the module's id. When the map has no text and the module has a line of that number, the frame is of unrelated code. Such a map is wrong, because a `transform` gets the module's text, and #942 property 5 accepts the limit. I know no plugin that gives one for a module that the flattener reads.
- A line that a build's map doesn't have takes the nearest place before it. After a map that has only the first line, a build prints line 1.
- A class in a package that Vite's dev server has pre-bundled is #966. A `.ts` component whose class gets two methods of one name can't be built as a library, which is #967.
- Not read: a base whose module a plugin loads and the disk doesn't have.
