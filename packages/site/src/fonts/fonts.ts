/**
 * The site's fonts as each page's head loads them (`repo:RD-183`): the rules
 * of the committed files at the addresses that the bundler gives them, the
 * files to preload, and the text fonts that the page waits for.
 */
import manifestFile from '../../fonts/fonts.json' with { type: 'json' };
import type { FontFace, FontManifest } from './manifest.ts';

const { icons, faces } = manifestFile as FontManifest;

/** The address of each font file, with a hash of its content in its name. */
const urls = import.meta.glob<string>('../../fonts/*.woff2', {
  query: '?url&no-inline',
  import: 'default',
  eager: true,
});

const urlOf = ({ file }: FontFace) => urls[`../../fonts/${file}`]!;

function renderFace(face: FontFace): string {
  const descriptors = Object.entries({
    'font-family': `"${face.family}"`,
    src: `url(${urlOf(face)}) format("woff2")`,
    ...face.descriptors,
  });

  return `@font-face{${descriptors.map(([name, value]) => `${name}:${value}`).join(';')}}`;
}

const textFaces = faces.filter(({ subset }) => subset !== null);
const iconFaces = faces.filter(({ subset }) => subset === null);
const latinFaces = textFaces.filter(({ subset }) => subset === 'latin');

export const TEXT_FONT_RULES: string = textFaces.map(renderFace).join('');
export const ICON_FONT_RULES: string = iconFaces.map(renderFace).join('');

/** The files that every page draws with. */
export const PRELOADED_FONTS: readonly string[] = [
  ...new Set([...latinFaces, ...iconFaces].map(urlOf)),
];

/** The text fonts that a page waits for, each as a CSS `font` value. */
export const AWAITED_FONTS: readonly string[] = latinFaces.map(
  ({ family, descriptors }) =>
    `${descriptors['font-weight']!} 16px "${family}"`,
);

/** Throws when the pages name an icon that the committed font doesn't hold. */
export function checkIcons(names: readonly string[]): void {
  const missing = names.filter((name) => !icons.includes(name));

  if (missing.length > 0) {
    throw new Error(
      `The icon font doesn't hold ${missing.join(', ')}: run \`just fonts\` in packages/site and commit its diff`,
    );
  }
}
