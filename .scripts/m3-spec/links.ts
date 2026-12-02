/** The addresses that the copy writes: official pages, the copy's own files. */
import { posix } from 'node:path';

export const SITE = 'https://m3.material.io/';

/** A page of the site, by the slug that its content file and its links use. */
export type SitePage = Readonly<{
  address: string;
  /** Whether the copy has the page's file, or leaves the page out. */
  inCopy: boolean;
}>;

/** The site's pages by their content slug, which links name. */
export type SiteMap = ReadonlyMap<string, SitePage>;

/** Query parameters that track a visit and carry no content. */
const TRACKING = /^(?:utm_.*|gl|hl|gclid|fbclid|_ga|_gl)$/u;

/** A section's name as the site writes it in a tab's address. */
export function tabSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/&amp;|&/gu, '')
    .replace(/[^a-z\d]+/gu, '-')
    .replace(/^-|-$/gu, '');
}

/** The copy's file of a page, relative to `m3-spec/`. */
export function pageFile(address: string): string {
  return `pages/${address}.md`;
}

export function officialAddress(address: string, tab?: string): string {
  return `${SITE}${address}${tab ? `/${tab}` : ''}`;
}

/** A link from the page at `from` to `page`, at its tab `tab` if one is named. */
function link(
  page: SitePage,
  tab: string | undefined,
  from: string,
  url: URL,
): string {
  if (page.inCopy) {
    const file = posix.relative(
      posix.dirname(pageFile(from)),
      pageFile(page.address),
    );
    return tab ? `${file}#${tab}` : file;
  }
  return `${officialAddress(page.address, tab)}${url.search}${url.hash}`;
}

/**
 * Writes `href` as the copy links it from the page at `from`. A link to a page
 * of the site, by its content slug or by its own address, goes to the copy's
 * file when the copy has the page, and to its
 * official address when the copy leaves it out. A slug that the map doesn't
 * have keeps its absolute address, and `onUnknownSlug` hears of it. Every
 * tracking parameter is removed.
 */
export function rewriteLink(
  href: string,
  from: string,
  site: SiteMap,
  onUnknownSlug?: (slug: string, href: string) => void,
): string {
  let url: URL;
  try {
    url = new URL(href, SITE);
  } catch {
    return href;
  }
  for (const name of [...url.searchParams.keys()]) {
    if (TRACKING.test(name)) {
      url.searchParams.delete(name);
    }
  }
  if (url.origin !== new URL(SITE).origin) {
    return url.href;
  }

  // `/m3/pages/<slug>/<tab>` and `/google-material-3/pages/<slug>/<tab>` name
  // a page by its content slug.
  const match =
    /^\/(?:m3|google-material-3)\/pages\/([^/]+)(?:\/([^/]+))?\/?$/u.exec(
      url.pathname,
    );
  if (!match) {
    // A page's own address, as a section page's card gives it.
    const path = url.pathname.replace(/^\/|\/$/gu, '');
    const parent = posix.dirname(path);
    const pages = [...site.values()];
    const page =
      pages.find((candidate) => candidate.address === path) ??
      pages.find((candidate) => candidate.address === parent);
    return page
      ? link(
          page,
          page.address === path ? undefined : posix.basename(path),
          from,
          url,
        )
      : url.href;
  }
  const page = site.get(match[1]!);
  if (!page) {
    // A page outside the scope, or one that the site no longer has, keeps its
    // absolute address on the site.
    onUnknownSlug?.(match[1]!, url.href);
    return url.href;
  }
  return link(page, match[2], from, url);
}
