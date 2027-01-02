// Reads what ends the press wave of a touch whose capture the page moves or
// releases: `lostpointercapture`, as at 1407736ba, or `pointerleave`. It edits the
// source in place and restores it. From the repository root, on a clean
// `packages/material-x`: node .plan/held-item-tint-1/probes/take-over.mjs
import { execFileSync, spawnSync } from 'node:child_process';
import { readFile, rm, writeFile } from 'node:fs/promises';
import { stripVTControlCharacters } from 'node:util';

const ROOT = 'packages/material-x';
const PRESS = `${ROOT}/src/core/animations/ripple/ripple.ts`;
const HERE = '.plan/held-item-tint-1/probes';
const MATRIX =
  '.plan/reviews/held-item-tint-1/probes/press-matrix.browser.test.ts.txt';
const LOST = "host.addEventListener('lostpointercapture',";
const LEAVE = "host.addEventListener('pointerleave',";

if (
  execFileSync('git', ['status', '--porcelain', ROOT], { encoding: 'utf8' })
) {
  throw new Error(`${ROOT} has changes that aren't committed`);
}

function vitest(engine, ...args) {
  const { stdout, stderr } = spawnSync(
    'aube',
    ['exec', 'vitest', 'run', '-c', 'vitest.config.ts', ...args],
    {
      cwd: ROOT,
      encoding: 'utf8',
      env: { ...process.env, MX_TEST_ENGINES: engine },
      maxBuffer: 2 ** 28,
    },
  );
  return stripVTControlCharacters(stdout + stderr);
}

/** Runs a probe, and groups the tags that gave the same reading. */
async function probe(engine, from) {
  const path = `${ROOT}/tests/list/take-over-probe.browser.test.ts`;
  // The review's matrix is read for a touch alone: another press has no such state.
  const text = await readFile(from, 'utf8');
  await writeFile(
    path,
    text.replace('const ONLY = /./u;', 'const ONLY = /touch/u;'),
  );
  try {
    const groups = new Map();
    const output = vitest(engine, 'tests/list/take-over-probe.browser.test.ts');
    for (const [, json] of output.matchAll(/^\+ READING (\{.*\}) END$/gmu)) {
      const { tag, name, waves, left, log } = JSON.parse(json);
      const key = `${name}\n  ${waves} waves, ${left} animations left: ${log}`;
      groups.set(key, (groups.get(key) ?? new Set()).add(tag));
    }
    const errors = [
      ...output.matchAll(/^\w*Error: (?!expected 'READING).*$/gmu),
    ];
    for (const [error] of errors) console.log(error);
    if (!groups.size) console.log('NO RESULT', output.slice(-3000));
    for (const [key, tags] of [...groups].sort(([a], [b]) =>
      a < b ? -1 : 1,
    )) {
      console.log(`${key}\n  ${[...tags].join(' ')}`);
    }
  } finally {
    await rm(path, { force: true });
  }
}

const source = await readFile(PRESS, 'utf8');
if (!source.includes(LOST)) throw new Error(`${PRESS} doesn't have ${LOST}`);
try {
  for (const [name, listener] of [
    ['lostpointercapture', LOST],
    ['pointerleave', LEAVE],
  ]) {
    await writeFile(
      PRESS,
      source.replace(LOST, () => listener),
    );
    console.log(
      `\n=== The wave ends at ${name}: Chromium, take-over.browser.test.ts.txt ===`,
    );
    await probe('chromium', `${HERE}/take-over.browser.test.ts.txt`);
  }
  for (const engine of ['chromium', 'firefox', 'webkit']) {
    console.log(
      `\n=== The wave ends at pointerleave: ${engine}, the review's press-matrix.browser.test.ts.txt ===`,
    );
    await probe(engine, MATRIX);
  }
  console.log('\n=== The wave ends at pointerleave: the tests ===');
  for (const [engine, ...args] of [
    [
      'chromium',
      'tests/list',
      'tests/core/animations',
      'tests/button',
      'tests/switch',
      'tests/press-target',
      'tests/reduced-motion',
    ],
    ['firefox', 'tests/core/animations', 'tests/list/list-item-press'],
    ['webkit', 'tests/core/animations', 'tests/list/list-item-press'],
  ]) {
    const output = vitest(engine, ...args);
    console.log(
      `${engine}, ${args.join(' ')}: ${/^ +Tests +(\S.*)$/mu.exec(output)?.[1] ?? 'NO RESULT'}`,
    );
    for (const title of new Set(
      [...output.matchAll(/FAIL .*?\.test\.ts.*? > (.*)$/gmu)].map(
        ([, t]) => t,
      ),
    ))
      console.log(`  ${title}`);
  }
} finally {
  await writeFile(PRESS, source);
}
