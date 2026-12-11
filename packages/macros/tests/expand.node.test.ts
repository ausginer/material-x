import { originalPositionFor, TraceMap } from '@jridgewell/trace-mapping';
import { parseSync } from 'oxc-parser';
import { transformSync } from 'rolldown/utils';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { bind } from '../src/bind.macro.ts';
import { expand } from '../src/expand.ts';
import type { DecoratorContext, Macro } from '../src/types.ts';
import { at, run, TRACE_URL, traced } from './support.ts';

// Each `parseSync` call of the expansion, counted.
vi.mock(import('oxc-parser'), async (importOriginal) => {
  const original = await importOriginal();

  return { ...original, parseSync: vi.fn(original.parseSync) };
});

const parses = vi.mocked(parseSync);

beforeEach(() => {
  parses.mockClear();
});

const BIND = { bind: { bind } };

/** Expands `source` with `@bind` and the given macros, and expects no error. */
async function expanded(
  source: string,
  macros: Readonly<Record<string, Record<string, Macro>>> = {},
): Promise<string> {
  const result = await expand(source, { ...BIND, ...macros });

  expect(result.diagnostics).toEqual([]);

  return result.code!;
}

describe('the output holds no macro', () => {
  it('should remove the decorator and its import declaration', async () => {
    await expect(
      expanded(`import { bind } from 'bind';
class A {
  @bind
  m() {}
}
`),
    ).resolves.toBe(`class A {
  m = this.m.bind(this);
  m() {}
}
`);
  });

  it("should remove only the macro's specifier from a shared declaration", async () => {
    await expect(
      expanded(`import { bind, other } from 'bind';
class A {
  @bind m() {}
}
other();
`),
    ).resolves.toBe(`import { other } from 'bind';
class A {
  m = this.m.bind(this);
  m() {}
}
other();
`);
  });

  it.each([
    [
      'one member',
      `import { bind, traced } from 'bind';
class A {
  @traced @bind m() {}
}
`,
      `class A {
  m = traced(this.m.bind(this));
  m() {}
}
`,
    ],
    [
      'two members',
      `import { bind, traced } from 'bind';
class A {
  @bind m() {}
  @traced n() {}
}
`,
      `class A {
  m = this.m.bind(this);
  n = traced(this.n);
  m() {}
  n() {}
}
`,
    ],
  ])(
    'should remove a declaration whose two macros expand, on %s',
    async (_, source, output) => {
      const traced: Macro = {
        decorator(context) {
          context.wrapInstanceValue((method) => `traced(${method})`);
        },
      };

      await expect(expanded(source, { bind: { bind, traced } })).resolves.toBe(
        output,
      );
    },
  );

  it('should keep the import when the module reads the binding as a value', async () => {
    await expect(
      expanded(`import { bind } from 'bind';
class A {
  @bind m() {}
}
export const used = bind;
`),
    ).resolves.toBe(`import { bind } from 'bind';
class A {
  m = this.m.bind(this);
  m() {}
}
export const used = bind;
`);
  });

  it('should remove the import that a type alone reads, and the strip removes the type', async () => {
    const code = await expanded(`import { bind } from 'bind';
class A {
  @bind m(): void {}
}
export let decorator: typeof bind;
`);

    expect(code).not.toContain("from 'bind'");
    expect(transformSync('a.ts', code).code).not.toMatch(/\bbind\b(?!\()/u);
  });
});

describe('@bind on a public method', () => {
  const source = `import { bind } from 'bind';
export class Counter {
  count = 0;
  read = this.increment;

  @bind
  increment() {
    this.count += 1;
    return this;
  }
}
export class Sub extends Counter {
  increment() {
    return 'sub';
  }
}
`;

  it('should put the binding field first, and leave the method', async () => {
    await expect(expanded(source)).resolves.toBe(`export class Counter {
  increment = this.increment.bind(this);
  count = 0;
  read = this.increment;

  increment() {
    this.count += 1;
    return this;
  }
}
export class Sub extends Counter {
  increment() {
    return 'sub';
  }
}
`);
  });

  it('should bind the method to each instance, and leave the prototype', async () => {
    const { Counter, Sub } = await run<{
      Counter: (new () => { increment: () => unknown; read: unknown }) & {
        prototype: { increment(): unknown };
      };
      Sub: new () => { increment(): unknown };
    }>(await expanded(source));
    const counter = new Counter();
    const { increment } = counter;

    expect([
      increment() === counter,
      Object.hasOwn(counter, 'increment'),
      Counter.prototype.increment === counter.increment,
      counter.read === counter.increment,
      new Sub().increment.call(null),
    ]).toEqual([true, true, false, true, 'sub']);
  });
});

describe('@bind on a method whose key is a literal', () => {
  const source = `import { bind } from 'bind';
export class A {
  @bind 'm'() { return this; }
  @bind 0() { return this; }
}
`;

  it('should give a field under the key as written, which reads the method by it', async () => {
    await expect(expanded(source)).resolves.toBe(`export class A {
  'm' = this['m'].bind(this);
  0 = this[0].bind(this);
  'm'() { return this; }
  0() { return this; }
}
`);
  });

  it('should bind each method to the instance, and leave the prototype', async () => {
    const { A } = await run<{
      A: (new () => Record<string | number, () => unknown>) & {
        prototype: Record<string | number, unknown>;
      };
    }>(await expanded(source));
    const instance = new A();
    const { m } = instance;
    const zero = instance[0]!;

    expect([
      m!() === instance,
      zero() === instance,
      Object.hasOwn(instance, 'm') && Object.hasOwn(instance, 0),
      A.prototype['m'] === instance['m'],
    ]).toEqual([true, true, true, false]);
  });
});

describe('@bind on a private method', () => {
  const source = `import { bind } from 'bind';
export class Counter {
  calls = 0;

  @bind #handle(value) {
    this.calls += 1;
    return [this, value];
  }

  handler() {
    return this.#handle;
  }

  call(value) {
    return this.#handle(value);
  }

  static has(object) {
    return #handle in object;
  }
}
`;

  it('should rename the method and put a binding field under its name first', async () => {
    await expect(expanded(source)).resolves.toBe(`export class Counter {
  #handle = this.#handle_1.bind(this);
  calls = 0;

  #handle_1(value) {
    this.calls += 1;
    return [this, value];
  }

  handler() {
    return this.#handle;
  }

  call(value) {
    return this.#handle(value);
  }

  static has(object) {
    return #handle in object;
  }
}
`);
  });

  it('should give one bound function per instance, which the brand check finds', async () => {
    const { Counter } = await run<{
      Counter: (new () => {
        handler(): (value: number) => unknown;
        call(value: number): unknown;
      }) & { has(object: object): boolean };
    }>(await expanded(source));
    const first = new Counter();
    const second = new Counter();
    const detached = first.handler();

    expect([
      first.handler() === detached,
      second.handler() === detached,
      detached(1),
      first.call(2),
      Counter.has(first),
      Counter.has({}),
    ]).toEqual([true, false, [first, 1], [first, 2], true, false]);
  });
});

describe('@bind refuses', () => {
  it.each([
    ['a static method', '@bind static m() {}'],
    ['a getter', '@bind get m() { return 1; }'],
    ['a setter', '@bind set m(value) {}'],
    ['an accessor', '@bind accessor m = 1;'],
    ['a field', '@bind m = 1;'],
    ['a computed key', "@bind ['m']() {}"],
    ['a call', '@bind() m() {}'],
  ])('%s with bind-target, at the decorator', async (_, member) => {
    const source = `import { bind } from 'bind';\nclass A {\n  ${member}\n}\n`;

    await expect(expand(source, BIND)).resolves.toMatchObject({
      code: undefined,
      diagnostics: [{ code: 'bind-target', pos: at(source, '@bind') }],
    });
  });

  it.each([
    ['an overload', 'class A {\n  @bind m(): void;\n  m() {}\n}'],
    [
      'an abstract method',
      'abstract class A {\n  @bind abstract m(): void;\n}',
    ],
    ['a method of a declare class', 'declare class A {\n  @bind m(): void;\n}'],
  ])(
    'a method with no body, %s, which the parser refuses first, at the decorator',
    async (_, cls) => {
      const source = `import { bind } from 'bind';\n${cls}\n`;

      await expect(expand(source, BIND)).resolves.toMatchObject({
        code: undefined,
        diagnostics: [{ code: 'macro-parse', pos: at(source, '@bind') }],
      });
    },
  );

  it('a class with bind-target, at the decorator', async () => {
    const source = `import { bind } from 'bind';\n@bind class A {}\n`;

    await expect(expand(source, BIND)).resolves.toMatchObject({
      diagnostics: [{ code: 'bind-target', pos: at(source, '@bind') }],
    });
  });
});

/** A macro that records its name and the source it read. */
function recorder(name: string, log: string[]): Macro {
  return {
    decorator(context) {
      log.push(`${name}:${context.source.length}`);
      context.insertAtBodyStart(`\n  ${name.replace(/\W/gu, '')} = 1;`);
    },
  };
}

describe('a decorator whose name an inner binding shadows', () => {
  it.each([
    [
      'a parameter',
      'function f(bind) {\n  return class {\n    @bind m() {}\n  };\n}',
    ],
    [
      'a const in a block',
      '{\n  const bind = (v) => v;\n  class C {\n    @bind m() {}\n  }\n}',
    ],
    [
      'a var of the function',
      'function f() {\n  if (true) { var bind = (v) => v; }\n  return class {\n    @bind m() {}\n  };\n}',
    ],
    [
      'a catch parameter',
      'try {} catch (bind) {\n  class C {\n    @bind m() {}\n  }\n}',
    ],
    ['the class own name', 'const C = class bind {\n  @bind m() {}\n};'],
    [
      'an enclosing class name',
      'const C = class bind {\n  make() {\n    return class {\n      @bind m() {}\n    };\n  }\n};',
    ],
    [
      'a function expression own name',
      'const f = function bind() {\n  return class {\n    @bind m() {}\n  };\n};',
    ],
    [
      'a const of a switch case',
      'switch (0) {\n  case 0:\n    const bind = (v) => v;\n    class C {\n      @bind m() {}\n    }\n}',
    ],
    [
      'a let of a for',
      'for (let bind = 0; bind < 1; bind += 1) {\n  class C {\n    @bind m() {}\n  }\n}',
    ],
    [
      'a const of a for-of',
      'for (const bind of []) {\n  class C {\n    @bind m() {}\n  }\n}',
    ],
    [
      'a const of a static block',
      'class S {\n  static {\n    const bind = (v) => v;\n    class C {\n      @bind m() {}\n    }\n  }\n}',
    ],
    [
      'a let of a static block',
      'class S {\n  static {\n    let bind = (v) => v;\n    class C {\n      @bind m() {}\n    }\n  }\n}',
    ],
    [
      'a var of a static block',
      'class S {\n  static {\n    if (true) { var bind = (v) => v; }\n    class C {\n      @bind m() {}\n    }\n  }\n}',
    ],
    [
      'a const of a namespace',
      'namespace N {\n  const bind = (v) => v;\n  export class C {\n    @bind m() {}\n  }\n}',
    ],
  ])(
    'should stay as written when %s binds it, and the import stays',
    async (_, inner) => {
      const source = `import { bind } from 'bind';\n${inner}\nclass B {\n  @bind n() {}\n}\n`;
      const code = await expanded(source);

      expect([
        code.includes('@bind m() {}'),
        code.includes('n = this.n.bind(this);'),
        code.startsWith("import { bind } from 'bind';"),
      ]).toEqual([true, true, true]);
    },
  );
});

describe('a binding of the same name in another scope', () => {
  it.each([
    [
      'a var in another class static block',
      'function f() {\n  class X {\n    static {\n      var bind = 1;\n    }\n  }\n  return class A {\n    @bind m() {}\n  };\n}',
    ],
    [
      'a const in a sibling namespace',
      'namespace M {\n  const bind = 1;\n}\nnamespace N {\n  export class A {\n    @bind m() {}\n  }\n}',
    ],
  ])('should expand the decorator when %s binds the name', async (_, inner) => {
    const code = await expanded(`import { bind } from 'bind';\n${inner}\n`);

    expect([
      code.includes('@bind'),
      code.includes('m = this.m.bind(this);'),
    ]).toEqual([false, true]);
  });

  it('should keep the import that a namespace reads as a value', async () => {
    const code = await expanded(`import { bind } from 'bind';
namespace N {
  export const f = bind;
}
class A {
  @bind m() {}
}
`);

    expect([
      code.includes('m = this.m.bind(this);'),
      code.startsWith("import { bind } from 'bind';"),
    ]).toEqual([true, true]);
  });
});

describe('order', () => {
  it('should run a member’s macros nearest first, member by member, and the class’s last', async () => {
    const log: string[] = [];
    const macros = {
      m: {
        a: recorder('a', log),
        b: recorder('b', log),
        c: recorder('c', log),
      },
    };
    const source = `import { a, b, c } from 'm';
@c class A {
  @a @b first() {}
  @c second() {}
}
`;

    await expand(source, macros);

    expect(log).toEqual(
      ['b', 'a', 'c', 'c'].map((n) => `${n}:${source.length}`),
    );
  });

  it('should parse the module once before the macros and once after them', async () => {
    await expanded(
      `import { bind } from 'bind';
class A {
  @bind m() {}
  @bind #n() {}
}
`,
      { t: { traced: traced() } },
    );

    expect(parses).toHaveBeenCalledTimes(2);
  });

  it('should name the first macro whose text does not parse', async () => {
    const broken: Macro = {
      decorator(context) {
        context.insertAtBodyStart('\n  = broken;');
      },
    };
    const source = `import { a, broken, c } from 'm';
class A {
  @a first() {}
  @broken second() {}
  @c third() {}
}
`;
    const log: string[] = [];

    await expect(
      expand(source, {
        m: { a: recorder('a', log), broken, c: recorder('c', log) },
      }),
    ).resolves.toMatchObject({
      diagnostics: [
        {
          code: 'macro-parse',
          message: expect.stringContaining("'broken' from 'm'") as string,
          pos: at(source, '@broken'),
        },
      ],
    });
  });

  it("should report a later macro's diagnostic at its place in the source", async () => {
    const failing: Macro = {
      decorator(context) {
        context.error(context.target, 'own-code', 'refused');
      },
    };
    const source = `import { bind } from 'bind';
import { failing } from 'm';
class A {
  @bind first() {}
  @failing second() {}
}
`;

    await expect(
      expand(source, { ...BIND, m: { failing } }),
    ).resolves.toMatchObject({
      diagnostics: [{ code: 'own-code', pos: at(source, '@failing') }],
    });
  });
});

/** A macro that runs `edit` with its context. */
function editing(edit: (context: DecoratorContext) => void): Macro {
  return { decorator: edit };
}

describe('edits', () => {
  it.each<[string, string, Readonly<Record<string, Macro>>]>([
    [
      'a rename of a wrapped member',
      '@bind @rename m() {}',
      { rename: editing((c) => c.rename(c.target as never, 'n')) },
    ],
    [
      'a wrap of a renamed member',
      '@rename @bind m() {}',
      { rename: editing((c) => c.rename(c.target as never, 'n')) },
    ],
    [
      'two renames of one member',
      '@rename @rename m() {}',
      { rename: editing((c) => c.rename(c.target as never, 'n')) },
    ],
    [
      "a rename of another class's member",
      '@rename m() {}\n}\nclass B {\n  other() {}',
      {
        // A member that the macro found by parsing the source itself.
        rename: editing((c) => {
          c.rename(
            {
              type: 'MethodDefinition',
              computed: false,
              key: { start: c.source.indexOf('other') },
            } as never,
            'n',
          );
        }),
      },
    ],
    [
      'a wrap of a static method',
      '@wrap static m() {}',
      { wrap: editing((c) => c.wrapInstanceValue((e) => e)) },
    ],
    [
      'a wrap of a getter',
      '@wrap get m() { return 1; }',
      { wrap: editing((c) => c.wrapInstanceValue((e) => e)) },
    ],
    [
      'a wrap of a field',
      '@wrap m = 1;',
      { wrap: editing((c) => c.wrapInstanceValue((e) => e)) },
    ],
  ])('should refuse %s with macro-edit', async (_, member, macros) => {
    const source = `import { bind } from 'bind';\nimport { rename, wrap } from 'm';\nclass A {\n  ${member}\n}\n`;

    await expect(expand(source, { ...BIND, m: macros })).resolves.toMatchObject(
      { diagnostics: [{ code: 'macro-edit' }] },
    );
  });

  it('should refuse a wrap of a class with macro-edit', async () => {
    await expect(
      expand(`import { wrap } from 'm';\n@wrap class A {}\n`, {
        m: { wrap: editing((c) => c.wrapInstanceValue((e) => e)) },
      }),
    ).resolves.toMatchObject({ diagnostics: [{ code: 'macro-edit' }] });
  });

  it("should put the insertions after the wraps' fields, in call order", async () => {
    const insert = editing((c) => {
      c.insertAtBodyStart('\n  one = 1;');
      c.insertAtBodyStart('\n  two = 2;');
    });

    await expect(
      expanded(
        `import { bind } from 'bind';
import { insert } from 'm';
class A {
  @insert first() {}
  @bind second() {}
}
`,
        { m: { insert } },
      ),
    ).resolves.toBe(`class A {
  second = this.second.bind(this);
  one = 1;
  two = 2;
  first() {}
  second() {}
}
`);
  });

  it('should map a token inside and outside the class to its place in the source', async () => {
    const source = `import { bind } from 'bind';
import { t } from 't';
const before = 1;
class A {
  @t @bind #first() { return 'inside'; }
  @bind second() {}
}
const after = 2;
`;
    const result = await expand(source, {
      ...BIND,
      t: { t: traced(TRACE_URL) },
    });
    const map = new TraceMap(result.map! as never);
    const position = (text: string) => {
      const offset = result.code!.indexOf(text);
      const lines = result.code!.slice(0, offset).split('\n');
      const found = originalPositionFor(map, {
        line: lines.length,
        column: lines.at(-1)!.length,
      });

      return [found.line, found.column];
    };
    const original = (text: string) => {
      const lines = source.slice(0, at(source, text)).split('\n');

      return [lines.length, lines.at(-1)!.length];
    };

    expect(['before', "'inside'", 'second()', 'after'].map(position)).toEqual(
      ['before', "'inside'", 'second()', 'after'].map(original),
    );
  });
});

describe('uniqueName', () => {
  const source = `import { names } from 'm';
const m_1 = 1;
class A {
  #m_1 = 1;
  m_2 = 2;
  @names m() {}
}
`;
  const names = editing((c) => {
    c.insertAtBodyStart(
      `\n  /* ${[c.uniqueName('#m'), c.uniqueName('m'), c.uniqueName('m')].join(' ')} */`,
    );
  });

  it('should give names that no member and no binding has', async () => {
    const result = await expand(source, { m: { names } });

    expect(result.code).toContain('#m_2 m_3 m_4');
  });

  it('should give the same output for one source at two paths', async () => {
    const [one, two] = await Promise.all([
      expand(source, { m: { names } }, '/one/a.ts'),
      expand(source, { m: { names } }, '/two/b.ts'),
    ]);

    expect(one.code).toBe(two.code);
  });
});

describe('addImport', () => {
  it('should add one import for two expansions, under a free name', async () => {
    await expect(
      expanded(
        `import { t } from 't';
const trace = 1;
class A {
  @t first() {}
  @t second() {}
}
`,
        { t: { t: traced() } },
      ),
    ).resolves.toBe(`import { trace as trace_1 } from "./trace.ts";
const trace = 1;
class A {
  first = trace_1(this.first);
  second = trace_1(this.second);
  first() {}
  second() {}
}
`);
  });

  it('should import it again under a free name in a class of a function whose parameter binds its name', async () => {
    await expect(
      expanded(
        `import { trace } from './trace.ts';
import { t } from 't';
export const read = trace;
export function make(trace) {
  return class A {
    @t m() {}
  };
}
`,
        { t: { t: traced() } },
      ),
    ).resolves.toBe(`import { trace as trace_1 } from "./trace.ts";
import { trace } from './trace.ts';
export const read = trace;
export function make(trace) {
  return class A {
    m = trace_1(this.m);
    m() {}
  };
}
`);
  });

  it('should follow a hashbang and the directive prologue', async () => {
    const code = await expanded(
      `#!/usr/bin/env node
'use strict';
import { t } from 't';
class A {
  @t m() {}
}
`,
      { t: { t: traced() } },
    );
    const { program } = parseSync('a.js', code);

    expect([
      code.startsWith('#!/usr/bin/env node\n'),
      (program.body[0] as { directive?: string }).directive,
      program.body[1]!.type,
    ]).toEqual([true, 'use strict', 'ImportDeclaration']);
  });
});

describe('a wrap per instance', () => {
  it('should compose the nearest decorator first, on a private and a public method', async () => {
    await expect(
      expanded(
        `import { bind } from 'bind';
import { t } from 't';
class A {
  @t @bind #onKey() {}
  @t @bind onKey() {}
  @bind @t other() {}
}
`,
        { t: { t: traced() } },
      ),
    ).resolves.toBe(`import { trace } from "./trace.ts";
class A {
  #onKey = trace(this.#onKey_1.bind(this));
  onKey = trace(this.onKey.bind(this));
  other = trace(this.other).bind(this);
  #onKey_1() {}
  onKey() {}
  other() {}
}
`);
  });

  it('should give each instance its own wrap of the bound method', async () => {
    const { A, received } = await run<{
      A: new () => { onKey: () => unknown; privateKey(): () => unknown };
      received: Array<{ name: string }>;
    }>(
      `${await expanded(
        `import { bind } from 'bind';
import { t } from 't';
export class A {
  @t @bind #onKey() { return this; }
  @t @bind onKey() { return this; }
  privateKey() { return this.#onKey; }
}
`,
        { t: { t: traced(TRACE_URL) } },
      )}export { received } from ${JSON.stringify(TRACE_URL)};\n`,
    );
    const first = new A();
    const second = new A();
    const { onKey } = first;
    const privateKey = first.privateKey();

    onKey();

    expect([
      received.slice(-4).map(({ name }) => name.startsWith('bound ')),
      onKey(),
      privateKey(),
      second.onKey(),
    ]).toEqual([
      [true, true, true, true],
      [2, first],
      [1, first],
      [1, second],
    ]);
  });
});

describe('expand', () => {
  it('should return the code, the map and the diagnostics, with macros given as modules', async () => {
    const result = await expand(
      `import { bind } from 'bind';\nclass A {\n  @bind m() {}\n}\n`,
      BIND,
    );

    expect([
      typeof result.code,
      result.map?.sources,
      result.diagnostics,
    ]).toEqual(['string', ['module.ts'], []]);
  });

  it('should refuse a sibling with no export of the name with macro-missing', async () => {
    const source = `import { unknown } from 'bind';\nclass A {\n  @unknown m() {}\n}\n`;

    await expect(expand(source, BIND)).resolves.toMatchObject({
      diagnostics: [{ code: 'macro-missing', pos: at(source, '@unknown') }],
    });
  });

  it('should expand a member of a namespace import', async () => {
    await expect(
      expanded(`import * as m from 'bind';\nclass A {\n  @m.bind m() {}\n}\n`),
    ).resolves.toBe('class A {\n  m = this.m.bind(this);\n  m() {}\n}\n');
  });
});
