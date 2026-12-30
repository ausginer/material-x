import { createRequire, registerHooks } from 'node:module';
import { gzipSync, brotliCompressSync } from 'node:zlib';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
const site = new URL('../../../packages/site/', import.meta.url).pathname;
// The library imports one module without its extension, which Node refuses.
registerHooks({
  resolve(s, c, n) {
    try {
      return n(s, c);
    } catch (e) {
      if (s.startsWith('.')) return n(s + '.js', c);
      throw e;
    }
  },
});
const req = createRequire(pathToFileURL(site + 'x.js'));
const m = await import(
  pathToFileURL(req.resolve('@material/material-color-utilities')).href
);
const {
  Hct,
  argbFromHex,
  hexFromArgb,
  MaterialDynamicColors,
  SchemeTonalSpot,
  SchemeVibrant,
  SchemeExpressive,
  Contrast,
  Cam16,
} = m;
const theme = JSON.parse(readFileSync(site + 'material-theme.json', 'utf8'));
const roles = Object.keys(theme.schemes.light);
const seeds = {
  Green: '#63A002',
  Blue: '#2F6BFF',
  Coral: '#F0553C',
  Violet: '#8A4DFF',
};
const offs = {
  'material-x': 0,
  'box-quad': 120,
  drag: 200,
  core: 280,
  '(+60)': 60,
};
const V = {
  'tonal-spot': SchemeTonalSpot,
  vibrant: SchemeVibrant,
  expressive: SchemeExpressive,
};
const board = {
  Green: ['#63A002', '#0095F0', '#D463D5', '#E37000'],
  Blue: ['#2F6BFF', '#D24721', '#787C00', '#008581'],
  Coral: ['#F0553C', '#00A03E', '#0095BF', '#AE64FF'],
  Violet: ['#8A4DFF', '#AF6300', '#198800', '#00809B'],
};
const turn = (hex, o) => {
  const h = Hct.fromInt(argbFromHex(hex));
  return hexFromArgb(
    Hct.from((h.hue + o) % 360, h.chroma, h.tone).toInt(),
  ).toUpperCase();
};
console.log("## Each project's seed");
let bad = 0;
for (const [n, hex] of Object.entries(seeds)) {
  const r = Object.entries(offs).map(([p, o]) => [p, turn(hex, o)]);
  board[n].forEach((b, i) => {
    if (b !== r[i][1]) bad++;
  });
  console.log(n, r.map((x) => x.join(' ')).join('  '));
}
console.log('differ from the board:', bad);
const colors = new MaterialDynamicColors();
const gen = (hex, v) => {
  const src = Hct.fromInt(argbFromHex(hex));
  const s = [false, true].map((d) => new V[v](src, d, 0, '2021'));
  return roles.map((r) => s.map((x) => hexFromArgb(colors[r]().getArgb(x))));
};
const all = {};
let min = [1e9],
  minC = [1e9];
for (const [n, hex] of Object.entries(seeds))
  for (const v of Object.keys(V)) {
    const per = {};
    for (const [p, o] of Object.entries(offs)) {
      if (p === '(+60)') continue;
      per[p] = all[p + '/' + n + '/' + v] = gen(turn(hex, o), v);
    }
    for (const mode of [0, 1])
      for (const role of ['primaryContainer', 'surfaceContainer', 'primary']) {
        const i = roles.indexOf(role);
        const ps = Object.keys(per);
        for (let a = 0; a < ps.length; a++)
          for (let b = a + 1; b < ps.length; b++) {
            const d = Cam16.fromInt(argbFromHex(per[ps[a]][i][mode])).distance(
              Cam16.fromInt(argbFromHex(per[ps[b]][i][mode])),
            );
            const k = role;
            min[k] ??= [1e9];
            if (d < min[k][0])
              min[k] = [
                d,
                ps[a],
                ps[b],
                n,
                v,
                mode ? 'dark' : 'light',
                per[ps[a]][i][mode],
                per[ps[b]][i][mode],
              ];
          }
      }
    for (const p in per)
      for (const mode of [0, 1])
        for (const [bg, fg] of [
          ['primaryContainer', 'onPrimaryContainer'],
          ['surfaceContainer', 'onSurface'],
          ['surfaceContainer', 'onSurfaceVariant'],
          ['surface', 'primary'],
          ['surfaceContainer', 'primary'],
        ]) {
          const L = (x) =>
            Hct.fromInt(argbFromHex(per[p][roles.indexOf(x)][mode])).tone;
          const c = Contrast.ratioOfTones(L(bg), L(fg));
          if (c < minC[0]) minC = [c, p, n, v, mode ? 'dark' : 'light', bg, fg];
        }
  }
console.log('## The two nearest projects, by CAM16-UCS distance');
for (const k of ['primaryContainer', 'surfaceContainer', 'primary'])
  console.log(
    k,
    min[k].map((x) => (typeof x === 'number' ? x.toFixed(1) : x)).join(' '),
  );
console.log('## The lowest contrast', minC.join(' '));
const pack = (o) => JSON.stringify(Object.fromEntries(Object.entries(o)));
const mx = Object.fromEntries(
  Object.entries(all).filter(([k]) => k.startsWith('material-x')),
);
const one = Object.fromEntries(
  Object.entries(all).filter(([k]) => k.includes('/Blue/vibrant')),
);
for (const [n, o] of [
  ['today, 12 schemes', mx],
  ['four projects, 48 schemes', all],
  ['one stored pick, four projects', one],
]) {
  const t = pack(o);
  console.log(
    n,
    'raw',
    t.length,
    'gzip',
    gzipSync(t).length,
    'brotli',
    brotliCompressSync(t).length,
  );
}
const st = {
  version: 'x'.repeat(12),
  seed: 'blue',
  variant: 'vibrant',
  colors: Object.fromEntries(
    Object.entries(one).map(([k, v]) => [
      k.split('/')[0],
      Object.fromEntries(roles.map((r, i) => [r, v[i]])),
    ]),
  ),
};
console.log(
  'stored entry, with role names, for four projects:',
  JSON.stringify(st).length,
  'characters; roles',
  roles.length,
);
// green tonal spot reproduces the export
const g = gen(seeds.Green, 'tonal-spot');
console.log(
  'roles of Green/tonal-spot that differ from the export:',
  roles.filter(
    (r, i) =>
      g[i][0].toUpperCase() !== theme.schemes.light[r].toUpperCase() ||
      g[i][1].toUpperCase() !== theme.schemes.dark[r].toUpperCase(),
  ).length,
);
