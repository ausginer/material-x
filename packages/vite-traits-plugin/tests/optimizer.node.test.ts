import { once } from 'node:events';
import { mkdir, mkdtemp, rm, symlink, writeFile } from 'node:fs/promises';
import { stripTypeScriptTypes } from 'node:module';
import type { AddressInfo } from 'node:net';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import {
  build,
  createServer,
  normalizePath,
  type InlineConfig,
  type Logger,
  type ViteDevServer,
} from 'vite';
import { afterEach, describe, expect, it } from 'vitest';
import { viteTraitsPlugin } from '../src/plugin.ts';
import { FIXTURES, transform } from './helpers.ts';

/**
 * A component whose base or trait is in a package under `node_modules`, on
 * Vite's dev server over HTTP, whose dependency optimizer serves the package as
 * its own copy.
 */
const COMPOSITION = '@ydinjs/core/traits/composition.js';

const TRAIT = `import { trait } from '${COMPOSITION}';

@trait
export class Named {
  static readonly names: readonly string[] = ['trait'];
}
`;

/** The declarations of a package's built `Named`. */
const TRAIT_TYPES = `export declare class Named {
  static readonly names: readonly string[];
}
`;

/** A component over `Base` with the traits that `list` names. */
const component = (imports: string, list = 'typeof Named'): string =>
  `import { compose, type Composed } from '${COMPOSITION}';
${imports}
const Composition: Composed<typeof Base, [${list}]> = compose(Base);
export class C extends Composition {}
`;

/** A component whose base is the package's, and whose trait is its own. */
const OVER_PACKAGE_BASE = component(
  "import { Base } from 'pkg';\nimport { Named } from './named.ts';",
);

const base = (value: string): string =>
  `export class Base {\n  static names = ${value};\n}\n`;

const baseTypes = (type: string): string =>
  `export declare class Base {\n  static readonly names: ${type};\n}\n`;

/** The declarations of a package whose tuple alias lists its trait `Named`. */
const LIST_TYPES = `import type { Named } from './named.js';
export type List = readonly [typeof Named];
`;

/** A component whose trait is in the tuple alias of the package. */
const OVER_PACKAGE_LIST = component(
  "import type { List } from 'pkg';\nclass Base {}",
  '...List',
);

/** What a component has when it merges a trait's static with its base's. */
const MERGED = 'names = [...Base.names ?? [], ...__mxflat_lnk_';

/** Each place that Vite can keep the optimizer's copies in. */
const CACHES: ReadonlyArray<readonly [string, string]> = [
  ['the default cacheDir', 'node_modules/.vite'],
  ['cacheDir outside node_modules', '.cache/vite'],
];

/** Joins a path as Vite writes it, with `/` on every system. */
const viteJoin = (...parts: string[]): string => normalizePath(join(...parts));

const dirs: string[] = [];

afterEach(async () => {
  await Promise.all(
    dirs.splice(0).map((dir) => rm(dir, { recursive: true, force: true })),
  );
});

type Files = Readonly<Record<string, string>>;

/** The files of a package in `dir`, with `exports` in its manifest. */
function packageAt(
  dir: string,
  files: Files,
  exports: Readonly<Record<string, unknown>> = {
    '.': { types: './index.d.ts', default: './index.js' },
  },
): Files {
  return Object.fromEntries(
    Object.entries({
      'package.json': JSON.stringify({
        name: dir.slice(dir.lastIndexOf('/') + 1),
        version: '1.0.0',
        type: 'module',
        exports,
      }),
      ...files,
    }).map(([name, text]) => [`${dir}/${name}`, text]),
  );
}

/** The files of the package `pkg`, installed. */
function installed(
  files: Files,
  exports?: Readonly<Record<string, unknown>>,
): Files {
  return packageAt('node_modules/pkg', files, exports);
}

/**
 * A project whose page loads `/component.ts`, with `packages` beside it.
 * `links` maps the path of each symbolic link to its target.
 */
