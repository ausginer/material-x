# `@ydinjs/macros`

Decorators that the build expands, for Vite 8 and tsdown. A macro is a decorator whose declaration has a sibling module, `*.macro.ts` or `*.macro.js`, that rewrites the class at build time. The output holds no decorator and no import of the macro, so nothing of it runs in the browser. The package is `private` until the owner releases it.

The package ships one macro, `@bind`.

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

**In a trait** of `@ydinjs/vite-traits-plugin`, `@bind` fails the build, however the flattener reads the trait. A trait that it reads from its source has a decorator, which is `trait-member`. A trait from another package's built JavaScript has the binding field, which is `trait-field` for a public method and `trait-member`, for `this` in an initializer, for a private one. In a component whose trait list has a trait with a constructor, `@bind` is `component-field`.

## Where macros may come from

A decorator's macro is the export of the same name in the sibling module of the file that its import resolves to: `./menu-tools.macro.ts` for `./menu-tools.ts`, `bind.macro.js` for `bind.js`. A named import, an aliased one (`import { bind as b }`) and a namespace import's member (`@m.bind` with `import * as m`) all find it. A decorator whose file has no sibling is not a macro, and stays as written.

The file is judged by its real path, after symlinks:

- **The own project,** a real path with no `node_modules` segment, may give macros. A workspace package that `node_modules` links to its directory belongs to the own project.
- **A dependency,** any other real path, is the package of the nearest `package.json`. Its macros fail the build with `macro-not-allowed` and the package's name, until the `allow` option names it:

  ```ts
  macros({ allow: ['@acme/elements'] });
  ```

  `@ydinjs/macros`'s own macros need no listing.

- **An alias** of Vite or TypeScript is judged by the file that it resolves to.
- **A module with no file,** such as a virtual module, has no macro.

The import resolves as an `import` from the module would, with the `import` condition. A decorator's import that resolves to nothing fails the build with `macro-unresolved`, because nothing tells it from a macro.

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
- `importOf(decorator)`, the import that one of the class's decorators names, by specifier and imported name.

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

After a module's last macro, the plugin removes the macros' decorators and their imports, writes the wraps' fields and renames and the escape hatches' text, and parses the result once. If it doesn't parse, the build fails with `macro-parse` and the name of the first macro whose edits stop it parsing, at that macro's decorator. The source map maps the result back to the source.

### Diagnostic codes

| Code | When |
| --- | --- |
| `macro-missing` | the sibling has no export of the decorator's name, or the macro has no `decorator` |
| `macro-not-allowed` | the macro comes from a package that `allow` doesn't name |
| `macro-unresolved` | a decorator's import resolves to nothing |
| `macro-edit` | a misuse of the wrap or of an escape hatch |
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

A decorator whose specifier isn't given is not a macro. A given specifier with no export of the decorator's name is `macro-missing`. `code` is `undefined` when the module has no macro, or when a diagnostic stops the expansion.

`map` is the source map that Rolldown's `RolldownMagicString` generates, and `undefined` when `code` is. It is a native object: `map.toString()` gives its JSON, and `JSON.stringify(map)` gives `{}`.

## Limits

- **On the dev server,** an edit to a module that a macro module imports isn't picked up until the server restarts. An edit to the macro module itself is. Each edit of a macro module leaves one more module instance in Node's cache for the life of the process.
- **A macro module of the own project** has erasable syntax only, as above.
- **A decorator is a macro only where its name is the module's import.** A decorator whose name a parameter, a variable, a function, a class or a catch parameter of an enclosing scope binds reads that binding, and stays as written.
- **An import of an expanded macro stays** when a shadowed name of the same spelling reads a value somewhere in the module. The import is then harmless, and the bundler drops it when nothing else reads it.
- **The sibling lookup isn't cached:** each module's decorators are looked up again at each transform.
