import { execFile } from 'node:child_process';
import {
  mkdir,
  mkdtemp,
  readFile,
  rename,
  rm,
  symlink,
  writeFile,
} from 'node:fs/promises';
import { stripTypeScriptTypes } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { promisify } from 'node:util';
import { rolldown, type Plugin as RolldownPlugin } from 'rolldown';
import { build as tsdown } from 'tsdown';
import {
  build as vite,
  normalizePath,
  type InlineConfig,
  type Plugin,
} from 'vite';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { viteTraitsPlugin } from '../src/plugin.ts';
import { FIXTURES, transform } from './helpers.ts';
import {
  COMPOSITION,
  EXTERNAL,
  flattened,
  HOSTS as COMPONENT_HOSTS,
} from './hosts.ts';
import { importsOf, loadOnServer, PAGE, serve, type Served } from './server.ts';

/**
 * A component that composes a trait through the package `pkg`, whose trait or
 * list needs the package `dep`. `pkg` gets version 2 of `dep` (#1003).
 */
type Files = Readonly<Record<string, string>>;

const TSCONFIG = fileURLToPath(new URL('../tsconfig.json', import.meta.url));

// eslint-disable-next-line @typescript-eslint/strict-void-return -- `promisify` takes the callback form as it is
const run = promisify(execFile);

/** What a package exports of its module `name`. */
const entry = (name: string): Readonly<Record<string, string>> => ({
  types: `./${name}.d.ts`,
  default: `./${name}.js`,
});

/** The one module of a package that only a browser gets. */
const BROWSER_ONLY = {
  '.': { types: './index.d.ts', browser: './index.js' },
};

const HELPER = { './helper.js': './helper.js' };

/** The files of a package in `dir`. */
function packageAt(
  dir: string,
  files: Files,
  exports: Readonly<Record<string, unknown>> = {},
): Files {
  const manifest = JSON.stringify({
    name: dir.slice(dir.lastIndexOf('/') + 1),
    version: '1.0.0',
    type: 'module',
    exports: { '.': entry('index'), ...exports },
  });

  return Object.fromEntries(
    Object.entries({ 'package.json': manifest, ...files }).map(
      ([name, text]) => [`${dir}/${name}`, text],
    ),
  );
}

/** The built JavaScript of a trait module, whose source is `files[id]`. */
async function builtTrait(id: string, files: Files): Promise<string> {
  return stripTypeScriptTypes((await transform(id, { files })).code);
}

/** The source of the trait `Named`, whose method gives what it imports. */
const reading = (imports: string, result: string, value = 'own'): string =>
  `import { trait } from '${COMPOSITION}';
${imports}

@trait
export class Named {
  static names = ['${value}'];
  hi() { return ${result}; }
}
`;

/** The source of the trait `Named`, whose method calls `help`. */
const named = (specifier: string, value: string): string =>
  reading(`import { help } from '${specifier}';`, 'help()', value);

const NAMED_TYPES = `export declare class Named {
  static readonly names: readonly string[];
  hi(): string;
}
`;

/** Version `version` of `dep`. */
async function dep(
  dir: string,
  version: string,
  exportsHelper: boolean,
): Promise<Files> {
  return packageAt(
    dir,
    {
      'index.js':
        "export { Named } from './named.js';\nexport { help } from './helper.js';\n",
      'index.d.ts': `import type { Named } from './named.js';
export { Named } from './named.js';
export declare const help: () => string;
export type DepList = readonly [typeof Named];
`,
      'helper.js': `globalThis.evaluations = (globalThis.evaluations ?? 0) + 1;
export const help = () => '${version}';
`,
      'named.js': await builtTrait('/named.js', {
        '/named.js': named('./helper.js', version),
      }),
      'named.d.ts': NAMED_TYPES,
    },
    { './named.js': entry('named'), ...(exportsHelper ? HELPER : {}) },
  );
}

/** How `pkg` gives the component a trait that needs `dep`. */
type Row = Readonly<{
  /** The files of `pkg`. */
  files: () => Promise<Files> | Files;
  /** The component's import, and its list. */
  imports: string;
  list: string;
  /** The component's trait's static. */
  names: readonly string[];
  /** The specifier that reaches `dep`'s module, and the file that writes it. */
  written: readonly [specifier: string, file: string];
}>;

const LIST = {
  imports: "import type { List } from 'pkg';",
  list: 'List',
};
const REEXPORT = "export { Named } from 'dep';\n";

const ALIASED: Row = {
  files: () => ({
    'index.js': REEXPORT,
    'index.d.ts': `import type { Named } from 'dep/named.js';
${REEXPORT}export type List = readonly [typeof Named];
`,
  }),
  ...LIST,
  names: ['v2'],
  written: ['dep/named.js', 'pkg/index.d.ts'],
};

const OWN: Row = {
  files: async () => ({
    'index.js': await builtTrait('/index.js', {
      '/index.js': named('dep', 'own'),
    }),
    'index.d.ts': NAMED_TYPES,
  }),
  imports: "import type { Named } from 'pkg';",
  list: '[typeof Named]',
  names: ['own'],
  written: ['dep', 'pkg/index.js'],
};

/** {@link OWN}, with `source` as the source of `pkg`'s trait. */
const owning = (source: string): Row => ({
  ...OWN,
  files: async () => ({
    'index.js': await builtTrait('/index.js', { '/index.js': source }),
    'index.d.ts': NAMED_TYPES,
  }),
});

const SPREAD: Row = {
  files: () => ({
    'index.js': REEXPORT,
    'index.d.ts': `import type { DepList } from 'dep';
${REEXPORT}export type List = readonly [...DepList];
`,
  }),
  ...LIST,
  names: ['v2'],
  written: ['./named.js', 'dep/index.d.ts'],
};

const SUPERTRAIT: Row = {
  files: async () => ({
    'index.js': `${await builtTrait('/over.ts', {
      '/over.ts': `import { bound, compose, trait, type Bound, type Composed } from '${COMPOSITION}';
import type { Named } from './named.ts';
const TBase: Bound<object> = bound();
const TOver: Composed<typeof TBase, [typeof Named]> = compose(TBase);

@trait
export class Over extends TOver {}
`,
      '/named.ts': named('./helper.js', 'v2'),
    })}${REEXPORT}`,
    'index.d.ts': `import type { Bound, Composed } from '${COMPOSITION}';
import type { Named } from 'dep/named.js';
${REEXPORT}declare const TBase: Bound<object>;
declare const TOver: Composed<typeof TBase, [typeof Named]>;
export declare class Over extends TOver {}
export type List = readonly [typeof Over];
`,
  }),
  ...LIST,
  names: ['v2'],
  written: ['dep/named.js', 'pkg/index.d.ts'],
};

