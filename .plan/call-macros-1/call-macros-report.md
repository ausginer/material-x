# `@ydinjs/macros`, iteration 2: call macros — implementer's report

**Written by the implementer,** on the coordinator's task for #567, on `macros/call-macros-1` from `f44d2703c`, merged with `origin/main` at `be30a19c9`. It builds the [plan](call-macros-plan.md)'s work list, its rows 1 to 13, its mutations, its measurement and its documentation, under [`RD-157`](../decisions/RD-157.md) with the owner's answers Q1 (a), a nested use is `macro-nested`, and Q2 (a), no prototype. No stopping condition was met, and the plan left no contract question open.

## What changed

1. **`expandModule` finds call macros** (`src/expand.ts`). One walk of the tree gives the classes and the call sites, each with its ancestors, which decide shadowing. A call is a use when its callee is an imported name, or `ns.f` of a namespace import, that no enclosing scope binds, and it isn't optional and isn't a decorator's own call. Every distinct specifier of a decorator or a call is looked up once per module. A called name is a macro when the sibling exports it, which the plugin reads from the sibling's text with oxc, without running it, `export *` counting as every name. Decorators run first, then calls in source order. A call's replacement is written as is when it is a name, `this`, a literal or one parenthesized expression, and in parentheses otherwise. A use inside another's span is `macro-nested`. A call macro's callee goes with its call, and its import goes when nothing else reads it.
2. **The context** (`src/types.ts`): `CallContext`, and `importOf` takes any name, namespace member or decorator, with shadowing, in both contexts. `Macro` gains `call`.
3. **The lookups** (`src/vite.ts`): a built-in module (`isBuiltin`) or a virtual module has no macro. A module is parsed when its text may hold a decorator or a static import. A sibling's exports are read lazily, and the allowlist decides before a sibling runs.
4. **The `api`.** The expansion plugin, still `ydinjs-macros`, has `api.expand(context, code, id)`, which runs the transform's own expansion through the caller's context and throws a diagnostic with `[code] message, at file:line:column`.
5. **The flattener** (`packages/vite-traits-plugin/src/plugin.ts`) finds that plugin by name in `configResolved` and in rolldown's `options`, and its loader reads every module expanded, before lowering. A diagnostic at another module's place is mapped through the lowering and then the expansion's source map. It declares the `api`'s shape itself, so it doesn't depend on `@ydinjs/macros`.
6. **The example** has `nameOf`, a call macro of its own project, which the page uses, and `example/expand.ts` prints the expansion of `nameOf(button.label)` and `2 * sum(price, tax)`.

**The flattener on Vite's dev server** (stopping condition 1): it finds the expansion there. `configResolved` runs on the dev server, and row 10's dev-server test serves a component whose trait calls a call macro, and serves it again after the macro module changes. The mutation that drops the loader's expansion fails it.

**One existing row changed its expectation,** as `RD-157` property 9 says it would: iteration 1's builds row of `@bind` in a trait that the flattener reads from source expected `trait-member` for "a member has a decorator". The flattener now reads the trait expanded, so it gets the binding field: `trait-field` for a public method and `trait-member` for a private one, as for a built trait. The row asserts that the message no longer says that a member has a decorator. Iteration 1's expected texts (`expand.node.test.ts`) are unchanged.

## Rows

Tests are in `packages/macros/tests/`, all Node tests.

| Row | Witness |
| --- | --- |
| 1 | `call.node.test.ts` › _a call macro's use_: named, aliased and namespace calls, the places a call can stand, the non-uses, a decorator's own call, and twelve shadowing scopes. `plugin.node.test.ts` › _the macro of a call_ |
| 2 | `call.node.test.ts` › _a called name that the macro module exports_. `plugin.node.test.ts` › _the macro of a call_ and _a dependency's call macros_, over iteration 1's fixture trees, with a sibling that records whether it ran |
| 3 | `plugin.node.test.ts` › _the lookups_: three specifiers give three resolutions and three stats; built-in modules in Vite and in tsdown with `platform: 'node'`; an unresolved call |
| 4 | `call.node.test.ts` › _the replacement_: the forms by expected text, a module that runs, `macro-edit`, an error at the node, `addImport` after a hashbang and the prologue, `uniqueName`, the source map |
| 5 | `call.node.test.ts` › _importOf_ |
| 6 | `call.node.test.ts` › _a use inside another_ |
| 7 | `call.node.test.ts` › _order_; iteration 1's expected texts pass unchanged |
| 8 | `call.node.test.ts` › _imports_ |
| 9 | `builds.node.test.ts` › _a call macro of the own project, beside a decorator macro_: Vite's build, the dev server before and after the macro module changes, a tsdown library whose declarations are the source's, and the strip |
| 10 | `builds.node.test.ts` › _the flattener reads a trait with its call macros expanded_, in both bundlers and orders; _the flattener's diagnostic in a module whose macros it expanded_; _the flattener on Vite's dev server_; _@ydinjs/vite-traits-plugin_ (manifest and built files). The flattener's own suite passes without `macros()`: 314 tests |
| 11 | `plugin.node.test.ts` › _the expansion's api_ |
| 12 | [`checks/row-12-build.txt`](checks/row-12-build.txt); the root's `just test` and `just typecheck`, under _Verification_ |
| 13 | `package.node.test.ts`, and the root's `just typecheck-declarations` |

