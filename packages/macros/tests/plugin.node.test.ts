import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { parseSync } from 'oxc-parser';
import { createServer } from 'vite';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { macros } from '../src/vite.ts';
import {
  buildWithTsdown,
  buildWithVite,
  failure,
  PACKAGE,
  removeTree,
  writeTree,
  type Tree,
} from './fixtures.ts';
import { at } from './support.ts';

vi.mock(import('oxc-parser'), async (importOriginal) => {
  const original = await importOriginal();

  return { ...original, parseSync: vi.fn(original.parseSync) };
});

const parses = vi.mocked(parseSync);

let dirs: string[] = [];

beforeEach(() => {
  parses.mockClear();
});

afterEach(async () => {
  await Promise.all(dirs.map(removeTree));
  dirs = [];
});

async function tree(files: Tree): Promise<string> {
  const dir = await writeTree(files);
  dirs.push(dir);

  return dir;
}

/** A decorator's declaration, and its macro, which writes `origin`. */
function marker(path: string, origin: string, macroExtension = '.js'): Tree {
  const base = path.replace(/\.[jt]s$/u, '');

  return {
    [path]: 'export function mark() {}\n',
    [`${base}.macro${macroExtension}`]: `export const mark = {
  decorator(context) {
    context.insertAtBodyStart('\\n  origin = ${JSON.stringify(origin)};');
  },
};
`,
  };
}

/** A module that uses `@mark` from `specifier`. */
function user(specifier: string, use = 'mark', imported = '{ mark }'): string {
  return `import ${imported} from '${specifier}';
export class A {
  @${use} m() {}
}
`;
}

/** A package under `node_modules/<name>`, with `mark.js` and its macro. */
function dependency(dir: string, name: string): Tree {
  return {
    [`${dir}/package.json`]: JSON.stringify({ name, type: 'module' }),
    ...marker(`${dir}/mark.js`, name),
  };
}

type Handler = (
  this: unknown,
  code: string,
  id: string,
) => Promise<{ code: string } | null>;

/**
 * The expansion's transform, called as a host would, with a resolver that
 * maps a specifier to `resolved`.
 */
function transform(
  resolved: (specifier: string) => string | null,
): (code: string, id: string) => Promise<{ code: string } | null> {
  const [expansion] = macros();
  const { handler } = expansion!.transform as { handler: Handler };
  const context = {
    resolve: (specifier: string) => {
      const id = resolved(specifier);

      return Promise.resolve(id === null ? null : { id, external: false });
    },
    addWatchFile: () => undefined,
    error: (error: { message: string; pos: number }) => {
      throw Object.assign(new Error(error.message), { pos: error.pos });
    },
  };

  return (code, id) => handler.call(context, code, id);
}

describe('a module with no macro', () => {
  it('should be left alone, unparsed, when it has no decorator', async () => {
    const run = transform(() => null);

    await expect(
      run(
        '/**\n * {@link A}\n * @param x - a mail@example.com address\n */\nexport const x = 1;\n',
        '/p/a.ts',
      ),
    ).resolves.toBeNull();
    expect(parses).not.toHaveBeenCalled();
  });

  it('should be left alone when its decorators have no sibling or are local', async () => {
    const dir = await tree({ 'plain.ts': 'export function deco() {}\n' });
    const run = transform((specifier) => join(dir, specifier));

    await expect(
      Promise.all([
        run(user('./plain.ts', 'deco', '{ deco }'), join(dir, 'a.ts')),
        run(
          'function local() {}\nexport class A {\n  @local m() {}\n}\n',
          join(dir, 'b.ts'),
        ),
      ]),
    ).resolves.toEqual([null, null]);
  });
});

describe('the macro of a decorator', () => {
  it('should be found through an aliased and a namespace import', async () => {
    const dir = await tree({
      ...marker('mark.ts', 'own', '.ts'),
      'main.ts': `import { mark as m } from './mark.ts';
import * as marks from './mark.ts';
export class A {
  @m first() {}
}
export class B {
  @marks.mark second() {}
}
`,
    });
    const code = await buildWithVite(dir, 'main.ts', [macros()]);

    expect(code.match(/origin = "own"/gu)).toHaveLength(2);
  });

  it('should be the .macro.js sibling of a JavaScript file', async () => {
    const dir = await tree({
      ...marker('mark.js', 'javascript'),
      'main.ts': user('./mark.js'),
    });

    await expect(buildWithVite(dir, 'main.ts', [macros()])).resolves.toContain(
      'origin = "javascript"',
    );
  });

  it('should be macro-missing at the decorator when the sibling lacks the name', async () => {
    const dir = await tree({
      'mark.ts': 'export function mark() {}\n',
      'mark.macro.ts': 'export const other = {};\n',
    });
    const source = user('./mark.ts');
    const run = transform((specifier) => join(dir, specifier));

    await expect(run(source, join(dir, 'main.ts'))).rejects.toMatchObject({
      message: expect.stringContaining('[macro-missing]') as string,
      pos: at(source, '@mark'),
    });
  });

  it('should be macro-unresolved at the decorator when its import resolves to nothing', async () => {
    const dir = await tree({ 'main.ts': '' });
    const source = user('not-a-package');
    const run = transform(() => null);

    await expect(run(source, join(dir, 'main.ts'))).rejects.toMatchObject({
      message: expect.stringContaining('[macro-unresolved]') as string,
      pos: at(source, '@mark'),
    });
  });

  it('should resolve an external import with the import condition in a tsdown build', async () => {
    const dir = await tree({
      'node_modules/conditional/package.json': JSON.stringify({
        name: 'conditional',
        type: 'module',
        exports: { '.': { import: './esm.js', require: './cjs.js' } },
      }),
      ...marker('node_modules/conditional/esm.js', 'import'),
      ...marker('node_modules/conditional/cjs.js', 'require'),
      'main.ts': user('conditional'),
    });
    const read = await buildWithTsdown(dir, ['main.ts'], {
      dts: false,
      plugins: [macros({ allow: ['conditional'] })],
      deps: { neverBundle: ['conditional'] },
    });

    await expect(read('main.js')).resolves.toContain('origin = "import"');
  });
});

