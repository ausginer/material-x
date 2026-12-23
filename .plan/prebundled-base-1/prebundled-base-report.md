# A pre-bundled package's base and traits on the dev server (#966)

**Implements** #966 r1, from `origin/main` at `c0c661a77`, under `repo:RD-26` property 5. The behavior is in [`trait-flattener-plugin.md`](../../.agents/docs/trait-flattener-plugin.md).

## What changed

- **The loader reads the package's own file.** An import that resolves to the dependency optimizer's copy gives the `src` of the optimizer's entry for it, the rule that `repo:RD-163` property 1 sets for macros.
- **The plugin asks the optimizer which modules are its own,** in place of a test for `/node_modules/.vite/`, as `repo:RD-163` property 6 does. With `cacheDir` moved, the flattener transformed the copies.
- **A trait that a package's own tuple alias lists is linked through a package specifier** on the dev server. Once the package's `.d.ts` is read, such a list resolves, and a link by path loaded a second instance of the package beside the copy, which property 4 refuses. At `c0c661a77` the dev server refused such a component.

## Evidence

- **The witnesses** are in `packages/vite-traits-plugin/tests/optimizer.node.test.ts`: 9 rows, each with the default `cacheDir` and with one outside `node_modules`. With the source of `c0c661a77`, 17 of the 18 fail. The one that passes is the untransformed copy under the default `cacheDir`.
- **Mutations,** each failing the rows named:
  - the loader keeps the copy's path: 16, all but the untransformed copy;
  - the path test in place of the optimizer's check: the untransformed copy with `cacheDir` moved;
  - no package specifier for a tuple alias's trait: the 4 alias rows;
  - no reading of `exports` for the subpath: the 2 rows whose alias is in another module.
- **A page in Chromium** ([probe](probes/page.ts.txt), [readings](checks/page.txt)), on the first and the next start with both `cacheDir`s: the class extends the page's own `Base`, `instanceof` holds for both traits, no request fails, and the page loads once.
- **The served modules beside the build** ([probe](probes/served-modules.ts.txt), [readings](checks/served-modules.txt)).
- **The plugin's 388 tests and `@ydinjs/macros`'s 280 pass.** `@ydinjs/core` and `@ydinjs/material-x` build to the same 754 files, byte for byte, with the plugin of `c0c661a77` and with this one.

## Limits

- **A trait module that a package's tuple alias lists and the package doesn't export** builds, and the dev server fails with Vite's error that the subpath isn't exported. No specifier reaches the module in a copy, and its path gives a second instance, so the build's result and property 4 can't both hold. At `c0c661a77` the dev server refused it too.
- **A linked package, outside `node_modules`, that `optimizeDeps.include` names:** reading its base's import of another package registers that package with the optimizer, because Vite registers an import from any module outside `node_modules`. The component is served on the first start, and no reload was logged.
- **Not read:** `@ydinjs/core` itself installed under `node_modules`, and Vitest's browser mode.
