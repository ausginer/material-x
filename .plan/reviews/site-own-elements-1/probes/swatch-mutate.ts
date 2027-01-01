/*
 * Writes one mutation of the swatch into copies of two builds of the site: the
 * suite's `dist`, and its build with the project pages. Each edit has to find
 * its text.
 *
 * node .plan/reviews/site-own-elements-1/probes/swatch-mutate.ts <copy of dist> <copy of projects> <mutation>
 */
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

type Edit = readonly [
  file: RegExp,
  from: RegExp,
  to: string,
  inDistAlone?: boolean,
];

const PICKER = /^_astro\/picker\.[\w-]+\.js$/u;
const HOME_CSS = /^_astro\/index\.[\w-]+\.css$/u;
const HOME_HTML = /^material-x\/index\.html$/u;
const HTML = /\.html$/u;
const withoutShape = (shape: string): readonly Edit[] => [
  [PICKER, new RegExp(`--md-shape-${shape}:`, 'gu'), `--md-no-${shape}:`],
];
const MUTATIONS: Readonly<Record<string, readonly Edit[]>> = {
  'shape-circle': withoutShape('circle'),
  'shape-cookie-4-sided': withoutShape('cookie-4-sided'),
  'shape-cookie-9-sided': withoutShape('cookie-9-sided'),
  'shape-square': withoutShape('square'),
  // Home's entry puts copies in the place of the bar's radios.
  'radios-replaced': [
    [
      /^_astro\/index\.astro_astro_type_script[\w.-]+\.js$/u,
      /var a=document\.querySelector\(`\.recolor`\)/gu,
      'for(const r of document.querySelectorAll(`.recolor .seeds input`)){const c=r.cloneNode(true);c.checked=r.checked;r.replaceWith(c)}var a=document.querySelector(`.recolor`)',
      true,
    ],
  ],
  // The picker's module doesn't bring the swatch's sheet.
  'picker-without-sheet': [[PICKER, /\.swatch\b/gu, '.swotch']],
  // Home doesn't have the swatch's sheet.
  'home-without-sheet': [[HOME_CSS, /\.swatch\b/gu, '.swotch']],
  // The swatch doesn't give its color.
  'no-color': [[HTML, /--swatch-color:/gu, '--swotch-color:']],
  // The radios don't keep out the browser's restored state.
  'no-autocomplete': [[HOME_HTML, / autocomplete="off"/gu, '', true]],
  // The page's attributes don't reach the radio.
  'no-data-color': [[HTML, / data-color="/gu, ' data-colour="']],
};
const [dist, projects, name] = process.argv.slice(2);
const edits = MUTATIONS[name!];

if (!edits) {
  throw new Error(`no mutation ${name}: ${Object.keys(MUTATIONS).join(' ')}`);
}

for (const root of [dist!, projects!]) {
  const files = (await readdir(root, { recursive: true })).sort();

  for (const [file, from, to, inDistAlone] of edits) {
    if (inDistAlone && root !== dist) {
      continue;
    }

    let places = 0;
    let changed = 0;

    for (const path of files.filter((candidate) => file.test(candidate))) {
      const text = await readFile(resolve(root, path), 'utf8');
      const count = [...text.matchAll(from)].length;

      if (count > 0) {
        await writeFile(
          resolve(root, path),
          text.replace(from, () => to),
        );
        places += count;
        changed += 1;
      }
    }

    if (places === 0) {
      throw new Error(`${name}: ${from.source} isn't in ${root}`);
    }

    console.log(`${name}: ${places} places in ${changed} files of ${root}`);
  }
}