async function project(
  source: string,
  packages: Files,
  links: Files = {},
): Promise<string> {
  const dir = await mkdtemp(join(fileURLToPath(FIXTURES), 'gen-'));
  dirs.push(dir);
  const files: Files = {
    'package.json': '{ "name": "project", "type": "module" }',
    'index.html': '<script type="module" src="/main.ts"></script>',
    'main.ts': "import './component.ts';\n",
    'named.ts': TRAIT,
    'component.ts': source,
    ...packages,
  };
  await Promise.all(
    Object.entries(files).map(async ([name, text]) => {
      const path = join(dir, name);
      await mkdir(dirname(path), { recursive: true });
      await writeFile(path, text);
    }),
  );
  await Promise.all(
    Object.entries(links).map(async ([name, target]) => {
      const path = join(dir, name);
      await mkdir(dirname(path), { recursive: true });
      await symlink(target, path, 'dir');
    }),
  );

  return dir;
}

/** The URLs that served module `code` imports. */
function importsOf(code: string): string[] {
  return [...code.matchAll(/ from "([^"]+)"/gu)].map(([, url]) => url!);
}

/** An entry of the dependency optimizer. */
type Entry = Readonly<{ id: string; file: string; src?: string }>;

/** What the dev server answered, and the errors that it logged. */
type Served = Readonly<{
  statuses: readonly number[];
  /** The text of the last path. */
  code: string;
  errors: string;
  /** How often the last path was asked for again, for an outdated copy. */
  reloads: number;
  /** The optimizer's entries at the end. */
  entries: readonly Entry[];
}>;

/**
 * Waits until the optimizer of `server` has written its cache.
 * `server.close()` cancels a run of the optimizer and doesn't wait for the
 * files that the run is still writing, so they can appear in a project while
 * the project is removed.
 */
async function optimized({ environments }: ViteDevServer): Promise<void> {
  const optimizer = environments.client.depsOptimizer;
  await optimizer?.scanProcessing;
  const processing = (): ReadonlyArray<Promise<void>> =>
    Object.values(optimizer?.metadata.discovered ?? {}).flatMap(
      (entry) => entry.processing ?? [],
    );
  // A run can find entries that the next run writes.
  while (processing().length > 0) {
    // oxlint-disable-next-line no-await-in-loop
    await Promise.all(processing());
  }
}

/**
 * Starts the HTTP server of `server` and returns its origin. The system chooses
 * the port as the server binds it. For `port: 0`, `server.listen()` finds a free
 * port, releases it and then binds its number, so another process can take the
 * port in between.
 */
async function listen({ httpServer }: ViteDevServer): Promise<string> {
  httpServer!.listen(0, '127.0.0.1');
  await once(httpServer!, 'listening');

  return `http://127.0.0.1:${(httpServer!.address() as AddressInfo).port}`;
}

/**
 * Starts a dev server on `dir` and asks for `paths` in turn, as a page does,
 * and then for the optimizer's copies that the last one imports. The server
 * closes once the optimizer has written its cache, so the next server on `dir`
 * starts with it.
 */
async function serve(
  dir: string,
  paths: readonly string[],
  config: InlineConfig = {},
): Promise<Served> {
  const errors: string[] = [];
  const ignore = (): void => {};
  const customLogger: Logger = {
    info: ignore,
    warn: ignore,
    warnOnce: ignore,
    error: (message) => {
      errors.push(message);
    },
    clearScreen: ignore,
    hasErrorLogged: () => false,
    hasWarned: false,
  };
  const server = await createServer({
    root: dir,
    configFile: false,
    customLogger,
    plugins: [viteTraitsPlugin()],
    ...config,
  });
  try {
    const origin = await listen(server);
    const ask = async (path: string): Promise<Response> =>
      await fetch(new URL(path, origin), {
        headers: { accept: path === '/' ? 'text/html' : '*/*' },
      });
    const statuses: number[] = [];
    let code = '';
    for (const path of paths) {
      // A page asks for a module once it has the one that imports it.
      // oxlint-disable-next-line no-await-in-loop
      const response = await ask(path);
      statuses.push(response.status);
      // oxlint-disable-next-line no-await-in-loop
      code = await response.text();
    }
    const outdated = async (): Promise<boolean> => {
      const copies = await Promise.all(
        importsOf(code)
          .filter((url) => url.includes('/deps/'))
          .map(ask),
      );

      return copies.some(({ ok }) => !ok);
    };
    let reloads = 0;
    // oxlint-disable-next-line no-await-in-loop
    while (reloads < 5 && (await outdated())) {
      reloads += 1;
      // oxlint-disable-next-line no-await-in-loop
      code = await (await ask(paths.at(-1)!)).text();
    }
    await optimized(server);

    return {
      statuses,
      code,
      errors: errors.join('\n'),
      reloads,
      entries:
        server.environments.client.depsOptimizer?.metadata.depInfoList.filter(
          ({ src }) => src,
        ) ?? [],
    };
  } finally {
    await server.close();
  }
}

