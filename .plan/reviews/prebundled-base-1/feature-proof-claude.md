# Feature proof of #988: a pre-bundled package's base and traits on the dev server (#966)

**Verdict at `b12929e29`: the last commit is accepted.** It repairs `reviewer-6` and `reviewer-7`. Two findings of tier B stand against rows of the unit's test file, `reviewer-8` and `reviewer-9`. Neither comes from this commit, and neither is a fault in the plugin. The unit's acceptance also waits for `verify` on this head.

**Verdict at `e6123f3cc`:** the plugin's repair is accepted, for `reviewer-1` to `reviewer-4`, on the first start and on the next. The first reading, at `dafb56ebb`, is [below](#the-first-reading-at-dafb56ebb).

## Recheck at `b12929e29`

**Read at** `b12929e29`, against `e6123f3cc`, with Vite 8.4.0-beta.1. **Contract:** `reviewer-6` and `reviewer-7` below.

**Scope.** The commit changes `tests/optimizer.node.test.ts` and the unit's record, and no source. This recheck read the wait against Vite's optimizer, ran the file under load before and after the change, and repeated the mutations ([readings](checks/recheck-b12929e29.txt)). The pages in Chromium weren't repeated, because the plugin is the one read at `e6123f3cc`.

### The two findings that the commit answers

| Finding | Tier | At `b12929e29` |
| --- | --- | --- |
| `reviewer-6`, a row can fail when it removes its project | B | **Repaired.** With six runs at once, `ENOTEMPTY` fails 8 of 240 runs of the old file and 0 of 240 of the new one. The old file leaves 20 projects behind and the new one leaves none. |
| `reviewer-7`, no row reads a subpath of an excluded package | C | **Repaired.** With only the whole name taken, the new row alone fails. |

**The cause that the report gives is right.** In Vite's source, closing the server cancels the optimizer's run and removes its temporary directory without awaiting the bundle. The 20 projects left behind hold only that directory, with `pkg.js` and its map. With the wait, no file appears in the 250 ms after a close, in 60 runs under load.

**The wait can't hang a run.** It ends when Vite settles the entries that it is processing. Vite never settles them when the first bundle fails, as for a package with a syntax error. The row then ends at Vitest's timeout, and Vitest prints the optimizer's error. No row has such a package.

**The wait hides no fault that was looked for.** The row's errors are read after the wait, so it can only add to them. Each mutation still fails its rows, and the source of `be900149d` fails 28 of the 31.

### New findings

#### reviewer-8 (B): the row on one instance can fail when the optimizer's copies are right

- **Current behavior.** _"should link a trait that the package's tuple alias lists and its exports doesn't name to the instance that the package has"_, with `cacheDir` outside `node_modules`, sometimes fails with _"expected [Function Named] to be [Function Named]"_.
- **Why it is a problem.** `verify` runs this row, so it can fail a pull request that has no fault. The message reads as a violation of #966's property 4, which the plugin doesn't violate here.
- **Evidence.** It failed 1 of 240 runs of the old file under load. The row alone, repeated, fails 6 of 1,920 rounds with six runs at once and 3 of 1,920 with one run at a time. The file of `e6123f3cc` fails 10 of 1,920, so the commit doesn't cause it. Earlier readings missed it.
- **Cause.** The row imports the two copies at the same time. In 16 of 16 projects saved from failures, plain Node gives one class for the same files. Importing one after the other fails 0 of 1,920 rounds, and so does the default `cacheDir`. That Vitest's module runner evaluates the shared file twice is inferred from these readings and from its source.
- **Required property.** The row fails only when the optimizer's copies give two instances.

#### reviewer-9 (B): a row can fail when its server starts

