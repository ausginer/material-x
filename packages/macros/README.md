# `@ydinjs/macros`

Decorators and calls that the build expands, for Vite 8 and tsdown. A macro is a decorator or a function whose declaration has a sibling module, `*.macro.ts` or `*.macro.js`, that rewrites its use at build time: a decorator macro rewrites the class, and a call macro replaces the call. The output holds no use and no import of the macro, so nothing of it runs in the browser. The package is `private` until the owner releases it.

The package ships one macro, `@bind`. A project writes its own call macros.

It works on Windows as on Linux, and `verify` runs its tests on both.

## Quick start

```ts
// vite.config.ts, or tsdown.config.ts
import { macros } from '@ydinjs/macros/vite';

export default {
  plugins: [macros()],
};
```

```ts
import { bind } from '@ydinjs/macros/bind.js';

class Menu {
  #visible = false;

  open(this: void): void;
  @bind
  open(): void {
    this.#visible = true;
  }

  #onKey(this: void, event: KeyboardEvent): void;
  @bind #onKey(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      this.#visible = false;
    }
  }
}
```

The build gives, with the binding fields first in the members' source order:

```js
class Menu {
  open = this.open.bind(this);
  #onKey = this.#onKey_1.bind(this);
  #visible = false;
  open() {
    this.#visible = true;
  }
  #onKey_1(event) {
    if (event.key === 'Escape') {
      this.#visible = false;
    }
  }
}
```

`macros()` returns two plugins, which a plugin list takes as one entry:

- **the expansion,** a transform of order `pre`. It runs before every transform of the default order, `@ydinjs/vite-traits-plugin`'s included, whatever its place in the list;
- **the strip,** a transform of order `post`. In a tsdown build, an expanded module is still TypeScript when the other transforms are done, and rolldown would refuse a field beside a method of the same name, as `open` has above. The strip removes that module's types itself, with the build's rolldown and the build's tsconfig, so it gives what rolldown's own strip would. It strips only the modules that the expansion changed. Vite strips the types itself, so the strip never runs there.

## `@bind`

`@bind` binds a method to each instance: every read of `this.method` or `this.#method` gets one function, bound to that instance. A detached read, such as `const { open } = menu`, keeps the instance as `this`.

- **On a public method,** it adds the field `method = this.method.bind(this);` first in the class body, or `'m' = this['m'].bind(this);` for a key that is a string or a numeric literal, with the key as written, and leaves the method on the prototype, so `Class.prototype.method` is the unbound method and a subclass's override is the method that is bound.
- **On a private method,** it renames the method, as `#method_1`, and adds the field `#method = this.#method_1.bind(this);` first in the class body. `#method in instance` stays true.

Each binding field comes first in the class body, so a field declared after it reads the bound function.

**Declare the bound type.** A decorator doesn't change a method's type, so without more a `@bind` method's type still says that it needs its receiver. Give each of its signatures a `this: void` overload, directly above the `@bind` implementation, as `open` and `#onKey` have in the quick start, whether or not anything reads the method detached. The type then says what `@bind` does. A linter's `unbound-method` rule, oxlint's `typescript/unbound-method` or typescript-eslint's `@typescript-eslint/unbound-method`, reports a detached read of a `@bind` method that has no overload, and accepts the read when the method has one. typescript-eslint's rule doesn't report a private method. The declarations that a library build emits keep only the overload, `open(this: void): void;`, so a consumer's linter reads the same. `@ydinjs/macros` doesn't check for the overload: a `@bind` method without it builds, and only such a lint rule, where it is on, reports its detached reads.

It refuses, with `bind-target` at the decorator, a static method, a getter, a setter, an `accessor`, a field, a computed key, a class and a call, `@bind(…)`. A decorator on a method with no body is a parse error before any macro runs.

**In a trait** of `@ydinjs/vite-traits-plugin`, `@bind` fails the build. The flattener reads a trait with its macros expanded, whether it reads the trait's source or another package's built JavaScript, so the trait has the binding field: `trait-field` for a public method, and `trait-member`, for `this` in an initializer, for a private one. In a component whose trait list has a trait with a constructor, `@bind` is `component-field`.

## Where macros may come from

A decorator's or a call's macro is the export of the same name in the sibling module of the file that its import resolves to: `./menu-tools.macro.ts` for `./menu-tools.ts`, `bind.macro.js` for `bind.js`. A named import, an aliased one (`import { bind as b }`) and a namespace import's member (`@m.bind` with `import * as m`, `m.nameOf(…)`) all find it. A decorator or a call whose file has no sibling is not a macro, and stays as written.

