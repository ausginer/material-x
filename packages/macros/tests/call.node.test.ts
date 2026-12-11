import { originalPositionFor, TraceMap } from '@jridgewell/trace-mapping';
import { parseSync } from 'oxc-parser';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { bind } from '../src/bind.macro.ts';
import { expand } from '../src/expand.ts';
import type { CallContext, Macro } from '../src/types.ts';
import { at, run } from './support.ts';

// Each `parseSync` call of the expansion, counted.
vi.mock(import('oxc-parser'), async (importOriginal) => {
  const original = await importOriginal();

  return { ...original, parseSync: vi.fn(original.parseSync) };
});

const parses = vi.mocked(parseSync);

beforeEach(() => {
  parses.mockClear();
});

/** The text of a node of `context.source`. */
function text(context: CallContext, node: { start: number; end: number }) {
  return context.source.slice(node.start, node.end);
}

/** A call macro that replaces its call with what `write` gives. */
function replacing(write: (context: CallContext) => string): Macro {
  return {
    call(context) {
      context.replace(write(context));
    },
  };
}

/** `nameOf(x)` gives `'x'`: a literal, written as it is. */
const nameOf = replacing(
  (context) => `'${text(context, context.arguments[0]!)}'`,
);

/** `sum(a, b)` gives `a + b`, which the plugin writes in parentheses. */
const sum = replacing((context) =>
  context.arguments.map((argument) => text(context, argument)).join(' + '),
);

/** `point()` gives `{ x: 0 }`, which the plugin writes in parentheses. */
const point = replacing(() => '{ x: 0 }');

/** `answer()` gives `(41 + 1)`, an expression in parentheses already. */
const answer = replacing(() => '(41 + 1)');

const MACROS = { './m.ts': { nameOf, sum, point, answer } };

/** Expands `source` and expects no diagnostic. */
async function expanded(
  source: string,
  macros: Readonly<Record<string, Record<string, Macro>>> = MACROS,
  filename?: string,
): Promise<string> {
  const result = await expand(source, macros, filename);

  expect(result.diagnostics).toEqual([]);

  return result.code!;
}

