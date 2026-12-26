import { mkdir, mkdtemp, rm, symlink } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Plugin } from 'rolldown';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { buildAndImport, BUILDS, writeFiles, type Build } from './builds.ts';
import { FIXTURES } from './helpers.ts';

/**
 * A component whose base is in a package that has its JavaScript in `dist/` and
 * its declarations in `types/`. Only the declarations give the kind of the
 * base's static, so the build passes when it finds them.
 */
const TYPES = './types/index.d.ts';
const CODE = './dist/index.js';

type Files = Readonly<Record<string, string>>;

/** The manifest's fields for the two directories. */
const SPLIT = { exports: { '.': { types: TYPES, default: CODE } } };

const base = (type: string): string =>
  `export declare class Base {\n  static readonly names: ${type};\n}\n`;

const BASE_CODE = `const make = () => ['base'];

export class Base {
  static names = make();
}
`;

const PACKAGE: Files = {
  'dist/index.js': BASE_CODE,
  'types/index.d.ts': base('readonly string[]'),
};

/** A class of the package over another of its modules. */
const CHILD: Files = {
  'dist/child.js':
    "import { Base as Root } from './root.js';\n\nexport class Base extends Root {}\n",
  'types/child.d.ts': 'export declare class Base {}\n',
};

const manifest = (fields: object, name = 'pkg'): Files => ({
  'package.json': JSON.stringify({
    name,
    version: '1.0.0',
    type: 'module',
    ...fields,
  }),
});

/** A manifest with a name of its own, for a directory of the package. */
const INNER = '{"name":"pkg-esm","type":"module"}';

/** The manifest's fields for the two directories, in the two orders. */
const ORDERS: ReadonlyArray<readonly [name: string, fields: object]> = [
  ['types and default', SPLIT],
  [
    'types after default',
    { exports: { '.': { default: CODE, types: TYPES } } },
  ],
];

/** A pattern that also gives the subpath that the next key names in full. */
const PATTERN_FIRST = {
  exports: {
    './*': { default: './dist/*.js', types: './types/wide/*.d.ts' },
    './index': { default: CODE, types: TYPES },
  },
};

/** What the package's manifest gives, its other files, and the import. */
const FORMS: ReadonlyArray<
  readonly [name: string, fields: object, files?: Files, specifier?: string]