const ROWS: ReadonlyArray<readonly [string, Row]> = [
  ["a trait of dep that pkg's list names", ALIASED],
  ["pkg's trait that calls a function of dep", OWN],
  ["a trait of dep's list, which pkg's list spreads", SPREAD],
  ["a trait of dep that pkg's trait composes", SUPERTRAIT],
];

/** Which `dep` the project has. */
type Layout = 'its own version' | 'no dep' | "pkg's version";

const DIFFERENT: readonly Layout[] = ['its own version', 'no dep'];

let root: string;

beforeAll(async () => {
  root = await mkdtemp(join(fileURLToPath(FIXTURES), 'gen-links-'));
});

afterAll(async () => {
  await rm(root, { recursive: true, force: true });
});

/** The component of row `row`, with `members` in its class. */
const componentOf = ({ imports, list }: Row, members = ''): string =>
  `import { compose, type Composed } from '${COMPOSITION}';
${imports}
class Base {}
const Composition: Composed<typeof Base, ${list}> = compose(Base);
export class C extends Composition {${members}}
`;

/** A page that prints the component, with `imports` for the trait's class. */
const printing = (imports: string): string =>
  `${imports}
import { C } from './component.ts';
const c = new C();
console.log(JSON.stringify([c.hi(), C.names, c instanceof Named]));
`;

/** A project with the component of `row`, and a page that prints it. */
async function project(
  row: Row,
  layout: Layout,
  options: Readonly<{
    exportsHelper?: boolean;
    members?: string;
    /** Further files, or others in place of the project's. */
    files?: Files;
  }> = {},
): Promise<string> {
  const { exportsHelper = true, members, files: others } = options;
  const dir = await mkdtemp(join(root, 'case-'));
  const store = 'node_modules/.store';
  const isStrict = layout === 'no dep';
  const pkg = isStrict ? `${store}/pkg@1/node_modules/pkg` : 'node_modules/pkg';
  const versions = await Promise.all([
    dep(
      {
        'its own version': `${pkg}/node_modules/dep`,
        'no dep': `${store}/dep@2/node_modules/dep`,
        "pkg's version": 'node_modules/dep',
      }[layout],
      'v2',
      exportsHelper,
    ),
    ...(layout === 'its own version'
      ? [dep('node_modules/dep', 'v1', exportsHelper)]
      : []),
  ]);
  const files: Files = {
    'package.json': '{ "name": "project", "type": "module" }',
    'index.html': '<script type="module" src="/main.ts"></script>',
    'main.ts': printing("import { Named } from 'pkg';"),
    'component.ts': componentOf(row, members),
    ...packageAt(pkg, await row.files()),
    ...Object.assign({}, ...versions),
    ...others,
  };
  await Promise.all(
    Object.entries(files).map(async ([name, text]) => {
      await mkdir(dirname(join(dir, name)), { recursive: true });
      await writeFile(join(dir, name), text);
    }),
  );
  if (isStrict) {
    await symlink(
      '.store/pkg@1/node_modules/pkg',
      join(dir, 'node_modules/pkg'),
      'dir',
    );
    await symlink(
      '../../dep@2/node_modules/dep',
      join(dir, store, 'pkg@1/node_modules/dep'),
      'dir',
    );
  }

  return dir;
}

/** What a page's module prints, in a process of its own. */
async function printed(module: string): Promise<unknown> {
  const { stdout } = await run(process.execPath, [module]);

  return JSON.parse(stdout);
}

/** Builds `main.ts` of a project into `out/main.js`. */
type Host = (
  dir: string,
  external?: readonly RegExp[],
  plugins?: readonly Plugin[],
) => Promise<unknown>;

/** `tsdown` with its default platform, or another one. */
const tsdownFor =
  (platform?: 'neutral'): Host =>
  async (dir, external = []) =>
    await tsdown({
      config: false,
      cwd: dir,
      entry: join(dir, 'main.ts'),
      outDir: join(dir, 'out'),
      format: 'esm',
      fixedExtension: false,
      platform,
      tsconfig: TSCONFIG,
      dts: false,
      deps: { neverBundle: [...EXTERNAL, ...external] },
      plugins: viteTraitsPlugin(),
      logLevel: 'silent',
    });

const LIBRARY_HOSTS: Readonly<Record<string, Host>> = {
  rolldown: async (dir, external = [], plugins = []) => {
    const bundle = await rolldown({
      input: join(dir, 'main.ts'),
      external: [...EXTERNAL, ...external],
      plugins: [...(plugins as RolldownPlugin[]), ...viteTraitsPlugin()],
      logLevel: 'silent',
    });
    await bundle.write({ dir: join(dir, 'out'), format: 'es' });
    await bundle.close();
  },
  tsdown: tsdownFor('neutral'),
  "Vite's library build": async (dir, external = []) =>
    await vite({
      root: dir,
      configFile: false,
      logLevel: 'silent',
      plugins: viteTraitsPlugin(),
      build: {
        outDir: join(dir, 'out'),
        minify: false,
        lib: {
          entry: join(dir, 'main.ts'),
          formats: ['es'],
          fileName: 'main',
        },
        rolldownOptions: { external: [...EXTERNAL, ...external] },
      },
    }),
};

/** Vite's build of an application, for a page or for a server. */
const applicationFor =
  (ssr: boolean): Host =>
  async (dir, _external, plugins = []) =>
    await vite({
      root: dir,
      configFile: false,
      logLevel: 'silent',
      plugins: [...plugins, viteTraitsPlugin()],
      build: {
        outDir: join(dir, 'out'),
        minify: false,
        modulePreload: false,
        ssr,
        rolldownOptions: {
          input: join(dir, 'main.ts'),
          output: { entryFileNames: 'main.js' },
        },
      },
    });

const HOSTS: Readonly<Record<string, Host>> = {
  ...LIBRARY_HOSTS,
  "Vite's application build": applicationFor(false),
};

/** Builds a project's page and runs it. */
async function builtPage(
  host: Host,
  dir: string,
  external?: readonly RegExp[],
  plugins?: readonly Plugin[],
): Promise<unknown> {
  await host(dir, external, plugins);

  return await printed(join(dir, 'out/main.js'));
}

