import {
  cp,
  mkdir,
  mkdtemp,
  readFile,
  rm,
  symlink,
  writeFile,
} from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { build as tsdownBuild, type UserConfig as TsdownConfig } from 'tsdown';
import {
  build as viteBuild,
  type InlineConfig,
  type PluginOption,
  type Rolldown,
} from 'vite';

/** The package's directory. */
export const PACKAGE: string = resolve(import.meta.dirname, '..');

/** Where fixture trees go: inside the repository, outside any `node_modules`. */
const ROOT = join(PACKAGE, 'tests/.fixtures');

/**
 * A directory of files, by path. A value `{ link }` is a symbolic link to the
 * directory `link`, relative to its own directory, and a value `{ copy }` copies a file.
 */
export type Tree = Readonly<
  Record<
    string,
    string | Readonly<{ link: string }> | Readonly<{ copy: string }>
  >
>;

/**
 * A tree's own manifest. The trees sit inside this package, so without one an
 * import of `@ydinjs/macros` would resolve to the package itself, by Node's
 * self-reference, before any `node_modules` of the tree.
 */
const MANIFEST = JSON.stringify({
  name: 'fixture',
  private: true,
  type: 'module',
});

/** Writes `tree` in a new directory, with a manifest of its own, and returns it. */
export async function writeTree(tree: Tree): Promise<string> {
  await mkdir(ROOT, { recursive: true });
  const dir = await mkdtemp(join(ROOT, 'tree-'));
  const files: Tree = { 'package.json': MANIFEST, ...tree };

  await Promise.all(
    Object.entries(files).map(async ([path, content]) => {
      const file = join(dir, path);
      await mkdir(dirname(file), { recursive: true });

      if (typeof content === 'string') {
        await writeFile(file, content);
      } else if ('link' in content) {
        await symlink(content.link, file, 'dir');
      } else {
        await cp(content.copy, file);
      }
    }),
  );

  return dir;
}

/** Removes a tree that {@link writeTree} wrote. */
export async function removeTree(dir: string): Promise<void> {
  await rm(dir, { recursive: true, force: true });
}

/**
 * A Vite library build of `entry`, in memory, which bundles everything. It
 * returns the code of its chunks.
 */
export async function buildWithVite(
  root: string,
  entry: string,
  plugins: PluginOption[],
  config: InlineConfig = {},
): Promise<string> {
  const result = (await viteBuild({
    root,
    configFile: false,
    logLevel: 'silent',
    plugins,
    ...config,
    build: {
      write: false,
      minify: false,
      modulePreload: { polyfill: false },
      lib: { entry: join(root, entry), formats: ['es'], fileName: 'out' },
      ...config.build,
    },
  })) as Rolldown.RolldownOutput | Rolldown.RolldownOutput[];
  const [output] = Array.isArray(result) ? result : [result];

  return output!.output
    .map((chunk) => ('code' in chunk ? chunk.code : ''))
    .join('\n');
}

/**
 * A tsdown build of `entries` into `out` under `root`, and the text of the
 * files that it wrote, by name.
 */
export async function buildWithTsdown(
  root: string,
  entries: readonly string[],
  config: TsdownConfig,
): Promise<(name: string) => Promise<string>> {
  const outDir = join(root, 'out');

  await tsdownBuild({
    cwd: root,
    entry: entries.map((entry) => join(root, entry)),
    outDir,
    format: 'esm',
    fixedExtension: false,
    config: false,
    logLevel: 'silent',
    ...config,
  });

  return (name) => readFile(join(outDir, name), 'utf8');
}

/** A message that a failed build's error carries. */
export async function failure(build: Promise<unknown>): Promise<string> {
  try {
    await build;
  } catch (error) {
    return (error as Error).message;
  }

  throw new Error('the build succeeded');
}
