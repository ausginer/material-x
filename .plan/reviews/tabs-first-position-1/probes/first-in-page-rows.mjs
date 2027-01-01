// Runs each new row of #1241 alone, so that it is the first in its page:
// node first-in-page-rows.mjs <engine> <repeats>, from the repository's root.
import { spawnSync } from 'node:child_process';

const [, , engine, repeats] = process.argv;
const FILES = {
  'tests/tabs/tabs-reduced-motion.browser.test.ts': [
    '(#1233)',
    'after the container has read that the former tab is gone',
    'selects two tabs in one task',
  ],
  'tests/tabs/tabs.browser.test.ts': [
    '(#1234)',
    'in the task in which it selected another and left it',
    "page's part bar",
  ],
};
const vitest = (args) => {
  const { stdout, stderr } = spawnSync(
    'aube',
    ['exec', '--', 'vitest', ...args],
    {
      cwd: 'packages/material-x',
      encoding: 'utf8',
      maxBuffer: 1e9,
      env: { ...process.env, MX_TEST_ENGINES: engine },
    },
  );

  return { stdout, all: stdout + stderr };
};
let count = 0;

for (const [path, parts] of Object.entries(FILES)) {
  const { stdout } = vitest(['list', '-c', 'vitest.config.ts', path, '--json']);
  const names = JSON.parse(stdout.slice(stdout.indexOf('[')))
    .map(({ name }) => name)
    .filter((name) => parts.some((part) => name.includes(part)))
    // The list has the titles of `each` without their values.
    .flatMap((name) =>
      name.includes('%s')
        ? ['tabs', 'link-tabs'].map((kind) => name.replace('%s', kind))
        : [name],
    )
    .flatMap((name) =>
      name.includes('%i')
        ? ['0', '3'].map((index) => name.replace('%i', index))
        : [name],
    );

  for (const name of names) {
    count += 1;
    const pattern =
      name
        .split(' > ')
        .map((part) => part.replaceAll(/[^\w ]/g, '.'))
        .join('.{1,3}') + '$';

    for (let i = 0; i < Number(repeats); i += 1) {
      const { all } = vitest([
        'run',
        '-c',
        'vitest.config.ts',
        path,
        '-t',
        pattern,
      ]);
      const tests = /^\s*Tests .*/m
        .exec(all.replaceAll(/\x1B\[[\d;]*m/g, ''))?.[0]
        .trim();
      console.log((tests ?? 'NO RESULT') + ' | ' + name);
    }
  }
}

console.log(count + ' rows');
