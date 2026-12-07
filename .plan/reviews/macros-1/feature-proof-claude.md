# `@ydinjs/macros`, iteration 1 — feature proof

**Files were read at:** `2d0058bd7`, #579's head on `repo/macros-1`, detached in slot `f`. **Diff reviewed:** `78e43f05b`, its merge base with `origin/main`, to `2d0058bd7`. **Records read at the same commit.** I read the unit at `868d1276b` first. The head then moved to `2d0058bd7`, which changes only `packages/macros/project.json`. So the tests, the mutations and the probes that I ran at `868d1276b` ran on the same `src`, `tests` and `README.md`, and they stand for `2d0058bd7`.

**Governing records:**

- [`RD-137`](../../decisions/RD-137.md), with the owner's ruling R1 to R7, his evaluation of Stage A ER1 to ER4, and properties 1 to 14. #579 implements properties 1 to 4, 7 to 12 and 14.
- The [plan](../../macros-1/macros-plan.md): §Stage B, §The package, §The macro API, rows 1 to 18, the mutations and §Documentation.
- [`RD-33`](../../decisions/RD-33.md) properties 4, 6 and 11, which `RD-137` property 7 applies unchanged.
- The implementer's [report](../../macros-1/macros-report.md), and Stage A's [report](../../macros-1/stage-a-report.md) as background.

**Lens:** feature proof. Each claim below is my own reading, or the output of a probe or a check saved under [`probes/`](probes/) and [`checks/`](checks/). I repair nothing and amend no record.

