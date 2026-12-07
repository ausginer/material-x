import { defineConfig, type UserConfig } from 'tsdown';
import { macros } from '@ydinjs/macros/vite';

const config: UserConfig = defineConfig({
  entry: ['src/counter.ts', 'src/public.ts'],
  dts: true,
  format: 'esm',
  outDir: 'dist',
  fixedExtension: false,
  tsconfig: '../../tsconfig.json',
  plugins: [macros()],
});

export default config;
