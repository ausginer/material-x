// Mutates the list item's sheet, runs the rows of #1422 on each mutant and restores the sheet.
// Run from packages/material-x: node ../../.plan/list-item-text-1/probes/mutations.mjs
import { spawnSync } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';

const SHEET = 'src/list/styles/item/main.styles.css';
const TEST = 'tests/list/list-item-lines.browser.test.ts';
const good = await readFile(SHEET, 'utf8');
const before = spawnSync(
  'git',
  ['show', `981d45702:packages/material-x/${SHEET}`],
  { encoding: 'utf8' },
).stdout;
const LINES = 'max-block-size: 1lh;';
const SUPPORT = 'max-block-size: 2lh;';
const CLIP = '  text-overflow: ellipsis;\n}';

const MUTANTS = [
  ['none, the repair', 'chromium', (s) => s],
  ['none, the repair', 'webkit', (s) => s],
  ['the sheet before the repair', 'chromium', () => before],
  ['the sheet before the repair', 'webkit', () => before],
  [
    "the overline's height is the token's length again",
    'chromium',
    (s) =>
      s.replace(LINES, 'max-block-size: var(--_supporting-text-line-height);'),
  ],
  [
    "the supporting text's height is the token's length again",
    'chromium',
    (s) =>
      s.replace(
        SUPPORT,
        'max-block-size: calc(2 * var(--_supporting-text-line-height));',
      ),
  ],
  ['no limit on the overline', 'chromium', (s) => s.replace(LINES, '')],
  [
    'no limit on the supporting text',
    'chromium',
    (s) => s.replace(SUPPORT, ''),
  ],
  ['one line of supporting text', 'chromium', (s) => s.replace(SUPPORT, LINES)],
  [
    "the content's height is fixed",
    'chromium',
    (s) => `${s}\n.content { block-size: 76px; }\n`,
  ],
  [
    'the content is centered again',
    'webkit',
    (s) =>
      s.replace(
        CLIP,
        '  text-overflow: ellipsis;\n  align-content: center;\n}',
      ),
  ],
  [
    'the content is centered again',
    'chromium',
    (s) =>
      s.replace(
        CLIP,
        '  text-overflow: ellipsis;\n  align-content: center;\n}',
      ),
  ],
];

try {
  for (const [name, engine, mutate] of MUTANTS) {
    const sheet = mutate(good);

    if (sheet === good && !name.startsWith('none')) {
      throw new Error(`The mutation changes nothing: ${name}`);
    }

    await writeFile(SHEET, sheet);
    const project = engine === 'chromium' ? 'browser' : `browser/${engine}`;
    const { stdout, stderr } = spawnSync(
      'aube',
      ['exec', 'just', 'test', '--project', project, TEST],
      {
        encoding: 'utf8',
        env: { ...process.env, MX_TEST_ENGINES: engine, NO_COLOR: '1' },
      },
    );
    const lines = `${stdout}\n${stderr}`
      .split('\n')
      .filter((line) => /^ FAIL|^ +Tests /u.test(line))
      .map((line) =>
        line.replace(/^ FAIL .*?test\.ts:\d+ > /u, '  FAIL ').trimEnd(),
      );
    console.log(`${name} (${engine})\n${[...new Set(lines)].join('\n')}\n`);
  }
} finally {
  await writeFile(SHEET, good);
}
