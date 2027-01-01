// Runs the rows of #1366 and #1372 on the source as it is, on the base's source, and with
// each mechanism of the repair taken out. It edits the source in place and
// restores it. From the repository root, on a clean `packages/material-x/src`:
// node .plan/held-item-tint-1/probes/mutations.mjs
import { execFileSync, spawnSync } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';
import { stripVTControlCharacters } from 'node:util';

const BASE = 'b45776b88';
const BEFORE_1372 = '97b0c1266';
const ROOT = 'packages/material-x';
const SRC = `${ROOT}/src`;
const SPEC = 'tests/list/sortable-list.spec.browser.test.ts';
const BEHAVIOR = 'tests/list/sortable-list.browser.test.ts';

const LIST = `${SRC}/list/styles/sortable/tokens.ts`;
const ITEM = `${SRC}/list/styles/item/interactive-box.styles.css`;
const RIPPLE = `${SRC}/core/animations/ripple/styles/main.styles.css`;
const PRESS = `${SRC}/core/animations/ripple/ripple.ts`;

const MUTATIONS = [
  ['the source as it is'],
  ['the source of the base', BASE],
  ['the source before the repair of #1372', BEFORE_1372],
  [
    'the lifted look in a key move too',
    LIST,
    "':host(:not(:state(command))) ::slotted(",
    "':host ::slotted(",
  ],
  [
    'the layer stays after the drop',
    ITEM,
    'var(--_drag-layer-opacity, 0)',
    'var(--_ripple-opacity)',
  ],
  [
    'the wave is drawn with the layer',
    LIST,
    "  'press-layer.opacity': '0',\n",
    '',
  ],
  [
    'the ripple is drawn in forced colors',
    RIPPLE,
    '@media (forced-colors: active)',
    '@media (width < 0px)',
  ],
  [
    'the ripple ignores the lost capture',
    PRESS,
    "host.addEventListener('lostpointercapture',",
    "host.addEventListener('unknown',",
  ],
  [
    'the loss of the capture after a release ends the press too',
    PRESS,
    '(state === TOUCH_DELAY || state === HOLDING)',
    'state !== INACTIVE',
  ],
  [
    'the loss of the capture during the delay ends nothing',
    PRESS,
    '(state === TOUCH_DELAY || state === HOLDING)',
    'state === HOLDING',
  ],
];

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' });

if (git('status', '--porcelain', SRC)) {
  throw new Error(`${SRC} has changes that aren't committed`);
}

/** The rows that fail, by title, and the run's totals. */
function run(engine, file, ...args) {
  // Not through `just`, which splits a filter of several words.
  const { stdout: output, stderr } = spawnSync(
    'aube',
    ['exec', 'vitest', 'run', '-c', 'vitest.config.ts', file, ...args],
    {
      cwd: ROOT,
      encoding: 'utf8',
      env: { ...process.env, MX_TEST_ENGINES: engine },
      maxBuffer: 2 ** 28,
    },
  );
  const stdout = stripVTControlCharacters(output + stderr);
  const failed = new Set(
    [...stdout.matchAll(/FAIL .*?\.test\.ts.*? > (.*)$/gmu)].map(
      ([, title]) => title,
    ),
  );
  const totals = /^ +Tests +(\d.*)$/mu.exec(stdout)?.[1] ?? 'NO RESULT';
  console.log(`  ${engine}, ${file}: ${totals}`);
  for (const title of failed) {
    console.log(`    ${title}`);
  }
  for (const [error] of stdout.matchAll(/^(?:\w*Error|Caused by): .*$/gmu)) {
    console.log(`    > ${error}`);
  }
}

for (const [name, path, from, to] of MUTATIONS) {
  console.log(`\n${name}`);

  try {
    if (from) {
      const text = await readFile(path, 'utf8');
      if (!text.includes(from)) {
        throw new Error(`${path} doesn't have ${from}`);
      }
      await writeFile(
        path,
        text.replace(from, () => to),
      );
    } else if (path) {
      // A source of a commit has the commit in place of the path.
      git('checkout', path, '--', SRC);
    }

    for (const engine of ['chromium', 'firefox', 'webkit']) {
      run(engine, SPEC, '-t', 'state layer');
    }
    run('chromium', BEHAVIOR, '-t', 'mx-sortable-list touch');
  } finally {
    git('checkout', 'HEAD', '--', SRC);
  }
}
