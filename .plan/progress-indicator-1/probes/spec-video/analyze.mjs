import { readFileSync } from 'node:fs';
const rows = JSON.parse(readFileSync(process.argv[2]));
const runs = (s, ch) => {
  const r = [];
  let a = -1;
  for (let i = 0; i <= s.length; i++) {
    const on = s[i] === ch;
    if (on && a < 0) a = i;
    if (!on && a >= 0) {
      r.push([a, i - 1]);
      a = -1;
    }
  }
  return r;
};
const merge = (r, gap) =>
  r.reduce((acc, x) => {
    const l = acc.at(-1);
    if (l && x[0] - l[1] <= gap) l[1] = x[1];
    else acc.push([...x]);
    return acc;
  }, []);
// Arc on a ring of 120 bins (3° each): the largest wrapped run of 1s → [start°, sweep°].
const arc = (s) => {
  if (!s.includes('1')) return null;
  if (!s.includes('0')) return [0, 360];
  const k = s.indexOf('0');
  const rot = s.slice(k) + s.slice(0, k);
  const rs = merge(runs(rot, '1'), 2);
  const big = rs.sort((a, b) => b[1] - b[0] - (a[1] - a[0]))[0];
  return [((big[0] + k) % 120) * 3, (big[1] - big[0] + 1) * 3, rs.length];
};
const mode = process.argv[3];
for (const r of rows) {
  const ms = Math.round(r.t * 1000);
  if (mode === 'det') {
    const d = merge(runs(r.l1, '2'), 8);
    const l = runs(r.l1, '1');
    const all = r.l1.replace(/0+$/, '').length;
    console.log(
      ms,
      'lin1 dark',
      JSON.stringify(d),
      'end',
      d.length ? d.at(-1)[1] : '-',
      ' c1 dark',
      JSON.stringify(arc(r.c1.dark)),
      'light',
      JSON.stringify(arc(r.c1.light)),
    );
  } else {
    const d = merge(runs(r.l2, '2'), 8);
    console.log(
      ms,
      'lin2 dark',
      JSON.stringify(d),
      ' c2 dark',
      JSON.stringify(arc(r.c2.dark)),
      'light',
      JSON.stringify(arc(r.c2.light)),
    );
  }
}
