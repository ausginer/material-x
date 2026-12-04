# The package typechecks on `tsrs` (#439, #440) — review

**Files were read at:** `29aa31fd1` (`repo/tsrs-typecheck-1`, in slot h, clean), the head of #440. **Diff reviewed:** `main...29aa31fd1`.

**Governing records:**

- [`repo:RD-92`](../../decisions/RD-92.md), and [`repo:RD-16`](../../decisions/RD-16.md) property 6's entry for `7.1.0-beta.tsrs8`.
- The [plan](../tsrs-typecheck-plan.md) (`bab56dc28`, owner-approved) and its [readings](../checks/typecheck-readings.md).

**Lens:** the implementation against `RD-92`, `RD-16` property 6 and the plan's witnesses. Each claim below is my own reading, or a run saved in [`checks/review-checks.txt`](checks/review-checks.txt) (§1 to §9). The method of the memory reading is in [`probes/peak-tree-rss.mjs.txt`](probes/peak-tree-rss.mjs.txt). I repaired nothing and amended no record.

**Verdict: the implementation does what the plan asks, and every claim I checked holds. I found one finding, for the architect.** No `verify` has run on this branch, so acceptance waits for one on this head (`RD-15`).

- **review-1 (B), for the architect:** `RD-92` property 4 says _"Nothing runs 7.0.2 on the source after this change."_ That isn't so. The `declaration` Vitest projects of core and drag spawn `tsc` 7.0.2 with `-p tsconfig.json`, and both tsconfigs include `src/**`.

## Scope

**Covered:**

- The whole diff:
  - the nine `Justfile`s, `vite-traits-plugin/package.json`, `package.json` and `.npmrc`;
  - `package-lock.json`, entry by entry;
  - the ripple directive, and RD-16's added entry.
- Every place in the repository that still runs `tsc` (§9): the root `Justfile`, the nx targets, every package's `typecheck` script, `.github/workflows/verify.yml` and `.scripts/`.
- `just typecheck` once, with a memory reading (§2). `just typecheck-declarations` (§3), and `just lint` on ripple.ts (§4).
- A probe that puts the directive back, to show that `tsrs` sees it (§5).
- The registry's data for the nine packages (§7), and `aube trust check` (§8).
- What the build makes of a `.css.ts` import, which decides whether the removed directive hid a real error.

**Not covered:**

- The "before" memory reading with `tsc` 7.0.2. I ran `just typecheck` once, as asked, on the branch.
- The provenance's workflow and ref. I read only that each version carries attestations; `aube trust check` reads the publisher evidence.
- `tsc` 7.0.2 on material-x's source without the directive. I didn't run it, to spare the memory. The 7.0 type of the import is the plan's reading.
- Browser suites. The only source change removes a comment, as the plan says.

## Findings

### review-1 (B) — `RD-92` property 4: `tsc` 7.0.2 still runs on core's and drag's source, in their `declaration` test projects

- **What happens:** `createDeclarationTestProject` (`.scripts/vitest-config.ts:495`–`509`) enables Vitest's typecheck with `checker: 'tsc'`, `tsconfig: './tsconfig.json'` and `ignoreSourceErrors: true`. Core's projects (`:573`) and drag's (`:674`) use it. Vitest spawns `tsc --pretty false --noEmit --incremental … -p <package>/tsconfig.json`. `node_modules/.bin/tsc` is `@typescript/native`, 7.0.2. Both packages' `tsconfig.json` include `./src/**/*`. I ran core's `declaration` project: it ran 7.0.2's `tsc` on `packages/core/tsconfig.json`, and all 64 rows passed (§9). These projects run in each package's `just test`.
- **Current contract:** `RD-92` property 4: _"7.1 checks the source, which no consumer compiles. 7.0.2 checks the declarations, which consumers read … Nothing runs 7.0.2 on the source after this change."_ Property 2 makes `tsrs` the typecheck of record for source.
- **Why it is a problem:** the decision states something that the tree doesn't do. Today nothing fails.
  - `ignoreSourceErrors` hides errors outside the test files, but the `*.declaration.test.ts` files themselves are checked under 7.0.2, against source types.
  - So a type in core's or drag's source whose meaning differs between 7.0 and 7.1 would pass `just typecheck`, which runs 7.1, and could fail those rows under 7.0.2. The difference that ripple.ts showed for an import with `type: 'css'` is that kind of change.
  - The record also tells the owner that `tsc` 7.0.2 no longer runs on source, which matters to the memory question behind `RD-92`. It does still run, over core's and drag's programs, though not material-x's.
  - The plan's witness, `grep` for `tsc -p tsconfig.json` in `Justfile`s and `package.json`s, can't see a checker that Vitest spawns.
