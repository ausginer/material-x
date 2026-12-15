/*
 * The picker's twelve schemes, generated at build time (`repo:RD-170`
 * property 2). Only the prerender imports this module, so no page's script
 * contains the colour library. The library imports one of its modules without
 * an extension, which Node refuses, so `astro.config.ts` has Vite bundle it.
 */
import { createHash } from 'node:crypto';
import {
  argbFromHex,
  Hct,
  hexFromArgb,
  MaterialDynamicColors,
  SchemeExpressive,
  SchemeTonalSpot,
  SchemeVibrant,
  type DynamicScheme,
} from '@material/material-color-utilities';
import theme from '../../material-theme.json' with { type: 'json' };
import { schemeKey, SEEDS, VARIANTS } from './seeds.ts';

type Role = keyof typeof theme.schemes.light;

/** A role's light and dark colours, each `#rrggbb`. */
export type ColorPair = readonly [light: string, dark: string];

export type Schemes = Readonly<{
  /** Derived from the schemes, so it changes whenever they do. */
  version: string;
  /** The colour roles, in kebab case, in the export's order. */
  roles: readonly string[];
  /** Each scheme's colours in the order of `roles`, by `schemeKey`. */
  schemes: Readonly<Record<string, readonly ColorPair[]>>;
}>;

type SchemeConstructor = new (
  source: Hct,
  isDark: boolean,
  contrastLevel: number,
  specVersion: '2021',
) => DynamicScheme;

const SCHEMES: Readonly<Record<string, SchemeConstructor>> = {
  'tonal-spot': SchemeTonalSpot,
  vibrant: SchemeVibrant,
  expressive: SchemeExpressive,
};

/**
 * The colour specification that reproduces the export with the starting
 * selection (`repo:RD-170` property 3). The other variants use it too.
 */
const SPEC_VERSION = '2021';

/** The roles that the export's light and dark schemes set, and no other. */
const ROLES = Object.keys(theme.schemes.light) as Role[];

function kebabCase(name: string): string {
  return name.replaceAll(/[A-Z]/gu, (letter) => `-${letter.toLowerCase()}`);
}

function generateScheme(seedHex: string, variant: string): ColorPair[] {
  const Scheme = SCHEMES[variant]!;
  const source = Hct.fromInt(argbFromHex(seedHex));
  const colors = new MaterialDynamicColors();
  const [light, dark] = [false, true].map(
    (isDark) => new Scheme(source, isDark, 0, SPEC_VERSION),
  );

  return ROLES.map((role) => {
    const color = colors[role]();

    return [
      hexFromArgb(color.getArgb(light!)),
      hexFromArgb(color.getArgb(dark!)),
    ];
  });
}

function generate(): Schemes {
  const roles = ROLES.map(kebabCase);
  const schemes = Object.fromEntries(
    SEEDS.flatMap((seed) =>
      VARIANTS.map((variant) => [
        schemeKey(seed.id, variant.id),
        generateScheme(seed.hex, variant.id),
      ]),
    ),
  );
  const version = createHash('sha256')
    .update(JSON.stringify({ roles, schemes }))
    .digest('hex')
    .slice(0, 12);

  return { version, roles, schemes };
}

export const SCHEMES_DATA: Schemes = generate();
