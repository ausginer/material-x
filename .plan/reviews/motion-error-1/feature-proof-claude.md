# #670's feature proof: the reduced-motion check's error names the module's path and the source names

The reviewer's feature proof of pull request #670 (`Fixes #658`). It reviews branch `vite-custom-element-assets/motion-error-1` at **`7bc080b3f`**, from `main` `e73f5b60a`, against [#658 r0](https://github.com/ausginer/material-x/issues/658) and [`repo:RD-148`](../../decisions/RD-148.md) property 4, read at `e73f5b60a`.

**Verdict: accepted at `7bc080b3f`.**

- `verify` 48517262201 passed on that head.
- One test-coverage finding, `reviewer-1`, tier C. It doesn't block.
- Nothing is routed to the architect.

## Scope

- **Read:**
  - the diff of `src/css/css.ts`, `src/css/motion.ts`, `src/css/transform.ts` and the new `tests/css.node.test.ts`, in `packages/vite-custom-element-assets`;
  - `compileCSS`'s two callers in `src/index.ts`, the `.ctr.css` loader and the `.css.ts` loader, and `src/css/format.ts`;
  - the implementer's [report](../../motion-error-1/report.md) and its three readings in [`checks/`](../../motion-error-1/checks/).
- **Runs, in slot e at `7bc080b3f`:**
  - the package's node rows, 50 passed, `css.node.test.ts`'s 6 among them;
  - `css.node.test.ts` with `src/css` at `e73f5b60a`, and under six mutations of `src/css` at the head ([`checks/mutations.txt`](checks/mutations.txt), [script](probes/mutations.sh.txt));
  - three probes of the error's text ([`checks/error-text.txt`](checks/error-text.txt), [probe](probes/error-text.ts.txt));
  - `format` and `transform` of every tracked `packages/material-x/src/**/*.css`, by the base name and by the whole path ([`checks/file-name-output.txt`](checks/file-name-output.txt), [probe](probes/file-name-output.ts.txt));
  - the package's `typecheck`, and `lint` and `fmt-check` of the four changed files. All pass.
- **Engines:** the unit's rows are node rows, so no engine applies to them, and no mutation is repeated in Firefox or WebKit. No browser row tests the changed source. `verify` 48517262201 on `7bc080b3f` passed:

  - `chromium` 149050803326: 334 files, 11146 passed, 27 skipped. `css.node.test.ts` passes with 6 rows in its `node/vite-custom-element-assets` project, which runs only in this job;
  - `firefox` 149050803337: 8680 passed, 1 expected fail, 383 skipped, 1 file skipped;
  - `webkit` 149050803389: 8446 passed, 3 expected fail, 615 skipped, 2 files skipped.

  No file fails in any job.

- **Not read:**
  - the dev server's overlay, which prints the same message, as #658 leaves it;
  - the material-x `build-lib` output at base and head. The implementer's report says that its 198 `.js` files are identical. The probe above covers the one input that changed, the file name given to `format` and `transform`, over the raw `.css` sheets and not over the sheets that the `.css.ts` modules compose. Lightning CSS's source map, the only other output that the file name reaches, is discarded: `compileCSS` reads only `code` from `transform`.
- **Baselines:** no proposal, and the unit changes what no visual row draws, so the `baselines` pass doesn't apply.

## Property 1: the error names the failing module's path and the declaration as its source writes it

**The witness is the one that #658 names.** `tests/css.node.test.ts` compiles `file:///package/src/a/main.css.ts` and `file:///package/src/b/main.css.ts` through `compileCSS`, with and without `isProd`. `b` holds `:host { transition-property: --_level; }`, which `RD-148` property 4 refuses as #651 applies it. `loadPropList` is mocked with `--_level` → `--mx-a`. The rows require the error to start with a path that ends in `/b/main.css`, and to contain `in "transition-property: --_level"`. The `a` rows require a sheet that the visitor classifies to compile.

**The rows fail where #658 expects them to.** With `src/css` at `e73f5b60a`, the path rows fail in both builds and the name row fails with `isProd`: 3 of 6 fail, 3 pass. All 6 pass at the head. This repeats the implementer's [reading](../../motion-error-1/checks/rows-base.txt).

**Mutations** ([`checks/mutations.txt`](checks/mutations.txt)). Node rows, so no engine is involved.

| Mutation of `src/css` at the head | Caught by |
| --- | --- |
| `compileCSS` gives `transform` the base name | both path rows |
| `compileCSS` doesn't pass `renamedProperties` | the production name row |
| `transform` doesn't pass it to the visitor | the production name row |
| the visitor doesn't map the names back | the production name row |
| the visitor maps source names to renamed ones | the production name row |
| **only the first custom property is mapped back** (the expression's `g` flag dropped) | **nothing: it survives** (`reviewer-1`) |

**The code at the boundaries the rows don't reach** ([`checks/error-text.txt`](checks/error-text.txt)). With a list that renames `--_level` to `--mx-a` and `--_shape` to `--mx-ab`:

- `transition-property: --mx-a, --mx-ab` is refused, and the error reads `"transition-property: --_level, --_shape"`. Each property gets its source name, and a renamed name that begins with another one isn't confused with it.
- `transition: var(--mx-ab)` is refused, and the error reads `"transition: var(--_shape)"`.
- `transition: --mx-a 1s, --md-sys-x var(--mx-ab)` compiles, so a public custom property can't reach the mapping through this declaration.

**The path is the module's.** Both loaders pass the module's own id to `compileCSS`: the `.css.ts` loader passes the module that it evaluated, not a sheet that the module imports, and the `.ctr.css` loader passes the file. `compileCSS` gives `transform` the module's file path less `.ts`. The implementer's [build reading](../../motion-error-1/checks/build-elevation-rule-added.txt) shows the real case: material-x's `build-lib` with the rule appended to `elevation.styles.css` fails with `…/src/core/styles/elevation/elevation.css: … in "transition-property: --_level"`, the module `elevation.css.ts`, not the sheet `elevation.styles.css`.

**The build's output doesn't change.** `format` and `transform` of the 53 tracked `.css` files under `packages/material-x/src` give identical text by the base name and by the whole path ([`checks/file-name-output.txt`](checks/file-name-output.txt)). `oxfmt` reads the file name for its language, and the extension doesn't change.

**The public surface.** `renamedProperties` is a new optional member of `TransformOptions`, which `./css/transform.js` exports, beside `motionMultiplier`, which #646 added the same way. Its one consumer in the repository, `.scripts/css/debug.ts`, renames nothing and doesn't pass it. That script still names a sheet by its base name, but it prints a sheet for a developer and isn't the build that #658 is about. This is not a finding.

## Findings

### reviewer-1: no row has a declaration with two private properties

- **Tier C.** The code meets the property; a row doesn't hold it.
- **Current behaviour.** The visitor maps every renamed custom property in the refused declaration back to its source name. The probe above shows two in one declaration, both mapped.
- **Why it is a problem.** #658 property 1 says that each private custom property in the named declaration has its source name. Its witness names one property, and the rows have one, so a visitor that maps only the first passes every row: the mutation that drops the expression's `g` flag survives.
- **Evidence.** [`checks/mutations.txt`](checks/mutations.txt), `M6-first-only`: 6 of 6 rows pass. [`checks/error-text.txt`](checks/error-text.txt), the first line, at the head.
- **Required property.** A row's declaration has two private custom properties, and the production error names both by their source names.

The rows meet the witness that #658 states. This is a gap between the property's _each_ and its witness, not a departure from the contract.
