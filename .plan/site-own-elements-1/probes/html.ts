/*
 * Compares each page's HTML in two builds of the site, tag by tag. A file name's
 * hash reads as `#`, and what is left that differs is printed once, with the
 * number of the pages that have it.
 *
 * node .plan/site-own-elements-1/probes/html.ts <before> <after>
 */
import { readdir, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const [before, after] = process.argv.slice(2);
const pages = (await readdir(before!, { recursive: true }))
  .filter((name) => name.endsWith('.html'))
  .sort();
const others = (await readdir(after!, { recursive: true }))
  .filter((name) => name.endsWith('.html'))
  .sort();
const split = (html: string) => html.split(/(?=<)/u);
const found = new Map<string, string[]>();
const note = (change: string, page: string) =>
  found.set(change, [...(found.get(change) ?? []), page]);

if (pages.join() !== others.join())
  throw new Error('the builds have other pages');

for (const page of pages) {
  const [a, b] = await Promise.all(
    [before, after].map(async (dir) =>
      split(await readFile(resolve(dir!, page), 'utf8')),
    ),
  );

  if (a!.length !== b!.length) {
    note(`${a!.length} tags became ${b!.length}`, page);
    continue;
  }

  a!.forEach((tag, index) => {
    const other = b![index]!;
    if (tag !== other) {
      const isName = [tag, other].map((text) =>
        text.replaceAll(/(_astro\/[\w.-]+?)\.[\w-]{8}\.(js|css)/gu, '$1.#.$2'),
      );
      note(
        isName[0] === isName[1]
          ? `the hash of ${isName[0]!.trim()}`
          : `${tag.trim().slice(0, 300)}  ->  ${other.trim().slice(0, 300)}`,
        page,
      );
    }
  });
}

console.log(`${pages.length} pages`);
for (const [change, names] of found)
  console.log(
    `${names.length} pages${names.includes('material-x/index.html') ? ', Home too' : ''}: ${change}`,
  );
