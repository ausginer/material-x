// The rows of #1173 with the repair, and with each mutation of it: node .plan/tabs-scroll-2/probes/mutate.mjs
// <output directory>, from the repository's root. Each mutation edits a source, runs the rows in
// Chromium and WebKit, prints the rows that fail and restores the source. A run starts once the
// container has under 14 GB in use.
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { setTimeout } from 'node:timers/promises';

const UTILS = 'packages/material-x/src/tabs/utils.ts';
const CORE = 'packages/material-x/src/tabs/TabCore.ts';
const RUNS = [
  ['the repair'],
  [
    'no item reads the bar, as before the repair',
    CORE,
    '  keepPrerenderedBar(host);\n\n',
    '',
  ],
  [
    'the container reads only its own bar',
    UTILS,
    'keptPositions.get(host) ?? ',
    '',
  ],
  [
    'the bar that waits for its container is not put back',
    UTILS,
    'if (scrollLeft !== 0 && ',
    'if (!bar && ',
  ],
  [
    'a bar that has not moved is written to as well',
    UTILS,
    ' && bar.scrollLeft !== scrollLeft',
    '',
  ],
  [
    'the kept position outlives its task',
    UTILS,
    '    keptPositions.delete(container);\n',
    '',
  ],
  [
    'the slot of another element is not followed',
    UTILS,
    '  while (slot?.assignedSlot) {\n    slot = slot.assignedSlot;\n  }\n',
    '',
  ],
];
const words = process.argv.slice(3);

for (const [index, [name, path, from, to]] of RUNS.entries()) {
  if (words.length > 0 && !words.includes(String(index))) continue;

  for (;;) {
    const { stdout } = spawnSync(
      '.scripts/coordinator.sh',
      ['status', 'memory'],
      { encoding: 'utf8' },
    );
    if (JSON.parse(stdout).memory.anon < 14_000) break;
    await setTimeout(10_000);
  }

  const source = path && readFileSync(path, 'utf8');

  if (path) {
    if (source.split(from).length !== 2)
      throw new Error('not one place: ' + name);
    writeFileSync(
      path,
      source.replace(from, () => to),
    );
  }

  try {
    const run = spawnSync(
      'aube',
      [
        'exec',
        '--',
        'vitest',
        'run',
        '-c',
        'vitest.config.ts',
        'tests/rows/snapshot-fixture.node.test.ts',
        '-t',
        '#1173',
      ],
      {
        cwd: 'packages/site',
        encoding: 'utf8',
        maxBuffer: 1e9,
        env: { ...process.env, MX_TEST_ENGINES: 'chromium,webkit' },
      },
    );
    const output = run.stdout + run.stderr;
    writeFileSync(resolve(process.argv[2], index + '.txt'), output);
    const failed = new Set(
      output
        .split('\n')
        .filter((line) => /^\s*FAIL /u.test(line))
        .map((line) => line.trim()),
    );
    console.log(
      '== ' +
        name +
        ': ' +
        failed.size +
        ' fail;' +
        (/ Tests .*/u.exec(output)?.[0] ?? ' no result') +
        (/ Duration .*/u.exec(output)?.[0].slice(0, 20) ?? ''),
    );
    for (const row of failed) console.log('  ' + row);
  } finally {
    if (path) writeFileSync(path, source);
  }
}
