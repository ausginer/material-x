import type { UserConfigFnObject } from 'vite';
import { defineConfig } from 'vitest/config';
// eslint-disable-next-line import-x/no-relative-packages
import { createViteCustomElementAssetsTestConfig } from '../../.scripts/vitest/vitest-config.ts';

const config: UserConfigFnObject = defineConfig(() =>
  createViteCustomElementAssetsTestConfig(new URL('./', import.meta.url)),
);

export default config;
