import { cp, mkdtemp, readFile, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { rolldown } from 'rolldown';
import { build as tsdown } from 'tsdown';
import { build as vite } from 'vite';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { viteTraitsPlugin } from '../src/plugin.ts';
import { FIXTURES } from './helpers.ts';
import { COMPOSITION, EXTERNAL, project } from './hosts.ts';

/**
 * A library that composes the traits and the bases of an installed package,
 * which its build leaves external (#995).
 */
const PACKAGE = 'published';
/** A package that has a copy of its own of the first one. */
const MIDDLE = 'middle';
/** What the builds with no `dependencies` of their own to read leave out. */
const LEFT_OUT = [...EXTERNAL, new RegExp(`^(?:${PACKAGE}|${MIDDLE})/`, 'u')];
const TSCONFIG = fileURLToPath(new URL('../tsconfig.json', import.meta.url));

/** The package's source, which is built as its author builds it. */
const PUBLISHED = `import { bound, trait, type Bound } from '${COMPOSITION}';
const TBase: Bound<object> = bound();

@trait
export class Described extends TBase {
  static readonly names: readonly string[] = ['described'];
  describe(): string { return 'described'; }
}

@trait
export class Listed extends TBase {
  listed(): string { return 'listed'; }
}

export type List = readonly [typeof Described, typeof Listed];

export class Base {
  static readonly names: readonly string[] = ['base'];
}
`;

/** A module of the package that reaches one of the traits by a relative path. */
const LISTS = `import type { Described } from './traits.ts';
export type Again = readonly [typeof Described];
`;

/** What a row reads of the class that the built library exports. */
type Built = Readonly<{
  dir: string;
  text: string;
  Component: (abstract new () => object) & { names?: readonly string[] };
  instance: { describe?(): string; listed?(): string };
}>;

/** What `exports` gives for the package's subpaths. */
type Exports = Readonly<
  Record<string, Readonly<{ types: string; import: string }>>
>;

const TRAITS = { types: './traits.d.ts', import: './traits.js' };
const LISTED = { types: './lists.d.ts', import: './lists.js' };

/** The package's modules, each exported by its path. */
const BY_PATH: Exports = { './traits.js': TRAITS, './lists.js': LISTED };

/** The package's traits given by a pattern alone, whose subpath isn't a path. */
const BY_PATTERN: Exports = {
  './lists.js': LISTED,
  './by/*.js': { types: './*.d.ts', import: './*.js' },
};

/** Builds the library with rolldown, which leaves `external` out. */
async function rolldownBuild(
  dir: string,
  external: Array<RegExp | string>,
): Promise<void> {
  const bundle = await rolldown({
    input: join(dir, 'component.ts'),
    external,
    plugins: viteTraitsPlugin(),
    logLevel: 'silent',
  });
  await bundle.write({ dir: join(dir, 'out'), format: 'es' });
  await bundle.close();
}

/** Builds `component.ts` of a library into its `out` directory. */
type LibraryHost = (dir: string) => Promise<unknown>;

const HOSTS: Readonly<Record<string, LibraryHost>> = {
  // Its default leaves a package of `dependencies` external.
  tsdown: async (dir) =>
    await tsdown({
      config: false,
      cwd: dir,
      entry: join(dir, 'component.ts'),
      outDir: join(dir, 'out'),
      format: 'esm',
      platform: 'neutral',
      tsconfig: TSCONFIG,
      dts: false,
      plugins: viteTraitsPlugin(),
      logLevel: 'silent',
    }),
  rolldown: async (dir) => {
    await rolldownBuild(dir, LEFT_OUT);
  },
  Vite: async (dir) =>
    await vite({
      root: dir,
      configFile: false,
      logLevel: 'silent',
      plugins: viteTraitsPlugin(),
      build: {
        outDir: join(dir, 'out'),
        minify: false,
        lib: {
          entry: join(dir, 'component.ts'),
          formats: ['es'],
          fileName: 'component',
        },
        rolldownOptions: { external: LEFT_OUT },
      },
    }),
};

let root: string;

beforeAll(async () => {
  root = await mkdtemp(join(fileURLToPath(FIXTURES), 'gen-external-'));
});

afterAll(async () => {
  await rm(root, { recursive: true, force: true });
});

/** A library with the package installed. `files` are more files of it. */
async function library(
  component: string,
  exports: Exports = BY_PATH,
  files: Readonly<Record<string, string>> = {},
): Promise<string> {
  const dir = await project(root, {
    'package.json': JSON.stringify({
      name: 'library',
      version: '1.0.0',
      type: 'module',
      dependencies: {
        [PACKAGE]: '1.0.0',
        [MIDDLE]: '1.0.0',
        '@ydinjs/core': '1.0.0',
      },
    }),
    'component.ts': `import { bound, compose, trait, type Bound, type Composed } from '${COMPOSITION}';\n${component}`,
    'traits.ts': PUBLISHED,
    'lists.ts': LISTS,
    [`node_modules/${PACKAGE}/package.json`]: JSON.stringify({
      name: PACKAGE,
      version: '1.0.0',
      type: 'module',
      exports,
      imports: { '#described': './traits.js' },
    }),
    ...files,
  });
  await tsdown({
    config: false,
    cwd: dir,
    entry: [join(dir, 'traits.ts'), join(dir, 'lists.ts')],
    outDir: join(dir, 'node_modules', PACKAGE),
    clean: false,
    format: 'esm',
    fixedExtension: false,
    platform: 'neutral',
    tsconfig: TSCONFIG,
    dts: true,
    plugins: viteTraitsPlugin(),
    logLevel: 'silent',
  });

  return dir;
}

/** Builds the component of a library, and reads the class that it exports. */
async function builtBy(host: LibraryHost, dir: string): Promise<Built> {
  await host(dir);
  const file = join(dir, 'out/component.js');
  const { Component } = (await import(pathToFileURL(file).href)) as {
    Component: new () => Built['instance'];
  };

  return {
    dir,
    text: await readFile(file, 'utf8'),
    Component,
    instance: new Component(),
  };
}

/** A component that composes list `name` of the package's `module`. */
function overList(name: string, module: string): string {
  return `import type { ${name} } from '${PACKAGE}/${module}';
class Base {}
const B: Composed<typeof Base, ${name}> = compose(Base);
export class Component extends B {}
`;
}

/** Expects the class to have the package's own trait, and no copy of it. */
async function expectNoCopy({ dir, text, instance }: Built): Promise<void> {
  const { Described } = (await import(
    pathToFileURL(join(dir, 'node_modules', PACKAGE, 'traits.js')).href
  )) as { Described: abstract new () => object };

  expect(text).not.toContain('Symbol("Described")');
  expect(instance).toBeInstanceOf(Described);
}

/** Expects the package's own trait, imported from its `subpath`. */
async function expectImported(built: Built, subpath: string): Promise<void> {
  expect(built.text).toContain(`from "${PACKAGE}/${subpath}"`);
  await expectNoCopy(built);
}

describe.each(Object.entries(HOSTS))(
  'an installed package that a build with %s leaves external (#995)',
  (_, host) => {
    const build = async (...args: Parameters<typeof library>): Promise<Built> =>
      await builtBy(host, await library(...args));

    it('should give a component the method and the static of its trait', async () => {
      const { Component, instance } =
        await build(`import type { Described } from '${PACKAGE}/traits.js';
class Base {}
const B: Composed<typeof Base, [typeof Described]> = compose(Base);
export class Component extends B {}
`);

      expect([instance.describe?.(), Component.names]).toEqual([
        'described',
        ['described'],
      ]);
    });

    it('should be imported by its name, with no module of it in the built file', async () => {
      const { text } =
        await build(`import type { Described } from '${PACKAGE}/traits.js';
class Base {}
const B: Composed<typeof Base, [typeof Described]> = compose(Base);
export class Component extends B {}
`);

      expect(text).toContain(`from "${PACKAGE}/traits.js"`);
      expect(text).not.toContain('class Described');
    });

    it('should give a component the members of the traits of its list', async () => {
      const { instance } =
        await build(`import type { List } from '${PACKAGE}/traits.js';
class Base {}
const B: Composed<typeof Base, List> = compose(Base);
export class Component extends B {}
`);

      expect([instance.describe?.(), instance.listed?.()]).toEqual([
        'described',
        'listed',
      ]);
    });

    it("should give a component its base's static merged with a trait's", async () => {
      const { Component } =
        await build(`import { Base } from '${PACKAGE}/traits.js';
const TBase: Bound<object> = bound();
@trait
class Own extends TBase { static readonly names: readonly string[] = ['own']; }
const B: Composed<typeof Base, [typeof Own]> = compose(Base);
export class Component extends B {}
`);

      expect(Component.names).toEqual(['base', 'own']);
    });

    it('should give a component once a trait that another module of the package lists too', async () => {
      const { Component } =
        await build(`import type { Described } from '${PACKAGE}/traits.js';
import type { Again } from '${PACKAGE}/lists.js';
class Base {}
const B: Composed<typeof Base, [typeof Described, ...Again]> = compose(Base);
export class Component extends B {}
`);

      expect(Component.names).toEqual(['described']);
    });

    it("should fail with trait-unresolved when it isn't installed", async () => {
      const built =
        build(`import type { Described } from '${PACKAGE}-missing/traits.js';
class Base {}
const B: Composed<typeof Base, [typeof Described]> = compose(Base);
export class Component extends B {}
`);

      await expect(built).rejects.toThrow('trait-unresolved');
    });

    it("should be imported by its name for a trait of a list in the trait's module", async () => {
      const built = await build(overList('List', 'traits.js'));

      await expectImported(built, 'traits.js');
    });

    it('should be imported by its name for a trait of a list in another module', async () => {
      const built = await build(overList('Again', 'lists.js'));

      await expectImported(built, 'traits.js');
    });

    it("should be imported by the subpath that exports gives a listed trait's module", async () => {
      const built = await build(overList('Again', 'lists.js'), {
        './lists.js': LISTED,
        './described': TRAITS,
      });

      await expectImported(built, 'described');
    });

    it("should be imported by the path of a listed trait's module that a pattern of exports has", async () => {
      const built = await build(overList('Again', 'lists.js'), {
        './*.js': { types: './*.d.ts', import: './*.js' },
      });

      await expectImported(built, 'traits.js');
    });

    it("should be imported by the component's own specifier for a list in its trait's module", async () => {
      const built = await build(overList('List', 'by/traits.js'), BY_PATTERN);

      await expectImported(built, 'by/traits.js');
    });

    it.each([
      ['before', '[typeof Described, ...Again]'],
      ['after', '[...Again, typeof Described]'],
    ])(
      "should be imported by the component's own specifier for a trait that it names %s a list of it",
      async (_place, list) => {
        const built = await build(
          `import type { Described } from '${PACKAGE}/by/traits.js';
import type { Again } from '${PACKAGE}/lists.js';
class Base {}
const B: Composed<typeof Base, ${list}> = compose(Base);
export class Component extends B {}
`,
          BY_PATTERN,
        );

        await expectImported(built, 'by/traits.js');
      },
    );

    it('should be imported by the specifier that a later component of the module names a listed trait by', async () => {
      const built = await build(
        `import type { Described } from '${PACKAGE}/by/traits.js';
import type { Again } from '${PACKAGE}/lists.js';
class Base {}
const B: Composed<typeof Base, Again> = compose(Base);
export class Component extends B {}
const L: Composed<typeof Base, [typeof Described]> = compose(Base);
export class Later extends L {}
`,
        BY_PATTERN,
      );

      await expectImported(built, 'by/traits.js');
    });

    it('should fail with trait-unresolved for a listed trait of another installed copy', async () => {
      const dir = await library(
        `import type { Mid } from '${MIDDLE}/index.js';
class Base {}
const B: Composed<typeof Base, Mid> = compose(Base);
export class Component extends B {}
`,
        BY_PATH,
        {
          [`node_modules/${MIDDLE}/package.json`]: JSON.stringify({
            name: MIDDLE,
            version: '1.0.0',
            type: 'module',
          }),
          [`node_modules/${MIDDLE}/index.js`]: 'export {};\n',
          [`node_modules/${MIDDLE}/index.d.ts`]: `import type { Again } from '${PACKAGE}/lists.js';
export type Mid = readonly [...Again];
`,
        },
      );
      const installed = join(dir, 'node_modules');
      await cp(
        join(installed, PACKAGE),
        join(installed, MIDDLE, 'node_modules', PACKAGE),
        { recursive: true },
      );

      await expect(host(dir)).rejects.toThrow(
        /trait-unresolved\).*Described.*middle[\\/]node_modules[\\/]published[\\/]traits\.js/u,
      );
    });

    it('should be imported by its name for a listed trait that its own import map names', async () => {
      const built = await build(
        overList('Mapped', 'mapped.js'),
        {
          ...BY_PATH,
          './mapped.js': { types: './mapped.d.ts', import: './mapped.js' },
        },
        {
          [`node_modules/${PACKAGE}/mapped.js`]: 'export {};\n',
          [`node_modules/${PACKAGE}/mapped.d.ts`]: `import type { Described } from '#described';
export type Mapped = readonly [typeof Described];
`,
        },
      );

      await expectImported(built, 'traits.js');
    });

    it("should fail with trait-unresolved for a listed trait whose module exports doesn't name", async () => {
      const built = build(overList('Again', 'lists.js'), {
        './lists.js': LISTED,
      });

      await expect(built).rejects.toThrow(
        /trait-unresolved\).*Described.*published[\\/]traits\.js/u,
      );
    });

    it("should not be said to give a listed trait's module by no specifier when a pattern of exports does", async () => {
      const built = build(overList('Again', 'lists.js'), BY_PATTERN);

      await expect(built).rejects.toThrow(
        /published[\\/]traits\.js, and none of the specifiers that the list is read through, /u,
      );
    });
  },
);

describe('a package that a build leaves external in part (#995)', () => {
  it("should fail with trait-unresolved for a listed trait whose module the build doesn't leave out", async () => {
    const dir = await library(overList('Again', 'lists.js'));
    const built = rolldownBuild(dir, [...EXTERNAL, `${PACKAGE}/lists.js`]);

    await expect(built).rejects.toThrow(
      /trait-unresolved\).*Described.*published[\\/]traits\.js/u,
    );
  });

  // Rolldown writes such a file's own path for every import of it.
  it("should hold no copy of a listed trait's module when the build leaves out the files of packages", async () => {
    const built = await builtBy(
      async (dir) => {
        await rolldownBuild(dir, [...EXTERNAL, /[\\/]node_modules[\\/]/u]);
      },
      await library(overList('Again', 'lists.js')),
    );

    await expectNoCopy(built);
  });
});
