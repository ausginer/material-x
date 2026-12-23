# The text of `trait-flattener-plugin.md` for #966

**What this is.** The change of [`trait-flattener-plugin.md`](../../.agents/docs/trait-flattener-plugin.md) that #988 needs, final for #966 r2. #988 doesn't change the document: a change to project documentation has a pull request of its own, which the owner merges. Each part below names its place and gives the text that stands there. It is written against `be900149d`.

## 1. §What the plugin does, after the list that ends with the _Diagnostics_ item, before _A consumer's read of a table_

Add:

> **On Vite's dev server, the loader reads a pre-bundled package's own files, not the dependency optimizer's copy.** The optimizer bundles a package under `node_modules` into a copy in `cacheDir`, and the host resolves an import of the package to that copy. The copy has no `.d.ts`, and on the server's first start it isn't written yet. So the loader takes the file that the copy bundles, which is the `src` of the optimizer's entry for the copy, as `@ydinjs/macros`'s lookup does (`repo:RD-163` property 1). The dev server then gives the build's result from the first start on, and an error names the package's own file. An import whose copy has no entry with a `src` doesn't resolve.
>
> - **An import written in such a file gives the file that the optimizer bundles for it,** through Vite's own alias and resolver without the project's plugins (`createIdResolver`). The host's resolver would answer it from the project's entries, whose package can be of another version. It would also register a package that the served modules don't import, which reloads the page. An import that the resolver gives no file for doesn't resolve. The project's own imports still go through the host.
> - **The component still imports the copy,** so the page runs one instance of each of the package's modules. The component's own imports of the package stay as written, and the host resolves them. A trait that the package's own tuple alias lists has no such import, and a path to its file would be a second instance. So its link names an entry of the optimizer for the trait's file: the one that the optimizer has, or else a new one, which the plugin registers under `mxflat` and the file's path. An entry stands for one file, so it reaches a module that the package doesn't export, and a module of the version that the package gets. The optimizer puts the module in a chunk that its copies share.
> - **A new entry can reload the page once, on the first start,** when the optimizer learns of it after it has bundled the package, as with any import that Vite finds late. The next start doesn't reload.
> - **Two settings of `optimizeDeps` give a module from its own file.** Under `noDiscovery` the optimizer takes no new entry, so a trait's module that it has no entry for is served from its file, a second instance beside a copy that holds it. A package that `exclude` names has no copy, so an import of it goes through the host, also from a pre-bundled package's file, and the page runs one instance of it.
> - **The plugin doesn't transform the optimizer's own modules,** wherever `cacheDir` puts them. It asks the optimizer of the environment that transforms the module, not the path.

## 2. §Plugin architecture, the table's row for `plugin.ts`

Replace the row's text with:

> The adapter: the build kind, the loader through the host's resolver and Node's for `@ydinjs/*`, the files that the dev server's optimizer copies bundle and the entries that link them, watch files, diagnostics, and sourcemapped edits

## 3. §Verification, before the item on the import boundary between `composition/` and `attributes/`

Add:

> - a component whose base or trait is in a package that the dev server pre-bundles (`tests/optimizer.node.test.ts`), over HTTP from the first start. With the default `cacheDir` and with one outside `node_modules`: the statuses, a static whose kind only the `.d.ts` gives or refuses, the place of an error in the package's file, the copy that the component and another module import, the one instance of a trait that the package's tuple alias lists and its `exports` doesn't name, and the optimizer's copy served untransformed. With the default one: such a trait in four forms of `exports`, on the first start and on the next; one of a dependency that the project can't resolve, or of which it has another version; one under `noDiscovery`, and one of a package that `exclude` names; and a linked package that `include` names, whose base registers nothing;
> - a `null` target in a package's `exports`, in a build and on the dev server (`tests/optimizer.node.test.ts`);

## 4. The change record, a new last row, with the date on which it lands

> | 2026-12-23 | What the plugin does, Plugin architecture, Verification | **Added for #966:** on Vite's dev server, the loader reads the package's file that an optimizer's copy bundles, and resolves an import in that file as the optimizer does, without a registration. A trait that a package's tuple alias lists is linked through an entry of the optimizer for its file. The plugin leaves the optimizer's own modules as they are, wherever `cacheDir` puts them. Before, the loader read the copy, which has no `.d.ts` and isn't written yet on a first start, and the plugin skipped a copy only under `node_modules/.vite/` |