- **Current behavior.** Any row that starts a dev server can fail with _"Port … is already in use"_. The unit's report states this as a limit.
- **Why it is a problem.** The consequence is `reviewer-6`'s: `verify` can fail with no fault in the plugin.
- **Evidence.** 5 of 540 runs of the file under load, 3 of them with the old file. The unit's record has 1 of 480. None of 25 runs of the whole suite, one at a time, failed so. Vite's source confirms the report's cause: for `port: 0` it finds a free port, releases it and then binds it.
- **Required property.** A row's result doesn't depend on which ports other processes take.

### Tests, mutations and engines

- **Locally:** the plugin's 401 tests pass at `b12929e29`, unmutated, and the changed test file passes the format, lint and type checks.
- **Repeated,** in Node, because the rows run no browser: `reviewer-7`'s mutation, seven of the implementer's eight, and a bundled file's import that isn't tracked. **Read from the implementer's record:** the eighth, in which the host resolves an import in a bundled file and still tracks it. No mutation was run in the three engines.
- **CI:** `verify` run 51324466856 on `b12929e29` is in progress. Its `static`, `docs` and `measurements` jobs pass, and `chromium`, `firefox` and `webkit` are pending. The unit has no baselines proposal and changes no visual row.

## Recheck at `e6123f3cc`

**Read at** `e6123f3cc`, against `be900149d`, with Vite 8.4.0-beta.1. **Contract:** #966 r2.

**Scope.** The repair (`14afd32d3`), its evidence, and the text for the flattener's document. The probes that found the findings, the architect's and the implementer's were run again as a build and as a dev server with a page in Chromium, on the first and the next start. [`recheck.ts`](probes/recheck.ts.txt) adds 11 cases that none of them has. The [readings](checks/recheck.txt) have every case.

**Not read:** Vitest's browser mode, a server environment with its optimizer enabled, Windows, and `experimental.bundledDev`.

### The first reading's findings

| Finding | Tier | At `e6123f3cc` |
| --- | --- | --- |
| `reviewer-1`, the reload for a linked package's base | A | **Repaired.** B1 and B2 load once in 4 of 4 rounds, with `pkg` alone registered, and the click keeps the page's state. |
| `reviewer-2`, the forms of `exports` | A | **Repaired.** E2, E3 and E4 give the build's result on both starts. |
| `reviewer-3`, no specifier reaches the trait's module | A | **Repaired,** as #966 r2 rules. A1, A2, A3 and D2 give the build's result on both starts, and `instanceof` holds in A1 and A2. The first start can reload once, which r2 allows. No next start reloads. |
| `reviewer-4`, a `null` target in `exports` | A | **Repaired.** E1 and E7 build and are served. At `be900149d` both fail the build. |
| `reviewer-5`, a first-start row can pass without the mechanism | C | **Stands.** With the copy itself read, the base's row passes with one of the two `cacheDir`s in 3 of 7 runs. At least 24 of the 30 rows fail in every run, so the mechanism stays covered. |

r2's property 5 holds too: with two versions of a package, the component gets the version that the package gets (X7, Q5).

### New findings

#### reviewer-6 (B): the row on a refused value's place can fail when it removes its project

- **Current behavior.** _"should place an error about a refused value in the package's own file"_ sometimes fails with _"ENOTEMPTY: directory not empty, rmdir"_ from the file's `afterEach`. Its assertions pass.
- **Why it is a problem.** `verify` runs this row for every pull request, so it can fail one that has no fault. The first reading missed it: the row and the `afterEach` are the same at `dafb56ebb`.
- **Evidence.** With the unmutated source, 4 of 120 runs of the file fail when six run at once, each time in this row. None of 38 runs fails when one runs alone. One of the mutation runs failed the same way.
- **Cause.** Vite's optimizer can still write its temporary directory in `cacheDir` after `server.close()` has resolved: in 17 of 240 rounds under load ([`after-close.ts`](probes/after-close.ts.txt)). The removal then meets a new file. That the row fails for this reason is inferred from the two readings.
- **Required property.** A row's result doesn't depend on what the optimizer writes after the server closes.

#### reviewer-7 (C): no row reads a subpath of a package that `exclude` names

