import { readFileSync } from 'node:fs';
const rows = JSON.parse(readFileSync(process.argv[2]));
const bez = (x1, y1, x2, y2) => (x) => {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  let lo = 0,
    hi = 1;
  for (let i = 0; i < 40; i++) {
    const t = (lo + hi) / 2,
      c = 3 * x1 * t * (1 - t) ** 2 + 3 * x2 * t * t * (1 - t) + t ** 3;
    c < x ? (lo = t) : (hi = t);
  }
  const t = (lo + hi) / 2;
  return 3 * y1 * t * (1 - t) ** 2 + 3 * y2 * t * t * (1 - t) + t ** 3;
};
const runs = (s) => {
  const r = [];
  let a = -1;
  for (let i = 0; i <= s.length; i++) {
    const on = s[i] === '2';
    if (on && a < 0) a = i;
    if (!on && a >= 0) {
      r.push([a, i - 1]);
      a = -1;
    }
  }
  return r.reduce((acc, x) => {
    const l = acc.at(-1);
    if (l && x[0] - l[1] <= 8) l[1] = x[1];
    else acc.push([...x]);
    return acc;
  }, []);
};
const X0 = 25,
  X1 = 496,
  norm = (x) => (x - X0) / (X1 - X0);
// Lines: a run that touches the right end is the older line; a run starting at the left is the newer.
const series = { headA: [], tailA: [], headB: [], tailB: [] };
// Cycle 1 by hand from the timeline: A visible 333–1200, B 1067–1733.
for (const r of rows) {
  const ms = r.t * 1000,
    rs = runs(r.l2);
  if (!rs.length) continue;
  for (const [a, b] of rs) {
    const which =
      ms >= 300 && ms < 1067
        ? 'A'
        : ms >= 1067 && ms < 1233
          ? a <= 30
            ? 'B'
            : 'A'
          : ms >= 1233 && ms < 1800
            ? 'B'
            : null;
    if (!which) continue;
    if (b < X1 - 1 && !(which === 'A' && ms > 1040))
      series['head' + which].push([ms, norm(b)]);
    if (a > X0 + 1) series['tail' + which].push([ms, norm(a)]);
  }
}
const curves = {
  'Compose EA (0.3,0,0.8,0.15)': bez(0.3, 0, 0.8, 0.15),
  'MDC line1 head (0.2,0,0.8,1)': bez(0.2, 0, 0.8, 1),
  'MDC line1 tail (0.4,0,1,1)': bez(0.4, 0, 1, 1),
  'MDC line2 head (0,0,0.65,1)': bez(0, 0, 0.65, 1),
  'MDC line2 tail (0.1,0,0.45,1)': bez(0.1, 0, 0.45, 1),
};
for (const [k, pts] of Object.entries(series)) {
  if (pts.length < 4) {
    console.log(k, 'too few', pts.length);
    continue;
  }
  console.log(
    `${k}: ${pts.length} pts, ${Math.round(pts[0][0])}–${Math.round(pts.at(-1)[0])} ms, ${pts[0][1].toFixed(2)}→${pts.at(-1)[1].toFixed(2)}`,
  );
  for (const [name, f] of Object.entries(curves)) {
    let best = [1e9];
    for (let t0 = -200; t0 <= 1600; t0 += 5)
      for (let D = 200; D <= 1500; D += 5) {
        let e = 0;
        for (const [t, v] of pts) e += (f((t - t0) / D) - v) ** 2;
        if (e < best[0]) best = [e, t0, D];
      }
    console.log(
      `   ${name.padEnd(30)} start ${best[1]} ms, duration ${best[2]} ms, rms ${Math.sqrt(best[0] / pts.length).toFixed(3)}`,
    );
  }
}