> = [
  ['types and default', { exports: { '.': { types: TYPES, default: CODE } } }],
  ['types and import', { exports: { '.': { types: TYPES, import: CODE } } }],
  [
    'types and default in import',
    { exports: { '.': { import: { types: TYPES, default: CODE } } } },
  ],
  ['no subpath', { exports: { types: TYPES, default: CODE } }],
  [
    'a pattern',
    { exports: { './*': { types: './types/*.d.ts', default: './dist/*.js' } } },
    {},
    'pkg/index',
  ],
  ['main and types, with no exports', { main: CODE, types: TYPES }],
  [
    'an array of targets',
    { exports: { '.': [{ types: TYPES, default: CODE }] } },
  ],
  ['types after import', { exports: { '.': { import: CODE, types: TYPES } } }],
  [
    'types after default',
    { exports: { '.': { default: CODE, types: TYPES } } },
  ],
  [
    'types after default in import',
    { exports: { '.': { import: { default: CODE, types: TYPES } } } },
  ],
  [
    'types after default, with no subpath',
    { exports: { default: CODE, types: TYPES } },
  ],
  [
    'types after default in a pattern',
    { exports: { './*': { default: './dist/*.js', types: './types/*.d.ts' } } },
    {},
    'pkg/index',
  ],
  [
    'types after default in an array of targets',
    { exports: { '.': [CODE, { types: TYPES }] } },
  ],
  [
    'types after default, in the second of two subpaths for one JavaScript file',
    {
      exports: {
        '.': { default: CODE, types: './types/other.d.ts' },
        './base': { default: CODE, types: TYPES },
      },
    },
    { 'types/other.d.ts': base('readonly [string]') },
    'pkg/base',
  ],
  [
    'types and default, and other types for require first (#1032)',
    {
      exports: {
        '.': {
          require: { types: './types/bad.d.ts', default: './dist/i.cjs' },
          types: TYPES,
          default: CODE,
        },
      },
    },
    { 'types/bad.d.ts': base('readonly [string]') },
  ],
  [
    'types after default, and other types for require first (#1032)',
    {
      exports: {
        '.': {
          require: { default: './dist/i.cjs', types: './types/bad.d.ts' },
          default: CODE,
          types: TYPES,
        },
      },
    },
    { 'types/bad.d.ts': base('readonly [string]') },
  ],
  [
    'types after default, and other types for node first (#1032)',
    {
      exports: {
        '.': {
          node: { types: './types/node.d.ts', default: CODE },
          default: CODE,
          types: TYPES,
        },
      },
    },
    { 'types/node.d.ts': base('readonly [string]') },
  ],
  [
    'types after default, for a subpath that a pattern before it gives too (#1032)',
    PATTERN_FIRST,
    { 'types/wide/index.d.ts': base('readonly [string]') },
    'pkg/index',
  ],
  [
    'types after default for a superclass that a relative import reaches',
    {
      exports: {
        '.': { types: './types/child.d.ts', import: './dist/child.js' },
        './root': {
          default: './dist/root.js',
          types: './types/deep/root.d.ts',
        },
      },
    },
    {
      ...CHILD,
      'dist/root.js': BASE_CODE,
      'types/deep/root.d.ts': base('readonly string[]'),
    },
  ],
  [
    'types after default and other declarations beside the JavaScript, for a superclass that a relative import reaches',
    {
      exports: {
        '.': { types: './types/child.d.ts', import: './dist/child.js' },
        './root': {
          default: './dist/root.js',
          types: './types/deep/root.d.ts',
        },
      },
    },
    {
      ...CHILD,
      'dist/root.js': BASE_CODE,
      'dist/root.d.ts': base('readonly string[]'),
      'types/deep/root.d.ts': base('readonly [string]'),
    },
  ],
  [
    'types after default and other declarations beside the JavaScript, which decide',
    { exports: { '.': { default: CODE, types: TYPES } } },
    {
      'dist/index.d.ts': base('readonly string[]'),
      'types/index.d.ts': base('readonly [string]'),
    },
  ],
  [
    'a subpath that maps to null, first',
    { exports: { './internal/*': null, '.': { types: TYPES, default: CODE } } },
  ],
  [
    'types after default and a null target, in an array of targets',
    { exports: { '.': [null, { default: CODE, types: TYPES }] } },
  ],
  [
    'its declarations in a package of their own, under @types',
    { main: CODE },
    {
      '../@types/pkg/package.json':
        '{"name":"@types/pkg","version":"1.0.0","types":"./index.d.ts"}',
      '../@types/pkg/index.d.ts': base('readonly string[]'),
    },
  ],
  [
    'a manifest in dist',
    { exports: { '.': { types: TYPES, default: CODE } } },
    { 'dist/package.json': '{"type":"module"}' },
  ],
  ['a manifest with a name in dist', SPLIT, { 'dist/package.json': INNER }],
  [
    'types after default and a manifest with a name in dist',
    { exports: { '.': { default: CODE, types: TYPES } } },
    { 'dist/package.json': INNER },
  ],
  [
    'types after default and a manifest with a name in dist, in a scope',
    {},
    {
      '../@scope/pkg/package.json': JSON.stringify({
        name: '@scope/pkg',
        type: 'module',
        exports: { '.': { default: CODE, types: TYPES } },
      }),
      '../@scope/pkg/dist/index.js': BASE_CODE,
      '../@scope/pkg/dist/package.json': INNER,
      '../@scope/pkg/types/index.d.ts': base('readonly string[]'),
    },
    '@scope/pkg',
  ],
  [
    'types after default for a superclass in a package installed inside it',
    {
      exports: {
        '.': { types: './types/child.d.ts', import: './dist/child.js' },
      },
    },
    {
      'dist/child.js':
        "import { Base as Root } from 'dep';\n\nexport class Base extends Root {}\n",
      'types/child.d.ts': 'export declare class Base {}\n',
      'node_modules/dep/package.json': JSON.stringify({
        name: 'dep',
        type: 'module',
        exports: { '.': { default: CODE, types: TYPES } },
      }),
      'node_modules/dep/dist/index.js': BASE_CODE,
      'node_modules/dep/types/index.d.ts': base('readonly string[]'),
    },
  ],
  [
    'one JavaScript file for two subpaths',
    {
      exports: {
        '.': { types: './types/other.d.ts', default: CODE },
        './base': { types: TYPES, default: CODE },
      },
    },
    { 'types/other.d.ts': 'export declare const other: string;\n' },
    'pkg/base',
  ],
  [
    'a superclass that a relative import reaches, with declarations of another path',
    {
      exports: {
        '.': { types: './types/child.d.ts', import: './dist/child.js' },
        './root': { types: './types/deep/root.d.ts', import: './dist/root.js' },
      },
    },
    {
      ...CHILD,
      'dist/root.js': BASE_CODE,
      'types/deep/root.d.ts': base('readonly string[]'),
    },
  ],
  [
    'a superclass that a relative import reaches, in a pattern',
    {
      exports: {
        '.': { types: './types/child.d.ts', import: './dist/child.js' },
        './parts/*': { types: './types/deep/*.d.ts', import: './dist/*.js' },
      },
    },
    {
      ...CHILD,
      'dist/root.js': BASE_CODE,
      'types/deep/root.d.ts': base('readonly string[]'),
    },
  ],
  [
    'a superclass that the declarations import',
    {
      exports: {
        '.': { types: './types/child.d.ts', import: './dist/child.js' },
      },
    },
    {
      'dist/child.js':
        "import { Base as Root } from './index.js';\n\nexport class Base extends Root {}\n",
      'types/child.d.ts':
        "import { Base as Root } from './index.js';\n\nexport declare class Base extends Root {}\n",
    },
  ],
  [
    'a superclass that exports does not reach, with its declarations beside it',
    {
      exports: {
        '.': { types: './types/child.d.ts', import: './dist/child.js' },
      },
    },
    {
      'dist/child.js':
        "import { Base as Root } from './root.js';\n\nexport class Base extends Root {}\n",
      'dist/root.js': BASE_CODE,
      'dist/root.d.ts': base('readonly string[]'),
      'types/child.d.ts': 'export declare class Base {}\n',
    },
  ],
];

