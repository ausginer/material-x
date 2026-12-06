# Plan: `@ydinjs/macros`, iteration 1: decorator macros and `@bind` (`RD-137`)

**Decided 2026-12-06 by the owner,** who worked it out with Mx Architect Explainer, and relayed by the coordinator for #567. [`RD-137`](../decisions/RD-137.md) records the ruling, the answers to the open questions and the reasons. This plan states what iteration 1 delivers, in two stages: a prototype that the owner tries, and then the production unit.

**Recipient:** the implementer. **Branch:** `repo/macros-1`, from `origin/main` at `e035ef8b7`. The plan and its implementation share this branch and one pull request. **Governing records:**

- [`RD-137`](../decisions/RD-137.md), which this plan implements: properties 1 to 4, 7 to 12 and 14;
- [`RD-33`](../decisions/RD-33.md) properties 4, 6 and 11, which apply to `@bind`'s expansion unchanged (`RD-137` property 7);
- [`trait-flattener-plugin.md`](../../.agents/docs/trait-flattener-plugin.md), for the flattener's order of transforms and its `load` stage;
- `CONTRIBUTING.md` Part I, _Dependencies of a published package_, for the manifest.

**Answered 2026-12-06 by the owner,** and relayed by the coordinator with his approval of this plan: `RD-137` Q1 (a) and Q2 (a). Q1 sets row 4's last witness. Q2 puts the wiring into the repository's builds in a unit after this one (`RD-137` property 13). Before this amendment, this paragraph said that both questions were open and that neither stopped the plan.

**Amended 2026-12-06 by the architect,** on Stage A's [report](stage-a-report.md), at `9f8877837`: `RD-137` properties 4 and 7 changed on its findings P-a and P-b. Row 5's expected text is property 4's new public field. Row 12 names the refusal that each read of a trait gives, and adds tsdown, which Stage A didn't probe. Row 13 builds `@bind` on a public method. Before this amendment, row 5 expected `method = this.method.bind(this);`, row 12's trait witness was _"`@bind` in a trait is `trait-field` for a public method and `trait-member` for a private one"_, and row 12 named no bundler. The rest of Stage A's findings wait for the owner's evaluation and the architect's revision for Stage B.

**Amended again 2026-12-06 by the architect,** on the owner's evaluation of Stage A, which Mx Architect Explainer relayed through the coordinator, read at `15ec71c8d`. The owner accepted the prototype. `RD-137` records his rulings as ER1 to ER4 and changes properties 3, 4 and 10 to 12, and adds property 14. This plan follows them. [Stage B](#stage-b-the-production-unit) lists what changes from the prototype, and [the macro API](#the-macro-api) is no longer provisional. Rows 2, 5, 8, 9, 11 to 13, 15 and 17 changed and row 18 is new, and so did the mutations and the documentation. What they said before is [at the end](#what-the-plan-said-before-the-evaluation).

**Amended a third time 2026-12-06 by the architect,** on #579's [feature proof](../reviews/macros-1/feature-proof-claude.md), read at `2d0058bd7`, with `RD-137`'s ruling of the same date. Row 5 adds a key that is a string or a numeric literal (`reviewer-3`), and the macro API's wrap says how it reads one. Row 7 names `macro-parse` for a method with no body, which the parser refuses. Row 12 names `trait-field` for a public binding field in a built trait. What they said before is [at the end](#what-the-plan-said-before-the-feature-proof).

## Stage A: the prototype

**Done:** the prototype is `0120be9c2`, its [report](stage-a-report.md) is `9f8877837`, and the owner accepted it on 2026-12-06 (`RD-137` ER1 to ER4).

