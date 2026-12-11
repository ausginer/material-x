// The reviewer's recheck probe of `RD-157` property 4 as amended on
// 2026-12-11: places around a call that the rows don't name. Each case prints
// the expansion, and what the expanded module gives when it runs.
//
// Run from `packages/macros`:
// node ../../.plan/reviews/call-macros-1/probes/recheck-places.ts
import { transformSync } from 'rolldown/utils';
import { expand } from '../../../../packages/macros/src/expand.ts';
import type {
  CallContext,
  Macro,
} from '../../../../packages/macros/src/types.ts';

const replacing = (write: (context: CallContext) => string): Macro => ({
  call(context) {
    context.replace(write(context));
  },
});

const argument = (context: CallContext) =>
  context.source.slice(context.arguments[0]!.start, context.arguments[0]!.end);

const MACROS = {
  './m.ts': {
    answer: replacing(() => '42'),
    key: replacing(() => "'a'"),
    name: replacing(() => 'map'),
    check: replacing((context) => `${argument(context)} || 'failed'`),
    nameOf: replacing((context) => `'${argument(context)}'`),
  },
};

function run(code: string): string {
  const js = transformSync('module.ts', code, { lang: 'ts' }).code;
  const body = js.replace(/^export /gmu, '');

  try {
    return String(new Function(`${body}\nreturn result;`)());
  } catch (error) {
    return `throws ${(error as Error).name}: ${(error as Error).message}`;
  }
}

const IMPORT = "import { answer, key, name, check, nameOf } from './m.ts';\n";

// Each case: its name, the module's text after the import, and `result` as the
// module gives it with the call's value written by hand.
const cases: ReadonlyArray<readonly [string, string, string]> = [
  [
    'after a directive with no semicolon',
    "function g() {\n  'use strict'\n  check(1)\n  return typeof this\n}\nconst result = g()\n",
    'undefined',
  ],
  [
    'after a line that ends with a comment',
    "const f = (v) => 'called with ' + v\nlet result = f // the function\ncheck('x')\nresult = typeof result\n",
    'function',
  ],
  [
    "as an if's body, after a line with no semicolon",
    "const f = (v) => 'called with ' + v\nlet result = f\nif (true) check('x')\nresult = typeof result\n",
    'function',
  ],
  [
    "as a case's statement, after one with no semicolon",
    "const f = (v) => 'called with ' + v\nlet result\nswitch (1) {\n  case 1:\n    result = f\n    check('x')\n}\nresult = typeof result\n",
    'function',
  ],
  [
    'as a labelled statement',
    "const f = (v) => 'called with ' + v\nlet result = f\nL: check('x')\nresult = typeof result\n",
    'function',
  ],
  [
    'a string as a statement after a default parameter',
    'function g(a = 1) {\n  nameOf(x)\n  return a\n}\nconst result = g()\n',
    '1',
  ],
  [
    "a name right before 'in', and a string with a space before it",
    'const map = { a: 1 }\nconst result = [key() in map, name()instanceof Object].join()\n',
    'true,true',
  ],
  [
    'a number before a member access through a space and through ?.',
    'const result = [answer() .toFixed(1), answer()?.toFixed(2)].join()\n',
    '42.0,42.00',
  ],
  [
    'a number before a template',
    'const tag = (s) => s.raw[0]\nconst result = typeof answer()`x`\n',
    'TypeError',
  ],
];

for (const [title, body, expected] of cases) {
  const { code, diagnostics } = await expand(IMPORT + body, MACROS);
  console.log(`## ${title}`);
  console.log(`  expected result: ${expected}`);

  if (diagnostics.length > 0) {
    console.log(`  diagnostics: ${JSON.stringify(diagnostics)}`);
    continue;
  }

  console.log(code!.trimEnd().replace(/^/gmu, '  > '));
  console.log(`  result: ${run(code!)}`);
}