/**
 * The class `Named` that the optimizer's copy of `src` exports. Await each call
 * before the next one: when two imports need a module at the same time, Vitest
 * can evaluate it twice, which gives two classes for one file.
 */
async function copiedTrait(
  entries: readonly Entry[],
  src: string,
): Promise<unknown> {
  const { file } = entries.find((entry) => entry.src === src)!;
  const { Named }: Readonly<{ Named: unknown }> = await import(
    pathToFileURL(file).href
  );

  return Named;
}

const PAGE = ['/', '/main.ts', '/component.ts'];

/** The paths that served module `code` imports `Named`'s module from. */
function traitPaths(code: string): string[] {
  return [
    ...new Set(
      importsOf(code)
        .filter((url) => url.includes('named'))
        .map((url) => url.split('?', 1)[0]!),
    ),
  ];
}

/** A package's built module of the trait, with `members` in its class. */
async function builtTrait(value = 'trait', members = ''): Promise<string> {
  const { code } = await transform('/named.js', {
    files: {
      '/named.js': `import { trait } from '${COMPOSITION}';

@trait
export class Named {
  static names = ['${value}'];
  ${members}
}
`,
    },
  });

  return code;
}

/** A package's files whose tuple alias lists the trait of its other module. */
async function listing(): Promise<Files> {
  return {
    'index.js': 'export {};\n',
    'index.d.ts': LIST_TYPES,
    'named.js': await builtTrait(),
    'named.d.ts': TRAIT_TYPES,
  };
}

