// Each kept page's head carries property 5's parts and its tabs; its sha256 is the manifest's; a left-out page has no file.
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
const root = process.argv[2]!;
const m = JSON.parse(readFileSync(`${root}/m3-spec/manifest.json`, 'utf8'));
let bad = 0,
  n = 0;
for (const p of m.pages) {
  const file = `${root}/m3-spec/pages/${p.address}.md`;
  if (p.leftOut) {
    if (existsSync(file)) {
      console.log('left-out file exists', p.address);
      bad++;
    }
    continue;
  }
  n++;
  const md = readFileSync(file, 'utf8');
  const head = md.split(/^## /mu)[0]!;
  const need = [
    'The official page wins wherever this copy differs',
    'Material Design 3 content by Google LLC',
    'CC BY 4.0 (<https://creativecommons.org/licenses/by/4.0/>)',
    'Modified: converted to Markdown',
    "isn't affiliated with, sponsored by or endorsed by Google",
    `Page release ${p.release}, pulled on ${p.pulled}`,
    `⟨${m.store.release}⟩`,
  ];
  for (const s of need)
    if (!head.includes(s)) {
      console.log(p.address, 'missing', s);
      bad++;
    }
  for (const t of p.tabs)
    if (!head.includes(`<${t.url}>`)) {
      console.log(p.address, 'missing tab', t.url);
      bad++;
    }
  if (createHash('sha256').update(md).digest('hex') !== p.sha256) {
    console.log('sha', p.address);
    bad++;
  }
}
const files = readdirSync(`${root}/m3-spec/pages`, { recursive: true }).filter(
  (f) => String(f).endsWith('.md'),
);
console.log({
  kept: n,
  leftOut: m.pages.length - n,
  files: files.length,
  bad,
  releases: [...new Set(m.pages.map((p: any) => p.release))],
  store: m.store,
});
