# Plan: an error about a base's static names its place (#942)

**Decided 2026-12-22 by the architect,** on the coordinator's task for #942, from `origin/main` at `6a73c437c`. The contract is #942, at revision 6, with [`RD-157`](../decisions/RD-157.md) property 9, whose last item puts a diagnostic at the place in the file as written. This plan states the design, the readings and the work. It mints no decision: property 9 already requires the place, and #942 states what no decision states.

**Amended 2026-12-22 by the architect,** on the [feature proof](../reviews/base-static-place-1/feature-proof-claude.md) at `4e7c1928b`, which didn't accept the unit. It found that design item 3 gives an error in the component's own module the offset in another text, and that a build prints no line for it. #942 owes both in every module, so the design changes and no property is narrowed. [The amendment](#the-amendment-after-the-feature-proof) has the reasons and what the plan said. Design items 3 and 5, rows 1, 4, 5 and 7, their mutations and work items 1 and 3 are changed or new.

**Amended again 2026-12-22 by the architect,** on the [recheck](../reviews/base-static-place-1/feature-proof-recheck-claude.md) at `475123482`. Item 5 assumed that a host's map always has the text, and that a place is always in the module's own source. Neither holds. #942 r3 also rules on a plugin that gives no map. Item 5, rows 1, 7 and 8, the mutations and work item 3 are changed or new. [The second amendment](#the-amendment-after-the-recheck) has the reasons.

