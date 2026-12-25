/**
 * A palette of fixed hues for code, against the surfaces of the picker's twelve
 * schemes. Needs the site's build. Run from the repository's root:
 * node .plan/site-highlight-1/probes/palette.ts
 */
import { readFile } from 'node:fs/promises';

const { roles, schemes } = JSON.parse(
  await readFile('packages/site/dist/schemes.json', 'utf8'),
) as { roles: string[]; schemes: Record<string, [string, string][]> };
const SURFACES = [
  'surface-container-lowest',
  'surface',
  'surface-container-low',
];
type Three = [number, number, number];
const toHex = (l: number, c: number, h: number) => {
  const a = c * Math.cos((h * Math.PI) / 180),
    b = c * Math.sin((h * Math.PI) / 180);
  const L = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3,
    M = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3,
    S = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const rgb = [
    4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S,
    -1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S,
    -0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S,
  ];
  const clipped = rgb.some((v) => v < -0.001 || v > 1.001);
  return {
    clipped,
    hex:
      '#' +
      rgb
        .map((v) => {
          const x = Math.min(1, Math.max(0, v));
          const s = x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055;
          return Math.round(s * 255)
            .toString(16)
            .padStart(2, '0');
        })
        .join(''),
  };
};
const lin = (hex: string) =>
  [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as Three;
const lum = (hex: string) => {
  const [r, g, b] = lin(hex);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a: string, b: string) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x! + 0.05) / (y! + 0.05);
};
const oklab = (hex: string) => {
  const [r, g, b] = lin(hex);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459 * b),
    m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b),
    s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
};
const apart = (a: string, b: string) => {
  const [p, q] = [oklab(a), oklab(b)];
  return 100 * Math.hypot(...p.map((v, i) => v - q[i]!));
};

// Lightness and chroma for each scheme, and a hue for each kind of token.
const HUES = {
  keyword: 305,
  name: 255,
  attribute: 60,
  string: 145,
  constant: 10,
};
const TONES = { light: [0.49, 0.13], dark: [0.82, 0.1] } as const;
for (const mode of ['light', 'dark'] as const) {
  const palette = Object.fromEntries(
    Object.entries(HUES).map(([k, h]) => {
      let [l, c] = TONES[mode] as unknown as [number, number];
      let out = toHex(l, c, h);
      while (out.clipped) {
        c -= 0.005;
        out = toHex(l, c, h);
      }
      return [k, out.hex];
    }),
  );
  console.log(`\n## ${mode}: ${JSON.stringify(palette)}`);
  let low = [99, ''] as [number, string],
    near = [99, ''] as [number, string];
  for (const [key, colors] of Object.entries(schemes)) {
    const color = (role: string) =>
      colors[roles.indexOf(role)]![mode === 'dark' ? 1 : 0];
    const all = Object.entries({
      ...palette,
      text: color('on-surface'),
      comment: color('on-surface-variant'),
    });
    for (const [k, c] of all)
      for (const s of SURFACES) {
        const r = ratio(c, color(s));
        if (r < low[0]) low = [r, `${k} on ${s} in ${key}`];
      }
    all.forEach(([k, c], i) => {
      for (const [k2, c2] of all.slice(i + 1)) {
        const d = apart(c, c2);
        if (d < near[0]) near = [d, `${k}/${k2} in ${key}`];
      }
    });
  }
  console.log(
    `lowest contrast ${low[0].toFixed(2)}, ${low[1]}; closest pair ${near[0].toFixed(1)}, ${near[1]}`,
  );
}
