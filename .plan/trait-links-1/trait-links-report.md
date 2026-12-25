# A component gets the modules that the trait's own package gets (#1003): the report

**By the implementer, 2026-12-25, on `build/trait-modules-1`,** from `c491047ec`. The contract is #1003 r2 and `repo:RD-26` property 2.

## The design

**A link stands for a file.** For each import of a trait's module that the component needs, and for each trait of a list, the plugin finds the file that the import gives in the module that writes it. It then finds a specifier that gives the component that file, in this order (`moduleSpecifier` in `trait-class.ts`):

1. On the dev server, the optimizer's entry for the file, or a new one.
2. The specifier as it is written, or `<package>/<path>` for a relative import, when it gives the file from the component, bundled or external as the build has the file.
3. For a module that the build doesn't bundle, another specifier of its package, or `trait-unresolved`.
4. The file's path from the component.

- **Imports are followed after the layer rules,** in `reachImports`, so a member that loses its key registers nothing with the optimizer and fails no build. Until then a link has the module that writes it, `writer`, which is why `TRAIT_IR_VERSION` is 5.
- **A module that only an external package imports counts as external,** at any depth, although the host would bundle it. A module that the component's own imports reach too doesn't.
- **On the dev server the host isn't asked what a specifier gives,** because the host registers what it resolves. A module in `node_modules` with no entry is linked by its path, and one outside keeps its specifier when Vite's own resolver gives the same file.
- **An import with a query,** such as `dep/text.txt?raw`, takes no entry, and its path keeps the query.

## Which witness covers which property

The rows are in `tests/trait-links.node.test.ts`. They run the built page, or the component that the dev server served over the files that it serves, in a Node process. There are four forms of a trait: the finding's three rows, and a trait that `pkg`'s own trait composes.

| Property | Witness |
| --- | --- |
| 1, 2, 3 | The four forms, with `dep` in another version and out of reach, in Vite's application build, the library builds of `rolldown`, `tsdown` and Vite, and on both starts of the dev server. Each reads the method, the static and `instanceof` |
| 2, `exports` | The third row with the function's module left out of `exports`, with two versions, out of reach and with one version, in the same builds and starts |
| 4 | The optimizer's entries in the first row with two versions, and with the component's own method in place of the trait's |
| 5 | The specifiers that the plugin writes in the builds with one version, and the comparison below |
| 6 | The four forms with `dep` external and with `pkg` external, with `dep` in another version and out of reach: `trait-unresolved` with the trait, the specifier and the file that writes it. With one version and `dep` external: built, with an import of `dep` and none of its text |

**In a page in Chromium,** the finding's own probe gives version 2 and `instanceof` true in every case, in the build and on both starts ([readings](checks/page-and-library.txt)).

**Property 5's comparison:** `@ydinjs/core` (99 built files) and `@ydinjs/material-x` (718) are the same by SHA-256 with the plugin of `c491047ec` and of this branch. The packages' builds run the plugin's built `index.js`, so it was built again for each side.

## Verification

- **The plugin's suite:** 1053 rows pass. Of the first 95 new rows, 82 fail with the source of `c491047ec`. Of the other 13, 12 have one version, and one has the component's own method.
- **Mutations:** 12 of 13 fail a row, and the other showed a redundant condition, which is removed ([list](checks/mutations.txt)).
- **Other suites, with the plugin built:** `macros` 304 and `core` 589 rows, and in Chromium material-x's `button`, `select`, `list` and `traits-baseline` files, 1659 rows with 3 skipped.
- Format, lint and typecheck of `vite-traits-plugin`, and the scan for legacy patterns, with no finding.

## Limits, and what the finding doesn't state

- **An import that gives no file in the trait's own module keeps its specifier,** as before: a built-in, a virtual module, or a package that isn't installed there. The plugin has no file to compare.
- **An error about an import that only a left out member reads is gone.** The component gets nothing from it.
- **With `pkg` external and `dep` bundled in one version,** `instanceof` is false for a trait of `dep`, which the finding allows.
- **Not read:** Vitest's browser mode as a case of its own, Firefox and WebKit, Windows, and a project whose `@ydinjs/core` is installed and not linked.

The text that `trait-flattener-plugin.md` then needs is in [its own file](trait-flattener-plugin-text.md).