const HEADER =
  "import { bound, compose, trait, type Composed } from '@ydinjs/core/traits/composition.js';\n";

/** A component of a trait of its own over the package's base. */
const overBase = (
  specifier: string,
): string => `${HEADER}import { Base } from '${specifier}';

const Bound = bound<object>();

@trait
class Named extends Bound {
  static readonly names: readonly string[] = ['named'];
}

const FooBase: Composed<typeof Base, [typeof Named]> = compose(Base);

export class Foo extends FooBase {}
`;

let dir: string;

beforeAll(async () => {
  dir = await mkdtemp(join(fileURLToPath(FIXTURES), 'gen-'));
});

afterAll(async () => {
  await rm(dir, { recursive: true, force: true });
});

/** The directory of the row `name`. */
const workOf = (name: string): string =>
  join(dir, name.replaceAll(/\W+/gu, '-'));

/**
 * Makes `node_modules/pkg` of the row `name` a link to the directory `lib`,
 * which is outside `node_modules`, as a workspace does. The files of `pkg` that
 * the row then writes are in `lib`.
 */
async function linkPackage(name: string): Promise<void> {
  const work = workOf(name);
  await mkdir(join(work, 'lib'), { recursive: true });
  await mkdir(join(work, 'node_modules'));
  await symlink('../lib', join(work, 'node_modules/pkg'));
}

