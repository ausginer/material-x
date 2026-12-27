import { readFile, stat, writeFile } from 'node:fs/promises';
import { join, posix } from 'node:path';
import { pathToFileURL } from 'node:url';
import { decodedMappings, TraceMap } from '@jridgewell/trace-mapping';
import { parseSync } from 'oxc-parser';
import {
  createServer,
  type InlineConfig,
  type Plugin,
  type PluginOption,
} from 'vite';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { macros, type MacrosApi } from '../src/vite.ts';
import {
  buildWithTsdown,
  buildWithVite,
  failure,
  PACKAGE,
  removeTree,
  writeTree,
  type Tree,
} from './fixtures.ts';
import { at } from './support.ts';

vi.mock(import('oxc-parser'), async (importOriginal) => {
  const original = await importOriginal();

  return { ...original, parseSync: vi.fn(original.parseSync) };
});

// Each sibling check of the expansion, counted.
vi.mock(import('node:fs/promises'), async (importOriginal) => {
  const original = await importOriginal();
  // A mock keeps one signature of `stat`'s overloads.
  const counted = vi.fn(original.stat) as unknown as typeof original.stat;

  return { ...original, stat: counted };
});

const parses = vi.mocked(parseSync);
const stats = vi.mocked(stat);

let dirs: string[] = [];

