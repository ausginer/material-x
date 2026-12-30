/**
 * The spec copy and its built pages, as the spec rows read them
 * (`repo:RD-162`).
 */
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { parse, type DefaultTreeAdapterMap } from 'parse5';
import { DIST } from './site.ts';

export type Element = DefaultTreeAdapterMap['element'];
type ParentNode = DefaultTreeAdapterMap['parentNode'];
type Template = DefaultTreeAdapterMap['template'];

/** The spec copy, as committed. */
export const COPY: string = resolve(import.meta.dirname, '../../../../m3-spec');

/** The site built from the fixture copy, `tests/fixture/spec-copy/`. */
export const FIXTURE_DIST: string = resolve(
  import.meta.dirname,
  '../fixture/dist/spec-copy',
);

export type CopyPage = Readonly<{
  address: string;
  title: string;
  release: string;
  tabs: ReadonlyArray<Readonly<{ name: string; url: string }>>;
  sha256?: string;
}>;

export type CopyManifest = Readonly<{
  store: Readonly<{ release: string }>;
  pages: readonly CopyPage[];
}>;

export const copyManifest: CopyManifest = JSON.parse(
  await readFile(resolve(COPY, 'manifest.json'), 'utf8'),
) as CopyManifest;

/** The copy's pages, in its index's order: the manifest's pages with a file. */
export const PAGES: readonly CopyPage[] = copyManifest.pages.filter(
  ({ sha256 }) => sha256 !== undefined,
);

export function readCopyPage(address: string): Promise<string> {
  return readFile(resolve(COPY, 'pages', `${address}.md`), 'utf8');
}

/** The built page of `address` in `dist`, parsed. */
export async function readSpecPage(
  address: string,
  dist: string = DIST,
): Promise<DefaultTreeAdapterMap['document']> {
  return parse(
    await readFile(
      resolve(dist, 'material-x/spec', address, 'index.html'),
      'utf8',
    ),
  );
}

/** Each element under `node`, in document order. */
export function* elementsOf(node: ParentNode): Generator<Element> {
  for (const child of node.childNodes) {
    if ('tagName' in child) {
      yield child;
      yield* elementsOf(
        child.tagName === 'template' ? (child as Template).content : child,
      );
    }
  }
}

export function findAll(
  node: ParentNode,
  predicate: (element: Element) => boolean,
): Element[] {
  return [...elementsOf(node)].filter(predicate);
}

export function find(
  node: ParentNode,
  predicate: (element: Element) => boolean,
): Element | undefined {
  return findAll(node, predicate)[0];
}

export function attribute(element: Element, name: string): string | undefined {
  return element.attrs.find((attr) => attr.name === name)?.value;
}

export function hasClass(element: Element, name: string): boolean {
  return (attribute(element, 'class') ?? '').split(/\s+/u).includes(name);
}

export function textOf(node: ParentNode): string {
  return node.childNodes
    .map((child) => {
      if (child.nodeName === '#text') {
        return (child as DefaultTreeAdapterMap['textNode']).value;
      }

      return 'childNodes' in child ? textOf(child) : '';
    })
    .join('');
}

/** The page's article: the rendered copy. */
export function articleOf(document: ParentNode): Element {
  return find(document, (element) => hasClass(element, 'spec-article'))!;
}
