# Plan: an error about a base's static names its place (#942)

**Decided 2026-12-22 by the architect,** on the coordinator's task for #942, from `origin/main` at `6a73c437c`. The contract is #942 with [`RD-157`](../decisions/RD-157.md) property 9, whose last item puts a diagnostic at the place in the file as written. This plan states the design, the readings and the work. It mints no decision: property 9 already requires the place, and #942 states what no decision states.

**Amended 2026-12-22 by the architect,** on the [feature proof](../reviews/base-static-place-1/feature-proof-claude.md) at `4e7c1928b`, which didn't accept the unit. It found that design item 3 gives an error in the component's own module the offset in another text, and that a build prints no line for it. #942 owes both in every module, so the design changes and no property is narrowed. [The amendment](#the-amendment-after-the-feature-proof) has the reasons and what the plan said. Design items 3 and 5, rows 1, 4, 5 and 7, their mutations and work items 1 and 3 are changed or new.

**Amended again 2026-12-22 by the architect,** on the [recheck](../reviews/base-static-place-1/feature-proof-recheck-claude.md) at `475123482`. Item 5 assumed that a host's map always has the text, and that a place is always in the module's own source. Neither holds. Item 5, rows 1 and 7 and the mutations are changed, and row 8 is new. [The second amendment](#the-amendment-after-the-recheck) has the reasons.

**One session does the whole unit,** a trial that the owner confirmed to this session on 2026-12-22. For this unit only, the architect also writes the code and the tests.

## What the error does now

[The reading](checks/before.txt), by [the probe](probes/error-places.ts.txt), confirms #942 at `6a73c437c` in a rolldown build and on Vite's dev server. It also reads what #942 left unread, a base in built JavaScript. There the error has no place either, and three forms matter:

- the class has the static as a field, and its `.d.ts` declares the refused type;
- the class has no such field, because the build wrote the static as an assignment after the class, and only the `.d.ts` has the static;
- the class has no `.d.ts`, and the value is refused.

## The design

1. **The error is about the declaration that was refused, and is at it.** A refused type is at the static that has the type annotation. A refused value is at the static that has the value. In a TypeScript module they are one field. For a class in built JavaScript, the type is in the class's `.d.ts` and the value in the `.js`.
2. **The message names the class by its name in the module that declares it,** not by `compose`'s argument: `Root.names` when `Root` declares the static, and `Widget.names` when the component imports `Widget as Base`.
3. **The error takes the path that an error about a trait's member already takes.** It carries the offset and the file. In the component's own module the error has the place in the file as written (item 5). In any other file the message ends with `, at <file>:<line>:<column>` as written, mapped back through the lowering and the expansion, and the error has no position.
4. **The two errors that are about the composition don't change:** `static-kind` for a class chain that can't be read, and `static-kind-mismatch`. Both stay at the composition and name the base.
5. **In the component's own module, the place comes from the host's source map of the module up to the flattener,** `getCombinedSourcemap()`, which covers every plugin that changed the text before: the lowering, the macros in either order, the `load` stage and a plugin that the flattener doesn't know. The map's own copy of the source gives the offset and the code frame.
   - **In a build,** the error has the offset, the line and column, and the frame, all of the file as written. Rolldown prints the file with the line and column, and the frame. It prints none of them from an offset alone.
   - **On Vite's dev server,** the error has the line and column in the text that the flattener got, which Vite maps back itself, and the frame. It has no offset, because Vite reads one as an offset in the flattener's text.
   - **When the map has no copy of the source,** the frame has one line: the line of the place in the flattener's text, under its number in the source, with the mark under the place. It always has the code that the diagnostic is about. The lines around it are left out, because the map doesn't say what they are in the source.
   - **When the map puts the place in another source than the module,** the file, the line and the frame are that source's. Vite's dev server names the source from the line and column. A build's error takes the path of item 3 for another file: the message ends with `, at <file>:<line>:<column>` and the error has no position, because rolldown prints any line and column after the module's own file. It has the source's frame.
   - **When the map has nothing for the place,** because a plugin changed the text and gave no map, a build's error has the file and no position.
   - **Every diagnostic of the module takes this path,** the warning included, because they share the code that reports them. It replaces the code that moved a position back through the `load` stage alone.

**Why the `.d.ts` for a refused type.** The message says _"is declared as a tuple"_, and only the declaration file has that declaration. The `.js` can lack the field altogether, so a rule that uses it leaves an error with no place.

**Rejected:**

- **The field in the `.js`, and the `.d.ts` only when the class has no such field.** It has two places for one fault, by how the package was built, and the first of them is a line where the author sees no type.
- **The type's own place, such as an alias's declaration in a third module.** The alias can be right where it is and wrong only for this static. #942 fixes the place as the static's declaration.
- **`, at <file>:<line>:<column>` in the message for the component's own module too.** The host already prints that file, and Vite's overlay would show a frame with the numbers of another text beside it.
- **The loader's own map for the component's module,** which reads the file, expands it and lowers it again. It gives the text that the flattener got only for one order of the plugins, and never after a plugin that it doesn't know.
- **Decoding the map by hand or with a package.** Node's `SourceMap`, from `node:module`, reads it, and the plugin runs only in Node.
- **Only this error through the map,** and the others as before. Two rules for one module's positions need more code than one, and the second gives the wrong place.
- **The source read from the disk when the map has no copy of it.** The place is in the text that the host loaded, and a plugin can load another text than the disk has. The frame would then show unrelated code, which is the fault itself.
- **No frame when the map has no copy of the source.** Vite then makes one itself, from the file at the line and column of the flattener's text, before it maps them back.
- **The base's name in the message beside the declaring class's.** The place already leads to the class, and the component's file, which the host prints, has the composition.

**Not changed: where a trait's refused static is in built JavaScript.** It is at the field in the `.js`, which a trait always has, because the flattener links the field's value from there.

## The properties and their witnesses

The contract is #942's body. Each row reads the code `static-kind`, the message and the position. _Both hosts_ are a rolldown build and Vite's dev server.

| Row | Property | Witness |
| --- | --- | --- |
| 1 | `RD-157` property 9, the component's module | The base is in the component's module, with a refused type and with a refused value, in both hosts. The static is in a module that nothing changed, after an `@attribute` accessor alone, after a call macro alone, and after both. A build's error has the static's offset, line and column in the file as written, and its printed text has the file with the line and column, and the static's line. The dev server's has the line and column, and its code frame shows the line under its number in the file. The message has no `, at …`. The plugin's own suite has the accessor and the `load` stage, and `@ydinjs/macros`'s has the macro alone and with an accessor, in both orders of the plugins |
| 2 | `RD-157` property 9, another module | The base is in another module, after a call macro whose expansion adds lines, and after an `@attribute` accessor on the static's line. With a refused type and with a refused value, in both hosts, the message ends with the static's file, line and column as written. The error has no position. In the plugin's own suite the row has the accessor alone, because the package doesn't depend on `@ydinjs/macros`; `@ydinjs/macros`'s suite has both |
| 3 | #942 property 1 | `Base extends Root`, each in a module of its own, and `Root` declares the static. With a refused type and with a refused value, in both hosts, the message says `Root.names` and names the place in `Root`'s file. A base that the component imports under another name is named as its module names it |
| 4 | #942 property 3 | The base is in built JavaScript. A refused type is at the static in the `.d.ts`, when the class has the field and when it doesn't. A refused value is at the field in the `.js`, when the class has no `.d.ts` and when its `.d.ts` declares the static with no type |
| 5 | The two errors at the composition | A chain that can't be read, and a kind that differs from the trait's, each have the composition's offset, and no `, at …` when the base is in another module. Each names the base, also when the class that can't be read is a superclass of it, in a third module |
| 6 | #942 property 2 | `trait-flattener-plugin.md` says it, by reading |
| 7 | Design item 5, for the other diagnostics of the component's module | After an accessor in that module, a refused member of a trait, a refused `@attribute` and the conflict warning are each at their place in the file as written, in a build. After a plugin that changes the text and gives no map, the error has the file and no position |
| 8 | Design item 5, after a plugin whose map has another form | On the dev server, after one and after two plugins whose maps have no text, and with an accessor on the static's line: the line and column are the static's as written, and the frame marks the static under that line's number. In both hosts, after a map with two sources: a static in the module's own source is at its place there, and a static in the other source has that source's file, line and frame, in a build with no position in the module |

**Mutations,** each of which fails a row:

- the refusal without the offset (rows 1 to 4), and without the file (rows 2 to 4);
- the refusal with the component's module in place of the declaring one (rows 2 to 4);
- the message with `compose`'s argument (row 3);
- a refused type at the `.js` field (row 4);
- the place without the map through the lowering, and without the map through the expansion (row 2);
- in the component's module, the place without the host's map, and a build's error without the line and column (rows 1 and 7), and the dev server's error without the frame (row 1);
- the file of a refused value as the `.d.ts` when there is one (row 4);
- the message of an unreadable chain with the class where the reading stops (row 5);
- no frame from the plugin when the map has no text, that frame under the line's number in the flattener's text, and a build's position in the module for a place in another source (row 8).

## The work

1. `packages/vite-traits-plugin`: the design's items 1 to 3 and 5, the removal of the code that moved a position back through the `load` stage, and the internal comments that say that only an error about a trait names another module.
2. The rows, in that package's node suite and in `packages/macros`'s. No production code of `@ydinjs/macros` changes.
3. [`trait-flattener-plugin.md`](../../.agents/docs/trait-flattener-plugin.md): _The doc in the declarations_, _Diagnostics_, _Plugin architecture_, _Verification_ and the change record. **The text goes in this unit's pull request.** [`agent-workflow.md`](../../.agents/docs/agent-workflow.md#one-branch-and-one-pull-request-per-unit) gives a change to project documentation a pull request of its own, and keeps with a feature the documentation that its implementation owes. #942 property 2 makes this text part of the repair, and the pull request closes #942. #933 changed the same section in the same way. The owner merges the pull request, because it changes a file under `.agents/docs/`.
4. A check that the change is only of errors: the built `@ydinjs/core` and `@ydinjs/material-x` are byte-identical to those of `6a73c437c`.

**Not in this unit:** a base whose module a plugin loads and the disk doesn't have, which #942 lists as not read.

## The amendment after the feature proof

**The findings,** of the [feature proof](../reviews/base-static-place-1/feature-proof-claude.md) at `4e7c1928b`:

- **`reviewer-1`:** the flattener's text of the component's module differs from the file once a lowering or an expansion has changed it, and design item 3 gave the host the offset in that text. The unit gave a wrong position to an error that had none.
- **`reviewer-2`:** rolldown prints a line only from a `loc`, and the error had only an offset. #942's first paragraph promises the line and column, and row 1 read the offset.
- **`reviewer-3`:** no row read a refused value beside a `.d.ts` that declares the static, nor an unreadable class that isn't the base itself.

**Why the property isn't narrowed.** #942 says that the place is the static's declaration in the file as written, _also_ in another module, and its first witness is about the component's module. So #942 owes this error its place there, whatever `RD-157` property 9 says of other errors, and this plan doesn't read property 9 for them. The host has what the repair needs: [the reading](checks/combined-map.txt), by [the probe](probes/combined-map.ts.txt), gives the written place after the `load` stage, an accessor and a macro, in both orders of the plugins, in rolldown, in Vite's build and on the dev server, and for a module that only a plugin loads.

**What it costs.** Nothing in a build that succeeds with no warning: the map is read when a diagnostic is reported.

**#942 is amended to revision 2:** its first witness has the accessor and the macro, and what a build prints. Property 3's witness has the `.d.ts` with no type.

**What the plan said before:**

- design item 3, on the component's own module: _"In the component's own module the host gets the offset as the error's position."_ Items 1, 2 and 4 are unchanged, and item 5 is new;
- row 1: _"The build's error has the static's offset. The dev server's has its line and column, and its code frame shows the line. The message has no `, at …`"_, with no accessor and no macro before the static;
- row 4: _"A refused value of a class with no `.d.ts` is at the field in the `.js`"_;
- row 5: nothing on a superclass that can't be read. Row 7 and the last three mutations are new.

## The amendment after the recheck

**The findings,** of the [recheck](../reviews/base-static-place-1/feature-proof-recheck-claude.md) at `475123482`:

- **`reviewer-4`:** on the dev server, after a plugin whose map has no copy of the text, the frame showed unrelated code or nothing. The plugin gave no frame, and Vite made a wrong one. The first amendment caused it: before, the error had an offset in the flattener's text, and Vite's frame marked the static under another line number.
- **`reviewer-5`:** when a map puts the static in another source, a build printed the module's file with that source's line. Item 5 said nothing of another source.
- **`reviewer-6`:** row 1 named a macro alone, and its rows had a macro only together with an accessor.

**What the hosts give,** by [the probe](probes/map-sources.ts.txt) and [its reading](checks/map-sources.txt): rolldown gives a map of one source the module's id and its text, whatever the map says. So in a build only a map of several sources can put a place in another one. Vite's dev server keeps the names of the map and the lack of a text.

**No property is narrowed, and #942 stays at revision 2.** Its first witness says that the dev server shows the static's line, and that now holds for a map without text too.

**What the plan said before:**

- item 5, on the dev server: _"the frame of the file as written"_, with nothing on a map without the text or on another source;
- row 1: _"after an `@attribute` accessor, a call macro and both"_, and of `@ydinjs/macros`'s suite _"has the macro, in both orders of the plugins"_.

**Not decided here:** what a diagnostic has after a plugin that gives no map. Another architect session rules on it, so item 5's sentence and row 7's case on it stay as they were.
