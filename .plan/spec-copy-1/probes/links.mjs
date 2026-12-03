// Run: node .plan/spec-copy-1/probes/links.mjs [m3-spec]
// Every relative link in m3-spec/*.md resolves to a file, and its anchor to a heading (GitHub's slug rule).
import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve(process.argv[2] ?? 'm3-spec');
const files = fs
  .readdirSync(root, { recursive: true })
  .filter((f) => f.endsWith('.md'))
  .map((f) => path.join(root, f));
const slug = (h) =>
  h
    .toLowerCase()
    .replace(/[^\p{L}\p{N} _-]/gu, '')
    .replaceAll(' ', '-');
const anchors = new Map();
for (const f of files) {
  const seen = new Map();
  const set = new Set();
  for (const m of fs.readFileSync(f, 'utf8').matchAll(/^#{1,6} (.+)$/gmu)) {
    const text = m[1]
      .replace(/\\(.)/gu, '$1')
      .replace(/`/gu, '')
      .replace(/\[([^\]]*)\]\([^)]*\)/gu, '$1');
    const base = slug(text);
    const n = seen.get(base) ?? 0;
    seen.set(base, n + 1);
    set.add(n ? `${base}-${n}` : base);
  }
  anchors.set(f, set);
}
let links = 0,
  badFile = [],
  badAnchor = [];
for (const f of files) {
  for (const m of fs
    .readFileSync(f, 'utf8')
    .matchAll(/\]\((?!<|[a-z][a-z\d+.-]*:)([^)\s]+)\)/gu)) {
    links++;
    const [p, a] = m[1].split('#');
    const target = p ? path.resolve(path.dirname(f), p) : f;
    if (!fs.existsSync(target))
      badFile.push(`${path.relative(root, f)}: ${m[1]}`);
    else if (a && !anchors.get(target)?.has(a))
      badAnchor.push(`${path.relative(root, f)}: ${m[1]}`);
  }
}
console.log(
  `${files.length} files, ${links} relative links; files that don't resolve: ${badFile.length}; anchors that don't resolve: ${badAnchor.length}`,
);
for (const l of [...badFile, ...badAnchor]) console.log(`  ${l}`);
