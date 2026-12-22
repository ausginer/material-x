# Plan: an error about a base's static names its place (#942)

**Decided 2026-12-22 by the architect,** on the coordinator's task for #942, from `origin/main` at `6a73c437c`. The contract is #942 with [`RD-157`](../decisions/RD-157.md) property 9, whose last item puts a diagnostic at the place in the file as written. This plan states the design, the readings and the work. It mints no decision: property 9 already requires the place, and #942 states what no decision states.

**One session does the whole unit,** a trial that the owner confirmed to this session on 2026-12-22. For this unit only, the architect also writes the code and the tests.

## What the error does now

[The reading](checks/before.txt), by [the probe](probes/error-places.ts.txt), confirms #942 at `6a73c437c` in a rolldown build and on Vite's dev server. It also reads what #942 left unread, a base in built JavaScript. There the error has no place either, and three forms matter:

- the class has the static as a field, and its `.d.ts` declares the refused type;
- the class has no such field, because the build wrote the static as an assignment after the class, and only the `.d.ts` has the static;
- the class has no `.d.ts`, and the value is refused.

## The design

1. **The error is about the declaration that was refused, and is at it.** A refused type is at the static that has the type annotation. A refused value is at the static that has the value. In a TypeScript module they are one field. For a class in built JavaScript, the type is in the class's `.d.ts` and the value in the `.js`.
2. **The message names the class by its name in the module that declares it,** not by `compose`'s argument: `Root.names` when `Root` declares the static, and `Widget.names` when the component imports `Widget as Base`.
3. **The error takes the path that an error about a trait's member already takes.** It carries the offset and the file. In the component's own module the host gets the offset as the error's position. In any other file the message ends with `, at <file>:<line>:<column>` as written, mapped back through the lowering and the expansion, and the error has no position.
4. **The two errors that are about the composition don't change:** `static-kind` for a class chain that can't be read, and `static-kind-mismatch`. Both stay at the composition and name the base.

**Why the `.d.ts` for a refused type.** The message says _"is declared as a tuple"_, and only the declaration file has that declaration. The `.js` can lack the field altogether, so a rule that uses it leaves an error with no place.

**Rejected:**

- **The field in the `.js`, and the `.d.ts` only when the class has no such field.** It has two places for one fault, by how the package was built, and the first of them is a line where the author sees no type.
- **The type's own place, such as an alias's declaration in a third module.** The alias can be right where it is and wrong only for this static. #942 fixes the place as the static's declaration.
- **The base's name in the message beside the declaring class's.** The place already leads to the class, and the component's file, which the host prints, has the composition.

**Not changed: where a trait's refused static is in built JavaScript.** It is at the field in the `.js`, which a trait always has, because the flattener links the field's value from there.

## The properties and their witnesses

The contract is #942's body. Each row reads the code `static-kind`, the message and the position. _Both hosts_ are a rolldown build and Vite's dev server.

| Row | Property | Witness |
| --- | --- | --- |
| 1 | `RD-157` property 9, the component's module | The base is in the component's module, with a refused type and with a refused value, in both hosts. The build's error has the static's offset. The dev server's has its line and column, and its code frame shows the line. The message has no `, at …` |
| 2 | `RD-157` property 9, another module | The base is in another module, after a call macro whose expansion adds lines, and after an `@attribute` accessor on the static's line. With a refused type and with a refused value, in both hosts, the message ends with the static's file, line and column as written. The error has no position. In the plugin's own suite the row has the accessor alone, because the package doesn't depend on `@ydinjs/macros`; `@ydinjs/macros`'s suite has both |
| 3 | #942 property 1 | `Base extends Root`, each in a module of its own, and `Root` declares the static. With a refused type and with a refused value, in both hosts, the message says `Root.names` and names the place in `Root`'s file. A base that the component imports under another name is named as its module names it |
| 4 | #942 property 3 | The base is in built JavaScript. A refused type is at the static in the `.d.ts`, when the class has the field and when it doesn't. A refused value of a class with no `.d.ts` is at the field in the `.js` |
| 5 | The two errors at the composition | A chain that can't be read, and a kind that differs from the trait's, each have the composition's offset, and no `, at …` when the base is in another module |
| 6 | #942 property 2 | `trait-flattener-plugin.md` says it, by reading |

**Mutations,** each of which fails a row:

- the refusal without the offset (rows 1 to 4), and without the file (rows 2 to 4);
- the refusal with the component's module in place of the declaring one (rows 2 to 4);
- the message with `compose`'s argument (row 3);
- a refused type at the `.js` field (row 4);
- the place without the map through the lowering, and without the map through the expansion (row 2).

## The work

1. `packages/vite-traits-plugin`: the design's items 1 to 3, and the internal comments that say that only an error about a trait names another module.
2. The rows, in that package's node suite and in `packages/macros`'s. No production code of `@ydinjs/macros` changes.
3. [`trait-flattener-plugin.md`](../../.agents/docs/trait-flattener-plugin.md): _Diagnostics_, _Verification_ and the change record. **The text goes in this unit's pull request.** [`agent-workflow.md`](../../.agents/docs/agent-workflow.md#one-branch-and-one-pull-request-per-unit) gives a change to project documentation a pull request of its own, and keeps with a feature the documentation that its implementation owes. #942 property 2 makes this text part of the repair, and the pull request closes #942. #933 changed the same section in the same way. The owner merges the pull request, because it changes a file under `.agents/docs/`.
4. A check that the change is only of errors: the built `@ydinjs/core` and `@ydinjs/material-x` are byte-identical to those of `6a73c437c`.

**Not in this unit:** a base whose module a plugin loads and the disk doesn't have, which #942 lists as not read.