describe.each(CACHES)('a pre-bundled package with %s', (_, cache) => {
  const cached = (dir: string): InlineConfig => ({
    cacheDir: join(dir, cache),
  });

  it("should serve a component over the package's base on the first start", async () => {
    const dir = await project(
      OVER_PACKAGE_BASE,
      installed({
        'index.js': base("['base']"),
        'index.d.ts': baseTypes('readonly string[]'),
      }),
    );
    const { statuses, code, errors } = await serve(dir, PAGE, cached(dir));

    expect({
      statuses,
      errors,
      merged: code.includes(MERGED),
    }).toEqual({ statuses: [200, 200, 200], errors: '', merged: true });
  });

  it("should serve a component with the package's trait on the first start", async () => {
    const dir = await project(
      component("import { Named } from 'pkg';\nclass Base {}"),
      installed({
        'index.js': await builtTrait(),
        'index.d.ts': TRAIT_TYPES,
      }),
    );
    const { statuses, code, errors } = await serve(dir, PAGE, cached(dir));

    expect({
      statuses,
      errors,
      merged: code.includes(MERGED),
    }).toEqual({ statuses: [200, 200, 200], errors: '', merged: true });
  });

  it("should refuse a static that the package's .d.ts declares as a tuple, at the .d.ts", async () => {
    const dir = await project(
      OVER_PACKAGE_BASE,
      installed({
        'index.js': base("['base']"),
        'index.d.ts': baseTypes("readonly ['base']"),
      }),
    );
    const { statuses, errors } = await serve(dir, PAGE, cached(dir));

    expect(statuses).toEqual([200, 200, 500]);
    expect(errors).toContain(
      `(static-kind): Base.names is declared as a tuple, which doesn't merge, at ${normalizePath(dir)}/node_modules/pkg/index.d.ts:2:3`,
    );
  });

  it("should merge a static that the package's .d.ts declares as an array over a call's result", async () => {
    const dir = await project(
      OVER_PACKAGE_BASE,
      installed({
        'index.js': `const list = () => ['base'];\n${base('list()')}`,
        'index.d.ts': baseTypes('readonly string[]'),
      }),
    );
    const { statuses, code } = await serve(dir, PAGE, cached(dir));

    expect([statuses[2], code.includes(MERGED)]).toEqual([200, true]);
  });

  it("should place an error about a refused value in the package's own file", async () => {
    const dir = await project(
      OVER_PACKAGE_BASE,
      installed({
        'index.js': base('new Map()'),
      }),
    );
    const { statuses, errors } = await serve(dir, PAGE, cached(dir));

    expect(statuses).toEqual([200, 200, 500]);
    expect(errors).toContain(
      `, at ${normalizePath(dir)}/node_modules/pkg/index.js:2:3`,
    );
    expect(errors).not.toContain('/deps/');
  });

  it('should give the component the instance of the package that another module gets', async () => {
    const dir = await project(
      OVER_PACKAGE_BASE,
      installed({
        'index.js': base("['base']"),
        'index.d.ts': baseTypes('readonly string[]'),
      }),
    );
    await writeFile(
      join(dir, 'main.ts'),
      "import './component.ts';\nimport { Base } from 'pkg';\nconsole.log(Base);\n",
    );
    const other = await serve(
      dir,
      ['/', '/component.ts', '/main.ts'],
      cached(dir),
    );
    const { code } = await serve(dir, PAGE, cached(dir));
    const copy = `/${cache}/deps/pkg.js`;
    const packageImports = (text: string): string[] =>
      importsOf(text)
        .filter((url) => url.includes('pkg'))
        .map((url) => url.split('?', 1)[0]!);

    expect([packageImports(code), packageImports(other.code)]).toEqual([
      [copy],
      [copy],
    ]);
  });

  it("should link a trait that the package's tuple alias lists and its exports doesn't name to the instance that the package has", async () => {
    const dir = await project(
      OVER_PACKAGE_LIST,
      installed({
        ...(await listing()),
        'index.js': "export { Named } from './named.js';\n",
      }),
    );
    const { statuses, code, entries } = await serve(dir, PAGE, cached(dir));
    const module = viteJoin(dir, 'node_modules/pkg/named.js');
    const trait = await copiedTrait(entries, module);
    const exported = await copiedTrait(
      entries,
      viteJoin(dir, 'node_modules/pkg/index.js'),
    );

    expect([statuses, traitPaths(code)]).toEqual([
      [200, 200, 200],
      [entries.find(({ src }) => src === module)!.file.slice(dir.length)],
    ]);
    expect(trait).toBe(exported);
  });

  it("should link a trait that the module of the package's tuple alias declares to the copy", async () => {
    const dir = await project(
      OVER_PACKAGE_LIST,
      installed({
        'index.js': await builtTrait(),
        'index.d.ts': `${TRAIT_TYPES}export type List = readonly [typeof Named];\n`,
      }),
    );
    const { statuses, code } = await serve(dir, PAGE, cached(dir));
    const linked = importsOf(code).filter((url) => url.includes('pkg'));

    expect(statuses).toEqual([200, 200, 200]);
    expect(new Set(linked.map((url) => url.split('?', 1)[0]))).toEqual(
      new Set([`/${cache}/deps/pkg.js`]),
    );
  });

  it("should give a component the trait that the package's trait composes, of the package's instance", async () => {
    const over = await transform('/over.ts', {
      files: {
        '/named.ts': TRAIT,
        '/over.ts': `import { bound, compose, trait, type Bound, type Composed } from '${COMPOSITION}';
import type { Named } from './named.ts';
const TBase: Bound<object> = bound();
const TOver: Composed<typeof TBase, [typeof Named]> = compose(TBase);

@trait
export class Over extends TOver {
  over() { return 'over'; }
}
`,
      },
    });
    const dir = await project(
      component(
        "import type { Over } from 'pkg/over.js';\nclass Base {}",
        'typeof Over',
      ),
      installed(
        {
          'index.js': "export { Named } from './named.js';\n",
          'index.d.ts': "export { Named } from './named.js';\n",
          'named.js': await builtTrait('trait', 'name() { return 1; }'),
          'named.d.ts': TRAIT_TYPES,
          'over.js': stripTypeScriptTypes(over.code),
          'over.d.ts': `import type { Bound, Composed } from '${COMPOSITION}';
import type { Named } from './named.js';
declare const TBase: Bound<object>;
declare const TOver: Composed<typeof TBase, [typeof Named]>;
export declare class Over extends TOver {
  over(): string;
}
`,
        },
        {
          '.': { types: './index.d.ts', default: './index.js' },
          './over.js': { types: './over.d.ts', default: './over.js' },
        },
      ),
    );
    await writeFile(
      join(dir, 'main.ts'),
      "import './component.ts';\nimport { Named } from 'pkg';\nconsole.log(Named);\n",
    );
    const { statuses, code, errors, entries } = await serve(
      dir,
      PAGE,
      cached(dir),
    );
    const trait = await copiedTrait(
      entries,
      viteJoin(dir, 'node_modules/pkg/named.js'),
    );
    const exported = await copiedTrait(
      entries,
      viteJoin(dir, 'node_modules/pkg/index.js'),
    );

    expect({ statuses, errors }).toEqual({
      statuses: [200, 200, 200],
      errors: '',
    });
    expect(code).toContain(MERGED);
    expect(code).toMatch(/name\(\) \{[^}]*\}\s*over\(\) \{/u);
    expect(code).toMatch(/impl\(this, \w+, \w+\)/u);
    expect(trait).toBe(exported);
  });

  it("should serve the optimizer's copy as the optimizer wrote it", async () => {
    // The plugin refuses this use of `trait` in a module that it transforms.
    const dir = await project(
      "import 'pkg';\n",
      installed({
        'index.js': `import { trait } from '${COMPOSITION}';\nexport const use = () => trait(1);\n`,
      }),
    );
    const { statuses, errors } = await serve(
      dir,
      [...PAGE, `/${cache}/deps/pkg.js`],
      { ...cached(dir), optimizeDeps: { exclude: ['@ydinjs/core'] } },
    );

    expect([statuses, errors]).toEqual([[200, 200, 200, 200], '']);
  });
});

