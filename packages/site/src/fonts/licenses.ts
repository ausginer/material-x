/**
 * The Astro integration that copies the fonts' license texts beside the built
 * font files (`repo:RD-183` property 3). The bundler writes only the files that
 * a page names.
 */
import { copyFile, readdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import type { AstroIntegration } from 'astro';
import { FONTS_DIR } from './manifest.ts';

export function fontLicensesIntegration(): AstroIntegration {
  let assets = '';

  return {
    name: 'site-font-licenses',
    hooks: {
      'astro:config:done': ({ config }) => {
        ({ assets } = config.build);
      },
      'astro:build:done': async ({ dir }) => {
        const from = resolve(process.cwd(), FONTS_DIR);
        const licenses = (await readdir(from)).filter((file) =>
          file.startsWith('LICENSE-'),
        );

        await Promise.all(
          licenses.map((file) =>
            copyFile(resolve(from, file), new URL(`${assets}/${file}`, dir)),
          ),
        );
      },
    },
  };
}
