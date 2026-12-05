// oxlint-disable no-console
/**
 * Downloads one page's images into the git-ignored `.m3-spec-cache/` (`RD-94`
 * properties 8 and 9), under the names that the page's Markdown states, so an
 * agent opens each with its file-reading tool.
 *
 *   node .scripts/m3-spec/images.ts <page>
 *
 * The cache holds data only. Nothing in it is run. An image already there isn't
 * fetched again, unless its file isn't an image of the format its name states.
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { COPY } from './copy.ts';
import { pageFile } from './links.ts';

export const CACHE: URL = new URL('../../.m3-spec-cache/', import.meta.url);

/** An image line of a page: its source address and its name in the cache. */
const IMAGE =
  /^!\[[^\n]*\]\(<(https:\/\/[^>\s]+)>\) — [^\n]*`\.m3-spec-cache\/images\/([a-z\d/-]+)\/([a-z\d-]+\.[a-z]+)`$/gmu;

export type PageImage = Readonly<{ url: string; name: string }>;

/**
 * Each format a name can state, and the bytes its file starts with. The copy's
 * images are PNG and GIF.
 */
const SIGNATURES: Readonly<Record<string, readonly Uint8Array[]>> = {
  png: [new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])],
  gif: [
    new TextEncoder().encode('GIF87a'),
    new TextEncoder().encode('GIF89a'),
  ],
};

/**
 * Whether `bytes` are an image of the format that `name`'s extension states.
 * A server may answer an image's address with `200`, an image's content type
 * and a body that isn't one (#540).
 */
export function isImageOf(name: string, bytes: Uint8Array): boolean {
  const signatures = SIGNATURES[name.slice(name.lastIndexOf('.') + 1)] ?? [];

  return signatures.some((signature) =>
    signature.every((byte, index) => bytes[index] === byte),
  );
}

/**
 * Fetches one image into `directory`, unless its file there already is an
 * image of the format its name states. A response that fails, or whose body
 * isn't such an image, writes no file: the image's address goes to the error
 * output, and the exit status is 1.
 *
 * @returns Whether the image was fetched and written.
 */
export async function fetchImage(
  { url, name }: PageImage,
  directory: URL,
  fetchImpl: typeof fetch = fetch,
): Promise<boolean> {
  const file = new URL(name, directory);
  const cached = await readFile(file).catch(() => null);

  if (cached && isImageOf(name, cached)) {
    return false;
  }

  const response = await fetchImpl(url);
  const type = response.headers.get('content-type') ?? '';
  const body = response.ok
    ? new Uint8Array(await response.arrayBuffer())
    : new Uint8Array();

  if (!response.ok || !isImageOf(name, body)) {
    console.error(
      `${url}: ${response.status}, ${type}, ${body.length} bytes, not an image of the format that ${name} states`,
    );
    process.exitCode = 1;
    return false;
  }

  await writeFile(file, body);
  return true;
}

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
    images.map(async (image) => await fetchImage(image, directory)),
  );
  console.log(
    `${address}: ${images.length} images in ${directory.pathname}, ${fetched.filter(Boolean).length} fetched`,
  );
}
