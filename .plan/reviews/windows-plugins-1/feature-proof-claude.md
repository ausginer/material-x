# Feature proof of the build plugins and the macros on Windows (repo:RD-231, #976, #977, #978, #979, #995)

**Verdict at `a5b9e8799`: `reviewer-2`, `reviewer-3` and `reviewer-4` are repaired, and #995's property 4 is proved for its witnesses.** One finding of tier B is new, `reviewer-5`, a rare case that the same ruling of the architect can settle. #995 owes a sentence on the later component. The unit's acceptance also waits for `verify`.

## Recheck of `reviewer-2` to `reviewer-4` at `a5b9e8799`

**Contract:** #995 r4, property 4, and Step 5 of the [plan](../../windows-plugins-1/windows-plugins-plan.md) at `ba80c0200`. **Scope:** these three findings, the later component, and the built files. It was read on Linux, and no Windows run was started. The [readings](checks/recheck-a5b9e8799.txt) have every case.

| Finding | At `a5b9e8799` |
| --- | --- |
| `reviewer-2` (B), the order of the list | **Repaired.** The trait before the package's list and after it build alike in `tsdown`, `rolldown` and Vite's build, with the import kept and `instanceof` `true`. So does a list of the library's own that names the trait after the package's list. The error no longer says that no specifier of the package gives the module. |
| `reviewer-3` (B), §2 of the text | **Repaired.** The two sentences are gone, and what §2 now says of the order, of a list that the build bundles and of a second package was run and holds. It doesn't mention the later component, as below. |
| `reviewer-4` (C), another installed copy | **Repaired.** The new row fails in the three builds when a candidate is resolved from the trait's module. |

**The built files** of material-x, core, drag and tproc are the same as `main`'s, byte for byte.

**Tests and mutations.** The recipe's 529, 75 and 304 rows pass, and the changed files pass the format, lint and type checks. With the source of `51aad825b`, 9 of the 15 new rows fail. Four mutations were run in Node, both of the implementer's among them, and each fails its rows.

### The later component: the architect owes a sentence

**The behavior is right.** The import gives the very module, the build keeps it, and otherwise the order of two components in a file would decide.

**Property 4 doesn't cover it.** It counts a specifier by which _"the component, or a module whose list it takes"_ imports a trait or a list. A later component is neither. The words can also be read of the component's whole module, but then they claim too much: an import of the trait that no list uses doesn't count, and that build fails.

The sentence has to say which imports of the component's module count. §2 of the text needs the same words, because it names only _"a specifier through which its trait list is read"_. `reviewer-5` belongs to the same ruling.

### New finding

#### reviewer-5 (B): a base's specifier counts only when its component comes first in the file

- **Current behavior.** `exports` gives the trait's module through a pattern alone. One component takes the package's list. Another component of the same file has a base class from that module, imported as `published/by/traits.js`, and a trait with a static. With the base's component first, the file builds. With it second, it fails with `trait-unresolved`.
- **Why it is a problem.** The order of two components in a file decides whether it builds, which is what the repair of `reviewer-2` sets out to end. By property 4's words a base's import doesn't count, so the order that builds departs from the contract. What it builds is right: the import is kept, and `instanceof` is `true`.
- **Evidence.** The [probe](probes/external-own-specifier.ts.txt), the same in the three builds. By reading: the loader records each specifier that it resolves, and a base is resolved while its component is analyzed, after every list is read. A component whose own base comes by that specifier fails too, as property 4 says.
- **Required property.** Whether a base's specifier counts doesn't depend on the order of the components. The architect decides which of the two it is.

## Recheck of `reviewer-1` at `070ea8e92`

**Verdict at `070ea8e92`: `reviewer-1` is repaired, and #995's properties 2 and 4 are proved for their witnesses.** Three findings are new: `reviewer-2` and `reviewer-3` of tier B, and `reviewer-4` of tier C. The architect has to rule on the first, together with a case that #995's property 4 refuses by its words. The unit's acceptance also waits for `verify`. The first reading, at `a41a0324f`, is [below](#the-first-reading-at-a41a0324f).

