// Found while building Stage A: rolldown parses a `.ts` module with oxc's
// semantic checks, which refuse a field and a method of one name in a class.
// `RD-137` property 4's public expansion, `method = this.method.bind(this);`
// beside `method() {}`, is such a pair. Vite's build passes, because Vite
// strips the types before rolldown parses; tsdown hands rolldown the `.ts`.
//
// Bundles each spelling of the binding field with rolldown, as tsdown does,
// and runs the output.
//
// Run from the repository root: node .plan/macros-1/probes/stage-a-public-field.ts
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { rolldown } from 'rolldown';

const spellings = [
  'increment = this.increment.bind(this);',
  "'increment' = this.increment.bind(this);",
  "['increment'] = this.increment.bind(this);",
  '[`increment`] = this.increment.bind(this);',
  "[(0, 'increment')] = this.increment.bind(this);",
  '[INCREMENT] = this.increment.bind(this);',
];

const dir = await mkdtemp(join(tmpdir(), 'macros-public-field-'));
try {
  for (const spelling of spellings) {
    const file = join(dir, 'c.ts');
    // oxlint-disable-next-line no-await-in-loop
    await writeFile(
      file,
      `const INCREMENT = 'increment';
export class C {
  ${spelling}
  count = 0;
  increment(): number {
    return ++this.count;
  }
}
`,
    );
    try {
      // oxlint-disable-next-line no-await-in-loop
      const bundle = await rolldown({ input: file, logLevel: 'silent' });
      // oxlint-disable-next-line no-await-in-loop
      const { output } = await bundle.generate({});
      // oxlint-disable-next-line no-await-in-loop
      const { C } = (await import(
        `data:text/javascript,${encodeURIComponent(`${output[0].code}\n//${Math.random()}`)}`
      )) as { C: new () => { count: number; increment(): number } };
      const instance = new C();
      const { increment } = instance;
      increment();
      console.log(
        `${spelling.padEnd(50)} parses; detached call counts ${instance.count}, own ${Object.hasOwn(instance, 'increment')}, prototype's unbound ${C.prototype.increment !== instance.increment}`,
      );
    } catch (error) {
      const line = String((error as Error).message)
        .split('\n')
        .find((text) => text.includes('PARSE_ERROR'));
      console.log(`${spelling.padEnd(50)} ${line?.trim()}`);
    }
  }
} finally {
  await rm(dir, { recursive: true, force: true });
}
