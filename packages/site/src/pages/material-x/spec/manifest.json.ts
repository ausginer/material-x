/**
 * `/material-x/spec/manifest.json`: the spec copy's pages for a tool, in the
 * order of the copy's index (`repo:RD-162` property 10). It leaves out the
 * copy's own manifest's internal fields, such as its content files and
 * timestamps.
 */
import { createHash } from 'node:crypto';
import type { APIRoute } from 'astro';
import { absoluteURL } from '../../../spec/addresses.ts';
import {
  LICENSE_URL,
  markdownPath,
  pagePath,
  readPageFile,
  readSpecCopy,
} from '../../../spec/copy.ts';

/** The format's version, raised when a field changes meaning or goes. */
const VERSION = 1;

export const GET: APIRoute = async ({ site }) => {
  const { storeRelease, notice, pages } = await readSpecCopy();
  const manifest = {
    version: VERSION,
    storeRelease,
    notice,
    license: LICENSE_URL,
    pages: await Promise.all(
      pages.map(async (page) => ({
        address: page.address,
        title: page.title,
        group: page.group,
        release: page.release,
        tabs: page.tabs.map(({ name, url }) => ({ name, url })),
        page: absoluteURL(site, pagePath(page.address)),
        markdown: absoluteURL(site, markdownPath(page.address)),
        sha256: createHash('sha256')
          .update(await readPageFile(page))
          .digest('hex'),
      })),
    ),
  };

  return new Response(`${JSON.stringify(manifest, null, 2)}\n`, {
    headers: { 'Content-Type': 'application/json' },
  });
};