/**
 * Builds `source` beside the installed package `pkg`, and gives the static.
 *
 * @param target - The module that an alias takes `pkg` to, by its path in the
 *   directory of `pkg`.
 */
async function names(
  build: Build,
  name: string,
  source: string,
  files: Files,
  target?: string,
): Promise<readonly string[]> {
  const work = workOf(name);
  await writeFiles(work, {
    'package.json': '{"type":"module"}',
    'foo.ts': source,
    ...Object.fromEntries(
      Object.entries(files).map(([path, text]) => [
        `node_modules/pkg/${path}`,
        text,
      ]),
    ),
  });
  const alias: Plugin = {
    name: 'alias',
    resolveId: {
      order: 'pre',
      async handler(id) {
        return id === 'pkg' && target !== undefined
          ? await this.resolve(join(work, 'node_modules/pkg', target))
          : null;
      },
    },
  };
  const { module } = await buildAndImport<{
    Foo: { names: readonly string[] };
  }>(
    build,
    join(work, 'foo.ts'),
    files['../../tsconfig.json'] && join(work, 'tsconfig.json'),
    [alias],
  );

  return module.Foo.names;
}

/** The files of a package beside `pkg`, in `dir`, whose static has `type`. */
const beside = (
  dir: string,
  name: string,
  type: string,
  fields: object = SPLIT,
): Files =>
  Object.fromEntries(
    Object.entries({
      'dist/index.js': `const make = () => ['${dir}'];\n\nexport class Base {\n  static names = make();\n}\n`,
      'types/index.d.ts': base(type),
      ...manifest(fields, name),
    }).map(([path, text]) => [`../${dir}/${path}`, text]),
  );

const ARRAY = 'readonly string[]';
const TUPLE = 'readonly [string]';

/**
 * What is installed under the import's name, and the package that an alias takes
 * the import to.
 */
const ALIASES: ReadonlyArray<
  readonly [name: string, installed: object, other: string, fields?: object]
> = [
  ['another package', SPLIT, 'other'],
  [
    'another package with types after default',
    SPLIT,
    'other',
    { exports: { '.': { default: CODE, types: TYPES } } },
  ],
  [
    'another package, over one with module and types',
    { module: CODE, types: TYPES },
    'other',
  ],
  ['another installed copy', SPLIT, 'pkg'],
];

