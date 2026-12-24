/**
 * The environment that keeps the machine's git settings out of a test's scratch
 * repository: the system's and the user's configuration files, and the ignore
 * and attributes files that git reads by default from the user's configuration
 * directory. Git reads those two also when no configuration file names them, so
 * they are named here. `git` and the scripts that run it inherit the variables.
 *
 * It also hides `safe.directory`, which a machine may need for its own checkout,
 * so it is for scratch repositories alone.
 */
export const SCRATCH_GIT_ENV: Readonly<Record<string, string>> = {
  GIT_CONFIG_SYSTEM: '/dev/null',
  GIT_CONFIG_GLOBAL: '/dev/null',
  GIT_CONFIG_COUNT: '2',
  GIT_CONFIG_KEY_0: 'core.excludesFile',
  GIT_CONFIG_VALUE_0: '/dev/null',
  GIT_CONFIG_KEY_1: 'core.attributesFile',
  GIT_CONFIG_VALUE_1: '/dev/null',
};
