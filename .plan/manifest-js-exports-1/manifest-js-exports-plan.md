# The manifest lists only the names a module exports when it runs — plan

**Planned 2026-12-01 by the architect, on `material-x/manifest-js-exports-1`,** for #379, requested by the coordinator. Read at `origin/main` `e36ded7a8`. The finding's body is the contract. This plan holds the design, the readings and the work list, and restates no property or witness. No decision is minted: the repair changes how the manifest is generated, and no public surface or package contract beyond what #379 requires.

## Readings

1. **The 17 names reproduce at `e36ded7a8`.** After `just build-prepare`, `build-lib` and `build-cem` in `packages/material-x`, [`probes/js-exports.ts`](probes/js-exports.ts) ([reading](checks/js-exports.txt)) checks 44 exports of `kind: "js"` against the names each built module exports, and finds 17 that aren't exported: the finding's list. `ReorderEvent`, `label` and each `default` pass.
2. **The analyzer has no notion of a type-only export.** `@custom-elements-manifest/analyzer` 0.11.0, the registry's latest on 2026-12-01, adds an export of `kind: "js"` for each specifier of an `ExportDeclaration` in `src/features/analyse-phase/exports.js`, and reads neither the declaration's nor a specifier's `isTypeOnly`. It reads `isTypeOnly` only for imports, in `collect-imports.js`. No option of its configuration filters exports. This answers the finding's first _Not read_ question.
3. **A type-only re-export is always marked in the source.** `tsconfig.base.json`, which material-x extends, sets `verbatimModuleSyntax`, so a re-export of a type without `type` doesn't compile. The syntax tells every type-only export apart, and the analyzer's TypeScript node has it: `ExportDeclaration.isTypeOnly` for `export type { … }` and `export type * from`, and `ExportSpecifier.isTypeOnly` for `type` inside `export { … }`.
4. **A plugin runs after the analyzer's own features.** `create.js` merges `[...FEATURES, ...plugins]`, so a configured plugin's `analyzePhase` sees each node after the core `exports` feature has added that node's exports to the module document.
5. **No test reads the manifest, and the node project doesn't generate it.** The node project's global setup, `tests/support/build-package.node.ts`, runs what `build-prepare` and `build-lib` run, not `build-cem`. `custom-elements.json` is then whatever an earlier `just build` left, or absent.
6. **Nothing in the repository reads the manifest's exports.** Storybook's `.storybook/docs/` reads its declarations, not `exports`.

## Design

- **MJ-1 — An analyzer plugin drops type-only exports.** `createMaterialXCEMConfig` in the root `cem.config.ts`, which both the root and the package configurations call, adds a plugin. In its `analyzePhase`, for an `ExportDeclaration` that is type-only, it removes every export that the core feature added for that declaration; for one that isn't, it removes the exports of its type-only specifiers. It applies to a re-export and to a local `export { type X }` alike, because the core feature lists both. `CEMConfig` gains the analyzer's `plugins` field. The plugin's form, and whether it matches by node or by name, is the implementer's, as long as a value export of the same declaration stays.
- **MJ-2 — The node project generates the manifest it tests.** The global setup's build runs the manifest generation after `tsdown`, with the package's `cem.config.ts`, as `just build` does, and a failure there is reported as a build failure is today. The row then reads the manifest of the tree under test, never one an earlier build left.
- **MJ-3 — The witness is a node row.** It is a `*.node.test.ts` under `packages/material-x/tests/`, beside `package-entries.node.test.ts`, which already reads built modules with `rolldown/parseAst`. For each module of the built manifest, it maps `src/<entry>.ts` to `<entry>.js` at the package root, collects the names that module's `export` statements give, and fails on each export of `kind: "js"` that isn't among them, naming the module and the name. A manifest without a module or a module without its built file fails the row.

## Rejected

- **Filtering the manifest against the built JavaScript.** It makes the manifest's generation depend on `build-lib`'s output and order, and the repair would be the witness's own comparison, which then proves nothing about the generation.
- **Moving the types out of the entries.** `repo:RD-79` property 3 has the entries re-export their accessors' types, and the declaration surface is right. Only the manifest misreads it.
- **Waiting for an analyzer release.** 0.11.0 is the latest, and nothing says a release will read `isTypeOnly`. A report upstream is the owner's choice and doesn't block this repair.

## Not in scope

- `ReorderEvent`'s pointer at `./reorder-event.ts`, a module that isn't an entry: `repo:RF-118`'s note of 2026-11-27 leaves it to the first release's manifest.
- A type that an entry declares itself, which the analyzer doesn't list, and the manifest's other kinds of export.

## Work list

1. The plugin and the `plugins` field in `cem.config.ts` (MJ-1).
2. The manifest generation in `tests/support/build-package.node.ts` (MJ-2), and its comment.
3. The node row (MJ-3). Before step 1, it fails with the 17 names of the finding; after it, it passes. The implementer records both readings.
4. A note on the unit in this directory, and `Closes #379` in the pull request. The pull request's `custom-elements.json` is a build output and isn't committed, as now.

## Checks

The node project, format, lint and typecheck of the changed files, in Chromium's job as `handoff.md` says. No visual row changes, so no `record-baselines`.
