// The feature proof's probe of a library build whose module uses two macros of
// one declaration module, from a dependency that the build leaves external.
// A control uses one. Run from the repository:
// `node .plan/reviews/macros-1/probes/empty-import-build.ts`.
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

const ROOT = new URL('../../../../', import.meta.url);
const { build } = (await import(
  new URL('node_modules/tsdown/dist/index.mjs', ROOT).href
)) as typeof import('tsdown');
const { macros } = (await import(
  new URL('packages/macros/src/vite.ts', ROOT).href
)) as typeof import('../../../../packages/macros/src/vite.ts');

const DEPENDENCY = 'node_modules/@acme/decos';

const files: Readonly<Record<string, string>> = {
  'package.json': JSON.stringify({
    name: 'fixture',
    private: true,
    type: 'module',
    dependencies: { '@acme/decos': '1.0.0' },
  }),
  [`${DEPENDENCY}/package.json`]: JSON.stringify({
    name: '@acme/decos',
    type: 'module',
    exports: { './decorators.js': './decorators.js' },
  }),
  [`${DEPENDENCY}/decorators.js`]:
    "export function first() { throw new Error('first'); }\nexport function second() { throw new Error('second'); }\n",
  [`${DEPENDENCY}/decorators.macro.js`]:
    'export const first = { decorator(c) { c.wrapInstanceValue((e) => `${e}.bind(this)`); } };\nexport const second = { decorator(c) { c.wrapInstanceValue((e) => `(${e})`); } };\n',
  'two.ts': `import { first, second } from '@acme/decos/decorators.js';

export class Counter {
  @second @first
  m(): void {}
}
`,
  'one.ts': `import { first } from '@acme/decos/decorators.js';

export class Counter {
  @first
  m(): void {}
}
`,
};

const dir = await mkdtemp(join(tmpdir(), 'macros-empty-import-'));

try {
  for (const [path, content] of Object.entries(files)) {
    // oxlint-disable-next-line no-await-in-loop -- a handful of small files
    await mkdir(dirname(join(dir, path)), { recursive: true });
    // oxlint-disable-next-line no-await-in-loop
    await writeFile(join(dir, path), content);
  }

  for (const entry of ['two', 'one']) {
    // oxlint-disable-next-line no-await-in-loop -- one build at a time
    await build({
      cwd: dir,
      entry: [join(dir, `${entry}.ts`)],
      outDir: join(dir, 'out'),
      format: 'esm',
      fixedExtension: false,
      config: false,
      logLevel: 'silent',
      dts: false,
      plugins: [macros({ allow: ['@acme/decos'] })],
    });
    // oxlint-disable-next-line no-await-in-loop
    const code = await readFile(join(dir, 'out', `${entry}.js`), 'utf8');

    console.log(`=== ${entry}.ts, built\n${code}`);
  }
} finally {
  await rm(dir, { recursive: true, force: true });
}
