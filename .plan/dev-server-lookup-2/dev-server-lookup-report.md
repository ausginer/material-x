# #707's repair: the dev server's lookup of a dependency's macro

The implementer's report for [#707](https://github.com/ausginer/material-x/issues/707) r2, on `macros/dev-server-lookup-2`, from `e4702aa82`. It implements [`RD-163`](../decisions/RD-163.md) properties 1 to 5, which supersede `RD-137` property 3's _"The bundler resolves it where it gives a file"_ for an import that a dev server's dependency optimizer serves as its copy. Read with Vite 8.4.0-beta.1 and Node v26.13.1, on 2026-12-12.

## The change

- `packages/macros/src/vite.ts`. `ExpansionContext` gains `environment?: Environment`, Vite's type. A Vite 8 hook's `this` fits it unchanged, and so do tsdown's and rolldown's, which have no environment (property 3). In `lookupFrom`, when the context's environment is a dev environment (`mode === 'dev'`, as Vite's own types recommend) and its `depsOptimizer.isOptimizedDepFile` takes the resolved file, the file is the `src` of the entry of `depsOptimizer.metadata.depInfoList` whose `file` is the resolved file (property 1). `depInfoList` holds the entries of `optimized`, `discovered` and `chunks`, and Vite's own `optimizedDepInfoFromFile` searches it. When no entry with that `file` has a `src`, the lookup throws `macro-unresolved`, with the message `'<specifier>' resolves to an optimized copy whose source the optimizer doesn't name` (property 2). Everything after that is `RD-137` property 3's lookup, unchanged: the `.macro` sibling, the watch, the real path, `allow` and the own-package exception. The plugin has no `config` hook, so `optimizeDeps` is untouched (property 4).
- `packages/macros/README.md`. A paragraph after the one on how the import resolves, in _Where macros may come from_, and a sentence on the context's `environment` in _Reading another module as the build expands it_ (property 5).
- `packages/macros/tests/plugin.node.test.ts`. Nine witnesses under _the dev server's dependency optimizer_. Each serves a fixture tree through Vite's dev server in middleware mode with `transformRequest`, with the optimizer as configured by default unless the witness says otherwise. The exception is property 2's second witness, which calls `api.expand` with a constructed context.
- `@ydinjs/vite-traits-plugin` needs no change. Its `load` passes its hook's own context to `api.expand`.

## Witnesses, and each without the fix

Run against `vite.ts` at `e4702aa82`, with the witnesses in place, 8 of the 9 fail:

| Property | Witness | Without the fix |
| --- | --- | --- |
| 1 | `dependency/mark.js`'s decorator, `allow: ['dependency']`, is served expanded, without `@mark` | `[false, true]`: served unexpanded |
| 1 | `@bind` from `@ydinjs/macros` under `node_modules`, `allow` empty, is served with `m = this.m.bind(this);`, without `@bind` | `[false, true]` |
| 1 | a call macro of a dependency that `allow` names is served with its replacement | the call is served as written |
| 1 | `allow: []`: the decorator fails with `macro-not-allowed` and `dependency` | served with no error |
| 1 | `allow: []`: a call of a name that the sibling exports fails the same way | served with no error |
| 2 | `cacheDir` at the tree's `.cache/vite`: the decorator is served expanded | served unexpanded |
| 2 | `api.expand` with a context whose optimizer takes the file and names no `src` for it fails with `macro-unresolved` and the specifier | resolves `undefined` |
| 3 | a dev server's plugin whose `transform` calls `api.expand(this, code, id)`, with no `macros()` among the server's plugins, gets the expansion | `undefined` |
| 4 | with `macros({ allow: ['dependency'] })`, the resolved `optimizeDeps.include` and `exclude`, top level and the client environment's, equal those without `macros()` | passes: the base adds nothing either |

Property 4's witness guards against a rejected design, so it can't fail at the base. Three mutations of the fixed `vite.ts` each fail their witnesses, and only those:

- **M1.** The lookup recognizes a copy by `file.includes('/node_modules/.vite/')` instead of `isOptimizedDepFile`. Property 2's two witnesses fail.
- **M2.** A copy with no named `src` gives no macro instead of throwing. Property 2's `macro-unresolved` witness fails.
- **M3.** The expansion plugin's `config` hook adds `allow` to `optimizeDeps.exclude`. Property 4's witness fails.

#708's two probes, run twice each on the repair after `aube exec just build`, report `decorator removed; expanded` on both _dev server, default optimizer_ lines, and `fails: [macro-not-allowed] macros of 'dependency'` on the reviewer's probe's line: [output](checks/probes-on-repair.txt).

## Verification

From `packages/macros`, after `aube exec just build` there and in `packages/vite-traits-plugin`:

- `aube exec just test`: 5 files, 229 tests passed. The existing tests under _where a macro may come from_ and _a dependency's call macros_ pass unchanged.
- `aube exec just typecheck`: clean, in `packages/macros` and `packages/vite-traits-plugin`.
- `packages/vite-traits-plugin`'s `aube exec just test`: 13 files, 314 tests passed.
- `aube exec just lint` on `src/vite.ts` and `tests/plugin.node.test.ts`: clean. `aube exec oxfmt --check` from the root: clean. `git diff --check`: clean.

**A stale build fails the package's tests.** With the root build files of `packages/macros` and `packages/vite-traits-plugin` as this worktree held them, which ignore rules keep out of git, `example/` failed the typecheck. It reads `@ydinjs/macros` through its build, which had no call macros. `tests/builds.node.test.ts` failed 17 tests, at `e4702aa82` too, because it imports `@ydinjs/vite-traits-plugin` through its build. Both pass after the two builds. CI builds before it tests, so this is a property of a local checkout, not of the change.

## Limits

- Read only with the client environment, the dev server's default. A server environment with its optimizer enabled reads its own optimizer through the same `this.environment`, but no witness serves one.
- Not read: Vite's bundled dev mode (`experimental.bundledDev`) and Vitest's browser mode, as `RD-163` _Not read_ says.
- The expansion's own skip of a module under `/node_modules/.vite/` is a path test, and `RD-163` doesn't decide it. With `cacheDir` elsewhere, the dev server gives the expansion an optimized copy to read. That copy is bundled output, and the transform leaves it alone unless its text has a decorator or a static import. No witness covers that case.

## The remediation of the feature proof

On [the feature proof](../reviews/dev-server-lookup-2/feature-proof-claude.md) at `06412a758`, and `RD-163` as the architect amended it at `7f4dcf0e7` (property 6, property 5's new sentence) and #707 r3. [Runs](checks/remediation-runs.txt).

- **reviewer-1, property 6.** `expandWith` no longer tests a module's path for `/node_modules/.vite/`. It returns `undefined` when the dev environment's optimizer takes the module's file with `isOptimizedDepFile`, after the cheaper tests. A new `optimizerOf(context)` gives the optimizer to the expansion's skip and to the lookup alike. A context without an environment, or an environment without an optimizer, skips nothing as a copy. The README's dev-server paragraph adds that the optimizer's own modules, its copies and the chunks that they share, aren't expanded, wherever `cacheDir` puts them. This decides the case that the first round's _Limits_ left open: the path skip.
- **Property 6's witness:** the reviewer's probe-3 tree. `lib`'s class carries `@dec` from `deco`, which `lib2` imports too and `main.ts` doesn't. A first server writes the optimizer's cache, and a second serves `lib`'s copy. The copy on disk imports `dec` from `./deco-<hash>.js`, and the copy is served with `@dec` kept and no error, under `cacheDir` at `<tree>/.cache/vite` and under the default. With the path test back (M-6, the code at `3e7ad783b`), the `.cache/vite` case fails and the default case passes.
- **reviewer-2, #707 r3 property 1's warm-cache witness.** After a first server has served `main.ts` and its optimizer's `_metadata.json` lists `dependency/mark.js` as optimized, a second server on the same tree serves `main.ts` expanded. Its optimizer holds the entry in `optimized`, not in `discovered`. With the lookup searching only `metadata.discovered` (M-discovered-only), this witness fails. So does the constructed-context witness of property 2, with a `TypeError`, because its context has no `discovered`, as the feature proof saw. The two witnesses are separate rows.
- **Waiting for the cache.** A first server waits until its cache's `_metadata.json` lists the expected entries as optimized, polled for up to 10 s, before it closes. A fixed delay isn't used.
- **Verification:** both root builds rebuilt. `packages/macros`' tests: 5 files, 232 passed. `packages/vite-traits-plugin`'s tests: 13 files, 314 passed. Typecheck clean in both. `just lint` on `src/vite.ts` and `tests/plugin.node.test.ts` clean. `aube exec oxfmt --check` from the root and `git diff --check` clean.