- **Evidence:** §9, with `.scripts/vitest-config.ts` and Vitest's `spawn` (`node_modules/vitest/dist/chunks/index.Di8au7q4.js:3101`–`3118`).
- **Required property:** `RD-92`'s properties describe every place where a TypeScript release checks the source, and the tree matches them. Whether the `declaration` projects should run 7.0.2, 7.1 or the built declarations is the architect's to decide.

## Claims

| Claim | Reading | Evidence |
| --- | --- | --- |
| The nine packages' `typecheck` recipes run `tsrs -p tsconfig.json --noEmit` | **Holds:** box-quad, core, drag, material-x, mutator, size-limit-preset-rolldown, tproc, vite-custom-element-assets and vite-traits-plugin. The root `typecheck` runs nx over the same nine. Every package's `typecheck` script is `just typecheck`. | Diff; §9 |
| vite-traits-plugin's script is `just typecheck` | **Holds.** | Diff |
| The root `typecheck-declarations` stays on `tsc` 7.0.2 | **Holds:** `tsc -p tsconfig.declarations.json`, with `tsc` 7.0.2, and it passes. | §1, §3 |
| The ripple.ts:177 directive is removed | **Holds.** With it put back, `tsrs` fails with TS2578 at 177, so the removal is required and the checker reads the file. | §5 |
| Removing it hides no real error under 7.0's types | **Holds.** `vite-construct-css-tokens` loads every `.css.ts` module, evaluates it and returns `compileCSS`'s module, whose default export is a `CSSStyleSheet` (`packages/vite-custom-element-assets/src/index.ts:194`, `src/css/css.ts:54`–`60`). 7.1's `CSSStyleSheet` is the runtime value, and 7.0's string type was the error. The lint has no `typeCheck` option, so it reports no compiler diagnostic. Its type-aware rules raise nothing on the line. | §4; read |
| `package-lock.json` changes only `tsrs` and `@tsrs/*` | **Holds:** the root's specifier, and the nine entries' `version`, `resolved` and `integrity`. The wrapper's `bin` paths gain `./`, and its `optionalDependencies` take the new version. No other entry or top-level key changes. | §6 |
| `RD-16` property 6's nine entries | **Hold:** `.npmrc`'s single `minimumReleaseAgeExclude` lists the nine exact `name@version` entries. The registry's publish times match the record's, 15:15 to 15:18 and 15:28 UTC, so the entries expire by 2026-12-09 15:29 UTC. Each package has no dependencies and no scripts, carries attestations, and matches the lockfile's integrity. | §7 |
| `RD-92` property 6: the trust policy passes | **Holds** for the wrapper, which shows a staged publish approval, and for three of the platform packages that I checked. `tsrs@0.25.0-ts7.1.0-beta` fails, as the record says. | §8 |
| `just typecheck` passes 16 of 16; 4.18 → 1.53 GiB | **16 of 16 passed. 1.53 GiB in my one reading, after the change,** by the same kind of sampler, in 6.1 s. I didn't repeat the "before" reading. | §2 |
| `just typecheck-declarations` passes; ripple.ts lints clean | **Hold.** | §3, §4 |
| Nothing else calls `tsc -p` for the source typecheck | **Holds for the `typecheck` targets and CI.** `verify.yml` runs only `just typecheck` and `just typecheck-declarations`. `release-check.ts` runs `tsc` on a packed consumer, which is the declaration side. The `declaration` Vitest projects are review-1. | §9 |
