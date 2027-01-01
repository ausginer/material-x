// Runs the rows of #1392 and #1372 on a touch on the source as it is, on the
// source before the repair, and with each mechanism of the repair taken out. It
// edits the source in place and restores it. From the repository root, on a clean
// `packages/material-x/src`: node .plan/touch-wave-end-1/probes/mutations.mjs
import { execFileSync, spawnSync } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';
import { stripVTControlCharacters } from 'node:util';

const BASE = 'e171d4d44';
const ROOT = 'packages/material-x';
const PRESS = `${ROOT}/src/core/animations/ripple/ripple.ts`;

const MUTATIONS = [
  ['the source as it is'],
  ['the source before the repair', BASE],
  [
    "the touch's own click starts a wave",
    'state === TOUCH_RELEASED && event.detail > 0',
    'event.detail < 0',
  ],
  [
    "a key's or a script's click counts as the touch's",
    'state === TOUCH_RELEASED && event.detail > 0',
    'state === TOUCH_RELEASED',
  ],
  [
    "the pointer's type tells the touch's click",
    'state === TOUCH_RELEASED && event.detail > 0',
    "state === TOUCH_RELEASED && event.pointerType === 'touch'",
  ],
  [
    "every click with a detail counts as the touch's",
    'event.detail > 0) {\n      state = INACTIVE;',
    'event.detail > 0) {',
  ],
  [
    'a tap shorter than the delay starts no wave',
    'if (state === TOUCH_DELAY) {\n      startAnimation();',
    'if (state === TOUCH_DELAY) {',
  ],
  [
    'the press ends at no pointerleave',
    "addEventListener('pointerleave'",
    "addEventListener('unknown'",
  ],
  [
    "another pointer's leave ends the press too",
    'startEvent?.pointerId === pointerId && state',
    'pointerId !== undefined && state',
  ],
];

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' });

if (git('status', '--porcelain', `${ROOT}/src`)) {
  throw new Error(`${ROOT}/src has changes that aren't committed`);
}

for (const [name, from, to] of MUTATIONS) {
  console.log(`\n${name}`);
  try {
    if (to !== undefined) {
      const text = await readFile(PRESS, 'utf8');
      if (text.split(from).length !== 2) {
        throw new Error(`${PRESS} doesn't have ${from} once`);
      }
      await writeFile(
        PRESS,
        text.replace(from, () => to),
      );
    } else if (from) {
      git('checkout', from, '--', PRESS);
    }

    // Not through `just`, which splits a filter of several words.
    const { stdout, stderr } = spawnSync(
      'aube',
      [
        ...['exec', 'vitest', 'run', '-c', 'vitest.config.ts'],
        'tests/core/animations/ripple.browser.test.ts',
        'tests/list/sortable-list.browser.test.ts',
        ...['-t', 'useRipple|touch|tapped'],
      ],
      {
        cwd: ROOT,
        encoding: 'utf8',
        env: { ...process.env, MX_TEST_ENGINES: 'chromium' },
        maxBuffer: 2 ** 28,
      },
    );
    const output = stripVTControlCharacters(stdout + stderr);
    console.log(`  ${/^ +Tests +(\S.*)$/mu.exec(output)?.[1] ?? 'NO RESULT'}`);
    for (const title of new Set(
      [...output.matchAll(/FAIL .*?\.test\.ts.*? > (.*)$/gmu)].map(
        ([, title]) => title,
      ),
    )) {
      console.log(`    ${title}`);
    }
  } finally {
    git('checkout', 'HEAD', '--', PRESS);
  }
}
