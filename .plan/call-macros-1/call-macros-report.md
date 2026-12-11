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
| 4 | `call.node.test.ts` › _the replacement_: the forms by expected text, a module that runs, `macro-edit`, an error at the node, `addImport` after a hashbang and the prologue, `uniqueName`, the source map; _the replacement's places_ (`RD-157` B7) |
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
| no `;` before a statement's `(` | 4, the replacement's places | 2, the `;` items |
| a `;` before every statement's `(`, whatever ends the statement before it | 4, the replacement's places | 1, after a line that ends with `;` |
| no parentheses where the next character joins the text's last token | 4, the replacement's places | 3, the joining items |
| no parentheses around a string literal that is a whole statement | 4, the replacement's places | 2, `'use strict'` and `'use client'` |
| parentheses around every string literal at a statement's start | 4, the replacement's places | 1, `nameOf(value).length;` |
| a nested use expanded | 6 | 2 |
| calls before decorators | 7 | the order's expected text |
| an argument's import removed with the call | 8 | the argument's import |
| the flattener's loader without the expansion | 10 | 17, the dev server's among them |
| the expansion in the plugin's own context | 10 | the dev server's |
| the flattener's place not mapped back through the expansion's map | 10 | the place of a flattener diagnostic in a module that the loader expanded |
| the `api`'s map given as `generateDecodedMap`'s native object | 11 | the map's JSON round trip |
| the descriptor check's read expanded | 10, a module read for what it declares | 5: the part check's fixture in each bundler and order, and on the dev server |
| a tuple alias's read expanded | 10, a module read for what it declares | 5: the tuple alias's fixture in each bundler and order, and on the dev server |

The mutation "an argument's import removed" removes the names that the arguments read along with the callee. A first version, which removed the call node instead of its callee, changed no output, so it couldn't fail any row.

## The `api`'s map, on the owner's ruling of 2026-12-10

`RD-157` property 10, as amended at `fb9e66908`, and the plan's [ruling](call-macros-plan.md#the-owners-ruling-on-the-apis-map-2026-12-10):

- **`MacrosApi.expand`'s map is decoded,** a plain object of type `DecodedSourceMap`, which `vite.ts` exports: `generateDecodedMap`'s fields copied, because the native object's are getters that `JSON.stringify` doesn't write (B5), with each missing `sourcesContent` entry as `null`. `expandModule` gives it on demand, so the module's own transform still decodes nothing and gives the host its map encoded. `expand()` gives `code`, `map` and `diagnostics`, as before.
- **The flattener decodes no VLQ.** `BASE64` and `decodeSegment` are gone. `originalPlace` reads one line's decoded segments, and `place()` maps through both the lowering's map and the expansion's with it. The flattener's statement of the `api`'s shape gives the map's `mappings` decoded.
- **Row 11** compares `JSON.parse(JSON.stringify(map))` with the expected map, written out field by field from the transform's own map, its mappings decoded by `@jridgewell/trace-mapping`. A first form compared the round trip with the map itself, and the native mutation survived it, because `toEqual` reads only own enumerable properties and the native map has none. Row 13 checks that `vite.d.ts` exports `DecodedSourceMap`.
- **Readers of the `api`'s map:** the flattener's `place()` and row 11's test, and nothing else. `git grep` finds the `api` called by the architect's probe `plugin-discovery.ts`, which reads no map, and wrapped by `lookup-cost.ts`, which passes the map through. No reader needs the encoded form.
- **The README**'s _Reading another module as the build expands it_ states the map's shape. `trait-flattener-plugin.md` names no encoding, so it doesn't change.

## `verify`'s browser jobs at `6b030cde3`: the cause, and the open question

`verify` failed at `6b030cde3` (run 48587154008) in chromium, firefox and webkit: a tester iframe never became ready, `select.browser.test.ts`'s in CI, and the run stopped with 85 files not run. **It is this unit's.** The evidence is in [`checks/browser-jobs.txt`](checks/browser-jobs.txt).

- **Reproduced** in slot b with CI's command after deleting Vite's caches. The branch's run stopped the same way, at another file (`press-target.browser.test.ts`), and main's didn't.
- **The mechanism.** On the branch, Vite's dev optimizer finds `@vitest/browser` as a new dependency a second after the start, reoptimizes, and reloads the page ("Vite unexpectedly reloaded a test"). Main's run finds nothing new and doesn't reload. A tester that the reload interrupts can stay uninitialized, and the run waits 60 s for it.
- **Why the branch finds it.** The flattener's loader reads `packages/material-x/tests/support/accessibility-commands.node.ts`, which test files import for a type only, through `mayReadDescriptors`. Since this unit, the loader reads every module through `api.expand` (`RD-157` property 9). The module calls `defineBrowserCommand(…)`, an import of `@vitest/browser`, so the expansion looks the specifier up through the component's transform context (property 3). Vite's resolver registers a bare specifier that a module outside `node_modules` resolves as a discovered dependency (`finalizeBareSpecifier`, `registerMissingImport` in `vite/dist/node/chunks/node.js`). A plugin can't ask `this.resolve` not to register it: the resolver's `scan` flag isn't one of its options. Main's loader didn't expand, and iteration 1 resolved only a decorator's imports, so main resolves nothing there.

