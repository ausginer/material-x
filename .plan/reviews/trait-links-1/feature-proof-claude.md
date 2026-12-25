# Feature proof of a component's modules from a trait's own package (#1003)

**Verdict at `7be53503c`: not accepted, for `reviewer-5`.** `reviewer-1` to `reviewer-4` are repaired. On Vite's dev server, a component whose trait reads some forms of a virtual module is no longer served, and `main` serves it. `reviewer-6` is a silent mix of two versions that `main` has too, and it goes to the architect. `verify` ran on this head when this was written: `static`, `windows`, `docs` and `measurements` had passed, and the three browser jobs were pending.

## Recheck at `7be53503c`

**Contract:** #1003 r3 and the [rulings](../../trait-links-1/rulings.md) at `9fd938bfe`. **Scope:** what changed since `b2b2df714`: the module runner, the imports that give no file, the 36 new rows, and three points of the implementer. The readings are [a new probe](checks/recheck-probe.txt) with the plugin of `c491047ec`, `b2b2df714` and `7be53503c`, [the first probe again](checks/recheck-forms.txt), and [the mutations](checks/recheck-mutations.txt).

A module that only a pattern of `exports` gives, in the module runner, is left out. The architect has ruled that it must be reached by that specifier, and it is repaired after this recheck.

| Finding | At `7be53503c` |
| --- | --- |
| `reviewer-1` (A), the module runner | **Repaired.** With one version, `instanceof` is true and `dep` is evaluated once, by default and with `pkg` alone in `noExternal`. An installed `@ydinjs/core` is linked by its name again. Vitest gives one instance with an environment for a server and with one for a page |
| `reviewer-2` (A), two imports with no file | **Repaired.** The names of `imports` and the external `dep` with only `browser` fail with `trait-unresolved`. The repair causes one form of `reviewer-5` |
| `reviewer-3` (C), the contract | **Settled** by r3. The results are the same as before |
| `reviewer-4` (C), rows | **Repaired.** Each of the three faults fails a row now, and so does `no_specifier_bundled` |

In the first probe, only the forms of `reviewer-1` and `reviewer-2` have another result than at `b2b2df714`. All 32 readings of a page in Chromium are right.

### The implementer's three points

**The optimizer's entry before the path.** What he says holds from the second start on: with `noExternal: true` and discovery, another version of `dep` has one instance. The price on the first start is more than a reload when the server uses `ssrLoadModule`:

- The first request fails with _"There is a new version of the pre-bundle"_. The second and the third request to the same server fail too, and a new server works.
- With the environment's own runner, only the first request fails.
- `main` does the same with one version, so this isn't new behavior of the setting. With two versions, `main` gives no error and runs the wrong version.

The architect has ruled that this order fits property 7. I report the price because the report and its reason name a reload only.

**The three faults that my first reading doesn't name.**

- **The linked package** is served, and its row fails with the source of `b2b2df714`.
- **The built-in with a namesake package** builds. The same change makes another case silent: `reviewer-6`.
- **The rows that could fail by chance** look for the quoted value now, which a directory's name can't hold.

**The built files** of `core` (96) and `material-x` (709) are the same by SHA-256 with this plugin and with `main`'s at `4e6cd36db`. I built both sides again.

### reviewer-5 (A): on the dev server, a component whose trait reads a virtual module isn't served

- **Contract.** Property 1: an import that gives the trait's module no file, such as a virtual module, keeps its specifier in the component. It holds in every build and on Vite's dev server.
- **Current behavior.** Two forms fail on a page and in the module runner. The trait is in the project, and the application build of both works.

  | A plugin of the project | `c491047ec` | `b2b2df714` | `7be53503c` |
  | --- | --- | --- | --- |
  | gives a virtual module in place of an installed package: `dep` is `\0dep` | served | served | `trait-unresolved` |
  | gives a virtual module an id that is an absolute path: `virtual:t` is `/__t.js` | served | _"Failed to resolve import"_ | _"Failed to resolve import"_ |

