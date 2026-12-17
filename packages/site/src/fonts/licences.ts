/**
 * The Astro integration that copies the fonts' licence texts beside the built
 * font files (`repo:RD-183` property 3). The bundler writes only the files that
 * a page names.
 */
import { copyFile, readdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import type { AstroIntegration } from 'astro';
import { FONTS_DIR } from './manifest.ts';

export function fontLicencesIntegration(): AstroIntegration {
  let assets = '';

  return {
    name: 'site-font-licences',
    hooks: {
      'astro:config:done': ({ config }) => {
        ({ assets } = config.build);
      },
      'astro:build:done': async ({ dir }) => {
        const from = resolve(process.cwd(), FONTS_DIR);
        const licences = (await readdir(from)).filter((file) =>
          file.startsWith('LICENSE-'),
        );

        await Promise.all(
          licences.map((file) =>
            copyFile(resolve(from, file), new URL(`${assets}/${file}`, dir)),
          ),
        );
      },
    },
  };
}
