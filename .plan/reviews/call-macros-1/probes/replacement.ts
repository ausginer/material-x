// The reviewer's probe of `RD-157` property 4's "the replacement means the
// same wherever the call stands", and of a call macro's `addImport`, through
// `expand()`. Each case prints the expansion, or its diagnostic, and what the
// expanded module gives when it runs, where it runs.
//
// Run from `packages/macros`:
// node ../../.plan/reviews/call-macros-1/probes/replacement.ts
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

const MACROS = {
  './m.ts': {
    // `answer()` gives `42`, a literal, which the plugin writes as is.
    answer: replacing(() => '42'),
    // `check(x)` gives `x || 'failed'`, which the plugin writes in
    // parentheses.
    check: replacing(
      (context) =>
        `${context.source.slice(context.arguments[0]!.start, context.arguments[0]!.end)} || 'failed'`,
    ),
    // `helperCall()` gives a call of `helper` from './h.ts', through
    // `addImport`.
    helperCall: replacing(
      (context) => `${context.addImport('./h.ts', 'helper')}()`,
    ),
  },
};

/** Runs the expanded module, with `./h.ts` given as a global. */
function run(code: string): string {
  const js = transformSync('module.ts', code, { lang: 'ts' }).code;
  const body = js
    .replace(/^import \{ helper \} from "\.\/h\.ts";$/mu, '')
    .replace(/^import \{ helper \} from '\.\/h\.ts';$/mu, '')
    // An import that `addImport` adds under another name reads the same value.
    .replace(
      /^import \{ helper as (\w+) \} from "\.\/h\.ts";$/mu,
      'const $1 = helper;',
    )
    .replace(/^export /gmu, '');

  try {
    return String(
      new Function('helper', `${body}\nreturn result;`)(() => 'imported'),
    );
  } catch (error) {
    return `throws ${(error as Error).name}: ${(error as Error).message}`;
  }
}

// Each case: its name, its source, and what `result` is when the call's value
// means the same as the call would.
const cases: ReadonlyArray<readonly [string, string, string]> = [
  [
    'a literal before a member access',
    "import { answer } from './m.ts';\nconst result = answer().toFixed(1);\n",
    '42.0',
  ],
  [
    'a statement after a line with no semicolon',
    "import { check } from './m.ts';\nconst f = (v) => 'called with ' + v\nlet result = f\ncheck('x')\nresult = typeof result\n",
    'function',
  ],
  [
    "addImport's existing import, where a parameter shadows it",
    "import { helper } from './h.ts';\nimport { helperCall } from './m.ts';\nconst read = helper;\nfunction g(helper) {\n  return helperCall();\n}\nconst result = g(() => 'parameter');\n",
    'imported',
  ],
];

for (const [name, source, expected] of cases) {
  const { code, diagnostics } = await expand(source, MACROS);
  console.log(`## ${name}`);
  console.log(source.trimEnd().replace(/^/gmu, '  < '));
  console.log(`  expected result: ${expected}`);

  if (diagnostics.length > 0) {
    console.log(`  diagnostics: ${JSON.stringify(diagnostics)}`);
    continue;
  }

  console.log(code!.trimEnd().replace(/^/gmu, '  > '));
  console.log(`  result: ${run(code!)}`);
}
