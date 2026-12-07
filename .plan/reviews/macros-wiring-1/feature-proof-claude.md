# #596, the repository's builds run `@ydinjs/macros`: feature proof

**Files read at `0632e9e1d`**, the head of `repo/macros-wiring-1` and of #596, from `origin`, detached in slot f. The branch starts at `993d5cd51` on `main` (#579), and `main` is still there.

Written by the reviewer on 2026-12-07.

**Governing records:** #568, and [`repo:RD-137`](../../decisions/RD-137.md) property 13 at `0632e9e1d`, decisions at `0632e9e1d`. Also the implementer's [report](../../macros-wiring-1/macros-wiring-report.md), [probe](../../macros-wiring-1/probes/tsdown-library.ts) and [output](../../macros-wiring-1/checks/tsdown-library.txt).

**Verdict: findings.** The Vite and Vitest browser configurations and the tsdown library builds run the plugin, and their witnesses are sound in Chromium, Firefox and WebKit.

- **[`reviewer-1`](#reviewer-1), Tier C, high priority:** the shared Vitest configuration's Node projects don't run the plugin. A module with `@bind` that a Node test imports fails to parse there, so tproc's code, whose tests are all Node tests, can't use `@bind`. Property 13 says it may.
- **[`reviewer-2`](#reviewer-2), Tier C, pre-existing and widened:** the traits plugin's `typecheck` reads `.scripts/vite-config.ts` and builds none of the packages it imports. #596 adds `@ydinjs/macros/vite` to them, a package that lists the traits plugin as a dependency.

**`verify` passed on `0632e9e1d`:** run [47793561117](https://github.com/ausginer/material-x/actions/runs/47793561117), every job. Core's `bind.browser.test.ts` passed in its `firefox` and `webkit` jobs, 2 of 2 in each. Its `records` job was skipped.

## Findings

### reviewer-1

**Tier C, high priority. The shared Vitest configuration's Node projects run no `macros()`, so a module of the repository with `@bind` can't run in them.**

- **Current behavior.** `.scripts/vitest-config.ts`: `createNodeTestProject` merges only `createTestBaseConfig`, whose plugins are `[oneShotTestExecution()]`. `createViteConfig`, which now lists `macros()`, reaches the browser projects only. The Node projects are tproc's whole suite, the traits plugin's, the mutator's, the site's rows, the repository's `.scripts` project, and material-x's and drag's `*.node.test.ts` files. The report says: _"The node and declaration test projects take no Vite configuration and run no plugin, the flattener included, as before."_ Meanwhile tproc's library build takes `macros()` through `constructLibraryTsdownPlugins`.
- **Evidence.** [Probe](probes/bind-node.node.test.ts.txt) with its [module](probes/zz-probe-counter.ts.txt) ([output](checks/probes.txt)): a module with `@bind` on a method, imported by a test file and called detached.
  - In tproc's and material-x's Node projects, the import fails: _"SyntaxError: Invalid or unexpected token"_.
  - The same files in core's browser project, in Chromium, return 1 from the detached call.
  - Node 26.13.1 doesn't parse the decorator. If it did, `bind` would throw _"@bind runs only through @ydinjs/macros"_.
- **Why it is a problem.** `RD-137` property 13: _"That unit wires the plugin into the shared Vite, Vitest and tsdown configurations. From then on, new code in the repository may use `@bind`."_ The Node projects are part of the shared Vitest configuration. A tproc module with `@bind` builds, and every tproc test that imports it fails. The same holds for any material-x or drag module that a Node test imports. Nothing that a consumer runs changes, so the tier is C. The decision's own property is unmet for every package whose tests run in Node, so the priority is high.
- **Required property.** Each shared Vitest project that runs the repository's source expands `@bind`. Otherwise the decision names the projects that don't, which is an architect's call.

### reviewer-2

**Tier C, pre-existing, and #596 widens it. `@ydinjs/vite-traits-plugin`'s `typecheck` reads `.scripts/vite-config.ts` and orders no build of what that file imports. #596 adds `@ydinjs/macros/vite`, and `@ydinjs/macros` lists the traits plugin as an implicit dependency.**

- **Current behavior.** The traits plugin's `tsconfig.json` includes `vitest.config.ts`. That file imports `.scripts/vitest-config.ts`, which imports `.scripts/vite-config.ts`. Its `typecheck` target has `nx.json`'s default `^build`, and the traits plugin lists no implicit dependency, so the target builds nothing first. `.scripts/vite-config.ts` imports `@ydinjs/vite-custom-element-assets` and `@ydinjs/vite-traits-plugin`, and at the head also `@ydinjs/macros/vite`, which resolve to their builds.
- **Evidence.** After `aube run clean:build`, `tsrs -p tsconfig.json --noEmit` in `packages/vite-traits-plugin` gives TS2307 for all three imports at `0632e9e1d` ([output](checks/probes.txt)). With `.scripts/vite-config.ts` as at `993d5cd51`, it gives TS2307 for two. The root `just typecheck` from a clean tree passed here, 20 tasks of 20, so whether the traits plugin's check runs after those builds depends on nx's order. The coordinator relays a run in which it didn't: #580's records-only `verify`, whose `records` job runs `just typecheck` with no lint before it, failed on the assets plugin's import.
- **Why it is a problem.** A gate fails on correct code depending on task order. For the two earlier imports, an implicit dependency on the assets plugin, plus the plugin's own build, would order them. The traits plugin can't list `@ydinjs/macros` the same way, because `@ydinjs/macros` lists it, and nx would refuse the cycle. That is why #596's import is more than a third copy of the gap. Nothing that a consumer runs changes, so the tier is C.
- **Required property.** The traits plugin's `typecheck` succeeds from a clean tree, whatever the order of the other tasks.

## The wiring against property 13

- **Vite and Vitest's browser projects.** `createViteConfig` lists `macros()`, and `createMaterialXViteConfig` and `createCoreViteConfig` merge it, with `mergeConfig` concatenating the plugin lists. Every browser project of material-x, core, drag and box-quad, the root's Vite configuration and Storybook all start from it. Storybook reads material-x's `vite.config.ts`. The site reads material-x's build, and size-limit reads the built entries.
- **tsdown.** `constructLibraryTsdownPlugins` lists `...macros()` first, for box-quad, core, drag, tproc and material-x, and `tsdown-component.ts` takes it.
- **Build order.** The nx graph has no cycle: core and tproc depend on `@ydinjs/macros`, which depends on the traits plugin only. `@ydinjs/macros`' `lint`, `lint:fix` and `typecheck` build core by name. Its own suite passes, 111 of 111.
- **The arrow functions stay.** No source uses `@bind`, and the only use is core's new test.

## Readings and mutations

All in the local container ([output](checks/probes.txt)).

| Row or probe | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| core's `bind.browser.test.ts`, unmutated | 2 of 2 | 2 of 2 | 2 of 2 |
| the same, with `plugins: []` in `createViteConfig` | fails to import: _"SyntaxError: Invalid or unexpected token"_ | fails: _"illegal character U+0040"_ | fails: _"Invalid character: '@'"_ |

- **Repeated in the three engines:** the mutation that removes the mechanism. Each engine parses the decorator differently, and each fails.
- **The tsdown probe, repeated in Node:** unmutated, the JavaScript has the two bound fields and no decorator or import, and both detached calls count (`1` and `0`). With `CONTROL=1`, the build keeps `@bind` and the import, and fails with _"Invalid or unexpected token"_. Both runs match the implementer's [output](../../macros-wiring-1/checks/tsdown-library.txt).
- **Read from the implementer's record:** the root `just test` in Chromium, 280 files.

## Scope

**Covered:** the delta `993d5cd51..0632e9e1d`; property 13 against every shared Vite, Vitest and tsdown configuration; the nx graph and the traits plugin's `typecheck` from a clean tree; core's row and its mutation in the three engines; the tsdown probe; `verify` on the head.

**Not covered:** `@bind` in a `.tsx` story, since no story uses it. The Safari project, which no local engine runs. The size bench, since no source uses `@bind`. The cause of #580's `records` failure beyond the traits plugin's own targets, as the coordinator scoped it.

## Routing

- **The implementer:** `reviewer-1`, unless the architect rules that property 13 leaves the Node projects out.
- **The architect:** whether property 13 covers the Node projects, if the implementer's _"as before"_ is meant as a reading of it. Also `reviewer-2`: the traits plugin's `typecheck` and the dependency that #596 can't express as an implicit one, and whether it may outlive the branch.
- **The coordinator:** #596 isn't accepted at `0632e9e1d`.
