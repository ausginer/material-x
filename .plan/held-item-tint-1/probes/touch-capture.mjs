// Reads the press wave of an element whose touch a sortable list's drag takes
// over (#1366), in Chromium, whose driver has a touch. It reads the source as it
// is, the base's, and one where the ripple listens for the lost capture and the
// item doesn't end its wave itself. It was written for `97b0c1266`, edits the
// source in place and restores it. From the repository root, on a clean
// `packages/material-x/src`:
// node .plan/held-item-tint-1/probes/touch-capture.mjs
import { execFileSync, spawnSync } from 'node:child_process';
import { copyFile, readFile, rm, writeFile } from 'node:fs/promises';
import { stripVTControlCharacters } from 'node:util';

const BASE = 'b45776b88';
const ROOT = 'packages/material-x';
const SRC = `${ROOT}/src`;
const TEST = 'tests/list/touch-capture.browser.test.ts';
const RIPPLE = `${SRC}/core/animations/ripple/ripple.ts`;
const CORE = `${SRC}/list/ListItemCore.ts`;

const LISTENER = `  host.addEventListener('lostpointercapture', ({ pointerId }: PointerEvent) => {
    if (
      startEvent?.pointerId === pointerId &&
      (state === HOLDING || state === TOUCH_DELAY)
    ) {
      void endAnimation();
    }
  });

  return endPress;`;

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' });

async function replace(path, from, to) {
  const text = await readFile(path, 'utf8');
  if (!text.includes(from)) {
    throw new Error(`${path} doesn't have ${from}`);
  }
  await writeFile(
    path,
    text.replace(from, () => to),
  );
}

const SOURCES = [
  ['the source as it is', () => {}],
  ['the source of the base', () => git('checkout', BASE, '--', SRC)],
  [
    'the ripple listens for the lost capture, and the item ends no wave',
    async () => {
      await replace(RIPPLE, '  return endPress;', LISTENER);
      await replace(CORE, 'onDrag?.();', '');
    },
  ],
];

if (git('status', '--porcelain', SRC)) {
  throw new Error(`${SRC} has changes that aren't committed`);
}

try {
  await copyFile(
    new URL('touch-capture.browser.test.ts.txt', import.meta.url),
    `${ROOT}/${TEST}`,
  );

  for (const [name, change] of SOURCES) {
    await change();
    const { stdout, stderr } = spawnSync(
      'aube',
      ['exec', 'vitest', 'run', '-c', 'vitest.config.ts', TEST],
      {
        cwd: ROOT,
        encoding: 'utf8',
        env: { ...process.env, MX_TEST_ENGINES: 'chromium' },
        maxBuffer: 2 ** 28,
      },
    );
    git('checkout', 'HEAD', '--', SRC);

    const readings = new Set(
      stripVTControlCharacters(stdout + stderr).match(/(?<=READING )\{.*?\}/gu),
    );
    console.log(`\n${name}`);
    for (const reading of readings) {
      const { name: row, ...read } = JSON.parse(reading);
      console.log(`  ${row}`);
      for (const [moment, value] of Object.entries(read)) {
        console.log(`    ${moment}: ${value}`);
      }
    }
  }
} finally {
  git('checkout', 'HEAD', '--', SRC);
  await rm(`${ROOT}/${TEST}`, { force: true });
}
