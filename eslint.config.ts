import { defineConfig, globalIgnores, type Config } from 'eslint/config';
import oxlint from 'eslint-plugin-oxlint';
import base from './eslint.base.config.ts';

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
      // `eslint-config-vaadin` refuses `for…in`, labels and `with` through this
      // rule. The repository allows `for…in` (`repo:RD-216`), and oxlint's
      // `no-labels` and `no-with` refuse the other two. The repository's own
      // rules on syntax are in `packages/oxlint-plugin` (`repo:RD-209`).
      'no-restricted-syntax': 'off',
    },
  },
);

export default config;
