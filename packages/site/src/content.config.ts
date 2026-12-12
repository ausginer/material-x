/**
 * The spec copy's pages as a collection, which Astro's Markdown renders
 * (`repo:RD-162` property 3). Its entries are read where the copy is.
 *
 * `defineCollection` comes from `astro/content/config`, whose type
 * `astro:content` re-exports and whose function its runtime wraps, so the type
 * resolves on a tree that Astro hasn't synced. The wrapper only adds a refusal
 * of a live collection, which this collection isn't.
 */
import { defineCollection } from 'astro/content/config';
import { glob } from 'astro/loaders';
import { COPY_DIR } from './spec/copy.ts';

const spec: ReturnType<typeof defineCollection> = defineCollection({
  loader: glob({ pattern: '**/*.md', base: `${COPY_DIR}/pages` }),
});

export const collections: Readonly<{ spec: typeof spec }> = { spec };
