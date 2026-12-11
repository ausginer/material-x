import { satteri } from '@astrojs/markdown-satteri';
import type { AstroUserConfig } from 'astro';
import { defineConfig } from 'astro/config';
import { snapshotIntegration } from './src/snapshot/integration.ts';
import { specHastPlugins, specMdastPlugins } from './src/spec/markdown.ts';

// Static pages under the Pages base, each at `<route>/index.html`. The pages
// ship no Astro client runtime (`repo:RD-134`, `repo:RD-138`): the one
// integration runs at the end of the build, and adds no client code.
const config: AstroUserConfig = defineConfig({
  site: 'https://ausginer.github.io',
  base: '/material-x/',
  trailingSlash: 'always',
  output: 'static',
  build: { format: 'directory' },
  devToolbar: { enabled: false },
  integrations: [snapshotIntegration()],
  // The site's transforms of the spec copy's pages (`repo:RD-162` property 3).
  markdown: {
    processor: satteri({
      mdastPlugins: specMdastPlugins,
      hastPlugins: specHastPlugins,
      // The copy's text as it writes it, quotes and apostrophes too.
      features: { smartPunctuation: false },
    }),
  },
  vite: {
    // tproc's store reads its files beside its own module, so the build
    // imports it from the package rather than bundling it.
    environments: {
      prerender: { resolve: { external: ['@ydinjs/tproc'] } },
    },
  },
});

export default config;
