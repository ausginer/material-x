/**
 * The ydinjs logo's shapes (`repo:RD-192`). The layout draws the logo in the
 * top app bar from them, and `icon.svg.ts` draws the site's icon.
 */

type Square = Readonly<{
  /** Where the square starts on each axis, in the mark's box of 100 units. */
  inset: number;
  side: number;
  /** The corners' radius. */
  radius: number;
  strokeWidth: number;
  /** The turn about the box's center, in degrees. */
  angle: number;
}>;

/**
 * The mark's five rounded squares, from the largest, centered in a box of 100
 * units, as the owner's `logo.min.svg` draws them.
 */
export const MARK_SQUARES: readonly Square[] = [
  { inset: 11.99, side: 76.02, radius: 18.25, strokeWidth: 5.6, angle: 45 },
  { inset: 19.84, side: 60.31, radius: 14.48, strokeWidth: 4.7, angle: 56 },
  { inset: 26.3, side: 47.41, radius: 11.38, strokeWidth: 3.95, angle: 67 },
  { inset: 31.58, side: 36.83, radius: 8.84, strokeWidth: 3.32, angle: 78 },
  { inset: 35.9, side: 28.2, radius: 6.77, strokeWidth: 2.79, angle: 89 },
];

/** The radius of the dot at the mark's center. */
export const MARK_DOT_RADIUS = 7.61;

/** The font size, in units, at which the name's outlines are drawn. */
const NAME_FONT_SIZE = 88;

/**
 * The name's box: the line box of a line height equal to the font size, as the
 * brand book sets the name. Its top is above the baseline by Roboto Flex's
 * ascent less half of what its ascent and descent, 1900 and 500 of 2048 units,
 * add to the font size. A glyph can reach past it, as the `y` does.
 */
export const NAME_BOX: Readonly<{
  top: number;
  height: number;
  width: number;
}> = {
  top: (-NAME_FONT_SIZE * (1900 - (1900 + 500 - 2048) / 2)) / 2048,
  height: NAME_FONT_SIZE,
  /** The advances of the six letters, with the tracking of each. */
  width: 220.93,
};

/**
 * The name's outlines, with the baseline at 0, drawn from Roboto Flex at width
 * 112, optical size 72 and a tracking of −0.02em: _ydin_ at weight 680 and _js_
 * at weight 380, without the font's kerning.
 */
export const NAME_OUTLINES = {
  ydin: 'M0.77 17.66Q2.58 18.18 4.43 18.43Q6.27 18.69 9.11 18.69Q15.9 18.69 20.47 15.08Q25.05 11.47 29.13 1.98L47.09 -40.3L34.59 -40.3L25.05 -17.36Q24.66 -15.98 24.32 -15.06Q23.98 -14.14 23.72 -13.15L23.55 -13.15Q23.25 -14.14 22.97 -15.06Q22.69 -15.98 22.09 -17.27L12.98 -40.3L-0.3 -40.3L17.06 -0.04L17.14 0.04Q15.3 4.98 12.91 7.13Q10.53 9.28 7.13 9.24Q5.63 9.24 4.02 9.02Q2.41 8.81 0.82 8.51ZM47 -19.59Q47 -10.44 52.01 -4.75Q57.02 0.95 65.61 0.95Q70.68 0.95 74.22 -0.95Q77.77 -2.84 79.66 -5.63L79.7 -5.63L79.79 0L93.07 0L93.07 -63.08L79.62 -63.08L79.62 -35.49Q77.81 -37.94 74.27 -39.6Q70.72 -41.25 65.61 -41.25Q57.19 -41.25 52.1 -35.54Q47 -29.82 47 -20.84ZM61.01 -19.59L61.01 -20.71Q61.01 -25.52 63.25 -28.6Q65.48 -31.67 70.29 -31.67Q73.64 -31.67 75.99 -30.14Q78.33 -28.62 79.36 -26.55L79.36 -13.96Q78.41 -11.86 76.09 -10.23Q73.77 -8.59 70.29 -8.59Q65.57 -8.59 63.29 -11.6Q61.01 -14.61 61.01 -19.59ZM100.28 0L114.29 0L114.29 -40.3L100.28 -40.3ZM99.42 -54.1Q99.42 -51.09 101.4 -48.96Q103.37 -46.84 107.2 -46.84Q110.98 -46.84 113.02 -48.96Q115.06 -51.09 115.06 -54.1Q115.06 -57.15 113.04 -59.21Q111.02 -61.27 107.24 -61.27Q103.5 -61.27 101.46 -59.21Q99.42 -57.15 99.42 -54.1ZM121.49 0L135.28 0L135.28 -25.44Q136.44 -27.93 138.76 -29.5Q141.09 -31.07 143.96 -31.07Q147.19 -31.07 148.88 -29.33Q150.58 -27.59 150.58 -23.76L150.58 0L164.42 0L164.42 -25.91Q164.42 -33.99 160.38 -37.73Q156.34 -41.46 149.59 -41.46Q144.26 -41.46 140.57 -39.47Q136.87 -37.47 135.2 -34.46L135.11 -34.46L135.07 -40.3L121.49 -40.3Z',
  js: 'M161.02 17.66Q161.93 18.05 163.52 18.39Q165.11 18.73 166.74 18.73Q171.9 18.73 174.75 15.15Q177.61 11.56 177.61 3.7L177.61 -40.26L172.71 -40.26L172.71 4.86Q172.71 10.18 170.89 12.25Q169.06 14.31 166.01 14.31Q164.63 14.31 163.22 13.99Q161.8 13.66 161.02 13.32ZM171.81 -55.04Q171.81 -53.58 172.67 -52.55Q173.53 -51.52 175.2 -51.52Q176.88 -51.52 177.72 -52.55Q178.56 -53.58 178.56 -55.04Q178.56 -56.46 177.74 -57.43Q176.92 -58.39 175.2 -58.39Q173.53 -58.39 172.67 -57.43Q171.81 -56.46 171.81 -55.04ZM185.79 -12.63L185.79 -11.56Q185.79 -5.59 190.05 -2.28Q194.3 1.03 202.59 1.03Q210.84 1.03 214.99 -2.34Q219.14 -5.71 219.14 -11.21Q219.14 -16.16 215.53 -18.8Q211.92 -21.44 204.1 -23.07Q196.66 -24.66 194.26 -26.25Q191.85 -27.84 191.85 -30.64Q191.85 -33.73 194.49 -35.3Q197.14 -36.87 202.34 -36.87Q207.49 -36.87 210.33 -35.17Q213.16 -33.47 213.16 -29.35L213.16 -28.4L218.06 -28.4L218.06 -29.48Q218.06 -35.23 213.79 -38.24Q209.51 -41.25 202.42 -41.29Q195.29 -41.29 191.08 -38.41Q186.87 -35.54 186.87 -30.51Q186.87 -25.57 190.37 -23.05Q193.87 -20.54 201.56 -18.86Q209.21 -17.27 211.75 -15.68Q214.28 -14.09 214.28 -10.66Q214.28 -7.05 211.21 -5.2Q208.14 -3.35 202.51 -3.35Q197.01 -3.35 193.85 -5.33Q190.69 -7.3 190.69 -11.69L190.69 -12.63Z',
} as const;