describe("a call macro's use", () => {
  it.each([
    [
      'a named import',
      "import { nameOf } from './m.ts';\nexport const a = nameOf(x);\n",
    ],
    [
      'an aliased import',
      "import { nameOf as n } from './m.ts';\nexport const a = n(x);\n",
    ],
    [
      'a member of a namespace import',
      "import * as m from './m.ts';\nexport const a = m.nameOf(x);\n",
    ],
  ])('should expand a call of %s', async (_, source) => {
    await expect(expanded(source)).resolves.toBe("export const a = 'x';\n");
  });

  it('should expand where a call can stand', async () => {
    await expect(
      expanded(`import { nameOf } from './m.ts';
export const top = nameOf(a);
export function f() {
  return nameOf(b);
}
export const arrow = () => nameOf(c);
export function g(value = nameOf(d)) {
  return value;
}
export class C {
  field = nameOf(e);
  method() {
    return nameOf(f);
  }
  static {
    C.s = nameOf(g);
  }
}
`),
    ).resolves.toBe(`export const top = 'a';
export function f() {
  return 'b';
}
export const arrow = () => 'c';
export function g(value = 'd') {
  return value;
}
export class C {
  field = 'e';
  method() {
    return 'f';
  }
  static {
    C.s = 'g';
  }
}
`);
  });

  it.each([
    ['new', 'new nameOf()'],
    ['a tagged template', 'nameOf`text`'],
    ['an optional call', 'nameOf?.()'],
    ['a call of a member of the binding', 'nameOf.call(null)'],
    ['a read as a value', 'nameOf'],
  ])('should leave %s as written, with its import', async (_, use) => {
    const source = `import { nameOf } from './m.ts';\nexport const a = ${use};\n`;
    const result = await expand(source, MACROS);

    expect(result).toEqual({
      code: undefined,
      map: undefined,
      diagnostics: [],
    });
  });

  it("should run only a decorator's expansion for the decorator's own call", async () => {
    const log: string[] = [];
    const both: Macro = {
      decorator(context) {
        log.push('decorator');
        context.insertAtBodyStart('');
      },
      call(context) {
        log.push('call');
        context.replace('0');
      },
    };

    await expanded(
      "import { both } from './m.ts';\nclass A {\n  @both(x) m() {}\n}\n",
      { './m.ts': { both } },
    );

    expect(log).toEqual(['decorator']);
  });

  it.each([
    ['a parameter', 'function f(nameOf) {\n  return nameOf(x);\n}'],
    ['a const in a block', '{\n  const nameOf = (v) => v;\n  nameOf(x);\n}'],
    [
      'a var of the function',
      'function f() {\n  if (true) { var nameOf = (v) => v; }\n  return nameOf(x);\n}',
    ],
    ['a catch parameter', 'try {} catch (nameOf) {\n  nameOf(x);\n}'],
    [
      "a class's own name",
      'const C = class nameOf {\n  m() {\n    return nameOf(x);\n  }\n};',
    ],
    [
      'a function expression own name',
      'const f = function nameOf() {\n  return nameOf(x);\n};',
    ],
    [
      'a const of a switch case',
      'switch (0) {\n  case 0:\n    const nameOf = (v) => v;\n    nameOf(x);\n}',
    ],
    [
      'a let of a for',
      'for (let nameOf = (v) => v; false; ) {\n  nameOf(x);\n}',
    ],
    ['a const of a for-of', 'for (const nameOf of []) {\n  nameOf(x);\n}'],
    [
      'a const of a static block',
      'class S {\n  static {\n    const nameOf = (v) => v;\n    nameOf(x);\n  }\n}',
    ],
    [
      'a var of a static block',
      'class S {\n  static {\n    if (true) { var nameOf = (v) => v; }\n    nameOf(x);\n  }\n}',
    ],
    [
      'a const of a namespace',
      'namespace N {\n  const nameOf = (v) => v;\n  nameOf(x);\n}',
    ],
  ])(
    'should stay as written when %s binds the callee, and the import stays',
    async (_, inner) => {
      const source = `import { nameOf } from './m.ts';\n${inner}\nexport const b = nameOf(y);\n`;
      const code = await expanded(source);

      expect([
        code.includes('nameOf(x)'),
        code.includes("export const b = 'y';"),
        code.startsWith("import { nameOf } from './m.ts';"),
      ]).toEqual([true, true, true]);
    },
  );
});

describe('a called name that the macro module exports', () => {
  it('should be macro-missing at the call when its macro has no call', async () => {
    const source =
      "import { decoratorOnly } from './m.ts';\nexport const a = decoratorOnly();\n";

    await expect(
      expand(source, { './m.ts': { decoratorOnly: { decorator() {} } } }),
    ).resolves.toMatchObject({
      diagnostics: [
        {
          code: 'macro-missing',
          message: expect.stringContaining('has no call expansion') as string,
          pos: at(source, 'decoratorOnly()'),
        },
      ],
    });
  });

  it("should be an ordinary call when expand()'s macros don't name it", async () => {
    await expect(
      expand(
        "import { runtime } from './m.ts';\nexport const a = runtime();\n",
        MACROS,
      ),
    ).resolves.toEqual({ code: undefined, map: undefined, diagnostics: [] });
  });
});

