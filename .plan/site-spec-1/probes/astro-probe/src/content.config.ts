import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
const spec = defineCollection({
  loader: glob({ pattern: '**/*.md', base: '../../../m3-spec/pages' }),
});
const probe = defineCollection({
  loader: glob({
    pattern: 'raw-html.md',
    base: '../../../.plan/site-spec-1/probes',
  }),
});
export const collections = { spec, probe };
