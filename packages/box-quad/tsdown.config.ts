/* eslint-disable import-x/no-relative-packages */
import { defineConfig, type UserConfig } from 'tsdown';
import { packageFilesToTsdownEntries } from '../../.scripts/build/package-files.ts';
import { constructLibraryTsdownPlugins } from '../../.scripts/build/tsdown-library.ts';
import files from './files.json' with { type: 'json' };

const config: UserConfig = defineConfig({
  entry: packageFilesToTsdownEntries(files),
  platform: 'neutral',
  exports: {
    customExports() {
      return {
        '.': {
          types: './index.d.ts',
          default: './index.js',
        },
        './package.json': './package.json',
      };
    },
  },
  dts: true,
  format: 'esm',
  sourcemap: true,
  target: 'esnext',
  outDir: '.',
  fixedExtension: false,
  clean: false,
  plugins: constructLibraryTsdownPlugins(),
  unbundle: true,
});

export default config;