- **The cause that I read.** On the dev server the plugin asks Vite's resolver without the project's plugins. For the first form that resolver finds the installed `dep`, so the import counts as one that gives the component a file. For the second, the id counts as a file's, and the component gets a relative path to a file that doesn't exist.
- **Why it is a problem.** A valid component builds and isn't served. `main` serves both. The second form was there at `b2b2df714`, and my first reading missed it, because it read a virtual module only in a build.
- **Evidence.** Sections Q and U of the new probe. The unit's row for a virtual module is in the application build alone, as the contract's witness is.
- **Required property.** On the dev server too, a virtual module that a plugin of the project gives the trait's module is the one that the component gets, whatever its id is and whether or not a package of that name is installed.

### reviewer-6 (A, also on `main`): a library that leaves a package with a built-in's name external mixes two versions silently

- **Contract.** Property 6: when the specifier gives another file from the component, the build fails with `trait-unresolved`. Property 1 lets a built-in keep its specifier. The contract doesn't say which one `events` is when a package of that name is installed.
- **Current behavior.** `pkg` depends on version 2 of the npm package `events`, the project has version 1, and the library leaves `events` external. The plugin takes the name for Node's built-in and builds. An application for a browser that is built from the library then runs version 1's function in the component. The same component in an application of its own runs version 2's. At `b2b2df714` the library failed with `trait-unresolved`.
- **Why it is a problem.** In a browser, `events`, `buffer` or `util` is the npm package, and this library is for browsers. For a library that Node runs, the implementer's choice is the right one, and the error of `b2b2df714` was wrong. The specifier alone doesn't tell the two apart, except with `node:`. The unit now chooses the silent result.
- **Evidence.** Section R of the new probe. `main` gives the same result.
- **Required property.** The contract says whether such a name is the built-in or the package. The architect decides.

### Verification of the recheck

- **Rows:** the plugin's 1089 pass on Linux, and on Windows in the job `windows` of run 51862026928. On a merge with `main` at `3f56183b3` and #1121 at `f3e8de1c3`, which has no conflict, 1122 pass.
- **The new rows:** 17 of the rows fail with the source of `b2b2df714`, as the report says.
- **Checks:** format, lint and typecheck of the changed files pass.
- **Mutations:** 21, each alone, on all the rows. 19 fail a row, among them the one that removes the mechanism of each repaired property. Two of mine fail none: a browser's file is looked for before Node's (`browser_first`), and an import with a query takes another specifier of its package (`query_takes_specifier`). I didn't look for a package that either changes. Of the implementer's 23, I read these from his record alone: links followed for every member, an importer in the build that doesn't count, no outside tracking, an entry for a query, no query on a path, the component's file found through the host, and the browser's file found for the package alone. No mutation has a run in three engines, because every row runs in Node.
- **Baselines:** the unit changes no visual row and has no proposal.
- **Not covered:** `verify`'s `chromium`, `firefox` and `webkit` jobs; the suites of `macros`, `core` and `material-x`, read from the report alone; Vitest's browser mode as a case of its own; a page in Firefox and WebKit; the probes on Windows; a server framework; and the pattern of `exports` in the module runner.

## The first reading, at `b2b2df714`

**Verdict at `b2b2df714`: not accepted, for `reviewer-1` alone.** In a page and in every build that was read, the finding's witnesses hold. In Vite's module runner, which server-side rendering on the dev server uses, the component now gets a second instance of a module that it shared with the package on `main`, also when only one version is installed. `reviewer-2` is a fault that `main` has too, `reviewer-3` is about the contract's text, and `reviewer-4` is about rows. `verify` ran on this head when this was written: `static`, `windows`, `docs` and `measurements` had passed, and the three browser jobs were pending.

**Contract:** #1003 r2 and `repo:RD-26` property 2. **Read at** `b2b2df714`, against `c491047ec`. The readings are [the probe on the base](checks/probe-base.txt), [the probe on the head](checks/probe-head.txt) and [the mutations](checks/mutations.txt).

### The properties

