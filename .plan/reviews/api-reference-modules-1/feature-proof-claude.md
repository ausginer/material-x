# core's API reference has one module per subpath — feature proof of #472

**Files were read at:** `626a73bc9` (`core/api-reference-modules-1`, checked out detached, clean), pull request #497. **Diff reviewed:** from the merge base with `origin/main` to `626a73bc9`: `packages/core/docs/api.ts` (deleted), `packages/core/typedoc.json`, `packages/core/docs/check-exports.ts`, and the unit's record under [`api-reference-modules-1/`](../../api-reference-modules-1/).

**Governing records:** #472 r0, read with `node .scripts/finding.ts 472 r0`. It names no decision. The [plan](../../api-reference-modules-1/api-reference-modules-plan.md) at `fc6417d01`. The implementer's [report](../../api-reference-modules-1/api-reference-modules-report.md) and its `checks/` are read as claims.

**Lens:** feature proof. Nothing is repaired, and no record is amended.

**Verdict: accepted. The reference has both of #472's required properties, and the check fails on each difference that I tried, the two witnesses included. No finding. `verify`'s `chromium`, `firefox` and `webkit` jobs are pending on this head. No file that they run is affected, but the gate still reads them before the merge ([Engines](#engines)).**

## Scope

**Covered:**

- The diff against the plan's tasks 1 to 4 and its _Design_.
- The unmutated build, with `aube exec just docs-api-build` from `packages/core`. I compared the reference's JSON module names with `package.json`'s `exports`.
- #472's two witnesses, run by me, and three mutations that the report doesn't name.
- The check run through `nx`, as `just docs-dev` and `just docs-build` run it, and from the repository root, to test the report's claim about the working directory.
- Links to module pages anywhere in the tree.
- CI's `docs`, `static` and `measurements` jobs on this head.

**Not covered:**

- The root `just docs-build` and `just docs-smoke`, which I didn't repeat. I read them from CI's `docs` job on this head, which runs both.
- Format, lint and typecheck, which I didn't repeat. I read them from CI's `static` job.
- The 10 warnings that remain, and the order of the modules. The plan puts both out of scope, and #472 doesn't name them.
- The rendered pages beyond their file names.

## The required properties, read

| #472 r0 | Reading at `626a73bc9` |
| --- | --- |
| 1. Exactly one module for each subpath of `exports` other than `./package.json`, and no other | 32 top-level modules in the JSON output, and 32 subpaths. `diff` of the two sorted lists is empty. `traits/nameable`, `traits/typeable` and `traits/validatable` are present |
| 1, witness: the module for `traits/validatable` removed | `--exclude ./src/traits/validatable.ts`: `[error] No module for the subpath traits/validatable`, exit 4 |
| 2. Each module named by its subpath without `./` and `.js` | Names such as `traits/composition`, `traits/attribute-traits` and `controllers/useARIA`. The module pages are `traits_composition.html` and so on. `piirre` and `traits` are gone |
| 2, witness: a module named `piirre` | `/** @module piirre */` at the top of `src/traits/composition.ts`: `No module for the subpath traits/composition` and `The module piirre is no subpath of exports`, exit 4 |

Transcript: [`checks/mutations.txt`](checks/mutations.txt).

## The plan, read

| Plan | Reading |
| --- | --- |
| Task 1, `api.ts` deleted | Deleted. No file outside `.plan/` names it |
| Task 2, `typedoc.json` | `entryPoints` is `["./src/**/*.ts"]`, and `plugin` is `["./docs/check-exports.ts"]`. The diff changes no other option |
| Task 3, the plugin | It compares with `package.json`'s `exports`, not with the entry points. It reads the project on `resolveEnd` and logs one error naming each difference. Its doc comment says what it compares and carries `(#472)` as its one pointer. It reads core's manifest wherever TypeDoc runs from: from the repository root, with `--options packages/core/typedoc.json`, the build exits 0 with 32 module pages |
| Task 4, the report and transcripts | Present. The witnesses' error lines and exit codes are the same as mine |
| _It runs in every build of the reference_ | With an export added that has no module, `nx run-many -t docs:api:prepare --projects=core`, which `just docs-dev` runs, fails: the recipe exits 4 and nx exits 1. `docs-build` runs `docs:api:build` the same way, through `typedoc.json` |
| _Nothing links to a module page_ | Holds. The API index and material-x's `reference/api.mdx` link to `api/core/index.html` only. No file outside `.plan/` and `.docs/` names a module page |
| The warnings | 0 errors and 10 warnings. The warning about `Typeable` is gone, and the other 10 are the ones the plan lists under _Not in scope_ |

The implementer reports no deviation from the plan, and I found none.

## Mutations

All of these are mine. Each was run in Node with TypeDoc 0.28.20, from `packages/core` unless stated otherwise, and was undone before the next one ([transcript](checks/mutations.txt)).

| Mutation | Result |
| --- | --- |
| W1: `traits/validatable` left out of the entry points | Fails, naming `traits/validatable` |
| W2: `@module piirre` on `traits/composition` | Fails, naming `traits/composition` and `piirre` |
| M3: an export `./traits/foo.js` added to `package.json`, with no module | Fails, naming `traits/foo`. It fails through `nx` too |
| M4: a module `src/utils/internal.ts` that no export names | Fails, naming `utils/internal`. This is the case the plan's _What it assumes_ describes |
| M5: the export `./traits/nameable.js` removed, its module kept | Fails, naming `traits/nameable` |

The implementer's record has W1 and W2 only, and they give the same results as mine.

## Engines

The unit adds and changes no test file, and no test runs `docs/check-exports.ts` or `typedoc.json`. So it has no affected files for [the engine rule](../../../.agents/docs/test-architecture.md#engines-in-development-and-in-review). The check runs in Node, not in a browser engine, so I repeated no mutation in Chromium, Firefox or WebKit.

Run [47325246517](https://github.com/ausginer/material-x/actions/runs/47325246517) of `verify`, `pull_request` on `626a73bc9`:

- **Passed:** `docs`, whose steps `just docs-build` and `just docs-smoke` succeed; `static`; `measurements`; `scope`.
- **Pending when I wrote this:** `chromium`, `firefox` and `webkit`.

None of the pending jobs runs a file that this unit affects. The gate still reads them before anything is accepted for merging (`repo:RD-15`).

## Observed, not a finding of this unit

`packages/core/package.json` has no `files`, so `aube pack --dry-run` lists `src/` and `docs/`. With this unit, `docs/check-exports.ts` is packed in place of `docs/api.ts`. The cause is older than this unit, and the unit doesn't change it in kind. The releasing rules forbid paths under `src/` in a tarball, and the cause is for core's first release to settle.
