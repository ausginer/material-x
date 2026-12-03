// Every relative link of m3-spec/: does its file exist, and does its anchor name a heading of that file (GitHub's slug rule)?
import { readFile, readdir, access } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
const root = resolve(process.argv[2]!, 'm3-spec');
const files = [
  'index.md',
  ...(await readdir(join(root, 'pages'), { recursive: true }))
    .filter((f) => f.endsWith('.md'))
    .map((f) => `pages/${f}`),
];
const gh = (h: string) =>
  h
    .toLowerCase()
    .replace(/<[^>]+>/gu, '')
    .replace(/[^\p{L}\p{N} _-]/gu, '')
    .replace(/ /gu, '-');
const anchors = new Map<string, Set<string>>();
async function headings(file: string) {
  if (!anchors.has(file)) {
    const md = await readFile(file, 'utf8');
    const seen = new Map<string, number>();
    const set = new Set<string>();
    for (const m of md.matchAll(/^#{1,6} (.+)$/gmu)) {
      const base = gh(m[1]!.replace(/\\(.)/gu, '$1').replace(/`/gu, ''));
      const n = seen.get(base) ?? 0;
      seen.set(base, n + 1);
      set.add(n ? `${base}-${n}` : base);
    }
    anchors.set(file, set);
  }
  return anchors.get(file)!;
}
let total = 0,
  missingFile = 0,
  missingAnchor = 0;
const badAnchors = new Map<string, number>();
const abs = new Map<string, number>();
for (const f of files) {
  const md = await readFile(join(root, f), 'utf8');
  for (const m of md.matchAll(/\]\((<?)([^)\s>]+)>?\)/gu)) {
    const href = m[2]!;
    if (/^https?:/u.test(href)) {
      const h = new URL(href).host;
      abs.set(h, (abs.get(h) ?? 0) + 1);
      if (/[?&](utm_|gl=|hl=)/u.test(href)) console.log('tracking', f, href);
      continue;
    }
    total++;
    const [path, hash] = href.split('#');
    const target = path
      ? resolve(dirname(join(root, f)), decodeURIComponent(path))
      : join(root, f);
    try {
      await access(target);
    } catch {
      missingFile++;
      console.log('no file', f, href);
      continue;
    }
    if (hash && !(await headings(target)).has(hash)) {
      missingAnchor++;
      badAnchors.set(hash, (badAnchors.get(hash) ?? 0) + 1);
    }
  }
}
console.log({ total, missingFile, missingAnchor });
console.log(
  'unresolved anchors:',
  [...badAnchors].sort((a, b) => b[1] - a[1]).slice(0, 25),
);
console.log(
  'absolute hosts:',
  [...abs].sort((a, b) => b[1] - a[1]).slice(0, 10),
);
