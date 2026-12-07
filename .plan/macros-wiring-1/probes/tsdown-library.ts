// The implementer's probe for `repo:RD-137` property 13: a library build that
// takes the shared tsdown plugins expands `@bind`.
//
// Writes a module with `@bind` on a public and a private method into a
// temporary directory under `packages/core/tests`, which core's tsconfig
// includes, and builds it with core's tsdown options and
// `constructLibraryTsdownPlugins()`. Prints the JavaScript and the
// declarations, runs the class with detached calls, and removes the directory.
// With `CONTROL=1`, builds without `macros()`, which must fail.
//
// Run from `packages/core`, after `_package-builds`:
// node ../../.plan/macros-wiring-1/probes/tsdown-library.ts
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build, type Rolldown } from 'tsdown';
// eslint-disable-next-line import-x/no-relative-packages
import { constructLibraryTsdownPlugins } from '../../../.scripts/tsdown-library.ts';

const dir = resolve('tests/.probe-bind');
const out = join(dir, 'out');
const control = process.env['CONTROL'] === '1';

await rm(dir, { recursive: true, force: true });
await mkdir(dir, { recursive: true });
await writeFile(
  join(dir, 'counter.ts'),
  `import { bind } from '@ydinjs/macros/bind.js';

export class Counter {
  count = 0;

  @bind
  increment(): number {
    return (this.count += 1);
  }

  @bind
  #decrement(): number {
    return (this.count -= 1);
  }

  get decrement(): () => number {
    return this.#decrement;
  }
}
`,
);

const plugins = constructLibraryTsdownPlugins().filter(
  (plugin: Rolldown.Plugin) =>
    !control || !String(plugin.name).includes('macros'),
);
console.log(
  'plugins:',
  plugins.map((plugin) => plugin.name),
);

try {
  await build({
    config: false,
    cwd: process.cwd(),
    entry: { counter: join(dir, 'counter.ts') },
    platform: 'neutral',
    dts: true,
    format: 'esm',
    target: 'esnext',
    outDir: out,
    fixedExtension: false,
    plugins,
    unbundle: true,
    logLevel: 'warn',
  });

  console.log('--- counter.js');
  console.log(await readFile(join(out, 'counter.js'), 'utf8'));
  console.log('--- counter.d.ts');
  console.log(await readFile(join(out, 'counter.d.ts'), 'utf8'));

  const { Counter } = (await import(
    pathToFileURL(join(out, 'counter.js')).href
  )) as Readonly<{
    Counter: new () => { increment(): number; decrement: () => number };
  }>;
  const counter = new Counter();
  const { increment, decrement } = counter;
  console.log(
    'detached increment():',
    increment(),
    'decrement():',
    decrement(),
  );
} catch (error) {
  console.log('build failed:', (error as Error).message.split('\n')[0]);
} finally {
  await rm(dir, { recursive: true, force: true });
}
