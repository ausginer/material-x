// The architect's probe for `repo:RD-157`: how `@ydinjs/macros/vite`, as
// iteration 1 merged it, looks up a binding that a module imports from a
// built-in module of Node, such as `node:util`.
//
// Iteration 1 looks up only a decorator's import, so the module uses a
// binding of `node:util` as a decorator. A call macro's lookup would reach the
// same code for every call of such a binding, as `readFile(…)` of
// `node:fs/promises`. The probe builds the module with tsdown and with Vite,
// each with `macros()`, and prints each build's result.
//
// Run from `packages/macros`, after its build:
// node ../../.plan/call-macros-1/probes/builtin-import.ts
import { macros } from '@ydinjs/macros/vite';
import {
  buildWithTsdown,
  buildWithVite,
  removeTree,
  writeTree,
} from '../../../packages/macros/tests/fixtures.ts';

const dir = await writeTree({
  'entry.ts': `import { deprecate } from 'node:util';

export class A {
  // @ts-expect-error: the probe reads the lookup, not the type
  @deprecate
  m(): void {}
}
`,
});

const outcome = async (build: Promise<unknown>): Promise<string> => {
  try {
    await build;

    return 'built';
  } catch (error) {
    const lines = (error as Error).message.split('\n');

    return `failed: ${lines.find((line) => line.includes('[macro-')) ?? lines[0]}`;
  }
};

try {
  console.log(
    `tsdown: ${await outcome(
      buildWithTsdown(dir, ['entry.ts'], {
        dts: false,
        platform: 'node',
        plugins: [macros()],
      }),
    )}`,
  );
  console.log(
    `Vite: ${await outcome(
      buildWithVite(dir, 'entry.ts', [macros()], {
        build: { ssr: true, rollupOptions: { external: [/^node:/u] } },
      }),
    )}`,
  );
} finally {
  await removeTree(dir);
}
