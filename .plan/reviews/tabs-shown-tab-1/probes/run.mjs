// node run.mjs <out> <engine> <what> ; cwd = worktree root
import { execFileSync, spawnSync } from 'node:child_process';
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
const [, , out, engine, what, only = ''] = process.argv;
const T = 'packages/material-x/src/tabs/';
const TAB = T + 'TabCore.ts',
  BAR = T + 'TabsCore.ts',
  SCROLL = T + 'hooks/useBarScroll.ts',
  CTX = 'packages/material-x/src/core/utils/useChildContext.ts';
const SOURCES = [TAB, BAR, SCROLL, CTX];
const MUTATIONS = [
  ['M0 the sources of origin/main', 'origin/main'],
  [
    'M1 no announcement before the selection',
    TAB,
    '        host.dispatchEvent(new Event(CHILD_CONNECTED));\n',
    '        void CHILD_CONNECTED;\n',
  ],
  [
    'M2 the announcement also before the first connection',
    TAB,
    'if (selected && hasConnected) {',
    'if (selected) {',
  ],
  ['M3 no onRelease', TAB, '    endMotion,\n  );', '  );'],
  [
    'M4 no end of the motion at a slot attribute',
    TAB,
    '      endMotion();\n',
    '',
  ],
  [
    'M5 the bar reads the property',
    BAR,
    "item.matches(':state(selected)')",
    'item.selected',
  ],
  [
    'M6 scrollBy',
    SCROLL,
    'bar.scrollTo({ left: bar.scrollLeft + shift, behavior })',
    'bar.scrollBy({ left: shift, behavior })',
  ],
  [
    'M9 before the first connection too, and no end of the motion at a slot attribute',
    TAB,
    'if (selected && hasConnected) {',
    'if (selected) {',
    '      endMotion();\n',
    '',
  ],
  [
    'M7 onRelease before the values are withdrawn',
    CTX,
    '      for (const name in values) {\n        handlers[name]?.(undefined, values[name]);\n      }\n\n      onRelease?.();',
    '      onRelease?.();\n      for (const name in values) {\n        handlers[name]?.(undefined, values[name]);\n      }',
  ],
  [
    'M8 the announcement after the state',
    TAB,
    "      toggleState(innards, 'selected', selected);\n      writeSelected(selected);\n      notify();",
    '      writeSelected(selected);\n      notify();',
    'if (selected && hasConnected) {',
    "toggleState(innards, 'selected', selected);\n      if (selected && hasConnected) {",
  ],
];
const TABS = ['tabs', 'link-tabs', 'tabs-reduced-motion']
  .map((n) => 'tests/tabs/' + n + '.browser.test.ts')
  .concat('tests/core/utils/useChildContext.browser.test.ts');
const RELATED = [
  'tests/tabs/tabs.spec.browser.test.ts',
  'tests/tabs/link-tabs.spec.browser.test.ts',
  'tests/parent-child',
  'tests/forwarded-children.browser.test.ts',
  'tests/forwarded-slots.browser.test.ts',
  'tests/roving-children.browser.test.ts',
  'tests/first-paint.browser.test.ts',
  'tests/slotted-content.browser.test.ts',
];
const wait = () => {
  for (;;) {
    if (
      JSON.parse(
        execFileSync('.scripts/coordinator.sh', ['status', 'memory'], {
          encoding: 'utf8',
        }),
      ).memory.anon < 13000
    )
      return;
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 10000);
  }
};
const run = (files) => {
  wait();
  const start = Date.now();
  const json = out + '.json';
  const { stdout, stderr } = spawnSync(
    'aube',
    [
      'exec',
      '--',
      'vitest',
      'run',
      '-c',
      'vitest.config.ts',
      ...files,
      '--reporter=default',
      '--reporter=json',
      '--outputFile.json=' + json,
    ],
    {
      cwd: 'packages/material-x',
      encoding: 'utf8',
      maxBuffer: 1e9,
      env: { ...process.env, MX_TEST_ENGINES: engine, CI: '' },
    },
  );
  const text = (stdout + stderr).replace(/\x1b\[[0-9;]*m/g, '');
  const rows = [
    ...new Set(
      text
        .split('\n')
        .filter((l) => /^\s*FAIL |^\w*Error: /.test(l))
        .map((l) => l.trim()),
    ),
  ];
  const reads = [];
  try {
    for (const f of JSON.parse(readFileSync(json, 'utf8')).testResults)
      for (const t of f.assertionResults)
        if (t.meta?.read) reads.push(t.meta.read);
  } catch {}
  return [
    (/^\s*Tests .*/m.exec(text)?.[0].trim() ??
      'NO RESULT ' + text.slice(-2000)) +
      ' | ' +
      Math.round((Date.now() - start) / 1000) +
      's, load ' +
      readFileSync('/proc/loadavg', 'utf8').split(' ')[0],
    ...rows,
    ...reads,
  ].join('\n');
};
const report = (name, r) =>
  appendFileSync(out, '== ' + engine + ', ' + name + '\n' + r + '\n\n');
const withMutation = (m, f) => {
  const saved = SOURCES.map((s) => readFileSync(s, 'utf8'));
  try {
    if (m.length === 2)
      for (const s of SOURCES)
        writeFileSync(s, execFileSync('git', ['show', m[1] + ':' + s]));
    else
      for (let i = 2; i < m.length; i += 2) {
        const t = readFileSync(m[1], 'utf8');
        if (t.split(m[i]).length !== 2) return 'NOT ONE PLACE ' + i;
        writeFileSync(
          m[1],
          t.replace(m[i], () => m[i + 1]),
        );
      }
    return f();
  } finally {
    SOURCES.forEach((s, i) => writeFileSync(s, saved[i]));
  }
};
if (what === 'rows') report('the changed files', run(TABS));
else if (what === 'related') report('the related files', run(RELATED));
else if (what === 'mutations')
  for (const m of MUTATIONS.filter(([n]) => n.includes(only)))
    report(
      m[0],
      withMutation(m, () => run(TABS)),
    );
else if (what === 'file') report(only + ' at the head', run([only]));
else if (what === 'file-main')
  report(
    only + ' with the sources of origin/main',
    withMutation(MUTATIONS[0], () => run([only])),
  );
