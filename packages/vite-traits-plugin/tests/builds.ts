import { mkdir, readdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { rolldown, type Plugin } from 'rolldown';
import { build as tsdown } from 'tsdown';
import { build as vite } from 'vite';
import { viteTraitsPlugin } from '../src/plugin.ts';

/** Core stays outside each build. */
const EXTERNAL = [/^@ydinjs\//u];

const TSCONFIG = fileURLToPath(new URL('../tsconfig.json', import.meta.url));

/** Builds the module `input`, or several by name, into `outDir` as a library. */
export type Build = (
  input: string | Readonly<Record<string, string>>,
  outDir: string,
  plugins: Plugin[],
  tsconfig?: string,
) => Promise<unknown>;

/** A library build by each host, by its name. */
export const BUILDS: Readonly<Record<'rolldown' | 'tsdown' | 'vite', Build>> = {
  rolldown: async (input, outDir, plugins, tsconfig) => {
    const bundle = await rolldown({
      input: typeof input === 'string' ? input : { ...input },
      external: EXTERNAL,
      plugins,
      logLevel: 'warn',
      ...(tsconfig === undefined ? {} : { tsconfig }),
    });
    await bundle.write({ dir: outDir, format: 'es' });
    await bundle.close();
  },
  tsdown: (input, outDir, plugins, tsconfig = TSCONFIG) =>
    tsdown({
      config: false,
      entry: typeof input === 'string' ? input : { ...input },
      outDir,
      format: 'esm',
      platform: 'neutral',
      tsconfig,
      dts: false,
      deps: { neverBundle: EXTERNAL },
      // The neutral platform reads no `main` of a manifest.
      inputOptions: { resolve: { mainFields: ['main'] } },
      plugins,
      failOnWarn: false,
      // tsdown gives a plugin no warning at `silent`.
      logLevel: 'warn',
    }),
  // Vite reads the nearest configuration to the module.
  vite: (input, outDir, plugins) =>
    vite({
      configFile: false,
      root: typeof input === 'string' ? dirname(input) : dirname(outDir),
      logLevel: 'silent',
      plugins,
      build: {
        outDir,
        minify: false,
        lib: {
          entry: typeof input === 'string' ? input : { ...input },
          formats: ['es'],
          ...(typeof input === 'string' ? { fileName: 'foo' } : {}),
        },
        rolldownOptions: { external: EXTERNAL },
      },
    }),
};

/** Writes each file of `files`, by its path in `dir`. */
export async function writeFiles(
  dir: string,
  files: Readonly<Record<string, string>>,
): Promise<void> {
  await Promise.all(
    Object.entries(files).map(async ([path, text]) => {
      await mkdir(dirname(join(dir, path)), { recursive: true });
      await writeFile(join(dir, path), text);
    }),
  );
}

/** The one JavaScript file that a build wrote to `outDir`. */
export async function builtFile(outDir: string): Promise<string> {
  const files = await readdir(outDir);

  return join(
    outDir,
    files.find((file) => /\.m?js$/u.test(file))!,
  );
}

/** A built module, and the conflict warnings that its build gave. */
export type BuiltModule<T> = Readonly<{
  module: T;
  warnings: readonly string[];
}>;

/**
 * Builds `input` with the flattener, after `plugins`, into the directory beside
 * it, and runs it.
 */
export async function buildAndImport<T>(
  build: Build,
  input: string,
  tsconfig?: string,
  plugins: readonly Plugin[] = [],
): Promise<BuiltModule<T>> {
  const outDir = join(dirname(input), 'out');
  const warnings: string[] = [];
  const collector: Plugin = {
    name: 'collector',
    onLog(_level, { message }) {
      const [, text] =
        /trait-flattener \(trait-member-conflict\): (.*)/u.exec(message) ?? [];
      if (text) {
        warnings.push(text);
      }

      // The host prints nothing.
      return false;
    },
  };
  await build(
    input,
    outDir,
    [...plugins, viteTraitsPlugin(), collector] as Plugin[],
    tsconfig,
  );
  const module = (await import(
    pathToFileURL(await builtFile(outDir)).href
  )) as T;

  return { module, warnings };
}
