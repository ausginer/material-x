/** node mutate.mjs <worktree>: each mutation of the check, and the rows of release-check.node.test.ts that fail under it. */
import { readFileSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
const root = process.argv[2];
const file = join(root, '.scripts/checks/release-check.ts');
const original = readFileSync(file, 'utf8');
const M = [
  ['none', (s) => s],
  [
    'checkPack skips checkImports',
    (s) =>
      s.replace(
        'const problems = await checkImports(pack);',
        'const problems: Problem[] = [];',
      ),
  ],
  ...[
    'ImportDeclaration',
    'ExportAllDeclaration',
    'ExportNamedDeclaration',
    'ImportExpression',
    'TSImportType',
  ].map((n) => ['no ' + n, (s) => s.replace('    ' + n + ': add,\n', '')]),
  [
    'a declaration reads ./module.js',
    (s) => s.replace("target.replace(/\\.js$/u, '.d.ts')", 'target'),
  ],
  [
    'no throw for a parse error',
    (s) =>
      s.replace(
        'if (errors.length > 0) {\n    throw new Error(\n      `${path}',
        'if (errors.length > 1e9) {\n    throw new Error(\n      `${path}',
      ),
  ],
  [
    'readPack reads no module',
    (s) => s.replace('/\\.(?:js|d\\.ts)$/u.test(path)', 'false'),
  ],
  [
    'readPack reads .js only',
    (s) => s.replace('/\\.(?:js|d\\.ts)$/u.test(path)', '/\\.js$/u.test(path)'),
  ],
  [
    'bare specifiers count as relative',
    (s) => s.replace('/^\\.\\.?(?:\\/|$)/u.test(source.value)', 'true'),
  ],
  [
    'only when sideEffects is false',
    (s) =>
      s.replace(
        'const problems = await checkImports(pack);',
        'const problems = manifest.sideEffects === false ? await checkImports(pack) : [];',
      ),
  ],
];
try {
  for (const [name, f] of M) {
    const next = f(original);
    if (name !== 'none' && next === original) {
      console.log(name, 'NOT APPLIED');
      continue;
    }
    writeFileSync(file, next);
    const r = spawnSync(
      'aube',
      [
        'exec',
        '--',
        'vitest',
        'run',
        '--project',
        process.argv[3],
        '.scripts/checks/release-check.node.test.ts',
        '--reporter=json',
        '--outputFile=' + process.argv[4],
      ],
      { cwd: root, encoding: 'utf8' },
    );
    let j;
    try {
      j = JSON.parse(readFileSync(process.argv[4], 'utf8'));
    } catch {
      console.log(name, r.stdout.slice(-1500), r.stderr.slice(-1500));
      continue;
    }
    const failed = j.testResults
      .flatMap((t) => t.assertionResults)
      .filter((t) => t.status === 'failed')
      .map((t) => t.title);
    console.log(
      name +
        ': ' +
        j.numPassedTests +
        ' passed, ' +
        j.numFailedTests +
        ' failed' +
        failed.map((t) => '\n    - ' + t).join(''),
    );
  }
} finally {
  writeFileSync(file, original);
}
