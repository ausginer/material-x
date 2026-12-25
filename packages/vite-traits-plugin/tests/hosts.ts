import { mkdir, mkdtemp, writeFile } from 'node:fs/promises';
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
import { viteTraitsPlugin } from '../src/plugin.ts';

/** The module that a composition's functions and types come from. */
export const COMPOSITION = '@ydinjs/core/traits/composition.js';

/** What the hosts leave out of a build: this workspace's packages. */
export const EXTERNAL: readonly RegExp[] = [/^@ydinjs\//u];

/** Builds or serves `component.ts` of a directory with the given plugins. */
export type Host = (dir: string, plugins: Plugin[]) => Promise<unknown>;

/** Every host that the plugin runs in. */
export const HOSTS: Readonly<
  Record<'rolldown' | 'tsdown' | "Vite's build" | "Vite's dev server", Host>
> = {
  async rolldown(dir, plugins) {
    const bundle = await rolldown({
      input: join(dir, 'component.ts'),
      external: [...EXTERNAL],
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
      deps: { neverBundle: [...EXTERNAL] },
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
        rolldownOptions: { external: [...EXTERNAL] },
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

/** Writes `files`, by path, into a fresh directory of `root`, as a package. */
export async function project(
  root: string,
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

/** The text that the plugin gives `host` for the component of `dir`. */
export async function flattened(host: Host, dir: string): Promise<string> {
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
