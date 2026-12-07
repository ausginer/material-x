// The second recheck's probe of the scope check and of the value read (#579's
// fix of `recheck-1`), at the edges of the branches that the fix adds.
// Run from the repository: `node .plan/reviews/macros-1/probes/recheck-2-scopes.ts`.
const ROOT = new URL('../../../../', import.meta.url);
const { expand } = (await import(
  new URL('packages/macros/src/expand.ts', ROOT).href
)) as typeof import('../../../../packages/macros/src/expand.ts');
const { bind } = (await import(
  new URL('packages/macros/src/bind.macro.ts', ROOT).href
)) as typeof import('../../../../packages/macros/src/bind.macro.ts');

const BIND = "import { bind } from './bind.ts';\n";

const cases: Readonly<Record<string, string>> = {
  // The first recheck's two cases again.
  'a var in a static block of another class': `${BIND}export function f() {\n  class X {\n    static {\n      var bind = 1;\n    }\n  }\n  return class A {\n    @bind m() {}\n  };\n}\n`,
  'a const in a namespace': `${BIND}namespace N {\n  const bind = (v: unknown) => v;\n  export class A {\n    @bind m() {}\n  }\n}\n`,
  // A function's var, read from a class in a static block inside it.
  "a function's var, from a class in a static block": `${BIND}export function f() {\n  var bind = (v: unknown) => v;\n  class S {\n    static {\n      class A {\n        @bind m() {}\n      }\n    }\n  }\n}\n`,
  // A static block's var, read from a class in a nested static block.
  "a static block's var, from a nested static block": `${BIND}class S {\n  static {\n    var bind = (v: unknown) => v;\n    class T {\n      static {\n        class A {\n          @bind m() {}\n        }\n      }\n    }\n  }\n}\n`,
  // A static block's const: the lexical half of the static block's branch.
  "a static block's const": `${BIND}class S {\n  static {\n    const bind = (v: unknown) => v;\n    class A {\n      @bind m() {}\n    }\n  }\n}\n`,
  // A dotted namespace's const.
  "a dotted namespace's const": `${BIND}namespace N.M {\n  const bind = (v: unknown) => v;\n  export class A {\n    @bind m() {}\n  }\n}\n`,
  // An outer namespace's const, from a class in an inner namespace.
  "an outer namespace's const, from an inner namespace": `${BIND}namespace N {\n  const bind = (v: unknown) => v;\n  export namespace M {\n    export class A {\n      @bind m() {}\n    }\n  }\n}\n`,
  // An export of another declaration of the same namespace, which TypeScript
  // merges: \`bind\` in the second body is N.bind.
  'an export of a merged namespace': `${BIND}namespace N {\n  export const bind = (v: unknown) => v;\n}\nnamespace N {\n  export class A {\n    @bind m() {}\n  }\n}\n`,
  // The value read: a namespace's read keeps the import; a type read doesn't.
  "a namespace's value read": `${BIND}namespace N {\n  export const f = bind;\n}\nexport class A {\n  @bind m() {}\n}\n`,
  "an ambient namespace's type read": `${BIND}declare namespace D {\n  const f: typeof bind;\n}\nexport class A {\n  @bind m() {}\n}\n`,
};

for (const [name, source] of Object.entries(cases)) {
  // oxlint-disable-next-line no-await-in-loop -- one case at a time, in order
  const result = await expand(source, { './bind.ts': { bind } });

  console.log(`=== ${name}\n--- source\n${source}--- result`);
  console.log(
    result.code ?? `(unchanged) ${JSON.stringify(result.diagnostics)}`,
  );
}
