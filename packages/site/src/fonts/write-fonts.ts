/**
 * The `fonts` recipe: asks Google Fonts for the site's text fonts and for an
 * icon font with the icons that the pages of the last build name, and writes
 * the font files and `fonts.json` into `packages/site/fonts` (`repo:RD-183`
 * property 3). It is their only writer. No build and no row runs it, because a
 * build reads no font from the network.
 *
 * It takes the icons from the reading of the check of the icons, which the
 * build writes into the file that `SITE_ICON_READING` names, also when that
 * check failed the build. Run as `node src/fonts/write-fonts.ts <file>` from
 * the site's root, after `SITE_ICON_READING=<file> astro build`.
 */
import { readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { findIconFaults } from './icon-check.ts';
import type { IconReading } from './icons.ts';
import {
  type FontFace,
  type FontManifest,
  FONTS_DIR,
  MANIFEST_FILE,
} from './manifest.ts';

const API = 'https://fonts.googleapis.com/css2';
const TEXT_FONTS =
  'family=Roboto+Flex:opsz,wght@8..144,1000&family=Roboto:wght@400;500;700&family=Roboto+Mono:wght@400&display=swap';
const ICON_FONT =
  'family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@24,400,0..1,0&display=block';

/** Google chooses the files' format by the browser, and this one gets WOFF2. */
const BROWSER =
  'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36';

async function get(url: string): Promise<Response> {
  const response = await fetch(url, { headers: { 'user-agent': BROWSER } });

  if (!response.ok) {
    throw new Error(`GET ${url}: ${response.status} ${await response.text()}`);
  }

  return response;
}

/** The address of each font file, by the name that the site gives it. */
const files = new Map<string, string>();

/** The `@font-face` rules of the style sheet that Google sends for `query`. */
async function readFaces(query: string): Promise<readonly FontFace[]> {
  const sheet = await (await get(`${API}?${query}`)).text();

  return Array.from(
    sheet.matchAll(
      /(?:\/\* (?<subset>[\w-]+) \*\/\s*)?@font-face \{(?<body>[^}]+)\}/gu,
    ),
    ({ groups }) => {
      const subset = groups!['subset'] ?? null;
      const {
        'font-family': quoted,
        src,
        ...descriptors
      } = Object.fromEntries(
        Array.from(
          groups!['body']!.matchAll(/([\w-]+): ([^;]+);/gu),
          ([, name, value]) => [name!, value!],
        ),
      );
      const family = quoted!.slice(1, -1);
      const url = /url\((?<url>[^)]+)\)/u.exec(src!)!.groups!['url']!;
      const name = [family.toLowerCase().replaceAll(' ', '-'), subset]
        .filter(Boolean)
        .join('-');
      const file = `${name}.woff2`;

      // The weights of one family share a file, which is a variable font.
      if ((files.get(file) ?? url) !== url) {
        throw new Error(`Google sends more than one file for ${file}`);
      }

      files.set(file, url);

      return { family, subset, file, descriptors };
    },
  );
}

const reading = JSON.parse(
  await readFile(resolve(process.cwd(), process.argv[2]!), 'utf8'),
) as IconReading;
// The font that this writes holds each name, so only a content that names no
// icon is left.
const faults = findIconFaults(reading, reading.names);

if (faults) {
  throw new Error(faults);
}

const icons = reading.names;
const faces = (
  await Promise.all([
    readFaces(TEXT_FONTS),
    // Google takes the names sorted.
    readFaces(`${ICON_FONT}&icon_names=${icons.join(',')}`),
  ])
).flat();
const bodies = await Promise.all(
  [...files].map(
    async ([file, url]) =>
      [file, new Uint8Array(await (await get(url)).arrayBuffer())] as const,
  ),
);
const dir = resolve(process.cwd(), FONTS_DIR);
const manifest: FontManifest = { icons, faces };

await Promise.all(
  (await readdir(dir))
    .filter((file) => file.endsWith('.woff2') && !files.has(file))
    .map((file) => rm(resolve(dir, file))),
);
await Promise.all([
  ...bodies.map(([file, body]) => writeFile(resolve(dir, file), body)),
  writeFile(
    resolve(dir, MANIFEST_FILE),
    `${JSON.stringify(manifest, null, 2)}\n`,
  ),
]);

process.stdout.write(
  `fonts: ${files.size} files and ${icons.length} icons written into ${dir}\n`,
);