/** The file URL of what the dev server serves for `url`. */
function servedFile(dir: string, url: string): string {
  const path = url.split('?', 1)[0]!;

  return pathToFileURL(
    path.startsWith('/@fs/')
      ? path.slice('/@fs'.length).replace(/^\/(?=[A-Za-z]:)/u, '')
      : join(dir, path),
  ).href;
}

/**
 * Runs the component that the dev server served, over the files that it serves
 * for the component's imports and for the page's import of `pkg`.
 */
async function servedPage(
  dir: string,
  { code, entries }: Served,
): Promise<unknown> {
  const { file } = entries.find(({ id }) => id === 'pkg')!;
  const module = join(dir, 'served.mjs');
  await writeFile(
    module,
    `${code.replaceAll(
      / from "([^"]+)"/gu,
      (_, url: string) => ` from ${JSON.stringify(servedFile(dir, url))}`,
    )}
import { Named } from ${JSON.stringify(pathToFileURL(file).href)};
const c = new C();
console.log(JSON.stringify([c.hi(), C.names, c instanceof Named]));
`,
  );

  return await printed(module);
}

/** The served text of the module that `component.ts` imports for `Named`. */
async function servedImport(
  dir: string,
  config: InlineConfig,
): Promise<Served> {
  const component = await serve(dir, PAGE, config);
  const url = importsOf(component.code).findLast(
    (each) => !each.includes('/sub/') && !each.includes('composition'),
  );

  return url ? await serve(dir, [...PAGE, url], config) : component;
}

/** The modules that the optimizer has an entry for, by their paths in `dir`. */
function entryPaths(dir: string, { entries }: Served): ReadonlySet<string> {
  return new Set(
    entries.map(({ src }) => src!.slice(normalizePath(dir).length + 1)),
  );
}

