# A pre-bundled package's base and traits on the dev server (#966)

**Implements** #966 r2, under `repo:RD-26` property 5. The first version, at `dafb56ebb`, implemented r1. This one repairs the findings of its [feature proof](../reviews/prebundled-base-1/feature-proof-claude.md), as #966's second amendment rules, on `origin/main` at `be900149d`.

**The document's text** is in [trait-flattener-plugin-text.md](trait-flattener-plugin-text.md). `trait-flattener-plugin.md` changes in a pull request of its own.

## What changed

- **The loader reads the package's own file.** An import that resolves to the dependency optimizer's copy gives the `src` of the optimizer's entry for it, the rule that `repo:RD-163` property 1 sets for macros.
- **An import in a file of a pre-bundled package is resolved as the optimizer resolves it** (`reviewer-1`, r2's property 5): with Vite's `createIdResolver`, which has the project's alias and Vite's resolver and registers nothing. The file is then the one that the package gets, also when the project has another version.
- **A trait that a package's tuple alias lists is linked through an optimizer entry for its file** (`reviewer-2` and `reviewer-3`, r2's properties 1 and 4). An entry that the optimizer already has for the file is used, and otherwise the plugin registers one. The lookup in `exports` is gone.
  - Its name is `mxflat` and the file's absolute path. The provisional change named it by the path from the project's root, which starts with `..` for a package that is hoisted above the root.
- **Under `optimizeDeps.noDiscovery`,** a module without an entry is linked by its path, and served from its own file.
- **A `null` target in `exports` is passed over** (`reviewer-4`), in the lookup of the `.d.ts` that a build and the dev server share.
- **The plugin asks the optimizer which modules are its own,** in place of a test for `/node_modules/.vite/`, as `repo:RD-163` property 6 does. With `cacheDir` moved, the flattener transformed the copies.

## A case that the ruling doesn't read

**A pre-bundled package that depends on one that `optimizeDeps.exclude` names.** #966 lists it under _Not read_. The provisional change registers an entry for the excluded package's trait, and `instanceof` is then false against the class that the page imports, where `dafb56ebb` gave one instance. So an import of an excluded package goes through the host, as the optimizer leaves it to the host in a copy. R1 of the probe has the reading, with this check and without it.

## Evidence

- **The rows** are in `packages/vite-traits-plugin/tests/optimizer.node.test.ts`: 31, of which 28 fail with the source of `be900149d`. In 5 of 9 runs one of the 28 passes there, the base's first start with the default `cacheDir` (`reviewer-5`). The three that always pass there are the copy that the component and another module import, with both `cacheDir`s, and the untransformed copy under the default one.
- **Eight mutations,** each failing at least one row ([readings](checks/mutations.txt)). A ninth, `reviewer-7`'s, takes only the whole name of a package that `exclude` names, and fails the row that imports a subpath of it.
- **A row waits for the optimizer before its server closes** (`reviewer-6`). Vite's `server.close()` cancels a run of the optimizer without waiting for the bundle that the run is writing. Rolldown then creates the run's temporary directory again while the row's project is removed, and the removal fails with `ENOTEMPTY` or leaves the directory. The two rows that expect a refusal ask for no copy, so nothing else made them wait. With six runs of the file at once, 13 of 240 fail before the repair, 12 of them for this reason, and none of 240 after it ([readings](checks/cleanup.txt)).
- **Pages in Chromium,** beside the build, on the first and the next start, in three rounds ([readings](checks/repair.txt)). They are the architect's [trait-modules](probes/trait-modules.ts.txt), the reviewer's [linked](../reviews/prebundled-base-1/probes/linked.ts.txt) and [installed](../reviews/prebundled-base-1/probes/installed.ts.txt), and [repair](probes/repair.ts.txt) for what those lack. Every component that the build accepts is served with the build's result, and no next start reloads. The page's `instanceof` differs from the build's in X5 (_Limits_) and in L4, which the proof reads as Vite's own reading of that configuration. In X11 the page also has the trait's own member, which an application build deletes as unused.
- **The plugin's 401 tests and `@ydinjs/macros`'s 280 pass.** `@ydinjs/core` and `@ydinjs/material-x` build to the same 752 files, byte for byte, with the plugin of `be900149d` and with this one.
- **Of the first version,** and not repeated: the [page](probes/page.ts.txt) ([readings](checks/page.txt)) and the [served modules](probes/served-modules.ts.txt) ([readings](checks/served-modules.txt)).

## Limits

- **The first start can reload the page once,** when the optimizer learns of a trait's module after it has bundled the package. #966 r2 allows it. A component that a click imports then loses that click, once (X4).
- **Under `noDiscovery`, such a trait can be a second instance** beside the copy that holds it, so `instanceof` is false (X5). #966 r2 allows it.
- **Two faults that a build has too stay:** #1002 and #1003.
- **A row can still fail when its server starts,** with _"Port … is already in use"_: once in the 480 runs under load. For `port: 0`, Vite looks for a free port, releases it and then binds it, so another process can take it in between.
- **Not read:** Vitest's browser mode, a server environment with its optimizer enabled, Windows, and `experimental.bundledDev`.
