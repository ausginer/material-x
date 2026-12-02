// oxlint-disable no-console
/**
 * Downloads one page's images into the git-ignored `.m3-spec-cache/` (`RD-94`
 * properties 8 and 9), under the names that the page's Markdown states, so an
 * agent opens each with its file-reading tool.
 *
 *   node .scripts/m3-spec/images.ts <page>
 *
 * The cache holds data only. Nothing in it is run, and an image already there
 * isn't fetched again.
 */
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import { COPY } from './copy.ts';
import { pageFile } from './links.ts';

export const CACHE: URL = new URL('../../.m3-spec-cache/', import.meta.url);

/** An image line of a page: its source address and its name in the cache. */
const IMAGE =
  /^!\[[^\n]*\]\(<(https:\/\/[^>\s]+)>\) — [^\n]*`\.m3-spec-cache\/images\/([a-z\d/-]+)\/([a-z\d-]+\.[a-z]+)`$/gmu;

export type PageImage = Readonly<{ url: string; name: string }>;

/** The images that a page's Markdown names for `address`. */
export function pageImages(markdown: string, address: string): PageImage[] {
  return [...markdown.matchAll(IMAGE)]
    .filter((match) => match[2] === address)
    .map((match) => ({ url: match[1]!, name: match[3]! }));
}

if (import.meta.main) {
  const address = process.argv[2]?.replace(/^\/|\/$/gu, '') ?? '';
  if (!/^[a-z\d-]+(?:\/[a-z\d-]+)*$/u.test(address)) {
    throw new Error('Pass a page address, such as components/switch');
  }
  const markdown = await readFile(new URL(pageFile(address), COPY), 'utf8');
  const directory = new URL(`images/${address}/`, CACHE);
  await mkdir(directory, { recursive: true });
  const images = pageImages(markdown, address);
  const fetched = await Promise.all(
    images.map(async ({ url, name }): Promise<boolean> => {
      const file = new URL(name, directory);
      if (
        await stat(file).then(
          () => true,
          () => false,
        )
      ) {
        return false;
      }
      const response = await fetch(url);
      const type = response.headers.get('content-type') ?? '';
      if (!response.ok || !type.startsWith('image/')) {
        console.error(`${url}: ${response.status}, ${type}`);
        process.exitCode = 1;
        return false;
      }
      await writeFile(file, new Uint8Array(await response.arrayBuffer()));
      return true;
    }),
  );
  console.log(
    `${address}: ${images.length} images in ${directory.pathname}, ${fetched.filter(Boolean).length} fetched`,
  );
}
