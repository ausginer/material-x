# Plan: `@ydinjs/macros`, iteration 2: call macros (`RD-157`)

**Decided 2026-12-10 by the architect,** on the coordinator's task for #567, from `origin/main` at `f5b0ee879`. [`RD-157`](../decisions/RD-157.md) records the decision, its probes and its reasons, and this plan states what iteration 2 delivers. The owner's intent is that the macro mechanism is finished before the repository's code moves to it, so this unit delivers the mechanism and ships no call macro of its own. Test macros witness it, and the example shows it.

**Recipient:** the implementer, with no question open: the owner answered [Q1 and Q2](#the-owners-questions) on 2026-12-10, both (a), so no prototype comes first. **Branch:** `macros/call-macros-1`, from `origin/main` at `f5b0ee879`. The plan and its implementation share this branch and one pull request. **Governing records:**

- [`RD-157`](../decisions/RD-157.md), which this plan implements: properties 1 to 11;
- [`RD-137`](../decisions/RD-137.md), whose properties 1, 2, 9, 11, 14 and 15 apply unchanged, and whose properties 3, 7 and 10 `RD-157` supersedes in part;
- [`RD-33`](../decisions/RD-33.md) properties 4, 6 and 11, which apply to an expanded trait unchanged;
- iteration 1's [plan](../macros-1/macros-plan.md), whose rows stay owed, and the package's `README.md`;
- [`trait-flattener-plugin.md`](../../.agents/docs/trait-flattener-plugin.md), for the flattener's loader.

## What the unit changes

1. **`@ydinjs/macros` finds and expands a call macro's use** (`RD-157` properties 1 to 8 and 11), with the context of [the macro API](#the-macro-api-what-iteration-2-adds), in `expand()` and in the plugin.
2. **The lookups** cover every called import, with one resolution and one sibling check per distinct specifier and module, and an import of a built-in module has no macro (property 3).
3. **The expansion plugin exposes its expansion as its `api`** (property 10).
4. **`@ydinjs/vite-traits-plugin`'s loader reads every module with its macros expanded,** through that `api`, when the build has `macros()` (property 9). It doesn't depend on `@ydinjs/macros`, so it declares the shape of the `api` that it reads.
5. **The example** adds a call macro of its own project, which the page uses, and `example/expand.ts` prints a call's expansion. The owner can run it with `aube exec just example` as before.

No shared configuration changes: every build of the repository already lists `macros()` and the flattener (#596). No source of the repository uses a call macro.

## The macro API: what iteration 2 adds

The names below are the plan's, and the implementer may rename one where the README reads better for it.

- **A macro** is `{ decorator?(context); call?(context) }`. A macro of iteration 1 stays valid.
- **`CallContext`** has:
  - `call`, the `CallExpression`, and `arguments`, its arguments;
  - `source`, the module's source as written, which every macro of the module reads;
  - `importOf(node)`, as below;
  - `replace(text)`, which replaces the call with the text of one expression. The plugin writes the text as is when it is a name, `this`, a literal or an expression in parentheses, and in parentheses otherwise. A call macro calls it once;
  - `uniqueName(name)`, `addImport(specifier, name)` and `error(node, code, message)`, as in a decorator's context.

  It has no `wrapInstanceValue`, `rename` or `insertAtBodyStart`.

- **`importOf(node)`, in both contexts,** takes a name, a member of a namespace import, or a decorator. It gives the import that the name reads at that place, `{ specifier, imported }`, or `undefined` when the module doesn't import the name or a scope between the module and the node binds it. For a decorator, it reads the decorator's name, or its callee's when the decorator is a call.
- **The expansion's `api`** on `macros()`'s expansion plugin, which keeps its name, `ydinjs-macros`: `expand(context, code, id)`, with the calling plugin's context, the module's text and its id. It gives `{ code, map }`, or `undefined` when the module has no macro, and throws the diagnostic that the module's own transform would report. It resolves and watches through the given context. `map` is a plain object whose mappings are decoded, in the shape that `generateDecodedMap` gives (`RD-157` property 10, as amended on 2026-12-10; [the ruling](#the-owners-ruling-on-the-apis-map-2026-12-10)).
- **Diagnostic codes,** added to iteration 1's: `macro-nested` (`RD-157` property 6). `macro-missing` also covers a sibling's export without `call` that the module calls, and `macro-edit` a call macro that doesn't replace its call or replaces it twice.
- **Types.** `@ydinjs/macros` exports `CallContext` and oxc's `CallExpression` and `Expression` types through it, so a macro module still imports nothing at runtime from the package.

## Rows

Each row is a property and its witness. "Expected text" means an exact comparison with the whole output of `expand()` or of the transform. "Runs" means that the expanded module is evaluated in Node and observed. The test macros are the tests' own. The names below, such as `sum` or `nameOf`, show what each one does, and the implementer may choose others.

1. **A call macro's use** (`RD-157` property 1):
   - expected text: `f(x)` with `import { f }`, `g(x)` with `import { f as g }`, and `ns.f(x)` with `import * as ns`, each expanded;
   - expanded where a call can stand: at a module's top level, in a function, an arrow function's body, a default parameter, a method's body, a field's initializer and a static block;
   - not a use, left as written with its import: `new f()`, `` f`text` ``, `f?.()`, `f.call(null)` and `const g = f`;
   - `@f(x)`, where `f`'s macro has both `decorator` and `call`, runs only `decorator`;
   - a call whose callee a scope shadows stays as written, for each scope that iteration 1's shadowing rows cover, with the call in place of the decorator.
2. **A called binding has a macro when its sibling exports its name** (`RD-157` property 2):
   - a sibling's export with `call` expands its call, and one without `call` is `macro-missing` at the call;
   - a name that the sibling doesn't export, and an import with no sibling, are ordinary calls: the transform reports nothing, and returns nothing when the module has no other use;
   - over row 4 of iteration 1's fixture trees, a dependency that isn't allowed:
     - a call of a name that its sibling doesn't export builds, and the sibling isn't run. The fixture's sibling records that it ran, as a side effect of its module;
     - a call of a name that its sibling exports is `macro-not-allowed`, with the package's name, and the sibling isn't run;
     - with a sibling that has `export * from`, any call of the package's binding is `macro-not-allowed`;
   - with the dependency allowed, a call of a name that the sibling, through `export * from`, doesn't export builds as an ordinary call;
   - `expand()` follows the same rule: a specifier that its `macros` names, without the called name, is an ordinary call.
3. **The lookups** (`RD-157` property 3):
   - a module whose text has no decorator and no `import` isn't parsed, which the witness counts with the parser's calls, as iteration 1's row 1 does;
   - a module with three calls of two bindings of one specifier, one call of another specifier, and a decorator of a third, resolves three specifiers and checks three siblings, counted in the transform;
   - a call of `readFile` from `node:fs/promises`, of `join` from `path`, and a decorator from `node:util` report nothing, in the transform under Vite and under tsdown. A tsdown build of a module with the two calls, with `platform: 'node'`, succeeds;
   - a call of an import that resolves to nothing is `macro-unresolved` at the call.
4. **A call macro replaces its call, once** (`RD-157` property 4):
   - expected text and runs:
     - `nameOf(value)` gives `'value'`, as is;
     - `2 * sum(1, 2)` gives `2 * (1 + 2)`, which is 6;
     - `() => point()` gives `() => ({ x: 0 })`, which returns the object;
     - `answer()` that writes `(41 + 1)` is written as is;
     - `answer();` as a statement and `export default answer();` parse and run;
   - a call macro that doesn't call `replace` is `macro-edit` at the call, and so is one that calls it twice;
   - a call macro's `addImport` gives one import declaration for two uses, after a hashbang and the directive prologue, and the local name is free in the module. Its `uniqueName` gives a name that no binding of the module has;
   - a call macro's `error(node, …)` is at the node's position in the original source;
   - the source map maps a token after a replaced call, on its line and on the next, back to its original line and column.
   - the replacement's places (`RD-157` property 4's items, B7), each by expected text and runs. Added on 2026-12-11, and the first three items fail at `313fcbe19`:
     - after `let result = f`, a line with no semicolon, `check('x')` gives `;('x' || 'failed')`, and `result` is still `f`. After `let result = {}`, `check('').length > 0` gives `;('' || 'failed').length > 0`, and the module runs;
     - `answer().toFixed(1)` gives `(42).toFixed(1)`, which is `'42.0'`. `answer()in map` gives `(42)in map`, and `key()in map`, whose macro writes a name, gives `(name)in map`;
     - a call macro that writes `'use strict'`, as the first statement of a function with a default parameter, gives `('use strict')`, and the module runs. One that writes `'use client'`, as a module's first statement, gives `('use client')`, and the module has no directive;
     - the general rule's text, with no `;` and no added parentheses: `check('x')` after a line that ends with `;`, as the body of `if (true)` after a line with no semicolon, and as a block's first statement; `answer() .toFixed(1)` and `answer()?.toFixed(1)`; and `nameOf(value).length;`, whose string literal isn't the whole statement. These pass at `313fcbe19`, and guard each item against a place where it doesn't apply.
5. **`importOf`** (`RD-157` property 5), read by a test macro that writes what it gets:
   - an argument that a named import binds gives its specifier and name, one that a default import binds gives `default`, and `ns.T` with `import * as ns` gives `T`;
   - a module's own binding gives `undefined`, and so does an imported name that a parameter of an arrow function in the call shadows;
   - a decorator macro's `importOf` of its own decorator gives what iteration 1 gave.
6. **A use inside another's is `macro-nested`** (`RD-157` property 6, Q1 (a)):
   - `outer(inner())`, both macros, is `macro-nested` at `inner`, and names both;
   - `@decorate(inner())`, where `decorate` is a decorator macro, is `macro-nested` at `inner`;
   - `inner()` in the body of a `@bind` method expands, and so does `inner()` in the arguments of a call and of a decorator that aren't macros.
7. **Order** (`RD-157` property 7):
   - in a module with two decorator macros and two call macros, each of which calls `uniqueName('x')`, the decorators' names come first, in iteration 1's order, and then the calls', in source order. The expected text shows them;
   - the module is parsed once before the macros and once after them, which the witness counts;
   - of a decorator macro and two call macros, the second call macro that writes text that doesn't parse is `macro-parse` with its name;
   - iteration 1's rows pass with their expected texts unchanged.
8. **Imports** (`RD-157` property 8):
   - a call macro's import goes when nothing else reads it, and its declaration goes when it is empty;
   - it stays when `const g = f` reads it, and a namespace import stays when the module reads another of its members;
   - an argument's import stays when the replacement doesn't read it: `nameOf(T)` with `import { T } from './t.ts'` keeps the import.
9. **Builds** (`RD-157` property 11), of a module with a call macro of the own project and a decorator macro:
   - Vite's application build and its dev server serve the expansion, and after the call macro's module changes, the dev server serves the new expansion of the module that calls it;
   - a library build with tsdown: the JavaScript calls no declaration, imports nothing from the macro's declaration module, and runs. Its declarations equal those of the source: `export const label: string = nameOf(value);` gives `label: string`;
   - the strip of a tsdown build strips a module that only a call macro expanded, and no module that the plugin didn't expand, counted as iteration 1's row 18 counts.
10. **The flattener reads a module that it reads for its code with its macros expanded** (`RD-157` property 9), in a build with both plugins, in either order, with Vite and with tsdown unless an item names one:
    - a trait's method that calls a call macro, composed into a component: the component's output holds the expansion and runs. A call macro whose expansion uses `addImport` gets its import linked into the component, and runs;
    - `@bind` in a trait of the source is `trait-field` on a public method and `trait-member` on a private one, as in a trait that a library build expanded. This replaces iteration 1's row 12, second item;
    - a call macro's diagnostic in a trait that the flattener reads fails the build with the macro's code, at the trait's file, line and column as written;
    - a flattener diagnostic in a trait that has a macro's use before it is at the trait's file, line and column as written;
    - on Vite's dev server, after the call macro's module changes, the component that copies the trait's call serves the new expansion;
    - a module that the flattener reads only for what it declares isn't expanded, and the host resolves nothing for it. Two fixtures each import only types from a module that calls a binding of a dependency under `node_modules` that nothing else imports: a module whose transform checks whether it reads a part, and a composition whose trait list is a tuple alias of that module. The host's resolver is never asked for the dependency's specifier, and on Vite's dev server, after the module that imports it is served, the optimizer has registered no new dependency. Added on 2026-12-11 (`RD-157` B6);
    - in a build without `macros()`, the flattener's own suite passes unchanged;
    - `@ydinjs/vite-traits-plugin`'s manifest doesn't list `@ydinjs/macros`, and its built files import nothing from it.
11. **The expansion's `api`** (`RD-157` property 10): a test plugin that reads a module through `api.expand` gets the text that the module's own transform gives, and its map with the same mappings decoded, `undefined` for a module with no macro, and the module's diagnostic for a misuse. The map is a plain object: `JSON.parse(JSON.stringify(map))` equals it, and its `mappings` equal the transform's map's, decoded by the test. Until the amendment of 2026-12-10, this row said that the test plugin _"gets the text and map that the module's own transform gives"_.
12. **Nothing else changes:**
    - the root's `just build` gives the same files for every package other than `@ydinjs/macros` and `@ydinjs/vite-traits-plugin` before this unit and after it, compared by their contents;
    - the root's `just test` and `just typecheck` pass.
13. **The package** (`RD-137` row 17, again): the published declarations typecheck as a consumer's, with `skipLibCheck` off, `CallContext` and the `api`'s type included. `bind.js` imports nothing, and the published files include `bind.macro.js`.

**Mutations owed:** a decorator's own call counted as a call macro's use (row 1); a shadowed callee counted as a use (row 1); a name that the sibling doesn't export refused as `macro-missing` (row 2); a dependency's sibling run before the allowlist decides (row 2); one lookup per call, not per specifier (row 3); an import of a built-in module refused as `macro-unresolved` (row 3); every replacement written as is (row 4); every replacement written in parentheses (row 4, by its expected text); a nested use expanded, not refused (row 6); the calls run before the decorators (row 7); an argument's import removed with the call (row 8); the flattener's loader without the expansion (row 10); the expansion run in the expansion plugin's own context, not the caller's, so that the component doesn't watch the macro module (row 10, dev server); the flattener's place not mapped back through the expansion's map (row 10, fourth item); the `api`'s map given as `generateDecodedMap`'s native object (row 11); the descriptor check's read expanded, and a tuple alias's read expanded, each alone (row 10, item on a module read for what it declares). Added on 2026-12-11, each alone (row 4, the replacement's places): no `;` before a statement's `(`; a `;` before every statement's `(`, whatever ends the statement before it; no parentheses where the next character joins the text's last token; no parentheses around a string literal that is a whole statement; and parentheses around every string literal at a statement's start. The report names each mutation and the row that fails.

