/**
 * `/material-x/spec/<address>.md`: each page of the spec copy as its file, byte
 * for byte (`repo:RD-162` property 2). An Astro entry's `body` drops the file's
 * last newline, so the endpoint reads the file itself.
 */
import type { APIRoute, GetStaticPaths } from 'astro';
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
  new Response(new Uint8Array(await readPageFile(props.page)), {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
  });
