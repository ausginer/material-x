# The `declaration` Vitest projects on `tsrs` (#440, plan item 7)

**Read 2026-12-02 by the implementer, in slot h,** on `repo/tsrs-typecheck-1`, from `6f5bb3551` with item 7's change in the working tree that its commit records.

**Method.** Before each run, `rm -f` deleted `node_modules/vitest/dist/tsconfig.tmp.tsbuildinfo` in slot h, and then `aube exec just test --project declaration` ran in the package. Vitest's typecheck writes that file through the configured checker. After the run, the reading is the file's first bytes, whose `version` is the TypeScript release that wrote it.

| Package | `checker` | Rows | Type errors | `tsbuildinfo` starts with |
| --- | --- | --- | --- | --- |
| core | `tsrs` | 64 of 64 pass, 6 files | none | `{"version":"7.1.0-beta",` |
| drag | `tsrs` | 27 of 27 pass, 4 files | none | `{"version":"7.1.0-beta",` |
| core, control | `tsc`, set back for this run only | 64 of 64 pass | none | `{"version":"7.0.2",` |

- **The control** shows that the reading tells the two checkers apart. It ran with `checker: 'tsc'` restored in the working tree. The change was then restored, and core ran again under `tsrs`, giving the first row's reading.
- **The file already read `7.1.0-beta`** before the first deletion. It was dated 17:35, before this unit's change, so some other run in slot h had written it. Every reading above follows a deletion.
- `aube exec just typecheck` in drag passes, and so do `oxlint` and ESLint on `.scripts/vitest-config.ts` and `just lint` on drag's four declaration tests.
