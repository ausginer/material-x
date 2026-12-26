# Feature proof of the rows for a built package's types (#1107, #1032, #1072)

**Verdict at `0dec1ba29`: accepted, and no finding is open.** `reviewer-1`, `reviewer-2` and `reviewer-3` are repaired, and every witness of #1107 r2, #1032 r4 and #1072 r2 holds. Nothing is proposed for merging before `verify` passes on this head. Its `windows` job has passed, and `static`, the browser jobs, `docs` and `measurements` still ran when this was written.

## Recheck of the rows for the three findings at `0dec1ba29`

**Scope:** what changed since `878b8c392`, which is 11 rows, a comment and the report. The source doesn't change. The contract is #1107 r2, #1032 r4 and #1072 r2, with `repo:RD-26` property 5 at `3b12349b3`. The [readings](checks/recheck-0dec1ba29.txt) have every case.

| Finding | The new rows | With its source change alone |
| --- | --- | --- |
| `reviewer-1` (C), #1032, property 1 | **Repaired.** 3: a `require` entry with `types` first | The 3 fail with `static-kind`, at `types/bad.d.ts`, and no other row |
| `reviewer-2` (C), #1072, property 1 | **Repaired.** 6: the linked package with `types` after `default`, as an array and as a tuple | The 6 fail, and no other row. The array fails with `static-kind`, and the tuple builds |
| `reviewer-3` (C), #1107, property 2 | **Repaired.** 2: a trait that composes another one through `List`, bundled and external | The 2 fail with `trait-list`, and no other row |

- **The contracts' other changes** still fail their own rows and no others: 4 for a listed trait's import, 6 for `CONDITIONS`, 6 for a pattern, and now 12 for a manifest with no name, in both orders. The report's table of witnesses is right in each line.
- **The rows for a linked package were rewritten** as one table of two orders. The order that was there builds the same package and expects the same result as before.
- **With the prototype of #1033 for a base class,** all 959 rows pass. With the three new changes and the one of `packageIn`, the same rows fail as without it.
- **The comment on `unbundle` and the report's reason** now say what was read: the file appears with `chained` among the entries.

### The form of the alias

**The contract doesn't ask for more than `List`.** Property 2 of #1107 asks for a row about the import of a trait list alias, and its witness is one trait that composes another through a list alias that is declared beside it. The row builds that.

`[...List]` reaches the same code. `expandList` goes into the spread and then finds the alias with the same call of `resolveAlias`. At `878b8c392`, whose source is the same, both forms failed with this change (`V7` in the [first readings](checks/readings.txt)). A row for the spread would fail together with this one, so it would guard nothing more today.

### Verification of the recheck

- **Rows:** the plugin's 959 rows pass on Linux, and on Windows in the job `windows` of run 51829015364, which merges this head into `main` at `55eec77f5`. `main` has one commit more than `3b12349b3` there, and it changes neither the plugin nor `repo:RD-26`.
- **Checks:** format, lint and typecheck of the changed files pass, and so does the format of the report.
- **Mutations:** 9, each alone, on all the rows, and four of them again with the prototype. Seven are those of the report, and they agree with it. `V4` fails the 3 rows of the `node` form. `V5`, a manifest with no name that counts in `types-resolver.ts` alone, still fails no row, and it changed no result of a package that was built with it. None is read from the record alone, and none has a run in three engines, because every row runs in Node.
- **Baselines:** the unit changes no visual row and has no proposal.
- **Not covered:** `verify`'s jobs that still ran, Vite's dev server, and a trait in place of the base for #1032 and #1072.

## The first reading, at `878b8c392`

**Verdict at `878b8c392`: accepted, with three findings of tier C for the architect.** Every witness of the three contracts holds, and the rows keep passing with a prototype of a part of #1033. The findings are about the contracts: in three places a fault that the properties are about still fails no row, because the witnesses don't reach it. Nothing is proposed for merging before `verify` passes on this head. Its `static` and `windows` jobs have passed, and its browser jobs still ran when this was written.

**Contract:** #1107 r1, #1032 r3 and #1072 r1, with `repo:RD-26` property 5 at `3b12349b3`. **Read at** `878b8c392`, against `3b12349b3`. The [readings](checks/readings.txt) have every case.

### The properties

| Property | Reading |
| --- | --- |
| #1107, 1: the import of a listed trait starts at the declaration file | **Holds.** With the import started at the module, the 4 rows fail: the chain with `trait-list` at `Over`, and the tuple builds. |
| #1032, 1: a condition that TypeScript doesn't match doesn't count | **Holds for the witness.** With every condition counted, the 6 rows fail with `static-kind`, at `types/bad.d.ts` and `types/node.d.ts`. With only `require` or only `node` added, the 3 rows of that form fail. `reviewer-1` is a place that they don't reach. |
| #1032, 2: a pattern doesn't count for a subpath that is named in full | **Holds.** Without the check, the 6 rows fail: the array at `types/wide/index.d.ts`, and the tuple builds. |
| #1072, 1: a `package.json` with no name isn't a package's | **Holds for the witness.** With such a file counted, the 6 rows fail: the array with `static-kind`, and the tuple builds. `reviewer-2` is a place that they don't reach. |