describe('where a macro may come from', () => {
  it('should allow a relative import of the own project', async () => {
    const dir = await tree({
      ...marker('mark.ts', 'own', '.ts'),
      'main.ts': user('./mark.ts'),
    });

    await expect(buildWithVite(dir, 'main.ts', [macros()])).resolves.toContain(
      'origin = "own"',
    );
  });

  it('should allow a workspace package that node_modules links to', async () => {
    const dir = await tree({
      ...dependency('workspace', 'workspace'),
      'node_modules/workspace': { link: '../workspace' },
      'main.ts': user('workspace/mark.js'),
    });

    await expect(buildWithVite(dir, 'main.ts', [macros()])).resolves.toContain(
      'origin = "workspace"',
    );
  });

  it('should refuse a package under node_modules until allow names it', async () => {
    const dir = await tree({
      ...dependency('node_modules/dependency', 'dependency'),
      'main.ts': user('dependency/mark.js'),
    });

    await expect(
      failure(buildWithVite(dir, 'main.ts', [macros()])),
    ).resolves.toMatch(/\[macro-not-allowed\] macros of 'dependency'/u);
    await expect(
      buildWithVite(dir, 'main.ts', [macros({ allow: ['dependency'] })]),
    ).resolves.toContain('origin = "dependency"');
  });

  it('should refuse a package that a symlink into a store reaches', async () => {
    const dir = await tree({
      ...dependency('node_modules/.store/stored', 'stored'),
      'node_modules/stored': { link: '.store/stored' },
      'main.ts': user('stored/mark.js'),
    });

    await expect(
      failure(buildWithVite(dir, 'main.ts', [macros()])),
    ).resolves.toMatch(/\[macro-not-allowed\] macros of 'stored'/u);
  });

  it('should judge an alias by the file that it resolves to', async () => {
    const dir = await tree({
      ...marker('own/mark.ts', 'aliased', '.ts'),
      ...dependency('node_modules/dependency', 'dependency'),
      'main.ts': user('@own/mark.ts'),
      'other.ts': user('@dependency/mark.js'),
    });
    const alias = {
      resolve: {
        alias: {
          '@own': join(dir, 'own'),
          '@dependency': join(dir, 'node_modules/dependency'),
        },
      },
    };

    await expect(
      buildWithVite(dir, 'main.ts', [macros()], alias),
    ).resolves.toContain('origin = "aliased"');
    await expect(
      failure(buildWithVite(dir, 'other.ts', [macros()], alias)),
    ).resolves.toMatch(/\[macro-not-allowed\] macros of 'dependency'/u);
  });

  it('should find no macro for a virtual module', async () => {
    const run = transform(() => '\0virtual:mark');

    await expect(run(user('virtual:mark'), '/p/main.ts')).resolves.toBeNull();
  });

  it("should allow @ydinjs/macros's own macros from node_modules with allow empty", async () => {
    const own = 'node_modules/@ydinjs/macros';
    const dir = await tree({
      [`${own}/package.json`]: { copy: join(PACKAGE, 'package.json') },
      [`${own}/bind.js`]: { copy: join(PACKAGE, 'bind.js') },
      [`${own}/bind.d.ts`]: { copy: join(PACKAGE, 'bind.d.ts') },
      [`${own}/bind.macro.js`]: { copy: join(PACKAGE, 'bind.macro.js') },
      ...dependency('node_modules/dependency', 'dependency'),
      'main.ts': `import { bind } from '@ydinjs/macros/bind.js';
export class A {
  @bind m() {}
}
`,
      'other.ts': user('dependency/mark.js'),
    });

    await expect(buildWithVite(dir, 'main.ts', [macros()])).resolves.toContain(
      'm = this.m.bind(this);',
    );
    await expect(
      failure(buildWithVite(dir, 'other.ts', [macros()])),
    ).resolves.toContain('[macro-not-allowed]');
  });
});

describe('Vite', () => {
  it('should expand in an application build', async () => {
    const dir = await tree({
      ...marker('mark.ts', 'own', '.ts'),
      'main.ts': `${user('./mark.ts')}console.log(new A());\n`,
    });

    await expect(
      buildWithVite(dir, 'main.ts', [macros()], {
        build: { lib: false, rolldownOptions: { input: join(dir, 'main.ts') } },
      }),
    ).resolves.toContain('origin = "own"');
  });

  it('should serve the expansion, and a new one after its macro module changes', async () => {
    const dir = await tree({
      ...marker('mark.ts', 'first', '.ts'),
      'main.ts': user('./mark.ts'),
    });
    const server = await createServer({
      root: dir,
      configFile: false,
      logLevel: 'silent',
      plugins: [macros()],
      server: { middlewareMode: true },
    });

    try {
      const served = async () =>
        (await server.transformRequest('/main.ts'))?.code ?? '';
      const before = await served();

      await writeFile(
        join(dir, 'mark.macro.ts'),
        marker('mark.ts', 'second', '.ts')['mark.macro.ts'] as string,
      );

      await expect
        .poll(served, { timeout: 5000 })
        .toContain('origin = "second"');
      expect(before).toContain('origin = "first"');
    } finally {
      await server.close();
    }
  });
});
