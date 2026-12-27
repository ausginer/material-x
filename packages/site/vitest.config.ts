import type { UserConfigFnObject } from 'vite';
import { defineConfig } from 'vitest/config';
// eslint-disable-next-line import-x/no-relative-packages
import { createSiteTestConfig } from '../../.scripts/vitest/vitest-config.ts';

const config: UserConfigFnObject = defineConfig(() =>
  createSiteTestConfig(new URL('./', import.meta.url)),
);

export default config;