| Property | Reading |
| --- | --- |
| 1: code and values come from the modules that the package gets | **Holds in a page and in the builds,** for the finding's rows and for a trait in another trait's list. `reviewer-2` has two rare forms where it doesn't |
| 2: a module out of reach is reached by its file | **Holds** |
| 3: one instance | **Holds in a page, in the builds and in Vitest in Node. Broken in the module runner:** `reviewer-1` |
| 4: the optimizer gets only what the component uses | **Holds.** Following the links of every member, and not only of those taken, fails 2 rows |
| 5: a specifier that gives the same file stays | **Holds.** `core` (96 files) and `material-x` (709) are the same by SHA-256 with the plugin of either commit. I built the plugin and both packages again for each side. The implementer counts 99 and 718 files, and I didn't look for the reason of the difference |
| 6: a package that stays external is reached by a specifier alone | **Holds for the witnesses.** `reviewer-2` has a rare form where it doesn't, and `reviewer-3` is about its text |

**In a page in Chromium,** I read two forms of a trait, with one version and with two, on both starts, under four settings of `optimizeDeps`: the default, and `exclude` with `pkg`, with `dep` and with both. The version, `instanceof` and the single evaluation of `dep` are right in all 32 readings. The row for an excluded `pkg` drops the query of the URLs that it compares, and the page shows that the module is one all the same.

### The questions of the prompt

**The mutations on the final source.** I repeated the 12 that can still be made. Each still fails a row, so the removed condition and the refactoring lost nothing that they showed. The 13th changed the condition that is gone.

**An import that gives no file keeps its specifier.** For a built-in and for a virtual module this breaks no property, and I read both. It breaks properties 1 and 6 in two rare forms: `reviewer-2`.

**A module that an external package imports and the component's own imports reach too.** This doesn't break what property 6 is for, but one sentence of the property forbids it: `reviewer-3`.

**Whether property 6 fails a build only where it should.** I found no build that worked on `main` and fails here, unless the specifier gives the component another file.

- **With one version, every build that ran on `main` still runs, with the same imports:** `external` as `/node_modules/`, as exact names and as a function, `tsdown` with `pkg` or both in `dependencies`, and Vite's build for a server.
- **With two versions,** the builds that now fail gave version 1's function on `main`, with no message.
- **It also fails outside a library build:** Vite's build of an application for a server leaves packages external by default. The property says _"in a library build"_. The case is the same there, and `repo:RD-26` property 2 asks for an error.

**With #1121.** The two hold together. `b2b2df714` merges with `f3e8de1c3` without a conflict, and #1121 changes no source. All 1086 rows pass on the merge. Four changes of the kind that #1121's rows guard against, made on the merge, still fail those rows.

### Findings

#### reviewer-1 (A): in Vite's module runner the component gets its own copy of the package's dependency

- **Contract.** Properties 1 and 3: on Vite's dev server, the component and the trait's package share one instance of each module.
- **Current behavior.** The dev server's environment for a server has no optimizer by default. The plugin links each module in `node_modules` by its path there, such as `/node_modules/dep/named.js`. The runner evaluates a path itself, and leaves a package's name to Node. Node loads `pkg` with its own `dep`, so `dep` is evaluated twice.

  | `ssrLoadModule`, a trait of `dep` in `pkg`'s list | `c491047ec` | `b2b2df714` |
  | --- | --- | --- |
  | One version | `instanceof` is true, `dep` is evaluated once | `instanceof` is **false**, `dep` is evaluated **twice** |
  | Two versions | version 1's function, `instanceof` is false | version 2's function, `instanceof` is false, version 2 is evaluated twice |

- **Why it is a problem.** The case with one version worked, and it breaks with no message. State in a module of the dependency is split too. An ordinary consumer is reached: a component that composes `Disableable` from an installed `@ydinjs/core` imported `@ydinjs/core/attribute.js` there, and now imports `/node_modules/@ydinjs/core/attribute.js`. For that component I read the links and didn't run it.
- **Where it doesn't happen.** A page, Vite's build for a server, Vitest in Node, and `ssr.noExternal` with both packages. It does happen with `pkg` alone in `noExternal`.
- **Evidence.** Sections C, G and I of the probe.
- **Required property.** On the dev server, the component gets the instance that the trait's package runs in an environment without an optimizer too. The contract's witnesses read only a page, so no row can show this. If the module runner isn't meant to be covered, the contract says so.

