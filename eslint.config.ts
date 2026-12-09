import { defineConfig, globalIgnores, type Config } from 'eslint/config';
import oxlint from 'eslint-plugin-oxlint';
import base from './eslint.base.config.ts';

/**
 * A class member that follows a `this: void` overload and is neither another
 * `this: void` overload nor an implementation with `@bind`: the overload says
 * that the method works detached, and only `@bind` on the implementation right
 * below it makes that true (`repo:RD-150` property 4). Another overload, an
 * implementation without the decorator, or another member between the overload
 * and its implementation is reported. A configuration that sets `no-restricted-syntax`
 * for some files replaces this list for them, so it includes this entry.
 */
export const bindOverloadRestriction = {
  selector:
    "MethodDefinition[value.type='TSEmptyBodyFunctionExpression'][value.params.0.name='this'][value.params.0.typeAnnotation.typeAnnotation.type='TSVoidKeyword'] + MethodDefinition:not(MethodDefinition[value.type='TSEmptyBodyFunctionExpression'][value.params.0.name='this'][value.params.0.typeAnnotation.typeAnnotation.type='TSVoidKeyword'], MethodDefinition[value.type='FunctionExpression']:has(> Decorator[expression.name='bind']))",
  message:
    'The `this: void` overloads sit directly above the implementation, which has `@bind` (repo:RD-150 property 4).',
} as const;

const config: readonly Config[] = defineConfig(
  ...base,
  ...oxlint.buildFromOxlintConfigFile('./.oxlintrc.json'),
  // oxlint lints an `.astro` file's scripts. ESLint has no parser for the
  // file, and the configurations above take oxlint's globs, which name it
  // (`repo:RD-138` property 5). The ignore is here and not in
  // `eslint.base.config.ts`, which `just oxlint-migrate` turns into oxlint's
  // own ignores.
  globalIgnores(['**/*.astro']),
  {
    // disable rules duplicated in Oxlint but not handled by
    // `buildFromOxlintConfigFile`.
    rules: {
      '@typescript-eslint/no-unsafe-type-assertion': 'off',
      'import-x/no-mutable-exports': 'off',
      '@typescript-eslint/promise-function-async': 'off',
      '@typescript-eslint/consistent-type-assertions': 'off',
      '@typescript-eslint/max-params': 'off',
      '@typescript-eslint/no-unnecessary-type-parameters': 'off',
      // The type-aware form of `typescript/no-empty-object-type`: it reports a
      // type that resolves to `{}` rather than one written as `{}`.
      // `.oxlintrc.json` sets both to `allow`, and `buildFromOxlintConfigFile`
      // turns an ESLint rule off only for an oxlint rule that is on, so the
      // allow doesn't reach ESLint.
      '@typescript-eslint/no-generated-empty-object-type': 'off',
      // oxlint runs `typescript/unbound-method`, the one form of the check
      // (`repo:RD-150`).
      '@typescript-eslint/unbound-method': 'off',
    },
  },
  {
    files: ['**/*.{ts,tsx,mts,cts}'],
    rules: {
      'no-restricted-syntax': ['error', bindOverloadRestriction],
    },
  },
);

export default config;
