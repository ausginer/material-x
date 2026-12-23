import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { rolldown, type Plugin } from 'rolldown';
import { build as tsdown } from 'tsdown';
import {
  createServer,
  build as vite,
  type PluginOption,
  type Plugin as VitePlugin,
} from 'vite';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { viteTraitsPlugin } from '../src/plugin.ts';
import { FIXTURES } from './helpers.ts';

/**
 * A component whose parts are each in another file, through every host that the
 * plugin runs in (#976). The text that the plugin gives, its import specifiers
 * included, is one and the same in each host and on each system.
 */
const COMPOSITION = '@ydinjs/core/traits/composition.js';
const EXTERNAL = [/^@ydinjs\//u];

/** Builds or serves `component.ts` of a directory with the given plugins. */
type Host = (dir: string, plugins: Plugin[]) => Promise<unknown>;

const HOSTS: Readonly<Record<string, Host>> = {
  async rolldown(dir, plugins) {
    const bundle = await rolldown({
      input: join(dir, 'component.ts'),
      external: EXTERNAL,
      plugins,
      logLevel: 'silent',
    });
    await bundle.generate({ format: 'es' });
    await bundle.close();
  },
  tsdown: async (dir, plugins) =>
    await tsdown({
      config: false,
      cwd: dir,
      entry: join(dir, 'component.ts'),
      outDir: join(dir, 'out'),
      format: 'esm',
      platform: 'neutral',
      tsconfig: fileURLToPath(new URL('../tsconfig.json', import.meta.url)),
      dts: false,
      deps: { neverBundle: EXTERNAL },
      plugins,
      logLevel: 'silent',
    }),
  "Vite's build": async (dir, plugins) =>
    await vite({
      root: dir,
      configFile: false,
      logLevel: 'silent',
      plugins: plugins as PluginOption[],
      build: {
        write: false,
        lib: { entry: join(dir, 'component.ts'), formats: ['es'] },
        rolldownOptions: { external: EXTERNAL },
      },
    }),
  async "Vite's dev server"(dir, plugins) {
    const server = await createServer({
      root: dir,
      configFile: false,
      logLevel: 'silent',
      plugins: plugins as PluginOption[],
      server: { middlewareMode: true, ws: false },
    });
    try {
      await server.transformRequest('/component.ts');
    } finally {
      await server.close();
    }
  },
};

let root: string;

beforeAll(async () => {
  root = await mkdtemp(join(fileURLToPath(FIXTURES), 'gen-hosts-'));
});

afterAll(async () => {
  await rm(root, { recursive: true, force: true });
});

/** Writes `files`, by path, into a fresh directory, as a package. */
async function project(
  files: Readonly<Record<string, string>>,
): Promise<string> {
  const dir = await mkdtemp(join(root, 'case-'));
  await Promise.all(
    Object.entries({
      'package.json':
        '{ "name": "own", "type": "module", "exports": { ".": "./component.js" } }',
      ...files,
    }).map(async ([name, text]) => {
      const file = join(dir, name);
      await mkdir(dirname(file), { recursive: true });
      await writeFile(file, text);
    }),
  );

  return dir;
}

/** The text that the plugin gives `host` for the component of `files`. */
async function flattened(
  host: Host,
  files: Readonly<Record<string, string>>,
): Promise<string> {
  const dir = await project(files);
  let text: string | undefined;
  const recorder: Plugin & VitePlugin = {
    name: 'recorder',
    enforce: 'pre',
    transform(code: string, id: string) {
      if (/[\\/]component\.ts$/u.test(id)) {
        text = code;
      }

      return null;
    },
  };
  await host(dir, [...viteTraitsPlugin(), recorder]);

  return text!;
}

/** The specifiers that module `code` imports values from, sorted. */
function specifiersOf(code: string): string[] {
  return [
    ...new Set(
      [...code.matchAll(/^import (?!type ).* from ['"]([^'"]+)['"]/gmu)].map(
        ([, name]) => name!,
      ),
    ),
  ].sort();
}

/** A trait's module, whose class has the static `names`. */
const trait = (name: string, before = '', member = ''): string =>
  `import { trait } from '${COMPOSITION}';
${before}
@trait
export class ${name} {
  static readonly names: readonly string[] = ['${name}'];
  ${member}
}
`;

const BASE = `export class Base {
  static readonly names: readonly string[] = ['Base'];
}
`;

describe.each(Object.entries(HOSTS))(
  'a component whose parts are in other files, with %s (#976)',
  (_, host) => {
    it('should compose a trait, a base and the trait of a list alias', async () => {
      const code = await flattened(host, {
        'component.ts': `import { compose, type Composed } from '${COMPOSITION}';
import { Base } from './base.ts';
import type { List } from './lists.ts';
import type { Named } from './named.ts';

const B: Composed<typeof Base, [typeof Named, ...List]> = compose(Base);
export class C extends B {}
`,
        'base.ts': BASE,
        'named.ts': trait('Named'),
        'lists.ts':
          "import type { Listed } from './listed.ts';\nexport type List = readonly [typeof Listed];\n",
        'listed.ts': trait('Listed'),
      });

      expect(specifiersOf(code)).toEqual([
        './base.ts',
        './listed.ts',
        './named.ts',
        COMPOSITION,
      ]);
      expect(code).toMatch(
        /names = \[\.\.\.\(?Base\.names \?\? \[\]\)?, \.\.\.\w+, \.\.\.\w+\]/u,
      );
    });

    it("should compose core's Nameable, whose module reads another of core's", async () => {
      const code = await flattened(host, {
        'component.ts': `import { compose, type Composed } from '${COMPOSITION}';
import { Nameable } from '@ydinjs/core/traits/nameable.js';
import { Base } from './base.ts';

const B: Composed<typeof Base, [typeof Nameable]> = compose(Base);
export class C extends B {}
`,
        'base.ts': 'export class Base extends HTMLElement {}\n',
      });

      expect(specifiersOf(code)).toEqual([
        './base.ts',
        '@ydinjs/core/attribute.js',
        COMPOSITION,
        '@ydinjs/core/traits/nameable.js',
      ]);
      expect(code).toContain('get name()');
    });
  },
);

describe("a trait that reads another module of the component's package (#976)", () => {
  it('should be linked to that module by a relative path in a rolldown build', async () => {
    const code = await flattened(HOSTS['rolldown']!, {
      'component.ts': `import { compose, type Composed } from '${COMPOSITION}';
import type { Named } from './traits/named.ts';

class Base {}

const B: Composed<typeof Base, [typeof Named]> = compose(Base);
export class C extends B {}
`,
      'traits/named.ts': trait(
        'Named',
        "import { label } from '../shared/label.ts';\n",
        'read(): string { return label; }',
      ),
      'shared/label.ts': "export const label = 'label';\n",
    });

    expect(specifiersOf(code)).toContain('./shared/label.ts');
    expect(specifiersOf(code).filter((name) => name.startsWith('own'))).toEqual(
      [],
    );
  });
});

describe("a trait's declarations in a tsdown build (#976)", () => {
  it("should keep the doc in front of the trait's decorators", async () => {
    const dir = await project({
      'component.ts': trait('Named').replace(
        '@trait',
        '/** A documented trait. */\n@trait',
      ),
    });
    await tsdown({
      config: false,
      cwd: dir,
      entry: join(dir, 'component.ts'),
      outDir: join(dir, 'out'),
      format: 'esm',
      platform: 'neutral',
      tsconfig: fileURLToPath(new URL('../tsconfig.json', import.meta.url)),
      dts: true,
      deps: { neverBundle: EXTERNAL },
      plugins: viteTraitsPlugin(),
      logLevel: 'silent',
    });

    await expect(
      readFile(join(dir, 'out/component.d.ts'), 'utf8'),
    ).resolves.toContain(
      '/** A documented trait. */\nexport declare class Named',
    );
  });
});
