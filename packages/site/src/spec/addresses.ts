/** Absolute addresses of the site's own files, for the files that tools read. */
import { BASE } from '../site.ts';

/**
 * The absolute address of `path` under the site's base, at the site's origin
 * from Astro's `site`.
 */
export function absoluteURL(site: URL | undefined, path: string): string {
  if (!site) {
    throw new Error('The site has no `site` to make absolute addresses with');
  }

  return new URL(`${BASE}${path}`, site).href;
}