**Contract:** #995 r3, properties 2 and 4, and Step 4 of the [plan](../../windows-plugins-1/windows-plugins-plan.md). **Scope:** this finding alone, the built files, and §2 and §5 of the [text for `trait-flattener-plugin.md`](../../windows-plugins-1/trait-flattener-plugin-text.md). It was read on Linux, and no Windows run was started. The [readings](checks/recheck-070ea8e92.txt) have every case.

| Asked | At `070ea8e92` |
| --- | --- |
| Property 2 | **Holds.** In `tsdown`, `rolldown` and Vite's library build, the built file imports the trait's module by the package's name, declares no brand of the trait, and `instanceof` is `true`. It holds for each witness, and in the [probe](probes/external-recheck.ts.txt) for five shapes more, such as a package with no `exports` and one with the root alone. |
| Property 4 | **Holds.** A module that `exports` doesn't name, or gives as `null`, fails with `trait-unresolved` in the three builds, and the error names the trait and its file. |
| The built files | **The same as `main`'s,** byte for byte: 659 of material-x, 93 of core, 90 of drag and 47 of tproc. |
| §2 of the text | Right, except for two sentences: `reviewer-3`. |
| §5 of the text | Right. It names the rows that are there. |

**Tests and mutations.** The recipe's 514, 75 and 304 rows pass. Eight mutations were run in Node, because no affected row runs in a browser. Seven fail their rows. The eighth is the one that no row caught in the implementer's [record](../../windows-plugins-1/external-list-repair.md), and it isn't equivalent: `reviewer-4`. Two are read from that record: an external path that is read from disk, and a specifier of the package's own `imports`.

### New findings

#### reviewer-2 (B): the component's own specifier counts only when it is read before the list

- **Current behavior.** `exports` gives the trait's module through the pattern `"./by/*.js"` alone. The component lists the trait as `Described`, imported from `published/by/traits.js`, and spreads the package's list `Again`, which has the same trait. `[typeof Described, ...Again]` builds. `[...Again, typeof Described]` fails with `trait-unresolved`, _"which no specifier of its package that the build leaves external gives"_.
- **Why it is a problem.** The order decides whether a component builds, and the message is untrue, because the component's next import gives the module. On `main` both fail, with another error.
- **Evidence.** The [probe](probes/external-recheck.ts.txt), the same in the three builds. The unit's row has the list in its trait's module, where the list's own import is always read first.
- **Required property.** Whether a component's own specifier counts doesn't depend on the order in which its traits are listed.

#### reviewer-3 (B): §2 of the text says two things that don't always hold

- **_"by the specifier that it uses itself"_** isn't true in `reviewer-2`'s order.
- **_"The trait's module is never copied into the component's build"_** isn't true of a trait that the package's list takes from a second package. When the library doesn't depend on that package, `tsdown`'s default bundles it, and the component isn't an instance of the trait. #1003 allows that second instance when both get the same file, and Step 4 leaves the case to it, so the plugin breaks no property there. But the sentence denies it. On `main` that build fails. It also isn't true of a list that the build bundles, which is the second case below.
- **Required property.** The text states a guarantee only for the traits for which it holds.

#### reviewer-4 (C): no row reads that the specifier gives the same file from the component

- **Current behavior.** The code is right. A library has one copy of `published`, and its dependency `middle` has another. When the library takes a list of `middle` that spreads `published`'s, the build fails with `trait-unresolved`, because the library's `published/traits.js` is another file.
- **Why it is a problem.** Property 4 asks for _"that same file from the component"_, and nothing fails when that is lost. With each candidate resolved from the trait's module, the three builds succeed in this case and import the library's copy in silence. All 41 rows pass with that change. The record says that the host's answer already refuses such a candidate, and here it doesn't.
- **Evidence.** The [probe](probes/external-versions.ts.txt), as committed and with the change ([readings](checks/recheck-070ea8e92.txt)).
- **Required property.** A row fails when a specifier that gives another file from the component is taken.

### The two cases that #995 doesn't name

