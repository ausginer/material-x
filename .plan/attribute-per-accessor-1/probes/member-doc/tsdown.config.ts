import { defineConfig } from 'tsdown';

export default defineConfig({
  entry: ['t.ts'],
  dts: true,
  format: 'esm',
  outDir: 'out',
  platform: 'neutral',
});
