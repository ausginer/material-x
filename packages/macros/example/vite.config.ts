import { defineConfig, type UserConfig } from 'vite';
import { macros } from '@ydinjs/macros/vite';

const config: UserConfig = defineConfig({
  root: import.meta.dirname,
  plugins: [macros()],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    minify: false,
    // Vite's preload polyfill isn't a macro's output, so the printed bundle
    // leaves it out.
    modulePreload: { polyfill: false },
  },
});

export default config;