The check of `optimizeDeps.exclude` takes the package's name and its subpaths, as Vite's optimizer does. With only the whole name taken, all 30 rows pass, and `instanceof` is false in the page when the package imports a subpath of the excluded one (Q10). The unit's code gives the build's result there.

### The two departures

1. **An import of a package that `exclude` names goes through the host: right.** Without the check, `instanceof` is false in R1 and Q7, against r2's property 4. The rule is the optimizer's own: it leaves such an import in the copy, and the host resolves it from the package's file. The strict layout (Q3) and two versions (Q4) give the build's result too.
2. **An entry is named by the file's absolute path: right, but not necessary.** The name by the path from the root also passes all 30 rows and gives the same results in the page, also for a package outside the root (R3). The absolute name is simpler, and no cost was found:
   - **In the cache:** Vite's key already has the project's absolute root, so a project that moves gets a new cache under either name. M1 moves a project with its cache: it is served, and the start after it doesn't reload.
   - **In the file's name:** Vite limits it to 170 characters with a hash, and a longer path is served (Q8).
   - **In what a developer sees:** the log line _"dependency optimized"_ and the copy's URL have the full path, in development only. Vite's tip to add names to `optimizeDeps.include` doesn't list these entries, because it takes only what is registered during the scan.

An entry for a file that the page later imports by its exported subpath doesn't give a second instance (Q1).

### The built packages, and #987

- **The built packages don't change.** core and material-x were built with the plugin of `e6123f3cc` and with that of `be900149d`: 716 files, all byte-identical.
- **#987 isn't on `main` yet.** `e6123f3cc` merges with its head, `08b89c9c9`, without a conflict, and the merged tree passes the plugin's 442 tests.

### Tests, mutations and engines

- **Locally:** the plugin's 400 tests pass at `e6123f3cc`, unmutated.
- **Repeated,** in Node, because the rows run no browser: the implementer's eight mutations, each with the result that he records, except that the one that reads the copy fails 24 or 25 rows. This review adds three: `reviewer-7`'s, the name by the path from the root, which fails none, and a bundled file's import that isn't tracked, which fails 7. No mutation was run in the three engines.
- **The text for `trait-flattener-plugin.md`** agrees with the code and the readings. #988 doesn't change the document, so the document lacks this behavior until its own pull request merges.
- **CI:** `verify` run 51315510926 on `e6123f3cc` is in progress. Its `static` and `docs` jobs pass, and `chromium`, `firefox`, `webkit` and `measurements` are pending. The unit has no baselines proposal and changes no visual row.

## The first reading, at `dafb56ebb`

**Verdict at `dafb56ebb`: not accepted.** The witnesses of #966 r1 hold, and `@ydinjs/core` installed under `node_modules` works. Three findings of tier A stand against the unit: one is a reload that `main` doesn't have, and two are components that the build accepts and the dev server refuses. The second of those, `reviewer-3`, needs the architect's decision.

**Read at** `dafb56ebb`, against `origin/main` at `c0c661a77`, with Vite 8.4.0-beta.1. **Contract:** #966 r1 and `repo:RD-26` property 5.

**Scope.** The whole diff. `main` and the head were run side by side, as a build and as a dev server with a page in Chromium, on the first and the next start. The [readings](checks/readings.txt) are from three probes: [aliases](probes/aliases.ts.txt), [linked](probes/linked.ts.txt) and [installed](probes/installed.ts.txt), which share [lib](probes/lib.ts.txt).

**Not read:** Vitest's browser mode, a server environment with its optimizer enabled, Windows, and `experimental.bundledDev`.

### Findings

#### reviewer-1 (A): the page reloads on the first start when a linked package that `optimizeDeps.include` names has a base from another package

