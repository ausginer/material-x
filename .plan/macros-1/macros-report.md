# `@ydinjs/macros`, Stage B: the production unit — implementer's report

**Written by the implementer,** on the coordinator's task for #567, on `repo/macros-1` from `d889d59ba`, merged with `origin/main` at `a0b03a50a`. It builds the [plan](macros-plan.md)'s §Stage B, its rows 1 to 18, its mutations and its documentation, under [`RD-137`](../decisions/RD-137.md) with ER1 to ER4, EF1 to EF4 and properties 13 and 14. It starts from the prototype at `0120be9c2` and Stage A's [report](stage-a-report.md). The architect's four calls hold: each module is parsed once, and every macro reads the source as written; the context's `replace` is gone; there is no cache of sibling lookups; `@m.bind` through a namespace import expands.

Wiring the plugin into the repository's shared Vite, Vitest and tsdown configurations is #568, and this unit doesn't do it.

## The eight changes

1. **The wrap replaces the cursors.** `expandModule` parses the module once and runs every macro on that tree and the source as written. Each macro's wraps, renames and insertions are recorded, and one `MagicString` pass applies them all. The result is parsed once. When it doesn't parse, earlier prefixes of the macros are replayed to name the first macro whose edits break it. `@bind` and the example's macros use `wrapInstanceValue`. `replace` is gone from `DecoratorContext`.
2. **A public `@bind` is `method = this.method.bind(this);`,** and `macros()` returns `[expansion, strip]`. The strip is a `post` transform. It strips only a module that the expansion changed and whose `moduleType` is still `ts` or `tsx`. It uses rolldown's `transformSync` with the build's tsconfig.
3. **A decorator's import resolves with the `import` condition.** The bundler's `this.resolve` comes first. For an import the bundler leaves external, rolldown's `ResolverFactory` resolves with `['node', 'import']`. An import that resolves to nothing is `macro-unresolved`.
4. **`@ns.bind` with `import * as ns`** is the use of the macro of that name.
5. **`addImport` inserts after a hashbang and the directive prologue.**
6. **The example** sets `build.modulePreload.polyfill: false`, and builds both library entries in one tsdown configuration. `tsdown.public.config.ts` is gone, because the public `@bind` now builds. Output: [`checks/stage-b-example.txt`](checks/stage-b-example.txt).
7. **Lint:** the package's `just lint` and `just fmt-check` pass, with the example included. The package had no `.oxlintrc.json`, so ESLint couldn't load its configuration. It now has one, as `vite-traits-plugin` does.
8. **The package's targets:**
   - `macros` joins every `nx run-many` list in the root `Justfile`: `clean:build`, `_package-builds`, `typecheck`, `typecheck-declarations`, `fmt`, `fmt-check`, `lint` and `lint-fix`;
   - `project.json` names `@ydinjs/core` and `@ydinjs/vite-traits-plugin` as implicit dependencies, because the tests build with both;
   - the package's `test` script is added;
   - `.scripts/vitest-config.ts` adds the Node project `node/macros`, which `just test` and CI's `chromium` job run.

**The manifest.**

- `@jridgewell/remapping` is removed: one `MagicString` writes the map.
- `@jridgewell/trace-mapping` joins the root's `devDependencies` for the map rows.
- The published files import `@oxc-project/types`, `magic-string` and `oxc-parser`, which are dependencies, and `rolldown` and `vite`, which are peers. Row 17's third test checks this against the built files.

**Beyond the plan:** the strip resolves a relative `tsconfig` against the build's `cwd`. rolldown's `transformSync` ignores a relative path without an error, while rolldown's own build reads it from `cwd`. tsdown passes an absolute path, so only a plain rolldown build with a relative `tsconfig` was affected. A row 18 witness and mutation 17 cover it.

## Rows

Tests are in `packages/macros/tests/`. Each file is a Node test, and the run is in [`checks/stage-b-tests.txt`](checks/stage-b-tests.txt): 90 tests passed.

