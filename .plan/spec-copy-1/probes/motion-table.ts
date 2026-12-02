// Compares the "Web: Convert springs to curves" table of the motion overview's
// content file with tproc's motion table, row by row: each spring's
// cubic-bezier and duration against motion-effects.ts.
// Run: node .plan/spec-copy-1/probes/motion-table.ts <overview content file>
import { readFileSync } from 'node:fs';
import motionEffects from '../../../packages/tproc/src/default/motion-effects.ts';

const page = JSON.parse(readFileSync(process.argv[2]!, 'utf8'));
const effects: Record<string, string> = motionEffects;
const cell = (s: string) =>
  s
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim();
let rows = 0,
  matched = 0;
for (const s of page.sections)
  for (const b of s.contentBlocks)
    for (const c of b.contentChunks) {
      const h: string = c.htmlValue ?? '';
      if (!/<table/.test(h) || !/Spring/.test(h)) continue;
      console.log(`table in the "${s.name}" tab`);
      for (const [, r] of h.matchAll(/<tr>(.*?)<\/tr>/g)) {
        const [spring, curve] = [
          ...r!.matchAll(/<t[hd][^>]*>(.*?)<\/t[hd]>/g),
        ].map((x) => cell(x[1]!));
        const m = curve?.match(/^([\d., ]+)\. Duration = (\d+ms)$/);
        if (!spring || !m) continue;
        rows++;
        const key = spring
          .toLowerCase()
          .replace(/^(expressive|standard) /, '$1.')
          .replace(/ /g, '-');
        const bezier = `cubic-bezier(${m[1]!
          .split(',')
          .map((n) => Number(n))
          .join(', ')})`;
        const ok =
          effects[key] === bezier && effects[`${key}.duration`] === m[2];
        if (ok) matched++;
        console.log(
          `${ok ? 'same' : 'DIFFERENT'}  ${key}: page ${bezier} ${m[2]}, motion-effects.ts ${effects[key]} ${effects[`${key}.duration`]}`,
        );
      }
    }
console.log(`${matched} of ${rows} rows match`);