describe('the replacement', () => {
  it.each([
    ['a literal as it is', 'nameOf(value)', "'value'"],
    ['an expression in parentheses', '2 * sum(1, 2)', '2 * (1 + 2)'],
    ['an object literal in parentheses', '() => point()', '() => ({ x: 0 })'],
    ['an expression already in parentheses as it is', 'answer()', '(41 + 1)'],
  ])('should write %s', async (_, use, replacement) => {
    await expect(
      expanded(
        `import * as m from './m.ts';\nexport const a = ${use.replace(/\w+\(/u, 'm.$&')};\n`,
      ),
    ).resolves.toBe(`export const a = ${replacement};\n`);
  });

  it('should give values that run', async () => {
    const code = await expanded(
      `import { answer, nameOf, point, sum } from './m.ts';
export const name = nameOf(value);
export const product = 2 * sum(1, 2);
export const make = () => point();
answer();
export default answer();
`,
      MACROS,
      'module.js',
    );
    const module = await run<{
      name: string;
      product: number;
      make: () => unknown;
      default: number;
    }>(code);

    expect([
      module.name,
      module.product,
      module.make(),
      module.default,
    ]).toEqual(['value', 6, { x: 0 }, 42]);
  });

  it.each<[string, Macro]>([
    ["doesn't replace its call", { call() {} }],
    [
      'replaces its call twice',
      {
        call(context) {
          context.replace('0');
          context.replace('1');
        },
      },
    ],
  ])('should be macro-edit at the call when a macro %s', async (_, macro) => {
    const source =
      "import { macro } from './m.ts';\nexport const a = 1 + macro();\n";

    await expect(
      expand(source, { './m.ts': { macro } }),
    ).resolves.toMatchObject({
      diagnostics: [{ code: 'macro-edit', pos: at(source, 'macro()') }],
    });
  });

  it("should report a macro's error at the node", async () => {
    const refusing: Macro = {
      call(context) {
        context.error(context.arguments[0]!, 'own-code', 'refused');
      },
    };
    const source =
      "import { refusing } from './m.ts';\nexport const a = refusing(1, second);\n";

    await expect(
      expand(source, { './m.ts': { refusing } }),
    ).resolves.toMatchObject({
      diagnostics: [{ code: 'own-code', pos: at(source, '1, second') }],
    });
  });

  it('should add one import for two uses, after a hashbang and the directive prologue, under a free name', async () => {
    const helper = replacing((context) => {
      const local = context.addImport('./helpers.ts', 'help');

      return `${local}(${text(context, context.arguments[0]!)})`;
    });

    await expect(
      expanded(
        `#!/usr/bin/env node
'use strict';
import { helper } from './m.ts';
const help = 1;
export const a = helper(1);
export const b = helper(2);
`,
        { './m.ts': { helper } },
      ),
    ).resolves.toBe(`#!/usr/bin/env node
'use strict';
import { help as help_1 } from "./helpers.ts";
const help = 1;
export const a = (help_1(1));
export const b = (help_1(2));
`);
  });

  describe('addImport where a scope binds the import’s local name', () => {
    const helperCall = replacing(
      (context) => `${context.addImport('./h.ts', 'helper')}()`,
    );

    it.each([
      [
        'a parameter',
        'export function g(helper) {\n  return helperCall();\n}\n',
        'export function g(helper) {\n  return (helper_1());\n}\n',
      ],
      [
        'a block’s constant',
        'export function g() {\n  {\n    const helper = 1;\n    return helperCall();\n  }\n}\n',
        'export function g() {\n  {\n    const helper = 1;\n    return (helper_1());\n  }\n}\n',
      ],
    ])(
      'should import it again under a free name, under %s',
      async (_, body, expected) => {
        await expect(
          expanded(
            `import { helper } from './h.ts';\nimport { helperCall } from './m.ts';\nexport const read = helper;\n${body}`,
            { './m.ts': { helperCall } },
          ),
        ).resolves.toBe(
          `import { helper as helper_1 } from "./h.ts";\nimport { helper } from './h.ts';\nexport const read = helper;\n${expected}`,
        );
      },
    );

    it('should give the existing import’s name where no scope binds it', async () => {
      await expect(
        expanded(
          "import { helper } from './h.ts';\nimport { helperCall } from './m.ts';\nexport const read = helper;\nexport const h = () => helperCall();\n",
          { './m.ts': { helperCall } },
        ),
      ).resolves.toBe(
        "import { helper } from './h.ts';\nexport const read = helper;\nexport const h = () => (helper());\n",
      );
    });
  });

  it('should give a name that no binding of the module has', async () => {
    const fresh = replacing((context) => context.uniqueName('value'));

    await expect(
      expanded(
        "import { fresh } from './m.ts';\nconst value_1 = 1;\nexport const a = [fresh(), fresh()];\n",
        { './m.ts': { fresh } },
      ),
    ).resolves.toBe(
      'const value_1 = 1;\nexport const a = [value_2, value_3];\n',
    );
  });

  it('should map a token after a replaced call, on its line and on the next, to its place in the source', async () => {
    const source = `import { sum } from './m.ts';
export const a = sum(1, 2) + after;
export const next = 1;
`;
    const result = await expand(source, MACROS);
    const map = new TraceMap(JSON.parse(result.map!.toString()) as never);
    const place = (code: string, token: string) => {
      const lines = code.slice(0, at(code, token)).split('\n');

      return { line: lines.length, column: lines.at(-1)!.length };
    };

    expect(
      ['after', 'next'].map((token) => {
        const found = originalPositionFor(map, place(result.code!, token));

        return { line: found.line, column: found.column };
      }),
    ).toEqual([place(source, 'after'), place(source, 'next')]);
  });
});

