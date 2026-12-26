/** The part of `subset-font` that the `fonts` recipe uses. */
declare module 'subset-font' {
  export type SubsetOptions = Readonly<{
    targetFormat: 'woff2';
    /** Keeps every character and glyph. The text is then `undefined`. */
    keepAllGlyphs: true;
    /** The value to pin each axis to. An axis that the font lacks rejects. */
    variationAxes: Readonly<Record<string, number>>;
  }>;

  export default function subsetFont(
    font: Buffer,
    text: undefined,
    options: SubsetOptions,
  ): Promise<Buffer>;
}