**Row 10's flattener place.** No diagnostic of the trait copy names the trait's own place: `trait-field` and its kin report at the consumer. The diagnostics that do carry another module's place are the parts', so the witness is a part module, which the flattener reads, with a call macro whose removed import moves the lines, and a misuse of `definePart` after it. The diagnostic names the misuse's line and column in the file as written.

## Mutations

[`probes/mutate.py`](probes/mutate.py) applies each, runs its row's test files, and writes the file back. Output: [`checks/mutations.txt`](checks/mutations.txt). Every mutation fails its row:

| Mutation | Row | Fails |
| --- | --- | --- |
| a decorator's own call counted as a use | 1 | 3 tests, the decorator's own call among them |
| a shadowed callee counted | 1 | the 12 shadowing tests |
| an unexported name refused as `macro-missing` | 2 | 3, in `expand()` and the plugin |
| the sibling run before the allowlist decides | 2 | 2, the sibling's run recorded |
| one lookup per call | 3 | the lookups' count |
| a built-in module refused as `macro-unresolved` | 3 | 2, in tsdown |
| every replacement as is | 4 | 4, by expected text and by running |
| every replacement in parentheses | 4 | 30, by expected text |
| a nested use expanded | 6 | 2 |
| calls before decorators | 7 | the order's expected text |
| an argument's import removed with the call | 8 | the argument's import |
| the flattener's loader without the expansion | 10 | 17, the dev server's among them |
| the expansion in the plugin's own context | 10 | the dev server's |

The mutation "an argument's import removed" removes the names that the arguments read along with the callee. A first version, which removed the call node instead of its callee, changed no output, so it couldn't fail any row.

## Measurement

[`probes/lookup-cost.ts`](probes/lookup-cost.ts) builds material-x's library with tsdown and its own configuration, with a copy of `packages/macros/src` at a revision in place of the built plugin. Output: [`checks/lookup-cost.txt`](checks/lookup-cost.txt). Means of five builds:

|  | `f5b0ee879` | this unit |
| --- | --- | --- |
| modules transformed | 273 | 273 |
| modules parsed | 82 | 124 |
| resolutions, sibling checks | 61, 61 | 388, 388 |
| through the `api`, for the flattener | — | 757, 757 (1172 in a process's first build) |
| the transform, summed, run one module at a time | 34.6 ms | 145.0 ms |
| the transform, summed as the host runs it concurrently | 17.1 s | 39.7 s |
| wall time | 5468 ms | 5238 ms |

**The transform's time is the serial sum: 0.53 ms per transformed module,** or 1.17 ms per parsed one, close to B1's estimate of 0.4 ms and under the stopping condition's 4 ms. The probe replays the transform on every module at the build's end, one after another, with the host's resolver, because the host runs transforms concurrently, and a handler's elapsed time then includes waiting on the others. The concurrent sum is 62 ms per module already at `f5b0ee879`, so it measures the waiting and not the expansion. The wall time doesn't change beyond the noise between builds, 4.4 s to 7.0 s.

## Documentation

- `packages/macros/README.md`: _Writing a call macro_, which called names are macros, `macro-nested` and the codes' table, testing a call macro with `expand()`, _Reading another module as the build expands it_, and the limits.
- `.agents/docs/trait-flattener-plugin.md`: the loader expands, and a change-record row.
- JSDoc on `CallContext`, `MacrosApi`, `ExpansionContext`, `ExpandedModule` and the example's macro.

## Verification

In slot b, Node 26, Chromium only, on 2026-12-10:

- **`packages/macros`:** `just test` gives 193 passed in 5 files; `just typecheck` passes.
- **`packages/vite-traits-plugin`:** `just test` gives 314 passed in 13 files, built after its last change; `just typecheck` passes.
- **Root:** `just test` gives 313 files and 11138 tests passed, 15 skipped. Two earlier runs were stopped by the machine, not by a test: the first by signal 9, and the second when Chromium's connection closed during `material-x/tests/list/sortable-list.browser.test.ts`, with no failing test and 84 files not run, while other sessions held 33 of 46 GB. `just typecheck` passes, 20 tasks, and so does `just typecheck-declarations`.
- **Row 12:** [`checks/row-12-build.txt`](checks/row-12-build.txt).
- **Finalize:** `fmt`, `lint-fix`, `fmt` and `lint` give no diagnostic on every changed TypeScript file of both packages. oxfmt ran on the Markdown and the probe, and lint doesn't apply to Markdown or to `.plan/`.
- **The example:** `example/expand.ts` prints the calls' expansion, and Vite's build of the page shows `counter.increment` from `nameOf` with no call of `nameOf` left. The tsdown library example runs as before.
