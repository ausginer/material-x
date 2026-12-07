import { defineConfig, type UserConfig } from 'tsdown';

const config: UserConfig = defineConfig({
  entry: {
    index: 'src/index.ts',
    vite: 'src/vite.ts',
    bind: 'src/bind.ts',
    'bind.macro': 'src/bind.macro.ts',
  },
  dts: true,
  format: 'esm',
  sourcemap: true,
  target: 'esnext',
  outDir: '.',
  fixedExtension: false,
  clean: false,
  unbundle: false,
});

export default config;
