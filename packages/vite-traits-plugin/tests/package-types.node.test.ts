import { mkdtemp, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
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

const manifest = (fields: object): Files => ({
  'package.json': JSON.stringify({
    name: 'pkg',
    version: '1.0.0',
    type: 'module',
    ...fields,
  }),
});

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
    'a subpath that maps to null, first',
    { exports: { './internal/*': null, '.': { types: TYPES, default: CODE } } },
  ],
  [
    'a manifest in dist',
    { exports: { '.': { types: TYPES, default: CODE } } },
    { 'dist/package.json': '{"type":"module"}' },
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

/** Builds `source` beside the installed package `pkg`, and gives the static. */
async function names(
  build: Build,
  name: string,
  source: string,
  files: Files,
): Promise<readonly string[]> {
  const work = join(dir, name.replaceAll(/\W+/gu, '-'));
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
  const { module } = await buildAndImport<{
    Foo: { names: readonly string[] };
  }>(build, join(work, 'foo.ts'));

  return module.Foo.names;
}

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

    it("should refuse a base's static that the declarations of types and import declare as a tuple", async () => {
      await expect(
        names(build, `${host}-tuple`, overBase('pkg'), {
          'dist/index.js':
            "export class Base {\n  static names = ['base'];\n}\n",
          'types/index.d.ts': base('readonly [string]'),
          ...manifest({ exports: { '.': { types: TYPES, import: CODE } } }),
        }),
      ).rejects.toThrow(
        /trait-flattener \(static-kind\): Base\.names is declared as a tuple, which doesn't merge, at \S*\/pkg\/types\/index\.d\.ts:2:3/u,
      );
    });

    it("should give the kind of a trait's static, and the list of a tuple alias, with types and import", async () => {
      await expect(
        names(
          build,
          `${host}-trait`,
          `${HEADER}import type { List } from 'pkg';

class Base {}

const FooBase: Composed<typeof Base, [...List]> = compose(Base);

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
            ...manifest({ exports: { '.': { types: TYPES, import: CODE } } }),
          },
        ),
      ).resolves.toEqual(['named']);
    });
  },
);
