// For each token module in the copy, the sets and tokens the build leaves out, and whether the page's head names them.
import { readFile, readdir } from 'node:fs/promises';
const root = process.argv[2]!;
const { loadBuildStore } = await import(`${root}/.scripts/m3-spec/build.ts`);
const b = await loadBuildStore();
const norm = (n: string) =>
  n.replace(/[–—]/gu, '-').replace(/\s+/gu, ' ').trim();
const byName = Map.groupBy(
  b.store.sets.filter((s: any) => s.displayName),
  (s: any) => norm(s.displayName),
);
const files = (
  await readdir(`${root}/m3-spec/pages`, { recursive: true })
).filter((f) => f.endsWith('.md'));
let setsOut = 0,
  tokOut = 0;
for (const f of files.sort()) {
  const md = await readFile(`${root}/m3-spec/pages/${f}`, 'utf8');
  const head = md.split(/^## /mu)[0]!;
  for (const m of md.matchAll(/<!-- m3-spec:tokens (\{.*?\}) -->/gu)) {
    const mod = JSON.parse(m[1]!);
    let names: string[] = [];
    if (mod.sets) {
      for (const n of mod.sets) {
        const x = byName.get(norm(n)) ?? [];
        if (x.length === 1) names.push(x[0].tokenSetName);
      }
    } else
      names =
        b.store.tables.find(
          (t: any) => t.kind === mod.type && t.componentId === mod.componentId,
        )?.tokenSetNames ?? [];
    for (const n of names) {
      const set = b.store.getSet(n);
      const dn = set?.displayName ?? '';
      if (/\(baseline\)/iu.test(dn) || dn.startsWith('[Deprecated]')) {
        setsOut++;
        console.log(
          `set  ${f}: ${dn} (${n}) — head names it: ${head.includes(n) || head.includes(dn)}`,
        );
        continue;
      }
      const dep = set.tokens.filter((t: any) => b.store.isTokenDeprecated(t));
      if (dep.length) {
        tokOut += dep.length;
        console.log(
          `tok  ${f}: ${n}: ${dep.length} deprecated tokens left out — head mentions: ${dep.some((t: any) => head.includes(t.tokenName))}`,
        );
      }
    }
  }
}
console.log(`sets left out: ${setsOut}; deprecated tokens left out: ${tokOut}`);
