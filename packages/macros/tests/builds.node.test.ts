import { readdir, readFile, writeFile } from 'node:fs/promises';
import { basename, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { originalPositionFor, TraceMap } from '@jridgewell/trace-mapping';
import { viteTraitsPlugin } from '@ydinjs/vite-traits-plugin';
import { rolldown } from 'rolldown';
import { transformSync } from 'rolldown/utils';
import { createServer, normalizePath, type PluginOption } from 'vite';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { macros } from '../src/vite.ts';
import {
  buildWithTsdown,
  buildWithVite,
  failure,
  PACKAGE,
  removeTree,
  writeTree,
  type Tree,
} from './fixtures.ts';
import { run } from './support.ts';

// Each strip, counted by the module that it strips.
vi.mock(import('rolldown/utils'), async (importOriginal) => {
  const original = await importOriginal();

  return { ...original, transformSync: vi.fn(original.transformSync) };
});

const strips = vi.mocked(transformSync);

/** The modules that the strip transformed, by file name. */
function stripped(): string[] {
  return strips.mock.calls.map(([id]) => basename(id)).sort();
}

let dirs: string[] = [];

beforeEach(() => {
  strips.mockClear();
});

afterEach(async () => {
  await Promise.all(dirs.map(removeTree));
  dirs = [];
});

async function tree(files: Tree): Promise<string> {
  const dir = await writeTree(files);
  dirs.push(dir);

  return dir;
}

const BIND = "import { bind } from '@ydinjs/macros/bind.js';";

/** Evaluates a built module from its file. */
async function load<T>(file: string): Promise<T> {
  return (await import(pathToFileURL(file).href)) as T;
}

/** A trait with `@bind` on one `kind` of method, and its consumers. */
function boundTrait(kind: string, member: string): Tree {
  const consumer = (
    from: string,
  ) => `import { compose, type Composed } from '@ydinjs/core/traits/composition.js';
import { Base } from './base.ts';
import type { Bound } from '${from}';

const B: Composed<typeof Base, [typeof Bound]> = compose(Base);
class C extends B {}
export const result: readonly string[] = [new C().press()];
`;

  return {
    [`bound-${kind}.ts`]: `${BIND}
import { AnyElement } from '@ydinjs/core/traits/attribute-traits.js';
import { trait } from '@ydinjs/core/traits/composition.js';

@trait
export class Bound extends AnyElement {
  ${member}
}
`,
    [`bound-${kind}-consumer.ts`]: consumer(`./bound-${kind}.ts`),
    [`built-${kind}-consumer.ts`]: consumer(`@fixture/bound/bound-${kind}.js`),
  };
}

/** The traits and components of the order rows. */
const TRAITS: Tree = {
  'base.ts': `export class Base {
  static observedAttributes: readonly string[] = [];
}
`,
  'greeter.ts': `import { AnyElement } from '@ydinjs/core/traits/attribute-traits.js';
import { trait } from '@ydinjs/core/traits/composition.js';

@trait
export class Greeter extends AnyElement {
  greet(name: string): string {
    return \`hello \${name}\`;
  }
}
`,
  'component.ts': `${BIND}
import { compose, type Composed } from '@ydinjs/core/traits/composition.js';
import { Base } from './base.ts';
import type { Greeter } from './greeter.ts';

const ComponentBase: Composed<typeof Base, [typeof Greeter]> = compose(Base);

class Component extends ComponentBase {
  name: string = 'component';

  @bind
  handle(): string {
    return this.greet(this.name);
  }

  @bind #secret(): string {
    return this.name;
  }

  secret(): () => string {
    return this.#secret;
  }
}

const component = new Component();
const { handle } = component;
export const result: readonly string[] = [handle(), component.secret()()];
`,
  ...boundTrait(
    'public',
    `@bind
  press(): string {
    return 'pressed';
  }`,
  ),
  'node_modules/@fixture/bound/package.json': JSON.stringify({
    name: '@fixture/bound',
    type: 'module',
    exports: { './*': './*' },
  }),
  ...boundTrait(
    'private',
    `@bind #press(): string {
    return 'pressed';
  }

  press(): string {
    return this.#press();
  }`,
  ),
  'stateful.ts': `import { AnyElement } from '@ydinjs/core/traits/attribute-traits.js';
import { trait } from '@ydinjs/core/traits/composition.js';

@trait
export class Stateful extends AnyElement {
  constructor() {
    super();
  }
}
`,
  'stateful-consumer.ts': `${BIND}
import { compose, type Composed } from '@ydinjs/core/traits/composition.js';
import { Base } from './base.ts';
import type { Stateful } from './stateful.ts';

const B: Composed<typeof Base, [typeof Stateful]> = compose(Base);
class C extends B {
  @bind
  handle(): string {
    return 'handled';
  }
}
export const result: readonly string[] = [new C().handle()];
`,
};

type Bundler = (
  dir: string,
  entry: string,
  plugins: PluginOption[],
) => Promise<readonly string[]>;

const BUNDLERS: Readonly<Record<string, Bundler>> = {
  async vite(dir, entry, plugins) {
    return (
      await run<{ result: readonly string[] }>(
        await buildWithVite(dir, entry, plugins),
      )
    ).result;
  },
  async tsdown(dir, entry, plugins) {
    await buildWithTsdown(dir, [entry], {
      dts: false,
      plugins: plugins as never,
      deps: { neverBundle: [/^@ydinjs\/core/u] },
    });

    return (
      await load<{ result: readonly string[] }>(
        join(dir, 'out', entry.replace(/\.ts$/u, '.js')),
      )
    ).result;
  },
};

/** Joins a path as a host writes it. Vite writes `/` on every system. */
type Join = (...parts: string[]) => string;

const viteJoin: Join = (...parts) => normalizePath(join(...parts));

/** How each bundler writes a path. */
const JOINS: Readonly<Record<string, Join>> = { vite: viteJoin, tsdown: join };

const ORDERS: Readonly<Record<string, () => PluginOption[]>> = {
  'the macros first': () => [macros(), viteTraitsPlugin()],
  'the flattener first': () => [viteTraitsPlugin(), macros()],
};

describe.each(Object.entries(BUNDLERS))(
  'the macros and the flattener, with %s',
  (_, bundle) => {
    describe.each(Object.entries(ORDERS))('%s', (__, plugins) => {
      it('should expand and run @bind in a component that composes traits', async () => {
        const dir = await tree(TRAITS);

        await expect(bundle(dir, 'component.ts', plugins())).resolves.toEqual([
          'hello component',
          'component',
        ]);
      });

      it.each([
        ['public', 'trait-field'],
        ['private', 'trait-member'],
      ])(
        'should refuse @bind on a %s method of a trait that the flattener reads from source, expanded, with %s',
        async (kind, code) => {
          const dir = await tree(TRAITS);

          const message = await failure(
            bundle(dir, `bound-${kind}-consumer.ts`, plugins()),
          );

          // Read as written, the trait's member would have a decorator.
          expect([
            message.includes(code),
            message.includes('a member has a decorator'),
          ]).toEqual([true, false]);
        },
      );

      it.each([
        ['public', 'trait-field'],
        ['private', 'trait-member'],
      ])(
        'should refuse @bind on a %s method of a trait that a library build expanded, with %s',
        async (kind, code) => {
          const dir = await tree(TRAITS);
          const read = await buildWithTsdown(dir, [`bound-${kind}.ts`], {
            dts: false,
            plugins: [macros(), viteTraitsPlugin()],
            deps: { neverBundle: [/^@ydinjs\//u] },
          });
          const built = await read(`bound-${kind}.js`);
          const library = await tree({
            ...TRAITS,
            [`node_modules/@fixture/bound/bound-${kind}.js`]: built,
          });

          expect(built).toMatch(/#?press = this\.#?press(_1)?\.bind\(this\)/u);
          await expect(
            failure(bundle(library, `built-${kind}-consumer.ts`, plugins())),
          ).resolves.toContain(code);
        },
      );

      it('should refuse @bind in a component whose list has a trait with a constructor', async () => {
        const dir = await tree(TRAITS);

        await expect(
          failure(bundle(dir, 'stateful-consumer.ts', plugins())),
        ).resolves.toContain('component-field');
      });
    });
  },
);

const LIBRARY = `${BIND}

export class Counter {
  count: number = 0;

  @bind
  increment(): number {
    this.count += 1;
    return this.count;
  }

  @bind #report(): string {
    return \`count is \${this.count}\`;
  }

  reporter(): () => string {
    return this.#report;
  }
}
`;

describe('a library build with tsdown', () => {
  it('should hold the expansion, import nothing of the macros, and run', async () => {
    const dir = await tree({ 'counter.ts': LIBRARY });
    const read = await buildWithTsdown(dir, ['counter.ts'], {
      dts: true,
      plugins: [macros()],
    });
    const code = await read('counter.js');
    const { Counter } = await load<{
      Counter: new () => { increment: () => number; reporter(): () => string };
    }>(join(dir, 'out/counter.js'));
    const counter = new Counter();
    const { increment } = counter;

    increment();

    expect([
      code.includes('@'),
      code.includes('@ydinjs/macros'),
      /increment = this\.increment\.bind\(this\);[\s\S]*increment\(\) \{/u.test(
        code,
      ),
      increment(),
      counter.reporter()(),
    ]).toEqual([false, false, true, 2, 'count is 2']);
  });

  it('should emit the declarations of the source without @bind', async () => {
    const dir = await tree({
      'counter.ts': LIBRARY,
      'plain/counter.ts': LIBRARY.replace(BIND, '').replace(/@bind\s+/gu, ''),
    });
    const read = await buildWithTsdown(dir, ['counter.ts'], {
      dts: true,
      plugins: [macros()],
    });
    const plain = await tree({
      'counter.ts': LIBRARY.replace(BIND, '').replace(/@bind\s+/gu, ''),
    });
    const readPlain = await buildWithTsdown(plain, ['counter.ts'], {
      dts: true,
      plugins: [macros()],
    });

    await expect(read('counter.d.ts')).resolves.toBe(
      await readPlain('counter.d.ts'),
    );
  });
});

describe('the strip', () => {
  const STRIPPED: Tree = {
    'main.ts': `import { Counter } from './counter.ts';
import { plain } from './plain.ts';
import type { Shape } from './shape.js';

export const shape: Shape | undefined = undefined;
export const result: readonly number[] = [new Counter().increment(), plain()];
`,
    'counter.ts': LIBRARY,
    'plain.ts': 'export function plain(): number {\n  return 1;\n}\n',
    'shape.js': 'export {};\n',
    'shape.d.ts': 'export type Shape = { kind: string };\n',
  };

  it('should strip each module that it expanded in a tsdown build, and no other', async () => {
    const dir = await tree(STRIPPED);

    await buildWithTsdown(dir, ['main.ts'], { dts: true, plugins: [macros()] });

    expect(stripped()).toEqual(['counter.ts']);
  });

  it("should strip nothing in Vite's build, its dev server and its SSR transform", async () => {
    const dir = await tree(STRIPPED);

    await buildWithVite(dir, 'main.ts', [macros()]);

    const server = await createServer({
      root: dir,
      configFile: false,
      logLevel: 'silent',
      plugins: [macros()],
      server: { middlewareMode: true },
    });

    try {
      await server.environments.client.transformRequest('/counter.ts');
      await server.environments.ssr.transformRequest('/counter.ts');
    } finally {
      await server.close();
    }

    expect(stripped()).toEqual([]);
  });

  it("should give what rolldown's own strip gives, under the build's tsconfig", async () => {
    const tsconfig = (options: object) =>
      JSON.stringify({ compilerOptions: { strict: true, ...options } });
    const files: Tree = {
      'helper.ts': 'export class Helper {}\n',
      'private.ts': `${BIND}
import { Helper } from './helper.ts';

export class Holder {
  helper: Helper;

  @bind #read(): number {
    return 1;
  }

  reader(): () => number {
    return this.#read;
  }
}
`,
      'define.json': tsconfig({
        useDefineForClassFields: true,
        verbatimModuleSyntax: false,
      }),
      'assign.json': tsconfig({
        useDefineForClassFields: false,
        verbatimModuleSyntax: true,
      }),
    };
    const outputs = await Promise.all(
      ['define.json', 'assign.json'].flatMap((name) =>
        [macros(), macros().slice(0, 1)].map(async (plugins) => {
          const dir = await tree(files);
          const read = await buildWithTsdown(dir, ['private.ts'], {
            dts: false,
            tsconfig: join(dir, name),
            plugins,
          });

          return await read('private.js');
        }),
      ),
    );

    expect([outputs[0] === outputs[1], outputs[2] === outputs[3]]).toEqual([
      true,
      true,
    ]);
    expect(outputs[0]).not.toBe(outputs[2]);
  });

  it("should read a relative tsconfig from the build's cwd, as rolldown does", async () => {
    const dir = await tree({
      'holder.ts': `${BIND}

export class Holder {
  helper: number;

  @bind #read(): number {
    return 1;
  }
}
`,
      'assign.json': JSON.stringify({
        compilerOptions: { useDefineForClassFields: false },
      }),
    });
    const outputs = await Promise.all(
      [macros(), macros().slice(0, 1)].map(async (plugins) => {
        const build = await rolldown({
          cwd: dir,
          input: 'holder.ts',
          tsconfig: 'assign.json',
          plugins,
          logLevel: 'silent',
        });
        const { output } = await build.generate({ format: 'esm' });

        return output[0].code;
      }),
    );

    expect([outputs[0] === outputs[1], outputs[0]!.includes('helper')]).toEqual(
      [true, false],
    );
  });

  it('should keep a map from the built class to its source', async () => {
    const dir = await tree({ 'counter.ts': LIBRARY });

    await buildWithTsdown(dir, ['counter.ts'], {
      dts: false,
      sourcemap: true,
      plugins: [macros()],
    });

    const code = await readFile(join(dir, 'out/counter.js'), 'utf8');
    const map = new TraceMap(
      JSON.parse(
        await readFile(join(dir, 'out/counter.js.map'), 'utf8'),
      ) as never,
    );
    const place = (text: string, source: string) => {
      const lines = source.slice(0, source.indexOf(text)).split('\n');

      return [lines.length, lines.at(-1)!.length];
    };
    // The template literal is one token, which its backtick starts.
    const [line, column] = place('`count is', code);
    const found = originalPositionFor(map, { line: line!, column: column! });

    expect([found.line, found.column]).toEqual(place('`count is', LIBRARY));
  });
});

/** `nameOf(x)` gives `'x'`, a call macro of the tree's own project. */
function nameOfMacro(prefix = ''): Tree {
  return {
    'name-of.ts':
      "export function nameOf(value: unknown): string {\n  throw new Error('nameOf runs only through @ydinjs/macros');\n}\n",
    'name-of.macro.ts': `export const nameOf = {
  call(context) {
    const [argument] = context.arguments;
    context.replace(\`'${prefix}\${context.source.slice(argument.start, argument.end)}'\`);
  },
};
`,
  };
}

/** A module with a call macro and a decorator macro. */
const LABELS = `${BIND}
import { nameOf } from './name-of.ts';

const value = 1;
export const label: string = nameOf(value);

export class Labeled {
  name: string = 'labeled';

  @bind
  read(): string {
    return this.name;
  }
}

const { read } = new Labeled();
export const result: readonly string[] = [label, read(), String(value)];
`;

describe('a call macro of the own project, beside a decorator macro', () => {
  it("should expand in Vite's application build, and run", async () => {
    const dir = await tree({ ...nameOfMacro(), 'labels.ts': LABELS });
    const code = await buildWithVite(dir, 'labels.ts', [macros()], {
      build: { rolldownOptions: { input: join(dir, 'labels.ts') } },
    });

    expect([
      code.includes('nameOf('),
      (await run<{ result: readonly string[] }>(code)).result,
    ]).toEqual([false, ['value', 'labeled', '1']]);
  });

  it("should be served by Vite's dev server, and served again after the call macro's module changes", async () => {
    const dir = await tree({ ...nameOfMacro(), 'labels.ts': LABELS });
    const server = await createServer({
      root: dir,
      configFile: false,
      logLevel: 'silent',
      plugins: [macros()],
      server: { middlewareMode: true },
    });

    try {
      const served = async () =>
        (await server.transformRequest('/labels.ts'))?.code ?? '';
      const before = await served();

      await writeFile(
        join(dir, 'name-of.macro.ts'),
        nameOfMacro('changed ')['name-of.macro.ts'] as string,
      );

      // Vite's transform writes a string in double quotes.
      await expect.poll(served, { timeout: 5000 }).toContain('"changed value"');
      expect([before.includes('"value"'), before.includes('nameOf(')]).toEqual([
        true,
        false,
      ]);
    } finally {
      await server.close();
    }
  });

  it('should give a tsdown library that calls no declaration and runs, with the declarations of the source', async () => {
    const dir = await tree({ ...nameOfMacro(), 'labels.ts': LABELS });
    const read = await buildWithTsdown(dir, ['labels.ts'], {
      dts: true,
      plugins: [macros()],
    });
    const code = await read('labels.js');
    const { result } = await load<{ result: readonly string[] }>(
      join(dir, 'out/labels.js'),
    );
    const plain = await tree({
      ...nameOfMacro(),
      'labels.ts': LABELS.replace(BIND, '')
        .replace("import { nameOf } from './name-of.ts';\n", '')
        .replace('nameOf(value)', "'value'")
        .replace(/@bind\s+/u, ''),
    });
    const readPlain = await buildWithTsdown(plain, ['labels.ts'], {
      dts: true,
      plugins: [macros()],
    });

    expect([code.includes('nameOf'), code.includes('name-of'), result]).toEqual(
      [false, false, ['value', 'labeled', '1']],
    );
    await expect(read('labels.d.ts')).resolves.toBe(
      await readPlain('labels.d.ts'),
    );
    await expect(read('labels.d.ts')).resolves.toContain(
      'declare const label: string;',
    );
  });

  it('should strip, in a tsdown build, a module that only a call macro expanded, and no module that the plugin left', async () => {
    const dir = await tree({
      ...nameOfMacro(),
      'main.ts': `import { label } from './label.ts';
import { plain } from './plain.ts';

export const result: readonly string[] = [label, plain()];
`,
      'label.ts': `import { nameOf } from './name-of.ts';

const value: number = 1;
export const label: string = nameOf(value);
`,
      'plain.ts': 'export function plain(): string {\n  return "plain";\n}\n',
    });

    await buildWithTsdown(dir, ['main.ts'], { dts: true, plugins: [macros()] });

    expect(stripped()).toEqual(['label.ts']);
  });
});

/** A trait whose methods call `nameOf` and `stamped`, and its consumer. */
const CALLING_TRAITS: Tree = {
  ...nameOfMacro(),
  'stamped.ts':
    "export function stamped(): string {\n  throw new Error('stamped runs only through @ydinjs/macros');\n}\n",
  'stamped.macro.ts': `export const stamped = {
  call(context) {
    const stamp = context.addImport('./stamp.ts', 'stamp');
    context.replace(\`\${stamp}('stamped')\`);
  },
};
`,
  'stamp.ts':
    "export function stamp(value: string): string {\n  return '[' + value + ']';\n}\n",
  'named.ts': `import { AnyElement } from '@ydinjs/core/traits/attribute-traits.js';
import { trait } from '@ydinjs/core/traits/composition.js';
import { nameOf } from './name-of.ts';
import { stamped } from './stamped.ts';

@trait
export class Named extends AnyElement {
  label(): string {
    return nameOf(component);
  }

  stamp(): string {
    return stamped();
  }
}
`,
  'named-consumer.ts': `import { compose, type Composed } from '@ydinjs/core/traits/composition.js';
import { Base } from './base.ts';
import type { Named } from './named.ts';

const B: Composed<typeof Base, [typeof Named]> = compose(Base);
class C extends B {}
export const result: readonly string[] = [new C().label(), new C().stamp()];
`,
  'refusing.ts': 'export function refusing(): void {}\n',
  'refusing.macro.ts': `export const refusing = {
  call(context) {
    context.error(context.call, 'own-refusal', 'refused');
  },
};
`,
  'refused.ts': `import { AnyElement } from '@ydinjs/core/traits/attribute-traits.js';
import { trait } from '@ydinjs/core/traits/composition.js';
import { refusing } from './refusing.ts';

@trait
export class Refused extends AnyElement {
  run(): void {
    refusing();
  }
}
`,
  'refused-consumer.ts': `import { compose, type Composed } from '@ydinjs/core/traits/composition.js';
import { Base } from './base.ts';
import type { Refused } from './refused.ts';

const B: Composed<typeof Base, [typeof Refused]> = compose(Base);
class C extends B {}
export const result: readonly string[] = [String(new C())];
`,
};

/** `file:line:column`, each from 1, of the first `text` in a file of `tree`. */
function placeIn(
  path: Join,
  dir: string,
  tree: Tree,
  file: string,
  text: string,
): string {
  const lines = (tree[file] as string)
    .slice(0, (tree[file] as string).indexOf(text))
    .split('\n');

  return `${path(dir, file)}:${lines.length}:${lines.at(-1)!.length + 1}`;
}

describe.each(Object.entries(BUNDLERS))(
  'the flattener reads a trait with its call macros expanded, with %s',
  (host, bundle) => {
    describe.each(Object.entries(ORDERS))('%s', (__, plugins) => {
      it('should copy the expansion, and link the import that a macro adds, and run', async () => {
        const dir = await tree({ ...TRAITS, ...CALLING_TRAITS });

        await expect(
          bundle(dir, 'named-consumer.ts', plugins()),
        ).resolves.toEqual(['component', '[stamped]']);
      });

      it("should fail with a call macro's diagnostic at the trait's file, line and column", async () => {
        const files = { ...TRAITS, ...CALLING_TRAITS };
        const dir = await tree(files);

        await expect(
          failure(bundle(dir, 'refused-consumer.ts', plugins())),
        ).resolves.toContain(
          `[own-refusal] refused, at ${placeIn(JOINS[host]!, dir, files, 'refused.ts', 'refusing()')}`,
        );
      });
    });
  },
);

/**
 * A module that two fixtures import only types from. It calls a binding of a
 * dependency under `node_modules` that nothing else imports, so the expansion
 * would look the call up through the host's resolver.
 */
const DECLARED: Tree = {
  'node_modules/only-declared/package.json': JSON.stringify({
    name: 'only-declared',
    type: 'module',
    exports: './index.js',
  }),
  'node_modules/only-declared/index.js':
    'export function helper() {\n  return 1;\n}\n',
  'declared.ts': `import { helper } from 'only-declared';
import type { Greeter } from './greeter.ts';

export type Shape = Readonly<{ value: string }>;
export type Greeters = [typeof Greeter];
export const value: number = helper();
`,
  'alias-consumer.ts': `import { compose, type Composed } from '@ydinjs/core/traits/composition.js';
import { Base } from './base.ts';
import type { Greeters } from './declared.ts';

const B: Composed<typeof Base, Greeters> = compose(Base);
class C extends B {}
export const result: readonly string[] = [new C().greet('alias')];
`,
};

/** A plugin that records each importer that asks the host for `specifier`. */
function resolutionSpy(specifier: string): Readonly<{
  plugin: PluginOption;
  importers: Array<string | undefined>;
}> {
  const importers: Array<string | undefined> = [];

  return {
    plugin: {
      name: 'resolution-spy',
      enforce: 'pre',
      resolveId(source, importer) {
        if (source === specifier) {
          importers.push(importer);
        }

        return null;
      },
    },
    importers,
  };
}

describe.each(Object.entries(BUNDLERS))(
  'the flattener reads a module that it reads only for what it declares as written, with %s',
  (_, bundle) => {
    describe.each(Object.entries(ORDERS))('%s', (__, plugins) => {
      it('should ask the host to resolve nothing for a module that a tuple alias names', async () => {
        const dir = await tree({ ...TRAITS, ...DECLARED });
        const spy = resolutionSpy('only-declared');

        await expect(
          bundle(dir, 'alias-consumer.ts', [spy.plugin, ...plugins()]).then(
            (values) => [values, spy.importers] as const,
          ),
        ).resolves.toEqual([['hello alias'], []]);
      });
    });
  },
);

describe("the flattener on Vite's dev server, for a module that it reads only for what it declares", () => {
  it('should leave the optimizer no new dependency after alias-consumer.ts is served', async () => {
    const dir = await tree({ ...TRAITS, ...DECLARED });
    const server = await createServer({
      root: dir,
      configFile: false,
      logLevel: 'silent',
      plugins: [macros(), viteTraitsPlugin()],
      server: { middlewareMode: true },
    });

    try {
      await server.transformRequest('/alias-consumer.ts');
      const optimizer = server.environments.client.depsOptimizer!;

      expect(Object.keys(optimizer.metadata.discovered)).toEqual([]);
    } finally {
      await server.close();
    }
  });
});

/** A trait whose refused members come after macros' expansions and accessors. */
const REFUSED: Tree = {
  ...nameOfMacro(),
  // Its expansion has more lines than its call.
  'long.ts':
    "export function long(): number {\n  throw new Error('long runs only through @ydinjs/macros');\n}\n",
  'long.macro.ts': `export const long = {
  call(context) {
    context.replace('[\\n1,\\n2,\\n].length');
  },
};
`,
  // Its expansion has code that a trait can't hold.
  'inherited.ts':
    "export function inherited(): string {\n  throw new Error('inherited runs only through @ydinjs/macros');\n}\n",
  'inherited.macro.ts': `export const inherited = {
  call(context) {
    context.replace('[\\n1,\\nsuper.toString(),\\n].join()');
  },
};
`,
  'base.ts': TRAITS['base.ts']!,
};

/** The trait's module, with `members` after the lines that expand. */
const refusedTrait = (
  members: string,
): string => `import { Str } from '@ydinjs/core/attribute.js';
import { AnyElement, attribute } from '@ydinjs/core/traits/attribute-traits.js';
import { trait } from '@ydinjs/core/traits/composition.js';
import { inherited } from './inherited.ts';
import { long } from './long.ts';
import { nameOf } from './name-of.ts';

@trait
export class Refused extends AnyElement {
  @attribute(Str) accessor first!: string | null;
  size(): number { return long(); }
  ${members}
}
`;

describe.each(Object.entries(BUNDLERS))(
  "the flattener's diagnostic in a module whose macros it expanded, with %s",
  (host, bundle) => {
    describe.each(Object.entries(ORDERS))('%s', (__, plugins) => {
      it.each([
        ['on a line of its own', 'static {}'],
        [
          'on the line of an accessor and of two macro calls',
          '@attribute(Str) accessor second!: string | null; name(): string { return nameOf(long); } count(): number { return long(); } static {}',
        ],
        [
          "in a macro's expansion, at the call",
          'name(): string { return nameOf(long); } text(): string { return inherited(); }',
          'inherited();',
        ],
        [
          "of an @attribute that its lowering refuses, on a macro call's line",
          'count(): number { return long(); } @attribute(Str) accessor made: string | null = null;',
          '@attribute(Str) accessor made',
        ],
      ])(
        'should be at the place in the file as written, %s',
        async (___, members, at = 'static {}') => {
          const files: Tree = {
            ...REFUSED,
            'refused.ts': refusedTrait(members),
            'refused-consumer.ts': CALLING_TRAITS['refused-consumer.ts']!,
          };
          const dir = await tree(files);

          await expect(
            failure(bundle(dir, 'refused-consumer.ts', plugins())),
          ).resolves.toContain(
            `, at ${placeIn(JOINS[host]!, dir, files, 'refused.ts', at)}`,
          );
        },
      );
    });
  },
);

describe.each(Object.entries(BUNDLERS))(
  "the flattener's diagnostic in a module that it reads as written, with %s",
  (host, bundle) => {
    it.each(Object.entries(ORDERS))(
      'should be at the place in the file, %s',
      async (__, plugins) => {
        const files: Tree = {
          ...REFUSED,
          'greeter.ts': TRAITS['greeter.ts']!,
          'declared.ts': `import type { Greeter } from './greeter.ts';
${refusedTrait('count(): number { return long(); } accessor plain!: string | null;')}
export type Greeters = [typeof Greeter];
`,
          'alias-consumer.ts': DECLARED['alias-consumer.ts']!,
        };
        const dir = await tree(files);

        await expect(
          failure(bundle(dir, 'alias-consumer.ts', plugins())),
        ).resolves.toContain(
          `, at ${placeIn(JOINS[host]!, dir, files, 'declared.ts', 'accessor plain')}`,
        );
      },
    );
  },
);

/** A base with `member` after a macro's expansion and on an accessor's line. */
const baseTree = (member: string): Tree => ({
  ...REFUSED,
  'named.ts': `import { AnyElement } from '@ydinjs/core/traits/attribute-traits.js';
import { trait } from '@ydinjs/core/traits/composition.js';

@trait
export class Named extends AnyElement {
  static readonly names: readonly string[] = ['a'];
}
`,
  'base.ts': `import { Str } from '@ydinjs/core/attribute.js';
import { AnyElement, attribute } from '@ydinjs/core/traits/attribute-traits.js';
import { trait } from '@ydinjs/core/traits/composition.js';
import { long } from './long.ts';

export const size: number = long();
@trait
export class Open extends AnyElement {
  @attribute(Str) accessor open!: string | null;
  @attribute(Str) accessor label!: string | null; } export class Base { count(): number { return long(); } ${member}
}
`,
  'base-consumer.ts': `import { compose, type Composed } from '@ydinjs/core/traits/composition.js';
import { Base } from './base.ts';
import type { Named } from './named.ts';

const B: Composed<typeof Base, [typeof Named]> = compose(Base);
class C extends B {}
export const result: readonly string[] = [String(new C())];
`,
});

/** A base's static that the flattener refuses, and what the message says. */
const REFUSED_STATICS = [
  [
    'type',
    "static readonly names: readonly ['a'] = ['a'];",
    "is declared as a tuple, which doesn't merge",
  ],
  [
    'value',
    'static readonly names = new Map();',
    "has a value whose kind can't be read",
  ],
] as const;

describe.each(Object.entries(BUNDLERS))(
  "the flattener's error about the kind of a base's static, in a module whose macros it expanded, with %s (#942)",
  (host, bundle) => {
    describe.each(Object.entries(ORDERS))('%s', (__, plugins) => {
      it.each(REFUSED_STATICS)(
        'should name the place in the file as written, for a refused %s',
        async (___, member, detail) => {
          const files = baseTree(member);
          const dir = await tree(files);

          await expect(
            failure(bundle(dir, 'base-consumer.ts', plugins())),
          ).resolves.toContain(
            `Base.names ${detail}, at ${placeIn(JOINS[host]!, dir, files, 'base.ts', member)}`,
          );
        },
      );
    });
  },
);

/** The base in the component's module with `member`, by what comes before it. */
const OWN_BASES: ReadonlyArray<readonly [string, (member: string) => string]> =
  [
    [
      'accessors and macro calls',
      (member) =>
        (baseTree(member)['base.ts'] as string).replace(
          'export class Base',
          'class Base',
        ),
    ],
    [
      'a macro call alone',
      (member) =>
        `import { long } from './long.ts';\n\nclass Base { count(): number { return long(); } ${member} }\n`,
    ],
  ];

/** A component with its `base` in its module. */
const ownBaseTree = (base: string): Tree => {
  const files = baseTree('');

  return {
    ...files,
    'own-consumer.ts': `import { compose, type Composed } from '@ydinjs/core/traits/composition.js';
import type { Named } from './named.ts';
${base}
const B: Composed<typeof Base, [typeof Named]> = compose(Base);
class C extends B {}
export const result: readonly string[] = [String(new C())];
`,
  };
};

/** The place of `text` in the component's module, as a host states it. */
function ownPlace(
  tree: Tree,
  text: string,
): Readonly<{ line: number; column: number; frame: string }> {
  const code = tree['own-consumer.ts'] as string;
  const before = code.slice(0, code.indexOf(text)).split('\n');
  const line = before.length;
  const column = before.at(-1)!.length;

  return {
    line,
    column,
    frame: `${line} | ${code.split('\n')[line - 1]}\n${' '.repeat(String(line).length)} | ${' '.repeat(column)}^`,
  };
}

/** The code from the mark of a host's code `frame` to the end of its line. */
function marked(frame: string): string {
  const rows = frame.split('\n');
  const mark = rows.findIndex((row) => /^ *\|\s*\^$/u.test(row));

  return rows[mark - 1]!.slice(rows[mark]!.indexOf('^'));
}

describe.each(Object.entries(ORDERS))(
  "the flattener's error about the kind of a base's static in the component's module, %s (#942)",
  (_, plugins) => {
    describe.each(OWN_BASES)('after %s', (_before, base) => {
      describe.each(Object.entries(BUNDLERS))('with %s', (host, bundle) => {
        it.each(REFUSED_STATICS)(
          'should print the line in the file as written, for a refused %s',
          async (___, member, detail) => {
            const files = ownBaseTree(base(member));
            const dir = await tree(files);
            const { line, column, frame } = ownPlace(files, member);
            const message = await failure(
              bundle(dir, 'own-consumer.ts', plugins()),
            );

            expect(message).toContain(
              `${JOINS[host]!(dir, 'own-consumer.ts')}:${line}:${column}\n`,
            );
            expect(message).toContain(`Base.names ${detail}\n`);
            expect(message).toContain(frame);
          },
        );
      });

      it.each(REFUSED_STATICS)(
        "should have the line in the file as written on Vite's dev server, for a refused %s",
        async (__, member, detail) => {
          const files = ownBaseTree(base(member));
          const dir = await tree(files);
          const { line, column } = ownPlace(files, member);
          const server = await createServer({
            root: dir,
            configFile: false,
            logLevel: 'silent',
            plugins: plugins(),
            server: { middlewareMode: true },
          });

          try {
            const error: unknown = await server
              .transformRequest('/own-consumer.ts')
              .then(
                () => null,
                (caught: unknown) => caught,
              );

            expect(error).toMatchObject({
              message: `trait-flattener (static-kind): Base.names ${detail}`,
              loc: { file: viteJoin(dir, 'own-consumer.ts'), line, column },
            });
            expect(
              marked((error as Readonly<{ frame: string }>).frame).startsWith(
                member,
              ),
            ).toBe(true);
          } finally {
            await server.close();
          }
        },
      );
    });
  },
);

describe("the flattener's error about the kind of a base's static on Vite's dev server, in a module whose macros it expanded (#942)", () => {
  it.each(REFUSED_STATICS)(
    "should name the place in the file as written, with no position in the component's module, for a refused %s",
    async (_, member, detail) => {
      const files = baseTree(member);
      const dir = await tree(files);
      const server = await createServer({
        root: dir,
        configFile: false,
        logLevel: 'silent',
        plugins: [macros(), viteTraitsPlugin()],
        server: { middlewareMode: true },
      });

      try {
        const error: unknown = await server
          .transformRequest('/base-consumer.ts')
          .then(
            () => null,
            (caught: unknown) => caught,
          );
        const { message, pos, loc } = error as Readonly<{
          message: string;
          pos?: unknown;
          loc?: unknown;
        }>;

        expect([message, pos, loc]).toEqual([
          `trait-flattener (static-kind): Base.names ${detail}, at ${placeIn(viteJoin, dir, files, 'base.ts', member)}`,
          undefined,
          undefined,
        ]);
      } finally {
        await server.close();
      }
    },
  );
});

describe("the flattener on Vite's dev server", () => {
  it("should serve the component a new expansion of a trait's call after the call macro's module changes", async () => {
    const dir = await tree({ ...TRAITS, ...CALLING_TRAITS });
    const server = await createServer({
      root: dir,
      configFile: false,
      logLevel: 'silent',
      plugins: [macros(), viteTraitsPlugin()],
      server: { middlewareMode: true },
    });

    try {
      const served = async () =>
        (await server.transformRequest('/named-consumer.ts'))?.code ?? '';
      const before = await served();

      await writeFile(
        join(dir, 'name-of.macro.ts'),
        nameOfMacro('changed ')['name-of.macro.ts'] as string,
      );

      await expect
        .poll(served, { timeout: 5000 })
        .toContain('"changed component"');
      expect(before).toContain('"component"');
    } finally {
      await server.close();
    }
  });
});

describe('@ydinjs/vite-traits-plugin', () => {
  const FLATTENER = join(PACKAGE, '../vite-traits-plugin');

  it('should list no @ydinjs/macros in its manifest, and import nothing of it in its built files', async () => {
    const manifest = await readFile(join(FLATTENER, 'package.json'), 'utf8');
    const built = await Promise.all(
      (await readdir(FLATTENER))
        .filter((name) => name.endsWith('.js'))
        .map((name) => readFile(join(FLATTENER, name), 'utf8')),
    );

    expect([
      manifest.includes('@ydinjs/macros'),
      built.length > 0,
      built.some((code) =>
        /\b(?:from|import)\s*\(?\s*['"]@ydinjs\/macros/u.test(code),
      ),
    ]).toEqual([false, true, false]);
  });
});
