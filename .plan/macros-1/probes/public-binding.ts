// The public expansion that the architect chose after Stage A's P-a: a private
// field, placed first, whose initializer assigns the bound method to the
// instance. No field shares the method's name, so oxc's semantic check in
// rolldown, which tsdown runs on a `.ts` module, accepts it, and so does
// TypeScript's checker.
//
// Bundles the expansion with rolldown, as tsdown does, and runs it: the
// instance owns a bound function, the prototype keeps the unbound method, a
// later field reads the bound function, and a subclass's override is bound.
//
// Run from the repository root: node .plan/macros-1/probes/public-binding.ts
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { rolldown } from 'rolldown';

const source = `export class C {
  #increment_1 = (this.increment = this.increment.bind(this));
  seen = this.increment;
  count = 0;
  increment(): number {
    return ++this.count;
  }
}
export class Sub extends C {
  override increment(): number {
    return (this.count += 10);
  }
}
`;

const dir = await mkdtemp(join(tmpdir(), 'macros-public-binding-'));
try {
  const file = join(dir, 'c.ts');
  await writeFile(file, source);
  const bundle = await rolldown({ input: file, logLevel: 'silent' });
  const { output } = await bundle.generate({});
  console.log('rolldown parses the .ts module: yes');
  const { C, Sub } = (await import(
    `data:text/javascript,${encodeURIComponent(output[0].code)}`
  )) as {
    C: new () => { count: number; seen: unknown; increment(): number };
    Sub: new () => { count: number; increment(): number };
  };
  const a = new C();
  const { increment } = a;
  increment();
  console.log('detached call counts on the instance:', a.count === 1);
  console.log('instance owns increment:', Object.hasOwn(a, 'increment'));
  const own = Object.getOwnPropertyDescriptor(a, 'increment');
  console.log(
    'own property is writable, enumerable, configurable:',
    own?.writable,
    own?.enumerable,
    own?.configurable,
  );
  console.log(
    "prototype's increment is unbound:",
    C.prototype.increment !== a.increment,
  );
  console.log(
    'a later field reads the bound function:',
    a.seen === a.increment,
  );
  console.log(
    'two instances, two functions:',
    new C().increment !== a.increment,
  );
  const s = new Sub();
  const detached = s.increment;
  detached();
  console.log("subclass's override is the bound method:", s.count === 10);
  const config = join(dir, 'tsconfig.json');
  await writeFile(
    config,
    JSON.stringify({
      compilerOptions: {
        target: 'esnext',
        module: 'esnext',
        strict: true,
        noEmit: true,
        useDefineForClassFields: true,
        noImplicitOverride: true,
      },
      files: ['c.ts'],
    }),
  );
  try {
    execFileSync('aube', ['exec', '--', 'tsc', '-p', config], {
      stdio: 'pipe',
    });
    console.log('TypeScript checks the expansion with no error: yes');
  } catch (error) {
    console.log('TypeScript:', String((error as { stdout?: Buffer }).stdout));
  }
} finally {
  await rm(dir, { recursive: true, force: true });
}
