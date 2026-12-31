import { cp, mkdir, mkdtemp, readdir, rm, writeFile } from 'node:fs/promises';
import { basename, dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { rolldown, type Plugin } from 'rolldown';
import {
  createServer,
  build as viteBuild,
  type PluginOption,
  type ViteDevServer,
  normalizePath,
} from 'vite';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import * as development from '../src/index.ts';

/**
 * Templates and stylesheets through each host that the package's plugins run
 * in (#978).
 */
type Assets = Pick<
  typeof development,
  'constructCSSStyles' | 'constructCSSTokens' | 'constructHTMLTemplate'
>;

type Files = Readonly<Record<string, string>>;

const FILES: Files = {
  'main.ts': `import template from './host.tpl.html';
import plain from './plain.ctr.css';
import styles from './main.css.ts';
export { plain, styles, template };
`,
  'host.tpl.html': '<div><!--#include "./part.tpl.html"--></div>\n',
  'part.tpl.html': '<i class="part"></i>\n',
  'plain.ctr.css': ':host { color: green; }\n',
  'main.css.ts': `import { color } from './color.ts';
export default \`:host { color: \${color}; }\`;
`,
  'color.ts': "export const color = 'red';\n",
};

let root: string;

beforeAll(async () => {
  root = await mkdtemp(join(import.meta.dirname, 'gen-hosts-'));
});

afterAll(async () => {
  await rm(root, { recursive: true, force: true });
});

/** Writes `files`, by path, into a fresh directory. */
async function tree(files: Files): Promise<string> {
  const dir = await mkdtemp(join(root, 'case-'));
  await Promise.all(
    Object.entries(files).map(async ([name, text]) => {
      const file = join(dir, name);
      await mkdir(dirname(file), { recursive: true });
      await writeFile(file, text);
    }),
  );

  return dir;
}

/** Every plugin of the package, and one that records what they compile. */
function plugins(
  assets: Assets,
  isProd: boolean,
  compiled: Map<string, string>,
): Plugin[] {
  return [
    assets.constructHTMLTemplate(),
    assets.constructCSSStyles({ isProd }),
    assets.constructCSSTokens({ isProd }),
    {
      name: 'recorder',
      transform(code, id) {
        compiled.set(basename(id.split('?', 1)[0]!), code);

        return null;
      },
    },
  ];
}

async function serve(dir: string, given: Plugin[]): Promise<ViteDevServer> {
  return await createServer({
    root: dir,
    configFile: false,
    logLevel: 'silent',
    plugins: given as PluginOption[],
  });
}

/** Asks for `main.ts` and then for each module that it imports. */
async function request({ environments }: ViteDevServer): Promise<void> {
  const main = await environments.client.transformRequest('/main.ts');
  await Promise.all(
    [...main!.code.matchAll(/ from "([^"]+)"/gu)].map(
      async ([, url]) => await environments.client.transformRequest(url!),
    ),
  );
}

/** Builds or serves `main.ts` of a directory and what it imports. */
const HOSTS: Readonly<
  Record<string, (dir: string, given: Plugin[]) => Promise<void>>
> = {
  async rolldown(dir, given) {
    const bundle = await rolldown({
      input: join(dir, 'main.ts'),
      cwd: dir,
      plugins: given,
      logLevel: 'silent',
    });
    await bundle.generate({ format: 'es' });
    await bundle.close();
  },
  async "Vite's build"(dir, given) {
    await viteBuild({
      root: dir,
      configFile: false,
      logLevel: 'silent',
      plugins: given as PluginOption[],
      build: {
        write: false,
        lib: { entry: join(dir, 'main.ts'), formats: ['es'], fileName: 'out' },
      },
    });
  },
  async "Vite's dev server"(dir, given) {
    const server = await serve(dir, given);
    try {
      await request(server);
    } finally {
      await server.close();
    }
  },
};

/** What `host` compiles of `files`, by file name. */
async function compile(
  host: string,
  files: Files,
  assets: Assets = development,
  isProd = false,
): Promise<ReadonlyMap<string, string>> {
  const compiled = new Map<string, string>();
  await HOSTS[host]!(await tree(files), plugins(assets, isProd, compiled));

  return compiled;
}

/** A path in the form in which `host` writes its ids. */
function hostPath(host: string, path: string): string {
  return host === 'rolldown' ? path : normalizePath(path);
}

