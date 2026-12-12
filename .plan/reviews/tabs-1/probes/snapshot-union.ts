// Compares traits-baseline.json at a merge with the union of its two parents' snapshots.
// Usage: node snapshot-union.ts <merge> <branch-parent> <main-parent>
import { execFileSync } from 'node:child_process';

const [merge, branch, main] = process.argv.slice(2);
const path = 'packages/material-x/tests/__snapshots__/traits-baseline.json';
const base = execFileSync('git', ['merge-base', branch, main], {
  encoding: 'utf8',
}).trim();
type Entry = { tag: string; instanceOf: Record<string, boolean> };
const read = (rev: string): Record<string, Entry> =>
  Object.fromEntries(
    (
      JSON.parse(
        execFileSync('git', ['show', `${rev}:${path}`], {
          encoding: 'utf8',
          maxBuffer: 1 << 26,
        }),
      ) as Entry[]
    ).map((e) => [e.tag, e]),
  );
const [M, A, B, O] = [merge, branch, main, base].map(read);
const flags = ['TabsLike', 'RichTooltipLike'];
const body = (e?: Entry): string | undefined => {
  if (!e) return undefined;
  const c = structuredClone(e);
  for (const f of flags) delete c.instanceOf[f];
  return JSON.stringify(c);
};
const problems: string[] = [];
for (const tag of new Set([
  ...Object.keys(A),
  ...Object.keys(B),
  ...Object.keys(M),
])) {
  const [m, a, b, o] = [M[tag], A[tag], B[tag], O[tag]];
  if (!m) {
    problems.push(`${tag}: missing at the merge`);
    continue;
  }
  const expected =
    a && b ? (body(a) === body(o) ? body(b) : body(a)) : body(a ?? b);
  if (a && b && body(a) !== body(o) && body(b) !== body(o))
    problems.push(`${tag}: both sides changed it`);
  if (body(m) !== expected)
    problems.push(`${tag}: differs beyond the two flags`);
  const tabs = a ? a.instanceOf.TabsLike : false;
  const tooltip = b ? b.instanceOf.RichTooltipLike : false;
  if (
    m.instanceOf.TabsLike !== tabs ||
    m.instanceOf.RichTooltipLike !== tooltip
  )
    problems.push(
      `${tag}: flags ${m.instanceOf.TabsLike}/${m.instanceOf.RichTooltipLike}, expected ${tabs}/${tooltip}`,
    );
}
console.log(
  `elements: base ${Object.keys(O).length}, branch ${Object.keys(A).length}, main ${Object.keys(B).length}, merge ${Object.keys(M).length}`,
);
console.log(
  `branch only: ${Object.keys(A)
    .filter((t) => !B[t])
    .join(', ')}`,
);
console.log(
  `main only: ${Object.keys(B)
    .filter((t) => !A[t])
    .join(', ')}`,
);
console.log(
  `TabsLike or RichTooltipLike true: ${Object.values(M)
    .filter((e) => e.instanceOf.TabsLike || e.instanceOf.RichTooltipLike)
    .map((e) => e.tag)
    .join(', ')}`,
);
console.log(
  problems.length ? problems.join('\n') : 'no difference from the union',
);
