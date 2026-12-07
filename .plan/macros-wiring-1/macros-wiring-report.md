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

## After the feature proof, 2026-12-07

- **[`reviewer-1`](../reviews/macros-wiring-1/feature-proof-claude.md#reviewer-1).** The Node test projects now expand macros as well: `.scripts/vitest-config.ts`'s `createNodeTestBaseConfig` adds `macros()` to the test base. `createNodeTestProject` starts from it, so tproc's, the traits plugin's, the mutator's, macros' and the repository's projects, and material-x's and drag's `*.node.test.ts` files, take it. So do the site's rows. The declaration projects still run no plugin, because they only typecheck. A browser project takes `macros()` through its Vite configuration and not through the test base, so no project lists the plugin twice. This replaces the last sentence of the first item of _What changed_.
- **The witness.** `.scripts/macros.node.test.ts`, in the repository's Node project, imports [`fixtures/macros/counter.ts`](../../.scripts/fixtures/macros/counter.ts), a class with `@bind` on a method, and calls the method detached. It passes. When `createNodeTestBaseConfig` returns the test base without `macros()`, the file fails to import with _"SyntaxError: Invalid or unexpected token"_ ([transcript](checks/reviewer-1-mutation.txt), [script](probes/reviewer-1-mutate.py)).
- **Nothing else changes.** Every `node/*` project and the `repo` project pass: 56 files and 1,692 tests. The site's rows pass in Chromium, 5 files and 103 tests. The root `just typecheck` passes.
- **[`reviewer-2`](../reviews/macros-wiring-1/feature-proof-claude.md#reviewer-2),** on [the ruling](macros-wiring-ruling.md). `nx.json`'s `targetDefaults.typecheck.dependsOn` lists the builds of `@ydinjs/vite-custom-element-assets`, `@ydinjs/vite-traits-plugin` and `@ydinjs/macros` as one `projects` entry beside `^build`. `@ydinjs/macros` overrides `typecheck.dependsOn`, so its `project.json` lists the same entry. `@ydinjs/tproc` now overrides it as well, with the same entry and its own `build`. tproc's `tests/default/motion-effects.node.test.ts` imports `@ydinjs/tproc/default/motion-effects.js`, its own build, so from a clean tree its typecheck failed with TS2307 even with the entry. That import was there before this unit, and its own `build` repairs it, as `@ydinjs/macros`' own `build` does for macros.
- **The witness.** For each project, every package's build is cleaned, and then `nx run <project>:typecheck --skipNxCache` runs alone ([transcript](checks/reviewer-2-typecheck.txt), [script](probes/reviewer-2-clean-tree.py)). All nine projects pass: box-quad, core, drag, macros, material-x, mutator, site, tproc and vite-traits-plugin. The script's `unfixed` mode takes the entry out of the three files. Then seven of them fail with TS2307 on a plugin's import, the traits plugin among them. Only material-x and the site pass, because their dependencies order all three plugin builds.
- **`lint` and `lint:fix` don't need the entry** ([transcript](checks/reviewer-2-lint.txt)). Run the same way with the typecheck repair in place, they pass for every project except tproc, and `lint:fix` changes no file. tproc's `lint` fails on the same self-import: `no-unsafe-member-access` reads its values as `error` typed. That gap was there before this unit and the ruling doesn't cover it, so this pass leaves it as it is. Giving tproc's `lint` and `lint:fix` its own `build`, as drag's do, would repair it. The transcript lists `lint:fix`'s dependencies but not the `lint:fix` task itself, because the script's pattern doesn't match how nx prints that task's name.
- **The root `just typecheck` passes.**
