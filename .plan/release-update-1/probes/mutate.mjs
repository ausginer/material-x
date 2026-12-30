// The mutations of #1218's rows. From the repository root:
//   node .plan/release-update-1/probes/mutate.mjs <output file> <engines, comma-separated>
// Each mutation is one edit of the working tree's source, and is reverted after its run.
import { spawnSync } from 'node:child_process';
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';

const [, , out, engines] = process.argv;
const S = 'packages/material-x/src/';
const HAS = 'slot.assignedElements({ flatten: true }).includes(shown)';
const M = [
  ['unmutated'],
  [
    "the release runs the former parent's update",
    'core/utils/useChildren.ts',
    'context.get(child)!.withdraw();\n  };',
    'context.get(child)!.withdraw();\n    update?.(children);\n  };',
  ],
  [
    "the select doesn't give active again",
    'select/hooks/useSelection.ts',
    '        active: option === active.active,\n',
    '',
  ],
  [
    'the tabs ask their children, and not their slot',
    'tabs/TabsCore.ts',
    HAS,
    'items.get().includes(shown)',
  ],
  [
    'the tabs start a motion from any former tab',
    'tabs/TabsCore.ts',
    HAS,
    'slot',
  ],
  [
    'the tabs leave a running motion when the former tab left',
    'tabs/TabsCore.ts',
    'if (shown && shown !== item) {',
    `if (shown && shown !== item && ${HAS}) {`,
  ],
];
const FILES = [
  'core/utils/useChildContext',
  'parent-child',
  'parent-child-sequences',
  'tabs/tabs-reduced-motion',
].map((name) => `tests/${name}.browser.test.ts`);

for (const engine of engines.split(',')) {
  for (const [name, path, from, to] of M) {
    const source = path && readFileSync(S + path, 'utf8');
    let result;

    if (source && source.split(from).length !== 2) {
      result = 'NOT ONE PLACE';
    } else {
      try {
        if (source) {
          writeFileSync(
            S + path,
            source.replace(from, () => to),
          );
        }

        const { stdout, stderr } = spawnSync(
          'aube',
          ['exec', '--', 'vitest', 'run', '-c', 'vitest.config.ts', ...FILES],
          {
            cwd: 'packages/material-x',
            encoding: 'utf8',
            maxBuffer: 1e9,
            env: { ...process.env, MX_TEST_ENGINES: engine },
          },
        );
        const text = (stdout + stderr).replace(/\x1b\[[0-9;]*m/g, '');
        const rows = text
          .split('\n')
          .filter((line) => /^\s*FAIL /.test(line))
          .map((line) => line.trim());
        result = [
          /^\s*Tests .*/m.exec(text)?.[0].trim() ??
            'NO RESULT ' + text.slice(-600),
          ...rows,
        ].join('\n');
      } finally {
        if (source) {
          writeFileSync(S + path, source);
        }
      }
    }

    appendFileSync(out, `== ${engine}: ${name}\n${result}\n\n`);
  }
}
