// The architect's probe for #707's repair: whether the environment's
// dependency optimizer, on Vite's dev server, names the file whose optimized
// copy an import resolves to, so that the lookup can read that file's `.macro`
// sibling.
//
// The tree is `dev-dependency.ts`'s: `dependency/mark.js` and
// `@ydinjs/macros/bind.js` under `node_modules`, each with its macro. A probe
// plugin's transform resolves the specifier as `vite.ts`'s lookup does, with
// `this.resolve(specifier, importer, { skipSelf: true })`, and prints: whether
// `this.environment.depsOptimizer.isOptimizedDepFile` takes the resolved file;
// the entry of `depsOptimizer.metadata` whose `file` is that file, and the
// record (`optimized` or `discovered`) that holds it; the entry's `src`; and
// whether `src` has a `.macro` sibling. Each server waits, before it closes,
// until the optimizer has written its cache. Three servers, in order, on one
// tree: cold, with no `index.html`; cold again after the cache is removed, with
// an `index.html` that imports both modules, for the optimizer's scan; and
// warm, which reads the cache that the second server wrote. Between them, the
// three give an entry in each record.
//
// Run from `packages/macros`, after its build (`bind.js` and `bind.macro.js`):
// node ../../.plan/dev-server-lookup-1/probes/optimizer-source.ts
import { existsSync } from 'node:fs';
import { rm, writeFile } from 'node:fs/promises';
import { extname, join, relative } from 'node:path';
import { createServer, type DevEnvironment, type Plugin } from 'vite';
import { macros } from '../../../packages/macros/src/vite.ts';
import {
  PACKAGE,
  removeTree,
  writeTree,
} from '../../../packages/macros/tests/fixtures.ts';

const own = 'node_modules/@ydinjs/macros';
const dir = await writeTree({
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
  [`${own}/package.json`]: { copy: join(PACKAGE, 'package.json') },
  [`${own}/bind.js`]: { copy: join(PACKAGE, 'bind.js') },
  [`${own}/bind.d.ts`]: { copy: join(PACKAGE, 'bind.d.ts') },
  [`${own}/bind.macro.js`]: { copy: join(PACKAGE, 'bind.macro.js') },
  'dependency.ts': `import { mark } from 'dependency/mark.js';
export class A {
  @mark m() {}
}
`,
  'own.ts': `import { bind } from '@ydinjs/macros/bind.js';
export class A {
  @bind m() {}
}
`,
});

const cases = [
  { entry: 'dependency.ts', specifier: 'dependency/mark.js' },
  { entry: 'own.ts', specifier: '@ydinjs/macros/bind.js' },
] as const;

const fileOf = (id: string) => id.split('?', 1)[0]!;

/** What the optimizer of the transform's environment records for the import. */
function source(specifier: string, seen: string[]): Plugin {
  return {
    name: 'probe-optimizer-source',
    async transform(_code, id) {
      if (!id.endsWith('.ts')) {
        return null;
      }

      const resolved = await this.resolve(specifier, id, { skipSelf: true });
      const file = fileOf(resolved!.id);
      const optimizer = (this.environment as DevEnvironment).depsOptimizer;

      if (!optimizer) {
        seen.push('no optimizer');
        return null;
      }

      const { metadata } = optimizer;
      const record = (['optimized', 'discovered'] as const).find((name) =>
        Object.values(metadata[name]).some((info) => info.file === file),
      );
      const info = metadata.depInfoList.find((entry) => entry.file === file);
      const src = info?.src;
      const sibling =
        src && `${src.slice(0, -extname(src).length)}.macro${extname(src)}`;

      seen.push(
        [
          `resolves to ${relative(dir, file)}`,
          `isOptimizedDepFile ${optimizer.isOptimizedDepFile(file)}`,
          `entry ${info ? `'${info.id}' in ${record}` : 'none'}`,
          `src ${src ? relative(dir, src) : 'none'}`,
          `sibling ${sibling && existsSync(sibling) ? 'exists' : 'missing'}`,
        ].join('; '),
      );

      return null;
    },
  };
}

async function serve(entry: string, specifier: string): Promise<string> {
  const seen: string[] = [];
  const server = await createServer({
    root: dir,
    configFile: false,
    logLevel: 'silent',
    plugins: [macros({ allow: ['dependency'] }), source(specifier, seen)],
    server: { middlewareMode: true },
  });

  try {
    await server.transformRequest(`/${entry}`);

    // Lets the optimizer finish and write its cache before the server closes.
    const optimizer = server.environments.client.depsOptimizer!;
    await Promise.all(
      Object.values(optimizer.metadata.discovered).map(
        (info) => info.processing,
      ),
    );
    const cache = join(dir, 'node_modules/.vite/deps/_metadata.json');
    for (let wait = 0; wait < 100 && !existsSync(cache); wait++) {
      await new Promise((done) => setTimeout(done, 100));
    }
    // Lets the optimizer commit the metadata that it wrote.
    await new Promise((done) => setTimeout(done, 500));

    return seen.join(' | ');
  } finally {
    await server.close();
  }
}

async function round(label: string) {
  console.log(label);

  for (const { entry, specifier } of cases) {
    console.log(`  ${entry}, ${specifier}: ${await serve(entry, specifier)}`);
  }
}

try {
  await round('cold, no index.html');
  await rm(join(dir, 'node_modules/.vite'), { recursive: true, force: true });
  await writeFile(
    join(dir, 'index.html'),
    '<script type="module" src="/dependency.ts"></script>\n<script type="module" src="/own.ts"></script>\n',
  );
  await round('cold, cache removed, index.html');
  await round('warm, the cache that the previous servers wrote');
} finally {
  await removeTree(dir);
}