describe.each(ROWS)('%s (#1003)', (_, row) => {
  const layouts = DIFFERENT.flatMap((layout) =>
    Object.entries(HOSTS).map(([name, host]) => [name, layout, host] as const),
  );

  it.each(layouts)(
    'should be of the version that pkg gets, in its one instance, with %s when the project has %s',
    async (_name, layout, host) => {
      const dir = await project(row, layout);

      expect(await builtPage(host, dir)).toEqual(['v2', row.names, true]);
    },
  );

  it.each(DIFFERENT)(
    'should be of the version that pkg gets, in its one instance, on both starts of the dev server when the project has %s',
    async (layout) => {
      const dir = await project(row, layout);
      const first = await servedPage(dir, await serve(dir, PAGE));
      const next = await servedPage(dir, await serve(dir, PAGE));

      expect([first, next]).toEqual([
        ['v2', row.names, true],
        ['v2', row.names, true],
      ]);
    },
  );

  const outside = Object.entries(LIBRARY_HOSTS).flatMap(([name, host]) =>
    ['dep', 'pkg'].flatMap((external) =>
      DIFFERENT.map((layout) => [name, external, layout, host] as const),
    ),
  );

  it.each(outside)(
    'should fail with trait-unresolved with %s when the library leaves %s external and has %s',
    async (_name, external, layout, host) => {
      const dir = await project(row, layout);
      const built = host(dir, [new RegExp(`^${external}(?:/|$)`, 'u')]);
      const [specifier, file] = row.written.map((text) =>
        RegExp.escape(text).replaceAll('\\/', String.raw`[\\/]`),
      );

      await expect(built).rejects.toThrow(
        new RegExp(
          `\\(trait-unresolved\\): .*Named.*, imported from ${specifier}[ ,].*[\\\\/]${file}`,
          'u',
        ),
      );
    },
  );

  it.each(Object.entries(LIBRARY_HOSTS))(
    "should be imported from dep, with no copy of its modules, with %s when the library leaves dep external and has pkg's version",
    async (_name, host) => {
      const dir = await project(row, "pkg's version");
      const page = await builtPage(host, dir, [/^dep(?:\/|$)/u]);
      const text = await readFile(join(dir, 'out/main.js'), 'utf8');

      expect(page).toEqual(['v2', row.names, true]);
      expect(text).toMatch(/from ["']dep[/"']/u);
      expect(text).not.toMatch(/["']v2["']/u);
    },
  );
});

describe("a trait's module that the exports of its package doesn't name (#1003)", () => {
  const layouts: readonly Layout[] = [...DIFFERENT, "pkg's version"];

  it.each(
    layouts.flatMap((layout) =>
      Object.entries(HOSTS).map(
        ([name, host]) => [name, layout, host] as const,
      ),
    ),
  )(
    'should be bundled with %s when the project has %s',
    async (_name, layout, host) => {
      const dir = await project(SPREAD, layout, { exportsHelper: false });

      expect(await builtPage(host, dir)).toEqual(['v2', ['v2'], true]);
    },
  );

  it.each(layouts)(
    'should be served on both starts of the dev server when the project has %s',
    async (layout) => {
      const dir = await project(SPREAD, layout, { exportsHelper: false });
      const first = await servedPage(dir, await serve(dir, PAGE));
      const next = await servedPage(dir, await serve(dir, PAGE));

      expect([first, next]).toEqual([
        ['v2', ['v2'], true],
        ['v2', ['v2'], true],
      ]);
    },
  );
});

describe('a module that a trait of a package reads (#1003)', () => {
  /** The component with a method of its own in place of the trait's. */
  const OVERRIDE = " hi() { return 'component'; } ";

  it('should be the only one besides those of its static and brand that the optimizer gets', async () => {
    const dir = await project(ALIASED, 'its own version');
    const served = await serve(dir, PAGE);

    expect(entryPaths(dir, served)).toEqual(
      new Set([
        'node_modules/pkg/index.js',
        'node_modules/pkg/node_modules/dep/helper.js',
        'node_modules/pkg/node_modules/dep/named.js',
      ]),
    );
  });

  it('should be no entry of the optimizer when the component has its own member in place of the one that reads it', async () => {
    const dir = await project(ALIASED, 'its own version', {
      members: OVERRIDE,
    });
    const served = await serve(dir, PAGE);

    expect(entryPaths(dir, served)).toEqual(
      new Set([
        'node_modules/pkg/index.js',
        'node_modules/pkg/node_modules/dep/named.js',
      ]),
    );
  });

  it('should fail no library build when the component has its own member in place of the one that reads it', async () => {
    const dir = await project(OWN, 'its own version', { members: OVERRIDE });
    const page = await builtPage(LIBRARY_HOSTS['rolldown']!, dir, [
      /^dep(?:\/|$)/u,
    ]);

    expect(page).toEqual(['component', ['own'], true]);
  });

  it("should be served from its own file, as pkg's import of it is, when the optimizer excludes pkg", async () => {
    const dir = await project(OWN, "pkg's version");
    const config: InlineConfig = { optimizeDeps: { exclude: ['pkg'] } };
    const component = await serve(dir, PAGE, config);
    const pkg = await serve(
      dir,
      [...PAGE, '/node_modules/pkg/index.js'],
      config,
    );
    const depsOf = ({ code }: Served): ReadonlySet<string> =>
      new Set(
        importsOf(code)
          .map((url) => url.split('?', 1)[0]!)
          .filter((url) => url.includes('/dep/')),
      );

    expect([depsOf(component), depsOf(pkg)]).toEqual([
      new Set(['/node_modules/dep/index.js']),
      new Set(['/node_modules/dep/index.js']),
    ]);
  });
});

describe('a linked package whose module a trait of pkg reads (#1003)', () => {
  /** A project whose `dep` is linked from outside `node_modules`. */
  const linked = async (row: Row, exportsHelper: boolean): Promise<string> => {
    const dir = await project(row, "pkg's version", { exportsHelper });
    await rename(join(dir, 'node_modules/dep'), join(dir, 'dep'));
    await symlink('../dep', join(dir, 'node_modules/dep'), 'dir');

    return dir;
  };

  it('should be served from the copy that pkg gets', async () => {
    const dir = await linked(ALIASED, true);

    expect(await servedPage(dir, await serve(dir, PAGE))).toEqual([
      'v2',
      ['v2'],
      true,
    ]);
  });

  it('should be served from its file when its exports does not name it and the optimizer excludes pkg', async () => {
    const { statuses, code } = await serve(await linked(SPREAD, false), PAGE, {
      optimizeDeps: { exclude: ['pkg'] },
    });

    expect(statuses).toEqual([200, 200, 200]);
    expect(importsOf(code)).toContain('/dep/helper.js');
  });
});

describe('a specifier that pkg writes (#1003)', () => {
  it.each(
    Object.entries(COMPONENT_HOSTS).filter(
      ([name]) => name !== "Vite's dev server",
    ),
  )(
    'should be written as it is with %s when it gives the component the same module',
    async (_name, host) => {
      const [aliased, own] = await Promise.all(
        [ALIASED, OWN].map(async (row) =>
          importsOf(await flattened(host, await project(row, "pkg's version"))),
        ),
      );

      expect([aliased, own]).toEqual([
        expect.arrayContaining(['dep/named.js', 'dep/helper.js']),
        expect.arrayContaining(['dep']),
      ]);
    },
  );

  it('should not take the component out of the build for a module that the build bundles', async () => {
    const dir = await project(SPREAD, "pkg's version");
    await LIBRARY_HOSTS['rolldown']!(dir, [/^dep\/helper\.js$/u]);

    expect(await readFile(join(dir, 'out/main.js'), 'utf8')).not.toMatch(
      /from ["']dep\/helper\.js["']/u,
    );
  });

  it('should reach a trait that the list also names by a path, where only a pattern of exports gives it', async () => {
    const dir = await project(
      {
        ...ALIASED,
        files: () => ({
          'index.js': REEXPORT,
          'index.d.ts': `import type { DepList } from 'dep';
import type { Named } from 'dep/named';
${REEXPORT}export type List = readonly [...DepList, typeof Named];
`,
        }),
      },
      "pkg's version",
      {
        files: packageAt(
          'node_modules/dep',
          {
            'index.js': "export { Named } from './src/named.js';\n",
            'index.d.ts': `import type { Named } from './src/named.js';
export { Named } from './src/named.js';
export type DepList = readonly [typeof Named];
`,
            'src/named.js': await builtTrait('/named.js', {
              '/named.js': reading('', "'v2'", 'v2'),
            }),
            'src/named.d.ts': NAMED_TYPES,
          },
          { './*': { types: './src/*.d.ts', default: './src/*.js' } },
        ),
      },
    );

    // The library has its own copy of dep, as it asks for.
    expect(
      await builtPage(LIBRARY_HOSTS['rolldown']!, dir, [/^pkg$/u]),
    ).toEqual(['v2', ['v2'], false]);
  });

  it.each(['[typeof Named, ...List]', '[...List, typeof Named]'])(
    'should not keep the component from a module of a trait that it also names itself, in the list %s',
    async (list) => {
      const dir = await project(
        {
          ...SPREAD,
          imports: `${LIST.imports}\nimport type { Named } from 'dep/named.js';`,
          list,
        },
        "pkg's version",
        { exportsHelper: false },
      );
      const page = await builtPage(LIBRARY_HOSTS['rolldown']!, dir, [
        /^pkg(?:\/|$)/u,
      ]);

      // The library has its own copy of dep, as it asks for.
      expect(page).toEqual(['v2', ['v2'], false]);
    },
  );
});

/** A component whose trait is in another directory of its own package. */
const IN_PROJECT: Row = {
  ...OWN,
  imports: "import type { Named } from './sub/named.ts';",
};

/** The trait of {@link IN_PROJECT}, and the page that prints its component. */
const inProject = (source: string): Files => ({
  'sub/named.ts': source,
  'main.ts': printing("import { Named } from './sub/named.ts';"),
});

describe('an import with a query (#1003)', () => {
  /** A project whose pkg reads version 2's text, and which has version 1's. */
  const withTexts = async (): Promise<string> => {
    const manifest = '{ "name": "dep", "version": "1.0.0", "type": "module" }';

    return await project(
      owning(reading("import text from 'dep/text.txt?raw';", 'text')),
      'its own version',
      {
        files: {
          'node_modules/dep/text.txt': 'v1',
          'node_modules/dep/package.json': manifest,
          'node_modules/pkg/node_modules/dep/text.txt': 'v2',
          'node_modules/pkg/node_modules/dep/package.json': manifest,
        },
      },
    );
  };

  it("should give the component the text that pkg gets in Vite's application build", async () => {
    const dir = await withTexts();

    expect(await builtPage(HOSTS["Vite's application build"]!, dir)).toEqual([
      'v2',
      ['own'],
      true,
    ]);
  });

  it('should be served from the file that pkg gets', async () => {
    const { statuses, code } = await serve(await withTexts(), PAGE);

    expect(statuses).toEqual([200, 200, 200]);
    expect(importsOf(code)).toContainEqual(
      expect.stringMatching(
        /^\/node_modules\/pkg\/node_modules\/dep\/text\.txt\?.*\braw\b/u,
      ),
    );
  });

  it("should be kept by a component of the trait's own package", async () => {
    const dir = await project(IN_PROJECT, "pkg's version", {
      files: {
        ...inProject(reading("import text from './text.txt?raw';", 'text')),
        'sub/text.txt': 'text',
      },
    });

    expect(await builtPage(HOSTS["Vite's application build"]!, dir)).toEqual([
      'text',
      ['own'],
      true,
    ]);
  });
});

/** The manifest of `pkg` with `fields`. */
const manifestOf = (fields: Readonly<Record<string, unknown>>): Files => ({
  'node_modules/pkg/package.json': JSON.stringify({
    name: 'pkg',
    version: '1.0.0',
    type: 'module',
    exports: { '.': entry('index') },
    ...fields,
  }),
});

describe('an import that gives a trait no file (#1003)', () => {
  const { rolldown: library } = LIBRARY_HOSTS;
  const app = HOSTS["Vite's application build"]!;
  const PATH = /^(?:node:)?path$/u;
  const PKG = /^pkg$/u;
  const BUILT_IN = owning(
    reading("import { basename } from 'path';", "basename('/a/built-in')"),
  );
  const RENAMED = owning(
    reading("import { basename } from '#n';", "basename('/a/built-in')"),
  );

  it.each([
    ['bundles', [PATH]],
    ['leaves external', [PATH, PKG]],
  ])(
    'should give the component the built-in that a trait of a package that the library %s reads',
    async (_name, external) => {
      const dir = await project(BUILT_IN, 'no dep');

      expect(await builtPage(library!, dir, external)).toEqual([
        'built-in',
        ['own'],
        true,
      ]);
    },
  );

  it('should give the component the virtual module that the trait reads', async () => {
    const dir = await project(
      owning(reading("import { text } from 'virtual:text';", 'text')),
      'no dep',
    );
    const virtual: Plugin = {
      name: 'virtual',
      resolveId: (id) => (id === 'virtual:text' ? '\0text' : null),
      load: (id) => (id === '\0text' ? "export const text = 'virtual';" : null),
    };

    expect(await builtPage(app, dir, [], [virtual])).toEqual([
      'virtual',
      ['own'],
      true,
    ]);
  });

  const OWN_NAME: Files = {
    'package.json':
      '{ "name": "project", "type": "module", "imports": { "#n": "./own.js" } }',
    'own.js': "export const basename = () => 'the project';\n",
  };

  it.each([
    ['bundles, and the project has the name too', [PATH], OWN_NAME],
    [
      'leaves external, and the project has the name too',
      [PATH, PKG],
      OWN_NAME,
    ],
    ['bundles', [PATH], {}],
    ['leaves external', [PATH, PKG], {}],
  ])(
    'should fail with trait-unresolved for a name of the imports of a package that the library %s',
    async (_name, external, files) => {
      const dir = await project(RENAMED, "pkg's version", {
        files: { ...manifestOf({ imports: { '#n': 'path' } }), ...files },
      });

      await expect(library!(dir, external)).rejects.toThrow(
        /\(trait-unresolved\): .*Named.*, imported from #n,/u,
      );
    },
  );

  it("should fail with trait-unresolved on the dev server for a name of the package's imports", async () => {
    const dir = await project(RENAMED, "pkg's version", {
      files: { ...manifestOf({ imports: { '#n': 'path' } }), ...OWN_NAME },
    });
    const { statuses, errors } = await serve(dir, PAGE);

    expect(statuses).toEqual([200, 200, 500]);
    expect(errors).toMatch(/\(trait-unresolved\): .*imported from #n,/u);
  });

  it("should be kept by a component of the trait's own package for a name of its imports", async () => {
    const dir = await project(IN_PROJECT, "pkg's version", {
      files: {
        ...inProject(
          reading("import { basename } from '#n';", "basename('/a/built-in')"),
        ),
        'package.json':
          '{ "name": "project", "type": "module", "imports": { "#n": "path" } }',
      },
    });

    expect(await builtPage(library!, dir, [PATH])).toEqual([
      'built-in',
      ['own'],
      true,
    ]);
  });

  /** A project with `dep`, whose `pkg` gets an empty module in its place. */
  const withoutDep = async (): Promise<string> =>
    await project(
      owning(reading("import dep from 'dep';", 'String(dep)')),
      "pkg's version",
      {
        files: {
          ...manifestOf({ browser: { dep: false } }),
          'node_modules/dep/index.js': "export default 'the project';\n",
        },
      },
    );

  it("should not be the project's package where the browser field of the trait's package leaves it out", async () => {
    await expect(app(await withoutDep())).rejects.toThrow(
      /\(trait-unresolved\): .*Named.*, imported from dep,/u,
    );
  });

  it("should not be served as the project's package, nor registered, where the browser field leaves it out", async () => {
    const dir = await withoutDep();
    const served = await serve(dir, PAGE);

    expect(served.statuses).toEqual([200, 200, 500]);
    expect(served.errors).toMatch(
      /\(trait-unresolved\): .*imported from dep,/u,
    );
    expect(entryPaths(dir, served)).toEqual(
      new Set(['node_modules/pkg/index.js']),
    );
  });
});

/** What the component's method and the trait's own give in the module runner. */
const entryOf = (from: string): Files => ({
  'entry.ts': `import { Named } from '${from}';
import { C } from './component.ts';
const c = new C();
export const result = [c.hi(), new Named().hi(), c instanceof Named];
`,
});

/** What {@link entryOf}'s entry gives. */
const ranOnServer = async (
  dir: string,
  config?: InlineConfig,
): Promise<unknown> => {
  const { result } = await loadOnServer(dir, '/entry.ts', config);

  return result;
};

describe('a module that a plugin of the project makes for a trait (#1003)', () => {
  const { rolldown: library } = LIBRARY_HOSTS;
  const app = HOSTS["Vite's application build"]!;
  const UNRESOLVED = /\(trait-unresolved\): .*Named.*, imported from /u;

  /** A plugin that gives `specifier` the id `idFor(importer)`. */
  const making = (
    specifier: string,
    idFor: (importer: string) => string,
  ): Plugin => {
    const made = new Set<string>();

    return {
      name: 'making',
      enforce: 'pre',
      resolveId: (id, importer) => {
        if (id !== specifier) {
          return null;
        }
        const result = idFor(importer!);
        made.add(result);

        return result;
      },
      load: (id) =>
        made.has(id)
          ? `export const text = ${JSON.stringify(id.includes('component') ? "the component's" : 'made')};`
          : null,
    };
  };

  /** A plugin that makes a module of each `text.js`, in place of the file. */
  const TEXTS: Plugin = {
    name: 'texts',
    enforce: 'pre',
    resolveId: (id, importer) =>
      id.endsWith('/text.js')
        ? `${normalizePath(join(dirname(importer!), id))}?made`
        : null,
    load: (id) =>
      id.endsWith('/text.js?made') ? "export const text = 'made';" : null,
  };

  /** The plugins of a dev server with `plugin`. */
  const withPlugin = (plugin: Plugin): InlineConfig => ({
    plugins: [plugin, viteTraitsPlugin()],
  });

  /** A project whose own trait reads `text` of `specifier`. */
  const readingText = async (
    specifier: string,
    files: Files = {},
  ): Promise<string> =>
    await project(IN_PROJECT, "pkg's version", {
      files: {
        ...inProject(reading(`import { text } from '${specifier}';`, 'text')),
        ...entryOf('./sub/named.ts'),
        'real.js': "export const text = 'the file';\n",
        'node_modules/dep/index.js': "export const text = 'the file';\n",
        ...files,
      },
    });

  /** The specifier, the id that a project's plugin gives it, and what Node runs. */
  const FORMS: ReadonlyArray<
    readonly [string, string, (dir: string) => string, string]
  > = [
    ['a virtual module', 'virtual:t', () => '\0t', 'made'],
    ['a path where no file is', 'virtual:t', () => '/__t.js', 'made'],
    [
      'a module in place of an installed package',
      'dep',
      () => '\0dep',
      'the file',
    ],
    [
      "a file's path with a query",
      'virtual:t',
      (dir) => `${normalizePath(dir)}/real.js?x`,
      'made',
    ],
    [
      'a path in node_modules with a query',
      'virtual:t',
      (dir) => `${normalizePath(dir)}/node_modules/dep/index.js?x`,
      'made',
    ],
  ];

  it.each(FORMS)(
    "should be the component's in Vite's application build, for %s",
    async (_name, specifier, idIn) => {
      const dir = await readingText(specifier);
      const plugin = making(specifier, () => idIn(dir));

      expect(await builtPage(app, dir, [], [plugin])).toEqual([
        'made',
        ['own'],
        true,
      ]);
    },
  );

  it.each(FORMS)(
    "should be the component's on the dev server, for %s",
    async (_name, specifier, idIn) => {
      const dir = await readingText(specifier);
      const plugin = making(specifier, () => idIn(dir));
      const { statuses, code } = await servedImport(dir, withPlugin(plugin));

      expect(statuses).toEqual([200, 200, 200, 200]);
      expect(code).toContain('"made"');
    },
  );

  it.each(FORMS)(
    "should be the component's in the module runner as the trait's own class has it, for %s",
    async (_name, specifier, idIn, text) => {
      const dir = await readingText(specifier);
      const plugin = making(specifier, () => idIn(dir));

      expect(await ranOnServer(dir, withPlugin(plugin))).toEqual([
        text,
        text,
        true,
      ]);
    },
  );

  /** A specifier that gives the component another module than the trait. */
  const DIVIDED: ReadonlyArray<
    readonly [string, string, (importer: string) => string]
  > = [
    [
      'another module for the component',
      'virtual:t',
      (importer) => (importer.includes('component') ? '\0component' : '\0t'),
    ],
    [
      'another query of one file for the component',
      'virtual:t',
      (importer) =>
        importer.includes('component')
          ? `${normalizePath(join(dirname(importer), 'real.js'))}?component`
          : `${normalizePath(join(dirname(importer), '../real.js'))}?t`,
    ],
    ['a relative import of no file', './gen.js', () => '/__gen.js'],
  ];

  it.each(DIVIDED)(
    "should fail with trait-unresolved in Vite's application build, for %s",
    async (_name, specifier, idFor) => {
      const dir = await readingText(specifier);

      await expect(app(dir, [], [making(specifier, idFor)])).rejects.toThrow(
        UNRESOLVED,
      );
    },
  );

  it.each(DIVIDED)(
    'should fail with trait-unresolved on the dev server, for %s',
    async (_name, specifier, idFor) => {
      const dir = await readingText(specifier);
      const config = withPlugin(making(specifier, idFor));
      const { statuses, errors } = await serve(dir, PAGE, config);

      expect(statuses).toEqual([200, 200, 500]);
      expect(errors).toMatch(UNRESOLVED);
    },
  );

  it.each(DIVIDED)(
    'should fail with trait-unresolved in the module runner, for %s',
    async (_name, specifier, idFor) => {
      const dir = await readingText(specifier);

      await expect(
        ranOnServer(dir, withPlugin(making(specifier, idFor))),
      ).rejects.toThrow(UNRESOLVED);
    },
  );

  it("should be reached by the component's own relative import when that gives it", async () => {
    const dir = await readingText('./text.js', {
      'sub/text.js': "export const text = 'the file';\n",
    });
    expect(await builtPage(app, dir, [], [TEXTS])).toEqual([
      'made',
      ['own'],
      true,
    ]);
  });

  it('should fail with trait-unresolved for a relative import that gives nothing', async () => {
    await expect(app(await readingText('./gen.js'))).rejects.toThrow(
      UNRESOLVED,
    );
  });

  /** A project whose pkg reads `text` of `specifier`. */
  const packageReading = async (
    specifier: string,
    layout: Layout,
    files: Files = {},
  ): Promise<string> =>
    await project(
      owning(reading(`import { text } from '${specifier}';`, 'text')),
      layout,
      { files: { ...entryOf('pkg'), ...files } },
    );

  it('should fail with trait-unresolved for a relative import of a package that the library leaves external', async () => {
    const dir = await packageReading('./text.js', "pkg's version", {
      'node_modules/pkg/text.js': "export const text = 'the file';\n",
    });

    await expect(library!(dir, [/^pkg$/u], [TEXTS])).rejects.toThrow(
      UNRESOLVED,
    );
  });

  it('should fail with trait-unresolved for a relative import of a package in the module runner', async () => {
    const dir = await packageReading('./text.js', "pkg's version", {
      'node_modules/pkg/text.js': "export const text = 'the file';\n",
    });

    await expect(ranOnServer(dir, withPlugin(TEXTS))).rejects.toThrow(
      UNRESOLVED,
    );
  });

  it('should fail with trait-unresolved in the module runner when Node has another version of the package in its place', async () => {
    const text = (version: string): Files => ({
      'index.js': `export const text = '${version}';\n`,
    });
    const dir = await packageReading('dep', 'its own version', {
      ...packageAt('node_modules/dep', text('v1')),
      ...packageAt('node_modules/pkg/node_modules/dep', text('v2')),
    });

    await expect(
      ranOnServer(dir, withPlugin(making('dep', () => '\0dep'))),
    ).rejects.toThrow(UNRESOLVED);
  });
});

describe('a package with the name of a built-in that a trait of pkg reads (#1003)', () => {
  const PATH = /^(?:node:)?path$/u;
  const PKG = /^pkg$/u;
  const at = (dir: string, version: string): Files =>
    packageAt(`${dir}/node_modules/path`, {
      'index.js': `export const basename = () => '${version}';\n`,
    });
  const ONE = at('.', 'v2');
  const OWN_COPY = at('node_modules/pkg', 'v2');
  const TWO: ReadonlyArray<readonly [string, Files]> = [
    ['has its own version', { ...at('.', 'v1'), ...OWN_COPY }],
    ["can't reach it", OWN_COPY],
  ];
  const LIBRARIES: ReadonlyArray<readonly [string, Host, readonly RegExp[]]> = [
    ['rolldown that bundles pkg', LIBRARY_HOSTS['rolldown']!, [PATH]],
    [
      'rolldown that leaves pkg external',
      LIBRARY_HOSTS['rolldown']!,
      [PATH, PKG],
    ],
    ['tsdown and its default platform', tsdownFor(), [PATH]],
  ];

  const withPath = async (files: Files, specifier = 'path'): Promise<string> =>
    await project(
      owning(
        reading(
          `import { basename } from '${specifier}';`,
          "basename('/a/built-in')",
        ),
      ),
      "pkg's version",
      { files: { ...entryOf('pkg'), ...files } },
    );

  it.each(
    LIBRARIES.flatMap(([name, host, external]) =>
      TWO.map(([has, files]) => [name, has, host, external, files] as const),
    ),
  )(
    'should fail with trait-unresolved in a library of %s, when the project %s',
    async (_name, _has, host, external, files) => {
      await expect(host(await withPath(files), external)).rejects.toThrow(
        /\(trait-unresolved\): .*Named.*, imported from path,/u,
      );
    },
  );

  it.each(LIBRARIES)(
    'should be imported by its name in a library of %s, when the project has the same version',
    async (_name, host, external) => {
      const dir = await withPath(ONE);
      await host(dir, external);

      expect(await readFile(join(dir, 'out/main.js'), 'utf8')).toMatch(
        /from ["']path["']/u,
      );
    },
  );

  it.each(TWO)(
    "should be of pkg's version in Vite's application build, when the project %s",
    async (_has, files) => {
      const dir = await withPath(files);

      expect(await builtPage(HOSTS["Vite's application build"]!, dir)).toEqual([
        'v2',
        ['own'],
        true,
      ]);
    },
  );

  it.each(TWO)(
    "should be the built-in in Vite's build for a server, when the project %s",
    async (_has, files) => {
      expect(
        await builtPage(applicationFor(true), await withPath(files)),
      ).toEqual(['built-in', ['own'], true]);
    },
  );

  it.each(
    TWO.flatMap(([has, files]) =>
      Object.entries<InlineConfig['ssr']>({
        'the default configuration': {},
        'noExternal for pkg': { noExternal: ['pkg'] },
        "the optimizer's discovery": { optimizeDeps: { noDiscovery: false } },
      }).map(([name, ssr]) => [name, has, ssr, files] as const),
    ),
  )(
    'should be the built-in in the module runner with %s, when the project %s',
    async (_name, _has, ssr, files) => {
      expect(await ranOnServer(await withPath(files), { ssr })).toEqual([
        'built-in',
        'built-in',
        true,
      ]);
    },
  );

  it("should fail with trait-unresolved in a library when the project has one and pkg, which is linked, doesn't reach it", async () => {
    const dir = await withPath(ONE);
    const pkg = join(await mkdtemp(join(root, 'linked-')), 'pkg');
    await rename(join(dir, 'node_modules/pkg'), pkg);
    await symlink(pkg, join(dir, 'node_modules/pkg'), 'dir');

    await expect(LIBRARY_HOSTS['rolldown']!(dir, [PATH])).rejects.toThrow(
      /\(trait-unresolved\): .*Named.*, imported from path,/u,
    );
  });

  it('should be the built-in in a library when pkg names it with node:', async () => {
    const dir = await withPath(TWO[0]![1], 'node:path');

    expect(await builtPage(LIBRARY_HOSTS['rolldown']!, dir, [PATH])).toEqual([
      'built-in',
      ['own'],
      true,
    ]);
  });

  it("should be of pkg's version in an environment of a server that has no built-ins", async () => {
    const config: InlineConfig = {
      ssr: { target: 'webworker', noExternal: true },
      environments: { ssr: { resolve: { builtins: [] } } },
    };

    expect(await ranOnServer(await withPath(TWO[0]![1]), config)).toEqual([
      'v2',
      'v2',
      true,
    ]);
  });

  it('should be served by its name when a plugin of the project gives the page a module for it', async () => {
    const dir = await withPath({
      'polyfill.js': "export const basename = () => 'polyfill';\n",
    });
    const polyfill: Plugin = {
      name: 'polyfill',
      enforce: 'pre',
      resolveId: (id) =>
        id === 'path' ? normalizePath(join(dir, 'polyfill.js')) : null,
    };
    const { statuses, code } = await serve(dir, PAGE, {
      plugins: [polyfill, viteTraitsPlugin()],
    });

    expect(statuses).toEqual([200, 200, 200]);
    expect(importsOf(code)).toContain('/polyfill.js');
  });

  it("should be the empty module of a page when pkg's browser field leaves out the built-in", async () => {
    const dir = await project(
      owning(reading("import path from 'path';", 'typeof path')),
      "pkg's version",
      { files: manifestOf({ browser: { path: false } }) },
    );

    expect(await builtPage(HOSTS["Vite's application build"]!, dir)).toEqual([
      'object',
      ['own'],
      true,
    ]);
  });
});

describe('a package that stays external and exports its module only for a browser (#1003)', () => {
  const browserOnly = (dir: string): Files => ({
    [`${dir}/package.json`]: JSON.stringify({
      name: 'dep',
      version: '1.0.0',
      type: 'module',
      exports: BROWSER_ONLY,
    }),
  });
  const { rolldown: library } = LIBRARY_HOSTS;

  it('should fail with trait-unresolved when the project has another version', async () => {
    const dir = await project(OWN, 'its own version', {
      files: {
        ...browserOnly('node_modules/dep'),
        ...browserOnly('node_modules/pkg/node_modules/dep'),
      },
    });

    await expect(library!(dir, [/^dep$/u])).rejects.toThrow(
      /\(trait-unresolved\): .*Named.*, imported from dep,/u,
    );
  });

  it('should be imported by its name when the project has the same version', async () => {
    const dir = await project(OWN, "pkg's version", {
      files: browserOnly('node_modules/dep'),
    });
    await library!(dir, [/^dep$/u]);

    expect(await readFile(join(dir, 'out/main.js'), 'utf8')).toMatch(
      /from ["']dep["']/u,
    );
  });
});

describe('traits of two packages with one relative specifier (#1003)', () => {
  it('should each call the function of their own package', async () => {
    const other = named('./helper.js', 'other')
      .replace('Named', 'Other')
      .replace('hi()', 'ho()');
    const dir = await project(
      {
        ...owning(named('./helper.js', 'own')),
        imports: `${OWN.imports}\nimport type { Other } from 'other';`,
        list: '[typeof Named, typeof Other]',
      },
      "pkg's version",
      {
        files: {
          'node_modules/pkg/helper.js': "export const help = () => 'pkg';\n",
          ...packageAt('node_modules/other', {
            'index.js': await builtTrait('/index.js', { '/index.js': other }),
            'index.d.ts': NAMED_TYPES.replace('Named', 'Other').replace(
              'hi()',
              'ho()',
            ),
            'helper.js': "export const help = () => 'other';\n",
          }),
          'main.ts': `import { C } from './component.ts';
const c = new C();
console.log(JSON.stringify([c.hi(), c.ho()]));
`,
        },
      },
    );

    expect(await builtPage(LIBRARY_HOSTS['rolldown']!, dir)).toEqual([
      'pkg',
      'other',
    ]);
  });
});

describe("a component in Vite's module runner (#1003)", () => {
  /** What the page's entry gives, and how often it evaluated `dep`'s function. */
  const loaded = async (
    dir: string,
    config?: InlineConfig,
  ): Promise<readonly [result: unknown, evaluations: number]> => {
    const counter = globalThis as { evaluations?: number };
    counter.evaluations = 0;
    const { result } = await loadOnServer(dir, '/entry.ts', config);

    return [result, counter.evaluations];
  };
  const ENTRY: Files = {
    'entry.ts': `import { Named } from 'pkg';
import { C } from './component.ts';
const c = new C();
export const result = [c.hi(), C.names, c instanceof Named];
`,
  };

  it.each(ROWS)(
    'should share the one instance of the modules of pkg, for %s',
    async (_name, row) => {
      const dir = await project(row, "pkg's version", { files: ENTRY });

      expect(await loaded(dir)).toEqual([['v2', row.names, true], 1]);
    },
  );

  it.each<readonly [string, InlineConfig['ssr']]>([
    ['optimizeDeps.include', { optimizeDeps: { include: ['pkg'] } }],
    ['discovery', { optimizeDeps: { noDiscovery: false } }],
    ['noExternal for pkg alone', { noExternal: ['pkg'] }],
  ])(
    'should share the one instance of the modules of pkg with %s',
    async (_name, ssr) => {
      const dir = await project(ALIASED, "pkg's version", { files: ENTRY });

      expect(await loaded(dir, { ssr })).toEqual([['v2', ['v2'], true], 1]);
    },
  );

  it.each(
    ROWS.flatMap(([name, row]) =>
      DIFFERENT.map((layout) => [name, layout, row] as const),
    ),
  )(
    'should get the version that pkg gets, for %s, when the project has %s',
    async (_name, layout, row) => {
      const dir = await project(row, layout, { files: ENTRY });

      expect(await loaded(dir)).toEqual([
        ['v2', row.names, expect.any(Boolean)],
        2,
      ]);
    },
  );

  it.each([
    ["pkg's trait in its list", 'pkg'],
    ["a trait of dep in a list that pkg's list spreads", 'dep'],
  ])(
    'should share the one instance of a module that only a pattern of exports gives, for %s',
    async (_name, owner) => {
      const PATTERN = {
        './*': { types: './src/*.d.ts', default: './src/*.js' },
      };
      const listing = {
        'index.js': "export { Named } from './src/named.js';\n",
        'index.d.ts': `import type { Named } from './src/named.js';
export { Named } from './src/named.js';
export type List = readonly [typeof Named];
`,
        'src/named.js': await builtTrait('/named.js', {
          '/named.js': named('./helper.js', 'v2'),
        }),
        'src/named.d.ts': NAMED_TYPES,
        'src/helper.js': `globalThis.evaluations = (globalThis.evaluations ?? 0) + 1;
export const help = () => 'v2';
`,
      };
      const dir = await project(
        {
          ...LIST,
          files: () => ({
            'index.js': REEXPORT,
            'index.d.ts': `import type { List as DepList } from 'dep';
${REEXPORT}export type List = readonly [...DepList];
`,
          }),
          names: ['v2'],
          written: ['./src/named.js', 'dep/index.d.ts'],
        },
        "pkg's version",
        {
          files: {
            ...packageAt(`node_modules/${owner}`, listing, PATTERN),
            ...ENTRY,
          },
        },
      );

      expect(await loaded(dir)).toEqual([['v2', ['v2'], true], 1]);
    },
  );

  it('should share the one instance of another version than the project has with noExternal for both', async () => {
    const dir = await project(ALIASED, 'its own version', { files: ENTRY });

    expect(await loaded(dir, { ssr: { noExternal: ['pkg', 'dep'] } })).toEqual([
      ['v2', ['v2'], true],
      1,
    ]);
  });

  it('should share the one instance of another version from the second start with noExternal and discovery', async () => {
    const dir = await project(ALIASED, 'its own version', { files: ENTRY });
    const ssr = {
      noExternal: true,
      optimizeDeps: { noDiscovery: false },
    } as const;
    // The optimizer finds the module late, and Vite asks for a reload.
    await expect(loaded(dir, { ssr })).rejects.toThrow('page reload');

    expect(await loaded(dir, { ssr })).toEqual([['v2', ['v2'], true], 1]);
  });
});
