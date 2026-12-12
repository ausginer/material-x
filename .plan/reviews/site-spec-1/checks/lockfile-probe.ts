// The reviewer's reading of package-lock.json for #717: each node_modules path's
// name@version, the paths on one side only, and the flags of the paths on both.
//   node lockfile-probe.ts <base lockfile> <head lockfile>
// The base was `git show $(git merge-base origin/main 16be56447):package-lock.json`.
import { readFileSync } from 'node:fs';
const [a, b] = process.argv
  .slice(2)
  .map(
    (f) => JSON.parse(readFileSync(f, 'utf8')).packages as Record<string, any>,
  );
const name = (path: string, p: any) =>
  p.name ??
  path.slice(path.lastIndexOf('node_modules/') + 'node_modules/'.length);
const set = (pk: Record<string, any>) => {
  const s = new Map<string, string[]>();
  for (const [path, p] of Object.entries(pk)) {
    if (!path.includes('node_modules/')) continue;
    const k = `${name(path, p)}@${p.version}`;
    s.set(k, [...(s.get(k) ?? []), path]);
  }
  return s;
};
const A = set(a),
  B = set(b);
console.log('pairs base', A.size, 'head', B.size);
console.log(
  'only base:',
  [...A.keys()].filter((k) => !B.has(k)),
);
console.log(
  'only head:',
  [...B.keys()].filter((k) => !A.has(k)),
);
const pa = new Set(Object.keys(a)),
  pb = new Set(Object.keys(b));
console.log(
  'paths only base:',
  [...pa].filter((k) => !pb.has(k)),
);
console.log(
  'paths only head:',
  [...pb].filter((k) => !pa.has(k)),
);
// flag changes for same path
for (const k of pa)
  if (pb.has(k)) {
    const x = a[k],
      y = b[k];
    const f = (p: any) =>
      JSON.stringify({
        v: p.version,
        dev: p.dev,
        opt: p.optional,
        devOpt: p.devOptional,
        peer: p.peer,
      });
    if (f(x) !== f(y)) console.log('changed', k, f(x), '->', f(y));
  }
