import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer, type InlineConfig, type Logger } from 'vite';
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

/** Each place that Vite can keep the optimizer's copies in. */
const CACHES: ReadonlyArray<readonly [string, string]> = [
  ['the default cacheDir', 'node_modules/.vite'],
  ['cacheDir outside node_modules', '.cache/vite'],
];

const dirs: string[] = [];

afterEach(async () => {
  await Promise.all(
    dirs.splice(0).map((dir) => rm(dir, { recursive: true, force: true })),
  );
});

/**
 * A project whose page loads `/component.ts`, with the package `pkg`, whose files
 * are `pkg`, installed. `exports` maps a subpath to a file's name without `.js`.
 */
async function project(
  source: string,
  pkg: Readonly<Record<string, string>>,
  exports: Readonly<Record<string, string>> = { '.': 'index' },
): Promise<string> {
  const dir = await mkdtemp(join(fileURLToPath(FIXTURES), 'gen-'));
  dirs.push(dir);
  const files: Record<string, string> = {
    'package.json': '{ "name": "project", "type": "module" }',
    'index.html': '<script type="module" src="/main.ts"></script>',
    'main.ts': "import './component.ts';\n",
    'named.ts': TRAIT,
    'component.ts': source,
    'node_modules/pkg/package.json': JSON.stringify({
      name: 'pkg',
      version: '1.0.0',
      type: 'module',
      exports: Object.fromEntries(
        Object.entries(exports).map(([subpath, file]) => [
          subpath,
          { types: `./${file}.d.ts`, default: `./${file}.js` },
        ]),
      ),
    }),
    ...Object.fromEntries(
      Object.entries(pkg).map(([name, text]) => [
        `node_modules/pkg/${name}`,
        text,
      ]),
    ),
  };
  await Promise.all(
    Object.entries(files).map(async ([name, text]) => {
      const path = join(dir, name);
      await mkdir(dirname(path), { recursive: true });
      await writeFile(path, text);
    }),
  );

  return dir;
}

/** What the dev server answered, and the errors that it logged. */
type Served = Readonly<{
  statuses: readonly number[];
  /** The text of the last path. */
  code: string;
  errors: string;
}>;

/** Starts a dev server on `dir` and asks for `paths` in turn, as a page does. */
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
    server: { host: '127.0.0.1', port: 0 },
    ...config,
  });
  try {
    await server.listen();
    const statuses: number[] = [];
    let code = '';
    for (const path of paths) {
      // A page asks for a module once it has the one that imports it.
      // oxlint-disable-next-line no-await-in-loop
      const response = await fetch(
        new URL(path, server.resolvedUrls!.local[0]),
        {
          headers: { accept: path === '/' ? 'text/html' : '*/*' },
        },
      );
      statuses.push(response.status);
      // oxlint-disable-next-line no-await-in-loop
      code = await response.text();
    }

    return { statuses, code, errors: errors.join('\n') };
  } finally {
    await server.close();
  }
}

const PAGE = ['/', '/main.ts', '/component.ts'];

/** The URLs that served module `code` imports. */
function importsOf(code: string): string[] {
  return [...code.matchAll(/ from "([^"]+)"/gu)].map(([, url]) => url!);
}

/** A package's built module of the trait. */
async function builtTrait(): Promise<string> {
  const { code } = await transform('/named.js', {
    files: {
      '/named.js': TRAIT.replace(': readonly string[]', '').replace(
        'readonly ',
        '',
      ),
    },
  });

  return code;
}