`@ydinjs/macros` is a new architecture with a public surface for macro authors, so it goes through the [prototype checkpoint](../../.agents/docs/agent-workflow.md#architecture-prototypes) before its rows are owed in full. The owner judges what a macro's author writes and reads.

**Build, as committed source at its normal paths on this branch:**

- `packages/macros`: the expansion core, `expand()`, `@bind` with its declaration and its sibling macro, and the plugin at `@ydinjs/macros/vite`, as [The package](#the-package) says;
- an example that the owner runs with one command, which shows:
  1. `@bind` on a public and a private method in a page served by Vite's dev server, and the same page built;
  2. a macro of the example's own project, `*.macro.ts` beside its declaration, used in that page;
  3. `expand()` printing a source and its expansion, for a macro's author;
  4. a library built with tsdown, whose JavaScript and declarations show what property 7 and row 13 require.

**Probe the assumptions most likely to change the design, and report each one, observed or not:**

- **P-a. Declarations come from source.** In a tsdown build with declarations, does the declarations plugin read the module before the macros transform it? A generated field in a `.d.ts`, or an `isolatedDeclarations` error on one, changes how the plugin hooks in (row 13).
- **P-b. The macros run before the flattener** whatever the order of the two in the plugin array, with the flattener's `load` stage in front of both (row 12).
- **P-c. A dev server picks up an edited macro module.** Node caches an imported module, so state what reloads it and what it costs.
- **P-d. A module with no decorator costs nothing more** than a text check: no parse.

**Not owed at this stage:** the rows' full witnesses, the mutation checks, the documentation and the declaration checks. Report the missing capabilities, the known defects and the limits. Keep observations apart from estimates.

**Stop after Stage A.** Report the prototype's commit, its paths, the launch command and each probe's result. The architect revises the API and the rows on the owner's evaluation. The owner chooses whether to continue, change direction or stop.

## Stage B: the production unit

It starts on the owner's acceptance of this revision. It owes [the rows](#rows), [the documentation](#documentation) and the [finishing checks](../../.agents/docs/handoff.md). It builds on the prototype's code at its paths, and changes it where Stage A's evaluation does:

1. **The wrap replaces the cursors** (`RD-137` properties 10 and 12, ER1). A member's wraps compose in the API, the plugin writes each wrapped member's field and rename once, and a module is parsed once for all its macros. `@bind` and the example's macros use the wrap. The context's `replace` goes.
2. **A public `@bind` is `method = this.method.bind(this);`** (property 4, ER3), and `macros()` gives property 14's strip with the expansion, so tsdown builds it (property 11, EO1).
3. **A decorator's import resolves with the `import` condition,** where the prototype used `require.resolve`, and an import that doesn't resolve is `macro-unresolved` (property 3, EP3).
4. **A decorator through a namespace import,** `@macros.bind` with `import * as macros`, is the use of the macro of that name, as a named import's is. The prototype didn't see it, so its decorator stayed in the output, which property 1 forbids.
5. **`addImport` inserts after a hashbang and the directive prologue,** not at offset 0, where it would end the prologue.
6. **The example** sets Vite's `build.modulePreload.polyfill` to `false`, so its printed bundle holds only what the macros wrote (EF3, EP5).
7. **The prototype's 11 lint errors** are fixed, under the finishing checks.
8. **The package's own targets** join the root `Justfile`'s project lists, the nx targets and the Vitest workspace, so that the root's `build`, `typecheck`, `lint` and `test` and CI reach it. That is the package's build and tests only. No other package's configuration gets the plugin (`RD-137` property 13).

Two of the prototype's limits stay, and the README states them: an import of an expanded macro stays when a shadowed name of the same spelling reads a value, which keeps a harmless import, and a macro module of the own project is TypeScript that Node strips, so it has erasable syntax only. The sibling lookup isn't cached (`RD-137`'s rejected items, EP4).

## The package

`packages/macros`, named `@ydinjs/macros`, `private` until the owner releases it, and laid out as `packages/vite-traits-plugin` is: `Justfile`, `project.json`, `tsdown.config.ts`, `vitest.config.ts`, `files.json` and the workspace's other per-package files. Its tests are Node tests.

**Entry points,** as Stage A built them and the owner accepted them:

- `@ydinjs/macros`: the types for a macro's author and `expand()`;
- `@ydinjs/macros/vite`: `macros(options)`, one value that Vite 8's and tsdown's plugin lists take as one entry: the expansion's plugin and the strip's (`RD-137` properties 11 and 14);
- `@ydinjs/macros/bind.js`: `bind`'s declaration, which imports nothing, and its sibling `bind.macro.js` in the published files.

**The manifest** follows `CONTRIBUTING.md` Part I, _Dependencies of a published package_. `oxc-parser` is a dependency, at the version that the flattener pins. Vite and rolldown are peers, with the flattener's ranges. The strip uses the peer rolldown's transform, and no other TypeScript transformer joins the dependencies. A published declaration that names a host's type makes that host a peer.

**The plugin's options:** `allow`, the names of the packages that macros may come from, empty by default (`RD-137` property 3). The plugin allows `@ydinjs/macros`'s own macros without a listing (Q1 (a)).

## The macro API

The prototype's shape, which the owner accepted, with the wrap as its primary operation (`RD-137` properties 10 and 12, ER1). The names are the prototype's, and the implementer may still rename one where the README reads better for it.

- **A macro is an export of the sibling module,** an object whose `decorator(context)` expands one use as a decorator. Iteration 2 adds `call(context)` beside it, so a macro module of iteration 1 stays valid. A use as a decorator of a macro that has no `decorator` fails the build.
- **The context reads:** the decorator's node, and its arguments when it is a call; the decorated member's node, or the class's for a class decorator; the class's node; the module's source as written, which every macro of the module reads, with its tree parsed once; and, for each of the class's decorators, the import that it names, by specifier and imported name.
- **The wrap, `wrapInstanceValue(wrap)`,** is the primary operation. It applies to the decorated member, which must be a public or private instance method with a body and a key that isn't computed. `wrap` takes an expression's text and returns the text of an expression that wraps it, in which `this` is the instance. The plugin:
  - composes a member's wraps in the order in which JavaScript applies its decorators, the nearest first, around a read of the method: `this.method` for a public one, `this['m']` or `this[0]` for a public one whose key is a string or a numeric literal, with the key as written, and `this.#method_1` for a private one, after its rename. A macro that calls the wrap twice composes its second call outside its first;
  - renames a private method once, with `uniqueName`, and leaves a public one where it is;
  - writes one field per wrapped member, under the member's key as written, first in the class body and in the members' source order.

  So `@traced @bind #onKey() {}` gives `#onKey = trace(this.#onKey_1.bind(this));` and `@traced @bind onKey() {}` gives `onKey = trace(this.onKey.bind(this));`.

- **The escape hatches** (ER1): `rename(member, name)` renames a member of the class at its declaration only, and `insertAtBodyStart(text)` inserts text at the start of the class body, after the wraps' fields and after the text of earlier calls. A rename of a member that a macro wraps, a second rename of one member, a rename of another class's member and a wrap of any other target fail the build.
- **The context also:** `uniqueName(name)`, a name for a member or a private member that no member of the class, no binding of the module and no earlier `uniqueName` has; `addImport(specifier, name)`, which returns the local name, gives an equal import once per module, and inserts it after a hashbang and the directive prologue; `error(node, code, message)`.
- **The edits apply together.** After a module's last macro, the plugin removes the macros' decorators, applies the wraps' fields and renames and the escape hatches' edits, and parses the result once (`RD-137` property 10).
- **Types.** `@ydinjs/macros` exports the macro's and the context's types, and oxc's ESTree types through them, so a macro module imports nothing at runtime from the package.

**Diagnostic codes:** `macro-missing` (the sibling lacks the name, or the macro lacks `decorator`), `macro-not-allowed` (property 3, with the package's name), `macro-unresolved` (property 3: a decorator's import that doesn't resolve), `macro-edit` (an escape hatch's or a wrap's misuse, as above), `macro-parse` (the expansion doesn't parse, with the name of the first macro whose edits make it stop parsing), and `bind-target` (row 7). A macro's own codes are its author's.

## Rows

Each row is a property and its witness. "Expected text" means an exact comparison with the whole output of `expand()` or of the transform. "Runs" means the expanded module is evaluated in Node and observed.

1. **A module with no macro is unchanged.**
   - The transform returns nothing for a module with no decorator, and doesn't parse it (P-d). The witness counts the parser's calls.
   - The transform returns nothing for a module whose decorators are bound to imports with no sibling, and for a local function used as a decorator.
2. **A decorator's macro is the same-named export of the sibling of the resolved file** (`RD-137` property 2).
   - An aliased import, `import { bind as b }`, expands, and so does a namespace import's member, `@m.bind` with `import * as m`.
   - A sibling `.macro.ts` in the own project expands; for a `.js` file, the `.macro.js` sibling.
   - A sibling without the name is `macro-missing`, at the decorator.
   - An external import in a tsdown build resolves with the `import` condition: a fixture package whose `exports` map `import` and `require` to two files, each with a sibling whose macros write different text, gives the `import` file's expansion.
   - A decorator's import that resolves to nothing is `macro-unresolved`, at the decorator.
3. **The output holds no macro** (`RD-137` property 1).
   - The decorator and its import specifier are gone, and the import declaration is gone when it is empty.
   - The import stays when the module reads the binding as a value elsewhere.
   - A type that reads the binding, `typeof bind`, still typechecks in the source and is stripped from the output.
4. **Where a macro may come from** (`RD-137` property 3), over a fixture tree with real directories and symlinks:
   - A relative import in the own project expands.
   - A workspace package that `node_modules` links to a directory outside `node_modules` expands.
   - A package whose real path is under `node_modules`, through a symlink into a store too, is `macro-not-allowed` with its name, and expands once `allow` names it.
   - A Vite alias to an allowed file expands. An alias to a file under `node_modules` that isn't allowed fails the same way.
   - A virtual module provides no macro.
   - `@ydinjs/macros`'s own `@bind`, from a real path under `node_modules`, expands with `allow` empty (Q1 (a)). With `allow` empty, another package's macro under `node_modules` is still `macro-not-allowed`.
5. **`@bind` on a public method** (`RD-137` property 4):
   - expected text: `method = this.method.bind(this);`, first in the class body, and the method unchanged;
   - expected text for a key that is a string or a numeric literal: `@bind 'm'() {}` gives `'m' = this['m'].bind(this);`, and `@bind 0() {}` gives `0 = this[0].bind(this);`. Each runs as the items below say;
   - a tsdown build of the module, with `macros()`, succeeds and has the field (row 18);
   - runs:
     - `const { method } = instance; method()` gets `instance` as `this`;
     - the instance owns `method`, and `Class.prototype.method` is the unbound method;
     - a field declared after the binding field reads the bound function;
     - a subclass's override is the method that is bound.
6. **`@bind` on a private method:**
   - expected text: the method renamed by `uniqueName`, and `#method = this.#<name>.bind(this);` first in the class body;
   - runs:
     - two reads of `this.#method` on one instance give one function, and two instances give two;
     - the function, called with no receiver, gets the instance as `this`;
     - `#method in instance` is true, and `#method in {}` is false;
     - `this.#method(…)` inside the class calls the body with its arguments and returns its result.
7. **`@bind` refuses** a static method, a getter, a setter, an `accessor`, a field, a computed key, a class and `@bind(…)` with `bind-target`. A method with no body, as an overload, an `abstract` method and a method of a `declare class`, fails to parse, as `macro-parse`, before any macro runs. Each is reported at the decorator's position in the original source.
8. **Order** (`RD-137` property 10):
   - two test macros on one member run in the order in which JavaScript applies decorators, and a member's macros run before the class's;
   - every macro of a module reads the source as written: the second macro of a member reads no text that the first one wrote, and the module is parsed once before the macros and once after them, which the witness counts;
   - of three macros, a second that writes text that doesn't parse is `macro-parse` with the second's name, not the third's;
   - a diagnostic of the second macro is at its position in the original source.
9. **Edits:**
   - each of the misuses that [the macro API](#the-macro-api) lists is `macro-edit`: a rename of a wrapped member, two renames of one member, a rename of another class's member, and a wrap of a static method, a getter, a field and a class;
   - `insertAtBodyStart`'s text follows the wraps' fields, and two calls keep their order;
   - the source map maps a token after the expansion, inside and outside the class, back to its original line and column;
   - a module that two macros expand keeps a correct map.
10. **`uniqueName`** gives a name that no member of the class, no private name of the class and no binding of the module has. Two runs over one source give one output, and so do two copies of the fixture at two paths.
11. **`addImport`** gives one import declaration when two expansions add the same import, and the local name that it returns is free in the module. In a module with a hashbang and a `'use strict'` directive, the import follows both, and the directive is still the module's directive.
12. **The macros run before the flattener's transform** (`RD-137` property 7), in a build with both plugins, in either order in the plugin array, with Vite and with tsdown:
    - `@bind` on a public and on a private method of a component that composes traits, none with a constructor, expands and runs. A trait's members carry type annotations, so in tsdown a strip that ran before the flattener would leave the flattener's copied TypeScript in a JavaScript module, and the build would fail;
    - `@bind` in a trait module of the source, which the flattener loads from its file, is `trait-member` for a decorator, on a public and on a private method;
    - `@bind` in a trait that a library build expanded, read by a consumer from the built JavaScript, is `trait-field` on a public method, a public instance field, and `trait-member` on a private method, for `this` in an initializer;
    - `@bind` in a component whose list has a trait with a constructor is `component-field`.

    Each failure is a build error, not a result.

13. **A library build** with tsdown and the plugin, of `@bind` on a public and on a private method (`RD-137` properties 4, 7 and 9):
    - the JavaScript has no decorator and imports nothing from `@ydinjs/macros`, has `method = this.method.bind(this);` beside `method() {}`, and runs;
    - its declarations equal those of the same source without `@bind`: `method(): …;` and `#private;`, and no generated field.
14. **Vite:**
    - an application build of a module with `@bind` has the expansion;
    - the dev server serves the expansion;
    - after a macro module of the own project changes, the dev server serves the new expansion of the module that uses it (P-c).
15. **A wrap per instance** (`RD-137` property 12): a test macro, `@traced`, wraps per instance and adds its helper's import through `addImport`.
    - expected text: `@traced @bind #onKey() {}` gives `#onKey = trace(this.#onKey_1.bind(this));` and one renamed method, and `@traced @bind onKey() {}` gives `onKey = trace(this.onKey.bind(this));`;
    - runs, for both: the helper receives the bound function, two instances keep two states, and the method's own `this` is the instance, through a detached read too;
    - `@bind @traced` composes the other way, `this.#onKey_1` wrapped by `trace` first, and the expected text shows it.
16. **`expand()`** runs without Vite, with macros given as modules, and returns the code, the map and the diagnostics. The package's own tests use it.
17. **The package:**
    - its published declarations typecheck as a consumer's, with `skipLibCheck` off;
    - `bind.js` imports nothing;
    - the published files include `bind.macro.js`;
    - the manifest follows _Dependencies of a published package_;
    - the root's `build`, `typecheck`, `lint` and `test` reach it, and CI runs its tests.
18. **The strip** (`RD-137` property 14), counted by the number of modules it transforms:
    - a tsdown build strips each module that the plugin expanded, and no other: a TypeScript module with no macro and a `.d.ts` aren't stripped;
    - Vite's build, its dev server and Vitest strip nothing;
    - the strip gives what rolldown's own strip gives: a tsdown build of an expansion that is valid TypeScript, a private `@bind`, has the same JavaScript with the strip and without it, under two tsconfigs that differ in `useDefineForClassFields` and in `verbatimModuleSyntax`. The fixture has a field with no initializer and an import used only as a type;
    - a tsdown build's source map maps a token of the expanded class back to its original line and column.

**Mutations owed in Stage B:** the plugin's own package refused with `allow` empty (row 4); the binding field placed after the class's other fields (rows 5 and 6 fail); no `bind` call in the field (rows 5 and 6); the allowlist ignored (row 4); a store path treated as the own project (row 4); the decorator left in the output (rows 3 and 13); the macros transform placed after the flattener's (row 12); declarations read from the expansion (row 13); a member's wraps composed the farthest first (row 15); the `require` condition used to resolve an external import (row 2); `addImport` at offset 0 (row 11); the strip left out of `macros()` (rows 5 and 13); the strip run on every TypeScript module (row 18); the strip run on a module that the host already stripped (row 18, in Vite); the strip without the build's tsconfig (row 18); the strip placed before the flattener's transform (row 12). The report names each one and the row that fails.

## Documentation

- **The package's `README.md`:**
  - how to write a macro, its declaration and its sibling, with the wrap first and the escape hatches after it;
  - the rule that a macro keeps the declared type (`RD-137` property 9);
  - where macros may come from and the `allow` option;
  - `@bind`, with what it refuses;
  - testing a macro with `expand()`;
  - that in a tsdown build the plugin strips an expanded module's types itself, with the build's tsconfig (`RD-137` property 14);
  - the limits: on the dev server, an edit to a module that a macro module imports isn't picked up until the server restarts, and each edit of a macro module leaves one more module instance in Node's cache for the life of the process (Stage A's P-c, EP6); a macro module of the own project has erasable syntax only; an import of an expanded macro stays when a shadowed name of its spelling reads a value.
- **JSDoc** on every export, as `CONTRIBUTING.md` _Comments and JSDoc_ says.
- **No agent document and no `CONTRIBUTING.md` change in this unit.** The repository's own code doesn't use macros until `RD-137` property 13's unit, and that unit owes them.

## Not in iteration 1

- call-expression macros, a macro that reads another module, and the families' move (`RD-137` property 5);
- any change to the trait flattener (`RD-137` property 7);
- wiring the plugin into the repository's shared Vite, Vitest or tsdown configuration, and any use of `@bind` in `@ydinjs/core` or `@ydinjs/material-x`. They come in `RD-137` property 13's unit, after this unit's feature proof;
- a shipped wrap macro (`RD-137` property 12);
- rewriting `this.#method(…)` calls to call the body directly (`RD-137` property 4);
- a cache of sibling lookups (`RD-137`'s rejected items, EP4).

## Evidence

The architect's probes at `e035ef8b7`: [`probes/bind-semantics.js`](probes/bind-semantics.js), [`probes/bind-stub.ts`](probes/bind-stub.ts) with [`probes/tsconfig.json`](probes/tsconfig.json), and [`probes/oxc-decorators.ts`](probes/oxc-decorators.ts). Their outputs are [`checks/bind-semantics.txt`](checks/bind-semantics.txt) and [`checks/stub-and-parser.txt`](checks/stub-and-parser.txt). `RD-137` reads them as A1 to A3.

Stage A's probes are in its [report](stage-a-report.md). The architect's probe for the evaluation, at `15ec71c8d`, is [`probes/post-strip.ts`](probes/post-strip.ts), with its output in [`checks/post-strip.txt`](checks/post-strip.txt). `RD-137` reads it as A7.

## What the plan said before the evaluation

Before the amendment of 2026-12-06 on the owner's evaluation of Stage A:

- §Stage B said: _"It starts on the owner's word after Stage A, from this plan as the architect revises it. It owes [the rows](#rows), [the documentation](#documentation) and the [finishing checks](../../.agents/docs/handoff.md)."_
- §The package's entry points were _"provisional until Stage A"_, and the plugin's was _"`@ydinjs/macros/vite`: the plugin, `macros(options)`, one object that Vite 8 and tsdown both take;"_. The manifest's paragraph didn't name the strip.
- §Documentation's README list ended at _"testing a macro with `expand()`."_, and its first item didn't name the wrap. §Not in iteration 1 didn't name a cache of sibling lookups.
- §The macro API:

  > A provisional shape for the prototype. `RD-137` property 10 states what holds whatever shape is chosen.
  >
  > - **A macro is an export of the sibling module,** an object whose `decorator(context)` expands one use as a decorator. Iteration 2 adds `call(context)` beside it, so a macro module of iteration 1 stays valid. A use as a decorator of a macro that has no `decorator` fails the build.
  > - **The context reads:** the decorator's node, and its arguments when it is a call; the decorated member's node, or the class's for a class decorator; the class's node; the module's source text; and, for each of the class's decorators, the import that its identifier names, by specifier and imported name.
  > - **The context edits:** replace a span of the class's source; insert text at the start of the class body, after any text that an earlier call inserted there; rename a member's key, at its declaration only. An edit outside the class, or one that overlaps another, fails the build.
  > - **The context also:** `uniqueName(name)`, a name for a member or a private member that no member of the class and no binding of the module has; `addImport(specifier, name)`, which returns the local name, and gives an equal import once per module; `error(node, code, message)`.
  > - **Types.** `@ydinjs/macros` exports the macro's and the context's types, and oxc's ESTree types through them, so a macro module imports nothing at runtime from the package.
  >
  > **Diagnostic codes,** provisional: `macro-missing` (the sibling lacks the name, or the macro lacks `decorator`), `macro-not-allowed` (property 3, with the package's name), `macro-edit` (an edit outside the class or an overlap), `macro-parse` (a macro's output doesn't parse, with the macro's name), and `bind-target` (row 7). A macro's own codes are its author's.

- The rows that changed:

  > 2. **A decorator's macro is the same-named export of the sibling of the resolved file** (`RD-137` property 2).
  >    - An aliased import, `import { bind as b }`, expands.
  >    - A sibling `.macro.ts` in the own project expands; for a `.js` file, the `.macro.js` sibling.
  >    - A sibling without the name is `macro-missing`, at the decorator.

  > 5. **`@bind` on a public method** (`RD-137` property 4):
  >    - expected text: `#method_1 = (this.method = this.method.bind(this));`, with the name that `uniqueName` gives, first in the class body;
  >    - the expansion of a `.ts` module parses in rolldown as tsdown runs it, and TypeScript checks it with no error;
  >    - runs:
  >      - `const { method } = instance; method()` gets `instance` as `this`;
  >      - the instance owns `method`, and `Class.prototype.method` is the unbound method;
  >      - a field declared after the binding field reads the bound function;
  >      - a subclass's override is the method that is bound.

  > 8. **Order** (`RD-137` property 10):
  >    - two test macros on one member run in the order in which JavaScript applies decorators, and a member's macros run before the class's;
  >    - the second macro reads the first one's output;
  >    - a macro that writes text that doesn't parse is `macro-parse` with its name;
  >    - a diagnostic of the second macro is at its position in the original source.

  > 9. **Edits:**
  >    - an edit outside the class, and two that overlap, are `macro-edit`;
  >    - the source map maps a token after the expansion, inside and outside the class, back to its original line and column;
  >    - a module that two macros expand keeps a correct map.

  > 11. **`addImport`** gives one import declaration when two expansions add the same import, and the local name that it returns is free in the module.

  > 12. **The macros run before the flattener's transform** (`RD-137` property 7), in a build with both plugins, in either order in the plugin array, with Vite and with tsdown:
  >     - `@bind` on a component that composes traits, none with a constructor, expands and runs;
  >     - `@bind` in a trait module of the source, which the flattener loads from its file, is `trait-member` for a decorator, on a public and on a private method;
  >     - `@bind` in a trait that a library build expanded, read by a consumer from the built JavaScript, is `trait-member` for `this` in an initializer, on a public and on a private method;
  >     - `@bind` in a component whose list has a trait with a constructor is `component-field`.
  >
  >     Each failure is a build error, not a result.

  > 13. **A library build** with tsdown and the plugin, of `@bind` on a public and on a private method (`RD-137` properties 4, 7 and 9):
  >     - the JavaScript has no decorator and imports nothing from `@ydinjs/macros`, and it runs;
  >     - its declarations equal those of the same source without `@bind`: `method(): …;` and `#private;`, and no generated field.

  > 15. **A wrap per instance** (`RD-137` property 12): a test macro wraps a private method per instance and adds its helper's import through `addImport`. Two instances keep two states, and the method's own `this` is the instance.

  > 17. **The package:**
  >     - its published declarations typecheck as a consumer's, with `skipLibCheck` off;
  >     - `bind.js` imports nothing;
  >     - the published files include `bind.macro.js`;
  >     - the manifest follows _Dependencies of a published package_.

- The mutations:

  > **Mutations owed in Stage B:** the plugin's own package refused with `allow` empty (row 4); the binding field placed after the class's other fields (rows 5 and 6 fail); no `bind` call in the field (rows 5 and 6); the allowlist ignored (row 4); a store path treated as the own project (row 4); the decorator left in the output (rows 3 and 13); the macros transform placed after the flattener's (row 12); declarations read from the expansion (row 13). The report names each one and the row that fails.

## What the plan said before the feature proof

Before the amendment of 2026-12-06 on #579's feature proof:

- the macro API's wrap composed _"around a read of the method: `this.method` for a public one, and `this.#method_1` for a private one, after its rename."_, and wrote _"one field per wrapped member, under the member's name"_;
- row 5 had no expected text for a literal key;
- row 7: _"**`@bind` refuses** a static method, a getter, a setter, an `accessor`, a field, a computed key, a method with no body, a class and `@bind(…)` with `bind-target`. Each is reported at the decorator's position in the original source."_;
- row 12's third item: _"`@bind` in a trait that a library build expanded, read by a consumer from the built JavaScript, is `trait-member` for `this` in an initializer, on a public and on a private method;"_