describe.each(Object.entries(BUILDS))(
  "a package's declarations through %s",
  (host, build) => {
    it.each(
      FORMS.map(
        ([name, fields, files = {}, specifier = 'pkg']) =>
          [name, fields, files, specifier] as const,
      ),
    )(
      "should give the kind of a base's static with %s",
      async (name, fields, files, specifier) => {
        await expect(
          names(build, `${host}-${name}`, overBase(specifier), {
            ...PACKAGE,
            ...files,
            ...manifest(fields),
          }),
        ).resolves.toEqual(['base', 'named']);
      },
    );

    it.each<
      readonly [name: string, fields: object, files: Files, specifier: string]
    >([
      [
        'types and import',
        { exports: { '.': { types: TYPES, import: CODE } } },
        {},
        'pkg',
      ],
      [
        'types after default',
        { exports: { '.': { default: CODE, types: TYPES } } },
        {},
        'pkg',
      ],
      [
        'types and default, with a manifest with a name in dist,',
        SPLIT,
        { 'dist/package.json': INNER },
        'pkg',
      ],
      [
        'types after default, for a subpath that a pattern before it gives too (#1032),',
        PATTERN_FIRST,
        { 'types/wide/index.d.ts': base('readonly string[]') },
        'pkg/index',
      ],
    ])(
      "should refuse a base's static that the declarations of %s declare as a tuple",
      async (name, fields, files, specifier) => {
        await expect(
          names(build, `${host}-tuple-${name}`, overBase(specifier), {
            'dist/index.js':
              "export class Base {\n  static names = ['base'];\n}\n",
            'types/index.d.ts': base('readonly [string]'),
            ...files,
            ...manifest(fields),
          }),
        ).rejects.toThrow(
          /trait-flattener \(static-kind\): Base\.names is declared as a tuple, which doesn't merge, at \S*[\\/]pkg[\\/]types[\\/]index\.d\.ts:2:3/u,
        );
      },
    );

    it.each(ORDERS)(
      "should give the kind of a base's static with %s in a linked package with a manifest with no name in dist (#1072)",
      async (order, fields) => {
        const name = `${host}-linked-${order}`;
        await linkPackage(name);

        await expect(
          names(build, name, overBase('pkg'), {
            ...PACKAGE,
            'dist/package.json': '{"type":"module"}',
            ...manifest(fields),
          }),
        ).resolves.toEqual(['base', 'named']);
      },
    );

    it.each(ORDERS)(
      "should refuse a base's static that the declarations of %s declare as a tuple in a linked package with a manifest with no name in dist (#1072)",
      async (order, fields) => {
        const name = `${host}-linked-tuple-${order}`;
        await linkPackage(name);

        await expect(
          names(build, name, overBase('pkg'), {
            'dist/index.js':
              "export class Base {\n  static names = ['base'];\n}\n",
            'types/index.d.ts': base('readonly [string]'),
            'dist/package.json': '{"type":"module"}',
            ...manifest(fields),
          }),
        ).rejects.toThrow(
          /trait-flattener \(static-kind\): Base\.names is declared as a tuple, which doesn't merge, at \S*[\\/]types[\\/]index\.d\.ts:2:3/u,
        );
      },
    );

    // tsdown reads no `module` here, so the import's module is outside `sub` and
    // the build's module is in it.
    it("should refuse a base's static that the manifest of a subpath's directory declares as a tuple", async () => {
      const code = "export class Base {\n  static names = ['base'];\n}\n";

      await expect(
        names(build, `${host}-subpath-directory`, overBase('pkg/sub'), {
          'dist/sub.js': code,
          'sub/main.js': code,
          'sub/index.d.ts': base('readonly [string]'),
          'sub/package.json': JSON.stringify({
            name: 'pkg-sub',
            type: 'module',
            main: './main.js',
            module: '../dist/sub.js',
            types: './index.d.ts',
          }),
          ...manifest({ main: CODE }),
        }),
      ).rejects.toThrow(
        /trait-flattener \(static-kind\): Base\.names is declared as a tuple, which doesn't merge, at \S*[\\/]pkg[\\/]sub[\\/]index\.d\.ts:2:3/u,
      );
    });

    it.each([
      [
        'a tuple alias lists, with types and import',
        'List',
        '...List',
        { exports: { '.': { types: TYPES, import: CODE } } },
      ],
      [
        'a tuple alias lists, with main and types',
        'List',
        '...List',
        { main: CODE, types: TYPES },
      ],
      [
        'the component imports, with main and types',
        'Named',
        'typeof Named',
        { main: CODE, types: TYPES },
      ],
    ])(
      "should give the kind of a trait's static that %s",
      async (name, imported, list, fields) => {
        await expect(
          names(
            build,
            `${host}-trait-${name}`,
            `${HEADER}import type { ${imported} } from 'pkg';

class Base {}

const FooBase: Composed<typeof Base, [${list}]> = compose(Base);

export class Foo extends FooBase {}
`,
            {
              'dist/index.js': `const $named = Symbol('Named');
const __mxflat_Named_names_73428fba = (() => ['named'])();

export class Named {
  static [Symbol.hasInstance](o) {
    return o != null && o[$named] === true;
  }
  static names = __mxflat_Named_names_73428fba;
}

export { $named, __mxflat_Named_names_73428fba };
`,
              'types/index.d.ts':
                'export declare class Named {\n  static readonly names: readonly string[];\n}\n\nexport type List = readonly [typeof Named];\n',
              ...manifest(fields),
            },
          ),
        ).resolves.toEqual(['named']);
      },
    );

    it.each([
      ['a package with a manifest with a name in dist', 'pkg', ''],
      [
        'a directory of node_modules that is no package',
        './node_modules/.made/dist/index.js',
        '../.made/',
      ],
    ])(
      "should run a trait's method that uses a module beside the trait's, in %s",
      async (name, specifier, at) => {
        await expect(
          names(
            build,
            `${host}-method-${name}`,
            `${HEADER}import type { Named } from '${specifier}';

class Base {}

const FooBase: Composed<typeof Base, [typeof Named]> = compose(Base);

export class Foo extends FooBase {
  static readonly names: readonly string[] = [new Foo().text()];
}
`,
            {
              ...manifest({
                exports: {
                  '.': { types: TYPES, default: CODE },
                  './dist/*': './dist/*',
                },
              }),
              [`${at}dist/index.js`]: `import { text } from './text.js';

const $named = Symbol('Named');

export class Named {
  static [Symbol.hasInstance](o) {
    return o != null && o[$named] === true;
  }
  text() {
    return text;
  }
}

export { $named };
`,
              [`${at}dist/text.js`]: "export const text = 'text';\n",
              [`${at}types/index.d.ts`]:
                'export declare class Named {\n  text(): string;\n}\n',
              ...(at === '' ? { 'dist/package.json': INNER } : {}),
            },
          ),
        ).resolves.toEqual(['text']);
      },
    );

    it.each(
      ALIASES.map(
        ([name, installed, other, fields = SPLIT]) =>
          [name, installed, other, fields] as const,
      ),
    )(
      'should read the declarations of %s that an alias takes the import to',
      async (name, installed, other, fields) => {
        const aliased = async (own: string, type: string) =>
          await names(
            build,
            `${host}-alias-${name}-${type}`,
            overBase('pkg'),
            {
              ...PACKAGE,
              'types/index.d.ts': base(own),
              ...manifest(installed),
              ...beside('other', other, type, fields),
            },
            '../other/dist/index.js',
          );

        await expect(aliased(TUPLE, ARRAY)).resolves.toEqual([
          'other',
          'named',
        ]);
        await expect(aliased(ARRAY, TUPLE)).rejects.toThrow(
          /trait-flattener \(static-kind\): Base\.names is declared as a tuple, which doesn't merge, at \S*[\\/]other[\\/]types[\\/]index\.d\.ts:2:3/u,
        );
      },
    );
  },
);

