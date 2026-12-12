# The dev server's lookup of a dependency's macro (#707 r2, #718, `repo:RD-163`): feature proof

**Files were read at:** `3e7ad783b` (`macros/dev-server-lookup-2`, slot `e`, detached, clean), PR #718. **Diff reviewed:** `origin/main...3e7ad783b`: `e4702aa82` (`RD-163`), `f229f47f2` (the repair) and `3e7ad783b` (the status sentences).

**Governing records:** #707 r2, read with `node .scripts/finding.ts 707 r2`, with the decisions that it names read at `3e7ad783b`: [`repo:RD-163`](../../decisions/RD-163.md) properties 1 to 5, and [`repo:RD-137`](../../decisions/RD-137.md) properties 3 and 7 with the new supersession paragraph. The implementer's [report](../../dev-server-lookup-2/dev-server-lookup-report.md).

**Lens:** feature proof. `@ydinjs/macros` has only node tests, which no browser engine runs, so the engines rule's Firefox and WebKit reading has no affected file here. The affected files are `packages/macros/tests/plugin.node.test.ts`, the package's other test files, and `packages/vite-traits-plugin`'s, whose `load` calls `api.expand` (`RD-163` property 3). The review repairs nothing and amends no record. The evidence is in [`checks/`](checks/).

**Verdict: not accepted.** The repair does what #707 asks with Vite's default `cacheDir`: the nine witnesses pass, and the mutation that removes the optimizer's case fails all eight witnesses that can fail. But with `cacheDir` outside `node_modules/.vite/`, a case that `RD-163` names and witnesses, the dev server now fails a dependency's optimized copy that it served before (§[reviewer-1](#a-moved-cachedir-fails-a-copy-whose-decorator-comes-from-a-shared-chunk-reviewer-1)). That turns on what the decision leaves undecided, so it goes to the architect. One record of the optimizer's metadata, the one that a second server start reads, has no witness (§[reviewer-2](#no-witness-reads-an-entry-from-the-optimizers-optimized-record-reviewer-2)). `verify` run 48904551587 on `3e7ad783b` was in progress when this was written: `static` succeeded, and `chromium`, `firefox` and `webkit` were running.

## Scope

**Covered.**