| Row | Witness |
| --- | --- |
| 1 | `plugin.node.test.ts` › _a module with no macro_. The parser's calls are counted with a mock of `oxc-parser`. |
| 2 | `plugin.node.test.ts` › _the macro of a decorator_ (alias and namespace, `.macro.js`, `macro-missing`, `macro-unresolved`, the `import` condition in tsdown). `expand.node.test.ts` › _expand_ covers the namespace member. |
| 3 | `expand.node.test.ts` › _the output holds no macro_ |
| 4 | `plugin.node.test.ts` › _where a macro may come from_, over trees with real directories and symlinks |
| 5, 6 | `expand.node.test.ts` › _@bind on a public method_, _@bind on a private method_. The tsdown build is row 13's. |
| 7 | `expand.node.test.ts` › _@bind refuses_ |
| 8 | `expand.node.test.ts` › _order_ |
| 9 | `expand.node.test.ts` › _edits_. The map test has two macros on one member and one on another. |
| 10 | `expand.node.test.ts` › _uniqueName_ |
| 11 | `expand.node.test.ts` › _addImport_ |
| 12 | `builds.node.test.ts` › _the macros and the flattener_, with Vite and tsdown, in both plugin orders |
| 13 | `builds.node.test.ts` › _a library build with tsdown_ |
| 14 | `plugin.node.test.ts` › _Vite_ |
| 15 | `expand.node.test.ts` › _a wrap per instance_ |
| 16 | `expand.node.test.ts` › _expand_. The whole file uses `expand()`. |
| 17 | `package.node.test.ts`. The root's `just typecheck-declarations` passes, with `skipLibCheck` off. |
| 18 | `builds.node.test.ts` › _the strip_. The strips are counted with a mock of `rolldown/utils`. |

### Where a witness differs from the plan's text

- **Row 12, `@bind` in a trait that a library build expanded:** the plan expects `trait-member` for both kinds of method. **Observed:**
  - on a public method, the flattener reports `trait-field: Bound: a public instance field can't be copied`, in both bundlers and both orders. Its field check reports before its `this` check;
  - on a private method, it reports `trait-member`, as planned.

  The witness asserts what the flattener reports. The build fails in every case, which is what property 7 requires. Only the code named for the public method differs. Before the evaluation, `RD-137` property 7 and row 12 said `trait-field` for a public binding field, and that text matches this observation. **For the architect:** property 7's second bullet and row 12's third item name `trait-member` for both kinds.

- **Row 7, a method with no body:** oxc refuses a decorator on an overload while parsing: _"A decorator can only decorate a method implementation, not an overload."_ No macro runs, so the witness expects `macro-parse` at the decorator's position, not `bind-target`. `bind.macro.ts` still checks for a body.
- **Row 18, Vitest strips nothing:** this is witnessed with Vite's dev server, in its `client` and `ssr` environments, which are Vitest's transform path. Running Vitest itself with the plugin belongs to #568.

## Mutations

The script is [`probes/stage-b-mutate.py`](probes/stage-b-mutate.py). It applies each mutation to `src`, runs the test files of its rows and restores `src`. Output: [`checks/stage-b-mutations.txt`](checks/stage-b-mutations.txt). Each of the 17 makes its rows fail:

