import theme from '../../material-theme.json' with { type: 'json' };
import { MARK_DOT_RADIUS, MARK_SQUARES } from '../layouts/logo.ts';

const { light, dark } = theme.schemes;

/**
 * The site's icon (`repo:RD-192` property 6): the brand book's mark on a
 * rounded plate, in the default theme's colours, dark on light and, where the
 * browser's scheme is dark, light on dark. The mark takes 70 of the plate's
 * 100 units, and the plate's corners have a radius of 27.5.
 */
export function GET(): Response {
  const squares = MARK_SQUARES.map(
    ({ inset, side, radius, strokeWidth, angle }) =>
      `<rect x="${inset}" y="${inset}" width="${side}" height="${side}" rx="${radius}" stroke-width="${strokeWidth}" transform="rotate(${angle} 50 50)"/>`,
  ).join('');
  const style = [
    `.plate{fill:${light.surfaceContainerLowest}}.lines{stroke:${light.onSurface}}.dot{fill:${light.primary}}`,
    `@media (prefers-color-scheme:dark){.plate{fill:${dark.surfaceContainerLow}}.lines{stroke:${dark.onSurface}}.dot{fill:${dark.primary}}}`,
  ].join('');

  return new Response(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><style>${style}</style><rect class="plate" width="100" height="100" rx="27.5"/><g transform="translate(15 15) scale(.7)"><g class="lines" fill="none">${squares}</g><circle class="dot" cx="50" cy="50" r="${MARK_DOT_RADIUS}"/></g></svg>`,
    { headers: { 'content-type': 'image/svg+xml' } },
  );
}
