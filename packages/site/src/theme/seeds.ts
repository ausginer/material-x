/** A seed of the picker (`repo:RD-170` property 1). */
export type Seed = Readonly<{
  id: string;
  name: string;
  /** The seed color, as the board labels it. */
  hex: string;
}>;

/** A variant of the picker, which the color library names a scheme. */
export type Variant = Readonly<{
  id: string;
  label: string;
}>;

/** The four seeds, in order. Green is the default theme's seed. */
export const SEEDS: readonly Seed[] = [
  { id: 'green', name: 'Green', hex: '#63A002' },
  { id: 'blue', name: 'Blue', hex: '#2F6BFF' },
  { id: 'coral', name: 'Coral', hex: '#F0553C' },
  { id: 'violet', name: 'Violet', hex: '#8A4DFF' },
];

export const VARIANTS: readonly Variant[] = [
  { id: 'tonal-spot', label: 'Tonal spot' },
  { id: 'vibrant', label: 'Vibrant' },
  { id: 'expressive', label: 'Expressive' },
];

/**
 * The starting selection, which reproduces the default theme: Green under
 * _Tonal spot_ and the 2021 color specification gives the export's light
 * and dark schemes role by role (`repo:RD-170` property 3).
 */
export const STARTING_SEED = 'green';
export const STARTING_VARIANT = 'tonal-spot';

/** The `localStorage` key of the picked theme. */
export const THEME_KEY = 'mx-site-theme';

/** The id of the style element that holds the picked theme's colors. */
export const PICKED_THEME_ID = 'picked-theme';

/** The key of a project's scheme in the generated schemes. */
export function schemeKey(
  project: string,
  seed: string,
  variant: string,
): string {
  return `${project}/${seed}/${variant}`;
}