describe("the replacement's places", () => {
  /** `check(x)` gives `x || 'failed'`, which the plugin writes in parentheses. */
  const check = replacing(
    (context) => `${text(context, context.arguments[0]!)} || 'failed'`,
  );
  const PLACES = {
    './m.ts': {
      check,
      nameOf,
      integer: replacing(() => '42'),
      key: replacing(() => 'name'),
      client: replacing(() => "'use client'"),
      strict: replacing(() => "'use strict'"),
    },
  };

  /** The expansion of `body` after the macros' import, and its `result`. */
  async function placed(body: string): Promise<[string, unknown]> {
    const used = Object.keys(PLACES['./m.ts']).filter((name) =>
      body.includes(`${name}(`),
    );
    const code = await expanded(
      `import { ${used.join(', ')} } from './m.ts';\n${body}`,
      PLACES,
      'module.js',
    );
    const { result } = await run<{ result: unknown }>(code);

    return [code, result];
  }

  it.each([
    [
      'a line with no semicolon',
      "const f = (v) => 'called with ' + v\nlet result = f\ncheck('x')\nresult = typeof result\nexport { result };\n",
      "const f = (v) => 'called with ' + v\nlet result = f\n;('x' || 'failed')\nresult = typeof result\nexport { result };\n",
      'function',
    ],
    [
      'an object literal with no semicolon',
      "let result = {}\ncheck('').length > 0 && (result = 'replaced')\nresult = typeof result\nexport { result };\n",
      "let result = {}\n;('' || 'failed').length > 0 && (result = 'replaced')\nresult = typeof result\nexport { result };\n",
      'string',
    ],
  ])(
    'should put ; before a statement that starts with ( after %s',
    async (_, body, expected, result) => {
      await expect(placed(body)).resolves.toEqual([expected, result]);
    },
  );

  it.each([
    [
      'an integer before .',
      'export const result = integer().toFixed(1);\n',
      'export const result = (42).toFixed(1);\n',
      '42.0',
    ],
    [
      'an integer right before a name',
      'export const result = integer()in { 42: 1 };\n',
      'export const result = (42)in { 42: 1 };\n',
      true,
    ],
    [
      'a name right before a name',
      "const name = 'a';\nexport const result = key()in { a: 1 };\n",
      "const name = 'a';\nexport const result = (name)in { a: 1 };\n",
      true,
    ],
  ])(
    'should put in parentheses %s, which the next character would join',
    async (_, body, expected, result) => {
      await expect(placed(body)).resolves.toEqual([expected, result]);
    },
  );

  it("should put in parentheses a function's first statement that is 'use strict', which would be a directive", async () => {
    await expect(
      placed(
        'function g(a = 1) {\n  strict()\n  return a;\n}\nexport const result = g();\n',
      ),
    ).resolves.toEqual([
      "function g(a = 1) {\n  ('use strict')\n  return a;\n}\nexport const result = g();\n",
      1,
    ]);
  });

  it("should put in parentheses a module's first statement that is 'use client', and the module has no directive", async () => {
    const code = await expanded(
      "client()\nimport { client } from './m.ts';\nexport const result = 'no directive';\n",
      PLACES,
      'module.js',
    );
    const { program } = parseSync('module.js', code);

    expect([code, 'directive' in program.body[0]!]).toEqual([
      "('use client')\nexport const result = 'no directive';\n",
      false,
    ]);
  });

  it.each([
    [
      'after a line that ends with ;',
      "const f = (v) => 'called with ' + v;\nlet result = f;\ncheck('x');\nresult = typeof result;\nexport { result };\n",
      "const f = (v) => 'called with ' + v;\nlet result = f;\n('x' || 'failed');\nresult = typeof result;\nexport { result };\n",
      'function',
    ],
    [
      'as the body of an if after a line with no semicolon',
      "const f = (v) => 'called with ' + v\nlet result = f\nif (true) check('x')\nresult = typeof result\nexport { result };\n",
      "const f = (v) => 'called with ' + v\nlet result = f\nif (true) ('x' || 'failed')\nresult = typeof result\nexport { result };\n",
      'function',
    ],
    [
      "as a block's first statement",
      "let result = 'kept'\n{\n  check('x')\n}\nexport { result };\n",
      "let result = 'kept'\n{\n  ('x' || 'failed')\n}\nexport { result };\n",
      'kept',
    ],
    [
      'an integer before a space and .',
      'export const result = integer() .toFixed(1);\n',
      'export const result = 42 .toFixed(1);\n',
      '42.0',
    ],
    [
      'an integer before ?.',
      'export const result = integer()?.toFixed(1);\n',
      'export const result = 42?.toFixed(1);\n',
      '42.0',
    ],
    [
      "a string literal that isn't the whole statement",
      'let result;\nnameOf(value).length;\nexport { result };\n',
      "let result;\n'value'.length;\nexport { result };\n",
      undefined,
    ],
  ])(
    'should write the general rule’s text %s',
    async (_, body, expected, result) => {
      await expect(placed(body)).resolves.toEqual([expected, result]);
    },
  );
});

