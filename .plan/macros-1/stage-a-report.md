# `@ydinjs/macros`, Stage A: the prototype — implementer's report

**Written by the implementer,** on the coordinator's task for #567, on `repo/macros-1` from `b98a8a8cb`. It builds the [plan](macros-plan.md)'s §Stage A, against §The package and §The macro API, under [`RD-137`](../decisions/RD-137.md) with the owner's answers Q1 (a) and Q2 (a). **The prototype is commit `0120be9c2`.** As the [prototype checkpoint](../../.agents/docs/agent-workflow.md#architecture-prototypes) says, this report stops for the owner's evaluation. Committing the code adopts nothing. No rows, mutations or documentation are owed yet, and none were written.

## Launch

```sh
cd packages/macros && aube exec just example
```

Arguments after `example` go to Vite, such as `--host`. The recipe:

1. builds the package;
2. runs `example/expand.ts`, which prints a source and its expansion by `expand()`, with `@bind` and a test macro that wraps a private method per instance through `addImport`, and then `@bind`'s diagnostic on a getter;
3. builds `example/lib` with tsdown and the plugin, prints its JavaScript and its `.d.ts`, and runs the JavaScript with no plugin;
4. builds `example/lib/src/public.ts`, `@bind` on a public method, with tsdown. **This step fails, as expected,** and the recipe goes on (see P-a);
5. builds the page with Vite and prints its JavaScript;
6. serves the page on Vite's dev server. The page uses `@bind` on a public and a private method, and `@once`, a macro of the example's own project in `example/src/once.macro.ts`.

The output of steps 1 to 5 is in [`checks/stage-a-example.txt`](checks/stage-a-example.txt).

## Paths

- `packages/macros/src/`: `expand.ts`, the expansion core and `expand()`; `types.ts`, the types for a macro's author; `vite.ts`, the plugin `macros(options)`; `bind.ts` and `bind.macro.ts`; `index.ts`.
- `packages/macros/`: `package.json`, `project.json`, `Justfile` with the `example` recipe, `tsdown.config.ts`, `tsconfig.json`, `files.json`, `eslint.config.ts` and `.gitignore`.
- `packages/macros/example/`: the page (`index.html`, `src/main.ts`, `src/once.ts`, `src/once.macro.ts`, `vite.config.ts`), `expand.ts`, and the library `lib/` (`src/counter.ts`, `src/public.ts`, two tsdown configurations and `run.ts`).
- `.plan/macros-1/probes/stage-a-*.ts`, with their outputs in `.plan/macros-1/checks/stage-a-*.txt`.

## What the prototype builds, beside the plan

The macro API is the plan's: a macro is an object whose `decorator(context)` expands one use, and the context has the reads and edits that §The macro API lists. `importOf(decorator)` gives a class decorator's import, and `arguments` holds a decorator's arguments when it is a call. The diagnostic codes are the plan's. Where the prototype differs from the plan or adds to it:

- **Insertions across macros.** The plan's rule, _after any text that an earlier call inserted there_, holds within one macro. Across macros, each macro runs on its predecessor's output, which is parsed again. The prototype keeps a cursor per class, so the fields keep their members' source order, as `RD-137` property 4 requires. A later macro on the same member inserts before that member's earlier text, because its field initializes what the earlier field reads. With the plan's rule alone, `@traced @b #onKey` would bind `#onKey_1` before `#onKey_1` is initialized, which throws when an instance is constructed. That is inferred from the expansion's order and wasn't run.
- **Stacked macros wrap the renamed body.** `@traced @b #onKey` expands to `#onKey = bind(#onKey_1)`, where `#onKey_1 = trace(bind(body))` ([expansion](checks/stage-a-example.txt)). JavaScript's decorators would give `trace(bind(body))`. A macro edits its member, and after a rename its member is the inner method. This is observed in the expansion text, and the expanded code wasn't run.
- `addImport(specifier, name)` gives `name` itself when the module doesn't use it, and a `uniqueName` otherwise.
- **An external import** has no file in the bundler's graph, as in a tsdown build. The plugin then resolves the specifier with Node's `require.resolve` from the importing file, which uses the `require` conditions.
- **The manifest's `files`** are globs, because tsdown writes a shared chunk, `expand-*.js`, beside the entries.
- **The text check** that P-d measures is a regular expression for an `@name` at the start of a line or after `{`, `}`, `;`, `(`, `=` or `,`. It excludes JSDoc's inline tags `{@link}`, `{@linkcode}`, `{@linkplain}` and `{@inheritDoc}`.

