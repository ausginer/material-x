/*
 * PROTOTYPE P1 of `repo:RD-143` (#570): the stylesheet that a prerendered root
 * links to when the build sets `MX_PRERENDER_STYLES=link` (probe P1-a).
 */
import {
  prerenderStylesheet,
  type PrerenderTag,
} from '@ydinjs/material-x/prerender/prerender.js';
import type { APIRoute, GetStaticPaths } from 'astro';

export const getStaticPaths: GetStaticPaths = () =>
  (['mx-link-button', 'mx-navigation-item'] satisfies PrerenderTag[]).map(
    (tag) => ({ params: { tag } }),
  );

export const GET: APIRoute = async ({ params }) =>
  new Response(await prerenderStylesheet(params['tag'] as PrerenderTag), {
    headers: { 'Content-Type': 'text/css' },
  });