#### reviewer-2 (A, also on `main`): two imports with no file keep a specifier that means something else in the component

- **Contract.** Property 1, and property 6: when the specifier gives another file from the component, the build fails with `trait-unresolved`.
- **Current behavior.** `findImport` keeps the specifier when the loader finds no file. Its comment says that such a module _"has one name in every module"_. That is false in two forms:
  - **A name from the package's own `imports`** that gives a built-in, as `"#n": "path"`. When the project has its own `#n`, the component gets the project's module, with `pkg` bundled or external. When it has none, the build passes and its output fails when it runs.
  - **An external `dep` whose `exports` has no condition that Node has,** as `browser` alone. The plugin looks for its file as Node does and finds none. With two versions the library builds, and an application that is built from it runs version 1's function.
- **Why it is a problem.** The component silently runs another module than the package, which is what #1003 is about. `main` gives the same results, and both forms are rare, so the change makes nothing worse here.
- **Evidence.** Section E of the probe.
- **Required property.** An import that gives no file keeps its specifier only when that names the same module in the component. The architect decides whether this unit covers it.

#### reviewer-3 (C, the contract): a sentence of property 6 forbids a copy that does no harm

- **Contract.** Property 6: _"The same applies to a module that a package which stays external imports. The library never gets a copy of the module by its path."_ What stays allowed: a second instance when the library bundles `dep`, leaves `pkg` external and both get the same file.
- **Current behavior.** `pkg` is external and `other` is bundled, both get the same `dep`, and the project can't reach it. With the lists of both, in either order, the library links `dep` by its path and builds. `instanceof` against `pkg`'s class is false. With `pkg`'s list alone, and `other` only imported, the build fails with `trait-unresolved`.
- **Why it is a problem.** I read the behavior as right, because `other` already brings that file into the library, and the path adds no further instance. On `main` the output failed when it ran. But the first text forbids it and the second allows it. The plugin also knows only what its own analysis reached, so the same bundled file counts for one component and not for another. The second case is an error and not a silent copy.
- **Evidence.** Section B of the probe, and the unit's two rows that list `typeof Named` beside `List`.
- **Required property.** The contract says whether property 6 covers a module that the component's own lists also reach through what the build bundles.

#### reviewer-4 (C): three faults in the new code fail no row

- **Contract.** Properties 1 and 2, and the unit's stated limit on an import with no file.
- **Current behavior.** All 1053 rows pass with each of these changes:
  - **The links are remembered by the specifier alone,** without the module that writes it. A component with traits of two packages that each import `./helper.js` then gets the first package's helper in both, with no message. The probe gives `["pa","pa"]` with the change, and `["pa","pb"]` at the head.
  - **A package's import with no file fails the build.** So no row has a trait that reads a built-in or a virtual module, which the report says stay as before.
  - **The query of a relative import inside the component's own package is lost.**
- **Why it is a problem.** The first is a form of #1003's own defect. The code is right today.
- **Required property.** A row fails for each of the three.

### Verification

- **Rows:** the plugin's 1053 pass on Linux. `verify`'s job `windows` of run 51855015124 passes on this head, so Windows, which the report lists as not read, has a reading.
- **Checks:** format, lint and typecheck of the changed files pass.
- **Mutations:** 29, each alone, on all the rows: the implementer's 12, 13 of mine, and four on the merge with #1121. Four of mine fail no row. Three are `reviewer-4`. The fourth stops recording the names that reach a bundled module, and I didn't look for a package that it changes. None is read from the record alone. None has a run in three engines, because every row runs in Node.
- **The text for `trait-flattener-plugin.md`:** its items 1 and 3 say what `reviewer-2` and `reviewer-1` are about, so they wait for those.
- **Baselines:** the unit changes no visual row and has no proposal.
- **Not covered:** `verify`'s `chromium`, `firefox` and `webkit` jobs; the suites of `macros`, `core` and `material-x`, which I read from the report alone; Vitest's browser mode as a case of its own; a page in Firefox and WebKit; the probe on Windows; and a server framework on top of the module runner.
