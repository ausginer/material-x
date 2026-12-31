import { readFile, realpath } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { ResolverFactory } from 'rolldown/experimental';
import { packageOf } from './composition/declarations.ts';
import type { ModuleLoader } from './syntax.ts';

/** A declaration file or a TypeScript source. */
const TYPES = /\.(?:[cm]?ts|tsx)$/u;

/**
 * The directory of the package that has the file `path`. It is the real one, so
 * two paths of one package give the same text: a host can write `/` on Windows,
 * and keep a symbolic link in its ids.
 */
async function packageDirectory(path: string): Promise<string | null> {
  const found = await packageOf(
    { loadDeclared: async (file) => await readFile(file, 'utf8') },
    path,
  );

  return found ? await realpath(found.dir) : null;
}

/**
 * Finds the file that TypeScript's `bundler` resolution reads an import's types
 * from. Rolldown's resolver stops at the first condition that matches, and
 * TypeScript goes on when that gives a JavaScript file with no declarations, so
 * a `types` after it isn't found here.
 *
 * The resolver doesn't know an alias of the build, nor the `paths` of the
 * project. So what it finds doesn't count when it finds the import's module too,
 * and the build's module is in another package. It finds none for a relative
 * import in a directory that has only declarations.
 */
export function typesResolver(): ModuleLoader['resolveTypes'] {
  let resolver: ResolverFactory | undefined;

  return async (specifier, importer, id) => {
    resolver ??= new ResolverFactory({
      conditionNames: ['types', 'import'],
      mainFields: ['module', 'main'],
    });
    // The host can write `/` on Windows, and the resolver reads the system's
    // separator.
    const from = resolve(importer);
    const { path } = await resolver.resolveDtsAsync(from, specifier);
    if (!path || !TYPES.test(path)) {
      return null;
    }
    // The declarations can be in a package of their own, under `@types`, so the
    // import itself says which package it names.
    const { path: named } = await resolver.async(dirname(from), specifier);

    return !named ||
      (await packageDirectory(named)) === (await packageDirectory(id))
      ? path
      : null;
  };
}
