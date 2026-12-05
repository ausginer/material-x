# core's API reference has one module per subpath: report

**Implemented 2026-12-04** on `core/api-reference-modules-1`, from the [plan](api-reference-modules-plan.md) at `fc6417d01`, with `origin/main` at `348b564c4` merged first. It repairs #472, read at revision 0. Tasks 1 to 4 are done as the plan states them, with no deviation.

## What changed

- **`packages/core/docs/api.ts`** is deleted.
- **`packages/core/typedoc.json`:** `entryPoints` is `["./src/**/*.ts"]`, and `plugin` lists `./docs/check-exports.ts`. The other options are unchanged.
- **`packages/core/docs/check-exports.ts`** is the TypeDoc plugin of the check. On `resolveEnd`, it compares the project's top-level module names with the subpaths of core's `package.json` `exports`, other than `./package.json`, each without its leading `./` and `.js` extension. It logs one error for each subpath with no module and for each module that is no subpath. TypeDoc's CLI then exits with 4. The plugin imports `package.json` as a JSON module, so it reads core's manifest whatever the working directory is.

## Verification

From `packages/core`, unless stated otherwise:

- **`aube exec just docs-api-build`** exits 0 with 0 errors and 10 warnings. The reference has 32 modules, from `attribute` to `utils/runtime`, each named by its subpath, such as `traits/composition` and `traits/attribute-traits`. `traits/nameable`, `traits/typeable` and `traits/validatable` are among them. The warning that `Typeable` isn't included is gone. The other 10 warnings are the ones the plan lists under _Not in scope_. Transcript: [`checks/docs-api-build.txt`](checks/docs-api-build.txt).
- **Witness of property 1:** with `--exclude ./src/traits/validatable.ts`, the run exits 4 and logs `No module for the subpath traits/validatable`. Transcript: [`checks/witness-validatable.txt`](checks/witness-validatable.txt).
- **Witness of property 2:** with `/** @module piirre */` at the top of `src/traits/composition.ts`, the run exits 4 and logs `No module for the subpath traits/composition` and `The module piirre is no subpath of exports`. The mutation was undone before the commit. Transcript: [`checks/witness-piirre.txt`](checks/witness-piirre.txt).
- **From the repository root, `aube exec just docs-build`** exits 0, and **`aube exec just docs-smoke`** passes 173 of 173 pages. Transcript: [`checks/docs-build-smoke.txt`](checks/docs-build-smoke.txt).
- **`check-exports.ts`:** `just fmt`, `just lint-fix`, `just fmt` and `just lint` pass, and `just typecheck` passes for core. `typedoc.json` is formatted.

## Open

- The architect accepts the closure on #472 before the merge, as the plan says.
- The 10 remaining warnings and the order of the modules stay as the plan's _Not in scope_ lists them.
