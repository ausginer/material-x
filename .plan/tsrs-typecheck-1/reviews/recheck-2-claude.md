# The package typechecks on `tsrs` (#440) — recheck of review-2

**Files were read at:** `9f944aa6f` (`repo/tsrs-typecheck-1`, in slot h, clean). **Diff reviewed:** `bbd750ba6...9f944aa6f`: the architect's second amendment of `RD-92` at `660565dd0`, and its implementation at `9f944aa6f`.

**Scope:** [review-2](recheck-claude.md#review-2-b--rd-92-property-7-typedoc-checks-cores-and-box-quads-source-with-typescript-602-and-fails-on-its-errors), and whether `RD-92` reads true of the tree. One process was run; the earlier readings stand for what didn't change ([review](review-claude.md), [recheck](recheck-claude.md)). I repaired nothing and amended no record. Not run here: `just docs-build`, which the implementer's [readings](../checks/typedoc-readings.md) record.

**Verdict: review-2 is repaired, and `RD-92` reads true end to end. I found nothing new.** No `verify` has run on this branch.

- **review-2:** box-quad's, core's and drag's `typedoc.json`, the only TypeDoc configurations in the repository, set `"skipErrorChecking": true`. With `export const recheckProbe: number = 'x';` added to core's `src/attribute.ts`, `aube exec -- typedoc --options typedoc.json --emit none` in core reported `Found 0 errors and 11 warnings` and exited 0. At `64b4efe39` it reported TS2322 and exited 3. The file was restored.
- **`RD-92`, property by property:**
  - Properties 1 to 3, 5 and 6 are as the review read them at `29aa31fd1`. No later commit changes a `Justfile`, `package.json`, `.npmrc` or `package-lock.json`.
  - Property 4 is as the recheck read it at `64b4efe39`.
  - Property 7 now reads true:
    - every check that fails on a type error in source runs `tsrs`: the nine `typecheck` targets, and core's and drag's `declaration` projects, read under `tsrs` at `64b4efe39`;
    - TypeDoc doesn't fail on one, which the probe above shows;
    - ESLint takes no type information, and oxlint's type-aware rules report no compiler diagnostics.
