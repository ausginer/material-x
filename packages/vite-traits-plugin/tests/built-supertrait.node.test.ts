import {
  mkdir,
  mkdtemp,
  readFile,
  rename,
  rm,
  writeFile,
} from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { rolldown } from 'rolldown';
import { build as tsdown } from 'tsdown';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { viteTraitsPlugin } from '../src/plugin.ts';
import { FIXTURES } from './helpers.ts';
import { COMPOSITION, EXTERNAL, project } from './hosts.ts';

/** A trait of a built package that composes another trait (#1029). */
const PACKAGE = 'published';
const TSCONFIG = fileURLToPath(new URL('../tsconfig.json', import.meta.url));

const TRAITS = `import { bound, trait, type Bound } from '${COMPOSITION}';
const TBase: Bound<object> = bound();

@trait
export class Described extends TBase {
  static readonly names: readonly string[] = ['described'];
  #count = 1;
  constructor() { super(); this.#count += 1; }
  get count(): number { return this.#count; }
  describe(): string { return 'described'; }
  shared(): string { return 'described'; }
}

export type List = readonly [typeof Described];
`;

/** The module of a trait that composes `Described` through `list`. */
const composed = (
  list: string,
): string => `import { bound, compose, trait, type Bound, type Composed } from '${COMPOSITION}';
import type { Described, List } from './traits.ts';
const TBase: Bound<object> = bound();
const TOver: Composed<typeof TBase, ${list}> = compose(TBase);

@trait
export class Over extends TOver {
  static readonly names: readonly string[] = ['over'];
  over(): string { return 'over'; }
  shared(): string { return 'over'; }
}
`;

/** A trait whose bound names statics, as a second type argument. */
const REQUIRING = `import { bound, trait, type Bound } from '${COMPOSITION}';
const TBase: Bound<object, Readonly<{ kind: string }>> = bound();

@trait
export class Requiring extends TBase {
  require(): string { return 'required'; }
}
`;

const MODULES = ['traits', 'composed', 'requiring'];

/** What a row reads of the built component. */
type Built = Readonly<{
  Component: (new () => object) & { names?: readonly string[] };
  Over: abstract new () => object;
  Described: abstract new () => object;
}>;

let root: string;

beforeAll(async () => {
  root = await mkdtemp(join(fileURLToPath(FIXTURES), 'gen-supertrait-'));
});

afterAll(async () => {
  await rm(root, { recursive: true, force: true });
});

/**
 * A project with the package's source, and the package built from it and
 * installed. The trait `Over` of the package composes `list`, and `dts` says
 * whether the package has its declarations.
 */
async function library(
  component: string,
  list = '[typeof Described]',
  dts = true,
): Promise<string> {
  const dir = await project(root, {
    'component.ts': `import { compose, type Composed } from '${COMPOSITION}';\n${component}`,
    'traits.ts': TRAITS,
    'composed.ts': composed(list),
    'requiring.ts': REQUIRING,
    [`node_modules/${PACKAGE}/package.json`]: JSON.stringify({
      name: PACKAGE,
      version: '1.0.0',
      type: 'module',
      exports: Object.fromEntries(
        MODULES.map((name) => [
          `./${name}.js`,
          { types: `./${name}.d.ts`, default: `./${name}.js` },
        ]),
      ),
    }),
  });
  await tsdown({
    config: false,
    cwd: dir,
    entry: MODULES.map((name) => join(dir, `${name}.ts`)),
    outDir: join(dir, 'node_modules', PACKAGE),
    clean: false,
    format: 'esm',
    fixedExtension: false,
    platform: 'neutral',
    tsconfig: TSCONFIG,
    dts,
    deps: { neverBundle: [...EXTERNAL] },
    plugins: viteTraitsPlugin(),
    logLevel: 'silent',
  });

  return dir;
}

/**
 * Moves the declarations of the package's `traits` to a file whose name no
 * JavaScript module has, as a bundler of declarations does.
 */
async function moveDeclarations(dir: string): Promise<void> {
  const installed = join(dir, 'node_modules', PACKAGE);
  const types = join(installed, 'composed.d.ts');
  await rename(join(installed, 'traits.d.ts'), join(installed, 'chunk.d.ts'));
  await writeFile(
    join(installed, 'traits.d.ts'),
    "export { Described } from './chunk.js';\n",
  );
  await writeFile(
    types,
    (await readFile(types, 'utf8')).replace('./traits.js', './chunk.js'),
  );
}

/**
 * Moves the declarations of the package to `types/`, which only the manifest's
 * `types` field names, for the module `composed` as the package's main one.
 */
async function separateDeclarations(dir: string): Promise<void> {
  const installed = join(dir, 'node_modules', PACKAGE);
  await mkdir(join(installed, 'types'));
  await Promise.all(
    MODULES.map(async (name) => {
      await rename(
        join(installed, `${name}.d.ts`),
        join(installed, `types/${name}.d.ts`),
      );
    }),
  );
  await writeFile(
    join(installed, 'package.json'),
    JSON.stringify({
      name: PACKAGE,
      version: '1.0.0',
      type: 'module',
      main: './composed.js',
      types: './types/composed.d.ts',
    }),
  );
}

