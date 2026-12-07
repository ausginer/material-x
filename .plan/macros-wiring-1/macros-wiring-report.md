# The repository's builds run `@ydinjs/macros`: the report

**Implemented 2026-12-07 by the implementer, on `repo/macros-wiring-1`,** on the coordinator's task for #568, from `origin/main` at `993d5cd51`. It implements [`repo:RD-137`](../decisions/RD-137.md) property 13. The probe is in [`probes/tsdown-library.ts`](probes/tsdown-library.ts), and its output is in [`checks/tsdown-library.txt`](checks/tsdown-library.txt).

## What changed

- **`.scripts/vite-config.ts`:** `createViteConfig` lists `macros()`. Every shared Vite configuration starts from it: material-x's, core's and drag's, which also run the flattener, box-quad's browser tests, and the root's. So the dev servers, the Vite builds and every browser test project expand macros. The node and declaration test projects take no Vite configuration and run no plugin, the flattener included, as before.
- **`.scripts/tsdown-library.ts`:** `constructLibraryTsdownPlugins` lists `macros()` first. Box-quad's, core's, drag's, tproc's and material-x's library builds take it. The order in the list doesn't matter, because the expansion is a `pre` transform and the strip a `post` one (`RD-137` properties 7 and 14).
- **The build order.** The shared configurations import `@ydinjs/macros/vite`, which resolves to the package's build. So box-quad, core, drag, tproc and material-x list `@ydinjs/macros` as an implicit dependency, as they list the flattener. `@ydinjs/macros` listed `@ydinjs/core` as one, for its tests' fixtures, and that would make a cycle. Its `lint`, `lint:fix` and `typecheck` now build core by name, as the flattener's `lint` does. `_package-builds` already built both for the tests.
- **`Justfile`:** the `typecheck` recipe's comment counts `@ydinjs/macros` among the packages whose declarations the root program reads.
- **`packages/core/tests/bind.browser.test.ts`:** a test with `@bind` on a public and on a private method, each called detached.

No source uses `@bind`. The arrow functions in the code stay, as property 13 says.

## Witnesses

- **Vite and Vitest.** Core's `bind.browser.test.ts` passes in Chromium, 2 of 2. With `plugins: []` in place of `[macros()]` in `createViteConfig`, the file fails to import: _"SyntaxError: Invalid or unexpected token"_, the decorator reaching the browser.
- **tsdown.** The probe builds a module with `@bind` with core's tsdown options and `constructLibraryTsdownPlugins()`. The JavaScript has `increment = this.increment.bind(this);` and `#decrement = this.#decrement_1.bind(this);` first, no decorator and no import, and the declarations have no field. Both detached calls count. With `CONTROL=1`, which leaves out `macros()`'s two plugins, the output keeps `@bind` and `import { bind } from "./macros/bind.js"`, and the import fails with the same `SyntaxError`.
- **Nothing else changes.** The root `just test` passes in Chromium: 280 files, 10,165 tests passed and 13 skipped. The root `just typecheck` passes, so nx found no cycle in the build order.

## Limits

- The probe builds a module under `packages/core/tests`, not a module of core's `src`, because no source uses `@bind`. The probe removes it.
- Safari, Firefox and WebKit weren't run locally. CI runs them.