| # | Mutation | Owed row | Fails |
| --- | --- | --- | --- |
| 1 | the plugin's own package refused with `allow` empty | 4 | 4 (_own macros with allow empty_) |
| 2 | the binding field placed after the class's other fields | 5, 6 | 5, 6, and 3, 9, 11, 15, 16 by their expected text |
| 3 | no `bind` call in the field | 5, 6 | 5, 6, and 15 |
| 4 | the allowlist ignored | 4 | 4 (dependency, store, alias, own package) |
| 5 | a store path treated as the own project | 4 | 4 (_store_) |
| 6 | the decorator left in the output | 3, 13 | 3, 13, and 12 and the others by text |
| 7 | the macros transform placed after the flattener's | 12 | 12 (_component-field_) |
| 8 | declarations read from the expansion: the expansion moved to `load`, before the dts plugin's `pre` transform reads the code | 13 | 13, and 12's built trait |
| 9 | a member's wraps composed the farthest first | 15 | 15 |
| 10 | the `require` condition for an external import | 2 | 2 (_import condition_) |
| 11 | `addImport` at offset 0 | 11 | 11 (_hashbang and directive_) |
| 12 | the strip left out of `macros()` | 5, 13 | 13, 18, and 12 |
| 13 | the strip run on every TypeScript module | 18 | 18 (_strip counts_), 13 |
| 14 | the strip run on a module that the host already stripped | 18 in Vite | 18 (_Vite strips nothing_) |
| 15 | the strip without the build's tsconfig | 18 | 18 (_two tsconfigs_) |
| 16 | the strip placed before the flattener's transform | 12 | 12, 18 |
| 17 | a relative tsconfig given to the strip as written (not in the plan) | 18 | 18 (_relative tsconfig_) |

**One witness was fixed while running them.** Mutation 1 first survived. The fixture trees sit inside `packages/macros`, so Node's self-reference resolved `@ydinjs/macros/bind.js` to the package's own build, which is not under `node_modules`, before the tree's `node_modules` copy. Each tree now has its own `package.json`, and the row reaches the copy.

## Documentation

- `packages/macros/README.md` has the sections of the plan's §Documentation: the quick start, `@bind` and what it refuses, where macros may come from with `allow`, writing a macro with the wrap first and the escape hatches after it, the rule that a macro keeps the declared type, testing with `expand()`, the strip in tsdown, and the limits.
- Every export of `src` has JSDoc.
- No agent document and no `CONTRIBUTING.md` change.

## Checks

- **Package** (`packages/macros`): `just fmt-check`, `just lint` (oxlint and ESLint), `just typecheck` and `just build` pass, and `just test` gives 90 passed.
- **Root:** `vitest run --project node/macros` gives 90 passed, and `just typecheck-declarations` passes. Root-level `.scripts/vitest-config.ts` and `vitest.config.ts` passed oxfmt, oxlint and ESLint.
- **The example's steps, before the dev server:** `example/expand.ts`, the tsdown library build, `example/lib/run.ts` and the Vite build pass.
- **Markdown:** this report and the README are formatted with oxfmt. Their links were checked by hand against the tree, and `git diff --check` is clean. No Markdown linter is configured.
- **Engines:** all of these are Node tests, so no browser engine applies.

## Limits

- The README states the limits from the plan: on the dev server, a module that a macro module imports isn't reloaded, and each edit of a macro module leaves another instance in Node's module cache; a macro module of the own project has erasable syntax only; a shadowed name keeps an import; sibling lookups aren't cached.
- `@typescript-eslint/unbound-method` reports a detached read of a `@bind` method, because the declaration keeps the method (property 9). The example disables the rule at its two detached reads, with a reason. A consumer that runs the rule will see the same report. That is #568's concern, or a later unit's.

## The feature proof's fixes

By the implementer on 2026-12-06, on the coordinator's task, at `de79ef871`. They answer [the feature proof](../reviews/macros-1/feature-proof-claude.md)'s `reviewer-2` to `reviewer-6`, with `RD-137`'s ruling of the same date and the plan's amended rows 5, 7 and 12. The readings are in [`checks/feature-proof-fixes.txt`](checks/feature-proof-fixes.txt).

