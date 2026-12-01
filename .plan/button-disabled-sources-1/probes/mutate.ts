// Applies the feature proof's mutation M5 or M6 in the working tree, runs
// `button-group-disabled.browser.test.ts` in each engine, one at a time, and
// restores the file. M5 rebuilds `@ydinjs/core` before and after the run.
//
//     node .plan/button-disabled-sources-1/probes/mutate.ts <M5|M6> [engines]
//
// Run from the repository root. The mutations are the feature proof's, from
// `reviews/probes/mutate.ts.txt`.
import { spawnSync } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';

type Mutation = Readonly<{
  file: string;
  from: string;
  to: string;
  core: boolean;
}>;

const MUTATIONS: Readonly<Record<string, Mutation>> = {
  // Property 1, `href`: the `href` callback reads the own attribute.
  M5: {
    file: 'packages/core/src/traits/linkable.ts',
    from: 'href() {\n      if (isDisabled) {',
    to: "href() {\n      if (host.hasAttribute('disabled')) {",
    core: true,
  },
  // Properties 1 and 3, connect-time: the context's first delivery skips
  // `disabled`.
  M6: {
    file: 'packages/material-x/src/core/utils/useContext.ts',
    from: 'effect(attr, from(null), from(data.provider.getAttribute(attr)));',
    to: "if (attr !== 'disabled') effect(attr, from(null), from(data.provider.getAttribute(attr)));",
    core: false,
  },
};

const FILE = 'tests/button-group/button-group-disabled.browser.test.ts';
const ANSI = /\x1b\[[0-9;]*m/gu;

const [id = '', engines = 'chromium,firefox,webkit'] = process.argv.slice(2);
const mutation = MUTATIONS[id];

if (!mutation) {
  throw new Error(`unknown mutation ${id}`);
}

function run(command: readonly string[], cwd: string, engine?: string): string {
  const result = spawnSync('aube', ['exec', '--', ...command], {
    cwd,
    encoding: 'utf8',
    env: engine ? { ...process.env, MX_TEST_ENGINES: engine } : process.env,
    maxBuffer: 1 << 28,
  });

  return `${result.stdout}${result.stderr}`.replace(ANSI, '');
}

const original = await readFile(mutation.file, 'utf8');

if (original.split(mutation.from).length !== 2) {
  throw new Error(`${id}: the text to replace isn't in ${mutation.file} once`);
}

try {
  await writeFile(mutation.file, original.replace(mutation.from, mutation.to));

  if (mutation.core) {
    run(['just', 'build'], 'packages/core');
  }

  console.log(`== ${id}: ${mutation.file}`);

  for (const engine of engines.split(',')) {
    const lines = run(
      ['just', 'test', '--reporter=verbose', FILE],
      'packages/material-x',
      engine,
    ).split('\n');

    console.log(`\n${engine}:`);

    for (const line of lines) {
      if (/^ +Tests {2}|^ +× /u.test(line)) {
        console.log(
          line
            .replace(/ \d+ms$/u, '')
            .replace(/\|browser \(\w+\)\| tests\/\S+:/u, ''),
        );
      }
    }
  }
} finally {
  await writeFile(mutation.file, original);

  if (mutation.core) {
    run(['just', 'build'], 'packages/core');
  }
}
