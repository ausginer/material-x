/* eslint-disable import-x/no-relative-packages */
import { fileURLToPath } from 'node:url';
import { defineConfig, type Rolldown, type UserConfig } from 'tsdown';
import {
  packageFilesToCustomExports,
  packageFilesToTsdownEntries,
} from '../../.scripts/build/package-files.ts';
import { constructLibraryTsdownPlugins } from '../../.scripts/build/tsdown-library.ts';
import files from './files.json' with { type: 'json' };

/**
 * Builds `default/motion-effects.js` from its source's values, as literals.
 * The source derives them from the token store, which only Node can read, and
 * browser code imports the table.
 */
function motionEffectsPlugin(): Rolldown.Plugin {
  const source = fileURLToPath(
    new URL('src/default/motion-effects.ts', import.meta.url),
  );

  return {
    name: 'tproc:motion-effects',
    async load(id) {
      if (id !== source) {
        return null;
      }

      const { default: motionEffects } = (await import(source)) as Readonly<{
        default: unknown;
      }>;

      return `export default ${JSON.stringify(motionEffects, null, 2)};\n`;
    },
  };
}

const config: UserConfig = defineConfig({
  entry: packageFilesToTsdownEntries(files),
  platform: 'neutral',
  exports: packageFilesToCustomExports(files),
  dts: true,
  format: 'esm',
  sourcemap: true,
  target: 'esnext',
  outDir: '.',
  fixedExtension: false,
  clean: false,
  plugins: [motionEffectsPlugin(), ...constructLibraryTsdownPlugins()],
  unbundle: true,
});

export default config;
