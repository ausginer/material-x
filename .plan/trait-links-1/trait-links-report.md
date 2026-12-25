# A component gets the modules that the trait's own package gets (#1003): the report

**By the implementer, 2026-12-25, on `build/trait-modules-1`,** from `c491047ec`. The contract is #1003 r3 and `repo:RD-26` property 2. Revised the same day for the [rulings](rulings.md) on the [feature proof](../reviews/trait-links-1/feature-proof-claude.md).

## The design

**A link stands for a file.** For each import of a trait's module that the component needs, and for each trait of a list, the plugin finds the file that the import gives in the module that writes it. It then finds a specifier that gives the component that file, in this order (`moduleSpecifier` in `trait-class.ts`):

1. The specifier as it is written, or `<package>/<path>` for a relative import, when it gives the file from the component, bundled or external as the build has the file. On a page of the dev server, this holds only for a module outside `node_modules` that has no copy.
2. Another specifier of the module's package, for a module that the build doesn't bundle, and for one in `node_modules` where a server runs the dev server's modules.
3. For a module that the build doesn't bundle, the error `trait-unresolved`.
4. On the dev server, the optimizer's entry for the file, or a new one.
5. The file's path from the component.

- **Imports are followed after the layer rules,** in `reachImports`, so a member that loses its key registers nothing with the optimizer and fails no build. Until then a link has the module that writes it, `writer`, which is why `TRAIT_IR_VERSION` is 5.
- **A module that only an external package imports counts as external,** at any depth, although the host would bundle it. A module that the component's own imports reach too doesn't.
- **On the dev server the host isn't asked what a specifier gives,** because the host registers what it resolves. Vite's own resolver answers instead.
- **An environment whose modules a server runs is known by its `consumer`,** whatever `optimizeDeps` it has. Vite's module runner leaves an import to Node only when it names a package.
- **The optimizer's entry still comes before the path there.** With `ssr.noExternal` and the optimizer's discovery, it gives one instance of another version than the project's, from the second start on, and the path gives two on every start. On the first start Vite asks for a reload, as it does there with one version. In the other settings that I read, both give the same result.
- **An import that gives the trait's module no file keeps its specifier only when that is the same name in the component:** a name of `imports` only within one package, and any other only when it gives the component no file. Otherwise the error is `trait-unresolved`.
- **An external package's file is the one that Node gets, or else the one that a browser gets.** A package that has the name of a built-in never stands for it, because Node loads the built-in.
- **An import with a query,** such as `dep/text.txt?raw`, takes no entry, and its path keeps the query.

## Which witness covers which property

The rows are in `tests/trait-links.node.test.ts`. They run the built page, or the component that the dev server served over the files that it serves, in a Node process. There are four forms of a trait: the finding's three rows, and a trait that `pkg`'s own trait composes.

| Property | Witness |
| --- | --- |
| 1, 2, 3 | The four forms, with `dep` in another version and out of reach, in Vite's application build, the library builds of `rolldown`, `tsdown` and Vite, and on both starts of the dev server. Each reads the method, the static and `instanceof` |
| 2, `exports` | The third row with the function's module left out of `exports`, with two versions, out of reach and with one version, in the same builds and starts |
| 4 | The optimizer's entries in the first row with two versions, and with the component's own method in place of the trait's |
| 5 | The specifiers that the plugin writes in the builds with one version, and the comparison below |
| 1, no file | A built-in, with `pkg` bundled and external, and beside packages of its name; a virtual module; `#n` of `pkg`, with the project's own `#n` and without, bundled, external and on the dev server; `#n` of the component's own package; and `"browser": { "dep": false }`, in the application build and on the dev server |
| 1, more | Traits of two packages that import `./helper.js`, and a relative import with a query in the component's own package |
| 6 | The four forms with `dep` external and with `pkg` external, with `dep` in another version and out of reach: `trait-unresolved` with the trait, the specifier and the file that writes it. With one version and `dep` external: built, with an import of `dep` and none of its text. `dep` external with only `browser` in `exports`, in two versions and in one. `pkg` external and `dep` bundled, with `dep`'s trait in the component's own list, in both orders |
| 7 | Through `ssrLoadModule`: the four forms with one version, and the first one with each of the three settings, with `instanceof` true and one evaluation of the function's module. The four forms with another version and out of reach get version 2. `ssr.noExternal` with both packages gives one instance |

**In a page in Chromium,** the finding's own probe gives version 2 and `instanceof` true in every case, in the build and on both starts ([readings](checks/page-and-library.txt)).

**Property 5's comparison:** `@ydinjs/core` (99 built files) and `@ydinjs/material-x` (718) are the same by SHA-256 with the plugin of `main` at `4e6cd36db`, which is the one of `c491047ec`, and of this branch. Both sides build the packages' source of this branch. The packages' builds run the plugin's built `index.js`, so it was built again for each side.

## Verification

- **The plugin's suite:** 1089 rows pass. With the source of `c491047ec`, 134 fail.
- **The 36 rows of the revision:** 17 fail with the source of `b2b2df714`. Each of the others fails with the source of `c491047ec` or with a mutation.
- **Mutations:** each of 23 fails a row ([list](checks/mutations.txt)). `no_specifier_bundled` of the review has a row now: an external `pkg` lists `[...DepList, typeof Named]`, and only a pattern in `dep`'s `exports` gives the trait's module.
- **The probe of the rulings** gives the same results as the architect's provisional change in every section, and in a page in Chromium all 32 readings are right ([readings](checks/repair.txt)). The finding's own probe was read in a page only at `b2b2df714`.
- **Other suites:** `macros` 304 and `core` 589 rows, with the plugin built again. At `b2b2df714` and not again, in Chromium, material-x's `button`, `select`, `list` and `traits-baseline` files: 1659 rows with 3 skipped.
- Format, lint and typecheck of `vite-traits-plugin`, and the scan for legacy patterns, with no finding.

## Limits, and what the finding doesn't state

- **Eight rows of `b2b2df714` could fail by chance:** they looked for `v2` in the output, whose comments hold a random directory name. They now look for the quoted value.
- **Two faults of `b2b2df714` that the review doesn't name are repaired:**
  - A linked package whose `exports` doesn't name the module, with `pkg` in `optimizeDeps.exclude`, gave status 500 on the dev server.
  - A library that leaves a built-in external failed when `pkg` and the project had two copies of a package with the built-in's name, such as `events`.
- **In the module runner, a module that only a pattern of `exports` gives** is reached by its path, unless an import that the analysis read names it. The path gives a second instance. This follows from the code, and no probe reads it. #995 accepts the same search for an external package, where the result is an error.
- **In the module runner, a second instance remains when no specifier gives the file.** `ssr.noExternal` with both packages gives one.
- **An error about an import that only a left out member reads is gone.** The component gets nothing from it.
- **With `pkg` external and `dep` bundled in one version,** `instanceof` is false for a trait of `dep`, which the finding allows.
- **Not read:** Vitest's browser mode as a case of its own, a page in Firefox and WebKit, the repair on Windows, and a server framework on top of the module runner.

The text that `trait-flattener-plugin.md` then needs is in [its own file](trait-flattener-plugin-text.md).
