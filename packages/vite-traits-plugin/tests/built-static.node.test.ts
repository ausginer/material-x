import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { join } from 'node:path';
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
          'trait/trait.ts': `import { bound, trait } from '${CORE}';

const Bound = bound<object>();

@trait
export class Made extends Bound {
  static make: ${type} = ${text};
}
`,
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
        await writeFiles(work, {
          'application/foo.ts': COMPONENT,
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

        expect((globalThis as { result?: unknown }).result).toEqual(value);
      });
    });
  },
);
