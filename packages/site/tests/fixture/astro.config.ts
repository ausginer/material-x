import type { AstroUserConfig } from 'astro';
import { defineConfig } from 'astro/config';
import { snapshotIntegration } from '../../src/snapshot/integration.ts';

/**
 * The snapshot's fixture: the cases that the site's pages don't hold, built
 * and serialized as the site is. `SNAPSHOT_FIXTURE` chooses its pages: `pass`,
 * whose pages serialize, or `fail`, whose build fails on all but one page.
 */
const config: AstroUserConfig = defineConfig({
  base: '/fixture/',
  trailingSlash: 'always',
  output: 'static',
  build: { format: 'directory' },
  devToolbar: { enabled: false },
  srcDir: `./${process.env['SNAPSHOT_FIXTURE'] ?? 'pass'}`,
  integrations: [snapshotIntegration()],
});

export default config;