## Probes

### P-a: declarations come from source

**Observed: tsdown's declarations come from the source** ([probe](probes/stage-a-p-a-declarations.ts), [output](checks/stage-a-p-a-declarations.txt)). tsdown 0.23.7 places its declarations plugin before the user's plugins. Both plugins' transforms are `order: 'pre'`, so the declarations plugin records each module before the macros expand it. A discriminating macro adds `added: number = 1;`. The built JavaScript has `added = 1`, and the `.d.ts` doesn't name `added`. `@bind` on a private method gives the `.d.ts` `#private;`, and no generated field.

**Found: tsdown can't build `@bind` on a public method.** The build fails with `[PARSE_ERROR] Identifier 'increment' has already been declared`. Rolldown parses a `.ts` module with oxc's semantic checks, and TypeScript allows no field and method of one name in a class. `RD-137` property 4's public expansion, `method = this.method.bind(this);` beside `method() {}`, is such a pair. Vite's build and dev server pass, because Vite strips the types before rolldown parses. tsdown hands rolldown the `.ts`. The [spelling probe](probes/stage-a-public-field.ts) ([output](checks/stage-a-public-field.txt)) bundles each spelling of the field with rolldown:

- `method`, `'method'`, `['method']` and ``[`method`]`` fail the same way;
- `[(0, 'method')]` and `[KEY]`, with `const KEY = 'method'`, parse. The detached call counts, the instance owns the method, and the prototype's method is unbound.

The prototype keeps property 4's expansion. Choosing another spelling is the architect's decision: no spelling was tried through tsdown's declarations or through the trait flattener.

### P-b: the macros run before the flattener

**Observed in Vite 8's build, with the macros first and with the flattener first** ([probe](probes/stage-a-p-b-order.ts), [output](checks/stage-a-p-b-order.txt)). The macros' transform is `order: 'pre'` with `enforce: 'pre'`, and the flattener's transform has no hook order.

- A component with `@bind` on a public and a private method, composing a trait with no constructor, builds and runs, in both orders.
- **Discriminating case:** a component with `@bind`, composing a trait that has a constructor, fails with `component-field` in both orders. The flattener reports that only when it reads the binding field. **Control:** without `order: 'pre'` and with the flattener first, the same component builds and runs. That's the wrong result, so the case tells the two orders apart.
- **Found: `@bind` in a trait fails for a reason other than the one `RD-137` property 7 names.** A public method gives `trait-member: Bound.press: a member has a decorator`, and so does a private one. Property 7 expects `trait-field` and `trait-member` for an initializer that reads `this`. The flattener reads a trait in another module through its own loader, from disk, so it reads the decorator and not the expansion. Property 7's _both reads get the same code_ doesn't hold for a trait read from source while the flattener is unchanged. The failure is still a build error, and the build doesn't produce a wrong result.
- A trait module that a module imports as a value builds with `@bind` expanded and no error. The flattener refuses the binding field only when a composition reads the trait.

Not probed: tsdown with both plugins, and the dev server with both.

### P-c: the dev server picks up an edited macro module

**Observed** ([probe](probes/stage-a-p-c-dev-reload.ts), [output](checks/stage-a-p-c-dev-reload.txt), three runs). The plugin calls `this.addWatchFile(sibling)` for each macro module it uses. It imports the macro module under a query that holds the file's modification time, so a changed file is imported again, and an unchanged one comes from Node's cache.

