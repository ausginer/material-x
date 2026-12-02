// Reads the site's route table out of its main bundle as text, without
// running it: each {"slug", "exportedCarbonFileId", "carbonPath"} entry, and
// the bundle's carbonVersion. Prints the release, then counts by first slug
// segment, then every slug with its content file id.
// Run: node .plan/spec-copy-1/probes/routes.mjs <main.js>
import { readFileSync } from 'node:fs';
const js = readFileSync(process.argv[2], 'utf8');
const release = js.match(/carbonVersion:"([^"]+)"/)?.[1];
const routes = [
  ...js.matchAll(
    /\{"slug":"([^"]*)","exportedCarbonFileId":"([^"]*)","carbonPath":"([^"]*)"/g,
  ),
].map(([, slug, id, path]) => ({ slug, id, path }));
const unique = new Map(routes.map((r) => [r.slug, r]));
console.log(
  'carbonVersion',
  release,
  '| entries',
  routes.length,
  '| unique slugs',
  unique.size,
  '| unique files',
  new Set(routes.map((r) => r.id)).size,
);
const bySection = Map.groupBy(
  [...unique.values()],
  (r) => r.slug.split('/')[0] || '(home)',
);
for (const [k, v] of bySection) console.log(String(v.length).padStart(4), k);
if (process.argv[3] === 'list')
  for (const r of unique.values()) console.log(r.slug, r.id);