- **Current behavior.** `pkg` is linked from outside `node_modules`, `include` names it, and its `Base` extends a class of the installed package `dep`. On the first start, the flattener reads `pkg`'s own file and resolves its import of `dep`. Vite registers `dep` as a new dependency, bundles again, logs _"optimized dependencies changed. reloading"_, and reloads the page.
  - With the component in the page from the start (B1), the page loads twice.
  - With the component imported on a click after 2.5 s (B2), the page reloads on the click. The page's state is lost, and so is the click: the component isn't loaded afterwards.
- **Contract.** `trait-flattener-plugin.md` §_What is read as written_ and the comment of `hostLoader` name this effect, a resolution from a module that the host never loads, as the one that the loader avoids.
- **Why it is a problem.** It is a regression. At `c0c661a77` both cases load once, with only `pkg` registered, because the copy already holds `dep`. It recurs each time the optimizer's cache is made again.
- **Evidence.** B1 and B2, in 4 of 4 rounds at the head and 0 of 1 on `main`. The next start doesn't reload. The report's limit says that no reload was logged. Its probe asks for the modules over HTTP, with no page.
- **Not affected:** a package installed under `node_modules` (B4, D1), and a linked package that `include` doesn't name (B3).
- **Required property.** Reading a base or a trait for the flattener registers no dependency that the served modules don't import.

#### reviewer-2 (A): a trait module that the package exports is refused when `exports` names it in another form than a string or a flat `default`

- **Current behavior.** The package's tuple alias lists a trait of another module of the package, and `exports` has that module. The build succeeds. The dev server answers 500 on every start for three common forms:

  | `exports` of the module | The dev server's error |
  | --- | --- |
  | `"./named": { "import": { "types", "default" } }` (E2) | _"./named.js" is not exported_ |
  | `"./named": { "types", "import" }` (E3) | _"./named.js" is not exported_ |
  | `"./*": { "types": "./dist/*.d.ts", "default": "./dist/*.js" }` (E4) | _Failed to resolve import "pkg/dist/named.js"_ |

- **Contract.** #966 property 1, for a trait of a pre-bundled package. The document says that the link takes _"the subpath of `exports` whose target is the module"_, and that only a module that the package doesn't export fails. The report's limit says the same.
- **Why it is a problem.** Valid code works only in the build, which is what #966 repairs, and the error says that an exported module isn't exported.
- **Evidence.** E2, E3 and E4. In all three, the same trait imported by the component from `pkg/named` is served, so a specifier exists. `main` refuses these components too, with `trait-list`.
- **Required property.** A trait module that the package's `exports` reaches is served, in every form of `exports` that Vite resolves.

#### reviewer-3 (A, for the architect): a component is refused when no specifier reaches the trait's module, and the report's reason for it isn't true

- **Current behavior.** Two components build, run, and are refused by the dev server on every start:
  - the package's alias lists a trait module that the package doesn't export (A1, A2, A3);
  - the package's alias spreads an alias of its own dependency, whose trait is relative there, and the project can't resolve that dependency, as in a strict `node_modules` layout (D2). The report doesn't name this one. With a hoisted dependency it is served (H1).
- **Contract.** #966 property 1 has no exception for these.
- **The report's claim** is that the build's result and property 4 can't both hold.
  - **True:** `main`'s dev server refuses them too, with `trait-list`. No package specifier reaches the module, and its path gives a second instance when a copy holds the module.
  - **Not true:** that no form meets both. The dependency optimizer accepts an entry for a file that `exports` doesn't name, through `registerMissingImport`, which Vite types as public. The optimizer then puts the module in a chunk that the package's copy shares. With such an entry added by the probe, A1, A2 and A3 give the build's result on both starts, and `instanceof` holds against the class that the page imports from `pkg` (FA1, FA2).
  - **Its cost, as probed:** in 1 of 3 cases the page reloaded once on the first start (FA1). D2 wasn't tried with it.
- **Why it is a problem.** The dev server and the build disagree about a valid component.
- **Required property.** The architect decides whether property 1 covers these components or the contract states them as a limit. If it is a limit, the document names D2's case too.