**A call of a name that the sibling doesn't export is an ordinary call,** and stays as written with no diagnostic. A sibling can then sit beside a module that also exports runtime functions, and a call of one of them is a call. A decorator of such a name fails the build with `macro-missing`, because a decorator left as written would run the declaration. The plugin reads which names a sibling exports from its text, without running it. A sibling that re-exports with `export * from` is read as exporting every name.

The file is judged by its real path, after symlinks:

- **The own project,** a real path with no `node_modules` segment, may give macros. A workspace package that `node_modules` links to its directory belongs to the own project.
- **A dependency,** any other real path, is the package of the nearest `package.json`. Its macros fail the build with `macro-not-allowed` and the package's name, until the `allow` option names it:

  ```ts
  macros({ allow: ['@acme/elements'] });
  ```

  `@ydinjs/macros`'s own macros need no listing. A call of a dependency's runtime function, a name that its sibling doesn't export, needs no listing either, and the sibling doesn't run.

- **An alias** of Vite or TypeScript is judged by the file that it resolves to.
- **A module with no file,** such as a virtual module, has no macro, and neither has a built-in module of the host, such as `node:fs` or `fs`.

The import resolves as an `import` from the module would, with the `import` condition. Every import that a decorator or a call names is looked up, once per module and specifier at each transform. An import that resolves to nothing, and isn't a built-in module, fails the build with `macro-unresolved`, because nothing tells it from a macro.

On Vite's dev server, an import that the dependency optimizer serves as its optimized copy, under `node_modules/.vite/deps/` or wherever `cacheDir` puts it, is judged by the file that the copy bundles, which the optimizer names. So a dependency's macro expands, or fails with `macro-not-allowed`, as in a build, with the optimizer as configured: nothing needs to be added to `optimizeDeps.exclude`. A copy whose file the optimizer doesn't name fails with `macro-unresolved`. The optimizer's own modules, its copies and the chunks that they share, wherever `cacheDir` puts them, aren't expanded.

## Writing a macro

A macro has two halves: the declaration that the source imports and TypeScript checks, and the macro, an export of the same name in the sibling module, which the build runs. The declaration never runs.

```ts
// traced.ts: the declaration.
export function traced<This, Args extends unknown[], Return>(
  method: (this: This, ...args: Args) => Return,
  context: ClassMethodDecoratorContext<This> & { static: false },
): void {
  throw new Error('@traced runs only through @ydinjs/macros');
}
```

```ts
// traced.macro.ts: the macro.
import type { Macro } from '@ydinjs/macros';

export const traced: Macro = {
  decorator(context) {
    const trace = context.addImport('./trace.ts', 'trace');

    context.wrapInstanceValue((method) => `${trace}(${method})`);
  },
};
```

`traced.macro.ts` imports only types from `@ydinjs/macros`. A macro module of the own project is TypeScript that Node strips, so it has erasable syntax only: no `enum`, no parameter property and no `namespace` with values.

**A macro keeps the declared type.** The declarations are emitted from the module's source, never from its expansion. A macro's declaration states what its users see, and the macro makes the expansion agree with it. The plugin can't check this, so it is the author's rule.

### The context

A macro's `decorator(context)` expands one use of it as a decorator. The context reads:

- `decorator`, the decorator's node, and `arguments`, its arguments when it is a call;
- `target`, the decorated member's node, or the class's for a class decorator, and `class`, the class's node;
- `source`, the module's source as written. Every macro of a module reads the same source and the same tree, which is parsed once. A macro never sees another macro's text;
- `importOf(node)`, the import that a name reads where it stands, by specifier and imported name: a name, a member of a namespace import, or a decorator's name. It gives `undefined` when the module doesn't import the name, or a scope between the module and the node binds it.

### The wrap

`wrapInstanceValue(wrap)` is the primary operation. It applies to the decorated member, which must be a public or private instance method with a body and a key that isn't computed. `wrap` takes an expression's text and returns the text of an expression that wraps it, in which `this` is the instance. The plugin:

- composes a member's wraps in the order in which JavaScript applies its decorators, the nearest first, around a read of the method: `this.method` for a public one, and `this.#method_1` for a private one. A macro that calls `wrapInstanceValue` twice composes its second call outside its first;
- renames a private method once, and leaves a public one where it is;
- writes one field per wrapped member, under the member's name, first in the class body and in the members' source order.

