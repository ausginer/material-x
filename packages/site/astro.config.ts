import type { AstroUserConfig } from 'astro';
import { defineConfig } from 'astro/config';

// Static pages under the Pages base, each at `<route>/index.html`. No
// integration is installed: the pages ship no Astro client runtime
// (`repo:RD-134`, `repo:RD-138`).
const config: AstroUserConfig = defineConfig({
  site: 'https://ausginer.github.io',
  base: '/material-x/',
  trailingSlash: 'always',
  output: 'static',
  build: { format: 'directory' },
  devToolbar: { enabled: false },
  vite: {
    // tproc's store reads its files beside its own module, so the build
    // imports it from the package rather than bundling it.
    environments: {
      prerender: { resolve: { external: ['@ydinjs/tproc'] } },
    },
  },
});

export default config;
