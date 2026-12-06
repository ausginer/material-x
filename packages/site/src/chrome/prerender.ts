/*
 * PROTOTYPE P1 of `repo:RD-143` (#570): how the site renders its material-x
 * link elements. `MX_PRERENDER_STYLES=link` at build puts a `<link>` to
 * `mx-styles/<tag>.css` in each root, in place of a `<style>` (probe P1-a).
 */
import {
  prerender,
  prerenderProperties,
  type PrerenderAttributes,
  type PrerenderContext,
  type Prerendered,
  type PrerenderTag,
} from '@ydinjs/material-x/prerender/prerender.js';
import { url } from '../site.ts';

const isLinked = process.env['MX_PRERENDER_STYLES'] === 'link';

/** The host's attributes: the props whose values are strings. */
export function definedAttributes(
  props: Readonly<Record<string, unknown>>,
): PrerenderAttributes {
  return Object.fromEntries(
    Object.entries(props).filter(
      (entry): entry is [string, string] => typeof entry[1] === 'string',
    ),
  );
}

/** Renders a link element of the site, with the build's style delivery. */
export async function render(
  tag: PrerenderTag,
  attributes: PrerenderAttributes,
  context?: PrerenderContext,
): Promise<Prerendered> {
  return await prerender(tag, attributes, {
    context,
    styles: isLinked
      ? { link: (name: PrerenderTag) => url(`mx-styles/${name}.css`) }
      : 'inline',
  });
}

/**
 * The `@property` rules that the prerendered roots read before the elements'
 * scripts register them, for the document's head.
 */
export async function properties(): Promise<string> {
  return await prerenderProperties(['mx-link-button', 'mx-navigation-item']);
}
