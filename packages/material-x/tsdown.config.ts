/* eslint-disable import-x/no-relative-packages */
import { defineConfig, type UserConfig } from 'tsdown';
import {
  packageFilesToCustomExports,
  packageFilesToTsdownEntries,
} from '../../.scripts/build/package-files.ts';
import { constructComponentTsdownPlugins } from '../../.scripts/build/tsdown-component.ts';
import files from './files.json' with { type: 'json' };

const config: UserConfig = defineConfig({
  deps: {
    neverBundle: [/node_modules/u],
  },
  entry: packageFilesToTsdownEntries(files),
  platform: 'neutral',
  exports: packageFilesToCustomExports(files, [
    'preflight-restore.css',
    'shape/*.css',
  ]),
  dts: true,
  sourcemap: true,
  format: 'esm',
  target: 'esnext',
  outDir: '.',
  clean: false,
  publint: true,
  inputOptions: {
    experimental: {
      nativeMagicString: true,
    },
  },
  plugins: constructComponentTsdownPlugins(),
  watch: false,
  unbundle: true,
});

export default config;
