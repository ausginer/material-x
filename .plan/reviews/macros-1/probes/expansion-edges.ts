// The feature proof's probe of expand() at its edges: two macros from one
// import declaration, a key that is a literal, a shadowed decorator name,
// decorators on methods with no body, and the README's quick start.
// Run from the repository: `node .plan/reviews/macros-1/probes/expansion-edges.ts`.
const ROOT = new URL('../../../../', import.meta.url);
const { expand } = (await import(
  new URL('packages/macros/src/expand.ts', ROOT).href
)) as typeof import('../../../../packages/macros/src/expand.ts');
const { bind } = (await import(
  new URL('packages/macros/src/bind.macro.ts', ROOT).href
)) as typeof import('../../../../packages/macros/src/bind.macro.ts');

const traced = {
  decorator(context: Parameters<NonNullable<typeof bind.decorator>>[0]) {
    context.wrapInstanceValue((expression) => `(${expression})`);
  },
};

const BIND = "import { bind } from './decorators.ts';\n";

const cases: Readonly<Record<string, string>> = {
  'two macros of one declaration, on one member': `import { bind, traced } from './decorators.ts';\nclass A {\n  @traced @bind m() {}\n}\n`,
  'two macros of one declaration, on two members': `import { bind, traced } from './decorators.ts';\nclass A {\n  @bind m() {}\n  @traced n() {}\n}\n`,
  'a public method whose key is a string literal': `${BIND}class A {\n  @bind 'm'() {}\n}\n`,
  'a public method whose key is a numeric literal': `${BIND}class A {\n  @bind 0() {}\n}\n`,
  'a decorator that names a parameter, which shadows the import': `${BIND}function f(bind: any) {\n  return class {\n    @bind m() {}\n  };\n}\n`,
  'an abstract method': `${BIND}abstract class A {\n  @bind abstract m(): void;\n}\n`,
  'a method of a declared class': `${BIND}declare class A {\n  @bind m(): void;\n}\n`,
  'an overload': `${BIND}class A {\n  @bind m(): void;\n  m() {}\n}\n`,
  "the README's quick start": `import { bind } from '@ydinjs/macros/bind.js';

class Menu {
  @bind
  open(): void {
    this.#visible = true;
  }

  @bind #onKey(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      this.#visible = false;
    }
  }
}
`,
};

for (const [name, source] of Object.entries(cases)) {
  // oxlint-disable-next-line no-await-in-loop -- one case at a time, in order
  const result = await expand(source, {
    './decorators.ts': { bind, traced },
    '@ydinjs/macros/bind.js': { bind },
  });

  console.log(`=== ${name}\n--- source\n${source}--- result`);
  console.log(result.code ?? JSON.stringify(result.diagnostics));
}