**Amended a third time 2026-12-22 by the architect,** on the [second recheck](../reviews/base-static-place-1/feature-proof-recheck-2-claude.md) at `859666eed`. Item 5 assumed what a host's map has, form by form, and each assumption that failed ended the report with an error of the plugin's own. Item 5 now starts from what the report owes and lists what the host was read to give. Item 5, row 9, the mutations and work item 3 are changed or new. [The third amendment](#the-amendment-after-the-second-recheck) has the reasons.

**Amended a fourth time 2026-12-22 by the architect,** on the [third recheck](../reviews/base-static-place-1/feature-proof-recheck-3-claude.md) at `e7b27a307` and its discussion, in which the author and the reviewer agreed on one rule for a build's position. #942 r6 has it in property 5. Item 5's table and its paragraph on names are now that rule. Item 5, rows 8 and 9, the mutations and work item 3 are changed, and the third amendment no longer says that a `transform`'s map of another file is right. [The fourth amendment](#the-amendment-after-the-third-recheck) has the reasons.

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
5. **In the component's own module, the host's source map of the module up to the flattener gives the place.** It covers every plugin that changed the text before: the lowering, the macros in either order, the `load` stage and a plugin that the flattener doesn't know.
   - **On Vite's dev server,** the error has only its offset in the text that the flattener got. Vite makes the line and column from it, maps them back, and makes the frame from that same text. So the frame marks the code that the error is about, whatever map a plugin gave. Its line numbers are those of the changed text.
   - **In a build,** the plugin reads the map itself, with `getCombinedSourcemap()`. **The error has its offset, line, column and frame, all of the source as written, when the map names the module by its id, with a query or without one, and has a text for it with that place. In every other case it has its message and the module's file, and no position** (#942 property 5). Rolldown prints the file with the line and column, and the frame. It prints none of them from an offset alone.
   - **The other cases of a build** are a map with no text for the module, a text that doesn't have that line or has it shorter than the column, a source with no name, a place in another source, which the message doesn't name, and a plugin that gave no map. They also include a map that names the module otherwise than by its id once rolldown has read it. Rolldown gives the only source of a `transform`'s map the module's id, and makes an absolute path of each name of a `load`'s map, which is the id for a relative name, also under a `sourceRoot`. It keeps the names of a `transform`'s map of several sources. So a relative name, a `file:` URL or a `sourceRoot` there gives no position, and neither does a `file:` URL in a `load`'s map.
   - **In a build, the map only adds a position to the report.** Whatever map an earlier plugin gave, the user gets the message with the module's file, and a warning doesn't fail the build. The plugin relies on nothing in the map that it doesn't check. Rolldown's type declares a text for each source, and a map can have `null` for one, or no list of texts.
   - **When the only source of a `transform`'s map is another file,** the map is wrong, because a `transform` gets the module's text and its map is from that text. Rolldown gives that source the module's id, and the module's text when the map has none, so the plugin can't see it. A build then prints that file's line and column after the module's file. #942 property 5 accepts this limit and says what the frame is of.
   - **Every diagnostic of the module takes this path,** the warning included, because they share the code that reports them. It replaces the code that moved a position back through the `load` stage alone.

**Why the `.d.ts` for a refused type.** The message says _"is declared as a tuple"_, and only the declaration file has that declaration. The `.js` can lack the field altogether, so a rule that uses it leaves an error with no place.

**Rejected:**

- **The field in the `.js`, and the `.d.ts` only when the class has no such field.** It has two places for one fault, by how the package was built, and the first of them is a line where the author sees no type.
- **The type's own place, such as an alias's declaration in a third module.** The alias can be right where it is and wrong only for this static. #942 fixes the place as the static's declaration.
- **`, at <file>:<line>:<column>` in the message for the component's own module too.** The host already prints that file, and Vite's overlay would show a frame with the numbers of another text beside it.
- **The loader's own map for the component's module,** which reads the file, expands it and lowers it again. It gives the text that the flattener got only for one order of the plugins, and never after a plugin that it doesn't know.
- **Decoding the map by hand or with a package.** Node's `SourceMap`, from `node:module`, reads it, and the plugin runs only in Node.
- **Only this error through the map,** and the others as before. Two rules for one module's positions need more code than one, and the second gives the wrong place.
- **A `catch` around the reading of the map.** It would hide a defect of the plugin's own as a missing position, and no row could read it: rolldown refuses a map with malformed mappings itself, before the flattener runs, and item 5's rule answers each form that it lets through.
- **An answer for each form of a map,** with a source's name read as a path or a URL, as this plan had before its fourth amendment. It gives a position, or another file's name, after maps that no known plugin gives for a module that the flattener reads. Its code took the module for another file when the module's id isn't a path on the disk.
- **On the dev server, a frame of the source as written.** It has the file's line numbers. But the map must have the text and be right, and nothing in the text says reliably that a plugin gave no map. The frame then marks unrelated code, which #942 property 4 forbids.
- **The base's name in the message beside the declaring class's.** The place already leads to the class, and the component's file, which the host prints, has the composition.

**Not changed: where a trait's refused static is in built JavaScript.** It is at the field in the `.js`, which a trait always has, because the flattener links the field's value from there.

## The properties and their witnesses

The contract is #942's body. Each row reads the code `static-kind`, the message and the position. _Both hosts_ are a rolldown build and Vite's dev server.

| Row | Property | Witness |
| --- | --- | --- |
| 1 | `RD-157` property 9, the component's module | The base is in the component's module, with a refused type and with a refused value, in both hosts. The static is in a module that nothing changed, after an `@attribute` accessor alone, after a call macro alone, and after both. A build's error has the static's offset, line and column in the file as written, and its printed text has the file with the line and column, and the static's line. The dev server's has the line and column, and its code frame marks the static. The message has no `, at …`. The plugin's own suite has the accessor and the `load` stage, and `@ydinjs/macros`'s has the macro alone and with an accessor, in both orders of the plugins |
| 2 | `RD-157` property 9, another module | The base is in another module, after a call macro whose expansion adds lines, and after an `@attribute` accessor on the static's line. With a refused type and with a refused value, in both hosts, the message ends with the static's file, line and column as written. The error has no position. In the plugin's own suite the row has the accessor alone, because the package doesn't depend on `@ydinjs/macros`; `@ydinjs/macros`'s suite has both |
| 3 | #942 property 1 | `Base extends Root`, each in a module of its own, and `Root` declares the static. With a refused type and with a refused value, in both hosts, the message says `Root.names` and names the place in `Root`'s file. A base that the component imports under another name is named as its module names it |
| 4 | #942 property 3 | The base is in built JavaScript. A refused type is at the static in the `.d.ts`, when the class has the field and when it doesn't. A refused value is at the field in the `.js`, when the class has no `.d.ts` and when its `.d.ts` declares the static with no type |
| 5 | The two errors at the composition | A chain that can't be read, and a kind that differs from the trait's, each have the composition's offset, and no `, at …` when the base is in another module. Each names the base, also when the class that can't be read is a superclass of it, in a third module |
| 6 | #942 property 2 | `trait-flattener-plugin.md` says it, by reading |
| 7 | Design item 5, for the other diagnostics of the component's module | After an accessor in that module, a refused member of a trait, a refused `@attribute` and the conflict warning are each at their place in the file as written, in a build. After a plugin that adds lines and gives no map, the error has the file and no position (#942 property 5) |
| 8 | #942 property 4, and design item 5 on another source | On the dev server, after a plugin that adds lines before the static, once with a map that has no text, once with no map and once with `map: null`, and after two plugins whose maps have no text: the frame marks the static. With a map, the line and column are the static's as written. After a map with two sources that has their texts, a static in the module's own source is at its place there, in both hosts. On the dev server, a static in the other source has that source's file and line, with its text in the map and without it |
| 9 | #942 property 5, its first item | In a build, the error has its offset, line, column and frame in a module whose id is `\0virtual:consumer.ts`, with no other plugin that gives a map, and in Vite's build in a module imported with a query. The error and the conflict warning, each after a map of two sources whose text for the module is `null`, after a `load`'s map with no texts, after a map whose text lacks the line, after one whose line is too short, and after a map of two sources that puts the place in the other one, with that source's text: each has its message and the module's file and no position, the message names no other file, and the build with the warning succeeds |

**Mutations,** each of which fails a row:

- the refusal without the offset (rows 1 to 4), and without the file (rows 2 to 4);
- the refusal with the component's module in place of the declaring one (rows 2 to 4);
- the message with `compose`'s argument (row 3);
- a refused type at the `.js` field (row 4);
- the place without the map through the lowering, and without the map through the expansion (row 2);
- in the component's module, the place without the host's map, and a build's error without the line and column (rows 1 and 7), and the dev server's error with a line and column and a frame of its own in place of the offset (row 8);
- the file of a refused value as the `.d.ts` when there is one (row 4);
- the message of an unreadable chain with the class where the reading stops (row 5);
- a build's place in another source put at the module, and the first source's text taken for the module's (rows 8 and 9);
- `null` taken as a text, a map's list of texts taken as always there, and the line and the column taken as always in the text (row 9);
- the source's name compared with its query, and the module's id made a path before the comparison (row 9).

## The work

1. `packages/vite-traits-plugin`: the design's items 1 to 3 and 5, the removal of the code that moved a position back through the `load` stage, and the internal comments that say that only an error about a trait names another module.
2. The rows, in that package's node suite and in `packages/macros`'s. No production code of `@ydinjs/macros` changes.
3. [`trait-flattener-plugin.md`](../../.agents/docs/trait-flattener-plugin.md): _The doc in the declarations_, _Diagnostics_, _Plugin architecture_, _Verification_ and the change record. _Diagnostics_ also says what #942 property 5 lists, with item 5's rule for a build. **The text goes in this unit's pull request.** [`agent-workflow.md`](../../.agents/docs/agent-workflow.md#one-branch-and-one-pull-request-per-unit) gives a change to project documentation a pull request of its own, and keeps with a feature the documentation that its implementation owes. #942 property 2 makes this text part of the repair, and the pull request closes #942. #933 changed the same section in the same way. The owner merges the pull request, because it changes a file under `.agents/docs/`.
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

- **`reviewer-4`:** on the dev server, after a plugin whose map has no copy of the text, the frame showed unrelated code or nothing. The first amendment caused it: it gave Vite a line and column with a frame of the source as written, and no frame without the text. Before, the error had an offset in the flattener's text, and Vite's frame marked the static.
- **`reviewer-5`:** when a map puts the static in another source, a build printed the module's file with that source's line. Item 5 said nothing of another source.
- **`reviewer-6`:** row 1 named a macro alone, and its rows had a macro only together with an accessor.

**What the hosts give,** by [the probe](probes/map-sources.ts.txt) and [its reading](checks/map-sources.txt): rolldown gives the map of a `transform` with one source the module's id, and the module's text when the map has none. For a `load` it keeps the source's name. When a map of several sources has no text, rolldown puts the module's text under the first source that it uses, whichever that is. So the text of another source can't be trusted, and an error there has no frame. Vite's dev server keeps the names of the map and the lack of a text.

**#942 is at revision 3,** by another architect's ruling. Its property 4 requires that the dev server's frame marks the code with any map, and lets the frame have the line numbers of the changed text. Its property 5 accepts the wrong or missing line after a plugin that gives no map, and lists what the document says of it. This plan follows both and narrows nothing.

**What the dev server's frame loses:** the line numbers of the file as written, which it had at `475123482`. The line and column beside it are still as written.

**What the plan said before:**

- item 5, on the dev server: _"the error has the line and column in the text that the flattener got, which Vite maps back itself, and the frame of the file as written. It has no offset, because Vite reads one as an offset in the flattener's text"_, with nothing on a map without the text or on another source;
- row 1: _"its code frame shows the line under its number in the file"_, _"after an `@attribute` accessor, a call macro and both"_, and of `@ydinjs/macros`'s suite _"has the macro, in both orders of the plugins"_.

**Between the two:** `abb9adbed` had the dev server's frame as one line of the flattener's text under its written number. #942 r3 came before any code of it was committed, and the offset alone needs less. `6e61a7bfa` gave a build's error in another source that source's frame when the map had a text for each source. A row failed on it: rolldown drops a source that the map doesn't use, and keeps the module's text under the other one.

## The amendment after the second recheck

**The findings,** of the [second recheck](../reviews/base-static-place-1/feature-proof-recheck-2-claude.md) at `859666eed`:

- **`reviewer-7`:** after two forms of a valid map, a build ended with a `TypeError` of the plugin in place of its report, and a build with only the conflict warning failed.
- **`reviewer-8`:** Vite's build took a module imported with a query for another source, so it printed no line and no frame.
- **`reviewer-9`:** this plan said that rolldown gives every map of one source the module's id, which is false for a `load`, and had no case for a map whose only source is another file.

**The cause they share,** also with `reviewer-4` and `reviewer-5`: item 5 listed the forms of a map that someone had met, and the code took every other form as regular. Rolldown's types say the same, a `string` for each source, and they are wrong. So this amendment read the forms first: [the probe](probes/map-forms.ts.txt) gives 27 valid and 11 wrong maps, from a `transform` and from a `load`, to an error and to the warning, in a build and on the dev server. [Its reading](checks/map-forms.txt) at `859666eed` has these results:

- **More forms end the report than the two of `reviewer-7`.** After a `load`, a map with no texts keeps none, so the host's map has no list of texts at all. This is an ordinary map of one source. A text that is too short does the same, which the report named as a limit.
- **More names are taken for another file than a query.** A `file:` URL gives a path that doesn't exist, a `sourceRoot` is ignored, and a source with no name gives the module's directory as the file.
- **Rolldown refuses malformed mappings itself:** no VLQ, a source that isn't in the list, a negative line or column. The build fails with that plugin's name, before the flattener reads anything. So the texts, the names and whether the text has the place are all that a report depends on.
- **The dev server reports in every valid form that Vite accepts,** because the flattener reads no map there. A map with `sections` fails in Vite itself, also at `6a73c437c`.

**What stays as the host gives it,** and no reading of the map can change:

- After a `transform` whose map has another file as its only source, a build prints a place of that file under the module's name (item 5).
- A line with no mapping takes the nearest mapping before it. An expansion that writes several lines has one at its start, so its later lines need this. After a map that has only the first line, a build prints line 1.
- After a `load`, rolldown makes a path of a source's `file:` URL before the flattener reads it.

The second and the third follow from #942 property 5, whose first sentence says that the line and column are as written only as far as the maps give them. The first is a wrong map: a `transform`'s map is from the module's text. #942 property 5 accepts what a build prints then, by the ruling of its amendment 4.

**What the plan said before:**

- item 5: _"When a build's map has no text for the module's own source, the error has the line and column, and no offset and no frame"_ and _"When a build's map has nothing for the place, because a plugin gave no map, the error has the file and no position"_, with nothing on a text that lacks the place, on a source's name or on a `transform`'s only source;
- the second amendment: _"rolldown gives a map of one source the module's id and its text, whatever the map says. So in a build only a map of several sources can put a place in another one."_

## The amendment after the third recheck

**The finding,** of the [third recheck](../reviews/base-static-place-1/feature-proof-recheck-3-claude.md) at `e7b27a307`: **`reviewer-10`,** a build took the module itself for another file when its id isn't a path on the disk, such as `\0virtual:consumer.ts`. The message then named a file that doesn't exist, and the build printed no line. The third amendment caused it: item 5 made a path of the source's name and compared it with the id as it is.

**Why one rule, and not one more form.** The code for a `file:` URL, a `sourceRoot` and a relative name served maps that no known plugin gives for a module that the flattener reads, and it broke a module that needs no map of a plugin at all. Each repair so far added forms, and each brought the next finding. The rule asks one question, whether the host's map has this module's text with this place, and needs no other name.

**What it gives up,** in a build: the line after a map with no text for the module, the position after a `transform`'s map of several sources that names the module by a relative path, a `file:` URL or a name under a `sourceRoot`, and the name of another source. The discussion and #942's amendment 5 don't name the relative path, which the code's rows showed ([the reading](checks/map-forms.txt) has the names, and [the repair's](checks/recheck-3-repair.txt) has the result). #942 property 5's _"In every other case"_ covers it. A build had none of these at `6a73c437c`. A report with no position is incomplete, and doesn't mislead.

**What the plan said before:**

- item 5: a table with an answer for each form. With no text for the module, _"The line and column, and no offset and no frame"_. For another source, _"The message with that source's place, and no position"_, and _"It has no frame either, as for any other file"_;
- item 5, on names: _"A source is the module's own when its name stands for the module's file. The name may be a path, absolute or relative to the module's directory or to the map's `sourceRoot`, or a `file:` URL, each with a query or without one. Another source is named by its path with no query, or by its URL when the map gives one"_;
- item 5, on a map whose only source is another file: _"For a map from a `load`, rolldown keeps the source's name, and the message names that file"_;
- row 8: in a build, the static's line with no frame when a map of two sources has no text, and the other source's file and line in the message;
- row 9: the line and column after a map with no text, the names by which a map can give the module or another file, and a map whose only source is another file, from both hooks;
- the third amendment: _"The first is another case, because there the plugin's map is right and rolldown renames its source"_, and that the ruling on it was open.
