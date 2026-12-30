/**
 * `/material-x/spec/<address>.highlighted.txt`: the HTML of each page's
 * Markdown with its syntax highlighting, which the page's _Markdown_ view shows
 * (`repo:RD-245` property 5). It isn't a page of the site, so its name doesn't
 * end in `.html`, by which the search index and the checks of the build find
 * the pages.
 */
import type { APIRoute, GetStaticPaths } from 'astro';
import { highlight } from '../../../code/highlight.ts';
import {
  readPageFile,
  readSpecCopy,
  type SpecPage,
} from '../../../spec/copy.ts';

export const getStaticPaths: GetStaticPaths = async () =>
  (await readSpecCopy()).pages.map((page) => ({
    params: { address: page.address },
    props: { page },
  }));

export const GET: APIRoute<{ page: SpecPage }> = async ({ props }) =>
  new Response(
    await highlight(
      (await readPageFile(props.page)).toString('utf8'),
      'markdown',
    ),
    { headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
  );
