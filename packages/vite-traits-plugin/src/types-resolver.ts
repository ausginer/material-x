import { ResolverFactory } from 'rolldown/experimental';
import type { ModuleLoader } from './syntax.ts';

/** A declaration file or a TypeScript source. */
const TYPES = /\.(?:[cm]?ts|tsx)$/u;

/**
 * Finds the file that TypeScript's `bundler` resolution reads an import's types
 * from.
 *
 * TypeScript tries the conditions that match in the manifest's order, and goes
 * on when one gives a JavaScript file with no declarations. Rolldown's resolver
 * stops there, so a `types` after an `import` is found by a second resolution,
 * which `import` doesn't match.
 */
export function typesResolver(): ModuleLoader['resolveTypes'] {
  let resolvers: readonly ResolverFactory[] | undefined;

  return async (specifier, importer) => {
    resolvers ??= [['types', 'import'], ['types']].map(
      (conditionNames) => new ResolverFactory({ conditionNames }),
    );
    for (const resolver of resolvers) {
      // oxlint-disable-next-line no-await-in-loop -- the second is for what the first doesn't find
      const { path } = await resolver.resolveDtsAsync(importer, specifier);
      if (path && TYPES.test(path)) {
        return path;
      }
    }

    return null;
  };
}
