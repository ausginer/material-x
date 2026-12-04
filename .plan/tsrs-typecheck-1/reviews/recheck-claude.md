# The package typechecks on `tsrs` (#440) — recheck of review-1

**Files were read at:** `64b4efe39` (`repo/tsrs-typecheck-1`, in slot h, clean). **Diff reviewed:** `453c87abd...64b4efe39`: the architect's amendment of `RD-92` at `6f5bb3551`, with properties 4 and 7, and its implementation at `64b4efe39`.

**Scope:** [review-1](review-claude.md#review-1-b--rd-92-property-4-tsc-702-still-runs-on-cores-and-drags-source-in-their-declaration-test-projects), and whether `RD-92` now reads true of the tree. The runs are in [`checks/recheck-checks.txt`](checks/recheck-checks.txt), one test process at a time. I repaired nothing and amended no record. Not covered: anything else in the branch, which the [review](review-claude.md) read at `29aa31fd1`.

**Verdict: review-1 is repaired, and property 4 reads true. Property 7 overclaims (review-2, B, for the architect).** No `verify` has run on this branch.

## review-1 — repaired

- `createDeclarationTestProject`'s `checker` is `'tsrs'`. The comment and drag's four test headers say `tsrs`.
- Core's `declaration` project ran `node_modules/@tsrs/linux-x64-gnu/tsrs --pretty false --noEmit --incremental … -p packages/core/tsconfig.json`, which I read from `ps` while it ran. It passed 64 of 64 rows, and its build-info file starts with `"version":"7.1.0-beta"`. Drag's passed 27 of 27, with the same build-info file (§1, §3).
- A probe added `expectTypeOf<number>().toEqualTypeOf<string>()` to a core declaration test. It failed as a `TypeCheckError` row, and Vitest exited 1, so Vitest reads `tsrs`'s diagnostics (§2). The file was restored.
- **Property 4 reads true.** In code, `tsc` 7.0.2 now runs only in the three places that property 4 names: `typecheck-declarations`, drag's `consumer-types.node`, which checks a linked consumer against the build's `types`, and `release-check.ts`'s packed consumer (§4). `link-tsserver.ts` is editor tooling and checks nothing.

## Findings

### review-2 (B) — `RD-92` property 7: TypeDoc checks core's and box-quad's source with TypeScript 6.0.2, and fails on its errors

- **What happens:** `just docs-build`, which CI's docs job runs (`verify.yml:344`), runs `docs:api:build` for core and box-quad. That is `typedoc --options typedoc.json`. Core's and box-quad's `typedoc.json` name `tsconfig.json`, which includes `./src/**/*`, and no `skipErrorChecking`. TypeDoc compiles with the `typescript` dependency, `@typescript/typescript6` 6.0.2. In core, it passes unmutated. With a type error added to `src/attribute.ts`, it reports `TS2322` and exits 3 (§5). Drag's `typedoc.json`, which reads `tsconfig.docs.json`, has a recipe but isn't in `docs-build`.
- **Current contract:** property 7: _"Every check that runs a TypeScript release over a package's source runs `tsrs`. Besides property 1's targets, these are the `declaration` Vitest projects …"_
- **Why it is a problem:** the property lists the checks over source as complete, and it misses one that CI runs. This is the same kind of gap as review-1, with another release. A type in core's or box-quad's source whose meaning differs between 6.0 and 7.1 would pass `just typecheck` and could fail the docs job. Nothing fails today.
- **Required property:** `RD-92` names every check that compiles a package's source and fails on its errors, with the release that each one runs, and the tree matches it. Whether TypeDoc keeps 6.0.2, which its peer range requires (`≤ 6.0.x`), is the architect's to decide.
- **Not counted:** ESLint takes no type information (`eslint.config.ts` has no `parserOptions` or `projectService`). `oxlint`'s type-aware rules read the source with 7.0's types through `oxlint-tsgolint`, but they report no compiler diagnostics, and `RD-92` _Not read_ already states it.
