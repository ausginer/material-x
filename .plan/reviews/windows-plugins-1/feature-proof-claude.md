# Feature proof of the build plugins and the macros on Windows (repo:RD-231, #976, #977, #978, #979, #995)

**Verdict at `a41a0324f`: #976, #977, #978, #979 and the job of `repo:RD-231` are proved. #995 isn't, for one finding of tier A, `reviewer-1`.** A library that takes a trait through a list alias of an external package gets a second copy of the trait's module, and the build reports nothing. The unit's acceptance also waits for `verify`, which hasn't run.

**Read at** `a41a0324f`. The unit's own diff is what comes beside `5bb38c3d2`, which has `main` at `ed73d0c24`, #988 and #990. **Contract:** #976 r2, #977 r2, #978 r1, #979 r1 and #995 r2, `repo:RD-231` at `cce55bf3f`, and the [plan](../../windows-plugins-1/windows-plugins-plan.md).

**Scope.** The source, the tests, the recipe, `verify.yml`, `ci-scope.ts`, and the unit's three texts for project documents. The logs of Windows runs 1 and 4 were read. The rest was run on Linux: the tests, the mutations, the built output and the reviewer's own probes.

**Not read:** the job inside `verify.yml` on GitHub, tsdown's watch mode on Windows, a network path (`\\server\share`), and Vite's server environments. **No Windows run was started.** The count stays at 3 of 10.

## Finding

### reviewer-1 (A): a trait that comes through a list alias of an external package is copied into the library

- **Current behavior.** The library's component composes `Own` from `published/traits.js`, which is `readonly [typeof Described]`. The package stays external. The built file has no import of `published`. It holds the trait's module instead, with a brand of its own. It is the same when the list is in another module than its trait, and in `tsdown` with its default, `rolldown` and Vite's build.
- **Why it is a problem.** The component isn't an instance of the package's trait: `new Component() instanceof Described` is `false` for the class that `published` exports, and code that asks for the trait passes over the component. No error or warning says so. When the component names the trait itself, the import stays and `instanceof` is `true`.
- **What the unit changes.** On `main`, the same source fails to build with `trait-list`, unless the package's name starts with `@ydinjs/`. For such a package, `main` already gives the second copy. The unit now gives it for every package, so an error has become a silent difference.
- **Evidence.** The [probe](probes/external-list.ts.txt) and its [readings](checks/external-list.txt), at `a41a0324f` and at `ed73d0c24`. By reading: `consumerSpecifier` in `src/composition/trait-class.ts` writes a trait that the list reaches with no package specifier as a path from the component, and the bundler then bundles that path.
- **Why the rows pass.** The row on a list reads the class's members alone. The row on a trait that another module lists too names the trait directly first, so the import has the package's name. The row that reads the built file's text uses no list.
- **Required property.** #995's property 2: the built file imports what it needs from the package by the package's name, and holds none of the package's modules. Property 1 makes a list alias one of the ways in which a package's traits are read.
- **For the architect.** Property 2's witness names only the first witness's built file, and #1003's property 6 asks for the same of external packages, in another unit. Whether this unit repairs it is the architect's call. Until it is repaired, §2 of the unit's [text for `trait-flattener-plugin.md`](../../windows-plugins-1/trait-flattener-plugin-text.md), _"the built component still imports the package by its name"_, isn't true of a list.

## The four points that the implementer named

| Point | Reading |
| --- | --- |
| An external `@ydinjs/` package is resolved from the component's module | **Holds.** material-x, core, drag and tproc build to the same files as at `main` and at `5bb38c3d2`, byte for byte. Of 938 built files, only the three plugins' own differ. |
| `compileCSS` takes a path in place of a URL | **Holds.** The package doesn't export it, and its only callers are the plugin and its test. The error names the same path as before. |
| The dev server's stale stylesheet (#978) was never seen red by itself | **Its row catches it.** With Windows' forms imitated on Linux and the repair in place, the 18 rows pass. With only the comparison of the changed file undone, that row alone fails, with the old color. Run 1's probe read both forms on Windows: `\` from the worker, and `/` from Vite's `handleHotUpdate`. So no Windows run was needed. |
| The job's script and its reading of `NEEDS` | **Gives property 6.** Every job was tried with every result in both modes ([probe](probes/needs.sh.txt)). A `windows` that failed, was cancelled or was skipped fails a full run. One that isn't skipped fails a reduced run. A missing job fails it too. |

## The properties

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

## Tests, mutations and engines

- **Locally:** the recipe's 870 rows and the 28 of `ci-scope.node.test.ts` pass, unmutated, and so do the format, lint and type checks of the changed files.
- **One timeout under load.** In the first run, with other sessions at work, _"should typecheck a component that composes both traits and declares its own #x"_ passed Vitest's limit of 5 s. It then passed four times, in 1.5 to 2 s where its time was read. Its whole file took 1.6 s on Windows. The unit doesn't change the row, and this isn't a finding.
- **Chromium:** material-x's `tests/button/`, 927 rows, passes through the changed plugins. Every test file that the unit adds or changes runs in Node.
- **Mutations repeated,** in Node, because no affected row runs in a browser: one or more for each repair, and each fails its rows ([readings](checks/mutations.txt)). None was run in the three engines, and none was read from the implementer's record.
- **Baselines:** the unit has no proposal and changes no visual row.

## What waits for `verify`

The pull request isn't open, so there is no run on this head. These wait for the first full one:

- the job `windows` in `verify.yml`, and its duration for `repo:RD-231`'s table;
- the result of the `verify` job with `windows` in its `needs`;
- the `firefox` and `webkit` jobs. No affected test file runs in them, so they read the suite and not this unit's rows.
