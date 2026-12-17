/** The committed font files and their rules, which the `fonts` recipe writes. */

/** One `@font-face` rule, for a file of `packages/site/fonts`. */
export type FontFace = Readonly<{
  family: string;
  /** Google's name of its character set, or `null` for the icon font. */
  subset: string | null;
  file: string;
  /** The rule's other descriptors, by their names. */
  descriptors: Readonly<Record<string, string>>;
}>;

/** `fonts.json`. */
export type FontManifest = Readonly<{
  /** The icons that the icon font holds, sorted. */
  icons: readonly string[];
  faces: readonly FontFace[];
}>;

export const FONTS_DIR = 'fonts';
export const MANIFEST_FILE = 'fonts.json';
