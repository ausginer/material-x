# The shared configurations run `@ydinjs/macros` (#596): the architect's ruling on the feature proof's `reviewer-2`

**Ruled 2026-12-07 by the architect,** on [`feature-proof-claude.md`](../reviews/macros-wiring-1/feature-proof-claude.md)'s `reviewer-2` (tier C, pre-existing and widened by #596), read at `12c907d2e` and relayed by the coordinator. Rechecked at `b877c7c26`, whose change to `.scripts/vitest-config.ts` adds `@ydinjs/macros/vite` to that file too and changes nothing below.

## The ruling: the gap is repaired in #596, and no finding is registered

**What the review found, and what is wider.** `@ydinjs/vite-traits-plugin`'s `typecheck` reads `.scripts/vite-config.ts` through its `vitest.config.ts`, and orders no build of what that file imports. Every package whose `tsconfig.json` includes its `vitest.config.ts` reads the same file: box-quad, core, drag, macros, material-x, mutator, the site, tproc and the traits plugin. The file and `.scripts/vitest-config.ts` import the builds of `@ydinjs/vite-custom-element-assets`, `@ydinjs/vite-traits-plugin` and `@ydinjs/macros`. Only material-x, and the site through it, orders all three through its dependencies. Each other package's `typecheck` passes only when nx has built them first for another task, as the reduced `verify` of #580's head 6c6674e24 (run 47790640438) shows. It failed twice in the traits plugin's `typecheck`.

**Why in #596.**

- #596 adds the third import, `@ydinjs/macros/vite`. For the traits plugin it can't be ordered by an implicit dependency, because `@ydinjs/macros` lists the traits plugin and nx refuses a cycle of projects.
- #596 already rewires these packages' `project.json` dependencies for the macros.
- A gate that fails on correct code after the merge would stop other units' reduced runs.

**Required property.** Each package's `typecheck` succeeds from a clean tree, whatever the order of the other tasks.

**Witness.**

- After every package's build is cleaned, `nx run <project>:typecheck`, run alone for each project above, passes.
- Without the repair, the traits plugin's fails with TS2307, as the review's probe read.

**The design.** The architect recommends this, and the implementer may take another that holds the property:

- `nx.json`'s `targetDefaults.typecheck.dependsOn` names the three builds once, beside `^build`: `{ "projects": ["@ydinjs/vite-custom-element-assets", "@ydinjs/vite-traits-plugin", "@ydinjs/macros"], "target": "build" }`.
- A project that overrides `typecheck.dependsOn`, as `@ydinjs/macros` does, lists the same entry.
- A target's `projects` dependency adds an edge between tasks, not between projects, so it makes no cycle. The repository already relies on this: core lists the traits plugin as an implicit dependency, and the traits plugin's `lint` depends on `@ydinjs/core:build`.
- The builds of three small plugins come first for every `typecheck`, and nx's cache serves them after the first.

**Also checked by the implementer.** `lint` and `lint:fix` run the same way, alone and from a clean tree, for the same projects. The report says whether they need the entry.

## Rejected

- **A finding that outlives #596.** The gate would stay order-dependent after #596 adds the import that implicit dependencies can't order.
- **An implicit dependency per package.** It can't order `@ydinjs/macros` for the traits plugin, and it names the three plugins in nine places for one shared file.
- **Typechecking the shared configurations only at the repository's root, out of each package's `tsconfig.json`.** Each package's `vitest.config.ts` would still import them, so its check would still need the builds, or it would go unchecked.
- **Importing the plugins' sources in the shared configurations.** The tests would then load what the plugins' builds don't publish.

## Next

Mx Implementer applies the design with the witness on this branch, and the reviewer rechecks `reviewer-1` and `reviewer-2`.