- **`reviewer-2`, two macros of one import declaration.** The expansion collects the removed specifiers of each declaration and then removes them together, so a declaration whose every specifier is an expanded macro is gone. Row 3 has a new case, on one member and on two. The review's library-build probe now gives no import for two macros, as for one.
- **`reviewer-3`, a literal key.** A wrap takes a key that is a string or a numeric literal, as `RD-137` property 4 now says. The field has the key as written, and reads the method by it: `'m' = this['m'].bind(this);` and `0 = this[0].bind(this);`. Row 5 checks both texts, and that each method is bound to the instance and stays on the prototype. The wrap's documentation in `types.ts` says how it reads a literal key, as the plan's macro API does, and so does `macro-edit`'s message for a target that the wrap refuses.
- **`reviewer-4`, a shadowed decorator.** A decorator is a macro's use only when no scope between the module and its class binds its name. The scope check covers a function's parameters, its name and its `var`s, a block's `let`, `const`, function and class declarations, a `switch`, a `catch` parameter, a `for` declaration, and an enclosing class's name. A member's own class name counts as well. A decorator that such a binding shadows stays as written, and the import stays. New rows cover a parameter, a block's `const`, a function's `var`, a `catch` parameter and the class's own name. The README states the rule beside the import's shadowing limit.
- **`reviewer-5`, the README's quick start.** The source declares `#visible`, and the output is the expansion's, with its strip: the binding fields first, in the members' source order, then `#visible`. Indentation and quotes are the formatter's. The source typechecks under the package's tsconfig.
- **`reviewer-6`, `clean-build`.** `files.json` lists the build's chunks, `expand-*` and `types-*`, as `clean.extras`. After a build, `just clean-build` left none of the build's files, the chunks of an earlier hash included. `example/dist/` and `example/lib/dist/` are written by the example's own builds, not by `build`, and stay.
- **Rows 7 and 12, against the amended text.** Row 7 tests a method with no body as `macro-parse` at the decorator, for an overload, an `abstract` method and a method of a `declare class`. Before, it tested only the overload. Row 12's tests already expected `trait-field` for a public binding field in a built trait and `trait-member` for a private one, so they don't change.

**Witnesses.** The 9 new tests of rows 3 and 5 and of shadowing fail against `de79ef871`'s `src/expand.ts`. Row 7's two new cases pass there, because the parser refused them already.

**Checks.** The package's suite passes, 101 tests in 4 files. `just lint` on the changed files and `just typecheck` pass. The tests run in Node, which no engine changes.

## The recheck's fixes

By the implementer on 2026-12-06, on the coordinator's task, at `b2cdd3d37`. They answer [the recheck](../reviews/macros-1/recheck-claude.md)'s `recheck-1` to `recheck-3`. The mutations are in [`checks/recheck-repair-mutations.txt`](checks/recheck-repair-mutations.txt).

- **`recheck-1`, two scopes misread.**
  - A static block is a `var` scope of its own. The function's `var`s no longer include those of a static block inside it, and a static block's own `var`s, nested ones included, now shadow the classes inside it.
  - The check now reads a TypeScript namespace's body, as it reads a block's. A decorator that a namespace's `const` binds stays as written.
  - **One more defect, found by the namespace row.** `readsAsValue` skipped a namespace's body, as it skips type-only TypeScript nodes. So a namespace that read the import as a value, `namespace N { export const f = bind; }`, lost the import when the module's last use of the macro expanded. `TSModuleBlock` is now among the TypeScript nodes that hold values, and a row covers it.
- **`recheck-2`, rows for each scope.** New rows cover each scope that this report and the README name: an enclosing class's name, a function expression's own name, a `switch` case's `const`, a `for`'s `let`, a `for…of`'s `const`, a static block's `var` and a namespace's `const`. Two more rows check that a `var` in another class's static block and a `const` in a sibling namespace don't shadow the import. Each of the check's nine branches, removed alone, fails its row.
- **`recheck-3`.** The root `Justfile`'s `typecheck` comment says eleven packages, as its list has.

The import stays as before when a binding of the same name exists anywhere in the module, as the README's limit says. The `var` in another class's static block leaves the import, which nothing reads, beside the expanded field.

**Checks.** The package's suite passes, 111 tests in 4 files. `just lint` on the changed files and `just typecheck` pass. The tests run in Node, which no engine changes.
