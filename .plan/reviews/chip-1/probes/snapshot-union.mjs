// The recheck's reading of the merge 95d1fb0c9: traits-baseline.json against
// its two parents, entry by entry, each difference as "path: before -> after".
// node snapshot-union.mjs <branch.json> <main.json> <merge.json>
import { readFileSync } from 'node:fs';

const [branch, main, merge] = process.argv
  .slice(2)
  .map((path) => JSON.parse(readFileSync(path, 'utf8')));
const byTag = (entries) => new Map(entries.map((entry) => [entry.tag, entry]));
const [B, M, X] = [branch, main, merge].map(byTag);

function differences(before, after, prefix = '') {
  const keys = new Set([
    ...Object.keys(before ?? {}),
    ...Object.keys(after ?? {}),
  ]);
  return [...keys].flatMap((key) => {
    const [a, b] = [before?.[key], after?.[key]];
    if (a && b && typeof a === 'object' && typeof b === 'object') {
      return differences(a, b, `${prefix}${key}.`);
    }
    return JSON.stringify(a) === JSON.stringify(b)
      ? []
      : [`${prefix}${key}: ${JSON.stringify(a)} -> ${JSON.stringify(b)}`];
  });
}

const counts = new Map();
for (const [tag, entry] of X) {
  const sides = [
    ['branch', B.get(tag)],
    ['main', M.get(tag)],
  ].filter(([, e]) => e);
  const line = sides
    .map(
      ([side, e]) =>
        `vs ${side}: ${differences(e, entry).join(', ') || 'none'}`,
    )
    .join('; ');
  counts.set(line, [...(counts.get(line) ?? []), tag]);
}
for (const tag of new Set([...B.keys(), ...M.keys()])) {
  if (!X.has(tag)) console.log(`MISSING ${tag}`);
}
console.log(
  `entries: branch ${branch.length}, main ${main.length}, merge ${merge.length}`,
);
for (const [line, tags] of counts)
  console.log(`${tags.length} entries (${tags.join(' ')}): ${line}`);