So `@traced @bind #onKey() {}` gives `#onKey = trace(this.#onKey_1.bind(this));`, and `@bind @traced #onKey() {}` gives `#onKey = trace(this.#onKey_1).bind(this);`.

### The escape hatches

- `rename(member, name)` renames a member of the class at its declaration only. Its other reads aren't renamed.
- `insertAtBodyStart(text)` inserts text at the start of the class body, after the wraps' fields and after the text of earlier calls.

A rename of a wrapped member, a second rename of one member, a rename of another class's member or of a computed key, and a wrap of any target but an instance method with a body fail the build with `macro-edit`.

### And also

- `uniqueName(name)` gives a name, or a private name, that no member of the class, no binding of the module and no earlier `uniqueName` has: `#m_1`, `m_2`. One source gives one output, wherever it is.
- `addImport(specifier, name)` imports `name` and returns its local name, which is free in the module. An equal import is added once per module, after a hashbang and the directive prologue.
- `error(node, code, message)` fails the build at the node, with the macro's own code.

### The edits apply together

A module's decorator macros run first, in the order in which JavaScript applies decorators, and then its call macros, in the order of the calls in the source. After the last macro, the plugin removes the macros' decorators and their imports, writes the wraps' fields and renames, the escape hatches' text and the calls' replacements, and parses the result once. If it doesn't parse, the build fails with `macro-parse` and the name of the first macro, in that order, whose edits stop it parsing, at its use. The source map maps the result back to the source.

## Writing a call macro

A call macro has the same two halves. The declaration is a function whose type is the type of its use, and the sibling's export of the same name has `call(context)`:

```ts
// name-of.ts: the declaration.
export function nameOf(value: unknown): string {
  throw new Error('nameOf runs only through @ydinjs/macros');
}
```

```ts
// name-of.macro.ts: the macro.
import type { Macro } from '@ydinjs/macros';

export const nameOf: Macro = {
  call(context) {
    const [argument] = context.arguments;

    context.replace(
      `'${context.source.slice(argument!.start, argument!.end)}'`,
    );
  },
};
```

`export const label: string = nameOf(value);` expands to `export const label: string = 'value';`, and a library build's declaration is `label: string`, from the source. A macro module can export both `decorator` and `call` under one name, and a macro of iteration 1 stays valid.

**A use is a call whose callee is the import,** as `nameOf(…)`, `n(…)` with `import { nameOf as n }`, or `m.nameOf(…)` with `import * as m`, where no scope between the module and the call binds the name. These are not a call macro's use, and stay as written with their import, so the declaration runs and throws: `new nameOf()`, a tagged template `` nameOf`…` ``, an optional call `nameOf?.()`, and every other read, as `nameOf.call(…)` or `const f = nameOf`. A decorator's own call, `@nameOf(…)`, is a decorator macro's use.

### The context

A macro's `call(context)` expands one call. The context reads:

- `call`, the call's node, and `arguments`, its arguments;
- `source`, the module's source as written, and `importOf(node)`, as a decorator's context has them.

It makes one edit, `replace(text)`, which replaces the call with the text of one expression, and calls it once. **The replacement gives the call's value wherever the call stands.** The plugin writes the text as it is when it is a name, `this`, a literal or an expression in parentheses, and in parentheses otherwise: `2 * sum(1, 2)` gives `2 * (1 + 2)`, `() => point()` gives `() => ({ x: 0 })`, and `nameOf(value)` gives `'value'`. Where a token beside the call would read that text otherwise, the plugin writes it so that it doesn't:

- a name or a number that the next character would join goes in parentheses: `answer().toFixed(1)` gives `(42).toFixed(1)`, and `key()in map` gives `(name)in map`;
- a string literal that is a whole statement goes in parentheses, so it isn't a directive;
- a text with `(` first that starts a statement gets `;` before it, unless the statement is the first of its list or the one before it ends with `;`: after `let result = f`, a line with no semicolon, `check('x')` gives `;('x' || 'failed')`. The body of `if`, `else`, a loop or a label gets none.

`uniqueName(name)`, `addImport(specifier, name)` and `error(node, code, message)` are a decorator's context's. A call macro has no wrap and no escape hatch, because it edits no class.

A call macro's import goes when nothing else in the module reads the binding as a value. Every other import stays, an import that only the call's arguments read included, even when the replacement doesn't read it.