- After `tag.macro.ts` is edited, the dev server's next request for the using module re-transforms it and serves the new expansion: 3 of 3 runs, and 4 of 4 earlier runs while building the probe.
- **Control,** `addWatchFile` made a no-op: the using module was re-transformed in 1 of the 3 committed runs, and in 3 of 7 runs in all. The cause of those reloads isn't established.
- **Limit: an edit to a module that the macro module imports isn't picked up,** in every run. Node caches that module by its own URL, and the query reaches only the macro module.
- **Cost, estimated and not measured:** each edit leaves one more module instance in Node's module cache for the life of the process, and Node never evicts it. Each lookup of a decorator's import also costs one `stat` of the sibling per transform of the using module.

### P-d: a module with no decorator isn't parsed

**Observed over the repository's 384 `.ts` and `.tsx` sources under `packages/*/src`** ([probe](probes/stage-a-p-d-text-check.ts), [output](checks/stage-a-p-d-text-check.txt)):

- 27 modules hold a decorator, and the text check lets 29 through to the parser. It misses no decorator.
- 2 modules with no decorator are parsed anyway: `vite-traits-plugin/src/composition/trait-class.ts` and `material-x/src/loading-indicator/styles/default/main.css.ts`.
- Over all 384 modules, mean of 20 rounds on this machine: the text check takes 5.07 ms and a parse 20.11 ms. These times are noisy, and an earlier run read 34.42 ms for the parse.
- The first version of the check also matched JSDoc's `{@link …}` and parsed 28 modules with no decorator. The committed check excludes the inline tags.

A module whose decorators aren't macros, such as core's `@trait` and `@attribute(…)`, is parsed, and each of its decorators' imports is resolved and its sibling looked up once per transform. That cost wasn't measured.

## The example in a browser

The page in Chromium ([probe](probes/stage-a-example-page.ts), [output](checks/stage-a-example-page.txt)), on the dev server and as built, after two clicks of a detached `@bind` method:

- the count is 3;
- the instance owns `increment`, and the prototype's `increment` is unbound;
- two instances have two bound functions;
- `#describe in` is true for an instance and false for `{}`;
- `@once` returns its first result;
- the page reports no error.

The library's private form ran in Node with no plugin: its detached private method returns `count is 1`.

## Missing capabilities, known defects and limits

**Known defects:**

- `@bind` on a public method doesn't build with tsdown (P-a).
- `@bind` in a trait fails for the flattener's decorator rule, not for the rules that `RD-137` property 7 names (P-b).
- Stacked macros wrap the renamed body, not the preceding macro's result (§What the prototype builds).
- **Lint, after `fmt`, `lint-fix` and `fmt` over `src`, `example` and the configurations,** reports 11 errors, which weren't fixed by hand:
  - `no-console` ×4 in `example/expand.ts` and `example/lib/run.ts`;
  - `class-methods-use-this` and `strict-void-return` in `example/src/main.ts`;
  - `no-await-in-loop` in `src/vite.ts` and in `src/expand.ts`;
  - `no-invalid-void-type`, `no-unnecessary-type-conversion` and `require-await` in `src/expand.ts`.

  `just typecheck` in `packages/macros` is clean.

**Missing capabilities:**

- A decorator through a namespace import or a member expression, such as `@macros.bind`, isn't a macro.
- The import of an expanded macro is removed by a name check that ignores shadowing and keeps the import when a shadowed name reads it. An import's attributes aren't handled.
- `addImport` inserts at offset 0, before a hashbang or a directive.
- A macro module of the own project must be TypeScript that Node can strip: erasable syntax only.
- **Built but not exercised:** `allow`, `macro-not-allowed` and the real-path rule (row 4's fixture tree isn't built), and the source map that `remapping` composes across macros (row 9).

**Limits:**

- The package isn't in the root `Justfile`'s project lists, nx targets or the Vitest workspace. Root `just build`, `typecheck` and `lint` don't reach it. Its own `just build` and `just typecheck` work.
- Every check ran on this machine in Node 26.13.1, Vite 8.4.0-beta.1, rolldown 1.3.2 and tsdown 0.23.7. No pull request is open, so CI hasn't run.

## Next

**The owner evaluates the prototype.** Two findings need the architect before Stage B:

- the public expansion that tsdown accepts (P-a);
- the wording of `RD-137` property 7 for a trait read from source, or a flattener change, which property 7 puts after `RD-136`'s unit (P-b).