beforeEach(() => {
  parses.mockClear();
  stats.mockClear();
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

/** A decorator's declaration, and its macro, which writes `origin`. */
function marker(path: string, origin: string, macroExtension = '.js'): Tree {
  const base = path.replace(/\.[jt]s$/u, '');

  return {
    [path]: 'export function mark() {}\n',
    [`${base}.macro${macroExtension}`]: `export const mark = {
  decorator(context) {
    context.insertAtBodyStart('\\n  origin = ${JSON.stringify(origin)};');
  },
};
`,
  };
}

/** A module that uses `@mark` from `specifier`. */
function user(specifier: string, use = 'mark', imported = '{ mark }'): string {
  return `import ${imported} from '${specifier}';
export class A {
  @${use} m() {}
}
`;
}

/** A package under `node_modules/<name>`, with `mark.js` and its macro. */
function dependency(dir: string, name: string): Tree {
  return {
    [`${dir}/package.json`]: JSON.stringify({ name, type: 'module' }),
    ...marker(`${dir}/mark.js`, name),
  };
}

type Handler = (
  this: unknown,
  code: string,
  id: string,
) => Promise<{ code: string } | null>;

/**
 * A plugin context as a host gives it, with a resolver that maps a specifier
 * to `resolved`, and the specifiers that it resolved.
 */
function hostContext(resolved: (specifier: string) => string | null) {
  const specifiers: string[] = [];
  const context = {
    resolve: (specifier: string) => {
      specifiers.push(specifier);
      const id = resolved(specifier);

      return Promise.resolve(id === null ? null : { id, external: false });
    },
    addWatchFile: () => undefined,
    error: (error: string | { message: string; pos: number }) => {
      throw typeof error === 'string'
        ? new Error(error)
        : Object.assign(new Error(error.message), { pos: error.pos });
    },
  };

  return { context, specifiers };
}

/**
 * The expansion's transform, called as a host would, with a resolver that
 * maps a specifier to `resolved`.
 */
function transform(
  resolved: (specifier: string) => string | null,
  specifiers: string[] = [],
): (
  code: string,
  id: string,
) => Promise<{ code: string; map?: string } | null> {
  const [expansion] = macros();
  const { handler } = expansion!.transform as { handler: Handler };
  const host = hostContext(resolved);

  return async (code, id) => {
    const result = await handler.call(host.context, code, id);

    specifiers.push(...host.specifiers.splice(0));

    return result;
  };
}

describe('a module with no macro', () => {
  it('should be left alone, unparsed, when it has no decorator and no static import', async () => {
    const run = transform(() => null);

    await expect(
      run(
        "/**\n * {@link A}\n * @param x - a mail@example.com address\n */\nexport const x = 1;\nexport const y = () => import('./y.ts');\nexport const z = import.meta.url;\n",
        '/p/a.ts',
      ),
    ).resolves.toBeNull();
    expect(parses).not.toHaveBeenCalled();
  });

  it('should be left alone when its decorators have no sibling or are local', async () => {
    const dir = await tree({ 'plain.ts': 'export function deco() {}\n' });
    const run = transform((specifier) => join(dir, specifier));

    await expect(
      Promise.all([
        run(user('./plain.ts', 'deco', '{ deco }'), join(dir, 'a.ts')),
        run(
          'function local() {}\nexport class A {\n  @local m() {}\n}\n',
          join(dir, 'b.ts'),
        ),
      ]),
    ).resolves.toEqual([null, null]);
  });
});

describe('the macro of a decorator', () => {
  it('should be found through an aliased and a namespace import', async () => {
    const dir = await tree({
      ...marker('mark.ts', 'own', '.ts'),
      'main.ts': `import { mark as m } from './mark.ts';
import * as marks from './mark.ts';
export class A {
  @m first() {}
}
export class B {
  @marks.mark second() {}
}
`,
    });
    const code = await buildWithVite(dir, 'main.ts', [macros()]);

    expect(code.match(/origin = "own"/gu)).toHaveLength(2);
  });

  it('should be the .macro.js sibling of a JavaScript file', async () => {
    const dir = await tree({
      ...marker('mark.js', 'javascript'),
      'main.ts': user('./mark.js'),
    });

    await expect(buildWithVite(dir, 'main.ts', [macros()])).resolves.toContain(
      'origin = "javascript"',
    );
  });

  it('should be macro-missing at the decorator when the sibling lacks the name', async () => {
    const dir = await tree({
      'mark.ts': 'export function mark() {}\n',
      'mark.macro.ts': 'export const other = {};\n',
    });
    const source = user('./mark.ts');
    const run = transform((specifier) => join(dir, specifier));

    await expect(run(source, join(dir, 'main.ts'))).rejects.toMatchObject({
      message: expect.stringContaining('[macro-missing]') as string,
      pos: at(source, '@mark'),
    });
  });

  it('should be macro-unresolved at the decorator when its import resolves to nothing', async () => {
    const dir = await tree({ 'main.ts': '' });
    const source = user('not-a-package');
    const run = transform(() => null);

    await expect(run(source, join(dir, 'main.ts'))).rejects.toMatchObject({
      message: expect.stringContaining('[macro-unresolved]') as string,
      pos: at(source, '@mark'),
    });
  });

  it('should resolve an external import with the import condition in a tsdown build', async () => {
    const dir = await tree({
      'node_modules/conditional/package.json': JSON.stringify({
        name: 'conditional',
        type: 'module',
        exports: { '.': { import: './esm.js', require: './cjs.js' } },
      }),
      ...marker('node_modules/conditional/esm.js', 'import'),
      ...marker('node_modules/conditional/cjs.js', 'require'),
      'main.ts': user('conditional'),
    });
    const read = await buildWithTsdown(dir, ['main.ts'], {
      dts: false,
      plugins: [macros({ allow: ['conditional'] })],
      deps: { neverBundle: ['conditional'] },
    });

    await expect(read('main.js')).resolves.toContain('origin = "import"');
  });
});

describe('where a macro may come from', () => {
  it('should allow a relative import of the own project', async () => {
    const dir = await tree({
      ...marker('mark.ts', 'own', '.ts'),
      'main.ts': user('./mark.ts'),
    });

    await expect(buildWithVite(dir, 'main.ts', [macros()])).resolves.toContain(
      'origin = "own"',
    );
  });

  it('should allow a workspace package that node_modules links to', async () => {
    const dir = await tree({
      ...dependency('workspace', 'workspace'),
      'node_modules/workspace': { link: '../workspace' },
      'main.ts': user('workspace/mark.js'),
    });

    await expect(buildWithVite(dir, 'main.ts', [macros()])).resolves.toContain(
      'origin = "workspace"',
    );
  });

  it('should refuse a package under node_modules until allow names it', async () => {
    const dir = await tree({
      ...dependency('node_modules/dependency', 'dependency'),
      'main.ts': user('dependency/mark.js'),
    });

    await expect(
      failure(buildWithVite(dir, 'main.ts', [macros()])),
    ).resolves.toMatch(/\[macro-not-allowed\] macros of 'dependency'/u);
    await expect(
      buildWithVite(dir, 'main.ts', [macros({ allow: ['dependency'] })]),
    ).resolves.toContain('origin = "dependency"');
  });

  it('should refuse a package that a symlink into a store reaches', async () => {
    const dir = await tree({
      ...dependency('node_modules/.store/stored', 'stored'),
      'node_modules/stored': { link: '.store/stored' },
      'main.ts': user('stored/mark.js'),
    });

    await expect(
      failure(buildWithVite(dir, 'main.ts', [macros()])),
    ).resolves.toMatch(/\[macro-not-allowed\] macros of 'stored'/u);
  });

  it('should judge an alias by the file that it resolves to', async () => {
    const dir = await tree({
      ...marker('own/mark.ts', 'aliased', '.ts'),
      ...dependency('node_modules/dependency', 'dependency'),
      'main.ts': user('@own/mark.ts'),
      'other.ts': user('@dependency/mark.js'),
    });
    const alias = {
      resolve: {
        alias: {
          '@own': join(dir, 'own'),
          '@dependency': join(dir, 'node_modules/dependency'),
        },
      },
    };

    await expect(
      buildWithVite(dir, 'main.ts', [macros()], alias),
    ).resolves.toContain('origin = "aliased"');
    await expect(
      failure(buildWithVite(dir, 'other.ts', [macros()], alias)),
    ).resolves.toMatch(/\[macro-not-allowed\] macros of 'dependency'/u);
  });

  it('should find no macro for a virtual module', async () => {
    const run = transform(() => '\0virtual:mark');

    await expect(run(user('virtual:mark'), '/p/main.ts')).resolves.toBeNull();
  });

  it("should allow @ydinjs/macros's own macros from node_modules with allow empty", async () => {
    const own = 'node_modules/@ydinjs/macros';
    const dir = await tree({
      [`${own}/package.json`]: { copy: join(PACKAGE, 'package.json') },
      [`${own}/bind.js`]: { copy: join(PACKAGE, 'bind.js') },
      [`${own}/bind.d.ts`]: { copy: join(PACKAGE, 'bind.d.ts') },
      [`${own}/bind.macro.js`]: { copy: join(PACKAGE, 'bind.macro.js') },
      ...dependency('node_modules/dependency', 'dependency'),
      'main.ts': `import { bind } from '@ydinjs/macros/bind.js';
export class A {
  @bind m() {}
}
`,
      'other.ts': user('dependency/mark.js'),
    });

    await expect(buildWithVite(dir, 'main.ts', [macros()])).resolves.toContain(
      'm = this.m.bind(this);',
    );
    await expect(
      failure(buildWithVite(dir, 'other.ts', [macros()])),
    ).resolves.toContain('[macro-not-allowed]');
  });
});

describe('Vite', () => {
  it('should expand in an application build', async () => {
    const dir = await tree({
      ...marker('mark.ts', 'own', '.ts'),
      'main.ts': `${user('./mark.ts')}console.log(new A());\n`,
    });

    await expect(
      buildWithVite(dir, 'main.ts', [macros()], {
        build: { lib: false, rolldownOptions: { input: join(dir, 'main.ts') } },
      }),
    ).resolves.toContain('origin = "own"');
  });

  it('should serve the expansion, and a new one after its macro module changes', async () => {
    const dir = await tree({
      ...marker('mark.ts', 'first', '.ts'),
      'main.ts': user('./mark.ts'),
    });
    const server = await createServer({
      root: dir,
      configFile: false,
      logLevel: 'silent',
      plugins: [macros()],
      server: { middlewareMode: true },
    });

    try {
      const served = async () =>
        (await server.transformRequest('/main.ts'))?.code ?? '';
      const before = await served();

      await writeFile(
        join(dir, 'mark.macro.ts'),
        marker('mark.ts', 'second', '.ts')['mark.macro.ts'] as string,
      );

      await expect
        .poll(served, { timeout: 5000 })
        .toContain('origin = "second"');
      expect(before).toContain('origin = "first"');
    } finally {
      await server.close();
    }
  });
});

describe("the dev server's dependency optimizer", () => {
  /** `@ydinjs/macros` under the tree's `node_modules`, from the package's build. */
  const ownPackage = (): Tree => {
    const own = 'node_modules/@ydinjs/macros';

    return {
      [`${own}/package.json`]: { copy: join(PACKAGE, 'package.json') },
      [`${own}/bind.js`]: { copy: join(PACKAGE, 'bind.js') },
      [`${own}/bind.d.ts`]: { copy: join(PACKAGE, 'bind.d.ts') },
      [`${own}/bind.macro.js`]: { copy: join(PACKAGE, 'bind.macro.js') },
    };
  };

  /**
   * Module `entry` as Vite's dev server serves it, in middleware mode, with
   * its dependency optimizer as `config` leaves it.
   */
  const serve = async (
    dir: string,
    entry: string,
    plugins: PluginOption[],
    config: InlineConfig = {},
  ) => {
    const server = await createServer({
      root: dir,
      configFile: false,
      logLevel: 'silent',
      plugins,
      server: { middlewareMode: true },
      ...config,
    });

    try {
      return (await server.transformRequest(`/${entry}`))?.code ?? '';
    } finally {
      await server.close();
    }
  };

  /**
   * Serves module `entry` once, and waits until the optimizer's cache on disk
   * holds `ids` among its optimized entries, for a later server to restore.
   */
  const writeCache = async (
    dir: string,
    entry: string,
    ids: readonly string[],
    plugins: PluginOption[],
    config: InlineConfig = {},
  ) => {
    const server = await createServer({
      root: dir,
      configFile: false,
      logLevel: 'silent',
      plugins,
      server: { middlewareMode: true },
      ...config,
    });

    try {
      await server.transformRequest(`/${entry}`);
      const metadata = join(server.config.cacheDir, 'deps/_metadata.json');

      await expect
        .poll(
          async () => {
            try {
              const { optimized } = JSON.parse(
                await readFile(metadata, 'utf8'),
              ) as { optimized: Record<string, unknown> };

              return ids.every((id) => id in optimized);
            } catch {
              return false;
            }
          },
          { timeout: 10_000 },
        )
        .toBe(true);
    } finally {
      await server.close();
    }
  };

  it("should serve the expansion of an allowed dependency's decorator macro", async () => {
    const dir = await tree({
      ...dependency('node_modules/dependency', 'dependency'),
      'main.ts': user('dependency/mark.js'),
    });
    const code = await serve(dir, 'main.ts', [
      macros({ allow: ['dependency'] }),
    ]);

    expect([
      code.includes('origin = "dependency"'),
      code.includes('@mark'),
    ]).toEqual([true, false]);
  });

  it('should serve the expansion of @bind from @ydinjs/macros under node_modules with allow empty', async () => {
    const dir = await tree({
      ...ownPackage(),
      'main.ts': `import { bind } from '@ydinjs/macros/bind.js';
export class A {
  @bind m() {}
}
`,
    });
    const code = await serve(dir, 'main.ts', [macros()]);

    expect([
      code.includes('m = this.m.bind(this);'),
      code.includes('@bind'),
    ]).toEqual([true, false]);
  });

  it("should serve the replacement of an allowed dependency's call macro", async () => {
    const dir = await tree({
      ...callDependency('node_modules/dependency', 'dependency'),
      'main.ts':
        "import { mark } from 'dependency/tools.js';\nexport const a = mark();\n",
    });

    await expect(
      serve(dir, 'main.ts', [macros({ allow: ['dependency'] })]),
    ).resolves.toContain('export const a = "marked";');
  });

  it("should refuse a decorator macro of a dependency that allow doesn't name", async () => {
    const dir = await tree({
      ...dependency('node_modules/dependency', 'dependency'),
      'main.ts': user('dependency/mark.js'),
    });

    await expect(
      failure(serve(dir, 'main.ts', [macros({ allow: [] })])),
    ).resolves.toMatch(/\[macro-not-allowed\] macros of 'dependency'/u);
  });

  it("should refuse a call of a name that the macro module of a dependency that allow doesn't name exports", async () => {
    const dir = await tree({
      ...callDependency('node_modules/dependency', 'dependency'),
      'main.ts':
        "import { mark } from 'dependency/tools.js';\nexport const a = mark();\n",
    });

    await expect(
      failure(serve(dir, 'main.ts', [macros({ allow: [] })])),
    ).resolves.toMatch(/\[macro-not-allowed\] macros of 'dependency'/u);
  });

  it('should serve the expansion with the cache directory outside node_modules', async () => {
    const dir = await tree({
      ...dependency('node_modules/dependency', 'dependency'),
      'main.ts': user('dependency/mark.js'),
    });

    await expect(
      serve(dir, 'main.ts', [macros({ allow: ['dependency'] })], {
        cacheDir: join(dir, '.cache/vite'),
      }),
    ).resolves.toContain('origin = "dependency"');
  });

  it("should be macro-unresolved for a copy whose source the optimizer doesn't name", async () => {
    const dir = await tree({ 'main.ts': '' });
    const copy = join(dir, '.cache/vite/deps/dependency_mark__js.js');
    const context = {
      ...hostContext(() => copy).context,
      environment: {
        mode: 'dev',
        depsOptimizer: {
          isOptimizedDepFile: (id: string) => id === copy,
          metadata: {
            depInfoList: [
              {
                id: 'other',
                file: join(dir, '.cache/vite/deps/other.js'),
                src: join(dir, 'node_modules/other/index.js'),
              },
            ],
          },
        },
      },
    };
    const [expansion] = macros({ allow: ['dependency'] });
    const { api } = expansion as unknown as { api: MacrosApi };

    await expect(
      api.expand(
        context as never,
        user('dependency/mark.js'),
        join(dir, 'main.ts'),
      ),
    ).rejects.toThrow("[macro-unresolved] 'dependency/mark.js'");
  });

  it("should give the expansion to a dev server's plugin that calls the api with its own context", async () => {
    const dir = await tree({
      ...dependency('node_modules/dependency', 'dependency'),
      'main.ts': user('dependency/mark.js'),
    });
    const [expansion] = macros({ allow: ['dependency'] });
    const { api } = expansion as unknown as { api: MacrosApi };
    let expanded: string | undefined;
    const reader: Plugin = {
      name: 'reader',
      async transform(code, id) {
        if (id.endsWith('/main.ts')) {
          expanded = (await api.expand(this, code, id))?.code;
        }

        return null;
      },
    };

    await serve(dir, 'main.ts', [reader]);

    expect(expanded).toContain('origin = "dependency"');
  });

  it("should serve the expansion from a second server, whose optimizer restores the dependency's entry from its cache", async () => {
    const dir = await tree({
      ...dependency('node_modules/dependency', 'dependency'),
      'main.ts': user('dependency/mark.js'),
    });
    const plugins = () => [macros({ allow: ['dependency'] })];
    await writeCache(dir, 'main.ts', ['dependency/mark.js'], plugins());
    const server = await createServer({
      root: dir,
      configFile: false,
      logLevel: 'silent',
      plugins: plugins(),
      server: { middlewareMode: true },
    });

    try {
      const code = (await server.transformRequest('/main.ts'))?.code ?? '';
      const { optimized, discovered } =
        server.environments.client.depsOptimizer!.metadata;

      expect({
        expanded: code.includes('origin = "dependency"'),
        optimized: 'dependency/mark.js' in optimized,
        discovered: 'dependency/mark.js' in discovered,
      }).toEqual({ expanded: true, optimized: true, discovered: false });
    } finally {
      await server.close();
    }
  });

  it.each([
    ['the cache directory outside node_modules', '.cache/vite'],
    ['the default cache directory', undefined],
  ])(
    "should serve the optimizer's copy of a dependency as it bundled it, with %s",
    async (_, cache) => {
      // `lib`'s class carries `@dec` from `deco`, which `lib2` imports too and
      // the application doesn't, so the optimizer writes `deco` as a chunk
      // that the two copies share.
      const manifest = (name: string) =>
        JSON.stringify({ name, type: 'module', main: 'index.js' });
      const dir = await tree({
        'node_modules/deco/package.json': manifest('deco'),
        'node_modules/deco/index.js':
          'export function dec(value) { return value; }\n',
        'node_modules/lib/package.json': manifest('lib'),
        'node_modules/lib/index.js':
          "import { dec } from 'deco';\nexport class X {\n  @dec m() {}\n}\n",
        'node_modules/lib2/package.json': manifest('lib2'),
        'node_modules/lib2/index.js':
          "import { dec } from 'deco';\nexport const y = dec(1);\n",
        'main.ts':
          "import { X } from 'lib';\nimport { y } from 'lib2';\nexport { X, y };\n",
      });
      const config = cache ? { cacheDir: join(dir, cache) } : {};
      await writeCache(dir, 'main.ts', ['lib', 'lib2'], [macros()], config);
      const server = await createServer({
        root: dir,
        configFile: false,
        logLevel: 'silent',
        plugins: [macros()],
        server: { middlewareMode: true },
        ...config,
      });

      try {
        await server.transformRequest('/main.ts');
        const { file } =
          server.environments.client.depsOptimizer!.metadata.optimized['lib']!;
        // Vite's address of a file starts with `/@fs/` before a drive too.
        const url = posix.join('/@fs/', file);
        const code = (await server.transformRequest(url))?.code ?? '';

        // The copy on disk imports `dec` from the shared chunk.
        const copy = await readFile(file, 'utf8');

        expect({
          decorator: code.includes('@dec'),
          chunk: /from ["']\.\/deco-[^"']+\.js["']/u.test(copy),
        }).toEqual({ decorator: true, chunk: true });
      } finally {
        await server.close();
      }
    },
  );

  it("should leave the optimizer's include and exclude as they are without the plugin", async () => {
    const dir = await tree({
      ...dependency('node_modules/dependency', 'dependency'),
      'main.ts': user('dependency/mark.js'),
    });
    const optimizeDeps = async (plugins: PluginOption[]) => {
      const server = await createServer({
        root: dir,
        configFile: false,
        logLevel: 'silent',
        plugins,
        server: { middlewareMode: true },
      });

      try {
        const { include, exclude } = server.config.optimizeDeps;
        const client = server.config.environments['client']!.optimizeDeps;

        return [include, exclude, client.include, client.exclude];
      } finally {
        await server.close();
      }
    };

    await expect(
      optimizeDeps([macros({ allow: ['dependency'] })]),
    ).resolves.toEqual(await optimizeDeps([]));
  });
});

/** A call macro's module, which records that it ran. */
const CALL_MACROS = `(globalThis.macroModulesRun ??= []).push(import.meta.url);
export const mark = {
  call(context) {
    context.replace('"marked"');
  },
};
`;

/** The macro modules under `dir` that ran in this process. */
function ranIn(dir: string): string[] {
  const run = (globalThis as { macroModulesRun?: string[] }).macroModulesRun;

  return (run ?? []).filter((url) => url.startsWith(pathToFileURL(dir).href));
}

/**
 * A package whose `tools.js` exports `mark` and `helper`, and whose macro
 * module exports `mark` as a call macro, or does through `export * from`.
 */
function callDependency(dir: string, name: string, star = false): Tree {
  return {
    [`${dir}/package.json`]: JSON.stringify({ name, type: 'module' }),
    [`${dir}/tools.js`]:
      "export function mark() {}\nexport function helper() {\n  return 'helper ran';\n}\n",
    ...(star
      ? {
          [`${dir}/tools.macro.js`]: "export * from './more.js';\n",
          [`${dir}/more.js`]: CALL_MACROS,
        }
      : { [`${dir}/tools.macro.js`]: CALL_MACROS }),
  };
}

describe('the macro of a call', () => {
  it("should expand a call of the macro module's export with call, and be macro-missing at a call of one without", async () => {
    const dir = await tree({
      'tools.ts': 'export function mark() {}\nexport function plain() {}\n',
      'tools.macro.ts': `${CALL_MACROS}export const plain = { decorator() {} };\n`,
    });
    const run = transform((specifier) => join(dir, specifier));
    const missing =
      "import { plain } from './tools.ts';\nexport const a = plain();\n";

    await expect(
      run(
        "import { mark } from './tools.ts';\nexport const a = mark();\n",
        join(dir, 'a.ts'),
      ),
    ).resolves.toMatchObject({ code: 'export const a = "marked";\n' });
    await expect(run(missing, join(dir, 'b.ts'))).rejects.toMatchObject({
      message: expect.stringContaining('[macro-missing]') as string,
      pos: at(missing, 'plain()'),
    });
  });

  it("should leave a call of a name that the macro module doesn't export, and a call of an import with no macro module, with no diagnostic", async () => {
    const dir = await tree({
      'tools.ts': 'export function mark() {}\nexport function helper() {}\n',
      'tools.macro.ts': CALL_MACROS,
      'plain.ts': 'export function plain() {}\n',
    });
    const run = transform((specifier) => join(dir, specifier));

    await expect(
      run(
        "import { helper } from './tools.ts';\nimport { plain } from './plain.ts';\nexport const a = [helper(), plain()];\n",
        join(dir, 'a.ts'),
      ),
    ).resolves.toBeNull();
    expect(ranIn(dir)).toEqual([]);
  });
});

describe("a dependency's call macros", () => {
  const helper =
    "import { helper } from 'dependency/tools.js';\nexport const a = helper();\n";

  it("should build a call of a name that the macro module doesn't export, without running it, while allow doesn't name the package", async () => {
    const dir = await tree({
      ...callDependency('node_modules/dependency', 'dependency'),
      'main.ts': helper,
    });

    await expect(buildWithVite(dir, 'main.ts', [macros()])).resolves.toContain(
      'helper()',
    );
    expect(ranIn(dir)).toEqual([]);
  });

  it('should refuse a call of a name that the macro module exports, with the package, without running it', async () => {
    const dir = await tree({
      ...callDependency('node_modules/dependency', 'dependency'),
      'main.ts':
        "import { mark } from 'dependency/tools.js';\nexport const a = mark();\n",
    });

    await expect(
      failure(buildWithVite(dir, 'main.ts', [macros()])),
    ).resolves.toMatch(/\[macro-not-allowed\] macros of 'dependency'/u);
    expect(ranIn(dir)).toEqual([]);
  });

  it('should refuse any call of the package when its macro module has export * from', async () => {
    const dir = await tree({
      ...callDependency('node_modules/dependency', 'dependency', true),
      'main.ts': helper,
    });

    await expect(
      failure(buildWithVite(dir, 'main.ts', [macros()])),
    ).resolves.toMatch(/\[macro-not-allowed\] macros of 'dependency'/u);
    expect(ranIn(dir)).toEqual([]);
  });

  it("should build, once allowed, a call of a name that the macro module's export * from doesn't give as an ordinary call", async () => {
    const dir = await tree({
      ...callDependency('node_modules/dependency', 'dependency', true),
      'main.ts': `${helper}import { mark } from 'dependency/tools.js';\nexport const b = mark();\n`,
    });
    const code = await buildWithVite(dir, 'main.ts', [
      macros({ allow: ['dependency'] }),
    ]);

    expect([code.includes('helper()'), code.includes('"marked"')]).toEqual([
      true,
      true,
    ]);
  });
});

/** Each host's text of `main.ts` with the plugin. */
const HOSTS: Readonly<
  Record<string, (dir: string, plugins: PluginOption[]) => Promise<string>>
> = {
  "Vite's build": async (dir, plugins) =>
    await buildWithVite(dir, 'main.ts', plugins),
  async tsdown(dir, plugins) {
    const read = await buildWithTsdown(dir, ['main.ts'], {
      dts: false,
      plugins: plugins as never,
    });

    return await read('main.js');
  },
  async "Vite's dev server"(dir, plugins) {
    const server = await createServer({
      root: dir,
      configFile: false,
      logLevel: 'silent',
      plugins,
      server: { middlewareMode: true, ws: false },
    });

    try {
      return (await server.transformRequest('/main.ts'))?.code ?? '';
    } finally {
      await server.close();
    }
  },
};

/** `marks.js` in `dir`, with a macro module that records that it ran. */
function marks(dir: string): Tree {
  return {
    [`${dir}/marks.js`]:
      'export function decorated() {}\nexport function called() {}\n',
    [`${dir}/marks.macro.js`]: `(globalThis.macroModulesRun ??= []).push(import.meta.url);
export const decorated = {
  decorator(context) {
    context.insertAtBodyStart('\\n  origin = "expanded";');
  },
};
export const called = {
  call(context) {
    context.replace('"expanded"');
  },
};
`,
  };
}

/** A use of each macro of `marks.js`, imported from a given specifier. */
const USES: ReadonlyArray<readonly [string, (specifier: string) => string]> = [
  [
    'a decorator macro',
    (specifier) => user(`${specifier}/marks.js`, 'decorated', '{ decorated }'),
  ],
  [
    'a call macro',
    (specifier) =>
      `import { called } from '${specifier}/marks.js';\nexport const a = called();\n`,
  ],
];

describe.each(Object.entries(HOSTS))(
  'where a macro may come from, with %s (#979)',
  (_, host) => {
    describe.each(USES)('%s', (__, use) => {
      const installed = (): Tree => ({
        'node_modules/dependency/package.json': JSON.stringify({
          name: 'dependency',
          type: 'module',
        }),
        ...marks('node_modules/dependency'),
        'main.ts': use('dependency'),
      });

      it("should be refused with the package's name, and not run, in a dependency that allow doesn't name", async () => {
        const dir = await tree(installed());

        await expect(failure(host(dir, [macros()]))).resolves.toMatch(
          /\[macro-not-allowed\] macros of 'dependency'/u,
        );
        expect(ranIn(dir)).toEqual([]);
      });

      it('should expand in a dependency that allow names', async () => {
        const dir = await tree(installed());

        await expect(
          host(dir, [macros({ allow: ['dependency'] })]),
        ).resolves.toContain('"expanded"');
        expect(ranIn(dir)).toHaveLength(1);
      });

      it('should expand in the own project with allow empty', async () => {
        const dir = await tree({ ...marks('own'), 'main.ts': use('./own') });

        await expect(host(dir, [macros()])).resolves.toContain('"expanded"');
      });

      it('should expand in a workspace package that node_modules links to with allow empty', async () => {
        const dir = await tree({
          'workspace/package.json': JSON.stringify({
            name: 'workspace',
            type: 'module',
          }),
          ...marks('workspace'),
          'node_modules/workspace': { link: '../workspace' },
          'main.ts': use('workspace'),
        });

        await expect(host(dir, [macros()])).resolves.toContain('"expanded"');
      });
    });
  },
);

describe('the lookups', () => {
  it('should resolve each specifier and check its sibling once per module', async () => {
    const dir = await tree({
      'one.ts': 'export function a() {}\nexport function b() {}\n',
      'two.ts': 'export function c() {}\n',
      'three.ts': 'export function d() {}\n',
    });
    const specifiers: string[] = [];
    const run = transform((specifier) => join(dir, specifier), specifiers);

    await run(
      `import { a, b } from './one.ts';
import { c } from './two.ts';
import { d } from './three.ts';
a();
b();
a();
c();
class A {
  @d m() {}
}
`,
      join(dir, 'main.ts'),
    );

    expect([specifiers.sort(), stats.mock.calls.length]).toEqual([
      ['./one.ts', './three.ts', './two.ts'],
      3,
    ]);
  });

  const BUILTINS = `import { readFile } from 'node:fs/promises';
import { join } from 'path';
import { deprecate } from 'node:util';
export class A {
  @deprecate m() {}
}
export const read = () => readFile(join('a', 'b'));
`;

  it('should find no macro for a built-in module, in Vite', async () => {
    const dir = await tree({ 'main.ts': BUILTINS });

    // Vite's browser build reads a built-in module through its stub.
    await expect(buildWithVite(dir, 'main.ts', [macros()])).resolves.toMatch(
      /readFile\)?\(\(0, [\w.]+join\)\("a", "b"\)\)/u,
    );
  });

  it('should find no macro for a built-in module, in tsdown', async () => {
    const dir = await tree({ 'main.ts': BUILTINS });
    const read = await buildWithTsdown(dir, ['main.ts'], {
      dts: false,
      platform: 'node',
      plugins: [macros()],
    });

    await expect(read('main.js')).resolves.toContain('join("a", "b")');
  });

  it('should be macro-unresolved at a call whose import resolves to nothing', async () => {
    const dir = await tree({ 'main.ts': '' });
    const source =
      "import { f } from 'not-a-package';\nexport const a = f();\n";
    const run = transform(() => null);

    await expect(run(source, join(dir, 'main.ts'))).rejects.toMatchObject({
      message: expect.stringContaining('[macro-unresolved]') as string,
      pos: at(source, 'f()'),
    });
  });
});

describe("the expansion's api", () => {
  const api = () => {
    const [expansion] = macros();

    return (expansion as unknown as { api: MacrosApi }).api;
  };

  it("should give the text of the module's own transform, and its map decoded, as a plain object", async () => {
    const dir = await tree({
      'tools.ts': 'export function mark() {}\n',
      'tools.macro.ts': CALL_MACROS,
    });
    const source =
      "import { mark } from './tools.ts';\nexport const a = [mark(), 1];\n";
    const resolved = (specifier: string) => join(dir, specifier);
    const own = await transform(resolved)(source, join(dir, 'main.ts'));
    const read = await api().expand(
      hostContext(resolved).context as never,
      source,
      join(dir, 'main.ts'),
    );

    const encoded = JSON.parse(own!.map!) as Readonly<{
      file?: string;
      sources: string[];
      sourcesContent: string[];
      names: string[];
    }>;
    const expected = {
      version: 3,
      file: encoded.file ?? null,
      sources: encoded.sources,
      sourcesContent: encoded.sourcesContent,
      names: encoded.names,
      mappings: decodedMappings(new TraceMap(own!.map!)),
    };

    // A native map's fields are getters, which `JSON.stringify` doesn't
    // write.
    expect([read!.code, JSON.parse(JSON.stringify(read!.map))]).toEqual([
      own!.code,
      expected,
    ]);
  });

  it('should give undefined for a module with no macro', async () => {
    await expect(
      api().expand(
        hostContext(() => null).context as never,
        'export const a = 1;\n',
        '/p/a.ts',
      ),
    ).resolves.toBeUndefined();
  });

  it("should throw the module's diagnostic, with its file, line and column", async () => {
    const dir = await tree({ 'main.ts': '' });
    const source =
      "import { f } from 'not-a-package';\nexport const a = f();\n";

    await expect(
      api().expand(
        hostContext(() => null).context as never,
        source,
        join(dir, 'main.ts'),
      ),
    ).rejects.toThrow(
      `[macro-unresolved] 'not-a-package' doesn't resolve, so its import can't be told from a macro's, at ${join(dir, 'main.ts')}:2:18`,
    );
  });
});
