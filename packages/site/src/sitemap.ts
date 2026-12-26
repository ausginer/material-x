/**
 * The Astro integration that writes `sitemap.xml` at the output's root: the
 * absolute address of every page that the build wrote, except `404.html`
 * (`repo:RD-235` property 6).
 */
import { writeFile } from 'node:fs/promises';
import type { AstroIntegration } from 'astro';

export function sitemapIntegration(): AstroIntegration {
  let root = '';

  return {
    name: 'site-sitemap',
    hooks: {
      'astro:config:done': ({ config }) => {
        root = new URL(config.base, config.site).href;
      },
      'astro:build:done': async ({ dir, pages }) => {
        const addresses = pages
          .filter(({ pathname }) => pathname !== '404/')
          .map(({ pathname }) => new URL(pathname, root).href)
          .sort();

        await writeFile(
          new URL('sitemap.xml', dir),
          `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${addresses.map((address) => `  <url><loc>${address}</loc></url>`).join('\n')}
</urlset>
`,
        );
      },
    },
  };
}
