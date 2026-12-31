/**
 * The Astro integration that writes a redirect at each old address of the site,
 * and at `/`, which leads to Material X until ydinjs has a Home
 * (`repo:RD-276` properties 1, 4, 5 and 8). They aren't pages of Astro's, so
 * the sitemap doesn't list them, and they have no `data-pagefind-body`, so the
 * search doesn't find them.
 */
import { mkdir, writeFile } from 'node:fs/promises';
import type { AstroIntegration } from 'astro';
import { COPY_ADDRESSES, OLD_ADDRESSES } from './old-addresses.ts';
import { openNewAddress } from './open-new-address.ts';

/**
 * A page that goes on to `path` before it draws anything. With scripts disabled
 * it goes there without its query and fragment, which only a script can read.
 */
function renderRedirect(
  path: string,
  storybook: string | null,
  site: string,
): string {
  const address = new URL(path, site).href;
  const args = [path, storybook].map((value) => JSON.stringify(value)).join();

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="color-scheme" content="light dark">
    <title>This page has moved · Material X</title>
    <link rel="canonical" href="${address}">
    <script>(${openNewAddress.toString()})(${args})</script>
    <noscript><meta http-equiv="refresh" content="0; url=${path}"></noscript>
  </head>
  <body>
    <p>This page has moved to <a href="${path}">${address}</a>.</p>
  </body>
</html>
`;
}

export function redirectsIntegration(): AstroIntegration {
  let site = '';

  return {
    name: 'site-redirects',
    hooks: {
      'astro:config:done': ({ config }) => {
        site = config.site!;
      },
      'astro:build:done': async ({ dir }) => {
        const write = async (
          oldPath: string,
          newPath: string,
          storybook: string | null = null,
        ): Promise<void> => {
          const directory = new URL(oldPath, dir);

          await mkdir(directory, { recursive: true });
          await writeFile(
            new URL('index.html', directory),
            renderRedirect(`/${newPath}`, storybook, site),
          );
        };

        await Promise.all([
          write('', 'material-x/', '/storybook/'),
          ...OLD_ADDRESSES.map((path) => write(path, `material-x/${path}`)),
          ...COPY_ADDRESSES.map((path) => write(`material-x/${path}`, path)),
        ]);
      },
    },
  };
}
