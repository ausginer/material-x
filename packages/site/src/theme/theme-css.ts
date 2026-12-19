import { toCSSValue } from '@ydinjs/tproc/processToken.js';
import store from '@ydinjs/tproc/store/index.js';
import theme from '../../material-theme.json' with { type: 'json' };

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

function kebabCase(name: string): string {
  return name.replaceAll(/[A-Z]/gu, (letter) => `-${letter.toLowerCase()}`);
}

/**
 * Each colour role of the export's light and dark schemes, as one
 * `light-dark()` value, so the root's `color-scheme` selects the scheme
 * (`repo:RD-48` property 2). The contrast schemes aren't used.
 */
function renderColors(): string {
  const { light, dark } = theme.schemes;

  return Object.entries(light)
    .map(([name, value]) => {
      const darkValue = dark[name as keyof typeof dark];

      return `  --md-sys-color-${kebabCase(name)}: light-dark(${value.toLowerCase()}, ${darkValue.toLowerCase()});`;
    })
    .join('\n');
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

/** The theme's stylesheet: the colour roles and the type scale. */
export function renderTheme(): string {
  return `:root {
${renderColors()}
${renderTypescale()}
}
`;
}