**A use inside another macro's use fails the build with `macro-nested`,** at the inner use: `outer(inner())`, or `@decorate(inner())` where `decorate` is a decorator macro. Write the inner value into a constant first. A call macro in the body of a decorated member, or in the arguments of a call or a decorator that isn't a macro, expands.

### Diagnostic codes

| Code | When |
| --- | --- |
| `macro-missing` | the sibling has no export of the decorator's name, or the macro has no `decorator` for a decorator or no `call` for a call |
| `macro-not-allowed` | the macro comes from a package that `allow` doesn't name |
| `macro-unresolved` | an import that a decorator or a call names resolves to nothing |
| `macro-edit` | a misuse of the wrap or of an escape hatch, or a call macro that doesn't replace its call or replaces it twice |
| `macro-nested` | a macro's use inside another macro's use |
| `macro-parse` | the module, or its expansion, doesn't parse |
| `bind-target` | `@bind` on what it refuses |

A macro's own codes are its author's.

## Testing a macro with `expand()`

`expand()` runs the expansion without Vite, with the macros given as modules by specifier, and returns the code, the source map and the diagnostics:

```ts
import { expand } from '@ydinjs/macros';
import * as tracedMacros from './traced.macro.ts';

const { code, diagnostics } = await expand(
  `import { traced } from './traced.ts';
class A {
  @traced run() {}
}
`,
  { './traced.ts': tracedMacros },
);
```

A decorator or a call whose specifier isn't given is not a macro. A given specifier with no export of the decorator's name is `macro-missing`, and a call of such a name is an ordinary call. A call macro is tested the same way:

```ts
import * as nameOfMacros from './name-of.macro.ts';

const { code } = await expand(
  "import { nameOf } from './name-of.ts';\nexport const label = nameOf(value);\n",
  { './name-of.ts': nameOfMacros },
);
// export const label = 'value';
```

`code` is `undefined` when the module has no macro, or when a diagnostic stops the expansion.

`map` is the source map that Rolldown's `RolldownMagicString` generates, and `undefined` when `code` is. It is a native object: `map.toString()` gives its JSON, and `JSON.stringify(map)` gives `{}`.

## Reading another module as the build expands it

`macros()`'s expansion plugin is named `ydinjs-macros`, and its `api` is a `MacrosApi`. A plugin that reads another module's source, as `@ydinjs/vite-traits-plugin` reads a trait, finds that plugin among its build's plugins, in Vite's `configResolved` or in rolldown's `options`, and reads the module through it:

```ts
const expanded = await api.expand(this, code, id);
```

It expands the module as the module's own transform would, with the same lookup, `allow` and diagnostics, and gives `{ code, map }`, or `undefined` when the module has no macro. `map` is a `DecodedSourceMap`: a plain object in the shape that `RolldownMagicString`'s `generateDecodedMap` gives, with `version`, `file`, `sources`, `sourcesContent` and `names`, and `mappings` decoded, a list per line of segments `[generated column, source index, line, column]`, each from 0. `JSON.stringify` writes all of it. The module's own transform gives the host its map encoded, as before. It resolves and watches through the context that it is given, so the macro modules that the expansion uses are watched for the module that the calling plugin transforms. On Vite's dev server it also reads the dependency optimizer of the context's `environment`, so the plugin passes its hook's own `this`, as above, and not an object that copies some of its members. A diagnostic throws through that context, with a message that names the module's id and the line and column in `code`.

## Limits

- **On the dev server,** an edit to a module that a macro module imports isn't picked up until the server restarts. An edit to the macro module itself is. Each edit of a macro module leaves one more module instance in Node's cache for the life of the process.
- **A macro module of the own project** has erasable syntax only, as above.
- **A decorator or a call is a macro only where its name is the module's import.** One whose name a parameter, a variable, a function, a class or a catch parameter of an enclosing scope binds reads that binding, and stays as written.
- **A macro module, and a build's configuration file, aren't expanded.** A call macro used in one runs its declaration, which throws.
- **A re-export of a declaration from a module that has no sibling of its own hides its macro,** for a call as for a decorator: the macro is the sibling's of the file that the import resolves to.
- **An import of an expanded macro stays** when a shadowed name of the same spelling reads a value somewhere in the module. The import is then harmless, and the bundler drops it when nothing else reads it.
- **The sibling lookup isn't cached:** the imports of each module's decorators and calls are looked up again at each transform.
