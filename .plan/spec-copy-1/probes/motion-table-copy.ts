// P21: compares the "Web: Convert springs to curves" table of the copy's
// motion overview with tproc's motion table, row by row: each spring's
// cubic-bezier and duration against motion-effects.ts. It is motion-table.ts,
// reading the copy's Markdown in place of the content file.
// Run: node .plan/spec-copy-1/probes/motion-table-copy.ts
import { readFileSync } from 'node:fs';
import motionEffects from '../../../packages/tproc/src/default/motion-effects.ts';

const markdown = readFileSync(
  new URL('../../../m3-spec/pages/styles/motion/overview.md', import.meta.url),
  'utf8',
);
const effects: Record<string, string> = motionEffects;
const table = markdown
  .split(/^### Web: Convert springs to curves\n\n/m)[1]!
  .split(/\n\n/)[0]!;
let rows = 0,
  matched = 0;
for (const line of table.split('\n')) {
  const cells = line
    .split('|')
    .slice(1, -1)
    .map((cell) => cell.replace(/\\/g, '').trim());
  const m = cells[1]?.match(/^([\d., ]+)\. Duration = (\d+ms)$/);
  if (!m) continue;
  rows++;
  const key = cells[0]!
    .toLowerCase()
    .replace(/^(expressive|standard) /, '$1.')
    .replace(/ /g, '-');
  const bezier = `cubic-bezier(${m[1]!
    .split(',')
    .map((n) => Number(n))
    .join(', ')})`;
  const ok = effects[key] === bezier && effects[`${key}.duration`] === m[2];
  if (ok) matched++;
  console.log(
    `${ok ? 'same' : 'DIFFERENT'}  ${key}: copy ${bezier} ${m[2]}, motion-effects.ts ${effects[key]} ${effects[`${key}.duration`]}`,
  );
}
console.log(`${matched} of ${rows} rows match`);