describe.each(CACHES)('a pre-bundled package with %s', (_, cache) => {
  const cached = (dir: string): InlineConfig => ({
    cacheDir: join(dir, cache),
  });

  it("should serve a component over the package's base on the first start", async () => {
    const dir = await project(OVER_PACKAGE_BASE, {
      'index.js': base("['base']"),
      'index.d.ts': baseTypes('readonly string[]'),
    });
    const { statuses, code, errors } = await serve(dir, PAGE, cached(dir));

    expect({
      statuses,
      errors,
      merged: code.includes('names = [...Base.names ?? [], ...__mxflat_lnk_'),
    }).toEqual({ statuses: [200, 200, 200], errors: '', merged: true });
  });

  it("should serve a component with the package's trait on the first start", async () => {
    const dir = await project(
      component("import { Named } from 'pkg';\nclass Base {}"),
      { 'index.js': await builtTrait(), 'index.d.ts': TRAIT_TYPES },
    );
    const { statuses, code, errors } = await serve(dir, PAGE, cached(dir));

    expect({
      statuses,
      errors,
      merged: code.includes('names = [...Base.names ?? [], ...__mxflat_lnk_'),
    }).toEqual({ statuses: [200, 200, 200], errors: '', merged: true });
  });

  it("should refuse a static that the package's .d.ts declares as a tuple, at the .d.ts", async () => {
    const dir = await project(OVER_PACKAGE_BASE, {
      'index.js': base("['base']"),
      'index.d.ts': baseTypes("readonly ['base']"),
    });
    const { statuses, errors } = await serve(dir, PAGE, cached(dir));

    expect(statuses).toEqual([200, 200, 500]);
    expect(errors).toContain(
      `(static-kind): Base.names is declared as a tuple, which doesn't merge, at ${dir}/node_modules/pkg/index.d.ts:2:3`,
    );
  });

  it("should merge a static that the package's .d.ts declares as an array over a call's result", async () => {
    const dir = await project(OVER_PACKAGE_BASE, {
      'index.js': `const list = () => ['base'];\n${base('list()')}`,
      'index.d.ts': baseTypes('readonly string[]'),
    });
    const { statuses, code } = await serve(dir, PAGE, cached(dir));

    expect([
      statuses[2],
      code.includes('names = [...Base.names ?? [], ...__mxflat_lnk_'),
    ]).toEqual([200, true]);
  });

  it("should place an error about a refused value in the package's own file", async () => {
    const dir = await project(OVER_PACKAGE_BASE, {
      'index.js': base('new Map()'),
    });
    const { statuses, errors } = await serve(dir, PAGE, cached(dir));

    expect(statuses).toEqual([200, 200, 500]);
    expect(errors).toContain(`, at ${dir}/node_modules/pkg/index.js:2:3`);
    expect(errors).not.toContain('/deps/');
  });

  it('should give the component the instance of the package that another module gets', async () => {
    const dir = await project(OVER_PACKAGE_BASE, {
      'index.js': base("['base']"),
      'index.d.ts': baseTypes('readonly string[]'),
    });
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

  it("should link a trait that the package's own tuple alias lists to the copy", async () => {
    const dir = await project(
      component("import type { List } from 'pkg';\nclass Base {}", '...List'),
      {
        'index.js': 'export {};\n',
        'index.d.ts':
          "import type { Named } from './named.js';\nexport type List = readonly [typeof Named];\n",
        'named.js': await builtTrait(),
        'named.d.ts': TRAIT_TYPES,
      },
      { '.': 'index', './named': 'named' },
    );
    const { statuses, code } = await serve(dir, PAGE, cached(dir));
    const linked = importsOf(code).filter((url) => url.includes('named'));

    expect(statuses).toEqual([200, 200, 200]);
    expect(new Set(linked.map((url) => url.split('?', 1)[0]))).toEqual(
      new Set([`/${cache}/deps/pkg_named.js`]),
    );
  });

  it("should link a trait that the module of the package's tuple alias declares to the copy", async () => {
    const dir = await project(
      component("import type { List } from 'pkg';\nclass Base {}", '...List'),
      {
        'index.js': await builtTrait(),
        'index.d.ts': `${TRAIT_TYPES}export type List = readonly [typeof Named];\n`,
      },
    );
    const { statuses, code } = await serve(dir, PAGE, cached(dir));
    const linked = importsOf(code).filter((url) => url.includes('pkg'));

    expect(statuses).toEqual([200, 200, 200]);
    expect(new Set(linked.map((url) => url.split('?', 1)[0]))).toEqual(
      new Set([`/${cache}/deps/pkg.js`]),
    );
  });

  it("should serve the optimizer's copy as the optimizer wrote it", async () => {
    // The plugin refuses this use of `trait` in a module that it transforms.
    const dir = await project("import 'pkg';\n", {
      'index.js': `import { trait } from '${COMPOSITION}';\nexport const use = () => trait(1);\n`,
    });
    const { statuses, errors } = await serve(
      dir,
      [...PAGE, `/${cache}/deps/pkg.js`],
      { ...cached(dir), optimizeDeps: { exclude: ['@ydinjs/core'] } },
    );

    expect([statuses, errors]).toEqual([[200, 200, 200, 200], '']);
  });
});
