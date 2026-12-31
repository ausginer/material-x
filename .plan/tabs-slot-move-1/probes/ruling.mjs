// The architect's readings for the ruling on #1326's feature proof. From the repository root:
//   node .plan/tabs-slot-move-1/probes/ruling.mjs <output file> <kind>:<engine>...
// A kind is head, or scroll-to, in which the bar scrolls by scrollTo in place of scrollBy.
// The probe and the edit are removed after each run. It waits until the machine has memory for a browser.
import { execFileSync, spawnSync } from 'node:child_process';
import {
  appendFileSync,
  copyFileSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
const P = process.cwd() + '/packages/material-x',
  PROBE = P + '/tests/tabs/zz-ruling-probe.browser.test.ts',
  SCROLL = P + '/src/tabs/hooks/useBarScroll.ts',
  REP = mkdtempSync(tmpdir() + '/tabs-ruling-') + '/report.json';
const [, , out, ...jobs] = process.argv;
const source = readFileSync(SCROLL, 'utf8');
const memory = () =>
  JSON.parse(
    execFileSync('.scripts/coordinator.sh', ['status', 'memory'], {
      encoding: 'utf8',
    }),
  ).memory.anon;
for (const job of jobs) {
  const [kind, engine] = job.split(':');
  while (memory() >= 11000)
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 10000);
  try {
    copyFileSync(import.meta.dirname + '/ruling.browser.test.ts.txt', PROBE);
    if (kind === 'scroll-to') {
      const from = 'bar.scrollBy({ left: shift, behavior })';
      if (source.split(from).length !== 2) throw new Error('not one place');
      writeFileSync(
        SCROLL,
        source.replace(
          from,
          'bar.scrollTo({ left: bar.scrollLeft + shift, behavior })',
        ),
      );
    }
    rmSync(REP, { force: true });
    const r = spawnSync(
      'aube',
      [
        'exec',
        '--',
        'vitest',
        'run',
        '-c',
        'vitest.config.ts',
        PROBE.slice(P.length + 1),
        '--reporter=json',
        '--outputFile=' + REP,
      ],
      {
        cwd: P,
        encoding: 'utf8',
        maxBuffer: 1e9,
        env: { ...process.env, MX_TEST_ENGINES: engine },
      },
    );
    let lines;
    try {
      lines = JSON.parse(readFileSync(REP, 'utf8'))
        .testResults.flatMap((f) => f.assertionResults)
        .map((a) => a.meta?.read ?? 'NO READING ' + a.status + ' ' + a.fullName)
        .sort();
    } catch {
      lines = ['NO REPORT ' + (r.stdout + r.stderr).slice(-3000)];
    }
    appendFileSync(
      out,
      '== ' +
        engine +
        ', ' +
        kind +
        '\n' +
        lines.length +
        ' readings\n' +
        lines.join('\n') +
        '\n\n',
    );
  } finally {
    writeFileSync(SCROLL, source);
    rmSync(PROBE, { force: true });
  }
}
