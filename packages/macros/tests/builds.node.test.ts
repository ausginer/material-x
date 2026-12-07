import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { originalPositionFor, TraceMap } from '@jridgewell/trace-mapping';
import { viteTraitsPlugin } from '@ydinjs/vite-traits-plugin';
import { rolldown } from 'rolldown';
import { transformSync } from 'rolldown/utils';
import { createServer, type PluginOption } from 'vite';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { macros } from '../src/vite.ts';
import {
  buildWithTsdown,
  buildWithVite,
  failure,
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
  return strips.mock.calls.map(([id]) => id.split('/').at(-1)!).sort();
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

      it.each(['public', 'private'])(
        'should refuse @bind on a %s method of a trait that the flattener reads from source',
        async (kind) => {
          const dir = await tree(TRAITS);

          await expect(
            failure(bundle(dir, `bound-${kind}-consumer.ts`, plugins())),
          ).resolves.toMatch(/trait-member.*a member has a decorator/su);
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
