import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { rolldown } from 'rolldown';
import { build as tsdown } from 'tsdown';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { viteTraitsPlugin } from '../src/plugin.ts';
import { FIXTURES } from './helpers.ts';
import { COMPOSITION, EXTERNAL, project } from './hosts.ts';

/**
 * A library that composes the traits and the bases of an installed package,
 * which its build leaves external (#995).
 */
const PACKAGE = 'published';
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

/** What a row reads of the class that the built library exports. */
type Built = Readonly<{
  text: string;
  Component: (abstract new () => object) & { names?: readonly string[] };
  instance: { describe?(): string; listed?(): string };
}>;

/** Builds `component.ts` of a library into its `out` directory. */
const HOSTS: Readonly<Record<string, (dir: string) => Promise<unknown>>> = {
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
  async rolldown(dir) {
    const bundle = await rolldown({
      input: join(dir, 'component.ts'),
      external: [...EXTERNAL, new RegExp(`^${PACKAGE}`, 'u')],
      plugins: viteTraitsPlugin(),
      logLevel: 'silent',
    });
    await bundle.write({ dir: join(dir, 'out'), format: 'es' });
    await bundle.close();
  },
};

let root: string;

beforeAll(async () => {
  root = await mkdtemp(join(fileURLToPath(FIXTURES), 'gen-external-'));
});

afterAll(async () => {
  await rm(root, { recursive: true, force: true });
});

/** A library with the package installed. */
async function library(component: string): Promise<string> {
  const dir = await project(root, {
    'package.json': JSON.stringify({
      name: 'library',
      version: '1.0.0',
      type: 'module',
      dependencies: { [PACKAGE]: '1.0.0', '@ydinjs/core': '1.0.0' },
    }),
    'component.ts': `import { bound, compose, trait, type Bound, type Composed } from '${COMPOSITION}';\n${component}`,
    'published.ts': PUBLISHED,
    [`node_modules/${PACKAGE}/package.json`]: JSON.stringify({
      name: PACKAGE,
      version: '1.0.0',
      type: 'module',
      exports: {
        './traits.js': { types: './traits.d.ts', import: './traits.js' },
      },
    }),
  });
  await tsdown({
    config: false,
    cwd: dir,
    entry: { traits: join(dir, 'published.ts') },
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

describe.each(Object.entries(HOSTS))(
  'an installed package that a build with %s leaves external (#995)',
  (_, host) => {
    const build = async (component: string): Promise<Built> => {
      const dir = await library(component);
      await host(dir);
      const file = join(dir, 'out/component.js');
      const { Component } = (await import(pathToFileURL(file).href)) as {
        Component: new () => Built['instance'];
      };

      return {
        text: await readFile(file, 'utf8'),
        Component,
        instance: new Component(),
      };
    };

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

    it("should fail with trait-unresolved when it isn't installed", async () => {
      const built =
        build(`import type { Described } from '${PACKAGE}-missing/traits.js';
class Base {}
const B: Composed<typeof Base, [typeof Described]> = compose(Base);
export class Component extends B {}
`);

      await expect(built).rejects.toThrow('trait-unresolved');
    });
  },
);
