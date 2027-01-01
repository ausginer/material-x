// Runs the mutations of hold-mutations.json, each in one engine with the rows that it names, and restores the source after each.
// It changes the source in place, so nothing that reads or builds material-x may run beside it: the site's suite rebuilds the package.
//   node .plan/scroll-field-1/probes/hold-mutations.ts <output> [a part of the names]
// @ts-nocheck
import { spawnSync } from 'node:child_process';
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';

const SOURCE = 'packages/material-x/src/scroll-field/';
const [, , out, only = ''] = process.argv;
writeFileSync(out, '');
for (const [
  name,
  engine,
  files,
  from,
  to,
  path = 'hooks/useScrolling.ts',
] of JSON.parse(
  readFileSync(new URL('hold-mutations.json', import.meta.url), 'utf8'),
)) {
  if (!name.includes(only)) continue;
  const target = SOURCE + path;
  const source = readFileSync(target, 'utf8');
  if (source.split(from).length !== 2) {
    appendFileSync(out, '## ' + name + ' | NOT APPLIED\n\n');
    continue;
  }
  try {
    writeFileSync(target, source.split(from).join(to));
    const { stdout, stderr } = spawnSync(
      'timeout',
      [
        '400',
        'aube',
        'exec',
        'just',
        'test',
        ...files
          .split(' ')
          .map(
            (file) =>
              'tests/scroll-field/scroll-field-' + file + '.browser.test.ts',
          ),
      ],
      {
        cwd: 'packages/material-x',
        env: { ...process.env, MX_TEST_ENGINES: engine },
        encoding: 'utf8',
        maxBuffer: 1e9,
      },
    );
    const text = (stdout + stderr).replace(/\x1b\[[0-9;]*m/g, '');
    const failed = new Set(
      text
        .split('\n')
        .filter((line) => line.startsWith(' FAIL '))
        .map((line) => '× ' + line.replace(/^ FAIL .*?test\.ts:\d+ > /, '')),
    );
    appendFileSync(
      out,
      [
        '## ' + name + ' | ' + engine,
        ...failed,
        (/ +Tests .*/.exec(text) ?? ['no result'])[0].trim(),
        '',
        '',
      ].join('\n'),
    );
  } finally {
    writeFileSync(target, source);
  }
}
