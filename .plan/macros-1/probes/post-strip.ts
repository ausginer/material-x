// The architect's probe for the Stage A evaluation, which reproduces Mx
// Architect Explainer's finding that a strip of the types in a `post`
// transform lets tsdown build `@bind` on a public method.
//
// 1. Builds `example/lib/src/public.ts` with tsdown, `macros()` and a `post`
//    strip that hands rolldown JavaScript, prints the JavaScript and the
//    declarations, and runs the class with a detached call.
// 2. Builds it again without the strip, which fails to parse.
// 3. Strips one class with rolldown's transform under two inline tsconfigs that
//    differ only in `useDefineForClassFields`, to show that the strip's output
//    depends on the build's tsconfig.
//
// Run from `packages/macros`, after its build:
// aube exec node ../../.plan/macros-1/probes/post-strip.ts
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { macros } from '@ydinjs/macros/vite';
import { transformSync } from 'rolldown/utils';
import { build } from 'tsdown';

const pkg = resolve(import.meta.dirname, '../../../packages/macros');
const entry = join(pkg, 'example/lib/src/public.ts');

const strip = {
  name: 'probe-strip',
  transform: {
    order: 'post' as const,
    filter: { id: { include: /\.ts$/u, exclude: /\.d\.ts$/u } },
    handler(code: string, id: string) {
      const result = transformSync(id, code, { sourcemap: true });
      if (result.errors.length > 0) {
        throw result.errors[0];
      }

      return { code: result.code, map: result.map, moduleType: 'js' as const };
    },
  },
};

async function run(withStrip: boolean): Promise<void> {
  const outDir = await mkdtemp(join(tmpdir(), 'macros-post-strip-'));
  try {
    await build({
      entry: [entry],
      dts: true,
      format: 'esm',
      outDir,
      fixedExtension: false,
      tsconfig: join(pkg, 'tsconfig.json'),
      logLevel: 'silent',
      config: false,
      plugins: withStrip ? [macros(), strip] : [macros()],
    });
    console.log(await readFile(join(outDir, 'public.js'), 'utf8'));
    console.log(await readFile(join(outDir, 'public.d.ts'), 'utf8'));
    const { PublicCounter } = (await import(
      pathToFileURL(join(outDir, 'public.js')).href
    )) as { PublicCounter: new () => { increment(): number } };
    const instance = new PublicCounter();
    const { increment } = instance;
    increment();
    console.log(
      'detached call counts:',
      increment(),
      '| own property:',
      Object.hasOwn(instance, 'increment'),
      '| prototype method unbound:',
      PublicCounter.prototype.increment !== instance.increment,
    );
  } catch (error) {
    console.log('build fails:', (error as Error).message.split('\n')[0]);
    console.log(
      (error as Error).message
        .split('\n')
        .find((line) => line.includes('PARSE_ERROR')),
    );
  } finally {
    await rm(outDir, { recursive: true, force: true });
  }
}

console.log('## 1. tsdown with macros() and a post strip\n');
await run(true);
console.log('\n## 2. tsdown with macros() alone\n');
await run(false);

console.log('\n## 3. the strip under two tsconfigs\n');
const source = 'export class A {\n  x: number;\n  m(): void {}\n}\n';
for (const useDefineForClassFields of [true, false]) {
  const { code } = transformSync('a.ts', source, {
    tsconfig: { compilerOptions: { useDefineForClassFields } },
  });
  console.log(`useDefineForClassFields: ${useDefineForClassFields}\n${code}`);
}