## Measurement

**What the lookups cost in a build.** `RD-157` B1 estimates about 0.4 ms per module on this machine, for the parse, the walk, the resolutions and the sibling checks, where the plugin resolves through the host instead. The report gives, for material-x's library build, at `f5b0ee879`'s plugin and at this unit's:

- the number of modules that the expansion parses, and the number of resolutions and sibling checks;
- the summed time of the expansion's transform, the mean of five builds;
- the build's wall time, the mean of the same five builds.

The figure is reported, not budgeted (`documentation.md` §7). The stopping condition below is a tripwire for an estimate that is wrong by an order of magnitude.

## Documentation

- **The package's `README.md`:**
  - _Writing a call macro_: the declaration, the sibling's `call`, `replace` and its parentheses, the context, and what isn't a use;
  - which called names are macros, and why a name that the sibling doesn't export is an ordinary call, where a decorator's would fail;
  - `macro-nested`, and the other new diagnostics in the codes' table;
  - testing a call macro with `expand()`;
  - the expansion's `api`, for a plugin that reads another module's source, and the shape of its map;
  - the limits: a macro module, and a build's configuration file, aren't expanded, so a call macro used in one runs its declaration, which throws. A re-export of a declaration from a module that has no sibling of its own hides its macro, as for a decorator.
