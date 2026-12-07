// The recheck's probe of the scope check that decides whether a decorator is
// a macro's use (#579's fix of `reviewer-4`), and of the README's quick start.
// Run from the repository: `node .plan/reviews/macros-1/probes/recheck-scopes.ts`.
import { readFile } from 'node:fs/promises';

const ROOT = new URL('../../../../', import.meta.url);
const { expand } = (await import(
  new URL('packages/macros/src/expand.ts', ROOT).href
)) as typeof import('../../../../packages/macros/src/expand.ts');
const { bind } = (await import(
  new URL('packages/macros/src/bind.macro.ts', ROOT).href
)) as typeof import('../../../../packages/macros/src/bind.macro.ts');
const { transformSync } = (await import(
  new URL('node_modules/rolldown/dist/utils-index.mjs', ROOT).href
)) as typeof import('rolldown/utils');

const BIND = "import { bind } from './bind.ts';\n";

const cases: Readonly<Record<string, string>> = {
  'a sibling function binds the name': `${BIND}function g(bind: unknown) {\n  return bind;\n}\nexport class A {\n  @bind m() {}\n}\n`,
  'an enclosing class named bind': `${BIND}export const C = class bind {\n  make() {\n    return class {\n      @bind m() {}\n    };\n  }\n};\n`,
  'a let declared after the class in its block': `${BIND}{\n  class A {\n    @bind m() {}\n  }\n  let bind = 1;\n}\n`,
  'a var in a static block of another class': `${BIND}export function f() {\n  class X {\n    static {\n      var bind = 1;\n    }\n  }\n  return class A {\n    @bind m() {}\n  };\n}\n`,
  'a const in a namespace': `${BIND}namespace N {\n  const bind = (v: unknown) => v;\n  export class A {\n    @bind m() {}\n  }\n}\n`,
};

for (const [name, source] of Object.entries(cases)) {
  // oxlint-disable-next-line no-await-in-loop -- one case at a time, in order
  const result = await expand(source, { './bind.ts': { bind } });

  console.log(`=== ${name}\n--- source\n${source}--- result`);
  console.log(
    result.code ?? `(unchanged) ${JSON.stringify(result.diagnostics)}`,
  );
}

// The README's quick start: its source expanded and stripped, beside the
// output that it shows.
const readme = await readFile(
  new URL('packages/macros/README.md', ROOT),
  'utf8',
);
const blocks = [...readme.matchAll(/```(?:ts|js)\n([\s\S]*?)```/gu)].map(
  ([, block]) => block!,
);
const quickStart = await expand(blocks[1]!, {
  '@ydinjs/macros/bind.js': { bind },
});
const stripped = transformSync('menu.ts', quickStart.code!, {
  tsconfig: {
    compilerOptions: { target: 'esnext', useDefineForClassFields: true },
  },
} as never).code;

console.log(
  `=== the README's quick start\n--- the README's output\n${blocks[2]}--- expanded and stripped\n${stripped}`,
);
