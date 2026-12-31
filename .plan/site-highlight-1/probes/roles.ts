/**
 * The contrast and the separation of the colors that a palette gives code, in
 * the twelve schemes of the picker, light and dark. Needs the site's build.
 * Run from the repository's root: node .plan/site-highlight-1/probes/roles.ts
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
const lin = (hex: string) =>
  [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
const lum = (hex: string) => {
  const [r, g, b] = lin(hex);
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
};
const ratio = (a: string, b: string) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x! + 0.05) / (y! + 0.05);
};
const oklab = (hex: string) => {
  const [r, g, b] = lin(hex) as [number, number, number];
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

type Palette = (
  color: (role: string) => string,
  dark: boolean,
) => Record<string, string>;
const PALETTES: Record<string, Palette> = {
  'roles: primary, secondary, tertiary, on-surface-variant': (c) => ({
    text: c('on-surface'),
    keyword: c('primary'),
    string: c('tertiary'),
    name: c('secondary'),
    comment: c('on-surface-variant'),
  }),
  'roles: primary, tertiary, error, on-surface-variant': (c) => ({
    text: c('on-surface'),
    keyword: c('primary'),
    string: c('tertiary'),
    name: c('error'),
    comment: c('on-surface-variant'),
  }),
};
for (const [name, palette] of Object.entries(PALETTES)) {
  console.log(`\n## ${name}`);
  for (const [key, colors] of Object.entries(schemes)) {
    for (const dark of [false, true]) {
      const color = (role: string) =>
        colors[roles.indexOf(role)]![dark ? 1 : 0];
      const entries = Object.entries(palette(color, dark));
      const low = Math.min(
        ...entries.flatMap(([, c]) => SURFACES.map((s) => ratio(c, color(s)))),
      );
      const pairs = entries
        .flatMap(([a, x], i) =>
          entries
            .slice(i + 1)
            .map(([b, y]) => [apart(x, y), `${a}/${b}`] as const),
        )
        .sort((p, q) => p[0] - q[0]);
      console.log(
        `${key} ${dark ? 'dark' : 'light'}: lowest contrast ${low.toFixed(2)}; closest pairs ${pairs
          .slice(0, 3)
          .map(([d, p]) => `${p} ${d.toFixed(1)}`)
          .join(', ')}`,
      );
    }
  }
}
