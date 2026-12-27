# #933, unit 2 of the owner's review: the template includes and #931 r0: feature proof

**Files read at `207d8616b`,** the head of `repo/template-include-1` and of #933, in slot n. The unit's diff is `cd8ac593c..207d8616b`. Written by the reviewer on 2026-12-22, on the coordinator's task. #933 is stacked on #925, whose later changes aren't part of this review.

**Governing records:** [`repo:RD-208`](../../decisions/RD-208.md), and [`RD-136`](../../decisions/RD-136.md), [`RD-137`](../../decisions/RD-137.md) and [`RD-157`](../../decisions/RD-157.md) as amended, the [plan](../../owner-review-2026-12-21/owner-review-plan.md#unit-2-the-includes)'s unit 2, and #931 r0, read with `node .scripts/finding.ts 931 r0`. The implementer's record is [`unit-2.md`](../../owner-review-2026-12-21/unit-2.md).

**Verdict: not accepted at `207d8616b`, because of `reviewer-1`.** #931's repair covers the errors that `normalizeTraitClass` raises. An error about a trait's `@attribute` accessor still gives a place in the component's file, so #931's property 1 isn't met, and the pull request says `Closes #931`. **`RD-208`'s six properties hold,** and I found no defect in the includes. `verify` passed on this head. `reviewer-2` and `reviewer-3` don't block the unit.

| Finding | Tier | Whose |
| --- | --- | --- |
| `reviewer-1`: an error about `@attribute` in another module still has a place in the component's file | B | the implementer, or the architect if he narrows #931 |
| `reviewer-2`: an error about the kind of a base's static names no place. The unit didn't cause it | B | the architect rules on whether it is owed, and registers it if so |
| `reviewer-3`: three row titles name "the template's marker", which no longer exists | C | the implementer |

## Findings

### An error about `@attribute` still has a place in the component's file: `reviewer-1`, tier B

- **Contract.** #931 r0 is about a trait that _"has a member that the build refuses"_ in another file than its component. Its property 1: _"The error gives no place in a module that doesn't hold the refused code."_ `RD-157` property 9's last item: a diagnostic is at the place in the file as written, also when the flattener reports it in a module that it read.
- **Current behavior.** The codes `attribute-accessor` and `attribute-decorator` get the trait's offset with the component's id, as every error about a trait did before the unit. Two examples, each with the trait in `refused.ts`:
  - an accessor without `@attribute`, beside one that has it. On the dev server, the error is at `consumer.ts`, line 9, column 1, with a code frame of a comment;
  - `@attribute(make())`. On the dev server, the error is at `consumer.ts`, line 7, column 28, with a code frame of a comment.
- **In a rolldown build,** the error has the id of `consumer.ts` and the offset in `refused.ts`. It prints `consumer.ts` and no line.
- **The message names neither the trait nor its file:** _"the converter is an identifier or a member expression"_. So the author sees only the component's file. An error that `normalizeTraitClass` raises at least names the trait.
- **Where it comes from.** The flattener's loader lowers `@attribute` in each module that it reads for its code, and that lowering raises these errors without the module's id. So two other readers show it too: `converters(Trait)`, and a component whose base class is in a module with a refused `@attribute`.
- **The unit's own text says otherwise.** [`trait-flattener-plugin.md`](../../../.agents/docs/trait-flattener-plugin.md#diagnostics) now says that an error about a member of a trait in another module names that module's file, line and column.
- **The behavior is the same at `cd8ac593c`.** The unit didn't add it. It is a finding here because the unit claims #931's repair. The issue's _cause_ names only `normalizeTraitClass`, and the implementer followed it. The required property isn't limited to that function.
- **No row reads it.** `trait-place.node.test.ts` has no case with either code.
- **Evidence.** [Readings](checks/unit-2-error-places.txt) and [probe](probes/unit-2-error-places.ts.txt).
- **Required property.** #931's property 1 and its message's place hold for every error that the flattener raises about code in another module, `attribute-accessor` and `attribute-decorator` included.

### An error about the kind of a base's static names no place: `reviewer-2`, tier B

This is the possible finding of the implementer's closing message, and I confirm it.

- **Current behavior.** When a trait has a static and the component's base has the same static with a type or a value that doesn't merge, the error is `static-kind`: _"Base.names is declared as a tuple, which doesn't merge"_, or _"Base.names has a value whose kind can't be read"_. It has the component's id, and no offset, line or code frame. The message names no file. This holds in a build and on the dev server.
- **It is the same when the base is in the component's own module,** where the host could show the line.
- **The message can name the wrong class.** With `names` declared by `Root` in a third module, and `Base extends Root`, the message still says `Base.names`.
- **The third error of the same function has a place:** _"the base's class chain can't be read to find its kind"_ is at the composition in the component.
- **The behavior is the same at `cd8ac593c`.** The unit gave the same two errors a place for a trait's static, and left the base's.
- **What it violates.** It gives no wrong place, so #931's property 1 holds. `RD-157` property 9's last item says that a diagnostic is at the place in the file as written, also in a module that the flattener read. [`trait-flattener-plugin.md`](../../../.agents/docs/trait-flattener-plugin.md#diagnostics) says that every error has a module and a position, except for one about a trait in another module.
- **Evidence.** [Readings](checks/unit-2-error-places.txt).
- **Required property.** The error names the file, line and column of the static whose kind doesn't merge. Whether that is owed, and whether in this unit, is the architect's call. If it outlives the branch, I propose it as a new finding, with no number.

### Three row titles name a marker that no longer exists: `reviewer-3`, tier C

- **Current text.** _"where the template's marker stands"_, in `sortable-list.browser.test.ts` line 3586, `select.browser.test.ts` line 1638 and `text-field.browser.test.ts` line 816.
- **Why it is a problem.** The unit replaced the `<!--#name-->` markers with includes, so a reader finds no marker in the templates. The rows themselves are right.
- **Required property.** The titles name what the template holds now.

## What holds

- **`RD-208` properties 1 to 3, the include.** A nested path resolves against the file that holds it. One file can be included twice, and by two templates. Markup with `$&` or `$1` in it isn't changed. [My probe](checks/unit-2-includes.txt) also reads the dev server with hot updates on, and watch mode: both rebuild after a nested file changes, and both recover after a broken file is repaired. On the dev server, a file that is deleted and written again recovers too.
- **Property 4, the errors.** A missing file, a directory, a cycle of three files, and nine malformed comments each fail the build, and the message names the including file and the path or the comment. The nine include upper case, single quotes, a line break, two paths and `<!--#-->`. `<!-- #include …-->`, with a space before `#`, is an ordinary comment and is dropped, as the property's words and a row say.
- **Property 5, the removal.** No tracked file outside `.plan/` names `definePart`, `withParts` or `parts.js`, except the change record of `trait-flattener-plugin.md`. The mapping of a place stays, and errors use it.
- **Property 6, the built package.** I built both commits again and compared 657 files ([reading](checks/unit-2-built-package.txt)). No entry's `.js` or `.d.ts` differs. 26 templates differ in the comment with the module's id. 30 source maps differ, 29 in `sourcesContent` and `mappings` and one in `sourcesContent` alone. The implementer's record says the same. In core, only `parts.js`, `parts.d.ts` and its map go.
- **#931, for the errors of `normalizeTraitClass`.** Each names the trait's file, line and column, and has no position in the component. I also read it after characters outside the Basic Multilingual Plane on the member's line, and in a file with CRLF line ends.
- **The two things beyond the plan.**
  - **The three errors that now have a position** are at the code that reads the name, or at the static. I saw no wrong place.
  - **A place in text that an edit wrote** is the edit's place in the source. Putting the earlier column arithmetic back fails a row (E below).
- **The decisions' status sentences** name #933, and `RD-136` says that `RD-209` waits for unit 3.

## What a missing include does now

`RD-208` accepts that a class no longer shows its parts. Before, a template without its marker failed the build. Now a class that calls `useRipple` builds without the include, and only the tests can notice. I removed all 26 includes, and the tests notice each one in the three engines. **For `link-tab.tpl.html`, no row fails:** the run fails because of four unhandled errors, from presses in rows about other things. That is enough to stop CI, so it isn't a finding.

## Engines

- **Chromium, locally,** at the head: the files of `core/animations`, `core/polyfills` and the 13 folders of the components whose template or class changed. 100 files, 5507 rows passing and 6 skipped.
- **Node, locally:** `vite-custom-element-assets` 57 rows, `vite-traits-plugin` 291 and `macros` 238, all passing.
- **Firefox and WebKit, from CI:** `verify` [run 50998459751](https://github.com/ausginer/material-x/actions/runs/50998459751), on `207d8616bbc170dca1e2a4256090e60d54ec5825`, passed. Its `firefox` job has 283 files passed and 3 skipped, and its `webkit` job 282 passed and 4 skipped. No file failed in either.

## Mutations

[Output](checks/unit-2-mutations.txt).

**Repeated in the three engines:**

| Id | Mutation | Property | Result |
| --- | --- | --- | --- |
| T | every include removed from the 26 templates | `RD-208` 1 and 2 | caught: 467 rows fail in Chromium, 467 in Firefox and 469 in WebKit, in the same 12 files |
| T2 | the include removed from `link-tab.tpl.html` alone | `RD-208` 2 | the run fails in each engine by unhandled errors, and no row fails |

**Repeated in Node,** because these mechanisms run in the build and not in an engine:

| Id | Mutation | Result |
| --- | --- | --- |
| A | an include is removed and not replaced | 8 rows fail |
| B | an error about another module is reported at the component | 11 rows fail in the plugin, and 12 in `macros` |
| C | no mapping through the lowering of `@attribute` (the implementer's m1) | 4 and 12 rows fail |
| D | no mapping through the macros' expansion (m3) | 12 rows fail in `macros` |
| E | the earlier column arithmetic in `originalPlace` | 1 row fails in the plugin |

**Read from the implementer's record** ([readings](../../owner-review-2026-12-21/checks/unit-2-mutations.txt)), each caught: m2, m4, m5 and m6 of the places, and i1 to i5 of the includes. They ran at `0e7806eb7`, and the source of the two Vite plugins is the same at the head.

## Baselines

No baselines proposal exists for #933, and it has no `record-baselines` label. The built entries are the same byte for byte, so no visual row draws anything different. No inspection is owed, so I launched no `baselines` pass.

## Scope

- **Read:** the source, tests, package files and `.agents/docs` of the diff, and the amended decisions.
- **Not read:** a trait of another package's built JavaScript, or one that a plugin loads and not the disk, which #931 leaves out too. The documentation site and the visual rows, which CI ran. I didn't run lint or typecheck, which CI's `static` job passed.
- **The tests of the parts that went:** `parts.node.test.ts` of material-x also checked that no template holds a part's markup inline. The plan says that these tests go, so nothing checks property 2's _"one source"_ now.
