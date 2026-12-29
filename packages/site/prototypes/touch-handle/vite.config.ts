import { defineConfig, type UserConfig } from 'vite';

const config: UserConfig = defineConfig({
  root: import.meta.dirname,
  build: {
    outDir: '../../node_modules/.cache/touch-handle',
    emptyOutDir: true,
  },
  preview: {
    host: '0.0.0.0',
    // The port that the owner's phones already open for Storybook.
    port: 6006,
    strictPort: true,
    allowedHosts: true,
  },
});

export default config;
