# The repair of #1024's feature proof: recheck

**Files were read at:** `15eb3eb57`, in slot `l` and in a worktree of its own for the runs. **Diff reviewed:** `3157b554c..15eb3eb57`. It rechecks the three findings of the [feature proof](feature-proof-claude.md).

**Governing records:** #992 r3, #993 r3, #994 r2 and #1002 r2; `repo:RD-26` as `19a7b81ad` leaves it; the implementer's [report](../../trait-keys-1/trait-keys-report.md).

**Verdict: accepted at `15eb3eb57`, with `verify` pending.** `fp-1`, `fp-2` and `fp-3` are repaired, and every witness that the four contracts name holds. Two smaller findings are new. Neither blocks the code, but `fp-4` needs the architect's ruling before the merge, because the merge closes #1002.

| Finding | Tier | On `main` | Claim |
| --- | --- | --- | --- |
| `fp-1` | B | yes | **Repaired** |
| `fp-2` | B | no | **Repaired** |
| `fp-3` | B | yes | **Repaired** |
| `fp-4` | B, for the architect | yes, but for one form | When two entries of `exports` give one `.js`, two rare forms read the declarations of the wrong entry (#1002) |
| `fp-5` | C | no | No row covers which conditions of `exports` count |

## The three repairs

### `fp-1`: a built trait in a shared chunk

**Holds.** The proof's six failing builds succeed with the right value, for a string and for `null`. The package is built by `rolldown`, `tsdown` and Vite, and bundled again by `rolldown` and Vite.

I also read what the new lookup by name could get wrong ([probe](probes/recheck-same-name.ts.txt), [readings](checks/recheck-same-name.txt)):

- **Two traits of one class name in one file or one chunk.** Their constants have the same name, and the bundler renames one. Each component keeps its own trait's values.
- **A trait with four statics,** a string, a number, an array and an object, in a shared chunk.
- **A trait whose module is itself an entry** that other entries share. A consumer can compose it.

Of the 108 builds, 12 failed at `3157b554c` and succeed now, and none went the other way. Composing a trait through an entry that re-exports it from a chunk still fails with `trait-unresolved`, as on `main` and as the report says.

### `fp-2`: `types` after `default`

**Holds.** With `types` after `default`, the component builds and the tuple is refused at the `.d.ts`, in the three builds. I compared 26 forms of a manifest with TypeScript 7.0.2 ([probe](probes/recheck-resolution.ts.txt), [readings](checks/recheck-resolution.txt)). The differences are:

- **`fp-4`'s two forms.**
- **A `.ts` file beside the `.js`,** for a relative import with `types` after `default`. TypeScript reads the `.ts`, and the plugin reads `types`, as on `main`.
- **A `null` before the `types`.** TypeScript stops there and finds no declarations, so a strict project refuses the import. The plugin goes on. `null` targets are #966's.
- **A `.d.ts` that re-exports the class from another file.** The plugin finds the right file and doesn't follow the re-export. A component with an array static builds, and a tuple passes with no message. It is the same with `types` first and on `main`, so it isn't this repair's ([probe](probes/recheck-re-exported-types.ts.txt), [readings](checks/recheck-re-exported-types.txt)).

**The `imports` field of a manifest is right, although its reading changed.** With `types` after `import` in `imports`, `3157b554c` read the types and `15eb3eb57` doesn't. TypeScript doesn't either: it goes on past JavaScript in `exports` and not in `imports`.

### `fp-3`: a static getter that reads `super`

**Holds.** A static getter, method and `accessor` field that read `super`, and a getter with a computed `super['names']`, give `static-kind-mismatch`. A setter gives it too. The message says to write a static field with only the component's own value, and that field merges. A static field that reads `super` stays `class-super-trait-member`. The dev server's overlay shows the new message at the member's line and column.

The change moves a check and removes none, so no component is refused that built before.

## `fp-4`: two entries of `exports` for one JavaScript file

**Contract:** #1002 r2, property 1: _"A `.js` module's declarations are the file that TypeScript finds for the import that reaches it, in every form of the package that TypeScript's `bundler` resolution reads, except a versioned condition"_.

**Observed.** Two entries give the same `.js` with different `types`, and `types` comes after `import` or `default`. The plugin takes the first entry of the manifest in these two forms, and TypeScript takes the other:

- **The package is installed under another name,** as `"alias": "npm:real@1"` does, and the import names the second subpath. The plugin compares the import with the manifest's `name`, and finds no match.
- **Two patterns match,** `"./*"` and then `"./sub/*"`. TypeScript takes the narrower one.

| The order in the entry  | `main` | `3157b554c`   | `15eb3eb57`   |
| ----------------------- | ------ | ------------- | ------------- |
| `types` first           | wrong  | as TypeScript | as TypeScript |
| `import`, then `types`  | wrong  | as TypeScript | **wrong**     |
| `default`, then `types` | wrong  | wrong         | **wrong**     |

"Wrong" means that a component with a valid array static fails with `static-kind`, and that a tuple passes with no message, in the three builds ([probe](probes/recheck-two-entries.ts.txt), [readings](checks/recheck-two-entries.txt)).

**With a relative import, two patterns are read in the manifest's order too, also with `types` first,** as at `3157b554c`. In one such form `main` is right: the narrower entry's `types` has no file, and the `.d.ts` beside the `.js` disagrees with the one that the wider entry names.

**Why it matters, and how much.** The author of the component can't repair the package, as in #1002. But the two entries have to disagree about the kind of one static of one JavaScript file, so I expect no package to meet it. It blocks nothing by its consequence.

**For the architect:** whether property 1 covers the two forms, or they are a limit. As the text stands, property 1, `repo:RD-26` property 5 and section 3 of the document's text name only the versioned condition.

## `fp-5`: no row covers which conditions count

**Observed.** The plugin tries the paths under `types`, `import` and `default` only. With that test removed, so that every condition counts, all 727 rows pass.

**What the test holds.** With `{ "require": { "default": …, "types": A }, "default": …, "types": B }`, TypeScript, `main` and this head read `B`. Without the test the plugin reads `A`. The same holds for `node` ([readings](checks/recheck-mutations.txt)).

**Required property:** a row fails when a condition that TypeScript doesn't match for an import counts.

## Whether a build that worked before changed

**I found none, apart from the one form in `fp-4`.**

- **The built files:** 719 files of `@ydinjs/core` and `@ydinjs/material-x` are byte-identical with the plugin built from `3157b554c` and from `15eb3eb57`, with declarations and source maps. The proof compared `3157b554c` with `main`.
- **The proof's probes, run again:** only the rows of the three findings and the message of `static-kind-mismatch` differ from the readings at `3157b554c` ([readings](checks/recheck-earlier-probes.txt)).
- **In Chromium,** the page of the built application and the dev server give the same values as at `3157b554c`. An installed trait package under Vite's prebundling still fails, which is #988's.

## The document's text

**The [text](../../trait-keys-1/trait-flattener-plugin-text.md) says what the code does, except:**

- **Section 3,** for the two forms of `fp-4`.
- **Section 13,** the row of `types-resolver.ts`, _"The file that TypeScript finds for an import's types"_. Since the repair, that module finds only what rolldown's resolver finds. A `types` after `default` is found in `composition/declarations.ts`. This is tier C.

Sections 5, 10 and 16, which the ruling changed, are right. Each old text occurs once in its document at `ed73d0c24`. In `trait-flattener-plugin.md` it still does on today's `main`.

## Verification

- **Rows, at `15eb3eb57`:** 727 in `vite-traits-plugin`, all passing. I didn't run the rows of `macros` again, because the repair doesn't touch it.
- **Mutations that I ran,** twelve, each with the whole suite ([readings](checks/recheck-mutations.txt)). Eleven are caught:
  - `fp-1`: the constant's declaration isn't read; it isn't exported; its export name isn't read.
  - `fp-2`: the import's subpath doesn't come first; only an entry's first path is tried; a path with no file is taken; the declarations beside a path aren't tried; `import` isn't a condition; `exports` isn't read; the import isn't resolved.
  - `fp-3`: the merged statics are checked after the layers.
  - **Not caught:** every condition counts (`fp-5`).
- **Read from the implementer's record:** `3157b554c`'s source with the new rows, where 76 rows fail.
- **Engines:** the rows run in Node, so no mutation has an engine. The page was read in Chromium alone.
- **CI:** `verify` run 51339916469 on `15eb3eb57` was in progress. `static`, `docs` and `measurements` had passed, and `chromium`, `firefox` and `webkit` were running. Its result is owed before the merge.
- **Baselines:** the unit draws nothing, so no proposal is due.

## Scope

**Read:** the source and test diff of the repair, the probes above, and the records named at the top.

**Not read:** `customConditions`, Windows, the lowest rolldown of the peer range, and the merge with #988, which gets a recheck.
