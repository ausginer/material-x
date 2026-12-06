// P-a: does tsdown's declarations plugin read a module before the macros
// transform it? Builds a library with tsdown 0.23 and declarations, through
// the oxc generator that `isolatedDeclarations` selects:
//
// 1. a discriminating macro, `@widen`, that adds a public field with a type,
//    `added: number = 1;`. Its name in the `.d.ts` means that the declarations
//    read the expansion;
// 2. `@bind` on a private method, as `RD-137` property 4 expands it;
// 3. `@bind` on a public method, as property 4 expands it.
//
// Run from the repository root, after `just build` in packages/macros:
//   node .plan/macros-1/probes/stage-a-p-a-declarations.ts
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { build } from 'tsdown';
import { macros } from '../../../packages/macros/vite.js';

const PACKAGE = join(import.meta.dirname, '../../../packages/macros');
const BIND = join(PACKAGE, 'bind.js');

const files: Record<string, string> = {
  'widen.ts': `export function widen(_value: unknown, _context: ClassMethodDecoratorContext): void {
  throw new Error('macro');
}
`,
  'widen.macro.ts': `export const widen = {
  decorator(context) {
    context.insertAtBodyStart('\\n  added: number = 1;');
  },
};
`,
  'widened.ts': `import { widen } from './widen.ts';

export class Widened {
  @widen
  method(): void {}
}
`,
  'private.ts': `import { bind } from '${BIND}';

export class Private {
  count = 0;

  @bind #report(): number {
    return this.count;
  }

  reporter(): () => number {
    return this.#report;
  }
}
`,
  'public.ts': `import { bind } from '${BIND}';

export class Public {
  count = 0;

  @bind
  increment(): number {
    return ++this.count;
  }
}
`,
  'tsconfig.json': JSON.stringify({
    compilerOptions: {
      target: 'esnext',
      module: 'preserve',
      moduleResolution: 'bundler',
      strict: true,
      isolatedDeclarations: true,
      declaration: true,
      allowImportingTsExtensions: true,
      noEmit: true,
    },
  }),
};

const dir = await mkdtemp(join(PACKAGE, '.probe-a-'));
try {
  for (const [name, text] of Object.entries(files)) {
    // oxlint-disable-next-line no-await-in-loop
    await writeFile(join(dir, name), text);
  }
  for (const entry of ['widened', 'private', 'public']) {
    console.log(`== ${entry}.ts`);
    try {
      // oxlint-disable-next-line no-await-in-loop
      await build({
        cwd: dir,
        config: false,
        entry: [`${entry}.ts`],
        dts: true,
        format: 'esm',
        outDir: 'dist',
        fixedExtension: false,
        tsconfig: 'tsconfig.json',
        logLevel: 'silent',
        plugins: [macros()],
      });
      // oxlint-disable-next-line no-await-in-loop
      const js = await readFile(join(dir, 'dist', `${entry}.js`), 'utf8');
      // oxlint-disable-next-line no-await-in-loop
      const dts = await readFile(join(dir, 'dist', `${entry}.d.ts`), 'utf8');
      console.log(`-- ${entry}.js\n${js}-- ${entry}.d.ts\n${dts}`);
    } catch (error) {
      const message = String((error as Error).message);
      console.log(
        `failed: ${
          message
            .split('\n')
            .find((line) => /ERROR|declared/u.test(line))
            ?.trim() ?? message
        }`,
      );
    }
  }
} finally {
  await rm(dir, { recursive: true, force: true });
}
