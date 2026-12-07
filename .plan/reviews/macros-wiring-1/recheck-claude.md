# #596, the repository's builds run `@ydinjs/macros`: recheck of the feature proof's findings

**Files read at `85bb905cc`**, the head of `repo/macros-wiring-1` and of #596, from `origin`, detached in slot f. Since the [feature proof](feature-proof-claude.md) at `0632e9e1d`, recorded in `12c907d2e`, there are three commits:

- `b877c7c26`, the repair of `reviewer-1`;
- `5f776eb82`, the architect's [ruling](../../macros-wiring-1/macros-wiring-ruling.md) on `reviewer-2`;
- `85bb905cc`, the repair of `reviewer-2`.

Both repairs are recorded in the [report](../../macros-wiring-1/macros-wiring-report.md)'s _After the feature proof_. `origin/main` has gained `0dae1c9ca` (#591), which the branch hasn't merged.

Written by the reviewer on 2026-12-07.

**Governing records:** decisions at `5f776eb82`: [`repo:RD-137`](../../decisions/RD-137.md) property 13, and the ruling's required property, _"Each package's `typecheck` succeeds from a clean tree, whatever the order of the other tasks."_

**Verdict: `reviewer-1` and `reviewer-2` are resolved, and nothing else that the delta reaches is broken.** **`verify` failed on `85bb905cc`, on one row outside the unit,** so the unit isn't accepted until a run on the head passes.

## `verify`

Run [47799606268](https://github.com/ausginer/material-x/actions/runs/47799606268): `scope`, `static`, `system-deps` (3), `docs`, `measurements`, `chromium` and `webkit` passed.

- **`firefox` failed** with 1 failed and 8,023 passed. The failure is core's `tests/controllers/useIntersectionObserver.browser.test.ts`, _"should observe the host by default once it connects"_: _"expected [] to deeply equal [ <test-1 …(1)></test-1> ]"_. The observer had reported no entry for the host yet.
- **It isn't the unit's.** The delta changes the Node projects' base and `nx.json`, and no browser project or core source. The same file passed in the `firefox` job on `0632e9e1d`, and it passes 3 of 3 in Firefox here, that file alone. The row's code is #560's, and no issue holds it.
- **The gate stands.** A run of `verify` on `85bb905cc` that passes, such as a rerun of the failed job, completes the acceptance below. The rows that the unit's delta affects passed in this run: the browser projects in `chromium` and `webkit`, and every Node project in `chromium`.

## `reviewer-1`

**Resolved.** `.scripts/vitest-config.ts`'s `createNodeTestBaseConfig` merges `macros()` into the test base. `createNodeTestProject` and the site's rows start from it. The browser projects still take `macros()` through their Vite configuration alone, and the declaration projects take no plugin.

- **The feature proof's probe** ([test](probes/recheck-bind-node.node.test.ts.txt), [module](probes/zz-probe-counter.ts.txt)): a module with `@bind`, imported by a test in tproc's and material-x's Node projects, now returns 1 from the detached call in both. At `0632e9e1d` it failed with _"SyntaxError: Invalid or unexpected token"_.
- **The witness,** `.scripts/macros.node.test.ts` in the `repo` project, passes. It fails to import when `createNodeTestBaseConfig` returns the test base without `macros()`, and both probe runs fail with it.
- **Every Node project, the `repo` project and the site's rows** pass, 61 files and 1,795 tests: the report's 56 and 5 files, and 1,692 and 103 tests.

The rows are Node tests, so no engine applies ([readings](checks/recheck.txt)).

## `reviewer-2`

**Resolved, on the ruling.** `nx.json`'s `targetDefaults.typecheck.dependsOn` lists the builds of the three plugins beside `^build`. `@ydinjs/macros` repeats the entry in its override. `@ydinjs/tproc` overrides `typecheck` with the entry and its own `build`, because `tests/default/motion-effects.node.test.ts` imports tproc's own build.

- **Each package's `typecheck`,** run alone after every package's build is cleaned, passes for all eleven projects: the ruling's nine, plus `@ydinjs/vite-custom-element-assets` and `size-limit-preset-rolldown`. Each run builds the three plugins first ([script](probes/recheck-clean-tree.py), [readings](checks/recheck.txt)).
- **Without the entry,** the traits plugin's and the mutator's fail with TS2307 on all three plugins' imports. This is the mutation that removes the mechanism.
- **No cycle.** The entry adds task edges only. `@ydinjs/vite-traits-plugin:typecheck` builds `@ydinjs/macros`, whose `^build` builds the traits plugin, and no build depends on a `typecheck`.

## tproc's `lint`, which the implementer raised

**It is a finding, Tier C, of #524's unit and now `main`'s, not of #596.**

- **Current behavior.** From a clean tree, `nx run @ydinjs/tproc:lint` fails with two `no-unsafe-member-access` errors at `tests/default/motion-effects.node.test.ts:52` and `:53`. The file imports `@ydinjs/tproc/default/motion-effects.js`, tproc's own build. tproc's `lint` and `lint:fix` depend on `^build` alone, so nothing builds tproc first. drag's `lint` lists its own `build` and passes the same way.
- **Evidence.** The same two errors at `993d5cd51`, `main` before #596, and at the head ([readings](checks/recheck.txt)). The import came with `9a0357551` (#524). #596 doesn't change tproc's `lint` targets, and the ruling covers `typecheck` alone.
- **Why it is a problem.** The `static` job's `just lint` passes only when nx has built tproc for another task before tproc's `lint` runs. Nothing that a consumer runs changes, so the tier is C.
- **Required property.** tproc's `lint` and `lint:fix` succeed from a clean tree, whatever the order of the other tasks.

The finding outlives #596, so the architect registers it as an issue, as [`findings.md`](../../../.agents/docs/findings.md#registering) says, or rules that #596 takes it.

## Scope

**Covered:** the delta `12c907d2e..85bb905cc`; `reviewer-1` against `RD-137` property 13 and the probe of the feature proof; `reviewer-2` against the ruling's property, for every package's `typecheck`; tproc's `lint` and drag's from a clean tree; `verify` on the head.

**Not covered:** `lint:fix`, which the implementer's transcript reads with `lint`. Every other package's `lint` from a clean tree, which the implementer's [transcript](../../macros-wiring-1/checks/reviewer-2-lint.txt) reads passing. #591 on `main`.

## Routing

- **The coordinator:** `verify` on `85bb905cc`. The findings are resolved, and the unit is accepted at `85bb905cc` once a run on it passes. I'll record that run when asked. The Firefox row of `useIntersectionObserver` failed once. The closing message proposes it for an issue.
- **The architect:** tproc's `lint` order, for registration as an issue.

## Acceptance

**Accepted at `85bb905cc`,** by the reviewer on 2026-12-07. `verify` run [47803065923](https://github.com/ausginer/material-x/actions/runs/47803065923) passed in full on `7cd1ab3c2`, the head of #596, with every job green. `7cd1ab3c2` adds only this recheck's records to `85bb905cc`. `reviewer-1` and `reviewer-2` are resolved as above. The Firefox row that failed run 47799606268 is #602 (tier C), and tproc's `lint` from a clean tree is #601 (tier C). Neither is #596's.
