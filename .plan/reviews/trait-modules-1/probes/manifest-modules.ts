import { readFileSync } from 'node:fs';
const [a, b] = process.argv
  .slice(2)
  .map((p) => JSON.parse(readFileSync(p, 'utf8')));
const idx = (m: any) => new Map(m.modules.map((x: any) => [x.path, x]));
const A = idx(a),
  B = idx(b);
for (const p of new Set([...A.keys(), ...B.keys()])) {
  const x: any = A.get(p),
    y: any = B.get(p);
  if (JSON.stringify(x) === JSON.stringify(y)) continue;
  if (!x || !y) {
    console.log(p, x ? 'removed' : 'added');
    continue;
  }
  const dn = (m: any) => (m.declarations ?? []).map((d: any) => d.name);
  const en = (m: any) =>
    (m.exports ?? []).map(
      (e: any) => `${e.kind}:${e.name}<-${e.declaration?.module ?? ''}`,
    );
  const minus = (l: string[], r: string[]) => l.filter((v) => !r.includes(v));
  console.log(
    p,
    '\n  decl -',
    minus(dn(x), dn(y)),
    '+',
    minus(dn(y), dn(x)),
    '\n  exp -',
    minus(en(x), en(y)),
    '+',
    minus(en(y), en(x)),
  );
  const keep = (m: any) =>
    JSON.stringify(
      (m.declarations ?? []).filter(
        (d: any) => !/Like$|^Indeterminable$/.test(d.name),
      ),
    );
  console.log('  other declarations equal:', keep(x) === keep(y));
}
