/**
 * Checks that the site and the documentation that it shows are in American
 * English (`repo:RD-243`). It reads the tracked files of `packages/site` and
 * their names, without the fonts and their licenses; the MDX pages and the
 * stories of every package; the sources of core and box-quad, whose JSDoc is
 * the API reference; and material-x's custom elements manifest, whose
 * descriptions Storybook shows. Git doesn't track the manifest, so
 * `build:cem` writes it first. A word in it is corrected in the element's JSDoc.
 *
 * `node .scripts/checks/american-spelling.ts [<root>]` prints each British
 * word with its file, its line and the American form, and exits non-zero when
 * there is one. The root `lint` recipe runs it. It knows only the words that
 * `SPELLINGS` covers, so a missed word is added there.
 */
import { execFile } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

export type Refusal = Readonly<{
  /** The file's path, relative to the root. */
  path: string;
  /** The word's line, or null for a word of the path itself. */
  line: number | null;
  word: string;
  american: string;
}>;

/** Git's patterns for the tracked files that the check reads. */
const SOURCES = [
  'packages/site',
  'packages/*.mdx',
  'packages/*.stories.*',
  'packages/core/src',
  'packages/box-quad/src',
  ':!packages/site/fonts',
  ':!packages/*/.plan/*',
];

const MANIFEST = 'packages/material-x/custom-elements.json';

/**
 * British forms in lower case, each with its American replacement. A form
 * matches anywhere in a word, as in _recoloured_ and _unlabelled_.
 */
const SPELLINGS: ReadonlyArray<readonly [british: RegExp, american: string]> = [
  [/(behavi|col|fav|flav|hon|neighb)our/u, '$1or'],
  [/centred/u, 'centered'],
  [/centring/u, 'centering'],
  [/centre/u, 'center'],
  [/metre/u, 'meter'],
  [
    /(cancel|channel|label|level|model|signal|total|travel)l(?=able|ed|er|ing)/u,
    '$1',
  ],
  [
    /(custom|emphas|final|general|initial|local|material|maxim|minim|normal|optim|organ|priorit|recogn|serial|special|stabil|standard|summar|synchron|util|visual)is(?=able|ation|e|ing)/u,
    '$1iz',
  ],
  // The plural of _analysis_ is _analyses_ in both.
  [/analys(?=ed|e$|ing)/u, 'analyz'],
  [/artefact/u, 'artifact'],
  [/catalogue/u, 'catalog'],
  [/defence/u, 'defense'],
  [/fulfil(?!l)/u, 'fulfill'],
  [/grey/u, 'gray'],
  [/judgement/u, 'judgment'],
  [/licence/u, 'license'],
  [/whilst/u, 'while'],
];

/**
 * What isn't a word of ours: an escape sequence, whose letter would join the
 * word after it; `aria-labelledby` and the DOM's names that are made from it;
 * and Material's token `md.ref.palette.grey-variant0`.
 */
const IGNORED = /\\.|labelledby|grey-variant/giu;

/** A word of a text or of an identifier, such as _seed_ and _Color_ of `seedColor`. */
const WORD = /[A-Z]+(?![a-z])|[A-Z]?[a-z]+/gu;

/** The tracked files of the sources, relative to the root. */
async function listSources(root: string): Promise<readonly string[]> {
  const output = await new Promise<string>((resolve, reject) => {
    execFile(
      'git',
      ['ls-files', '-z', '--', ...SOURCES],
      { cwd: root },
      (error, stdout) => {
        if (error) {
          reject(new Error('git ls-files failed', { cause: error }));
        } else {
          resolve(stdout);
        }
      },
    );
  });

  return output.split('\0').filter((path) => path !== '');
}

/** Each British word of `text`, with its American form in lower case. */
function findBritishWords(
  text: string,
): ReadonlyArray<Pick<Refusal, 'word' | 'american'>> {
  return (text.replaceAll(IGNORED, ' ').match(WORD) ?? []).flatMap((word) => {
    const lowerCase = word.toLowerCase();
    const american = SPELLINGS.reduce(
      (result, [british, replacement]) => result.replace(british, replacement),
      lowerCase,
    );
    return american === lowerCase ? [] : [{ word, american }];
  });
}

/** The British words of the root's site and of the documentation that it shows. */
export async function checkAmericanSpelling(
  root: string,
): Promise<readonly Refusal[]> {
  const refusals = await Promise.all(
    [...(await listSources(root)), MANIFEST].map(async (path) => [
      ...findBritishWords(path).map((found) => ({
        path,
        line: null,
        ...found,
      })),
      ...(await readFile(join(root, path), 'utf8'))
        .split('\n')
        .flatMap((text, index) =>
          findBritishWords(text).map((found) => ({
            path,
            line: index + 1,
            ...found,
          })),
        ),
    ]),
  );

  return refusals.flat();
}

if (import.meta.main) {
  const root =
    process.argv[2] ?? fileURLToPath(new URL('../../', import.meta.url));
  const refusals = await checkAmericanSpelling(root);

  for (const { path, line, word, american } of refusals) {
    console.error(
      `${line === null ? path : `${path}:${line}`}: ${word} is British; the American form is ${american}`,
    );
  }

  if (refusals.length > 0) {
    process.exitCode = 1;
  }
}
