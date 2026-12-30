/** A project of the site, whose pages and parts have its colors. */
export type Project = Readonly<{
  /** Its directory under `packages/`, and the value of `data-project`. */
  id: string;
  name: string;
  /** The turn of the picked seed's HCT hue, in degrees. */
  hueOffset: number;
  /** Its shape, by its name in material-x's shape library. */
  shape: string;
  swatch: Readonly<{
    /**
     * The side of the shape's box, in px. The swatches are 56px apart, and a
     * shape reaches past its box as it turns, by up to a fifth of the side for
     * `cookie-4-sided`. The line around the shape adds 3px to the side.
     */
    size: number;
    /** A turn that keeps the form of the shape's outline, in degrees. */
    turn: number;
  }>;
}>;

/**
 * The projects, with Material X first: its colors are also those of a page
 * without a project (`repo:RD-277`).
 */
export const PROJECTS: readonly Project[] = [
  {
    id: 'material-x',
    name: 'Material X',
    hueOffset: 0,
    shape: 'cookie-9-sided',
    swatch: { size: 44, turn: 40 },
  },
  {
    id: 'box-quad',
    name: 'box-quad',
    hueOffset: 120,
    shape: 'square',
    swatch: { size: 40, turn: 90 },
  },
  {
    id: 'drag',
    name: 'drag',
    hueOffset: 200,
    shape: 'cookie-4-sided',
    swatch: { size: 40, turn: 90 },
  },
  {
    id: 'core',
    name: 'core',
    hueOffset: 280,
    shape: 'circle',
    swatch: { size: 44, turn: 40 },
  },
];

/** The project whose seeds are the picker's own. */
export const MATERIAL_X: Project = PROJECTS[0]!;
