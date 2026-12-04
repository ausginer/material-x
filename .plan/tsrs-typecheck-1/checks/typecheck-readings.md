# `just typecheck` before and after `tsrs` (#439)

**Read 2026-12-02 by the implementer, in slot h,** on `repo/tsrs-typecheck-1`: before the change at `bab56dc28`, and after it in the working tree that the implementation commit records. One run each, on a loaded host, with two browser suites of other sessions running. These are readings, not a gate.

**Method.** The container has no `/usr/bin/time`. A scratch Node script spawned `aube exec just typecheck` from the root and summed `VmRSS` from `/proc/<pid>/status` over the spawned process and all its descendants every 50 ms. It reports the highest sum and the wall time from spawn to exit. The sum counts shared pages once per process, so it overstates the peak a little, and a process that lives less than 50 ms can be missed. nx ran 16 tasks both times, the nine `typecheck` targets and the builds that they depend on, with `--skipNxCache`.

|  | Checker | nx run duration | Wall time | Peak process-tree RSS |
| --- | --- | --- | --- | --- |
| Before | `tsc` 7.0.2 | 21.5 s | 22.6 s | 4.18 GiB |
| After | `tsrs` 7.1.0-beta.tsrs8 | 15.6 s | 18.7 s | 1.53 GiB |

**Other witnesses, after the change:**

- `aube exec just typecheck` exits 0, 16 of 16 tasks.
- `aube exec just typecheck-declarations` exits 0. Its last command is `tsc -p tsconfig.declarations.json`, and `aube exec -- tsc --version` prints `Version 7.0.2`.
- `aube exec -- tsrs --version` prints `Version 7.1.0-beta (tsrs 7.1.0-beta.tsrs8, microsoft/TypeScript@3e9236361fa9)`.
- `aube exec just lint src/core/animations/ripple/ripple.ts` in material-x exits 0 with no diagnostic.
- `grep -rn "tsc -p tsconfig.json" packages/*/Justfile packages/*/package.json` finds nothing.
- `aube install` changed only the root's `tsrs` specifier and the `tsrs` and `@tsrs/*` entries of `package-lock.json`: version, `resolved` and `integrity` of each, and the wrapper's `bin` path, which tsrs8 writes as `./bin/tsrs`. aube refused nothing.
