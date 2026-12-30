import { satteri } from '@astrojs/markdown-satteri';
import type { AstroUserConfig } from 'astro';
import { defineConfig } from 'astro/config';
import { iconCheckIntegration } from './src/fonts/icon-check.ts';
import { fontLicensesIntegration } from './src/fonts/licenses.ts';
import { renderPickerMotion } from './src/picker/motion.ts';
import { previewIntegration } from './src/preview/integration.ts';
import { projectPageIntegration } from './src/projects/fixture-page.ts';
import { redirectsIntegration } from './src/redirects/integration.ts';
import { sitemapIntegration } from './src/sitemap.ts';
import { snapshotIntegration } from './src/snapshot/integration.ts';
import { specHastPlugins, specMdastPlugins } from './src/spec/markdown.ts';

const site = 'https://ydinjs.ausginer.com';

// Static pages at the root of the site's domain, each at `<route>/index.html`. The pages
// ship no Astro client runtime (`repo:RD-134`, `repo:RD-138`): the
// integrations run at the end of the build, and add no client code. The check
// of the icons reads the pages before the snapshot changes them.
const config: AstroUserConfig = defineConfig({
  site,
  trailingSlash: 'always',
  output: 'static',
  build: { format: 'directory' },
  devToolbar: { enabled: false },
  integrations: [
    projectPageIntegration(),
    iconCheckIntegration(),
    fontLicensesIntegration(),
    previewIntegration(),
    sitemapIntegration(),
    snapshotIntegration(),
    redirectsIntegration(),
  ],
  // The site's transforms of the spec copy's pages (`repo:RD-162` property 3).
  markdown: {
    processor: satteri({
      mdastPlugins: specMdastPlugins,
      hastPlugins: specHastPlugins(new URL(site)),
      // The copy's text as it writes it, quotes and apostrophes too.
      features: { smartPunctuation: false },
    }),
  },
  vite: {
    // The one text of tproc's springs that a page's script holds.
    define: { PICKER_MOTION_CSS: JSON.stringify(renderPickerMotion()) },
    // tproc's store reads its files beside its own module, so the build
    // imports it from the package rather than bundling it. The color library
    // imports a module without its extension, which Node refuses, so the
    // build bundles it (`repo:RD-170` property 2).
    environments: {
      prerender: {
        resolve: {
          external: ['@ydinjs/tproc'],
          noExternal: ['@material/material-color-utilities'],
        },
      },
    },
  },
});

export default config;
