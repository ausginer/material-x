/**
 * The Astro integration that fails the build when its pages or the roadmap's
 * entries, shown or not, name an icon that the committed icon font doesn't hold
 * (`repo:RD-183` property 3). It reads the pages and style sheets that Astro
 * wrote, before the snapshot, the style sheets that the build wrote into its
 * scripts, and `roadmap.json`.
 *
 * `SITE_ICON_PAGE` names an `.astro` file that the build adds at `/icon-page/`,
 * so a row can build the site with a page of its own. `SITE_ICON_READING`
 * names a file into which the build writes what it read, as JSON, before the
 * check, for the `fonts` recipe.
 */
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { AstroIntegration } from 'astro';
import type { Plugin } from 'vite';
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

/**
 * Collects into `sheets` the text of each style sheet that the site's code
 * imports as text, with `?inline` or `?raw`, as the bundler writes it into a
 * script of the client's build. A sheet that no emitted script holds isn't
 * collected.
 */
function collectScriptSheets(sheets: string[]): Plugin {
  const texts = new Map<string, string>();

  return {
    name: 'site-icon-check-script-sheets',
    enforce: 'post',
    applyToEnvironment: ({ name }) => name === 'client',
    transform(code, id) {
      if (/\.css\?(?:inline|raw)$/u.test(id)) {
        // Vite writes such a module as one default export of a string.
        const text = /^export default ("(?:[^"\\]|\\.)*")/u.exec(code)?.[1];

        if (text === undefined) {
          throw new Error(
            `The check of the icons can't read ${id} as ${code.slice(0, 40)}`,
          );
        }

        texts.set(id, JSON.parse(text) as string);
      }
    },
    generateBundle(_, bundle) {
      for (const output of Object.values(bundle)) {
        if (output.type === 'chunk') {
          for (const id of output.moduleIds) {
            const text = texts.get(id);

            if (text !== undefined) {
              sheets.push(text);
            }
          }
        }
      }
    },
  };
}

export function iconCheckIntegration(): AstroIntegration {
  const scriptSheets: string[] = [];

  return {
    name: 'site-icon-check',
    hooks: {
      'astro:config:setup': ({ injectRoute, updateConfig }) => {
        const page = process.env['SITE_ICON_PAGE'];

        if (page) {
          injectRoute({ pattern: '/icon-page/', entrypoint: page });
        }

        updateConfig({
          vite: { plugins: [collectScriptSheets(scriptSheets)] },
        });
      },
      'astro:build:done': async ({ dir }) => {
        const readingFile = process.env['SITE_ICON_READING'];
        const [{ icons }, reading] = await Promise.all([
          readFile(
            resolve(process.cwd(), FONTS_DIR, MANIFEST_FILE),
            'utf8',
          ).then((text) => JSON.parse(text) as FontManifest),
          readIconNames(fileURLToPath(dir), scriptSheets),
        ]);

        if (readingFile) {
          await writeFile(readingFile, JSON.stringify(reading));
        }

        const faults = findIconFaults(reading, icons);

        if (faults) {
          throw new Error(faults);
        }
      },
    },
  };
}