- **`trait-flattener-plugin.md`:** the loader reads a module that it reads for its code with the build's macros expanded, before it lowers layer (b), and a module that it reads only for what it declares as written, and a row in its change record. It is a design reference, and the unit changes the plugin that it describes.
- **JSDoc** on every new export, as `CONTRIBUTING.md` _Comments and JSDoc_ says.
- No `CONTRIBUTING.md` change.

## Size

No size limit applies. Neither package ships code that a browser loads: a macro's declaration is removed by the build, and `bind.js` imports nothing (row 13).

## Stopping conditions

Stop, report, and wait for the architect when:

- **the flattener can't reach the expansion on Vite's dev server.** B4 probed Vite's build and tsdown, and not the dev server. The architect then decides between another way to find it and an option of the flattener;
- **row 12 finds a changed file,** or one of iteration 1's expected texts changes (row 7). `RD-157` changes neither;
- **the expansion's summed transform time over material-x's library build is more than 4 ms per module that it transforms,** ten times B1's estimate. A cache's decision then needs the figure;
- **an expanded trait needs a rule of `RD-33` to change** before a row can pass. Changing it belongs to the unit that brings `@bind` to traits (`RD-137` property 7);

## Not in iteration 2

- reading another module through the context, and what `RD-157` lists for iteration 3: whether a macro reads a module as written or expanded, how a read module is watched, whether reading a dependency's module needs the allowlist, and whether the imports that only a replaced call read go;
- any call macro that ships, and the move of `definePart()`, `converters()`, `@withParts` and the trait decorators (`RD-137` property 5's iteration 4);
- composing nested uses, an edit outside the call, a tagged template or `new` as a use (`RD-157`, _Left to later units_);
- accepting a binding field in a trait (`RD-137` property 7);
- a cache of lookups (`RD-137`'s rejected items, `RD-157` property 3).

## Evidence

The architect's probes at `f5b0ee879` are in [`probes/`](probes/), with their outputs in [`checks/`](checks/). Each probe's header says how to run it. `RD-157` reads them as B1 to B4:

- B1, [`call-lookups.ts`](probes/call-lookups.ts): [output](checks/call-lookups.txt), three runs;
- B2, [`builtin-import.ts`](probes/builtin-import.ts): [output](checks/builtin-import.txt);
- B3, [`trait-copy.ts`](probes/trait-copy.ts): [output](checks/trait-copy.txt);
- B4, [`plugin-discovery.ts`](probes/plugin-discovery.ts): [output](checks/plugin-discovery.txt);
- B5, [`decoded-map.ts`](probes/decoded-map.ts): [output](checks/decoded-map.txt), at `6b030cde3`, for the [ruling](#the-owners-ruling-on-the-apis-map-2026-12-10).
- B6, the implementer's reproduction of the browser jobs' failure: [`browser-jobs.txt`](checks/browser-jobs.txt), at `6b030cde3`, which the architect verified at `1de269224` for the [amendment](#the-browser-jobs-failure-2026-12-11).

## The owner's questions

### Q1 — When one macro's use is inside another's, does the build refuse it or compose the two?

As in `outer(inner())`, or `@decorate(inner())` where `decorate` is a decorator macro. Every macro reads the module's source as written, which one parse gives (`RD-137` ER1). So an outer macro that copies its argument's text copies `inner()` unexpanded, and `inner`'s import goes. No macro that iterations 3 and 4 plan has a nested use. `RD-157` property 6 states (a).

- **(a) Recommended: refuse it, with `macro-nested`.** A later unit can compose the two without changing anything that a build gives now, once a macro needs it. **Cost:** a user who wants a nested use writes the inner value into a constant first.
- **(b) Compose them in this unit.** The inner use expands first, and `replace` takes a function that gets `text(node)`, a node's text with the inner expansions in it, which the plugin calls when it applies the edits, as it does for a wrap. **Cost:** a second form of `replace` and its rows, and a rule for an outer macro that reads `source` directly, which silently loses the inner expansion.

The rest of the plan doesn't wait for this answer.

**Answered on 2026-12-10 by the owner, (a),** relayed by the coordinator, and recorded by the architect the same day. The build refuses a nested use with `macro-nested`, as `RD-157` property 6 and row 6 state. **The owner's note,** which decides nothing about a later iteration: nested macros may never be needed at all, since the uses can be written one after another. Nothing else in the plan changes.

### Q2 — Does a prototype come before the production unit?

Iteration 1 went through the [prototype checkpoint](../../.agents/docs/agent-workflow.md#architecture-prototypes), because the mechanism was new. This iteration adds one kind of use and one context to a mechanism that the owner accepted: the lookup, the allowlist, the single parse, the edits applied together and the two plugins stay. The flattener's change follows from B3, and its probes ran.

- **(a) Recommended: no prototype.** The implementer builds the production unit, and the owner tries the example at the feature proof, where a change of the API is still cheap, because nothing in the repository uses a call macro. **Cost:** the owner first judges the API from this plan.
- **(b) A prototype first:** `CallContext`, the lookups and the example, without the flattener's change, the rows or the mutations. The owner evaluates it, and the architect revises the plan. **Cost:** one more round between the owner, the architect and the implementer.

**Answered on 2026-12-10 by the owner, (a),** relayed by the coordinator, and recorded by the architect the same day. No prototype: the implementer builds the production unit, and the owner tries the example at the feature proof. Nothing else in the plan changes.

## The owner's ruling on the `api`'s map, 2026-12-10

**Ruled by the owner,** who confirmed it to the coordinator, on a finding against #699 at `6b030cde3`, and recorded by the architect the same day as `RD-157` property 10's amendment. **Recipient:** the implementer, on this branch, in #699.

**The finding.** The flattener (`packages/vite-traits-plugin/src/plugin.ts`, `BASE64`, `decodeSegment` and `originalPlace`) decodes the Base64 VLQ of the `api`'s map by hand, and accumulates its relative fields across `;` and `,` by hand. Its one reader is the loader's `place()`, which maps a flattener diagnostic back through the expansion. `macros()`'s `api` makes that map with `generateMap` and gives it as `JSON.parse(result.map.toString())`, and the same `place()` already reads the lowering's map through `generateDecodedMap`.

**What changes:**

1. **`MacrosApi.expand`'s map has its mappings decoded,** in the shape that `generateDecodedMap` gives, and is a plain object, not rolldown's `BindingDecodedMap` (B5). The module's own transform gives the host its map encoded, as before. The `ExpandedModule` type and its JSDoc state the shape.
2. **The flattener decodes no VLQ.** `BASE64`, `decodeSegment` and the accumulation across lines go, and `place()` maps a place through the expansion's map as it maps it through the lowering's. The flattener's own statement of the `api`'s shape follows.
3. **The README's section** _Reading another module as the build expands it_ states the map's shape. Its `expand()` section, whose `map` is native, doesn't change: the ruling is about the `api`.
4. **The implementer confirms that nothing else reads the `api`'s map,** tests included, and says so in the report. When something needs the encoded form, the `api` gives both, and the report names the reader.

**Witnesses:** row 10's fourth item, a flattener diagnostic in a trait that has a macro's use before it, reports the same `file:line:column` as before the change; row 11, as amended; and the two mutations that the list adds. `trait-flattener-plugin.md` already says that a place is mapped through the expansion's source map, so it changes only if its text names the encoding.

## The browser jobs' failure, 2026-12-11

**Ruled by the architect** on the coordinator's task, on #699 at `1de269224`, and recorded the same day as `RD-157` property 9's amendment. **Recipient:** the implementer, on this branch, in #699. The owner's answers stand, and no public surface changes.

**The failure** (`RD-157` B6). The browser jobs fail because Vite's dev server finds `@vitest/browser` after its first optimization of the dependencies, and reloads the page, so a test's iframe never becomes ready. The flattener's check of whether a module reads a part (`mayReadDescriptors`, through `descriptorsOf`) reads the module behind each relative specifier in a module's text, a type-only import's included. Its loader expanded each one, and the expansion looks up a called import through the host's `resolve`. `tests/support/accessibility-commands.node.ts`, which two browser tests import only for a type, calls `defineBrowserCommand` from `@vitest/browser`. Vite registers a bare specifier that it resolves under `node_modules` for an importer outside it as a dependency to optimize, and its scan before the first optimization never saw this one.

**The implementer's options, and the ruling.** (a), expanding only a module that the flattener reads for a trait or a part, is chosen, as property 9 now states it: by what the read is for. (b), resolving a bare specifier through rolldown's resolver, and (c), listing the dependency in `optimizeDeps.include`, are rejected in `RD-157`, with a third option: the check skipping a type-only import.

**What changes:**

1. **The loader reads a module for what it declares as written.** Those reads are the descriptor index (`descriptorsOf`, which `mayReadDescriptors` and `checkDescriptorReads` share), the declarations that `declarationsOf` reads, and the module of a trait list's tuple alias, which `resolveAlias` reads through `declarationsOf` and `addTrait` reads through `loadCtx` only to look for the trait's class in it. When the class is there, the module is a trait whose members the flattener copies, and that read is expanded. Every other read of a module's code stays expanded: a trait, a class or composition, a `converters` trait and a part. The implementer confirms the list against the code and names any read that it adds in the report. A module that the flattener also reads for its code may give its types from the expanded text, since that read already resolved its imports.
2. **The diagnostics of a module read as written** are at its place as written, with no mapping through an expansion. A macro's diagnostic is never reported from such a read.
3. **`trait-flattener-plugin.md`** states which reads are expanded, with a row in its change record, as the documentation section now says.
4. **CI's browser jobs pass** on the unit's head, and the report quotes the `vite:deps` lines of a run with every cache removed, as B6's reproduction does, with no dependency found after the first optimization.

**Witnesses:** row 10's new item, its two mutations, and CI's browser jobs. Row 10's other items stand.

## The replacement's places, 2026-12-11

**Ruled by the architect** on the coordinator's task, on #699's feature proof at `313fcbe19`, finding `reviewer-1`, and recorded the same day as `RD-157` property 4's amendment. **Recipient:** the implementer, on this branch, in #699. The owner's answers stand: Q1, Q2 and property 10 are untouched.

**The finding** (`RD-157` B7). Property 4 said that the replacement means the same wherever the call stands, and its rule wrote a text in parentheses where an operator's precedence could change it. A token beside the call can change it too. A replacement with `(` first, at the start of a statement after a line with no semicolon, continues that line as a call, with no diagnostic. A number before `.`, or a number or a name right before a character of a name, joins the next token and fails with `macro-parse`. A string literal that is a whole statement becomes a directive. The [probe](probes/replacement-places.ts) shows each place at the head, and the amended text's value ([output](checks/replacement-places.txt)).

**The ruling.** The rule keeps its general form, and the plugin writes the text otherwise in three places, from the call's place in the tree that it parsed and from the source: the next character, a string literal's whole statement, and a statement's start in its list. The four rejected options are in `RD-157`: stating the places and failing there, checking the result's tree, `;` before every statement's `(`, and a space instead of parentheses.

**What changes:**

1. **The plugin writes the text by property 4's three items** (`asExpression` in `src/expand.ts`, or wherever the implementer writes the edit). Each item needs only what the expansion already has: the source's character after the call, whether the call starts an expression statement and that statement is the whole of a string literal, the statement's list, and how the statement before it ends. No item adds a parse.
2. **The rows' expected texts of the general rule stand.** The implementer confirms that each existing row of row 4, and every other row whose expected text holds a replacement, either stands or is in one of the three places, and names in the report any expected text that the amendment changes.
3. **The README's _Writing a call macro_** states the property, that the replacement gives the call's value wherever the call stands, and the three places, briefly, with `(42).toFixed(1)` and `;(` as examples. **The JSDoc of `CallContext.replace`** in `src/types.ts`, and of the function that writes the text, state the same.
4. **The report** gives row 4's new items with their witnesses, and the five mutations that the list adds with their counts, each of which fails its item.

**Witnesses:** row 4's items added on 2026-12-11, of which the first three fail at `313fcbe19`, and the five mutations. `trait-flattener-plugin.md` doesn't state the replacement's rule, so it doesn't change.
