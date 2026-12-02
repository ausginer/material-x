# The manifest lists only the names a module exports when it runs — implementation report

**Implemented 2026-12-01 by the implementer** on `material-x/manifest-js-exports-1`, at the [plan](manifest-js-exports-plan.md) at `be3deb14b`, against #379 r1. The branch's `src` and `cem.config.ts` are those of `origin/main` `79d8e5da3`. **Implemented** by #391.

## What changed

- **`cem.config.ts` (MJ-1):** `createMaterialXCEMConfig` gives the analyzer one plugin, `TYPE_ONLY_EXPORTS`, and `CEMConfig` has a `plugins` field typed with the analyzer's `Plugin`. On an `ExportDeclaration` that the core exports feature has just listed, the plugin removes the exports named by the type-only specifiers, all of them when the declaration is `export type { … }`. For `export type * from` and `export type * as name from`, it removes the one export that the core feature appended last. It matches by name, because a module exports each name once, so a value specifier of the same `export { … }` stays: `ReorderEvent` of `export { ReorderEvent, type ReorderEventInit }` is the instance in the tree.
- **`packages/material-x/tests/support/build-package.node.ts` (MJ-2):** after `tsdown`, the node project's build runs `custom-elements-manifest analyze --config cem.config.ts`, as `just build-cem` does, and reports its failure as the other two steps do. The module's comment says so.
- **`packages/material-x/tests/manifest-exports.node.test.ts` (MJ-3):** one row per runtime entry of `files.json`. It finds the manifest module `src/<entry>.ts`, reads `<entry>.js` at the package root with `rolldown/parseAst`, and expects the list of `kind: "js"` exports whose name the built module's `export` statements don't give to be empty, so a failure names the entry and the names. A manifest without the entry's module fails `toBeDefined`, and a missing built file fails the read.

The plan doesn't name the row's iteration. It iterates over `files.runtime` rather than over the manifest's modules, so a manifest that lacks an entry's module fails the row instead of passing it with nothing to check.

## Readings

- **The witness before the plugin:** with the row and the build step and without the plugin, the row fails 8 of 25 entries with the 17 names of #379's _What happens_, and passes the rest, which hold `ReorderEvent`, `label` and each `default` ([`checks/witness-before.txt`](checks/witness-before.txt)). Vitest prints the identical failures of `text-field/text-field` and `text-field/multiline-text-field` once.
- **After the plugin:** the node project passes, 69 of 69 in 5 files ([`checks/witness-after.txt`](checks/witness-after.txt)). Before each run, `custom-elements.json` was deleted, so each run read only the manifest that its own build wrote.
- **The manifest's diff:** the plugin removes exactly the 17 exports, from 44 of `kind: "js"` to 27, and the rest of the manifest is identical ([`checks/manifest-diff.txt`](checks/manifest-diff.txt)).
- **The forms no entry uses:** [`probes/type-only-forms.ts`](probes/type-only-forms.ts) runs the analyzer on one module with each form of `export` ([reading](checks/type-only-forms.txt)). The plugin removes `export type *`, `export type * as typesNs`, `type A as B` beside `v`, the local `type L` beside `local`, and `export type { M }`, and keeps `export * as valuesNs`, `export *`, `v` and `local`.

## Checks

- The node project in Chromium's job, as above. No browser row changes.
- `fmt`, `lint-fix`, `fmt` and `lint` on the two test files from `packages/material-x`, and with `oxfmt`, `oxlint` and ESLint on `cem.config.ts` at the root: clean. `.plan/` is outside both linters, which find no file there; the probe is formatted only.
- `tsc -p tsconfig.json --noEmit` at the root, which includes `cem.config.ts`, and `just typecheck` in `packages/material-x`: clean.

## Not done

- `ReorderEvent`'s pointer at `./reorder-event.ts` (`repo:RF-118`), as the plan leaves it.
- `custom-elements.json` is a build output and isn't committed.
