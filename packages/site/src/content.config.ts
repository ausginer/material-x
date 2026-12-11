/**
 * The spec copy's pages as a collection, which Astro's Markdown renders
 * (`repo:RD-162` property 3). Its entries are read where the copy is.
 */
import { glob } from 'astro/loaders';
// Astro's virtual module, which only Astro's build resolves.
// eslint-disable-next-line import-x/no-unresolved
import { defineCollection } from 'astro:content';
import { COPY_DIR } from './spec/copy.ts';

const spec: ReturnType<typeof defineCollection> = defineCollection({
  loader: glob({ pattern: '**/*.md', base: `${COPY_DIR}/pages` }),
});

export const collections: Readonly<{ spec: typeof spec }> = { spec };
