// The feature proof's probe of row 18's Vitest item: Vitest itself, through
// its Node API, runs a test file with `@bind` on a public and a private method
// under `macros()`, and the probe counts the expansions and the strips. Run
// from the repository: `node .plan/reviews/macros-1/probes/vitest-strip.ts`.
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = new URL('../../../../', import.meta.url);
const { startVitest } = (await import(
  new URL('node_modules/vitest/dist/node.js', ROOT).href
)) as typeof import('vitest/node');
const { macros } = (await import(
  new URL('packages/macros/src/vite.ts', ROOT).href
)) as typeof import('../../../../packages/macros/src/vite.ts');

type Handler = (
  this: { environment?: { name: string } },
  ...args: unknown[]
) => unknown;

const plugins = macros();
const counts = {
  expanded: [] as string[],
  stripCalls: 0,
  stripped: [] as string[],
};

for (const [index, plugin] of plugins.entries()) {
  const transform = plugin.transform as { handler: Handler };
  const original = transform.handler;

  transform.handler = async function counted(...args) {
    const result = await original.apply(this, args);
    const where = `${this.environment?.name}:${String(args[1]).split('/').at(-1)}`;

    if (index === 1) {
      counts.stripCalls += 1;
    }

    if (result) {
      (index === 0 ? counts.expanded : counts.stripped).push(where);
    }

    return result;
  };
}

const dir = await mkdtemp(join(tmpdir(), 'macros-vitest-'));
const bindDeclaration = fileURLToPath(
  new URL('packages/macros/src/bind.ts', ROOT),
);

await writeFile(
  join(dir, 'bound.test.ts'),
  `import { bind } from ${JSON.stringify(bindDeclaration)};

class Counter {
  count: number = 0;

  @bind
  increment(): number {
    this.count += 1;
    return this.count;
  }

  @bind #report(): string {
    return \`count is \${this.count}\`;
  }

  reporter(): () => string {
    return this.#report;
  }
}

test('a detached @bind call keeps the instance', () => {
  const counter = new Counter();
  const { increment } = counter;

  expect(increment()).toBe(1);
  expect(counter.reporter()()).toBe('count is 1');
  expect(Object.hasOwn(counter, 'increment')).toBe(true);
});
`,
);

try {
  const vitest = await startVitest(
    'test',
    [],
    {
      root: dir,
      config: false,
      globals: true,
      watch: false,
      include: ['*.test.ts'],
      reporters: ['default'],
    },
    { plugins },
  );
  const failed = vitest.state.getCountOfFailedTests();

  await vitest.close();
  console.log(JSON.stringify({ failed, ...counts }));
} finally {
  await rm(dir, { recursive: true, force: true });
}
