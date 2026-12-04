# core's API reference has one module per subpath

**Planned 2026-12-04 by the architect** on `core/api-reference-modules-1`, from `origin/main` at `6f55b885d`. It repairs #472, read at revision 0. #472's body states the required properties and their witnesses, and this plan doesn't restate them. No decision states them, and this plan adds none: the choices below are the design of a repair, and they change no public surface of the package.

**Probes,** all at `6f55b885d`, with TypeDoc 0.28.20 and Node 26.13.1, run from `packages/core` ([transcript](checks/typedoc-modules.txt)):

- the current options, with `docs/api.ts` as the only entry point;
- [`typedoc.config.ts`](probes/typedoc.config.ts): one entry point for each `files.json` `runtime` entry, read by a TypeScript options file;
- `typedoc.json` as it is, with `--entryPoints './src/**/*.ts'`;
- [`check.ts`](probes/check.ts): a TypeDoc plugin that compares the reference's modules with `package.json`'s `exports`, loaded in the last three runs, and two mutations.

## Readings

- **One entry point for each module gives the names #472 requires, with no list.** With several entry points, TypeDoc names each module by its path from the entry points' common directory, without the extension. Both the `files.json` variant and the glob give 32 modules, from `attribute` to `utils/Typeahead`, and the check finds no difference.
- **`src/` holds the 32 runtime modules and nothing else.** `find packages/core/src -name '*.ts'` lists the same 32 paths as `files.json`'s `runtime`, at `6f55b885d`.
- **A plugin's error fails the run.** TypeDoc's CLI exits with its validation error code, 4, when the logger has an error after conversion. The plugin logs one error for each difference, and the run exits 4:
  - with `traits/validatable` left out of the entry points, it names `traits/validatable`;
  - with `/** @module piirre */` at the top of `src/traits/composition.ts`, it names `traits/composition` as missing and `piirre` as a module that isn't a subpath.
- **The warnings stay as they are, except one.** The current build has 11 warnings. With either variant, the warning that `Typeable` isn't included goes, and the other 10 stay. They are listed under [Not in scope](#not-in-scope).
- **The index lists the modules by path,** from `attribute.html` to `utils_runtime.html`, under _Modules_ in place of _Namespaces_. Module pages get new file names, such as `modules/traits_composition.html` in place of `modules/piirre.html`.
- **Nothing links to a module page.** The site's API index and material-x's `reference/api.mdx` link `api/core/index.html` only.

## Design

### The entry point is a glob

`packages/core/typedoc.json`'s `entryPoints` is `["./src/**/*.ts"]`, and `docs/api.ts` is deleted.

- **No second list of the modules exists.** `api.ts` was a hand-kept copy of `files.json`'s list. Three subpaths were added to `files.json` and not to `api.ts`, and nothing failed.
- **What it assumes:** every module under `src/` is a subpath of `exports`. That holds today. If a module that isn't exported is added, the check fails and names it, and its author excludes it in `typedoc.json`.

**Not adopted:**

- **Entry points read from `files.json`,** as the probe's `typedoc.config.ts` does. They would exclude a module that isn't exported without an `exclude`, which no module needs today. They need an options file in TypeScript in place of `typedoc.json`, and #472's property 1 names `typedoc.json`.
- **A hand-kept `entryPoints` list,** as `@ydinjs/drag`'s `typedoc.json` has. It is a second copy of `files.json`'s list.
- **`api.ts` with the namespaces renamed,** as `export * as 'traits/composition'`. It keeps the hand-kept list, and TypeDoc's names would come from the file and not from the module.

### The check is a TypeDoc plugin in core

The check that #472's witnesses require is a TypeDoc plugin, `packages/core/docs/check-exports.ts`, which `typedoc.json`'s `plugin` lists.

- **It runs in every build of the reference.** `just docs-api-build`, which the `docs` job of `verify.yml` runs through `just docs-build`, and `just docs-api-prepare`, which `just docs-dev` runs, both read `typedoc.json`. So the check reads the reference that is published, and no recipe changes.
- **It compares with `package.json`'s `exports`, not with the entry points.** The entry points come from the file system. `exports` is what an integrator imports, and tsdown writes it from `files.json`. So the check is independent of how the entry points are chosen.
- **It reads the project after TypeDoc resolves it,** the top-level modules by name, and logs one error for each difference. Each error names the subpath or the module.

**Not adopted:**

- **A node test.** core has no node test project, so a test would need one, and it would run TypeDoc a second time on the same options. It also wouldn't run in `just docs-dev`.
- **A script that reads the JSON output after the build.** Each recipe would need a second output and a second step.
- **A shared plugin under `.scripts/`, for every package's reference.** core's is the only reference that has the problem. `@ydinjs/drag`'s 13 entry points match its 13 subpaths at `6f55b885d`, and `@ydinjs/box-quad` has one entry point.

## Tasks

1. **`packages/core/docs/api.ts`:** delete it.
2. **`packages/core/typedoc.json`:** `entryPoints` is `["./src/**/*.ts"]`, and `plugin` lists `./docs/check-exports.ts`. The other options don't change.
3. **`packages/core/docs/check-exports.ts`:** the plugin of [the check](#the-check-is-a-typedoc-plugin-in-core). Its doc comment says what it compares and that it is #472's check, with `(#472)` as its one pointer. It reads core's `package.json` whatever the working directory is.
4. **The report:** `.plan/api-reference-modules-1/api-reference-modules-report.md`, with transcripts under `checks/`:
   - `aube exec just docs-api-build` from `packages/core`, with the 32 module names and the warnings;
   - #472's two witnesses, each a run that exits non-zero and the error lines. The mutations may be the probes' two, with `--exclude ./src/traits/validatable.ts` in place of the dropped entry point. Each mutation is undone before the commit;
   - the root `aube exec just docs-build` and `aube exec just docs-smoke`.

The pull request says `Closes #472`, and the architect accepts the closure on #472 before the merge.

## Not in scope

These are on `main` at `6f55b885d`, and #472 doesn't name them:

- **Nine warnings that a type is referenced but not included:** `PropsOfList`, `AttributeKeys`, `MergeValue`, `Instances`, `Statics`, `AttributeDecorator`, `Converters`, `TraitClass` and `WritablePrimitive`.
- **The warning that 12 of `typedoc.json`'s 14 `intentionallyNotExported` names are either not referenced or exported:** `$checkable`, `$disableable`, `$valuable`, `Branded`, `ConstructorStatics`, `FieldReadersFromConverters`, `FieldWritersFromConverters`, `PropsFromTraitFields`, `TraitListProps`, `TraitListStaticProps`, `TraitProps` and `TraitStaticProps`.
- **The order of the modules.** #472 states none. After the change, the index lists them by path, so `traits/linkable` is with the other traits.
