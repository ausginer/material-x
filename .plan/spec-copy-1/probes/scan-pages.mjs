// Scans every page content JSON in a directory: personal-data signals
// (email-like strings anywhere, keys that name a person or an account),
// chunk and module types, image and video hosts, HTML element names, and
// the range of updatedTimestamp. Prints counts and names, never a value.
// Run: node .plan/spec-copy-1/probes/scan-pages.mjs <dir>
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
const dir = process.argv[2];
const count = (m, k) => m.set(k, (m.get(k) ?? 0) + 1);
const email =
  /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/g;
const personKey =
  /author|email|user|owner|editor|creator|gaia|account|person|revision/i;
const keys = new Map(),
  emails = new Map(),
  chunkTypes = new Map(),
  modules = new Map(),
  hosts = new Map(),
  tags = new Map(),
  attrs = new Map();
let pages = 0,
  images = 0,
  videos = 0,
  tables = 0,
  minT = '9',
  maxT = '0';
for (const f of readdirSync(dir)) {
  const raw = readFileSync(join(dir, f), 'utf8');
  pages++;
  for (const m of raw.matchAll(email)) count(emails, `@${m[0].split('@')[1]}`);
  const walk = (v) => {
    if (Array.isArray(v)) return v.forEach(walk);
    if (v && typeof v === 'object')
      for (const [k, x] of Object.entries(v)) {
        if (personKey.test(k)) count(keys, k);
        walk(x);
      }
  };
  const page = JSON.parse(raw);
  walk(page);
  for (const s of page.sections ?? [])
    for (const b of s.contentBlocks ?? [])
      for (const c of b.contentChunks ?? []) {
        count(chunkTypes, c.contentChunkType);
        if (c.libraryModuleType) count(modules, c.libraryModuleType);
        for (const u of [c.imageUrl, c.imageUrlFife, c.videoUrl].filter(
          Boolean,
        ))
          count(hosts, new URL(u, 'https://m3.material.io').host);
        if (c.imageUrl) images++;
        if (c.videoUrl) videos++;
        const t = c.updatedTimestamp;
        if (t) {
          if (t < minT) minT = t;
          if (t > maxT) maxT = t;
        }
        const h = c.htmlValue ?? '';
        for (const m of h.matchAll(/<([a-z0-9-]+)([^>]*)>/g)) {
          count(tags, m[1]);
          for (const a of m[2].matchAll(/([a-z-]+)=/g))
            count(attrs, `${m[1]}[${a[1]}]`);
        }
        tables += (h.match(/<table/g) ?? []).length;
      }
}
const show = (name, m) =>
  console.log(
    `${name}:`,
    [...m]
      .sort((a, b) => b[1] - a[1])
      .map(([k, n]) => `${k} ${n}`)
      .join(', ') || 'none',
  );
console.log(
  'pages',
  pages,
  '| images',
  images,
  '| videos',
  videos,
  '| html tables',
  tables,
  '| chunk updated',
  minT,
  '..',
  maxT,
);
show('email-like strings, by domain', emails);
show('person-like keys', keys);
show('chunk types', chunkTypes);
show('module types', modules);
show('media hosts', hosts);
show('html elements', tags);
show('html attributes', attrs);
