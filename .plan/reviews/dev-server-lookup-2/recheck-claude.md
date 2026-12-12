# The dev server's lookup of a dependency's macro (#707 r3, #718, `repo:RD-163`): recheck

**Files were read at:** `a070b333e` (`macros/dev-server-lookup-2`, slot `e`, detached, clean), the head of PR #718. The head didn't change during the recheck. **Diff rechecked:** `06412a758...a070b333e`: `7f4dcf0e7` (the architect's amendment of `RD-163`) and `a070b333e` (the remediation).

**Governing records:** #707 r3, read with `node .scripts/finding.ts 707 r3`; [`repo:RD-163`](../../decisions/RD-163.md) as amended at `7f4dcf0e7`, with property 6, property 5's new sentence and C4; the architect's [run](../../dev-server-lookup-2/checks/architect-optimizer-skip.txt); and the implementer's [report](../../dev-server-lookup-2/dev-server-lookup-report.md), section _The remediation of the feature proof_, with its [runs](../../dev-server-lookup-2/checks/remediation-runs.txt).

**Lens:** recheck of the [feature proof](feature-proof-claude.md) at `06412a758`. `@ydinjs/macros` has only node tests, so the engines rule's Firefox and WebKit reading has no affected file here. CI runs the node tests in its `chromium` job.

**Verdict: accepted.** reviewer-1 and reviewer-2 are fixed at `a070b333e`. Each has a witness that fails without its fix, and the reason for each failure is the property's. Nothing regresses: both packages' tests pass after both root builds, the feature proof's three probes pass at the head, and `verify` passes on the head.

## `verify`

Run [48908206455](https://github.com/ausginer/material-x/actions/runs/48908206455) on `a070b333e` (`pull_request`): **success**. `scope`, `static`, `system-deps` (3), `chromium`, `firefox`, `webkit`, `measurements` and `docs` passed, and `records` and `deploy` were skipped.

- `chromium`: 350 files and 12317 tests passed, 28 skipped. It includes `node/macros`' five files (`plugin.node.test.ts` with 41 tests) and `node/vite-traits-plugin`'s thirteen;
- `firefox`: 245 files passed and 1 skipped; 9616 tests passed, 1 expected fail;
- `webkit`: 244 files passed and 2 skipped; 9364 tests passed, 3 expected fails.

Codecov's `patch` and `project` checks passed.

## Readings

1. **Unmutated, after `aube exec just build` in `packages/macros` and `packages/vite-traits-plugin`:** `packages/macros`, 5 files, 232 tests passed; `packages/vite-traits-plugin`, 13 files, 314 tests passed. `just typecheck` in `packages/macros`, and `just lint` on `src/vite.ts` and `tests/plugin.node.test.ts`, are clean. This matches the report.

2. **Mutations of what the remediation changes** ([runner](checks/recheck-mutations.sh), [output](checks/recheck-mutations.txt)). Each is applied to `packages/macros/src/vite.ts`, run against `tests/plugin.node.test.ts`, and restored:

   | Mutation | Property | Fails |
   | --- | --- | --- |
   | `path-skip`: `expandWith` tests `/node_modules/.vite/` in the path in place of the optimizer's check (the code at `3e7ad783b`) | 6 | property 6's witness with `cacheDir` at `.cache/vite`. The default `cacheDir` passes, as #707 r3 says |
   | `no-skip`: the expansion skips no module as the optimizer's (property 6's mechanism) | 6 | property 6's two witnesses, `.cache/vite` and default |
   | `no-optimizer`: the lookup takes the copy's file as the target (property 1's mechanism) | 1, 2, 3 | the 9 witnesses of properties 1 to 3, the warm-cache witness included |
   | `discovered-only`: the lookup searches only `metadata.discovered` (reviewer-2) | 1 | the warm-cache witness, and the constructed witness of property 2 by a `TypeError` |
   | `optimized-only`: the lookup searches only `metadata.optimized` | 1 | the same 9 as `no-optimizer` |

3. **The warm-cache witness fails for the property's reason** ([output](checks/recheck-probes.txt), second part). I instrumented the lookup to print the optimizer's two records before it searches. Under `discovered-only`, the cache-writing server finds the entry in `discovered`, and the server under test holds it only in `optimized` and fails with `macro-unresolved`. That is reviewer-2's case. Under `optimized-only`, the witness fails earlier, in its cache-writing server, whose entry is only in `discovered`. That is the cold-start witnesses' case, and they fail too. The witness also asserts that the entry is in `optimized` and not in `discovered` when the second server has served the module, so it can't pass by reading a fresh discovery.

4. **Property 6's witness** serves `lib`'s copy from a second server, after a first server has written the cache, and asserts that the copy on disk imports `dec` from `./deco-<hash>.js`. So the shared chunk that reviewer-1 named is the import, in both rows. A copy whose expansion threw would reject `transformRequest`, and the row would fail. That is how `no-skip` fails both rows.

5. **The feature proof's probes, run again at the head** ([output](checks/recheck-probes.txt), first part): probe 1 `expanded` from `discovered` and from `optimized`; probe 2 and probe 3 `served; decorator kept` with the default `cacheDir` and with `.cache/vite`. At `3e7ad783b`, probe 3's `.cache/vite` row failed with `macro-unresolved`. 3 tests passed.

6. **Code and text read against `RD-163`.**
   - **Property 6:** `expandWith` returns `undefined` when `optimizerOf(context)?.isOptimizedDepFile(file)` holds, after the cheaper tests. The path test is gone, which `RD-163` rejects keeping beside the check. `optimizerOf` gives the optimizer only for an environment whose `mode` is `dev`, so a context without an environment, or an environment without an optimizer, skips nothing as a copy. The lookup reads the same `optimizerOf`, so the two can't disagree about which optimizer they read.
   - **Property 5:** the README's dev-server paragraph adds the sentence that the optimizer's own modules, its copies and the chunks that they share, wherever `cacheDir` puts them, aren't expanded.
   - **Property 2** is unchanged in the code. The constructed-context witness still fails under the removal of its diagnostic (the feature proof's `no-source-no-macro`, not repeated: the remediation doesn't touch it).
   - **Status:** the amendment's paragraph says _"**Unimplemented:** #707's repair implements property 6 and property 5's new sentence. **Implemented** by #718."_

## Findings

None. reviewer-1 (A) is fixed by property 6, and its witness fails under the path test with `cacheDir` moved. reviewer-2 (B) is fixed by the warm-cache witness, which fails under `discovered-only` at the server that restores the entry from the cache.

## Scope

**Covered:** the remediation's source, witnesses, README sentence and status sentence against `RD-163` properties 1 to 6 and #707 r3; five mutations; the instrumented reading of the warm-cache witness; the feature proof's three probes; both packages' tests after both root builds; `verify` on the head.

**Not covered:** as in the feature proof, Vite's bundled dev mode, Vitest's browser mode and a server environment with its optimizer enabled, which `RD-163` doesn't read. No witness gives the expansion a context without an environment, or an environment without an optimizer, holding a file under `node_modules/.vite/`. Property 6 says such a module isn't skipped, and the code does that by construction (`optimizerOf`). Vite's build doesn't serve optimizer copies, and the build tests pass unchanged.

## Next

- **#707 is tier A:** the architect posts closure acceptance on #707 r3, from this recheck at `a070b333e`, with `verify` run 48908206455 passing.
- #718 is then ready for the coordinator's merge gate.
