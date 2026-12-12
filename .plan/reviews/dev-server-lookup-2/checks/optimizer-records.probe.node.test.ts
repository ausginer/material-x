// The reviewer's probes of #718. Copied into packages/macros/tests to run:
//   cp .plan/reviews/dev-server-lookup-2/checks/optimizer-records.probe.node.test.ts packages/macros/tests/
//   (cd packages/macros && aube exec just test --reporter=verbose tests/optimizer-records.probe.node.test.ts)
// 1. A second dev server on the same tree, whose optimizer restores its entries
//    from the cache that the first wrote: where the entry is when the lookup
//    reads it, and whether the module is served expanded.
// 2. With `cacheDir` outside node_modules, where the expansion's path test
//    doesn't skip the optimizer's copies: a copy of a dependency whose
//    decorator comes from another optimized dependency (probe 2), and from a
//    chunk that two optimized dependencies share (probe 3).
import { join } from 'node:path';
import { createServer, type InlineConfig, type Plugin } from 'vite';
import { afterEach, expect, it } from 'vitest';
import { macros } from '../src/vite.ts';
import { removeTree, writeTree, type Tree } from './fixtures.ts';

const dirs: string[] = [];

afterEach(async () => {
  await Promise.all(dirs.splice(0).map(removeTree));
});

const marker: Tree = {
  'node_modules/dependency/package.json': JSON.stringify({
    name: 'dependency',
    type: 'module',
  }),
  'node_modules/dependency/mark.js': 'export function mark() {}\n',
  'node_modules/dependency/mark.macro.js': `export const mark = {
  decorator(context) {
    context.insertAtBodyStart('\\n  origin = "dependency";');
  },
};
`,
  'main.ts': `import { mark } from 'dependency/mark.js';
export class A {
  @mark m() {}
}
`,
};

/** Records, at each transform of main.ts, which record holds the entry. */
function recorder(seen: string[]): Plugin {
  return {
    name: 'recorder',
    enforce: 'pre',
    transform(_code, id) {
      if (id.endsWith('/main.ts')) {
        const optimizer = this.environment.depsOptimizer!;
        const { optimized, discovered } = optimizer.metadata;
        seen.push(
          `optimized: ${Object.keys(optimized).join(',') || '-'}; discovered: ${Object.keys(discovered).join(',') || '-'}`,
        );
      }
      return null;
    },
  };
}

async function serve(
  dir: string,
  url: string,
  plugins: Plugin[],
  config: InlineConfig = {},
) {
  const server = await createServer({
    root: dir,
    configFile: false,
    logLevel: 'silent',
    plugins,
    server: { middlewareMode: true },
    ...config,
  });

  try {
    const code = (await server.transformRequest(url))?.code ?? '';
    // Lets the optimizer finish and write its cache before the server closes.
    await server.environments.client.waitForRequestsIdle?.();
    await new Promise((resolve) => setTimeout(resolve, 1500));
    const metadata = server.environments.client.depsOptimizer?.metadata;
    return { code, optimized: Object.keys(metadata?.optimized ?? {}) };
  } finally {
    await server.close();
  }
}

it('probe 1: a second server, from the cache', async () => {
  const dir = await writeTree(marker);
  dirs.push(dir);
  const seen: string[] = [];
  const results = [];

  for (let start = 0; start < 2; start += 1) {
    // oxlint-disable-next-line no-await-in-loop -- one server after the other
    const { code } = await serve(dir, '/main.ts', [
      recorder(seen),
      ...macros({ allow: ['dependency'] }),
    ]);
    results.push(
      code.includes('origin = "dependency"') ? 'expanded' : 'NOT expanded',
    );
  }

  console.log(JSON.stringify({ probe: 1, seen, results }));
  expect(results).toEqual(['expanded', 'expanded']);
});

const shared: Tree = {
  'node_modules/deco/package.json': JSON.stringify({
    name: 'deco',
    type: 'module',
    main: 'index.js',
  }),
  'node_modules/deco/index.js':
    'export function dec(value) { return value; }\n',
  'node_modules/lib/package.json': JSON.stringify({
    name: 'lib',
    type: 'module',
    main: 'index.js',
  }),
  'node_modules/lib/index.js': `import { dec } from 'deco';
export class X {
  @dec m() {}
}
`,
  'node_modules/lib2/package.json': JSON.stringify({
    name: 'lib2',
    type: 'module',
    main: 'index.js',
  }),
  'node_modules/lib2/index.js':
    "import { dec } from 'deco';\nexport const y = dec(1);\n",
  'main.ts':
    "import { X } from 'lib';\nimport { y } from 'lib2';\nexport { X, y };\n",
};

it("probe 2: cacheDir outside node_modules, a copy's decorator from another optimized dependency", async () => {
  await copies(
    await writeTree({
      'node_modules/deco/package.json': JSON.stringify({
        name: 'deco',
        type: 'module',
        main: 'index.js',
      }),
      'node_modules/deco/index.js':
        'export function dec(value) { return value; }\n',
      'node_modules/lib/package.json': JSON.stringify({
        name: 'lib',
        type: 'module',
        main: 'index.js',
      }),
      'node_modules/lib/index.js': `import { dec } from 'deco';
export class X {
  @dec m() {}
}
`,
      'main.ts':
        "import { dec } from 'deco';\nimport { X } from 'lib';\nexport { dec, X };\n",
    }),
    2,
  );
});

it("probe 3: cacheDir outside node_modules, a copy's decorator from a shared chunk", async () => {
  await copies(await writeTree(shared), 3);
});

async function copies(dir: string, probe: number) {
  dirs.push(dir);
  const report: Record<string, unknown> = {};

  for (const cacheDir of [undefined, join(dir, '.cache/vite')]) {
    const label = cacheDir ? '.cache/vite' : 'default';
    const plugins = [...macros()];
    // First server: discovers and optimizes; second: serves from the cache.
    // oxlint-disable-next-line no-await-in-loop
    await serve(dir, '/main.ts', plugins, { cacheDir });
    const server = await createServer({
      root: dir,
      configFile: false,
      logLevel: 'silent',
      plugins: [...macros()],
      server: { middlewareMode: true },
      cacheDir,
    });

    try {
      // oxlint-disable-next-line no-await-in-loop
      await server.transformRequest('/main.ts');
      const optimizer = server.environments.client.depsOptimizer!;
      const lib =
        optimizer.metadata.optimized['lib'] ??
        optimizer.metadata.discovered['lib'];
      const file = lib!.file;
      const raw = await import('node:fs/promises').then(({ readFile }) =>
        readFile(file, 'utf8'),
      );
      let served: string;
      try {
        // oxlint-disable-next-line no-await-in-loop
        const result = await server.transformRequest(`/@fs${file}`);
        served = `served; decorator ${result?.code.includes('@dec') ? 'kept' : 'absent'}`;
      } catch (error) {
        served = `fails: ${(error as Error).message.split('\n')[0]}`;
      }
      report[label] = {
        copy: file.slice(dir.length),
        copyHasDecorator: raw.includes('@dec'),
        copyImports: [...raw.matchAll(/from ["']([^"']+)["']/gu)].map(
          ([, s]) => s,
        ),
        served,
      };
    } finally {
      // oxlint-disable-next-line no-await-in-loop
      await server.close();
    }
  }

  console.log(JSON.stringify({ probe, report }));
}