- `packages/macros/src/vite.ts`, `README.md` and `tests/plugin.node.test.ts`, against `RD-163` properties 1 to 5 and #707 r2's witnesses.
- **Unmutated, slot `e`,** after `aube exec just build` in `packages/macros` and `packages/vite-traits-plugin`: `packages/macros`, `Test Files 5 passed (5)`, `Tests 229 passed (229)`; `packages/vite-traits-plugin`, `Test Files 13 passed (13)`, `Tests 314 passed (314)`. These match the report.
- **Five mutations** of the lookup ([runner](checks/feature-proof-mutations.sh), [output](checks/feature-proof-mutations.txt)), and three probes on real dev servers ([probe](checks/optimizer-records.probe.node.test.ts), [output at the head, at the base and under one mutation](checks/optimizer-records.probe.txt)).
- The two limits that the report states (§[The report's limits](#the-reports-limits)).
- The README's two passages (property 5).

**Not covered.** Vite's bundled dev mode, Vitest's browser mode and a server environment with its optimizer enabled, which `RD-163` doesn't read either. Whether published packages ship native decorators, which reviewer-1's consequence depends on.

## Findings

### A moved `cacheDir` fails a copy whose decorator comes from a shared chunk (reviewer-1)

- **Tier:** A, and the change introduces it. It is routed to the architect, because `RD-163` doesn't decide which part of the code is wrong.
- **What happens:** `expandWith` still skips a module whose path contains `/node_modules/.vite/` (`vite.ts:275`, from #579). With `cacheDir` elsewhere, as #707's property 2 witness sets it, the dev server gives the expansion the optimizer's copies to transform. A copy that keeps a decorator, and whose decorator names an import, has that import looked up. When two optimized dependencies share a third that the application doesn't import, the optimizer writes the third as a shared chunk, and the copy imports the decorator from `./<name>-<hash>.js`. `isOptimizedDepFile` takes the chunk, and no entry of `depInfoList` with that `file` has a `src`, because a chunk isn't an entry. So the lookup throws `macro-unresolved`, as property 2 says, and the dev server fails the copy.
- **Evidence** ([output](checks/optimizer-records.probe.txt), probe 3): in a tree with `lib` (`import { dec } from 'deco'; export class X { @dec m() {} }`) and `lib2` (`import { dec } from 'deco'`), both imported by `main.ts`, and `deco` imported by neither, with `macros()`:

  | `cacheDir` | At the head, `3e7ad783b` | At the base, `vite.ts` at `f59553231` |
  | --- | --- | --- |
  | default, `node_modules/.vite` | `served; decorator kept` | `served; decorator kept` |
  | `<tree>/.cache/vite` | `fails: [macro-unresolved] './deco-DGk7DoKh.js' resolves to an optimized copy whose source the optimizer doesn't name` | `served; decorator kept` |

  The optimizer leaves `@dec` in the copy (`copyHasDecorator: true`). Probe 2, where the decorator comes from another dependency's entry copy, `./deco.js`, is served at the head in both places, because that entry has a `src` without a sibling.

- **Why it is the architect's:** `RD-163` property 2 rejects recognizing a copy by its path _"because Vite's `cacheDir` moves the copies"_, and requires `macro-unresolved` for a recognized file with no `src`. The expansion's own skip of the copies is a path test that the decision doesn't mention, and the report names it as undecided. Together they fail only when `cacheDir` moves. Deciding either part is a contract call: whether the expansion skips the optimizer's copies as the optimizer recognizes them, or whether property 2 tells a chunk from an entry.
- **Required property:** with any `cacheDir`, the dev server serves an optimized copy of a dependency as it serves it with the default `cacheDir`. A witness serves probe 3's copy with `cacheDir` outside `node_modules`.

### No witness reads an entry from the optimizer's `optimized` record (reviewer-2)

- **Tier:** B. An instrument that the repair relies on misses the most common case.
- **Current behaviour:** `RD-163` property 1 reads the entry _"in whichever record of the optimizer's current metadata holds the entry"_, and C2 reads it from `discovered` on a cold start and from `optimized` after an optimization and from the cache. The implementation searches `depInfoList`, which holds both, and the repair holds in both (probe 1: on the first server the entry is in `discovered`; on a second server on the same tree it is in `optimized`; both are `expanded`). Every real-server witness starts a fresh tree, so it reads only `discovered`.
- **Evidence:** the mutation `discovered-only`, which searches `Object.values(metadata.discovered)` in place of `depInfoList`, passes all 7 real-server witnesses. It fails only the constructed-context witness of property 2 (`plugin.node.test.ts:523`), whose context has no `discovered`, so it throws a `TypeError` in place of `[macro-unresolved]`, which is not the property ([output](checks/feature-proof-mutations.txt)). Under the same mutation, probe 1's second server fails, and so does probe 2's copy with the moved `cacheDir` ([output](checks/optimizer-records.probe.txt), last section).
- **Required property:** a witness that serves the module from a second dev server on the same tree, whose optimizer restores its entries from the cache that the first wrote, with the expansion. It fails under `discovered-only`.

## Mutations

Each mutation is applied to `packages/macros/src/vite.ts` and run against `tests/plugin.node.test.ts`, then restored.

| Mutation | Fails |
| --- | --- |
| `no-optimizer`: the optimizer's case never taken, so the copy's file is the target (property 1's mechanism) | the 8 witnesses of properties 1, 2 and 3 |
| `discovered-only` (the reviewer's) | only the constructed witness, by a `TypeError` (reviewer-2) |
| `optimized-only` (the reviewer's) | the same 8 |
| `by-path`: a copy recognized by `/node_modules/.vite/` in its path (the implementer's M1) | property 2's two witnesses |
| `no-source-no-macro`: a copy with no named `src` gives no macro (the implementer's M2) | property 2's `macro-unresolved` witness |

**From the implementer's record:** M3, `optimizeDeps.exclude` in a `config` hook, fails property 4's witness. Property 4's witness can't fail at the base, as the report says.

## The report's limits

- **No witness for a server environment's optimizer.** The lookup reads `context.environment.depsOptimizer` with no branch on the environment's name, so a server environment reaches the same code with its own optimizer. `RD-163` lists it under _Not read_ and states property 3 for each environment. **No finding.**
- **The path-based skip in `expandWith`.** It predates the change, and `RD-163` doesn't decide it. With the change, it no longer only saves work: it decides whether a copy reaches property 2's failure. That is reviewer-1.

## Other readings

- **Property 3:** `ExpansionContext` adds `Readonly<{ environment?: Environment }>`. A context without it still fits, and `vite.ts` already imported `Plugin` from `vite`, so the public types name no new package. The witness of a plugin that calls `api.expand(this, …)` with no `macros()` in the server passes, and fails under `no-optimizer`.
- **The `mode === 'dev'` check** reads no optimizer in a build environment. The tsdown and Vite build tests under _where a macro may come from_ and _a dependency's call macros_ pass unchanged.
- **Property 5:** the paragraph after the one on how the import resolves, and the sentence in _Reading another module as the build expands it_, say what the property says. The first also says that a copy whose file the optimizer doesn't name fails with `macro-unresolved`, which property 2 states.
- **The status sentences** of `RD-163` and of `RD-137`'s supersession name #718.

## Next

- **The architect, through the coordinator:** reviewer-1, which decides whether the expansion's skip of the optimizer's copies or property 2 changes. #707's closure acceptance waits for it.
- **The implementer:** reviewer-2's witness, and reviewer-1's repair once it is decided.
- **A recheck** reads `verify` on the new head and repeats the mutations of what the remediation changes.
