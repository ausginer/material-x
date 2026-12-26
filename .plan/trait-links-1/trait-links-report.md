# A component gets the modules that the trait's own package gets (#1003): the report

**By the implementer, 2026-12-25, on `build/trait-modules-1`,** from `c491047ec`. The contract is #1003 r4 and `repo:RD-26` property 2. Revised the same day for the [rulings](rulings.md) on the [feature proof](../reviews/trait-links-1/feature-proof-claude.md), and on 2026-12-26 for the rulings on its recheck.

## The design

**A link stands for a file.** For each import of a trait's module that the component needs, and for each trait of a list, the plugin finds the file that the import gives in the module that writes it. It then finds a specifier that gives the component that file, in this order (`moduleSpecifier` in `trait-class.ts`):

1. The specifier as it is written, or `<package>/<path>` for a relative import, when it gives the file from the component, bundled or external as the build has the file. On a page of the dev server, this holds only for a module outside `node_modules` that has no copy.
2. Another specifier of the module's package, for a module that the build doesn't bundle, and for one in `node_modules` where a server runs the dev server's modules. There, a specifier that only a pattern of `exports` gives counts too.
3. For a module that the build doesn't bundle, the error `trait-unresolved`.
4. On the dev server, the optimizer's entry for the file, or a new one.
5. The file's path from the component.

- **Imports are followed after the layer rules,** in `reachImports`, so a member that loses its key registers nothing with the optimizer and fails no build. Until then a link has the module that writes it, `writer`, which is why `TRAIT_IR_VERSION` is 5.
- **A module that only an external package imports counts as external,** at any depth, although the host would bundle it. A module that the component's own imports reach too doesn't.
- **On the dev server the host is asked what a specifier gives with its option `scan`,** so the project's plugins answer and the optimizer gets nothing. Vite's declarations leave the option out, so the code states its type.
- **An environment whose modules a server runs is known by its `consumer`,** whatever `optimizeDeps` it has. Vite's module runner leaves an import to Node only when it names a package.
- **The optimizer's entry still comes before the path there.** With `ssr.noExternal` and the optimizer's discovery, it gives one instance of another version than the project's, from the second start on, and the path gives two on every start. On the first start Vite asks for a reload, as it does there with one version. In the other settings that I read, both give the same result.
- **One rule covers an import that gives something other than a file as it is on disk** (`sharedSpecifier`): the specifier stays when it gives both modules the same thing, and the error is `trait-unresolved` otherwise. The ids are compared with their queries. A name of `imports` is kept only within one package.
  - **A relative import is written from the component first,** so a plugin that answers by the path still works. It is refused for a module of a package that the build leaves external or that a server can load, because the package runs the file and not the plugin's module.
  - **In the module runner, what is installed is compared too,** because Node can load it in place of the plugin's module.
- **An external package's file is the one that Node gets, or else the one that a browser gets.** A package that has the name of a built-in stands for it, except where Vite's environment states the name among its built-ins (`resolve.builtins`), which it does for a server and not for a page.
- **An import with a query,** such as `dep/text.txt?raw`, takes no entry, and its path keeps the query.

## Which witness covers which property

The rows are in `tests/trait-links.node.test.ts`. They run the built page, or the component that the dev server served over the files that it serves, in a Node process. There are four forms of a trait: the finding's three rows, and a trait that `pkg`'s own trait composes.

| Property | Witness |
| --- | --- |
| 1, 2, 3 | The four forms, with `dep` in another version and out of reach, in Vite's application build, the library builds of `rolldown`, `tsdown` and Vite, and on both starts of the dev server. Each reads the method, the static and `instanceof` |
| 2, `exports` | The third row with the function's module left out of `exports`, with two versions, out of reach and with one version, in the same builds and starts |
| 4 | The optimizer's entries in the first row with two versions, and with the component's own method in place of the trait's |
| 5 | The specifiers that the plugin writes in the builds with one version, and the comparison below |
| 1, no file | A built-in, with `pkg` bundled and external; a virtual module; `#n` of `pkg`, with the project's own `#n` and without, bundled, external and on the dev server; `#n` of the component's own package; and `"browser": { "dep": false }`, in the application build and on the dev server |
| 1, a plugin's module | `\0t`, `/__t.js`, `\0dep` with `dep` installed, and a path with `?x`, outside and inside `node_modules`: in the application build, on the dev server and through `ssrLoadModule`. Another module or another query for the component, and `./gen.js` with no file: the error, in the same three. A relative import that a plugin answers by its path, one of an external package and one of a package in the module runner, and another installed version in place of the plugin's module |
| 1, more | Traits of two packages that import `./helper.js`, and a relative import with a query in the component's own package |
| 6 | The four forms with `dep` external and with `pkg` external, with `dep` in another version and out of reach: `trait-unresolved` with the trait, the specifier and the file that writes it. With one version and `dep` external: built, with an import of `dep` and none of its text. `dep` external with only `browser` in `exports`, in two versions and in one. `pkg` external and `dep` bundled, with `dep`'s trait in the component's own list, in both orders |
| 7 | Through `ssrLoadModule`: the four forms with one version, and the first one with each of the three settings, with `instanceof` true and one evaluation of the function's module. The four forms with another version and out of reach get version 2. `ssr.noExternal` with both packages gives one instance. A module that only `./*` gives, for `pkg`'s own trait and for one of `dep` |
| 8 | A package `path` in two versions and out of reach: the error in a library of `rolldown` with `pkg` bundled and external, and of `tsdown` with its default platform; `pkg`'s version in the application build; the built-in in Vite's build for a server and through `ssrLoadModule`, by default, with `noExternal` for `pkg` and with discovery. One version, `node:path`, an environment of a server without built-ins, and a package that only the project reaches |

