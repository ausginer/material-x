// Lists, for every page content JSON in a directory, the signals that a
// page or a part is baseline rather than expressive: text matching
// "no longer recommended", "baseline", "expressive", "deprecated" or
// "M3 Expressive update", with its section and its chunk's position; the
// context tags of each module's overrides; and each chunk's captionModifier.
// Prints the slug, the section, the position and the matching sentence.
// Run: node .plan/spec-copy-1/probes/baseline-signals.mjs <dir> [routes.txt]
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
const [dir, routesFile] = process.argv.slice(2);
const slugOf = new Map(
  routesFile
    ? readFileSync(routesFile, 'utf8')
        .split('\n')
        .filter(Boolean)
        .map((l) => l.split(' ').reverse())
    : [],
);
const re =
  /no longer recommended|baseline|expressive|deprecat|not recommended|legacy|instead use|use the [^.]* instead/i;
const tags = new Map();
const captions = new Map();
for (const f of readdirSync(dir).sort()) {
  const page = JSON.parse(readFileSync(join(dir, f), 'utf8'));
  const slug = slugOf.get(f) ?? page.slug;
  const lines = [];
  for (const s of page.sections) {
    let i = 0;
    for (const b of s.contentBlocks)
      for (const c of b.contentChunks) {
        i++;
        for (const t of c.moduleConfigurationOverrides?.contextTags ?? [])
          tags.set(t, (tags.get(t) ?? 0) + 1);
        if (c.captionModifier)
          captions.set(
            c.captionModifier,
            (captions.get(c.captionModifier) ?? 0) + 1,
          );
        const text =
          `${(c.htmlValue ?? '').replace(/<[^>]+>/g, ' ')} ${c.altText ?? ''}`.replace(
            /\s+/g,
            ' ',
          );
        for (const sentence of text.split(/(?<=[.!?])\s+/))
          if (re.test(sentence))
            lines.push(
              `  [${s.name} #${i}${c.libraryModuleType ? ` ${c.libraryModuleType}` : ''}] ${sentence.trim().slice(0, 260)}`,
            );
      }
  }
  if (lines.length)
    console.log(`== ${slug} (${page.title})\n${lines.join('\n')}`);
}
console.log(
  '== module context tags:',
  [...tags].map(([k, n]) => `${k} ${n}`).join(', '),
);
console.log(
  '== caption modifiers:',
  [...captions].map(([k, n]) => `${k} ${n}`).join(', '),
);
