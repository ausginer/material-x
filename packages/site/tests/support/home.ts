/** Home and Get started as their rows read them (`repo:RD-173`). */
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { parse, type DefaultTreeAdapterMap } from 'parse5';
import { DIST } from './site.ts';
import { type Element, findAll, hasClass, textOf } from './spec.ts';

type Document5 = DefaultTreeAdapterMap['document'];
type ParentNode = DefaultTreeAdapterMap['parentNode'];

const FIXTURE_BUILDS = resolve(import.meta.dirname, '../fixture/dist');

/** The site as Astro writes it, without the snapshot. */
export const ASTRO_DIST: string = resolve(FIXTURE_BUILDS, 'site-astro');

/** The site built with `tests/fixture/packages/`. */
export const PACKAGES_DIST: string = resolve(FIXTURE_BUILDS, 'packages');

/** The site built with the roadmap's fixture, `tests/fixture/roadmap/`. */
export const ROADMAP_DIST: string = resolve(FIXTURE_BUILDS, 'roadmap');

/** The site built with a roadmap that has no entries. */
export const EMPTY_ROADMAP_DIST: string = resolve(FIXTURE_BUILDS, 'spec-copy');

/** The two pages, by their paths under the base. */
export const CONTENT_PAGES = [
  'material-x/',
  'material-x/get-started/',
] as const;

export async function readPage(
  path: string,
  dist: string = DIST,
): Promise<Document5> {
  return parse(await readFile(resolve(dist, path, 'index.html'), 'utf8'));
}

export function byClass(node: ParentNode, name: string): Element[] {
  return findAll(node, (element) => hasClass(element, name));
}

export function byTag(node: ParentNode, name: string): Element[] {
  return findAll(node, ({ tagName }) => tagName === name);
}

/** The text of `node` outside its shadow roots, with its white space collapsed. */
export function plainText(node: ParentNode): string {
  return textOf(node).replaceAll(/\s+/gu, ' ').trim();
}