Each of the four changes fails the rows of its property and no other, as the report says. The source doesn't change. The diff has two test files and the report.

### The fixture that `tsdown` now builds with `unbundle`

**The older rows lose nothing.** `traits`, `composed` and `requiring`, each with its `.js` and its `.d.ts`, are the same byte for byte as the ones that `main`'s fixture builds, for each of the three list forms. The fixture only gains `chained`.

**The option is needed.** Without it and with `chained`, `tsdown` writes `traits-BMD6T-wb.d.ts`, as the report says, and `composed.d.ts` imports `Described` from there.

**The reason in the comment and in the report is a little wide.** They say that declarations which two modules use go to such a file. On `main`, `traits` declares `Described` and `composed` uses it, and there is no such file. It appears when `chained` is an entry too. This isn't a finding.

**For #1033:** this fixture no longer writes such a file on its own, so the witnesses of its property 3 that `tsdown` builds need a build without `unbundle`.

### Whether the rows hold the properties, and not today's code

**They do for what they build.** The rows name no function of the plugin. They read the built component, or the code and the text of the error and, for a base, the file that has it.

- **With a [prototype](checks/re-exported-base.patch.txt) of #1033 for a base class,** all 948 rows pass. The prototype follows a class through re-exports and imports of declarations, and takes a static's kind from its value when no declaration is found. It refuses a tuple that `index.d.ts` re-exports in each of three forms, where the head builds it.
- **With the prototype and each of the four changes,** the same rows fail as without it.
- **With the same fault in another place,** the rows still fail when no relative import is followed from a declaration file, and when the resolver of types matches `node`. They don't fail in the three places below.

The prototype doesn't change how a trait or a list alias is found, so #1033's properties for those weren't read with it.

### Findings

All three are gaps that `main` has too, and the plugin reads each package right today. Each was read with an own [probe](probes/other-forms.test.ts.txt). They are for the architect, who decides whether the contracts widen, and in which unit. #1033 changes this code, so its unit gains from having them first.

#### reviewer-1 (C): no row fails when the resolver of types matches `require`

- **Contract.** #1032, property 1: a row fails when a condition that TypeScript doesn't match for an `import` counts.
- **Current behavior.** The conditions are in two places: `CONDITIONS` in `declarations.ts`, and `conditionNames` in `types-resolver.ts`, which is asked first. With `require` added to the second, all 948 rows pass. The witness has `default` before `types` in its `require` entry, and the resolver finds no declarations there.
- **Why it is a problem.** The usual entry has `types` first: `{ "require": { "types": …, "default": … }, … }`. With the change, a component of such a package gets the kind from the declarations for `require`. A valid array is refused, and a tuple builds with no message, in `rolldown`, `tsdown` and Vite's build.
- **Required property.** A row fails when a `require` entry with `types` first gives the declarations.

#### reviewer-2 (C): no row fails when a `package.json` with no name counts only in the search of `exports`

- **Contract.** #1072, property 1: a row fails when a `package.json` with no name counts as a package's, outside `node_modules`.
- **Current behavior.** Two places ask for a module's package: the resolver of types, and `declarationFile`, which searches `exports`. Today one function serves both. The witness has `types` before `default`, which the resolver finds, so its rows don't reach the second. When only the second counts such a file, all 948 rows pass.
- **Why it is a problem.** A linked package with `types` after `default` then gives the wrong result in the three builds: the array is refused, and the tuple builds with no message. #1072's evidence says that both orders were read, and its witness has only one.
- **Required property.** A row fails for the linked package with `types` after `default` too.

#### reviewer-3 (C): no row fails when the import of a list alias starts at the module

- **Contract.** #1107 covers the import of a listed trait. The import of a list alias has a start of its own, `importer: scope.file` in `resolveAlias`, and the contract doesn't name it.
- **Current behavior.** With `scope.moduleId` in its place, all 948 rows pass.
- **Why it is a problem.** It is #1107's gap in the function that #1033 names as a cause and changes. When `Over` composes `List` or `[...List]`, and only the manifest's `types` field gives the declarations, the build then fails, bundled and external. It fails with an error, so no trait is lost silently.
- **Required property.** A row fails when the import of a trait list alias that a declaration file names starts at that file's module.

### Verification

- **Rows:** the plugin's 948 rows pass on Linux, and on Windows in the job `windows` of run 51825890090, which merges this head into `3b12349b3`. The rows that link a package are among them.
- **Checks:** format, lint and typecheck of the changed files pass, and so does the format of the report.
- **Mutations:** 16, each alone, on all the rows. The implementer's four are among them and agree. Five fail no row. Three are the findings. The other two, `V5` and `V12` in the readings, change no result of the packages that were built with them: `V5` with the probe's packages, and `V12` with the plugin's rows. None is read from the record alone. None has a run in three engines, because every row runs in Node.
- **Baselines:** the unit changes no visual row and has no proposal.
- **Not covered:** `verify`'s jobs `chromium`, `firefox`, `webkit` and `measurements` on this head, Vite's dev server, and a trait in place of the base for #1032 and #1072. The probes and mutations ran on Linux only.
