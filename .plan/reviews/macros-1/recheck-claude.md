# PR #579, the remediation of the feature proof: recheck

**Files were read at:** `91009f48c`, the head of `repo/macros-1` and of PR #579, detached in slot f. **Diff reviewed:** `f7e91da2e..91009f48c`. The [feature proof](feature-proof-claude.md) was committed at `f7e91da2e`. Since then:

- `de79ef871` records the architect's rulings: `RD-137`'s paragraph _"Ruled 2026-12-06"_, and the plan's third amendment with [_What the plan said before the feature proof_](../../macros-1/macros-plan.md#what-the-plan-said-before-the-feature-proof);
- `cd674b0a1` is the implementer's remediation of `reviewer-2` to `reviewer-6`, and the report's section [_The feature proof's fixes_](../../macros-1/macros-report.md#the-feature-proofs-fixes);
- `91009f48c` merges `origin/main` at `e6274724c`, which brings #569, the site package.

**Governing records:** [`RD-137`](../../decisions/RD-137.md) properties 1, 3, 4 and 7, as ruled at `de79ef871`. The [plan](../../macros-1/macros-plan.md)'s rows 3, 5, 7 and 12 and its macro API, as amended.

**Lens:** a recheck of what `f7e91da2e..91009f48c` changes. The affected files are the package's four Node test files. No engine applies: every test of the package runs in Node, and CI's `chromium` job runs the `node/macros` project. The runs are in [`checks/`](checks/), and the probes are in [`probes/`](probes/).

**Verdict: the feature proof's findings are resolved, and so is the text for its two differences. One residual Tier A defect of low priority remains in the fix of `reviewer-4`, with two Tier C findings.** Whether the residual is fixed on this branch or registered as an issue is not this lens's decision ([routing](#routing)). `verify` on `91009f48c` was still running when I wrote this report. The closing message gives its result, and nothing is accepted until it passes.

## Scope

- **Read:** `de79ef871` in full, and the source, test, README and `files.json` changes of `cd674b0a1`. The merge's combined diff of `Justfile`, `vitest.config.ts` and `.scripts/vitest-config.ts`, and its `Justfile` project lists beside `origin/main`'s.
- **Ran,** after `aube install` and a build of `core`, `vite-traits-plugin` and `macros`:
  - **The package's suite:** 4 files, 101 tests passed.
  - **The feature proof's probes again.** [`expansion-edges.ts`](probes/expansion-edges.ts): two macros of one declaration leave no import, `@bind 'm'() {}` gives `'m' = this['m'].bind(this);`, `@bind 0() {}` gives `0 = this[0].bind(this);`, and the shadowed decorator stays. [`empty-import-build.ts`](probes/empty-import-build.ts): the tsdown build with two macros has no import, as with one.
  - **Eight mutations of the fixes,** with [`recheck-mutate.py`](probes/recheck-mutate.py) ([output](checks/recheck-mutations.txt)). Seven fail their rows, and one survives ([`recheck-2`](#recheck-2)).
  - **Five scopes and the README's quick start,** with [`recheck-scopes.ts`](probes/recheck-scopes.ts) ([output](checks/recheck-scopes.txt)).
  - **`clean-build`:** after a build, `just clean-build` leaves no `.js`, `.d.ts` or `.map` in the package's root, and the build writes 14 again.
- **Not covered:** `example/` beyond the quick start. #569's own files, which the merge brings unchanged. The feature proof's 17 mutations, whose mechanisms the remediation doesn't change: the package's suite passes, and their rows pass.

## The feature proof's findings and differences

- **Difference 1, `trait-field`:** `RD-137` property 7's second item now names `trait-field` (`RD-33` property 6) for a public binding field and `trait-member` (`RD-33` property 4) for a private one, and row 12 does too. The tests already asserted these codes.
- **Difference 2, a method with no body:** row 7 names `macro-parse` at the decorator for an overload, an `abstract` method and a method of a `declare class`. The tests now have all three.
- **`reviewer-1`:** it was resolved at `2d0058bd7`.
- **`reviewer-2`, resolved.** The removed specifiers of each declaration are collected, and then removed together. Row 3 has the two cases, on one member and on two. With each specifier removed alone again, both fail (R1).
- **`reviewer-3`, resolved under the ruling.** A wrap takes a key that is a string or a numeric literal, and the field reads it as written. Row 5 checks both texts and runs them. With the literal refused again, both of row 5's literal tests fail (R2). An observation, not a finding: a BigInt key, `@bind 1n() {}`, is still `macro-edit`. The grammar counts it as a numeric literal, and the ruling names string and numeric literals. I don't report it, because no user writes a BigInt method name.
- **`reviewer-4`, resolved for the scopes that its rows name.** The scope check reads the scopes between the program and the class. Five rows cover a parameter, a block's `const`, a function's `var`, a `catch` parameter and the class's own name, and each mutation of one of these fails its row (R3 to R7). Two scopes are misread ([`recheck-1`](#recheck-1)), and one branch has no witness ([`recheck-2`](#recheck-2)).
- **`reviewer-5`, resolved.** The quick start declares `#visible`, and the output that it shows equals the source's expansion after rolldown's strip, except for indentation and quotes ([output](checks/recheck-scopes.txt)).
- **`reviewer-6`, resolved.** `files.json` lists `expand-*.js`, `expand-*.js.map` and `types-*.d.ts` as `clean.extras`.
- **The status sentence** stands by the architect's ruling.

## The merge

`91009f48c` resolves the three conflicts by keeping both sides. `macros` and `site` are both in the typecheck, `fmt`, `fmt:check`, `lint` and `lint:fix` lists. `macros` alone is in the `clean:build`, `_package-builds` and `typecheck-declarations` lists, where `origin/main` has no `site`. `vitest.config.ts` passes both roots, and `.scripts/vitest-config.ts` adds both projects. One comment is stale ([`recheck-3`](#recheck-3)).

## Findings

### recheck-1

**Tier A, low priority. The scope check takes a `var` in another class's static block for a binding of the enclosing function, and it doesn't read a TypeScript namespace's declarations.**

- **Current behaviour** ([output](checks/recheck-scopes.txt)):
  - In `function f() { class X { static { var bind = 1; } } return class A { @bind m() {} }; }`, the `var` is local to the static block. `A`'s `@bind` reads the module's import, but the expansion leaves the module unchanged. `varsOf` (`expand.ts`) stops at functions, not at a static block, so it counts the static block's `var` as `f`'s.
  - In `namespace N { const bind = …; export class A { @bind m() {} } }`, `@bind` reads the namespace's `const`, but the expansion replaces it with the binding field. `isShadowed` reads blocks, functions, `switch`, `catch`, `for` and classes, and not a `TSModuleDeclaration`'s body.
- **Requirements violated.** `RD-137` property 1: a macro runs in place of a decorator that names an imported binding. Property 3: a macro's decorator _"is never left in the output, where it would be a syntax error in the browser"_. The first case leaves one. The README's new limit says that a decorator whose name _"a variable"_ of an enclosing scope binds stays as written, and the second case contradicts it.
- **Why the priority is low.** Both need an unusual module: a `var` named as an imported macro inside a static block, or a namespace that declares a value named as one.
- **Required property:** a decorator is a macro's use exactly when its identifier resolves to the module's import binding.

### recheck-2

**Tier C. No row witnesses that an enclosing class's name shadows a decorator.**

- **Current behaviour.** With `isShadowed`'s branch for an enclosing `ClassDeclaration` or `ClassExpression` removed, all 101 tests pass (R8). [`recheck-scopes.ts`](probes/recheck-scopes.ts) shows that the unmutated code keeps such a decorator as written. The report lists _"an enclosing class's name"_ among the scopes that the check covers. The branches for `switch`, `for` and a function expression's own name have no row either. I didn't mutate them.
- **Why it is Tier C.** The code behaves correctly. Only the witness is missing, and the record names no row for each scope.
- **Required property:** each scope that the README and the report say the check reads has a row that fails without it.

### recheck-3

**Tier C. After the merge, `Justfile`'s comment says _"Type-check the ten packages"_, and its list has eleven.**

Both sides added one package to the list under the comment, which `origin/main` gives as ten. The list at `91009f48c` names 11 projects: `box-quad`, `core`, `tproc`, `drag`, `vite-custom-element-assets`, `vite-traits-plugin`, `macros`, `size-limit-preset-rolldown`, `mutator`, `material-x` and `site`.

## Routing

- **The implementer:** `recheck-2` and `recheck-3`, and `recheck-1` if it is fixed on this branch.
- **The coordinator and the architect:** whether `recheck-1` blocks the merge. If it doesn't, it outlives the branch, and the architect registers it as an issue ([`findings.md`](../../../.agents/docs/findings.md#registering)).