describe('importOf', () => {
  /** A macro that writes, as a string, what `importOf` gives for its argument. */
  const probe = replacing((context) => {
    const [argument] = context.arguments;
    const node =
      argument!.type === 'ArrowFunctionExpression' ? argument.body : argument!;

    return JSON.stringify(
      JSON.stringify(context.importOf(node as never) ?? null),
    );
  });

  it.each([
    [
      'a named import',
      "import { T } from './t.ts';",
      'probe(T)',
      { specifier: './t.ts', imported: 'T' },
    ],
    [
      'a default import',
      "import T from './t.ts';",
      'probe(T)',
      { specifier: './t.ts', imported: 'default' },
    ],
    [
      'a member of a namespace import',
      "import * as ns from './t.ts';",
      'probe(ns.T)',
      { specifier: './t.ts', imported: 'T' },
    ],
    ["the module's own binding", 'const T = 1;', 'probe(T)', null],
    [
      "a name that an arrow function's parameter shadows",
      "import { T } from './t.ts';",
      'probe((T) => T)',
      null,
    ],
  ])('should read %s', async (_, imports, use, read) => {
    const code = await expanded(
      `${imports}\nimport { probe } from './m.ts';\nexport const a = ${use};\n`,
      { './m.ts': { probe } },
    );

    expect(
      JSON.parse(JSON.parse(/[=] (".*");\n$/u.exec(code)![1]!) as string),
    ).toEqual(read);
  });

  it("should give a decorator macro its own decorator's import", async () => {
    let read: unknown;
    const reading: Macro = {
      decorator(context) {
        read = context.importOf(context.decorator);
        context.insertAtBodyStart('');
      },
    };

    await expanded(
      "import * as m from './m.ts';\nclass A {\n  @m.reading() x() {}\n}\n",
      { './m.ts': { reading } },
    );

    expect(read).toEqual({ specifier: './m.ts', imported: 'reading' });
  });
});

