# The package typechecks run `tsrs` (#439)

**Branch:** `repo/tsrs-typecheck-1`, from `origin/main` at `be07abc74`. The plan and its implementation share the branch and one pull request, which says `Closes #439`. **Decision:** [`repo:RD-92`](../decisions/RD-92.md). The quarantine exception is listed in [`repo:RD-16`](../decisions/RD-16.md) property 6. **Size: small.**

**Status: implemented 2026-12-02 on this branch.** The readings are in [`checks/typecheck-readings.md`](checks/typecheck-readings.md). Item 7 was added on 2026-12-02 by `RD-92`'s amendment, on review-1 of the [review](reviews/review-claude.md), and is implemented too, with the readings in [`checks/declaration-checker-readings.md`](checks/declaration-checker-readings.md). Item 8 was added the same day by its second amendment, on review-2 of the [recheck](reviews/recheck-claude.md), and is implemented too, with the readings in [`checks/typedoc-readings.md`](checks/typedoc-readings.md).

## The work

1. **`package.json`:** `tsrs` goes from `0.25.0-ts7.1.0-beta` to `7.1.0-beta.tsrs8`, exactly. `@typescript/native` stays at 7.0.2.
2. **`.npmrc`:** the nine entries that `RD-16` property 6 lists, in the single `minimumReleaseAgeExclude` value.
3. **Install** with `aube install`, so the lockfile resolves the new version. Don't force a full re-resolution.
4. **The typecheck targets** (`RD-92` property 1):
   - In each of the nine packages' `Justfile`s, `typecheck` runs `tsrs -p tsconfig.json --noEmit`.
   - `packages/vite-traits-plugin/package.json`'s `typecheck` script calls `tsc` directly, and nx runs that script. It becomes `just typecheck`, as the other eight packages' scripts are.
5. **`packages/material-x/src/core/animations/ripple/ripple.ts`:** remove the `@ts-expect-error` before `adoptedStyleSheets.push(css)`. Under 7.1, the import with `{ type: 'css' }` types as the `*.css.ts` declaration's `CSSStyleSheet`, so the directive is unused (TS2578). Under 7.0.2 it typed as the file's own string export.
6. **`RD-92`'s status sentence** names the pull request once it opens.
7. **The `declaration` Vitest projects run `tsrs`** (`RD-92` property 7):
   - In `.scripts/vitest-config.ts`, `createDeclarationTestProject`'s `typecheck.checker` is `tsrs`. Core and drag use it.
   - The prose that names `tsc` as these files' checker names `tsrs`: the comment on `collectableAccessors` in the same file, and the header comments of drag's `authoring`, `callbacks`, `published-types` and `rect-index` declaration tests.
   - The amendment's status paragraph in `RD-92` names #440.
8. **TypeDoc doesn't check the source** (`RD-92` property 7):
   - `"skipErrorChecking": true` in the `typedoc.json` of box-quad, core and drag.
   - The second amendment's status paragraph in `RD-92` names #440.

## Witnesses

- **`aube exec just typecheck`** passes from the root. Record its time and peak memory once before the change and once after, in `checks/`, with the method named in the reading. The container has no `/usr/bin/time`. These are readings, not a gate.
- **`aube exec just typecheck-declarations`** passes, and the reading shows that its `tsc` is 7.0.2.
- **The lockfile's diff** changes only the `tsrs` and `@tsrs/*` entries.
- **The ripple file** passes `just lint` in material-x. The lint's types are still 7.0's (`RD-92`, _Not read_), and removing the directive mustn't add a lint error.
- **`grep`** finds no `tsc -p tsconfig.json` in any package's `Justfile` or `package.json`.
- **The `declaration` projects run `tsrs`:** `aube exec just test --project declaration` passes in core and in drag. Before each run, delete `node_modules/vitest/dist/tsconfig.tmp.tsbuildinfo`; after it, that file starts with `"version":"7.1.0-beta"`. Under `tsc` it reads `"version":"7.0.2"`. Record both packages' row counts and versions in `checks/`.
- **TypeDoc doesn't fail on a source error:** `aube exec just docs-build` passes from the root. Then, with a type error added to core's `src/attribute.ts`, core's `docs:api:build` exits 0. Restore the file, and record both readings in `checks/`.

The material-x browser suites don't apply: the only source change removes a comment.

## Stopping boundary

Stop and report if any of these happens:

- the install changes an entry other than `tsrs` and `@tsrs/*`;
- `aube` refuses the install, on trust or on release age;
- `tsrs` reports an error in a package other than the ripple directive;
- `typecheck-declarations` fails.
- a `declaration` row fails under `tsrs`.

## After the unit

Once all nine entries are 7 days old, on 2026-12-09 at 15:29 UTC, they exempt nothing. The first change after that date that touches `.npmrc` or the dependencies removes them (`RD-16` property 6).

## Questions for the owner

None. The owner's ruling of 2026-12-02 settles the checker, the version and the exception, and `RD-92` records it.