**Not fixed here: each fix changes what `RD-157` settles,** so it goes back to the architect:

- the loader expands only the modules that it reads for a trait or a part, and not those that it reads for descriptors (property 9 says every module);
- the expansion's lookup resolves a bare specifier without the host, through rolldown's resolver with the `import` condition, as it already does for an external import (property 3 resolves through the host, and an alias of Vite applies to a bare specifier);
- the repository's Vitest configuration lists `@vitest/browser` in `optimizeDeps.include`. That clears this run, but any dev server with both plugins still reloads when the loader reads a module that the page doesn't load, and that module calls a dependency's export.

## A module read for what it declares, on the ruling of 2026-12-11

`RD-157` property 9, as amended at `0fa67bfb8`, and the plan's [section on the failure](call-macros-plan.md#the-browser-jobs-failure-2026-12-11). Evidence: [`checks/declared-reads.txt`](checks/declared-reads.txt).

- **The loader has two reads.** `ModuleLoader.load` reads a module for its code, expanded, and `loadDeclared` reads one as written, with layer (b) lowered as before. The flattener's `place()` maps through an expansion only for a module that `load` expanded.
- **Read as written:** the descriptor index (`descriptorsOf`, which `mayReadDescriptors` and `checkDescriptorReads` share); `declarationsOf`, for a TypeScript module that the analysis didn't read for its code and for a `.d.ts`; the `package.json` that `declarationFile` and `rebase` read, which the plan's list didn't name; and the module of a tuple alias, which `addTrait` reads through `declaresClass` to look for the trait's class. When the class is there, `addTrait` reads the module through `loadCtx`, expanded, and copies its members. `declaresClass` uses the analysis's text when the module was already read for its code.
- **Read for its code, expanded, unchanged:** `loadCtx` (a trait, a class or composition of a chain, a `converters` trait) and `resolvePart` (a part).
- **Diagnostics.** No flattener diagnostic carries a place in a text read as written: the ones with another module's id are a part's, from `resolvePart`'s expanded read. A macro never runs on a read as written.
- **Row 10's new item** is in `packages/macros/tests/builds.node.test.ts`: `declared.ts` imports `helper` from `only-declared` under the tree's `node_modules`, and `shape-reader.ts` and `alias-consumer.ts` import only types from it. In Vite's build and tsdown's, in both orders, a plugin before the others records no request to resolve `only-declared`. On Vite's dev server, after either module is served, the client's optimizer has discovered nothing.
- **CI's chromium job's command,** with every Vite cache removed and `DEBUG=vite:deps`: every optimization logs _"using post-scan optimizer result, the scanner found every used dependency"_, and no line names a new dependency, a re-optimization or a reload. 312 of 316 files passed. Four Node rows failed for reasons outside the unit, and their files pass when run again: mutator's row read the `DEBUG` line as Vitest's output; reduced-motion's row read `packages/material-x/tooltip/`, an ignored build left in the slot by the tooltip branch; and two rows timed out at 5 s.

## The feature proof's `reviewer-2` and `reviewer-3`, 2026-12-11

On the [feature proof](../reviews/call-macros-1/feature-proof-claude.md), not accepted at `313fcbe19`. Evidence: [`checks/add-import-scope.txt`](checks/add-import-scope.txt).

- **`reviewer-2`, `addImport` under a scope that binds the import's name.** `addImport` gives an existing import's local name only where no scope between the module and the use binds that name, read by `isShadowed` on the steps to the use, as a macro's own import is read. Elsewhere it adds the import again, under a name that no identifier of the module has, so no scope binds it. The use is the call for a call macro and the decorator for a decorator macro. The README's _"which is free in the module"_ holds, now at the use too.
- **Rows:** in `call.node`, a call macro under a parameter and under a block's constant that bind `helper` gets `helper_1` from a second import, and one where nothing binds it gets `helper`; in `expand.node`, a decorator macro on a class declared in a function whose parameter is `trace` gets `trace_1`. The three binding rows fail against `313fcbe19`'s `expand.ts`, where the replacement reads the parameter, the constant and the parameter. The mutation `add-import-ignores-scope` fails the same three.
- **Limit:** a decorator macro's text that a wrap puts inside a method body is read at the decorator, so a parameter of that method isn't seen. No macro of the package writes the import's name there.
- **The rows' expected texts parenthesize the call,** as property 4 does today. `reviewer-1`'s ruling may change those texts as it changes the other rows'; the repair doesn't depend on it.
- **`reviewer-3`, the implementer's half.** `RD-137`'s paragraph on `RD-157` and `RD-157`'s amendment of 2026-12-10 say **Implemented** by #699. `RD-137`'s text that the flattener _"reads every module"_ is the architect's.