describe.each(Object.keys(HOSTS))('with %s (#978)', (host) => {
  it('should compile a template with an include', async () => {
    const compiled = await compile(host, {
      ...FILES,
      'main.ts': "export { default } from './host.tpl.html';\n",
    });

    expect(compiled.get('host.tpl.html')).toContain(
      'tpl.innerHTML = "<div><i class=part></i></div>"',
    );
  });

  it('should compile a .ctr.css', async () => {
    const compiled = await compile(host, {
      ...FILES,
      'main.ts': "export { default } from './plain.ctr.css';\n",
    });

    expect(compiled.get('plain.ctr.css')).toMatch(
      /replaceSync\(`:host \{\s*color: green;\s*\}`\)/u,
    );
  });

  it('should compile a .css.ts that imports another module', async () => {
    const compiled = await compile(host, {
      ...FILES,
      'main.ts': "export { default } from './main.css.ts';\n",
    });

    expect(compiled.get('main.css.ts')).toMatch(
      /replaceSync\(`:host \{\s*color: red;\s*\}`\)/u,
    );
  });

  it('should name the included file whose include is a cycle as the host writes its path', async () => {
    const dir = await tree({
      'main.ts': "export { default } from './host.tpl.html';\n",
      'host.tpl.html': '<!--#include "./lib/part.tpl.html"-->\n',
      'lib/part.tpl.html': '<!--#include "../host.tpl.html"-->\n',
    });

    await expect(
      HOSTS[host]!(dir, plugins(development, false, new Map())),
    ).rejects.toThrow(
      `${hostPath(host, join(dir, 'lib/part.tpl.html'))}: the include of "../host.tpl.html" is a cycle`,
    );
  });

  it('should name a stylesheet that fails to compile as the host writes its path', async () => {
    const dir = await tree({
      'main.ts': "export { default } from './main.css.ts';\n",
      'main.css.ts':
        "export default ':host { transition-property: --_level; }';\n",
    });

    await expect(
      HOSTS[host]!(dir, plugins(development, false, new Map())),
    ).rejects.toThrow(`${hostPath(host, join(dir, 'main.css'))}: `);
  });
});

describe('a production build (#978)', () => {
  const PACKAGE = join(import.meta.dirname, '..');
  let production: Assets;

  // The plugin reads the list of private properties from the `node_modules` two
  // directories above its built file. A copy of the built package has a list of
  // its own there, so the rows write nothing into the repository's.
  beforeAll(async () => {
    const modules = join(root, 'installed/node_modules');
    const copy = join(modules, '@ydinjs/vite-custom-element-assets');
    const list = join(modules, 'node_modules/.cache/css');
    await Promise.all([
      cp(join(PACKAGE, 'css'), join(copy, 'css'), { recursive: true }),
      ...(await readdir(PACKAGE))
        .filter((name) => name.endsWith('.js') || name === 'package.json')
        .map(async (name) => {
          await cp(join(PACKAGE, name), join(copy, name));
        }),
      mkdir(list, { recursive: true }).then(async () => {
        await writeFile(
          join(list, 'css-private-props.json'),
          '{ "--_level": "--mx-a", "--_motion": "--mx-b" }',
        );
      }),
    ]);
    production = (await import(
      pathToFileURL(join(copy, 'index.js')).href
    )) as Assets;
  });

  it.each(['rolldown', "Vite's build"])(
    'should give a private property of a .css.ts the name that the list gives it, with %s',
    async (host) => {
      const compiled = await compile(
        host,
        {
          'main.ts': `export { default } from './main.css.ts';
export const name = '--_level';
`,
          'main.css.ts': `import { level } from './level.ts';
export default \`:host { --_level: \${level}; }\`;
`,
          'level.ts': 'export const level = 3;\n',
        },
        production,
        true,
      );

      expect(compiled.get('main.css.ts')).toMatch(/:host\{--mx-a:\s*3\}/u);
      expect(compiled.get('main.ts')).toMatch(/name = (['"])--mx-a\1/u);
    },
  );
});

describe("a stylesheet on Vite's dev server (#978)", () => {
  it('should be served with the change of a module that it imports', async () => {
    const dir = await tree({
      ...FILES,
      'main.ts': "export { default } from './main.css.ts';\n",
    });
    const compiled = new Map<string, string>();
    const server = await serve(dir, plugins(development, false, compiled));

    try {
      await request(server);
      const before = compiled.get('main.css.ts');
      // A write before the watcher reaches the file gives no event.
      await vi.waitFor(
        () => {
          expect(server.watcher.getWatched()[dir]).toContain('color.ts');
        },
        { timeout: 10_000, interval: 100 },
      );
      await writeFile(join(dir, 'color.ts'), "export const color = 'blue';\n");
      await vi.waitFor(
        async () => {
          await request(server);
          expect(compiled.get('main.css.ts')).toContain('color: #00f');
        },
        { timeout: 10_000, interval: 100 },
      );

      expect(before).toContain('color: red');
    } finally {
      await server.close();
    }
  }, 30_000);
});