describe("a trait that a pre-bundled package's tuple alias lists", () => {
  const INDEX = { types: './index.d.ts', default: './index.js' };

  it.each<readonly [string, string, Readonly<Record<string, unknown>>]>([
    ["doesn't name its module", 'named', { '.': INDEX }],
    [
      'names its module with nested conditions',
      'named',
      {
        '.': INDEX,
        './named': {
          import: { types: './named.d.ts', default: './named.js' },
        },
      },
    ],
    [
      'names its module with import and no default',
      'named',
      {
        '.': INDEX,
        './named': { types: './named.d.ts', import: './named.js' },
      },
    ],
    [
      'names its module with a wildcard onto another directory',
      'dist/named',
      {
        '.': INDEX,
        './*': { types: './dist/*.d.ts', default: './dist/*.js' },
      },
    ],
  ])(
    'should be served on the first start and on the next when exports %s',
    async (_, name, exports) => {
      const dir = await project(
        OVER_PACKAGE_LIST,
        installed(
          {
            'index.js': 'export {};\n',
            'index.d.ts': LIST_TYPES.replace('./named', `./${name}`),
            [`${name}.js`]: await builtTrait(),
            [`${name}.d.ts`]: TRAIT_TYPES,
          },
          exports,
        ),
      );
      const first = await serve(dir, PAGE);
      const next = await serve(dir, PAGE);

      expect(
        [first, next].map(({ statuses, errors, code, entries }) => [
          statuses,
          errors,
          code.includes(MERGED),
          new Set(entries.map(({ src }) => src)),
        ]),
      ).toEqual(
        Array.from({ length: 2 }, () => [
          [200, 200, 200],
          '',
          true,
          new Set([
            viteJoin(dir, 'node_modules/pkg/index.js'),
            viteJoin(dir, `node_modules/pkg/${name}.js`),
          ]),
        ]),
      );
      expect(next.reloads).toBe(0);
    },
  );

  it("should be linked by the optimizer's own entry for its module", async () => {
    const dir = await project(
      OVER_PACKAGE_LIST,
      installed(await listing(), {
        '.': INDEX,
        './sub': { types: './named.d.ts', default: './named.js' },
      }),
    );
    await writeFile(
      join(dir, 'main.ts'),
      "import './component.ts';\nimport { Named } from 'pkg/sub';\nconsole.log(Named);\n",
    );
    const { statuses, entries } = await serve(dir, PAGE);

    expect([statuses, new Set(entries.map(({ id }) => id))]).toEqual([
      [200, 200, 200],
      new Set(['pkg', 'pkg/sub']),
    ]);
  });

  it("should be served when it is a dependency's that the project can't resolve", async () => {
    const store = 'node_modules/.store';
    const dir = await project(
      OVER_PACKAGE_LIST,
      {
        ...packageAt(`${store}/pkg@1/node_modules/pkg`, {
          'index.js': 'export {};\n',
          'index.d.ts':
            "import type { List as Listed } from 'dep';\nexport type List = readonly [...Listed];\n",
        }),
        ...packageAt(`${store}/dep@1/node_modules/dep`, await listing()),
      },
      {
        'node_modules/pkg': '.store/pkg@1/node_modules/pkg',
        [`${store}/pkg@1/node_modules/dep`]: '../../dep@1/node_modules/dep',
      },
    );
    const first = await serve(dir, PAGE);
    const next = await serve(dir, PAGE);

    expect(
      [first, next].map(({ statuses, code }) => [
        statuses,
        code.includes(MERGED),
      ]),
    ).toEqual([
      [[200, 200, 200], true],
      [[200, 200, 200], true],
    ]);
  });

  it("should be of the version that the package gets, not the project's", async () => {
    const version = async (dir: string, value: string): Promise<Files> =>
      packageAt(dir, {
        ...(await listing()),
        'named.js': await builtTrait(value, `version() { return '${value}'; }`),
        'named.d.ts': TRAIT_TYPES.replace('}', '  version(): string;\n}'),
      });
    const nested = 'node_modules/pkg/node_modules/dep';
    const dir = await project(OVER_PACKAGE_LIST, {
      ...installed({
        'index.js': 'export {};\n',
        'index.d.ts':
          "import type { List as Listed } from 'dep';\nexport type List = readonly [...Listed];\n",
      }),
      ...(await version(nested, 'v2')),
      ...(await version('node_modules/dep', 'v1')),
    });
    // The page's own import registers version 1 before the component is read.
    await writeFile(
      join(dir, 'main.ts'),
      "import 'dep';\nimport './component.ts';\n",
    );
    const { code, entries } = await serve(dir, PAGE);
    const linked = entries.filter(({ file }) =>
      traitPaths(code).includes(file.slice(dir.length)),
    );

    expect([
      /return ["'](v\d)/u.exec(code)?.[1],
      linked.map(({ src }) => src),
    ]).toEqual(['v2', [viteJoin(dir, nested, 'named.js')]]);
  });

  it('should be served from its own file when the optimizer takes no new entry', async () => {
    const dir = await project(OVER_PACKAGE_LIST, installed(await listing()));
    const { statuses, code, errors } = await serve(dir, PAGE, {
      optimizeDeps: { noDiscovery: true, include: ['pkg'] },
    });

    expect([statuses, errors, traitPaths(code)]).toEqual([
      [200, 200, 200],
      '',
      ['/node_modules/pkg/named.js'],
    ]);
  });

  it.each<readonly [string, string]>([
    ['its name', 'dep'],
    ['a subpath', 'dep/sub'],
  ])(
    'should be served from its own file when it is of a package that the optimizer excludes, imported by %s',
    async (_, specifier) => {
      const dir = await project(OVER_PACKAGE_LIST, {
        ...installed({
          'index.js': 'export {};\n',
          'index.d.ts': `import type { List as Listed } from '${specifier}';\nexport type List = readonly [...Listed];\n`,
        }),
        ...packageAt('node_modules/dep', await listing(), {
          '.': INDEX,
          './sub': INDEX,
        }),
      });
      const { statuses, code, entries } = await serve(dir, PAGE, {
        optimizeDeps: { exclude: ['dep'] },
      });

      expect([statuses, traitPaths(code), entries.map(({ id }) => id)]).toEqual(
        [[200, 200, 200], ['/node_modules/dep/named.js'], ['pkg']],
      );
    },
  );
});

describe('a linked package that the optimizer includes', () => {
  it('should register no dependency for its base over a class of another package', async () => {
    const dir = await project(
      OVER_PACKAGE_BASE,
      {
        ...packageAt('linked/pkg', {
          'index.js':
            "import { Base as Dep } from 'dep';\nexport class Base extends Dep {}\n",
          'index.d.ts':
            "import { Base as Dep } from 'dep';\nexport declare class Base extends Dep {}\n",
        }),
        ...packageAt('node_modules/dep', {
          'index.js': base("['base']"),
          'index.d.ts': baseTypes('readonly string[]'),
        }),
      },
      { 'node_modules/pkg': '../linked/pkg' },
    );
    const { statuses, code, reloads, entries } = await serve(dir, PAGE, {
      optimizeDeps: { include: ['pkg'] },
    });

    expect({
      statuses,
      merged: code.includes(MERGED),
      reloads,
      entries: entries.map(({ id }) => id),
    }).toEqual({
      statuses: [200, 200, 200],
      merged: true,
      reloads: 0,
      entries: ['pkg'],
    });
  });
});

describe('a linked package whose links the host keeps in its ids', () => {
  it('should have its own declarations', async () => {
    const dir = await project(
      OVER_PACKAGE_BASE,
      Object.fromEntries(
        Object.entries({
          'package.json':
            '{"name":"pkg","version":"1.0.0","type":"module","main":"./index.js","types":"./types/index.d.ts"}',
          'index.js': base("(() => ['base'])()"),
          'types/index.d.ts': baseTypes('readonly string[]'),
        }).map(([name, text]) => [`linked/pkg/${name}`, text]),
      ),
      { 'node_modules/pkg': '../linked/pkg' },
    );
    const { statuses, code } = await serve(dir, PAGE, {
      resolve: { preserveSymlinks: true },
    });

    expect([statuses, code.includes(MERGED)]).toEqual([[200, 200, 200], true]);
  });
});

describe('an import that an alias takes to another package', () => {
  const aliased = async (
    own: string,
    type: string,
  ): Promise<Awaited<ReturnType<typeof serve>>> =>
    await serve(
      await project(OVER_PACKAGE_BASE, {
        ...installed({
          'index.js': base("['pkg']"),
          'index.d.ts': baseTypes(own),
        }),
        ...packageAt('node_modules/other', {
          'index.js': base("['other']"),
          'index.d.ts': baseTypes(type),
        }),
      }),
      PAGE,
      { resolve: { alias: { pkg: 'other' } } },
    );

  it('should have the declarations of the package that the server takes', async () => {
    const { statuses, code } = await aliased(
      'readonly [string]',
      'readonly string[]',
    );

    expect([statuses, code.includes(MERGED)]).toEqual([[200, 200, 200], true]);
  });

  it('should refuse a static that they declare as a tuple', async () => {
    const { statuses, errors } = await aliased(
      'readonly string[]',
      'readonly [string]',
    );

    expect(statuses).toEqual([200, 200, 500]);
    expect(errors).toMatch(
      /\(static-kind\): Base\.names is declared as a tuple, which doesn't merge, at \S*\/node_modules\/other\/index\.d\.ts:2:3/u,
    );
  });
});

describe("a null target in a package's exports", () => {
  const nullFirst = async (): Promise<string> =>
    await project(
      OVER_PACKAGE_BASE,
      installed(
        {
          // Only the declarations give the kind, and only `exports` gives them.
          'index.js': base("(() => ['base'])()"),
          'types/index.d.ts': baseTypes('readonly string[]'),
        },
        {
          './internal/*': null,
          '.': { default: './index.js', types: './types/index.d.ts' },
        },
      ),
    );

  it('should not stop the dev server from serving a component', async () => {
    const { statuses, code } = await serve(await nullFirst(), PAGE);

    expect([statuses, code.includes(MERGED)]).toEqual([[200, 200, 200], true]);
  });

  it('should not stop a build of a component', async () => {
    const dir = await nullFirst();
    const built = await build({
      root: dir,
      configFile: false,
      logLevel: 'silent',
      plugins: [viteTraitsPlugin()],
      build: {
        write: false,
        minify: false,
        lib: { entry: join(dir, 'component.ts'), formats: ['es'] },
      },
    });

    expect(JSON.stringify(built)).toContain(
      'names = [...Base.names ?? [], ...',
    );
  });
});
