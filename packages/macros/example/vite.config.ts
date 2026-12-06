import { macros } from '@ydinjs/macros/vite';
import { defineConfig, type UserConfig } from 'vite';

const config: UserConfig = defineConfig({
  root: import.meta.dirname,
  plugins: [macros()],
  build: { outDir: 'dist', emptyOutDir: true, minify: false },
});

export default config;
