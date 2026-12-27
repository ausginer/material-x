// The elevation layers that a box draws, and those that material-x's
// elevation model gives for a level and a shadow colour. The elevation rows
// and the FAB's visual contract read them (`repo:RD-34`).
import { expect } from 'vitest';

export type ElevationLayers = Readonly<{
  penumbra: string;
  umbra: string;
  ambient: string;
}>;

type LayerCoefficients = readonly [offset: number, blur: number, mix: number];

/**
 * Each layer of material-x's elevation model at level `L` in shadow colour
 * `C` is
 * `0 calc(L * offset px) calc(L * blur px) 0 color-mix(in srgb, C calc(min(L, 1) * mix%), transparent)`.
 *
 * source: the elevation package, `src/core/styles/elevation/tokens.ts`: the
 *   coefficients from 7aee39fba (#1, `src2/core/styles/tokens.ts`), and the
 *   level-0 clamp and the component's own colour from 986ad3719 (#152,
 *   RF-77 and RF-78).
 * reviewed: 2026-12-01
 * reason: no Material token gives a `box-shadow`'s layers.
 */
const ELEVATION_LAYERS: Readonly<
  Record<keyof ElevationLayers, LayerCoefficients>
> = {
  umbra: [0.5, 0.7, 20],
  penumbra: [0.75, 0.75, 14],
  ambient: [1.5, 2, 12],
};

/**
 * The shadows of {@link ELEVATION_LAYERS} at `level` in `shadowColor`, as the
 * browser serializes them. A probe in the document resolves each layer over
 * `--_level` and `--_shadow-color` under the fixture's theme.
 *
 * The colour is a component's shadow-colour token, resolved by the bridge and
 * not read from the component, so a row sees the colour the box draws.
 */
export function expectedLayers(
  level: string | number,
  shadowColor: string | number,
): ElevationLayers {
  const resolve = ([offset, blur, mix]: LayerCoefficients): string => {
    const probe = document.createElement('div');
    probe.style.setProperty('--_level', String(level));
    probe.style.setProperty('--_shadow-color', String(shadowColor));
    probe.style.setProperty(
      'box-shadow',
      `0 calc(var(--_level) * ${offset}px) calc(var(--_level) * ${blur}px) 0 color-mix(in srgb, var(--_shadow-color) calc(min(var(--_level), 1) * ${mix}%), transparent)`,
    );
    document.body.append(probe);
    const shadow = getComputedStyle(probe).boxShadow;
    probe.remove();
    return shadow;
  };

  return {
    penumbra: resolve(ELEVATION_LAYERS.penumbra),
    umbra: resolve(ELEVATION_LAYERS.umbra),
    ambient: resolve(ELEVATION_LAYERS.ambient),
  };
}

/**
 * The `box-shadow` that a pseudo-element of `box` draws. A pseudo-element with
 * no `content` isn't generated and draws nothing, although its `box-shadow`
 * computes.
 */
export function pseudoElementShadow(
  box: Element,
  pseudo: '::before' | '::after',
): string {
  const { boxShadow, content } = getComputedStyle(box, pseudo);

  return content === 'none' ? 'none' : boxShadow;
}

/**
 * The three shadows `box` draws: the three in its one list, in order, on a host
 * that is its box and on a part that draws them itself, and otherwise its own,
 * and its `::before`'s and `::after`'s.
 */
export function renderedLayers(box: Element): ElevationLayers {
  const { boxShadow } = getComputedStyle(box);
  // A comma inside a colour function doesn't separate two shadows.
  const layers = boxShadow.split(/, (?![^(]*\))/u);

  if (!box.shadowRoot && layers.length === 1) {
    return {
      penumbra: boxShadow,
      umbra: pseudoElementShadow(box, '::before'),
      ambient: pseudoElementShadow(box, '::after'),
    };
  }

  expect(layers).toHaveLength(3);
  const [umbra, penumbra, ambient] = layers;

  return { umbra: umbra!, penumbra: penumbra!, ambient: ambient! };
}