**The component's own specifier, given only by a pattern: the behavior is right, and it needs the architect.** The component imports that very module by the package's name, the build keeps the import, and `instanceof` is `true`, so property 2 holds. But property 4 lists the ways in which a module can be imported, and says that the build fails otherwise. By those words this build has to fail. The code departs from the contract, so the contract has to change or the code has to. `reviewer-2` belongs to the same ruling.

**A package that is external in part: the error is right as it is, and #995 should say so.** With the list's module external and the trait's not, the import would be bundled, and the component would get a copy in silence. An error is better, and `main` fails too. Property 4's words don't ask for this error, because the trait's path does give the file. No code has to change for it.

**Its mirror is a silent copy.** With `external: ['published/traits.js']` alone, the list in `published/lists.js` is bundled, and so is the trait that it reaches by a relative path. An author can come to this easily, because the list is a type and the built file never imports its module. `main` does the same, and a bundler treats the package's other relative imports in the same way, so it isn't a finding against this unit. The architect may want it named beside the other.

## The first reading, at `a41a0324f`

**Verdict at `a41a0324f`: #976, #977, #978, #979 and the job of `repo:RD-231` are proved. #995 isn't, for one finding of tier A, `reviewer-1`.** A library that takes a trait through a list alias of an external package gets a second copy of the trait's module, and the build reports nothing. The unit's acceptance also waits for `verify`, which hasn't run.

**Read at** `a41a0324f`. The unit's own diff is what comes beside `5bb38c3d2`, which has `main` at `ed73d0c24`, #988 and #990. **Contract:** #976 r2, #977 r2, #978 r1, #979 r1 and #995 r2, `repo:RD-231` at `cce55bf3f`, and the [plan](../../windows-plugins-1/windows-plugins-plan.md).

**Scope.** The source, the tests, the recipe, `verify.yml`, `ci-scope.ts`, and the unit's three texts for project documents. The logs of Windows runs 1 and 4 were read. The rest was run on Linux: the tests, the mutations, the built output and the reviewer's own probes.

**Not read:** the job inside `verify.yml` on GitHub, tsdown's watch mode on Windows, a network path (`\\server\share`), and Vite's server environments. **No Windows run was started.** The count stays at 3 of 10.

### Finding

#### reviewer-1 (A): a trait that comes through a list alias of an external package is copied into the library

- **Current behavior.** The library's component composes `Own` from `published/traits.js`, which is `readonly [typeof Described]`. The package stays external. The built file has no import of `published`. It holds the trait's module instead, with a brand of its own. It is the same when the list is in another module than its trait, and in `tsdown` with its default, `rolldown` and Vite's build.
- **Why it is a problem.** The component isn't an instance of the package's trait: `new Component() instanceof Described` is `false` for the class that `published` exports, and code that asks for the trait passes over the component. No error or warning says so. When the component names the trait itself, the import stays and `instanceof` is `true`.
- **What the unit changes.** On `main`, the same source fails to build with `trait-list`, unless the package's name starts with `@ydinjs/`. For such a package, `main` already gives the second copy. The unit now gives it for every package, so an error has become a silent difference.
- **Evidence.** The [probe](probes/external-list.ts.txt) and its [readings](checks/external-list.txt), at `a41a0324f` and at `ed73d0c24`. By reading: `consumerSpecifier` in `src/composition/trait-class.ts` writes a trait that the list reaches with no package specifier as a path from the component, and the bundler then bundles that path.
- **Why the rows pass.** The row on a list reads the class's members alone. The row on a trait that another module lists too names the trait directly first, so the import has the package's name. The row that reads the built file's text uses no list.
- **Required property.** #995's property 2: the built file imports what it needs from the package by the package's name, and holds none of the package's modules. Property 1 makes a list alias one of the ways in which a package's traits are read.
- **For the architect.** Property 2's witness names only the first witness's built file, and #1003's property 6 asks for the same of external packages, in another unit. Whether this unit repairs it is the architect's call. Until it is repaired, §2 of the unit's [text for `trait-flattener-plugin.md`](../../windows-plugins-1/trait-flattener-plugin-text.md), _"the built component still imports the package by its name"_, isn't true of a list.

### The four points that the implementer named