describe('a use inside another', () => {
  const inner = replacing(() => '1');
  const outer = replacing((context) => text(context, context.arguments[0]!));
  const decorate: Macro = {
    decorator(context) {
      context.insertAtBodyStart('');
    },
  };
  const NESTING = { './m.ts': { inner, outer, decorate, bind } };

  it.each([
    ['a call macro', 'export const a = outer(inner());\n', "'outer'"],
    [
      "a decorator macro's decorator",
      'class A {\n  @decorate(inner()) m() {}\n}\n',
      "'decorate'",
    ],
  ])(
    'should be macro-nested at the inner use in %s, and name both',
    async (_, body, name) => {
      const source = `import { decorate, inner, outer } from './m.ts';\n${body}`;
      const result = await expand(source, NESTING);

      expect(result.diagnostics).toEqual([
        {
          code: 'macro-nested',
          message: expect.stringMatching(
            new RegExp(`'inner'.*${name}`, 'u'),
          ) as string,
          pos: at(source, 'inner()'),
        },
      ]);
    },
  );

  it("should expand in a decorated member's body, and in the arguments of a call and a decorator that aren't macros", async () => {
    await expect(
      expanded(
        `import { bind, inner } from './m.ts';
function plain(value) {
  return () => value;
}
class A {
  @bind m() {
    return inner();
  }
  @plain(inner()) n() {}
}
export const a = plain(inner());
`,
        NESTING,
      ),
    ).resolves.toBe(`function plain(value) {
  return () => value;
}
class A {
  m = this.m.bind(this);
  m() {
    return 1;
  }
  @plain(1) n() {}
}
export const a = plain(1);
`);
  });
});

describe('order', () => {
  /** A decorator macro that inserts a field under a name of its own. */
  const named: Macro = {
    decorator(context) {
      context.insertAtBodyStart(`\n  ${context.uniqueName('x')} = 0;`);
    },
  };
  const naming = replacing((context) => context.uniqueName('x'));

  it("should run the decorators first, in iteration 1's order, and then the calls in source order", async () => {
    await expect(
      expanded(
        `import { named, naming } from './m.ts';
export const first = naming();
class A {
  @named m() {}
  @named n() {}
}
export const second = naming();
`,
        { './m.ts': { named, naming } },
      ),
    ).resolves.toBe(`export const first = x_3;
class A {
  x_1 = 0;
  x_2 = 0;
  m() {}
  n() {}
}
export const second = x_4;
`);
  });

  it('should parse the module once before the macros and once after them', async () => {
    await expanded(
      `import { named, naming } from './m.ts';
export const first = naming();
class A {
  @named m() {}
}
export const second = naming();
`,
      { './m.ts': { named, naming } },
    );

    expect(parses).toHaveBeenCalledTimes(2);
  });

  it('should name the first macro, in this order, whose text does not parse', async () => {
    const broken = replacing(() => '1 +');
    const source = `import { broken, named, naming } from './m.ts';
export const a = broken();
class A {
  @named m() {}
}
export const b = naming();
`;

    await expect(
      expand(source, { './m.ts': { broken, named, naming } }),
    ).resolves.toMatchObject({
      diagnostics: [
        {
          code: 'macro-parse',
          message: expect.stringContaining("'broken' from './m.ts'") as string,
          pos: at(source, 'broken()'),
        },
      ],
    });
  });
});

describe('imports', () => {
  it("should remove a call macro's import, and its declaration when it is empty", async () => {
    await expect(
      expanded(
        "import { nameOf, sum } from './m.ts';\nimport { other } from './m.ts';\nexport const a = [nameOf(x), other];\n",
      ),
    ).resolves.toBe(
      "import { sum } from './m.ts';\nimport { other } from './m.ts';\nexport const a = ['x', other];\n",
    );
  });

  it('should keep the import that the module reads as a value', async () => {
    await expect(
      expanded(
        "import { nameOf } from './m.ts';\nexport const a = nameOf(x);\nexport const g = nameOf;\n",
      ),
    ).resolves.toBe(
      "import { nameOf } from './m.ts';\nexport const a = 'x';\nexport const g = nameOf;\n",
    );
  });

  it('should keep a namespace import whose other member the module reads', async () => {
    await expect(
      expanded(
        "import * as m from './m.ts';\nexport const a = m.nameOf(x);\nexport const b = m.other;\n",
      ),
    ).resolves.toBe(
      "import * as m from './m.ts';\nexport const a = 'x';\nexport const b = m.other;\n",
    );
  });

  it("should keep an argument's import that the replacement doesn't read", async () => {
    await expect(
      expanded(
        "import { nameOf } from './m.ts';\nimport { T } from './t.ts';\nexport const a = nameOf(T);\n",
      ),
    ).resolves.toBe("import { T } from './t.ts';\nexport const a = 'T';\n");
  });
});
