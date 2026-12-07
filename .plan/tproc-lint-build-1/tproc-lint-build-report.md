# tproc's lint builds tproc first (#601): the report

**Implemented 2026-12-07 by the implementer, on `repo/tproc-lint-build-1`,** on the coordinator's task for #601 r0, decisions at `42699a18c`, from `origin/main` at `42699a18c`.

## What changed

`packages/tproc/project.json` overrides `lint` and `lint:fix` with `dependsOn: ["^build", "build"]`, as drag's does. `tests/default/motion-effects.node.test.ts` imports `@ydinjs/tproc/default/motion-effects.js`, which is tproc's own build, so the linter's type information needs that build.

## Witness

[`probes/clean-tree.py`](probes/clean-tree.py) ([transcript](checks/clean-tree.txt)) cleans every package's build with the root `just clean-build`. Then it runs `nx run @ydinjs/tproc:lint --skipNxCache` alone, and then `lint:fix` the same way. It does this with the override and without it.

- **Without the override,** each exits 1 with the two `no-unsafe-member-access` errors at `motion-effects.node.test.ts:52` and `:53`, and no tproc build runs.
- **With the override,** `@ydinjs/tproc:build` runs first, and each exits 0. `lint:fix` changes no file.

## Merging with #596

`repo/macros-wiring-1` (#596) also adds `targets` to `packages/tproc/project.json`, with `typecheck`, and adds `@ydinjs/macros` to its implicit dependencies. The branch that merges second resolves the conflict by keeping both: all three targets, and both implicit dependencies.

**Merged 2026-12-07,** after #596 merged into `main` as `da853fbc0`, on the coordinator's task. The conflict in `packages/tproc/project.json` was resolved by keeping both changes:

- the implicit dependencies are `@ydinjs/macros` and `@ydinjs/vite-traits-plugin`;
- `lint` and `lint:fix` keep `dependsOn: ["^build", "build"]`;
- `typecheck` keeps #596's dependencies, the plugins' builds and tproc's own.

The witness's case without the override now removes only `lint` and `lint:fix`, so that #596's `typecheck` stays. Re-run on the merge ([transcript](checks/clean-tree-after-596.txt)), it reads as before:

- without the override, `lint` and `lint:fix` each exit 1 with the two errors at `:52` and `:53`;
- with it, `@ydinjs/tproc:build` runs first, each exits 0, and no file changes.
