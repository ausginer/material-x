import { toCSSValue } from '@ydinjs/tproc/processToken.js';
import store from '@ydinjs/tproc/store/index.js';
import theme from '../../material-theme.json' with { type: 'json' };
import { MATERIAL_X, PROJECTS } from '../projects/projects.ts';
import { renderColors } from './render-colors.ts';
import { SCHEMES_DATA, type ColorPair } from './schemes.ts';
import { schemeKey, STARTING_SEED, STARTING_VARIANT } from './seeds.ts';

/** The type scale styles that the site's own styles use (`repo:RD-48` property 5). */
const TYPESCALE_STYLES = [
  'display-large',
  'display-medium',
  'headline-large',
  'headline-medium',
  'title-large',
  'title-medium',
  'title-small',
  'body-large',
  'body-medium',
  'body-small',
  'label-large',
  'label-medium',
] as const;

const TYPESCALE_PROPERTIES = [
  'weight',
  'size',
  'line-height',
  'tracking',
] as const;

/**
 * Each project's color roles in the starting selection, as one `light-dark()`
 * value each, so the root's `color-scheme` selects the scheme (`repo:RD-48`
 * property 2). Material X's are the export's light and dark schemes. The
 * contrast schemes aren't used.
 */
function renderDefaultColors(): string {
  const { light, dark } = theme.schemes;
  const { roles, schemes } = SCHEMES_DATA;
  const exported = Object.entries(light).map(([name, value]): ColorPair => [
    value.toLowerCase(),
    dark[name as keyof typeof dark].toLowerCase(),
  ]);

  return renderColors(
    PROJECTS.map(({ id }) => id),
    roles,
    PROJECTS.map((project) =>
      project === MATERIAL_X
        ? exported
        : schemes[schemeKey(project.id, STARTING_SEED, STARTING_VARIANT)]!,
    ),
  );
}

function readTypescaleValue(tokenName: string): string {
  const token = store.getToken(tokenName);
  const resolved = token && store.select(token)?.entry?.resolvedValue;
  // A property token's value is a literal: it has no composite `type`.
  const { type, ...literal } = resolved ?? {};
  const css = resolved && !type ? toCSSValue(literal) : null;

  if (typeof css !== 'string' && typeof css !== 'number') {
    throw new Error(`No value for ${tokenName}`);
  }

  return String(css);
}

/** The type scale from tproc's `md.sys.typescale` tokens (`repo:RD-48` property 5). */
function renderTypescale(): string {
  return TYPESCALE_STYLES.flatMap((style) =>
    TYPESCALE_PROPERTIES.map(
      (property) =>
        `  --md-sys-typescale-${style}-${property}: ${readTypescaleValue(`md.sys.typescale.${style}.${property}`)};`,
    ),
  ).join('\n');
}

/**
 * The theme's stylesheet: the color roles and the type scale. The roles are in
 * a layer, so the picked theme's rules, which are the same and come earlier in
 * the page, outrank them.
 */
export function renderTheme(): string {
  return `@layer default-colors {
${renderDefaultColors()}
}
:root {
${renderTypescale()}
}
`;
}