// Vite reads `paths` only when its configuration asks for it.
describe.each([
  ['rolldown', BUILDS.rolldown],
  ['tsdown', BUILDS.tsdown],
] as const)(
  "a package that the project's paths take an import to, through %s",
  (host, build) => {
    const mapped = async (own: string, type: string) =>
      await names(build, `${host}-paths-${type}`, overBase('pkg'), {
        ...PACKAGE,
        'types/index.d.ts': base(own),
        ...manifest(SPLIT),
        ...beside('other', 'other', type, { main: CODE, types: TYPES }),
        '../other/dist/index.d.ts': base(type),
        '../../tsconfig.json': JSON.stringify({
          compilerOptions: {
            module: 'esnext',
            moduleResolution: 'bundler',
            target: 'esnext',
            paths: { pkg: ['./node_modules/other'] },
          },
        }),
      });

    it('should give the kind of its static', async () => {
      await expect(mapped(TUPLE, ARRAY)).resolves.toEqual(['other', 'named']);
    });

    it('should refuse its static that they declare as a tuple', async () => {
      await expect(mapped(ARRAY, TUPLE)).rejects.toThrow(
        /trait-flattener \(static-kind\): Base\.names is declared as a tuple, which doesn't merge, at \S*[\\/]other[\\/]dist[\\/]index\.d\.ts:2:3/u,
      );
    });
  },
);
