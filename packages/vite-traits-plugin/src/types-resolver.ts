import { resolve } from 'node:path';
import { ResolverFactory } from 'rolldown/experimental';
import type { ModuleLoader } from './syntax.ts';

/** A declaration file or a TypeScript source. */
const TYPES = /\.(?:[cm]?ts|tsx)$/u;

/**
 * Finds the file that TypeScript's `bundler` resolution reads an import's types
 * from. Rolldown's resolver stops at the first condition that matches, and
 * TypeScript goes on when that gives a JavaScript file with no declarations, so
 * a `types` after it isn't found here.
 */
export function typesResolver(): ModuleLoader['resolveTypes'] {
  let resolver: ResolverFactory | undefined;

  return async (specifier, importer) => {
    resolver ??= new ResolverFactory({ conditionNames: ['types', 'import'] });
    // The host can write `/` on Windows, and the resolver reads the system's
    // separator.
    const { path } = await resolver.resolveDtsAsync(
      resolve(importer),
      specifier,
    );

    return path && TYPES.test(path) ? path : null;
  };
}
