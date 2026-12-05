// The baseline signals of the page content JSONs in a directory, in the form
// RD-94 property 13 reads them:
// - note callouts (div.fr-banner) whose text says "no longer recommended",
//   "baseline", "expressive" or "legacy", with the tab and the chunk's position;
// - headings whose text has "baseline", "no longer", "deprecat" or "legacy";
// - tables with an "M3" and an "M3 Expressive" column, with the number of
//   "Not recommended" cells;
// - token modules whose set list names a "[Deprecated]" or "(baseline)" set.
// Run: node .plan/spec-copy-1/probes/baseline-parts.mjs <dir> <routes.txt>
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
const [dir, routesFile] = process.argv.slice(2);
const routes = readFileSync(routesFile, 'utf8')
  .trim()
  .split('\n')
  .map((l) => l.split(' '));
const text = (h) =>
  h
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
for (const [slug, id] of routes) {
  const page = JSON.parse(readFileSync(join(dir, id), 'utf8'));
  const out = [];
  for (const s of page.sections) {
    let i = 0;
    for (const b of s.contentBlocks)
      for (const c of b.contentChunks) {
        i++;
        const at = `[${s.name} #${i}]`;
        const h = c.htmlValue ?? '';
        for (const m of h.matchAll(
          /<div class="fr-banner ([a-z -]+)">(.*?)<\/div><\/div><\/div>/g,
        ))
          if (/recommend|baseline|expressive|legacy/i.test(m[2]))
            out.push(`${at} banner ${m[1]}: ${text(m[2]).slice(0, 200)}`);
        for (const m of h.matchAll(/<(h[2-5])[^>]*>(.*?)<\/h[2-5]>/g))
          if (/baseline|no longer|deprecat|legacy/i.test(m[2]))
            out.push(`${at} ${m[1]}: ${text(m[2])}`);
        if (/<table/.test(h)) {
          const head = text((h.match(/<tr>(.*?)<\/tr>/) ?? ['', ''])[1]);
          if (/\bM3\b.*M3 Expressive/.test(head))
            out.push(
              `${at} table "${head}": ${(h.match(/Not recommended/g) ?? []).length} "Not recommended"`,
            );
        }
        const sets = c.moduleConfigurationOverrides?.tokenSets ?? [];
        if (sets.some((n) => /\[Deprecated\]|\(baseline\)/i.test(n)))
          out.push(`${at} module ${c.libraryModuleType}: ${sets.join('; ')}`);
      }
  }
  if (out.length) console.log(`== ${slug}\n  ${out.join('\n  ')}`);
}