**Verdict: not accepted at `2d0058bd7`.** `verify` failed on `868d1276b`: `static`'s `just lint` had 12 errors in `packages/macros/example`, and I reproduced them ([`reviewer-1`](#reviewer-1)). `2d0058bd7` resolves that, and I checked it locally. `verify` on `2d0058bd7` failed only in `docs`, on a story that the unit doesn't touch. The implementation holds `RD-137`'s properties in the cases that the rows witness, and every one of the 17 mutations fails its rows when I run it again. Outside those cases, two Tier A defects go against properties 1 and 4 ([`reviewer-2`](#reviewer-2), [`reviewer-3`](#reviewer-3)). There is also a low-priority Tier A defect, a Tier B and a Tier C. The three places where the implementer's witness differs from the plan are within the record. Two of them need the architect to correct the text, and none needs the owner ([below](#the-implementers-three-differences)).

## Scope

**Covered.**

- `packages/macros/src`, read in full: `expand.ts`, `vite.ts`, `types.ts`, `bind.ts`, `bind.macro.ts` and `index.ts`. I read each against `RD-137`'s properties and the plan's macro API.
- `packages/macros/tests`: the four test files against rows 1 to 18. I read rows 3, 7, 9, 12 and 18 line by line, and the others for which cases they cover.
- The manifest, `files.json`, `tsdown.config.ts`, `project.json`, the package's `Justfile`, and the root `Justfile`, `vitest.config.ts` and `.scripts/vitest-config.ts` changes, against row 17 and §Stage B item 8.
- `README.md` against §Documentation, and its examples against the code's output.
- The flattener's order of refusals in `packages/vite-traits-plugin/src/composition/trait-class.ts`, for the implementer's first difference.
- CI: `verify` run 47700375257 on `868d1276b`.

**Not covered.**

- `example/` beyond lint and typecheck. I didn't run `just example` or its dev server.
- The Stage A probes in `.plan/macros-1/probes/`, except where `RD-137` cites them.
- A tsx module through the strip, which no row asks for.
- Property 13 and #568, which are out of scope.

## Verification

- **The package's tests** at `868d1276b`, after `aube install` and a build of `core`, `vite-traits-plugin` and `macros`: `aube exec just test` in `packages/macros` gives 4 files and 90 tests passed, as the implementer's record says.
- **The mutations.** I ran all 17 again with the implementer's [script](../../macros-1/probes/stage-b-mutate.py). Each fails the same number of tests as in the [record](../../macros-1/checks/stage-b-mutations.txt): 1, 10, 11, 4, 1, 18, 3, 6, 2, 1, 1, 10, 3, 1, 2, 9 and 1. The script restored `src`, and the tree was clean after it. So none of them is read only from the implementer's record.
- **Engines.** The affected files are the four `*.node.test.ts` files of the Vitest project `node/macros`. All four are Node tests, and the unit has no browser test. CI's `chromium` job runs every project, so it runs `node/macros`. The `firefox` and `webkit` jobs run only `*/firefox` and `*/webkit` projects, which don't include it. So no engine verdict applies. The mutations ran in Node.
- **CI.** Run 47700375257 on `868d1276b`: `static` failed ([`reviewer-1`](#reviewer-1)), and `typecheck` and `typecheck-declarations` were skipped after it. `docs`, `measurements` and `webkit` passed. The push of `2d0058bd7` cancelled `chromium` and `firefox`. Run 47701821243 on `2d0058bd7` failed. `static`, `chromium`, `firefox`, `webkit` and `measurements` passed, and `chromium` ran the four files of `node/macros`, 90 tests. `docs` failed in `just docs-smoke`: _"FAIL docs top-app-bar--docs"_, with _"request failed: …iframe.html?viewMode=story&id=top-app-bar--scrolling-page (net::ERR_ABORTED)"_. The unit changes no docs, story or `material-x` file. Between `868d1276b`, where `docs` passed, and `2d0058bd7`, only `packages/macros/project.json` changed. So I name this failure and don't report it as the unit's. `verify` still has to pass on the accepted head.
- **My probes:**
  - [`expansion-edges.ts`](probes/expansion-edges.ts) runs `expand()` on nine sources ([output](checks/expansion-edges.txt));
  - [`empty-import-build.ts`](probes/empty-import-build.ts) runs a tsdown library build with `macros()` ([output](checks/empty-import-build.txt));
  - [`vitest-strip.ts`](probes/vitest-strip.ts) runs Vitest 5.1.0 itself with `macros()` ([output](checks/vitest-strip.txt));
  - [`lint-without-build.txt`](checks/lint-without-build.txt) records the package's lint and typecheck without its build, and then with it.

## The implementer's three differences

The coordinator asked whether each is within the record or needs an architect's ruling.

**1. A public `@bind` in a built trait is `trait-field`, not `trait-member`.** _Within the record. The architect corrects the text, and no ruling is needed._

- **Property 7 requires** that `@bind` in a trait fails the build however the flattener reads it, and that the flattener doesn't change in iteration 1. Both hold. Row 12 asserts a build error in both bundlers and both plugin orders.
- **The code differs because of the flattener's own order.** At `trait-class.ts:597`–`614`, a non-static `PropertyDefinition` with a public key fails at once with `trait-field`, which is `RD-33` property 6. The check that the initializer doesn't read `this`, `RD-33` property 4, never runs for it. A private binding field passes that first check, and then `trait-member` refuses it. That is the code that property 7 names.
- **Property 7's second item and row 12's third item** name `RD-33` property 4 alone, so they predict the wrong code for a public method. Before the amendment on Stage A's findings, the text said `trait-field` for the public field, which is what the build reports. The README already states the observed codes.
- **What the architect corrects:** property 7's second item and row 12's third item should name `trait-field` (`RD-33` property 6) for a public binding field and `trait-member` (`RD-33` property 4) for a private one. If the architect wants this as a question: _"Does `RD-137` property 7 name the flattener's first refusal for each kind of binding field, `trait-field` for a public one and `trait-member` for a private one?"_

**2. `@bind` on a method with no body is `macro-parse`, not `bind-target`.** _Within the record. The plan's text needs correcting, and no ruling is needed._

- **Property 4 requires a build failure** for a method with no body, and names no code. It already expects another layer to refuse first: _"The declaration's type refuses most of them first."_
- **The parser refuses each form of a method with no body.** In my [probe](checks/expansion-edges.txt), an overload, an `abstract` method and a method of a `declare class` each fail in `parseSync` with _"A decorator can only decorate a method implementation, not an overload."_, at the decorator's offset. No macro runs. So row 7's `bind-target` can't be reached for this case. The row's position requirement, at the decorator, holds.
- **Row 7's text** should name `macro-parse` for a method with no body. The README already says so.
- **An observation, not a finding:** since the parser refuses all three forms, the body checks at `bind.macro.ts:22` (`!target.value.body`) and `expand.ts:452` (`target.value.body !== null`) can't be reached from any input that `expand()` accepts. That is for the cleanup lens.

**3. Row 18's "Vitest strips nothing" is witnessed with Vite's dev server.** _Within the record. No ruling is needed, and Vitest itself now has a witness._

- **Property 14** names Vite's build and its dev server, not Vitest. The plan's row adds Vitest.
- **The implementer's reason doesn't hold.** The report says that _"running Vitest itself with the plugin belongs to #568"_. My [probe](probes/vitest-strip.ts) runs Vitest through its Node API, with `macros()` given inline and no shared configuration. #568 isn't needed for that.
- **The property holds in Vitest.** Vitest 5.1.0 expanded the test file in its `ssr` environment. The strip ran once and stripped nothing. The test passed: the detached `increment()` counted, the private `#report` was bound, and the instance owned `increment` ([output](checks/vitest-strip.txt)).
- I don't report the committed witness as a finding. Vitest transforms test files through Vite's `ssr` environment, which the committed witness drives directly, and my probe shows that Vitest's own path gives the same result.

## Findings

### reviewer-1

**Tier B. `verify` failed on `868d1276b`, because `@ydinjs/macros`'s lint and typecheck need the package's own build, which nothing built first. Resolved at `2d0058bd7`: its `static` job passed.**

- **Current behaviour.** CI's `static` job, step `aube exec just lint`, fails with 12 errors in `packages/macros/example` (`no-unsafe-call` and `no-unsafe-member-access`, in `expand.ts`, `lib/tsdown.config.ts`, `src/once.macro.ts` and `vite.config.ts`). The job's `typecheck` and `typecheck-declarations` steps were skipped after it.
- **Cause, as observed.** The example imports `@ydinjs/macros`, `@ydinjs/macros/vite`, `@ydinjs/macros/bind.js` and `@ydinjs/macros/bind.macro.js`. These resolve through the manifest's `exports` to the built files at the package root. nx's `lint` and `typecheck` depend on `^build`, which is the builds of the dependencies, and `project.json` adds `core` and `vite-traits-plugin` as dependencies. Nothing builds the package itself before its own lint or typecheck. The implementer's local checks passed because the package was already built.
- **Reproduction.** I ran [`lint-without-build.txt`](checks/lint-without-build.txt) in `packages/macros` with the built files removed. `just lint` gives the same 12 errors as CI. `just typecheck` gives 12 errors, `TS2307` for those specifiers and `TS7006` after them. After `just build`, both pass.
- **Required property.** Row 17 requires that the root's `build`, `typecheck`, `lint` and `test` reach the package, which needs them to pass from a clean checkout as CI runs them. Nothing is accepted until `verify` passes on its head ([rule](../../../.agents/docs/test-architecture.md#engines-in-development-and-in-review)).
- **Resolution at `2d0058bd7`.** `project.json` adds the package's own `build` to the `dependsOn` of `lint`, `lint:fix` and `typecheck`. I removed the package's built files and ran `nx run-many -t lint --projects=macros` and then `-t typecheck`. Each built `@ydinjs/macros` first and passed. The package's own `just lint` and `just typecheck`, run without nx, still need the build first.

### reviewer-2

**Tier A. Two macros that come from one import declaration leave an empty import of the declaration's module, and a library build keeps it as a side-effect import.**

- **Current behaviour.** In `import { bind, traced } from './decorators.ts';`, when both bindings are used as macros, `expand()` writes `import {  } from './decorators.ts';`. This happens on one member (`@traced @bind m() {}`) and on two (`@bind m() {}` and `@traced n() {}`) ([output](checks/expansion-edges.txt)). Each expanded binding's specifier is removed separately, so the check that every specifier of the declaration is removed never sees both of them.
- **What a consumer observes.** I ran a tsdown library build of a module that uses `@second @first` from `@acme/decos/decorators.js`, a dependency that the build leaves external. The built JavaScript starts with `import "@acme/decos/decorators.js";`. The same build with `@first` alone has no import ([output](checks/empty-import-build.txt)). So a consumer of the library loads the declaration's module at run time, and needs its package installed, although the code reads nothing from it. In a build that bundled the dependency instead, rolldown dropped the import, because this declaration module has no side effects. I observed that and didn't save it.
- **Requirement violated.** `RD-137` property 1: _"The output holds neither the decorator nor the import of its declaration."_ Row 3: _"the import declaration is gone when it is empty."_ The README's first paragraph makes the same promise. Row 3's witness covers one removed specifier and one kept specifier, never two removed ones.
- **Required property.** When every specifier of an import declaration is a removed macro binding, the declaration is gone from the output, whichever number of macros it names.

### reviewer-3

**Tier A. `@bind` on a public method whose key is a string or numeric literal fails with `macro-edit`, although property 4 doesn't refuse it.**

- **Current behaviour.** `@bind 'm'() {}` and `@bind 0() {}` fail the expansion with `macro-edit`: _"a wrap needs an instance method with a body and a key that is not computed"_ ([output](checks/expansion-edges.txt)). Neither key is computed. `bind.macro.ts` lets the member through, because its check refuses only a computed key. Then `isWrappable` (`expand.ts:446`) refuses any key that isn't an `Identifier` or a `PrivateIdentifier`.
- **Requirement violated.** `RD-137` property 4: _"`@bind` stands on a public or a private instance method"_, and its list of refusals names _"a member with a computed key"_ and not a literal key. The plan's macro API says that the wrap _"applies to the decorated member, which must be a public or private instance method with a body and a key that isn't computed"_. So the record requires this member to expand. Even if a refusal were wanted, the code is the plugin's misuse code, `macro-edit`, which says that the macro misused the API, and not `bind-target`. The message is also false about the key.
- **Routing.** Expanding the member follows the record as written. If the architect would rather refuse a literal key, property 4's list and row 7 have to change, and the refusal is then `bind-target`. That choice is the architect's.

### reviewer-4

**Tier A, low priority. A decorator whose name an inner binding shadows is expanded as the imported macro.**

- **Current behaviour.** In `function f(bind) { return class { @bind m() {} }; }`, in a module that imports `bind` from a declaration with a macro, the inner `@bind` reads the parameter. The expansion still replaces it with `m = this.m.bind(this);` ([output](checks/expansion-edges.txt)). The function that the caller passes never runs as a decorator. `importOf` (`expand.ts:178`) looks the name up among the module's imports with no scope.
- **Requirement violated.** `RD-137` property 1: a macro runs _"in place of a decorator … that names an imported binding"_, and this decorator names a parameter. The README's limits mention shadowing only for the import that stays, not for an expansion of a decorator that isn't the macro.
- **Why the priority is low.** A module that imports a macro and also binds its name in an inner scope is unusual. When it happens, the build gives a different program with no error.
- **Required property.** A decorator is a macro's use only when its identifier resolves to the module's import binding. Otherwise the limit is stated where the README states the other shadowing limit.

### reviewer-5

**Tier B. The README's quick start shows an output that the build doesn't give, from a source that doesn't compile.**

- **Current behaviour.** In the source, `open` comes before `#onKey`. The README shows the expansion with `#onKey = this.#onKey_1.bind(this);` before `open = this.open.bind(this);`. `expand()` writes `open`'s field first, in the members' source order, as the README's own section on the wrap says ([output](checks/expansion-edges.txt), _the README's quick start_). The source also reads and writes `this.#visible`, which the class never declares. `oxc-parser` doesn't check that, but TypeScript and rolldown's semantic checks refuse it.
- **Why it is a problem.** A reader learns the order of the binding fields from this example. It is the order that the property _"a field declared after the binding field reads the bound function"_ depends on, and the example contradicts the rule stated below it. A reader who copies the source gets a compile error.
- **Required property.** The README's examples are what the build gives, from a source that compiles.

### reviewer-6

**Tier C. `clean-build` leaves the build's hashed chunks, and the manifest's `files` would publish stale ones.**

- **Current behaviour.** With four entries and `unbundle: false`, tsdown writes shared chunks: `expand-<hash>.js`, its map, and `types-<hash>.d.ts`. `files.json` lists only the four entries, so `just clean-build` doesn't remove the chunks ([`lint-without-build.txt`](checks/lint-without-build.txt): `expand-DL4dDSlQ.js` and `types-wKTtOnqa.d.ts` remain). A later build whose chunk hash changes leaves the old chunk beside the new one. The manifest's `files`, `*.js`, `*.js.map` and `*.d.ts`, would publish both.
- **Why it is Tier C.** The package is `private`, and CI builds from a clean checkout, so nothing published or tested reads a stale chunk today.
- **Required property.** `clean-build` removes everything that `build` writes.

## The decision's status

The `[noci]` commit `9a36cf754` adds _"**Implemented** by #579: properties 1 to 4, 7 to 12 and 14"_ to `RD-137`'s status. [`reviewer-2`](#reviewer-2) is against property 1 and [`reviewer-3`](#reviewer-3) is against property 4. So until they are resolved, that sentence claims more than the branch holds.

## Next

- **The implementer:** `reviewer-2` to `reviewer-6`. A recheck covers what the remediation changes, and reads `verify` on its head.
- **The architect:** the text of `RD-137` property 7 and plan rows 7 and 12 ([differences 1 and 2](#the-implementers-three-differences)), and the choice in [`reviewer-3`](#reviewer-3) if a literal key should be refused rather than expanded.
