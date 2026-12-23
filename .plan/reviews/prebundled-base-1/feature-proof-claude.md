# Feature proof of #988: a pre-bundled package's base and traits on the dev server (#966)

**Verdict: not accepted.** The witnesses of #966 r1 hold, and `@ydinjs/core` installed under `node_modules` works. Three findings of tier A stand against the unit: one is a reload that `main` doesn't have, and two are components that the build accepts and the dev server refuses. The second of those, `reviewer-3`, needs the architect's decision.

**Read at** `dafb56ebb`, against `origin/main` at `c0c661a77`, with Vite 8.4.0-beta.1. **Contract:** #966 r1 and `repo:RD-26` property 5.

**Scope.** The whole diff. `main` and the head were run side by side, as a build and as a dev server with a page in Chromium, on the first and the next start. The [readings](checks/readings.txt) are from three probes: [aliases](probes/aliases.ts.txt), [linked](probes/linked.ts.txt) and [installed](probes/installed.ts.txt), which share [lib](probes/lib.ts.txt).

**Not read:** Vitest's browser mode, a server environment with its optimizer enabled, Windows, and `experimental.bundledDev`.

## Findings

### reviewer-1 (A): the page reloads on the first start when a linked package that `optimizeDeps.include` names has a base from another package

- **Current behavior.** `pkg` is linked from outside `node_modules`, `include` names it, and its `Base` extends a class of the installed package `dep`. On the first start, the flattener reads `pkg`'s own file and resolves its import of `dep`. Vite registers `dep` as a new dependency, bundles again, logs _"optimized dependencies changed. reloading"_, and reloads the page.
  - With the component in the page from the start (B1), the page loads twice.
  - With the component imported on a click after 2.5 s (B2), the page reloads on the click. The page's state is lost, and so is the click: the component isn't loaded afterwards.
- **Contract.** `trait-flattener-plugin.md` §_What is read as written_ and the comment of `hostLoader` name this effect, a resolution from a module that the host never loads, as the one that the loader avoids.
- **Why it is a problem.** It is a regression. At `c0c661a77` both cases load once, with only `pkg` registered, because the copy already holds `dep`. It recurs each time the optimizer's cache is made again.
- **Evidence.** B1 and B2, in 4 of 4 rounds at the head and 0 of 1 on `main`. The next start doesn't reload. The report's limit says that no reload was logged. Its probe asks for the modules over HTTP, with no page.
- **Not affected:** a package installed under `node_modules` (B4, D1), and a linked package that `include` doesn't name (B3).
- **Required property.** Reading a base or a trait for the flattener registers no dependency that the served modules don't import.

### reviewer-2 (A): a trait module that the package exports is refused when `exports` names it in another form than a string or a flat `default`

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

### reviewer-3 (A, for the architect): a component is refused when no specifier reaches the trait's module, and the report's reason for it isn't true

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

### reviewer-4 (A, on `main`, outside the unit): a `null` target in a package's `exports` fails the build

- **Current behavior.** With `"./internal/*": null` before the module's own subpath, a component over the package's base fails with _"Cannot read properties of null (reading 'default')"_ (E1, E7). With the `null` after it, the component is served (N1). Node documents `null` as the way to close a subpath.
- **Evidence.** The build fails the same way at `c0c661a77`, so the unit doesn't cause it. The unit brings it to the dev server, where `main` serves the component from the second start on. The unit's new lookup of `exports` reads a target the same way.
- **Required property.** A `null` target doesn't stop a component from being built or served. It is proposed as an issue.

### reviewer-5 (C): the first-start row for a base can pass without the mechanism

With the loader keeping the copy's path, _"should serve a component over the package's base on the first start"_ passes in 3 of 7 runs with the default `cacheDir`, because the copy is sometimes written in time. The rows on the `.d.ts` and on the error's place failed in the run that was read in full, so the mechanism stays covered. The report counts 16 failures for it, and one run here had 15.

## The coordinator's four points

1. **The unexported trait module:** `reviewer-3`. `main` refuses it too, and a form that meets both exists.
2. **The linked package that `include` names:** `reviewer-1`. The page does see it.
3. **Links by specifier, and the optimizer's own check.** Neither is in the issue's text, and both follow from it.
   - The specifier is what property 4 needs once a package's alias resolves. Without it, 4 rows fail on a second instance. Its lookup is incomplete, as `reviewer-2` says.
   - The check is what property 3 needs, and `repo:RD-163` property 6 already has it for macros. The path test fails the row with `cacheDir` moved.
4. **`@ydinjs/core` installed under `node_modules`** was read from the built files of the package, copied without a release. It works.
   - **Core** (C1, C2, C3): a component over `ControlledElement` with `Disableable`, `Linkable`, a trait of its own with `@attribute`, and `converters(Disableable)`. The page's result equals the build's with the default `cacheDir`, with one outside `node_modules`, and with core excluded. The class extends the page's own `ControlledElement`, and no request goes to the workspace's core. At `c0c661a77` the default setup fails on every start.
   - **`@ydinjs/material-x` with it** (C4): a component over `Button` with `Checkable` gives the build's result.
   - On the first start the page can reload once, in C1 and C4. Vite finds a module late there that the served component does import. C1 logs the same reload at `c0c661a77`. This isn't a finding.

## What holds

- **The witnesses of #966 and of `repo:RD-26`,** in the rows and in the pages: the first start for a base and for a trait, the refused tuple, the merged call's result, the error's place, a moved `cacheDir`, and one instance.
- **A copied member that uses another module of its package** gives the build's result: served when the package exports that module (G2), and refused by both when it doesn't (G1).
- **A linked package that `include` names in part** runs two instances of the trait's module, and `instanceof` is false (L1). An ordinary import does the same at `c0c661a77` (L4), so this is Vite's reading of that configuration and not a finding.
- **#987 merges with this head without a conflict,** by `git merge-tree`. The merged tree wasn't tested.

## Tests, mutations and engines

- **Locally:** the plugin's 388 tests pass, unmutated.
- **Repeated,** in Node, because the rows run no browser: the implementer's four mutations, each with the result that he records except as `reviewer-5` says, and two more. A file that a bundled file imports and that isn't recorded fails 2 rows. An entry with no `src` that throws in place of giving `null` fails none, and `repo:RD-163`'s C3 found no such entry.
- **Read from the implementer's record:** the byte-identical builds of core and material-x, and the 280 tests of `@ydinjs/macros`.
- **CI:** `verify` run 51299951574 on `dafb56ebb` is in progress. Its `static`, `docs` and `measurements` jobs pass, and `chromium`, `firefox` and `webkit` are pending. The unit has no baselines proposal and changes no visual row.