## The replacement's places, on the ruling of 2026-12-11

On the plan's section [_The replacement's places_](call-macros-plan.md#the-replacements-places-2026-12-11), `RD-157` property 4 as amended (B7), for the feature proof's `reviewer-1`. Evidence: [`checks/replacement-places-rows.txt`](checks/replacement-places-rows.txt).

- **The code.** `asExpression` still writes the general rule's text. A new `atCall` writes it where the call stands, from the call's steps down the tree that the expansion already parsed, and from the source, with no parse of its own:
  - a text written as is that ends with a character of a name goes in parentheses when the source's next character continues a name, and a number in decimal digits when it is `.`;
  - a string literal written as is whose parent is an expression statement goes in parentheses;
  - a text with `(` first gets `;` before it when the innermost expression statement holding the call starts where the call does, sits in a list (an array of its parent), isn't the first, and the statement before it doesn't end with `;`.
- **Rows,** in `call.node` › _the replacement's places_, each by expected text and by running the module:
  - the `;` after a line with no semicolon, and after an object literal with no semicolon;
  - parentheses for `integer().toFixed(1)`, `integer()in { 42: 1 }` and `key()in { a: 1 }`;
  - `('use strict')` in a function with a default parameter, which runs, and `('use client')` as a module's first statement, with no directive;
  - the general rule's text, unchanged, after a line that ends with `;`, as the body of `if (true)` after a line with no semicolon, as a block's first statement, before ` .toFixed` and `?.toFixed`, and for `nameOf(value).length;`.

  The first three items' seven rows fail at `313fcbe19`, and the fourth item's six pass there.

- **Mutations:** the five that the plan adds, each alone, fail their items (the table above). At this head the two older mutations of row 4 fail more rows than the table's first record: "every replacement as is" fails 8 (the rows of `reviewer-2`'s `addImport` and an object literal place among them), and "every replacement in parentheses" fails 33 (three of the new guards among them).
- **The general rule's expected texts:** none changes. The 207 tests of `packages/macros` before the change pass unchanged, including every expected text that holds a replacement, in `call.node`, `expand.node`, `plugin.node` and `builds.node`. The flattener's suite passes too, on a fresh build: 314 tests.
- **Documentation:** the README's _Writing a call macro_ states the property and the three places, and the JSDoc of `CallContext.replace` and of `atCall` state them.
- **Lint:** the first version of `atCall` tripped `no-misleading-character-class` and `prefer-optional-chain`. I wrote the new code over again, its character class with `\u200D` first and its statement check as an optional chain. No existing code was hand-edited to satisfy the linter.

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
- `.agents/docs/trait-flattener-plugin.md`: the loader expands, and a change-record row. On 2026-12-11: which reads are expanded and which are read as written, and a second row.
- JSDoc on `CallContext`, `MacrosApi`, `ExpansionContext`, `ExpandedModule` and the example's macro.

## Verification

In slot b, Node 26, Chromium only, on 2026-12-10:

- **`packages/macros`:** `just test` gives 193 passed in 5 files; `just typecheck` passes.
- **`packages/vite-traits-plugin`:** `just test` gives 314 passed in 13 files, built after its last change; `just typecheck` passes.
- **Root:** `just test` gives 313 files and 11138 tests passed, 15 skipped. Two earlier runs were stopped by the machine, not by a test: the first by signal 9, and the second when Chromium's connection closed during `material-x/tests/list/sortable-list.browser.test.ts`, with no failing test and 84 files not run, while other sessions held 33 of 46 GB. `just typecheck` passes, 20 tasks, and so does `just typecheck-declarations`.
- **Row 12:** [`checks/row-12-build.txt`](checks/row-12-build.txt).
- **Finalize:** `fmt`, `lint-fix`, `fmt` and `lint` give no diagnostic on every changed TypeScript file of both packages. oxfmt ran on the Markdown and the probe, and lint doesn't apply to Markdown or to `.plan/`.
- **The example:** `example/expand.ts` prints the calls' expansion, and Vite's build of the page shows `counter.increment` from `nameOf` with no call of `nameOf` left. The tsdown library example runs as before.
