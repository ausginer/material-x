import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import type { Plugin } from 'rolldown';
import { build as vite } from 'vite';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { viteTraitsPlugin } from '../src/plugin.ts';
import { buildAndImport, builtFile, BUILDS, writeFiles } from './builds.ts';
import { FIXTURES } from './helpers.ts';

/**
 * A trait's static in a package's built JavaScript, which another package's
 * build transforms again. A bundler writes a short literal in place of the name
 * of the constant that holds the value, so the second transform can't tell from
 * the static alone that its value is hoisted.
 */
const VALUES: ReadonlyArray<
  readonly [name: string, type: string, text: string, value: unknown]
> = [
  ['string', 'string', "'pa'", 'pa'],
  ['number', 'number', '5', 5],
  ['negative number', 'number', '-1', -1],
  ['boolean', 'boolean', 'true', true],
  ['null', 'string | null', 'null', null],
  ['template', 'string', '`pa`', 'pa'],
  ['array', 'readonly string[]', "['pa']", ['pa']],
];

const CORE = '@ydinjs/core/traits/composition.js';

const COMPONENT = `import { compose, type Composed } from '${CORE}';
import type { Made } from 'pkg/traits.js';

class Base {}

const FooBase: Composed<typeof Base, [typeof Made]> = compose(Base);

export class Foo extends FooBase {}
`;

/** The module of a trait with one static. */
const traitSource = (
  type: string,
  text: string,
): string => `import { bound, trait } from '${CORE}';

const Bound = bound<object>();

@trait
export class Made extends Bound {
  static make: ${type} = ${text};
}
`;

/** The static of `Foo` in a built application, whose module `foo.ts` is `source`. */
async function valueInApplication(
  work: string,
  source: string,
): Promise<unknown> {
  await writeFiles(work, {
    'application/foo.ts': source,
    'application/main.ts':
      "import { Foo } from './foo.ts';\n\nglobalThis.result = Foo.make;\n",
  });
  const outDir = join(work, 'application/out');
  await vite({
    configFile: false,
    root: join(work, 'application'),
    logLevel: 'silent',
    plugins: [viteTraitsPlugin()],
    build: {
      outDir,
      assetsDir: '',
      modulePreload: false,
      rolldownOptions: { input: join(work, 'application/main.ts') },
    },
  });
  await import(pathToFileURL(await builtFile(outDir)).href);

  return (globalThis as { result?: unknown }).result;
}

let dir: string;

beforeAll(async () => {
  dir = await mkdtemp(join(fileURLToPath(FIXTURES), 'gen-'));
});

afterAll(async () => {
  await rm(dir, { recursive: true, force: true });
});

describe.each(Object.entries(BUILDS))(
  "a built trait's static, built by %s",
  (host, build) => {
    describe.each(VALUES)('a %s', (name, type, text, value) => {
      let work: string;

      beforeAll(async () => {
        work = join(dir, `${host}-${name.replaceAll(' ', '-')}`);
        await writeFiles(work, {
          'package.json': '{"type":"module"}',
          'trait/trait.ts': traitSource(type, text),
        });
        await build(
          join(work, 'trait/trait.ts'),
          join(work, 'trait/out'),
          viteTraitsPlugin() as Plugin[],
        );
        await writeFiles(work, {
          'node_modules/pkg/package.json': JSON.stringify({
            name: 'pkg',
            version: '1.0.0',
            type: 'module',
            exports: {
              './traits.js': {
                types: './traits.d.ts',
                default: './traits.js',
              },
            },
          }),
          'node_modules/pkg/traits.js': await readFile(
            await builtFile(join(work, 'trait/out')),
            'utf8',
          ),
          'node_modules/pkg/traits.d.ts': `import type { Bound as B } from '${CORE}';

declare const Bound: B<object>;

export declare class Made extends Bound {
  static make: ${type};
}
`,
        });
      });

      it('should have its value in a library that bundles the package', async () => {
        await writeFiles(work, { 'library/foo.ts': COMPONENT });
        const { module } = await buildAndImport<{ Foo: { make: unknown } }>(
          BUILDS.rolldown,
          join(work, 'library/foo.ts'),
        );

        expect(module.Foo.make).toEqual(value);
      });

      it('should have its value in an application', async () => {
        expect(await valueInApplication(work, COMPONENT)).toEqual(value);
      });
    });
  },
);

/** The entries of a package that share the module of a trait. */
const ENTRIES = {
  traits: "export * from './made.ts';\n",
  guard:
    "import { Made } from './made.ts';\n\nexport const isMade = (value: unknown): boolean => value instanceof Made;\n",
  component: `import { compose, type Composed } from '${CORE}';
import type { Made } from './made.ts';

class Base {}

const FooBase: Composed<typeof Base, [typeof Made]> = compose(Base);

export class Foo extends FooBase {}
`,
};

/**
 * A module over that package. It composes nothing: the entry `traits` exports
 * the trait from the chunk, and the flattener follows no re-export.
 */
const OVER_SHARED = `import { Foo } from 'pkg/component';
import { isMade } from 'pkg/guard';

if (!isMade(new Foo())) {
  throw new Error('the package has two instances of the trait');
}

export { Foo };
`;

describe.each(Object.entries(BUILDS))(
  "a built trait's static in a chunk that several entries share, built by %s",
  (host, build) => {
    describe.each(VALUES)('a %s', (name, type, text, value) => {
      let work: string;

      beforeAll(async () => {
        work = join(dir, `shared-${host}-${name.replaceAll(' ', '-')}`);
        await writeFiles(work, {
          'package.json': '{"type":"module"}',
          'source/made.ts': traitSource(type, text),
          ...Object.fromEntries(
            Object.entries(ENTRIES).map(([entry, code]) => [
              `source/${entry}.ts`,
              code,
            ]),
          ),
        });
        const pkg = join(work, 'node_modules/pkg');
        await build(
          Object.fromEntries(
            Object.keys(ENTRIES).map((entry) => [
              entry,
              join(work, `source/${entry}.ts`),
            ]),
          ),
          pkg,
          viteTraitsPlugin() as Plugin[],
        );
        await writeFiles(work, {
          'node_modules/pkg/package.json': JSON.stringify({
            name: 'pkg',
            version: '1.0.0',
            type: 'module',
            exports: { './*': `./*${extname(await builtFile(pkg))}` },
          }),
        });
      });

      it('should have its value in a library that bundles the package', async () => {
        await writeFiles(work, { 'library/foo.ts': OVER_SHARED });
        const { module } = await buildAndImport<{ Foo: { make: unknown } }>(
          BUILDS.rolldown,
          join(work, 'library/foo.ts'),
        );

        expect(module.Foo.make).toEqual(value);
      });

      it('should have its value in an application', async () => {
        expect(await valueInApplication(work, OVER_SHARED)).toEqual(value);
      });
    });
  },
);