/** Builds the component of `dir` with rolldown, and loads it. */
async function build(
  dir: string,
  external: ReadonlyArray<RegExp | string>,
): Promise<Built> {
  const bundle = await rolldown({
    input: join(dir, 'component.ts'),
    external: [...external],
    plugins: viteTraitsPlugin(),
    logLevel: 'silent',
  });
  await bundle.write({ dir: join(dir, 'out'), format: 'es' });
  await bundle.close();

  return (await import(
    pathToFileURL(join(dir, 'out/component.js')).href
  )) as Built;
}

/** A component that composes `Over` alone, and the two traits' classes. */
const overFrom = (
  module: (name: string) => string,
): string => `import { Over } from '${module('composed')}';
import { Described } from '${module('traits')}';
export { Described, Over };
class Base {
  static readonly names: readonly string[] = ['base'];
}
const B: Composed<typeof Base, [typeof Over]> = compose(Base);
export class Component extends B {}
`;

const FROM_SOURCE = overFrom((name) => `./${name}.ts`);
const FROM_PACKAGE = overFrom((name) => `${PACKAGE}/${name}.js`);

/** The public members of a component, what they give, and its brands. */
function surface({ Component, Over, Described }: Built): unknown {
  const instance = new Component() as Readonly<Record<string, unknown>>;
  const keys = Object.getOwnPropertyNames(Component.prototype);

  return {
    names: Component.names,
    members: keys.map((key) => {
      const value = instance[key];

      return [
        key,
        typeof value === 'function' && key !== 'constructor'
          ? (value as () => unknown).call(instance)
          : typeof value === 'function' || value,
      ];
    }),
    brands: [instance instanceof Over, instance instanceof Described],
  };
}

const EXPECTED = {
  names: ['base', 'described', 'over'],
  members: [
    ['constructor', true],
    ['count', 2],
    ['describe', 'described'],
    ['over', 'over'],
    ['shared', 'over'],
  ],
  brands: [true, true],
};

describe.each<readonly [string, ReadonlyArray<RegExp | string>]>([
  ['bundles', EXTERNAL],
  ['leaves external', [...EXTERNAL, new RegExp(`^${PACKAGE}(?:/|$)`, 'u')]],
])(
  'a trait that composes another one, of a built package that the build %s (#1029)',
  (_, external) => {
    it.each([
      ['a tuple', '[typeof Described]'],
      ['a list alias', 'List'],
      ['a spread of a list alias', '[...List]'],
    ])(
      'should give a component both traits, as from source, when it names the other in %s',
      async (_form, list) => {
        const [fromSource, fromPackage] = await Promise.all(
          [FROM_SOURCE, FROM_PACKAGE].map(async (component) =>
            surface(await build(await library(component, list), external)),
          ),
        );

        expect(fromSource).toEqual(EXPECTED);
        expect(fromPackage).toEqual(EXPECTED);
      },
    );

    it("should give a component both traits when only the manifest's types field gives the declarations", async () => {
      const dir = await library(
        overFrom((name) =>
          name === 'composed' ? PACKAGE : `${PACKAGE}/${name}.js`,
        ),
      );
      await separateDeclarations(dir);

      expect(surface(await build(dir, external))).toEqual(EXPECTED);
    });

    it("should fail with trait-list and the trait's name when the package has no declarations", async () => {
      const dir = await library(FROM_PACKAGE, undefined, false);

      await expect(build(dir, external)).rejects.toThrow(
        /\(trait-list\): Over /u,
      );
    });

    it.each([
      ['a list alias', 'List'],
      ['a spread of a list alias', '[...List]'],
    ])(
      "should fail with trait-list, the trait's name and its module when the trait composes %s that can't be read",
      async (_form, list) => {
        const dir = await library(FROM_PACKAGE, list);
        await moveDeclarations(dir);

        await expect(build(dir, external)).rejects.toThrow(
          /\(trait-list\): in the list of Over, from .*published[\\/]composed\.js: List isn't a tuple alias/u,
        );
      },
    );

    it("should fail with trait-unresolved when the package's declarations name the other in a file that has no module", async () => {
      const dir = await library(FROM_PACKAGE);
      await moveDeclarations(dir);

      await expect(build(dir, external)).rejects.toThrow(
        /\(trait-unresolved\): trait Described can't be resolved from .*published[\\/]composed\.js/u,
      );
    });

    it('should give a component a trait that composes none and whose package has no declarations', async () => {
      const dir = await library(
        `import { Requiring } from '${PACKAGE}/requiring.js';
class Base { static readonly kind: string = 'base'; }
const B: Composed<typeof Base, [typeof Requiring]> = compose(Base);
export class Component extends B {}
`,
        undefined,
        false,
      );
      const { Component } = await build(dir, external);

      expect(new Component()).toHaveProperty('require');
    });
  },
);

describe("a trait whose bound names its base's statics", () => {
  it.each([
    ['source', './requiring.ts'],
    ['a built package', `${PACKAGE}/requiring.js`],
  ])('should not be read as one that composes, from %s', async (_, module) => {
    const dir = await library(`import { Requiring } from '${module}';
class Base { static readonly kind: string = 'base'; }
const B: Composed<typeof Base, [typeof Requiring]> = compose(Base);
export class Component extends B {}
`);
    const { Component } = await build(dir, EXTERNAL);

    expect(new Component()).toHaveProperty('require');
  });
});
