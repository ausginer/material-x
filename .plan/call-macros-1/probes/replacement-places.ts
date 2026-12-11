// The architect's probe of `RD-157` property 4, on #699's finding
// `reviewer-1`: the places where a call macro's replacement, written by the
// rule of `313fcbe19`, doesn't give the value that the call gives, and what
// the amended rule writes there. Each case prints the source, the expansion
// at the branch's head and what it gives, and the amended rule's text and
// what it gives. A case whose expansion is right has no amended text.
//
// Run from `packages/macros`:
// node ../../.plan/call-macros-1/probes/replacement-places.ts
import { parseSync } from 'rolldown/utils';
import { expand } from '../../../packages/macros/src/expand.ts';
import type { CallContext, Macro } from '../../../packages/macros/src/types.ts';

const replacing = (write: (context: CallContext) => string): Macro => ({
  call(context) {
    context.replace(write(context));
  },
});

const MACROS = {
  './m.ts': {
    // A literal, which the rule writes as is.
    answer: replacing(() => '42'),
    // A name, which the rule writes as is.
    key: replacing(() => 'name'),
    // A string literal, which the rule writes as is.
    client: replacing(() => "'use client'"),
    strict: replacing(() => "'use strict'"),
    // `check(x)` gives `x || 'failed'`, which the rule writes in parentheses.
    check: replacing(
      (context) =>
        `${context.source.slice(context.arguments[0]!.start, context.arguments[0]!.end)} || 'failed'`,
    ),
  },
};

/** What the module's `result` is, or the parse error, or what it throws. */
function run(code: string): string {
  const { program, errors } = parseSync('module.js', code, {
    sourceType: 'module',
  });

  if (errors.length > 0) {
    return `does not parse: ${errors[0]!.message}`;
  }

  const directives = program.body.flatMap((statement) =>
    statement.type === 'ExpressionStatement' && 'directive' in statement
      ? [statement.directive]
      : [],
  );
  const body = code.replace(/^import .*$/gmu, '').replace(/^export /gmu, '');

  try {
    const result = String(
      new Function(
        `${body}\nreturn typeof result === 'undefined' ? undefined : result;`,
      )(),
    );
    return directives.length > 0
      ? `${result}, with the directive ${JSON.stringify(directives)}`
      : result;
  } catch (error) {
    return `throws ${(error as Error).name}: ${(error as Error).message}`;
  }
}

/** A case: its name, its source, the call's value, and the amended text. */
type Case = readonly [string, string, string, string?];

const cases: readonly Case[] = [
  [
    'a statement after a line with no semicolon',
    "import { check } from './m.ts';\nconst f = (v) => 'called with ' + v\nlet result = f\ncheck('x')\nresult = typeof result\n",
    'function',
    "const f = (v) => 'called with ' + v\nlet result = f\n;('x' || 'failed')\nresult = typeof result\n",
  ],
  [
    'the start of a statement after an object literal with no semicolon',
    "import { check } from './m.ts';\nlet result = {}\ncheck('').length > 0 && (result = 'replaced')\nresult = typeof result\n",
    'string',
    "let result = {}\n;('' || 'failed').length > 0 && (result = 'replaced')\nresult = typeof result\n",
  ],
  [
    'the start of a statement after a line that ends with a semicolon',
    "import { check } from './m.ts';\nconst f = (v) => 'called with ' + v;\nlet result = f;\ncheck('x');\nresult = typeof result;\n",
    'function',
  ],
  [
    'the body of an if after a line with no semicolon',
    "import { check } from './m.ts';\nconst f = (v) => 'called with ' + v\nlet result = f\nif (true) check('x')\nresult = typeof result\n",
    'function',
  ],
  [
    'the first statement of a block',
    "import { check } from './m.ts';\nlet result = 'kept'\n{\n  check('x')\n}\n",
    'kept',
  ],
  [
    'an integer literal before a member access',
    "import { answer } from './m.ts';\nconst result = answer().toFixed(1);\n",
    '42.0',
    'const result = (42).toFixed(1);\n',
  ],
  [
    'an integer literal before a member access after a space',
    "import { answer } from './m.ts';\nconst result = answer() .toFixed(1);\n",
    '42.0',
  ],
  [
    'an integer literal before an optional member access',
    "import { answer } from './m.ts';\nconst result = answer()?.toFixed(1);\n",
    '42.0',
  ],
  [
    'an integer literal right before a name',
    "import { answer } from './m.ts';\nconst result = answer()in { 42: 1 };\n",
    'true',
    'const result = (42)in { 42: 1 };\n',
  ],
  [
    'a name right before a name',
    "import { key } from './m.ts';\nconst name = 'a';\nconst result = key()in { a: 1 };\n",
    'true',
    "const name = 'a';\nconst result = (name)in { a: 1 };\n",
  ],
  [
    'a string literal that would begin the directive prologue',
    "client()\nimport { client } from './m.ts';\nconst result = 'no directive';\n",
    'no directive',
    "('use client')\nconst result = 'no directive';\n",
  ],
  [
    "'use strict' that would begin a function's prologue, with a default parameter",
    "import { strict } from './m.ts';\nfunction g(a = 1) {\n  strict()\n  return a;\n}\nconst result = g();\n",
    '1',
    "function g(a = 1) {\n  ('use strict')\n  return a;\n}\nconst result = g();\n",
  ],
];

for (const [name, source, expected, amended] of cases) {
  const { code, diagnostics } = await expand(source, MACROS);
  console.log(`## ${name}`);
  console.log(source.trimEnd().replace(/^/gmu, '  < '));
  console.log(`  the call's value: ${expected}`);

  if (diagnostics.length > 0) {
    console.log(`  at the head: ${JSON.stringify(diagnostics)}`);
  } else {
    console.log(code!.trimEnd().replace(/^/gmu, '  > '));
    console.log(`  at the head: ${run(code!)}`);
  }

  if (amended !== undefined) {
    console.log(amended.trimEnd().replace(/^/gmu, '  = '));
    console.log(`  amended: ${run(amended)}`);
  }
}