| Point | Reading |
| --- | --- |
| An external `@ydinjs/` package is resolved from the component's module | **Holds.** material-x, core, drag and tproc build to the same files as at `main` and at `5bb38c3d2`, byte for byte. Of 938 built files, only the three plugins' own differ. |
| `compileCSS` takes a path in place of a URL | **Holds.** The package doesn't export it, and its only callers are the plugin and its test. The error names the same path as before. |
| The dev server's stale stylesheet (#978) was never seen red by itself | **Its row catches it.** With Windows' forms imitated on Linux and the repair in place, the 18 rows pass. With only the comparison of the changed file undone, that row alone fails, with the old color. Run 1's probe read both forms on Windows: `\` from the worker, and `/` from Vite's `handleHotUpdate`. So no Windows run was needed. |
| The job's script and its reading of `NEEDS` | **Gives property 6.** Every job was tried with every result in both modes ([probe](probes/needs.sh.txt)). A `windows` that failed, was cancelled or was skipped fails a full run. One that isn't skipped fails a reduced run. A missing job fails it too. |

### The properties

| Contract | Reading |
| --- | --- |
| #976, property 1 | Holds. Every row passes on Windows in run 4, and none is skipped. The rows that it names fail in run 1, with no repair. |
| #977, properties 1 and 2 | Hold. The built class on `HTMLElement` was also run: `observedAttributes` is `['name']`, and it extends `HTMLElement`. |
| #978, property 1 | Holds, in the hosts and modes that it names. |
| `repo:RD-137`, property 3, and #979, property 1 | Hold. The log of run 1 has all six refusals red, with _"the build succeeded"_. The saved [readings](../../windows-plugins-1/checks/windows-run-1.txt) list only one of the six. |
| #976, #978 and #979, property 2 | The red run and the green run are there. That `verify` fails with the job is read from its script alone, and waits for `verify`. |
| #979, property 3 | Holds: the README says it. |
| #976 and #978, property 3 | **Pending.** The unit has the texts, and the documents change in a pull request of their own. The texts are right, except for the sentence that `reviewer-1` names. |
| #995, properties 1 and 3 | Hold. |
| #995, property 2 | Holds for its witness. It doesn't hold for a list alias: `reviewer-1`. |
| `repo:RD-231`, properties 1 to 5 | Hold by reading. The recipe gives 491, 75 and 304 rows on Linux and on Windows. In one run here a package failed: the others still ran, and the recipe failed. The job's steps are those of run 4, without the two that only read. |
| `repo:RD-231`, property 6 | Holds, in the script and in `ci-scope.ts`. |
| `repo:RD-231`, property 7 | The three runs took 2 to 3 minutes, against 27 for the shortest `chromium`. The reading in `verify` is pending. |

Between run 4's commit and the head, no source, test or recipe changed. Run 4 therefore reads the head's plugins.

### Tests, mutations and engines

- **Locally:** the recipe's 870 rows and the 28 of `ci-scope.node.test.ts` pass, unmutated, and so do the format, lint and type checks of the changed files.
- **One timeout under load.** In the first run, with other sessions at work, _"should typecheck a component that composes both traits and declares its own #x"_ passed Vitest's limit of 5 s. It then passed four times, in 1.5 to 2 s where its time was read. Its whole file took 1.6 s on Windows. The unit doesn't change the row, and this isn't a finding.
- **Chromium:** material-x's `tests/button/`, 927 rows, passes through the changed plugins. Every test file that the unit adds or changes runs in Node.
- **Mutations repeated,** in Node, because no affected row runs in a browser: one or more for each repair, and each fails its rows ([readings](checks/mutations.txt)). None was run in the three engines, and none was read from the implementer's record.
- **Baselines:** the unit has no proposal and changes no visual row.

### What waits for `verify`

The pull request isn't open, so there is no run on this head. These wait for the first full one:

- the job `windows` in `verify.yml`, and its duration for `repo:RD-231`'s table;
- the result of the `verify` job with `windows` in its `needs`;
- the `firefox` and `webkit` jobs. No affected test file runs in them, so they read the suite and not this unit's rows.
