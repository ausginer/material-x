// The reviewer's probe for #707's property 2: what Vite's dev server does today
// with a decorator macro of a package under `node_modules` that `allow`
// doesn't name. The tree is the architect's probe's
// (`.plan/dev-server-lookup-1/probes/dev-dependency.ts`), with `allow` empty,
// served by the dev server alone, with the optimizer of dependencies as
// configured by default and with the package in `optimizeDeps.exclude`.
//
// Run from `packages/macros`, after its build:
// node ../../.plan/reviews/dev-server-lookup-1/probes/not-allowed.ts
import { createServer } from 'vite';
import { macros } from '../../../../packages/macros/src/vite.ts';
import {
  removeTree,
  writeTree,
} from '../../../../packages/macros/tests/fixtures.ts';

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
  'dependency.ts': `import { mark } from 'dependency/mark.js';
export class A {
  @mark m() {}
}
`,
});

async function serve(exclude: readonly string[]): Promise<string> {
  const server = await createServer({
    root: dir,
    configFile: false,
    logLevel: 'silent',
    plugins: [macros({ allow: [] })],
    server: { middlewareMode: true },
    optimizeDeps: { exclude: [...exclude] },
  });

  try {
    const code = (await server.transformRequest('/dependency.ts'))?.code ?? '';

    return `served; decorator ${/^\s*@\w+/mu.test(code) ? 'kept' : 'removed'}`;
  } catch (error) {
    return `fails: ${String((error as Error).message).split('\n')[0]}`;
  } finally {
    await server.close();
  }
}

try {
  console.log('dependency.ts, dependency/mark.js, allow []');
  console.log(`  dev server, default optimizer: ${await serve([])}`);
  console.log(
    `  dev server, optimizeDeps.exclude ['dependency']: ${await serve(['dependency'])}`,
  );
} finally {
  await removeTree(dir);
}
