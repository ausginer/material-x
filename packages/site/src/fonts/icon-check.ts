/**
 * The Astro integration that fails the build when its pages name an icon that
 * the committed icon font doesn't hold (`repo:RD-183` property 3). It reads
 * the pages and style sheets that Astro wrote, before the snapshot.
 *
 * `SITE_ICON_PAGE` names an `.astro` file that the build adds at `/icon-page/`,
 * so a row can build the site with a page of its own.
 */
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { AstroIntegration } from 'astro';
import { type IconReading, readIconNames } from './icons.ts';
import { FONTS_DIR, MANIFEST_FILE, type FontManifest } from './manifest.ts';

/**
 * What fails the build of a reading, or `null`: the icons that `held` lacks,
 * and the contents that name no icon.
 */
export function findIconFaults(
  { names, unread }: IconReading,
  held: readonly string[],
): string | null {
  const missing = names.filter((name) => !held.includes(name));
  const faults = [
    ...(missing.length > 0
      ? [
          `The icon font doesn't hold ${missing.join(', ')}: run \`just fonts\` in packages/site and commit its diff`,
        ]
      : []),
    ...unread.map(
      (content) =>
        `A rule in the icon font has the content ${content}, which names no icon that src/fonts/icons.ts reads`,
    ),
  ];

  return faults.length > 0 ? faults.join('\n') : null;
}

export function iconCheckIntegration(): AstroIntegration {
  return {
    name: 'site-icon-check',
    hooks: {
      'astro:config:setup': ({ injectRoute }) => {
        const page = process.env['SITE_ICON_PAGE'];

        if (page) {
          injectRoute({ pattern: '/icon-page/', entrypoint: page });
        }
      },
      'astro:build:done': async ({ dir }) => {
        const { icons } = JSON.parse(
          await readFile(
            resolve(process.cwd(), FONTS_DIR, MANIFEST_FILE),
            'utf8',
          ),
        ) as FontManifest;
        const faults = findIconFaults(
          await readIconNames(fileURLToPath(dir)),
          icons,
        );

        if (faults) {
          throw new Error(faults);
        }
      },
    },
  };
}
