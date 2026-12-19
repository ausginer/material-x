/* eslint-disable import-x/no-relative-packages */
import config from '../../eslint.config.ts';

// The fixture's packages stand for built files, which the build's readings read
// as text, and `dist` holds the rows' builds. Neither is in the package's
// tsconfig, so the typed linter doesn't read them.
const withIgnores: typeof config = [
  ...config,
  { ignores: ['tests/fixture/dist/**', 'tests/fixture/packages/**'] },
];

export default withIgnores;