**In a page in Chromium,** the finding's own probe gives version 2 and `instanceof` true in every case, in the build and on both starts ([readings](checks/page-and-library.txt)).

**In a page in Chromium, for r4,** five forms of a plugin's module, two versions of `dep` in two forms of a trait, and two versions of `path` give the component what the trait's own class has, on both starts ([readings](checks/repair-r4.txt), section 3). A module by the importer fails with `trait-unresolved`.

**Property 5's comparison:** `@ydinjs/core` (99 built files) and `@ydinjs/material-x` (709) are the same by SHA-256 with the plugin's source of `c491047ec` and of this branch, read again for r4 ([readings](checks/built-files-r4.txt)). The files are those in the two packages that git ignores. Both sides build the packages' source of this branch. The packages' builds run the plugin's built `index.js`, so it was built again for each side.

## Verification

- **The plugin's suite:** 1143 rows pass. At `7be53503c` it had 1089, of which 134 fail with the source of `c491047ec`.
- **The 55 new rows for r4:** 33 rows fail with the source of `7be53503c`, all of them new. Each of the other 22 fails with a mutation. The row about two copies of a package with a built-in's name is replaced.
- **Mutations for r4:** each of 24 fails a row ([list](checks/mutations-r4.txt)).
- **The architect's probes for r4** give the results of his provisional change in all 117 readings of sections X1 to X3 and in all of section P ([readings](checks/repair-r4.txt)).
- **The 36 rows of the first revision:** 17 fail with the source of `b2b2df714`. Each of the others fails with the source of `c491047ec` or with a mutation.
- **Mutations of the first revision:** each of 23 fails a row ([list](checks/mutations.txt)). `no_specifier_bundled` of the review has a row now: an external `pkg` lists `[...DepList, typeof Named]`, and only a pattern in `dep`'s `exports` gives the trait's module.
- **The probe of the rulings** gives the same results as the architect's provisional change in every section, and in a page in Chromium all 32 readings are right ([readings](checks/repair.txt)). The finding's own probe was read in a page only at `b2b2df714`.
- **Other suites:** `macros` 304 rows, with the plugin of r4. `core` 589 rows at `7be53503c` and not again. At `b2b2df714` and not again, in Chromium, material-x's `button`, `select`, `list` and `traits-baseline` files: 1659 rows with 3 skipped.
- Format, lint and typecheck of `vite-traits-plugin`, and the scan for legacy patterns, with no finding.

## Limits, and what the finding doesn't state

- **Eight rows of `b2b2df714` could fail by chance:** they looked for `v2` in the output, whose comments hold a random directory name. They now look for the quoted value.
- **A fault of `b2b2df714` that the review doesn't name is repaired:** a linked package whose `exports` doesn't name the module, with `pkg` in `optimizeDeps.exclude`, gave status 500 on the dev server.
- **In the module runner, a built-in's name is the built-in also when the optimizer's copy of `pkg` runs and has the package in it,** as with `ssr.noExternal: true` and `pkg` in `ssr.optimizeDeps.include`. The component then runs the built-in, and the trait's own class the package. `c491047ec` gives the same ([readings](checks/repair-r4.txt), section Q3). The plugin can't tell whether the copy runs: with discovery alone, the optimizer has a copy of `pkg` and Node loads the package.
- **In the module runner, a plugin's module in place of an installed `dep`** is `trait-unresolved` when `pkg` and the project have two versions of `dep`, also when `ssr.noExternal` makes the plugin's module the one that runs. The plugin can't tell the two apart.
- **A library fails when only the project has a package with the name of a built-in that `pkg` reads,** which takes a `pkg` that is linked from outside the project. The name then means two things. `node:` in `pkg` repairs it.
- **In the module runner, a second instance remains when no specifier gives the file.** `ssr.noExternal` with both packages gives one.
- **An error about an import that only a left out member reads is gone.** The component gets nothing from it.
- **With `pkg` external and `dep` bundled in one version,** `instanceof` is false for a trait of `dep`, which the finding allows.
- **Not read:** Vitest's browser mode as a case of its own, a page in Firefox and WebKit, the repair for r4 on Windows, and a server framework on top of the module runner.

The text that `trait-flattener-plugin.md` then needs is in [its own file](trait-flattener-plugin-text.md).
