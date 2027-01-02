/*
 * Puts one mutation into the built site, `dist` and the build with the project
 * pages, from a copy of both that it restores first. Each edit has to find its
 * text exactly once.
 *
 * node .plan/reviews/site-own-elements-1/probes/mutate.ts <copy> <mutation | none>
 */
import { copyFile, readdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

type Edit = readonly [file: RegExp, from: RegExp, to: string];

const SITE = resolve(import.meta.dirname, '../../../../packages/site');
const [copy, name] = process.argv.slice(2);
const BUILDS = [
  [resolve(copy!, 'dist'), resolve(SITE, 'dist')],
  [
    resolve(copy!, 'fixture-dist/projects'),
    resolve(SITE, 'tests/fixture/dist/projects'),
  ],
] as const;

const CONTROLS = /^_astro\/controls\.[\w-]+\.js$/u;
const PICKER = /^_astro\/picker\.[\w-]+\.js$/u;
const CHROME = /^_astro\/Page\.astro_astro_type_script[\w.-]+\.js$/u;
const HOME = /^_astro\/index\.astro_astro_type_script[\w.-]+\.js$/u;
const HOME_CSS = /^_astro\/index\.[\w-]+\.css$/u;
const HOME_HTML = /^material-x\/index\.html$/u;
const withoutShape = (shape: string): readonly Edit[] => [
  [PICKER, new RegExp(`--md-shape-${shape}:`, 'u'), `--md-no-${shape}:`],
];

const MUTATIONS: Readonly<Record<string, readonly Edit[]>> = {
  none: [],
  'shape-circle': withoutShape('circle'),
  'shape-cookie-4-sided': withoutShape('cookie-4-sided'),
  'shape-cookie-9-sided': withoutShape('cookie-9-sided'),
  'shape-square': withoutShape('square'),
  // The chrome's entry imports the module of the element.
  'defined-by-chrome': [[CHROME, /^/u, 'import"./CONTROLS";']],
  // The element writes its content anew as it upgrades.
  'content-anew': [
    [
      CONTROLS,
      /super\(\),this\.#e=p\(this\)/u,
      'super(),this.#e=p(this),this.innerHTML=this.innerHTML',
    ],
  ],
  'one-radio-name': [[HOME_HTML, /name="bar-seed"/gu, 'name="seed"']],
  'no-note': [[CONTROLS, /\.states\.add\(`keyed`\)/u, '.states.has(`keyed`)']],
  'note-kept-at-focus': [[CONTROLS, /focus\(e\)\{this\.#e\(\),/u, 'focus(e){']],
  'note-removed-after-focus': [
    [
      CONTROLS,
      /this\.#e\(\),this\.#t\.focus\(e\)/u,
      'this.#t.focus(e),this.#e()',
    ],
  ],
  'note-kept-at-press': [[CONTROLS, /`pointerdown`/u, '`nothing`']],
  // The popover's opening gives the group no focus.
  'no-focus': [[CONTROLS, /,this\.#t\.focus\(e\)/u, '']],
  // A swatch's `change` isn't heard.
  'no-change': [
    [
      CONTROLS,
      /n\.addEventListener\(`change`/u,
      'n.addEventListener(`nothing`',
    ],
  ],
  // The group doesn't show the selection.
  'value-not-set': [[CONTROLS, /n\.value=v\.value\.seed,/u, 'v.value.seed,']],
  'source-not-shown': [
    [CONTROLS, /o&&\(o\.textContent=n\.source\)/u, 'o&&n.source'],
  ],
  // Home's entry doesn't take the seed that was pressed before it ran.
  'early-pick-not-read': [
    [
      HOME,
      /querySelector\(`site-seeds`\)/u,
      'querySelector(`site-seeds`)&&{value:document.documentElement.dataset.seed??`green`}',
    ],
  ],
  // The bar's rule names the class that the group had.
  'rule-with-class': [[HOME_CSS, /\.recolor site-seeds/u, '.recolor .seeds']],
  // The element writes the snapshot's marker of a state as it upgrades.
  'marker-at-upgrade': [
    [
      CONTROLS,
      /super\(\),this\.#e=p\(this\)/u,
      'super(),this.#e=p(this),this.setAttribute(`data-snapshot-state`,`keyed`)',
    ],
  ],
  // The upgrade moves the swatches.
  'box-at-upgrade': [
    [
      CONTROLS,
      /super\(\),this\.#e=p\(this\)/u,
      'super(),this.#e=p(this),i(this).states.add(`wide`)',
    ],
    [
      HOME_CSS,
      /site-seeds\{gap:8px/u,
      'site-seeds:state(wide){padding-inline-start:9px}site-seeds{gap:8px',
    ],
  ],
};

const edits = MUTATIONS[name!];

if (!edits) {
  throw new Error(`no mutation ${name}: ${Object.keys(MUTATIONS).join(' ')}`);
}

let made = 0;

for (const [from, to] of BUILDS) {
  const files = [
    'material-x/index.html',
    ...(await readdir(resolve(from, '_astro')))
      .filter((file) => /\.(?:js|css)$/u.test(file))
      .map((file) => `_astro/${file}`),
  ];
  await Promise.all(
    files.map((file) => copyFile(resolve(from, file), resolve(to, file))),
  );
  const controls = files.find((file) => CONTROLS.test(file))!;

  for (const [file, text, replacement] of edits) {
    let found = 0;

    for (const candidate of files.filter((path) => file.test(path))) {
      const before = await readFile(resolve(to, candidate), 'utf8');
      const count = [...before.matchAll(new RegExp(text.source, 'gu'))].length;

      if (count === 0) {
        continue;
      }

      if (count > 1 && !text.global) {
        throw new Error(`${name}: ${count} places in ${candidate}`);
      }

      found += 1;
      await writeFile(
        resolve(to, candidate),
        before.replace(text, () =>
          replacement.replace('CONTROLS', controls.replace('_astro/', '')),
        ),
      );
    }

    if (found !== 1) {
      throw new Error(`${name}: ${text.source} is in ${found} files of ${to}`);
    }

    made += 1;
  }
}

console.log(`${name}: ${made} edits`);
