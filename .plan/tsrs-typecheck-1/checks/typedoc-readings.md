# TypeDoc reads the source without checking it (#440, plan item 8)

**Read 2026-12-02 by the implementer, in slot h,** on `repo/tsrs-typecheck-1`, from `660565dd0` with item 8's change in the working tree that its commit records: `"skipErrorChecking": true` in the `typedoc.json` of box-quad, core and drag.

- **`aube exec just docs-build`** from the root exits 0. It took 48.3 s of wall time, and the process tree's peak RSS was 2.16 GiB, read with the sampler named in [`typecheck-readings.md`](typecheck-readings.md).
- **A type error in core's source.** `export const plantedTypeError: number = 'not a number';` was appended to `packages/core/src/attribute.ts`, and `aube run docs:api:build` ran in core:
  - **With `skipErrorChecking`,** it exits 0. Its output has TypeDoc's existing warnings about types that the documentation doesn't include, and no error.
  - **Control, with `skipErrorChecking` removed for this run only,** it exits 3: `src/attribute.ts:141:14 - error TS2322: Type 'string' is not assignable to type 'number'.`, then `Found 1 errors and 0 warnings`.
  - Both files were then restored with `git checkout`, and `skipErrorChecking` was added back to core's `typedoc.json`.