#### reviewer-4 (A, on `main`, outside the unit): a `null` target in a package's `exports` fails the build

- **Current behavior.** With `"./internal/*": null` before the module's own subpath, a component over the package's base fails with _"Cannot read properties of null (reading 'default')"_ (E1, E7). With the `null` after it, the component is served (N1). Node documents `null` as the way to close a subpath.
- **Evidence.** The build fails the same way at `c0c661a77`, so the unit doesn't cause it. The unit brings it to the dev server, where `main` serves the component from the second start on. The unit's new lookup of `exports` reads a target the same way.
- **Required property.** A `null` target doesn't stop a component from being built or served. It is proposed as an issue.

#### reviewer-5 (C): the first-start row for a base can pass without the mechanism

With the loader keeping the copy's path, _"should serve a component over the package's base on the first start"_ passes in 3 of 7 runs with the default `cacheDir`, because the copy is sometimes written in time. The rows on the `.d.ts` and on the error's place failed in the run that was read in full, so the mechanism stays covered. The report counts 16 failures for it, and one run here had 15.

### The coordinator's four points

1. **The unexported trait module:** `reviewer-3`. `main` refuses it too, and a form that meets both exists.
2. **The linked package that `include` names:** `reviewer-1`. The page does see it.
3. **Links by specifier, and the optimizer's own check.** Neither is in the issue's text, and both follow from it.
   - The specifier is what property 4 needs once a package's alias resolves. Without it, 4 rows fail on a second instance. Its lookup is incomplete, as `reviewer-2` says.
   - The check is what property 3 needs, and `repo:RD-163` property 6 already has it for macros. The path test fails the row with `cacheDir` moved.
4. **`@ydinjs/core` installed under `node_modules`** was read from the built files of the package, copied without a release. It works.
   - **Core** (C1, C2, C3): a component over `ControlledElement` with `Disableable`, `Linkable`, a trait of its own with `@attribute`, and `converters(Disableable)`. The page's result equals the build's with the default `cacheDir`, with one outside `node_modules`, and with core excluded. The class extends the page's own `ControlledElement`, and no request goes to the workspace's core. At `c0c661a77` the default setup fails on every start.
   - **`@ydinjs/material-x` with it** (C4): a component over `Button` with `Checkable` gives the build's result.
   - On the first start the page can reload once, in C1 and C4. Vite finds a module late there that the served component does import. C1 logs the same reload at `c0c661a77`. This isn't a finding.

### What holds

- **The witnesses of #966 and of `repo:RD-26`,** in the rows and in the pages: the first start for a base and for a trait, the refused tuple, the merged call's result, the error's place, a moved `cacheDir`, and one instance.
- **A copied member that uses another module of its package** gives the build's result: served when the package exports that module (G2), and refused by both when it doesn't (G1).
- **A linked package that `include` names in part** runs two instances of the trait's module, and `instanceof` is false (L1). An ordinary import does the same at `c0c661a77` (L4), so this is Vite's reading of that configuration and not a finding.
- **#987 merges with this head without a conflict,** by `git merge-tree`. The merged tree wasn't tested.

### Tests, mutations and engines

- **Locally:** the plugin's 388 tests pass, unmutated.
- **Repeated,** in Node, because the rows run no browser: the implementer's four mutations, each with the result that he records except as `reviewer-5` says, and two more. A file that a bundled file imports and that isn't recorded fails 2 rows. An entry with no `src` that throws in place of giving `null` fails none, and `repo:RD-163`'s C3 found no such entry.
- **Read from the implementer's record:** the byte-identical builds of core and material-x, and the 280 tests of `@ydinjs/macros`.
- **CI:** `verify` run 51299951574 on `dafb56ebb` is in progress. Its `static`, `docs` and `measurements` jobs pass, and `chromium`, `firefox` and `webkit` are pending. The unit has no baselines proposal and changes no visual row.
