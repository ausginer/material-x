const bez = (x1, y1, x2, y2) => (x) => {
  let lo = 0,
    hi = 1;
  for (let i = 0; i < 50; i++) {
    const t = (lo + hi) / 2,
      c = 3 * x1 * t * (1 - t) ** 2 + 3 * x2 * t * t * (1 - t) + t ** 3;
    c < x ? (lo = t) : (hi = t);
  }
  const t = (lo + hi) / 2;
  return 3 * y1 * t * (1 - t) ** 2 + 3 * y2 * t * t * (1 - t) + t ** 3;
};
const z = 0.6,
  w = Math.sqrt(200),
  wd = w * Math.sqrt(1 - z * z);
const sp = (t) =>
  1 -
  Math.exp(-z * w * t) *
    (Math.cos(wd * t) + (z / Math.sqrt(1 - z * z)) * Math.sin(wd * t));
const D = 650,
  N = 131;
const err = (f) => {
  let m = 0,
    s = 0;
  for (let i = 0; i < N; i++) {
    const ms = (i * D) / (N - 1),
      e = Math.abs(f(ms / D) - sp(ms / 1000));
    m = Math.max(m, e);
    s += e * e;
  }
  return [Math.sqrt(s / N), m];
};
const curves = {
  'slow-spatial': [0.39, 1.29, 0.35, 0.98],
  'fast-spatial': [0.42, 1.67, 0.21, 0.9],
  'default-spatial': [0.38, 1.21, 0.22, 1],
};
for (const [k, c] of Object.entries(curves)) {
  const f = bez(...c);
  let pk = 0,
    pt = 0;
  for (let i = 0; i <= 650; i++) {
    const v = f(i / 650);
    if (v > pk) {
      pk = v;
      pt = i;
    }
  }
  const [r, m] = err(f);
  console.log(
    k.padEnd(16),
    'peak',
    pk.toFixed(3),
    '@',
    pt,
    'ms  rms',
    r.toFixed(3),
    'max',
    m.toFixed(3),
  );
}
// fit
let best = [0.4, 1.5, 0.3, 1],
  be = err(bez(...best))[0];
for (let it = 0; it < 40000; it++) {
  const s = 0.2 * Math.exp(-it / 8000);
  const c = best.map((v, i) => v + (Math.random() - 0.5) * s);
  c[0] = Math.min(1, Math.max(0, c[0]));
  c[2] = Math.min(1, Math.max(0, c[2]));
  const e = err(bez(...c))[0];
  if (e < be) {
    be = e;
    best = c;
  }
}
const f = bez(...best);
let pk = 0,
  pt = 0;
for (let i = 0; i <= 650; i++) {
  const v = f(i / 650);
  if (v > pk) {
    pk = v;
    pt = i;
  }
}
console.log(
  'fitted cubic-bezier(' + best.map((v) => v.toFixed(2)).join(', ') + ')',
  'peak',
  pk.toFixed(3),
  '@',
  pt,
  'rms',
  be.toFixed(3),
  'max',
  err(f)[1].toFixed(3),
);
console.log('spring peak 1.091 @ ~278ms');
console.log('ms  spring  fast-sp  fitted');
const fs = bez(...curves['fast-spatial']);
for (const ms of [50, 100, 150, 200, 250, 300, 350, 400, 500, 650])
  console.log(
    ms,
    sp(ms / 1000).toFixed(3),
    fs(ms / 650).toFixed(3),
    f(ms / 650).toFixed(3),
  );
