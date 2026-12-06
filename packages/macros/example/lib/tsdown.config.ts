import { macros } from '@ydinjs/macros/vite';
import { defineConfig, type UserConfig } from 'tsdown';

const config: UserConfig = defineConfig({
  entry: ['src/counter.ts'],
  dts: true,
  format: 'esm',
  outDir: 'dist',
  fixedExtension: false,
  tsconfig: '../../tsconfig.json',
  plugins: [macros()],
});

export default config;
