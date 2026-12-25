import { createHash } from 'node:crypto';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { isAbsolute, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { rolldown } from 'rolldown';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { CODE } from '../src/diagnostics.ts';
import { lowerForAnalysis, viteTraitsPlugin } from '../src/plugin.ts';
import { FIXTURES, fixtureId, transform } from './helpers.ts';

const HEADER = `import { compose, trait, bound, type Composed, type Bound } from '@ydinjs/core/traits/composition.js';
import { AnyElement, attribute, converters } from '@ydinjs/core/traits/attribute-traits.js';
import { Bool, Str } from '@ydinjs/core/attribute.js';
import { Base } from './base.ts';
import { Checkable } from './checkable.ts';
`;

/**
 * Transforms a module that exists only in memory, beside the fixtures, with
 * `others` as more such modules by name.
 */
function run(
  body: string,
  others: Readonly<Record<string, string>> = {},
  name = 'virtual.ts',
) {
  const id = fixtureId(name);
  const files = Object.fromEntries([
    [id, `${HEADER}${body}`],
    ...Object.entries(others).map(([name, code]) => [
      fixtureId(name),
      name.endsWith('.ts') ? `${HEADER}${code}` : code,
    ]),
  ]);

  return transform(id, { files });
}

/** A trait class in the module, `class Name extends AnyElement`. */
function traitClass(name: string, body: string): string {
  return `@trait\nexport class ${name} extends AnyElement {\n${body}\n}\n`;
}

/** A component of `traits`, named `Foo`, with `body`. */
function component(traits: string, body = ''): string {
  return `const FooBase: Composed<typeof Base, [${traits}]> = compose(Base);\nexport class Foo extends FooBase {\n${body}\n}\n`;
}

describe('build errors', () => {
  const cases: ReadonlyArray<readonly [string, string, string]> = [
    [
      'an exported composition',
      CODE.COMPOSITION_SHAPE,
      'export const FooBase: Composed<typeof Base, [typeof Checkable]> = compose(Base);\nexport class Foo extends FooBase {}\n',
    ],
    [
      'compose() in a heritage clause',
      CODE.COMPOSITION_SHAPE,
      'export class Foo extends compose(Base) {}\n',
    ],
    [
      'a composition that two classes extend',
      CODE.COMPOSITION_SHAPE,
      'const FooBase: Composed<typeof Base, [typeof Checkable]> = compose(Base);\nexport class Foo extends FooBase {}\nexport class Bar extends FooBase {}\n',
    ],
    [
      "a trait's own composition without its annotation",
      CODE.COMPOSITION_SHAPE,
      'const TBase: Bound<object> = bound();\nconst TOver = compose(TBase);\n@trait\nexport class Over extends TOver {}\n',
    ],
    [
      "a trait's own composition that is exported",
      CODE.COMPOSITION_SHAPE,
      'const TBase: Bound<object> = bound();\nexport const TOver: Composed<typeof TBase, [typeof Checkable]> = compose(TBase);\n@trait\nexport class Over extends TOver {}\n',
    ],
    [
      'a list element that is not typeof T',
      CODE.TRAIT_LIST,
      component('typeof Checkable, string'),
    ],
    [
      'a list alias that refers to itself',
      CODE.TRAIT_LIST,
      `type Loop = readonly [...Loop];\n${component('...Loop')}`,
    ],
    [
      'a class that is not a trait',
      CODE.TRAIT_UNRESOLVED,
      `class Plain {}\n${component('typeof Plain')}`,
    ],
    [
      'a trait member that uses super',
      CODE.TRAIT_MEMBER,
      `${traitClass('Calls', '  run(): unknown { return super.toString(); }')}${component('typeof Calls')}`,
    ],
    [
      'an empty trait static block',
      CODE.TRAIT_MEMBER,
      `@trait\nexport class Empty extends AnyElement {\n  static {}\n}\n${component('typeof Empty')}`,
    ],
    [
      'a trait static block with a statement',
      CODE.TRAIT_MEMBER,
      `@trait\nexport class Busy extends AnyElement {\n  static {\n    console.log(1);\n  }\n}\n${component('typeof Busy')}`,
    ],
    [
      'a trait instance field',
      CODE.TRAIT_FIELD,
      `${traitClass('Counted', '  count = 0;')}${component('typeof Counted')}`,
    ],
    [
      "a trait's lone getter over an earlier trait's pair",
      CODE.TRAIT_ACCESSOR_HALF,
      `${traitClass('Getter', '  get checked(): boolean { return true; }')}${component('typeof Checkable, typeof Getter')}`,
    ],
    [
      'a tuple static',
      CODE.STATIC_KIND,
      `${traitClass('Tuple', "  static readonly names: readonly ['a'] = ['a'];")}${component('typeof Tuple')}`,
    ],
    [
      'a class-instance static',
      CODE.STATIC_KIND,
      `${traitClass('Mapped', '  static readonly names: ReadonlyMap<string, string> = new Map();')}${component('typeof Mapped')}`,
    ],
    [
      'a static that two traits give different kinds',
      CODE.STATIC_KIND_MISMATCH,
      `${traitClass('Listed', "  static readonly names: readonly string[] = ['a'];")}${traitClass('Keyed', '  static readonly names: Readonly<{ a: number }> = { a: 1 };')}${component('typeof Listed, typeof Keyed')}`,
    ],
    [
      "the component's lone getter over a trait's pair",
      CODE.CLASS_ACCESSOR_HALF,
      component(
        'typeof Checkable',
        '  override get checked(): boolean { return true; }',
      ),
    ],
    [
      "super.key for a trait's key",
      CODE.CLASS_SUPER_TRAIT_MEMBER,
      component(
        'typeof Checkable',
        '  run(): boolean { return super.checked; }',
      ),
    ],
    [
      'a computed super member',
      CODE.CLASS_COMPUTED_SUPER,
      component(
        'typeof Checkable',
        "  run(): unknown { return super['checked']; }",
      ),
    ],
    [
      'an accessor without @attribute in an attribute trait',
      CODE.ATTRIBUTE_ACCESSOR,
      '@trait\nexport class Missing extends AnyElement {\n  @attribute(Bool) accessor open!: boolean;\n  accessor label!: string | null;\n}\n',
    ],
    [
      'an accessor with an initializer',
      CODE.ATTRIBUTE_ACCESSOR,
      '@trait\nexport class Initialized extends AnyElement {\n  @attribute(Bool) accessor open = false;\n}\n',
    ],
  ];

  it.each(cases)('should fail the build for %s', async (_, code, body) => {
    await expect(run(body)).rejects.toMatchObject({ code });
  });

  describe('trait-decorator', () => {
    const misuses: ReadonlyArray<readonly [string, string, string]> = [
      [
        'a call of the decorator',
        '@trait()\nexport class Called extends AnyElement {}\n',
        '@trait()',
      ],
      [
        'a call of the decorator with an argument',
        "@trait('Named')\nexport class Named extends AnyElement {}\n",
        '@trait(',
      ],
      [
        'the decorator on a class expression',
        'export const Expressed = @trait class extends AnyElement {};\n',
        '@trait',
      ],
      [
        'the decorator on a nested class',
        'export function make(): unknown {\n  @trait\n  class Inner extends AnyElement {}\n  return Inner;\n}\n',
        '@trait',
      ],
      [
        'the decorator on a member',
        'export class Host {\n  @trait\n  run(): void {}\n}\n',
        '@trait',
      ],
      [
        'the decorator beside another decorator',
        'const sealed = (_value: unknown, _context: unknown): void => {};\n@sealed\n@trait\nexport class Sealed extends AnyElement {}\n',
        '@trait',
      ],
      [
        'the decorator twice',
        '@trait\n@trait\nexport class Twice extends AnyElement {}\n',
        '@trait',
      ],
      [
        'a call of trait in a static block',
        'export class Old extends AnyElement {\n  static {\n    trait(this);\n  }\n}\n',
        'trait(this)',
      ],
      ['a re-export of trait', 'export { trait };\n', 'trait }'],
      ['trait passed as a value', 'export const decorate = trait;\n', 'trait;'],
    ];

    it.each(misuses)(
      'should fail the build at the decorator for %s',
      async (_, body, marker) => {
        await expect(run(body)).rejects.toMatchObject({
          code: CODE.TRAIT_DECORATOR,
          pos: HEADER.length + body.indexOf(marker),
        });
      },
    );
  });

  describe('attribute-decorator', () => {
    const TRAIT = '@trait\nexport class Open extends AnyElement {\n';
    const misuses: ReadonlyArray<readonly [string, string, string]> = [
      [
        'the decorator not called',
        `${TRAIT}  @attribute accessor open!: boolean;\n}\n`,
        '@attribute',
      ],
      [
        'the decorator called with no converter',
        `${TRAIT}  @attribute() accessor open!: boolean;\n}\n`,
        '@attribute',
      ],
      [
        'the decorator called with two arguments',
        `${TRAIT}  @attribute(Bool, Str) accessor open!: boolean;\n}\n`,
        '@attribute',
      ],
      [
        'the decorator called with a spread',
        `const CONVERTERS = [Bool];\n${TRAIT}  @attribute(...CONVERTERS) accessor open!: boolean;\n}\n`,
        '@attribute',
      ],
      [
        'a converter that is a call',
        `${TRAIT}  @attribute(make()) accessor open!: boolean;\n}\n`,
        'make()',
      ],
      [
        'the decorator on a class',
        '@trait\n@attribute(Bool)\nexport class Open extends AnyElement {}\n',
        '@attribute',
      ],
      [
        'the decorator on a field',
        `${TRAIT}  @attribute(Bool) open!: boolean;\n}\n`,
        '@attribute',
      ],
      [
        'the decorator on a method',
        `${TRAIT}  @attribute(Bool) open(): void {}\n}\n`,
        '@attribute',
      ],
      [
        'the decorator on a getter',
        `${TRAIT}  @attribute(Bool) get open(): boolean { return true; }\n}\n`,
        '@attribute',
      ],
      [
        'the decorator on a static accessor',
        `${TRAIT}  @attribute(Bool) static accessor open: boolean;\n}\n`,
        '@attribute',
      ],
      [
        'the decorator on a private accessor',
        `${TRAIT}  @attribute(Bool) accessor #open!: boolean;\n}\n`,
        '@attribute',
      ],
      [
        'the decorator in a class that @trait does not decorate',
        'export class Plain extends AnyElement {\n  @attribute(Bool) accessor open!: boolean;\n}\n',
        '@attribute',
      ],
      [
        'the decorator in a class with a second class decorator',
        `const sealed = (_value: unknown, _context: unknown): void => {};\n@sealed\n${TRAIT}  @attribute(Bool) accessor open!: boolean;\n}\n`,
        '@attribute',
      ],
      [
        'the decorator in a class expression',
        'export const Expressed = @trait class extends AnyElement {\n  @attribute(Bool) accessor open!: boolean;\n};\n',
        '@attribute',
      ],
      [
        'the decorator in a nested class',
        'export function make(): unknown {\n  @trait\n  class Inner extends AnyElement {\n    @attribute(Bool) accessor open!: boolean;\n  }\n  return Inner;\n}\n',
        '@attribute',
      ],
      [
        'the decorator twice on one accessor',
        `${TRAIT}  @attribute(Bool) @attribute(Bool) accessor open!: boolean;\n}\n`,
        '@attribute',
      ],
      [
        'the decorator beside another decorator on the accessor',
        `const sealed = (_value: unknown, _context: unknown): void => {};\n${TRAIT}  @sealed @attribute(Bool) accessor open!: boolean;\n}\n`,
        '@attribute',
      ],
      [
        'a call of attribute in a static block',
        `${TRAIT}  static {\n    attribute(Bool);\n  }\n}\n`,
        'attribute(Bool);',
      ],
      ['a re-export of attribute', 'export { attribute };\n', 'attribute }'],
      [
        'attribute passed as a value',
        'export const declare = attribute;\n',
        'attribute;',
      ],
    ];

    it.each(misuses)(
      'should fail the build at the decorator for %s',
      async (_, body, marker) => {
        await expect(run(body)).rejects.toMatchObject({
          code: CODE.ATTRIBUTE_DECORATOR,
          pos: HEADER.length + body.indexOf(marker),
        });
      },
    );

    const BARE = `${TRAIT}  @attribute accessor open!: boolean;\n}\n`;

    it("should reach a bare @attribute through the flattener's loader", () => {
      expect(() =>
        lowerForAnalysis(fixtureId('virtual-bare.ts'), `${HEADER}${BARE}`),
      ).toThrow(expect.objectContaining({ code: CODE.ATTRIBUTE_DECORATOR }));
    });

    it("should reach a bare @attribute through layer (b)'s transform", () => {
      const [attributesPlugin] = viteTraitsPlugin();
      // oxlint-disable-next-line typescript/no-unsafe-type-assertion
      const hook = attributesPlugin!.transform as (
        this: unknown,
        code: string,
        id: string,
      ) => unknown;
      const context = {
        error: (error: Readonly<{ message: string }>): never => {
          throw new Error(error.message);
        },
        getCombinedSourcemap: () => ({ version: 3, sources: [], mappings: '' }),
      };

      expect(() =>
        hook.call(context, `${HEADER}${BARE}`, fixtureId('virtual-bare.ts')),
      ).toThrow(CODE.ATTRIBUTE_DECORATOR);
    });
  });

  describe('attribute-converters', () => {
    const misuses: ReadonlyArray<readonly [string, string, string]> = [
      [
        'converters not called',
        'export const read = converters;\n',
        'converters;',
      ],
      [
        'converters called with no argument',
        'export const table = converters();\n',
        'converters()',
      ],
      [
        'converters called with two arguments',
        'export const table = converters(Checkable, Checkable);\n',
        'converters(',
      ],
      [
        'converters called with a member expression',
        'export const table = converters(Checkable.prototype);\n',
        'converters(',
      ],
      ['a re-export of converters', 'export { converters };\n', 'converters }'],
      [
        'a class that is not a trait',
        'class Plain {}\nexport const table = converters(Plain);\n',
        'Plain);',
      ],
      [
        'a trait with no @attribute accessor',
        `${traitClass('Plain', '')}export const table = converters(Plain);\n`,
        'Plain);',
      ],
      [
        'a name the module neither declares nor imports',
        'export const table = converters(Missing);\n',
        'Missing);',
      ],
    ];

    it.each(misuses)(
      'should fail the build at the use for %s',
      async (_, body, marker) => {
        await expect(run(body)).rejects.toMatchObject({
          code: CODE.ATTRIBUTE_CONVERTERS,
          pos: HEADER.length + body.indexOf(marker),
        });
      },
    );
  });

  it('should fail the build for a trait member that parses to another tree in TypeScript', async () => {
    await expect(
      run(
        `import type { Compare } from '@fixture/forwarding/compare.mjs';\n${component('typeof Compare')}`,
        {
          // Another package's built trait. It is kept out of the fixture
          // files, whose formatter would drop the parentheses.
          'packages/forwarding/compare.mjs': [
            "const $compare = Symbol('Compare');",
            'class Compare {',
            '  static [Symbol.hasInstance](o) {',
            '    return o != null && o[$compare] === true;',
            '  }',
            '  compare(a, b, c) {',
            '    return a < b > (c);',
            '  }',
            '}',
            'export { $compare, Compare };',
          ].join('\n'),
        },
      ),
    ).rejects.toMatchObject({ code: CODE.TRAIT_SOURCE_LANGUAGE });
  });

  it("should fail the build for a member that reads a global the component's module binds", async () => {
    await expect(
      run(
        `import { Global } from './virtual-global.ts';\nconst structuredClone = 1;\n${component('typeof Global')}`,
        {
          'virtual-global.ts': traitClass(
            'Global',
            '  run(): unknown { return structuredClone(1); }',
          ),
        },
      ),
    ).rejects.toMatchObject({ code: CODE.TRAIT_BINDING_SHADOWED });
  });
});

/** A trait with a constructor, which turns on the component's rules. */
const MADE = traitClass('Made', '  constructor() {\n    super();\n  }');

/**
 * The cases of `code`, each a body after the header and the marker the
 * diagnostic's position is at: its first occurrence, or its last when the
 * case says so.
 */
type PositionCase = readonly [string, string, string, 'last'?];

/** Each case fails the build with `code` at its marker. */
function itFailsAt(code: string, cases: readonly PositionCase[]): void {
  const positioned = cases.map(
    ([name, body, marker, which]): readonly [string, string, number] => [
      name,
      body,
      which === 'last' ? body.lastIndexOf(marker) : body.indexOf(marker),
    ],
  );

  it.each(positioned)(
    'should fail the build at the token for %s',
    async (_, body, offset) => {
      await expect(run(body)).rejects.toMatchObject({
        code,
        pos: HEADER.length + offset,
      });
    },
  );
}

describe("a trait's private members", () => {
  describe('trait-field', () => {
    itFailsAt(CODE.TRAIT_FIELD, [
      [
        'a public instance field',
        `${traitClass('Counted', '  count = 0;')}${component('typeof Counted')}`,
        'count = 0',
      ],
    ]);
  });

  describe('trait-member', () => {
    const reads = (body: string): string =>
      `${traitClass('Private', `  #x = 1;\n${body}`)}${component('typeof Private')}`;
    const initialized = (value: string): string =>
      `${traitClass('Private', `  #x = ${value};\n  get x(): unknown { return this.#x; }`)}${component('typeof Private')}`;

    itFailsAt(CODE.TRAIT_MEMBER, [
      [
        'a static private field',
        `${traitClass('Registry', '  static #registry = new Map();')}${component('typeof Registry')}`,
        'static #registry',
      ],
      [
        'a static private method',
        `${traitClass('Maker', '  static #make(): number { return 1; }')}${component('typeof Maker')}`,
        'static #make',
      ],
      [
        "another object's private name",
        reads(
          '  same(other: Private): boolean { return other.#x === this.#x; }',
        ),
        '#x ===',
      ],
      [
        'a private name in an in test',
        reads('  has(o: object): boolean { return #x in o; }'),
        '#x in o',
      ],
      [
        'this.#x in a nested function',
        reads(
          '  run(): unknown { return [1].map(function (this: Private) { return this.#x; }); }',
        ),
        '#x; }',
      ],
      ['super in an initializer', initialized('super.toString()'), 'super'],
      [
        'arguments in an initializer',
        initialized('arguments.length'),
        'arguments',
      ],
      ['this in an initializer', initialized('this.constructor'), 'this'],
      [
        'this in an arrow function in an initializer',
        initialized('() => this'),
        'this',
      ],
      [
        'this in a nested function in an initializer',
        initialized('function (this: unknown) { return this; }'),
        'this;',
      ],
      [
        'an initializer the walker does not model',
        initialized('class {}'),
        'class {}',
      ],
      [
        'this in the initializer of a field that nothing references',
        `${traitClass('Unread', '  #unread = this.constructor;')}${component('typeof Unread')}`,
        'this',
      ],
      [
        'this.#x in a static member',
        reads('  static peek(o: Private): unknown { return this.#x; }'),
        '#x; }',
      ],
    ]);
  });

  it('should fail the build for a renamed name that the component already declares', async () => {
    const hash = createHash('sha1')
      .update('')
      .update('\0')
      .update('Private')
      .digest('hex')
      .slice(0, 8);

    await expect(
      run(
        `${traitClass('Private', '  #x = 1;\n  get x(): number { return this.#x; }')}${component('typeof Private', `  #x_${hash} = 2;`)}`,
      ),
    ).rejects.toMatchObject({ code: CODE.TRAIT_BINDING_SHADOWED });
  });

  it('should leave an unreferenced private field out of the component', async () => {
    const { code } = await run(
      `${traitClass('Branded', '  #brand!: true;\n  get on(): boolean {\n    return true;\n  }')}${component('typeof Branded')}`,
    );

    expect(code.slice(code.indexOf('export class Foo'))).toBe(
      'export class Foo extends Base {\n  get on(): boolean {\n    return true;\n  }\n  static {\n    __mxflat_impl(this, $branded);\n  }\n\n\n}\n',
    );
  });
});

describe("a trait's constructor", () => {
  const made = (body: string): string =>
    `${traitClass('Made', `  ${body}`)}${component('typeof Made')}`;

  describe('trait-member', () => {
    itFailsAt(CODE.TRAIT_MEMBER, [
      ['a parameter', made('constructor(x: number) { super(); }'), 'x: number'],
      [
        'a parameter property',
        made('constructor(readonly x: number) { super(); }'),
        'readonly x',
      ],
      [
        'no first super()',
        made('constructor() { console.log(1); }'),
        '{ console',
      ],
      [
        'super() with an argument',
        made('constructor() { super(1); }'),
        'super(1)',
      ],
      [
        'a statement before super()',
        made('constructor() { console.log(1); super(); }'),
        'console.log(1); super',
      ],
      [
        'a second super',
        made('constructor() { super(); super(); }'),
        'super',
        'last',
      ],
      [
        'arguments',
        made('constructor() { super(); console.log(arguments); }'),
        'arguments',
      ],
      [
        'new.target',
        made('constructor() { super(); console.log(new.target); }'),
        'new.target',
      ],
      ['a bare return', made('constructor() { super(); return; }'), 'return;'],
      [
        'return with a value',
        made('constructor() { super(); return {}; }'),
        'return {}',
      ],
    ]);
  });

  it("should accept a return in a nested function of a trait's constructor", async () => {
    await expect(
      run(
        made(
          'constructor() { super(); const f = (): number => { return 1; }; const g = function (): number { return 2; }; f(); g(); }',
        ),
      ),
    ).resolves.toBeDefined();
  });

  describe('component-constructor', () => {
    const over = (body: string): string =>
      `${MADE}${component('typeof Made', `  ${body}`)}`;

    itFailsAt(CODE.COMPONENT_CONSTRUCTOR, [
      ['no super() call', over('constructor() {}'), 'constructor() {}', 'last'],
      [
        'two super() calls',
        over('constructor() { super(); super(); }'),
        'super()',
        'last',
      ],
      [
        'a super() call in each branch of an if',
        over(
          'constructor(flag: boolean) { if (flag) { super(); } else { super(); } }',
        ),
        'super()',
        'last',
      ],
      [
        'a super() call in an arrow function',
        over('constructor() { const f = () => super(); f(); }'),
        'super()',
        'last',
      ],
      [
        'a super() call in a sequence',
        over('constructor() { super(), (this.x = 1); }'),
        'super()',
        'last',
      ],
      [
        'a super() call in a declaration',
        over('constructor() { const self = super(); }'),
        'super()',
        'last',
      ],
    ]);
  });

  it("should fail the build for a body that reads a name the component's constructor binds", async () => {
    await expect(
      run(
        `${traitClass('Queued', '  constructor() {\n    super();\n    queueMicrotask(() => {});\n  }')}${component('typeof Queued', '  constructor(queueMicrotask: unknown) {\n    super();\n  }')}`,
      ),
    ).rejects.toMatchObject({ code: CODE.TRAIT_BINDING_SHADOWED });
  });

  describe('trait-list', () => {
    /** A trait `name` that composes `list`. */
    const composing = (name: string, list: string): string =>
      `const T${name}: Composed<typeof TBase, [${list}]> = compose(TBase);\n@trait\nexport class ${name} extends T${name} {}\n`;

    it.each([
      [
        "names the trait whose list it is, and not the one that composes that trait, for an element that isn't typeof T",
        `${composing('Inner', 'string')}${composing('Outer', 'typeof Inner')}`,
        'typeof Outer',
        /^in the list of Inner, from .*virtual\.ts: a list element is/u,
      ],
      [
        'names the last trait of a cycle for a trait that composes itself through another',
        `${composing('First', 'typeof Second')}${composing('Second', 'typeof First')}`,
        'typeof First',
        /^in the list of Second, from .*virtual\.ts: First composes itself/u,
      ],
      [
        "names no trait for the component's own list",
        composing('Outer', 'typeof Checkable'),
        'typeof Outer, string',
        /^a list element is/u,
      ],
    ])('should give an error that %s', async (_, traits, list, message) => {
      await expect(
        run(
          `const TBase: Bound<object> = bound();\n${traits}${component(list)}`,
        ),
      ).rejects.toMatchObject({
        code: CODE.TRAIT_LIST,
        message: expect.stringMatching(message) as string,
      });
    });

    it('should fail the build for a trait with a constructor that a source base already composes', async () => {
      await expect(
        run(
          `${MADE}const InnerBase: Composed<typeof Base, [typeof Made]> = compose(Base);\nexport class Inner extends InnerBase {}\nconst FooBase: Composed<typeof Inner, [typeof Made]> = compose(Inner);\nexport class Foo extends FooBase {}\n`,
        ),
      ).rejects.toMatchObject({ code: CODE.TRAIT_LIST });
    });

    it('should fail the build for a trait with a constructor that a built base already composes', async () => {
      await expect(
        run(
          `import type { Stateful } from '@fixture/forwarding/stateful.mjs';\nimport { BuiltBase } from '@fixture/forwarding/built-base.mjs';\nconst FooBase: Composed<typeof BuiltBase, [typeof Stateful]> = compose(BuiltBase);\nexport class Foo extends FooBase {}\n`,
          {
            // A flattened component as its package's build emits it.
            'packages/forwarding/built-base.mjs': [
              "import { impl as __mxflat_impl } from '@ydinjs/core/traits/composition.js';",
              "import { $stateful as __mxflat_lnk_35ace9d8 } from './stateful.mjs';",
              'class BuiltBase {',
              '  static {',
              '    __mxflat_impl(this, __mxflat_lnk_35ace9d8);',
              '  }',
              '}',
              'export { BuiltBase };',
            ].join('\n'),
          },
        ),
      ).rejects.toMatchObject({ code: CODE.TRAIT_LIST });
    });

    it("should fail the build for a trait with a constructor over a chain it can't read", async () => {
      await expect(
        run(
          `${MADE}const Mixed = ((base: typeof Base) => base)(Base);\nconst FooBase: Composed<typeof Mixed, [typeof Made]> = compose(Mixed);\nexport class Foo extends FooBase {}\n`,
        ),
      ).rejects.toMatchObject({ code: CODE.TRAIT_LIST });
    });

    it('should accept a trait with only an unreferenced private field that the base composes', async () => {
      const branded = traitClass(
        'Branded',
        '  #brand!: true;\n  get on(): boolean {\n    return true;\n  }',
      );

      await expect(
        run(
          `${branded}const InnerBase: Composed<typeof Base, [typeof Branded]> = compose(Base);\nexport class Inner extends InnerBase {}\nconst FooBase: Composed<typeof Inner, [typeof Branded]> = compose(Inner);\nexport class Foo extends FooBase {}\n`,
        ),
      ).resolves.toBeDefined();
    });
  });

  it("should drop super() and put one block per body after the component's super()", async () => {
    const { code } = await run(
      `${MADE}${traitClass('Other', "  constructor() {\n    super();\n    console.log('other');\n  }")}${component('typeof Made, typeof Other', "  constructor() {\n    super();\n    console.log('own');\n  }")}`,
    );

    expect(code.slice(code.indexOf('export class Foo'))).toBe(
      "export class Foo extends Base {\n  static {\n    __mxflat_impl(this, $made, $other);\n  }\n\n  constructor() {\n    super();\n    {\n    }\n    {\n    console.log('other');\n  }\n    console.log('own');\n  }\n}\n",
    );
  });

  it("should leave the component's constructor as it is when no trait has a constructor", async () => {
    const own = '  constructor() {\n    super();\n    console.log(this);\n  }';
    const { code } = await run(
      `${traitClass('Private', '  #x = 1;\n  get x(): number { return this.#x; }')}${component('typeof Private', own)}`,
    );

    expect(code).toContain(`\n${own}\n}`);
  });
});

describe("a component's field initializers", () => {
  const over = (traits: string, body: string): string =>
    `${MADE}${component(traits, `  ${body}`)}`;

  describe('component-field', () => {
    itFailsAt(CODE.COMPONENT_FIELD, [
      [
        'this directly',
        over('typeof Made', 'readonly x = this.constructor;'),
        'this',
        'last',
      ],
      [
        'this in an arrow function',
        over('typeof Made', 'readonly onClick = () => this.toString();'),
        'this',
        'last',
      ],
      [
        'this in an arrow function that a callee calls',
        over('typeof Made', 'readonly names = [1].map(() => this.toString());'),
        'this',
        'last',
      ],
      [
        'this in a nested function',
        over(
          'typeof Made',
          'readonly f = function (this: unknown) { return this; };',
        ),
        'this;',
      ],
      [
        'this in an object method',
        over('typeof Made', 'readonly o = { m(): unknown { return this; } };'),
        'this;',
      ],
      [
        'super.method()',
        over('typeof Made', 'readonly s = super.toString();'),
        'super.toString',
      ],
      [
        "this in an accessor field's initializer",
        over('typeof Made', 'accessor a = this.toString();'),
        'this',
        'last',
      ],
    ]);
  });

  it('should place the error of a field with no value at the field', async () => {
    const source = `${traitClass('Told', "  describe(): string { return 'told'; }")}${component('typeof Told', '  readonly own = 1;\n  describe!: () => string;')}`;

    await expect(run(source)).rejects.toMatchObject({
      code: CODE.COMPONENT_FIELD,
      message:
        "the component's field describe has no value, and trait Told supplies the key; write declare to change only its type, or give the field a value",
      pos: `${HEADER}${source}`.indexOf('describe!'),
    });
  });

  it('should accept an initializer without this or super, and a static field that reads this', async () => {
    await expect(
      run(
        over(
          'typeof Made',
          'readonly cache = new Map();\n  static self = this;',
        ),
      ),
    ).resolves.toBeDefined();
  });

  it('should keep a this initializer as it is when no trait has a constructor', async () => {
    const { code } = await run(
      component(
        'typeof Checkable',
        '  readonly onClick = () => this.toString();',
      ),
    );

    expect(code).toContain('  readonly onClick = () => this.toString();');
  });
});

describe('the conflict warning', () => {
  const conflict = `${traitClass(
    'First',
    "  static readonly variant: 'a' | 'b' = 'a';\n  static readonly tags: readonly string[] = ['first'];\n  describe(): string { return 'first'; }",
  )}${traitClass(
    'Second',
    "  static readonly variant: 'a' | 'b' = 'b';\n  static readonly tags: readonly string[] = ['second'];\n  describe(): string { return 'second'; }",
  )}`;

  it('should warn for a method and a simple static that two traits supply', async () => {
    const { warnings } = await run(
      `${conflict}${component('typeof First, typeof Second')}`,
    );

    expect(warnings).toEqual([
      "traits First and Second both supply describe; Second's wins",
      "traits First and Second both supply variant; Second's wins",
    ]);
  });

  it("should emit only the later trait's method", async () => {
    const { code } = await run(
      `${conflict}${component('typeof First, typeof Second')}`,
    );
    const body = code.slice(code.indexOf('export class Foo'));

    expect([
      body.includes("return 'first'"),
      body.includes("return 'second'"),
    ]).toEqual([false, true]);
  });

  it("should emit no trait's method when the component defines the key", async () => {
    const { code } = await run(
      `${conflict}${component('typeof First, typeof Second', "  describe(): string { return 'own'; }")}`,
    );
    const body = code.slice(code.indexOf('export class Foo'));

    expect(body.match(/return '\w+'/gu)).toEqual(["return 'own'"]);
  });

  it("should keep the trait's method under a declare field of the component", async () => {
    const { code } = await run(
      `${conflict}${component('typeof First, typeof Second', '  declare describe: () => string;')}`,
    );
    const body = code.slice(code.indexOf('export class Foo'));

    expect(body.match(/return '\w+'/gu)).toEqual(["return 'second'"]);
  });

  it('should end a field with no semicolon before a removed declare field', async () => {
    const { code } = await run(
      `${conflict}${component('typeof First, typeof Second', "  one = 1\n  declare describe: () => string\n  ['two'] = 2")}`,
    );

    expect(code).toMatch(/one = 1\s+;\s+\['two'\] = 2/u);
  });

  it.each([
    ['a method with no body', '  describe?(): string;'],
    ['a declare field with a value', '  declare readonly describe = 1;'],
  ])(
    "should keep the trait's method under %s of the component",
    async (_name, own) => {
      const { code } = await run(
        `${conflict}${component('typeof First, typeof Second', own)}`,
      );
      const body = code.slice(code.indexOf('export class Foo'));

      expect(body.match(/return '\w+'/gu)).toEqual(["return 'second'"]);
    },
  );

  it('should not import what only a left out method reads', async () => {
    const { code } = await run(
      `import { First } from './first.ts';\nimport { Second } from './second.ts';\n${component('typeof First, typeof Second')}`,
      {
        'first.ts': `export const first = 'first';\n${traitClass('First', '  describe(): string { return first; }')}`,
        'second.ts': `export const second = 'second';\n${traitClass('Second', '  describe(): string { return second; }')}`,
      },
    );

    expect([
      code.includes('import { first as'),
      code.includes('import { second as'),
    ]).toEqual([false, true]);
  });

  it("should take the later trait's simple static", async () => {
    const { code } = await run(
      `${conflict}${component('typeof First, typeof Second')}`,
    );

    expect(code).toMatch(/static variant = __mxflat_Second_variant_\w+;/u);
  });

  it('should concatenate an array static, with no warning for it', async () => {
    const { code } = await run(
      `${conflict}${component('typeof First, typeof Second')}`,
    );

    expect(code).toMatch(
      /static tags = \[\.\.\.\(Base\.tags \?\? \[\]\), \.\.\.__mxflat_First_tags_\w+, \.\.\.__mxflat_Second_tags_\w+\];/u,
    );
  });

  it('should not warn when the component declares the key', async () => {
    const { warnings } = await run(
      `${conflict}${component('typeof First, typeof Second', "  static readonly variant: 'a' | 'b' = 'a';\n  describe(): string { return 'own'; }")}`,
    );

    expect(warnings).toEqual([]);
  });
});

describe("the base's declared static kind", () => {
  const styled = traitClass(
    'Styled',
    "  static readonly styles: readonly string[] = ['a'];",
  );

  /** A component of `Styled` over the base `name`, after `classes`. */
  const over = (name: string, classes: string): string =>
    `${classes}${styled}const FooBase: Composed<typeof ${name}, [typeof Styled]> = compose(${name});\nexport class Foo extends FooBase {}\n`;

  it('should fail the build for a base static of a class-instance type', async () => {
    await expect(
      run(
        over(
          'Sheeted',
          'class Sheeted extends HTMLElement {\n  static styles: CSSStyleSheet = new CSSStyleSheet();\n}\n',
        ),
      ),
    ).rejects.toMatchObject({ code: CODE.STATIC_KIND });
  });

  it("should fail the build, naming the base, for a base static of another kind than a trait's", async () => {
    await expect(
      run(
        over(
          'Texted',
          "class Texted extends HTMLElement {\n  static styles: string = '';\n}\n",
        ),
      ),
    ).rejects.toMatchObject({
      code: CODE.STATIC_KIND_MISMATCH,
      message: 'styles is simple in the base Texted and array in Styled',
    });
  });

  it("should fail the build for a static of another kind on the base's parent in another module", async () => {
    await expect(
      run(
        over(
          'Child',
          "import { Parent } from './virtual-parent.ts';\nclass Child extends Parent {}\n",
        ),
        {
          'virtual-parent.ts':
            "export class Parent extends HTMLElement {\n  static styles: string = '';\n}\n",
        },
      ),
    ).rejects.toMatchObject({ code: CODE.STATIC_KIND_MISMATCH });
  });

  it("should fail the build for a base whose heritage can't be read", async () => {
    await expect(
      run(
        over(
          'Mixed',
          'function mixin<T>(base: T): T {\n  return base;\n}\nclass Mixed extends mixin(HTMLElement) {}\n',
        ),
      ),
    ).rejects.toMatchObject({ code: CODE.STATIC_KIND });
  });
});

describe('composition-shape and value references', () => {
  const base =
    'const FooBase: Composed<typeof Base, [typeof Checkable]> = compose(Base);\nexport class Foo extends FooBase {}\n';

  it('should flatten with the name as a property key', async () => {
    const { code } = await run(`${base}export const names = { FooBase: 1 };\n`);

    expect(code).toContain('export class Foo extends Base');
  });

  it('should flatten with the name in a type', async () => {
    const { code } = await run(
      `${base}export type FooShape = InstanceType<typeof FooBase>;\n`,
    );

    expect(code).toContain('export class Foo extends Base');
  });

  it('should fail the build for another value reference', async () => {
    await expect(run(`${base}console.log(FooBase);\n`)).rejects.toMatchObject({
      code: CODE.COMPOSITION_SHAPE,
    });
  });

  it('should fail the build for a shorthand property', async () => {
    await expect(
      run(`${base}export const holder = { FooBase };\n`),
    ).rejects.toMatchObject({ code: CODE.COMPOSITION_SHAPE });
  });

  it('should flatten with the name in a declared namespace', async () => {
    const { code } = await run(
      `${base}declare namespace N {\n  const b: typeof FooBase;\n}\n`,
    );

    expect(code).toContain('export class Foo extends Base');
  });

  it.each([
    [
      'a namespace body',
      'export namespace N {\n  export const b = FooBase;\n}\n',
    ],
    ['an enum initializer', 'export enum E {\n  A = FooBase.length,\n}\n'],
    [
      "a parameter property's default",
      'export class P {\n  constructor(public b = FooBase) {}\n}\n',
    ],
  ])('should fail the build for a value reference in %s', async (_, extra) => {
    await expect(run(`${base}${extra}`)).rejects.toMatchObject({
      code: CODE.COMPOSITION_SHAPE,
    });
  });

  it('should flatten with the name as a JSX attribute name', async () => {
    const { code } = await run(
      `${base}export const el = <div FooBase="a" />;\n`,
      {},
      'virtual.tsx',
    );

    expect(code).toContain('export class Foo extends Base');
  });

  it.each([
    ['a JSX element', 'export const el = <FooBase />;\n'],
    ['a JSX member element', 'export const el = <FooBase.Inner />;\n'],
  ])('should fail the build for %s named after it', async (_, extra) => {
    await expect(
      run(`${base}${extra}`, {}, 'virtual.tsx'),
    ).rejects.toMatchObject({
      code: CODE.COMPOSITION_SHAPE,
    });
  });

  it('should fail the build for an export specifier', async () => {
    await expect(run(`${base}export { FooBase };\n`)).rejects.toMatchObject({
      code: CODE.COMPOSITION_SHAPE,
    });
  });
});

describe('diagnostics through the load stage', () => {
  const IMPORTS = `import { Bool, Str } from '@ydinjs/core/attribute.js';
import { AnyElement, attribute } from '@ydinjs/core/traits/attribute-traits.js';
import { trait } from '@ydinjs/core/traits/composition.js';
`;
  // Each module is a documented class with its decorators above `export`,
  // which the stage rewrites.
  const modules: ReadonlyArray<readonly [string, string, string]> = [
    [
      'trait-decorator',
      'sealed.ts',
      `const sealed = (_value: unknown, _context: unknown): void => {};\n\n/** Doc. */\n@trait\n@sealed\nexport class Sealed extends AnyElement {}\n`,
    ],
    [
      'attribute-decorator',
      'sealed-attribute.ts',
      'const sealed = (_value: unknown, _context: unknown): void => {};\n\n/** Doc. */\n@trait\n@sealed\nexport class Sealed extends AnyElement {\n  @attribute(Bool) accessor open!: boolean;\n}\n',
    ],
    [
      'attribute-accessor',
      'missing.ts',
      '/** Doc. */\n@trait\nexport class Missing extends AnyElement {\n  @attribute(Bool) accessor open!: boolean;\n  accessor label!: string | null;\n}\n',
    ],
    [
      'trait-decorator',
      'defaulted.ts',
      `const sealed = (_value: unknown, _context: unknown): void => {};\n\n/** Doc. */\n@trait\n@sealed\nexport default class Defaulted extends AnyElement {}\n`,
    ],
    [
      'trait-decorator',
      'default-block.ts',
      `const sealed = (_value: unknown, _context: unknown): void => {};\n\n/** Doc. */\n@trait\n@sealed\nexport /* A note. */ default class Defaulted extends AnyElement {}\n`,
    ],
    [
      'trait-decorator',
      'default-line.ts',
      `const sealed = (_value: unknown, _context: unknown): void => {};\n\n/** Doc. */\n@trait\n@sealed\nexport // A note.\ndefault class Defaulted extends AnyElement {}\n`,
    ],
  ];
  let dir: string;

  beforeAll(async () => {
    dir = await mkdtemp(join(fileURLToPath(FIXTURES), 'gen-pos-'));
    await Promise.all(
      modules.map(([, file, body]) =>
        writeFile(join(dir, file), `${IMPORTS}${body}`),
      ),
    );
  });

  afterAll(async () => {
    await rm(dir, { recursive: true, force: true });
  });

  /** The code and `pos` of a rolldown build's error, with or without the stage. */
  const failure = async (
    file: string,
    stage: boolean,
  ): Promise<Readonly<{ code: unknown; pos: unknown }>> => {
    const plugins = viteTraitsPlugin();
    if (!stage) {
      // oxlint-disable-next-line typescript/no-dynamic-delete
      delete (plugins[0] as { load?: unknown }).load;
    }
    try {
      const bundle = await rolldown({
        input: join(dir, file),
        plugins,
        external: (id) => !isAbsolute(id) && !id.startsWith('.'),
        logLevel: 'silent',
      });
      await bundle.generate({});
    } catch (error) {
      const [first] = (error as { errors?: Array<Record<string, unknown>> })
        .errors ?? [error as Record<string, unknown>];

      return {
        code: /\((?<code>[a-z-]+)\)/u.exec(String(first!['message']))?.groups?.[
          'code'
        ],
        pos: first!['pos'],
      };
    }

    return { code: undefined, pos: undefined };
  };

  it.each(modules)(
    'should report %s in %s at the position it has without the stage',
    async (code, file) => {
      const without = await failure(file, false);

      expect([without.code, await failure(file, true)]).toEqual([
        code,
        without,
      ]);
    },
  );
});

describe('the load stage on a class that is not a trait', () => {
  // A documented class with a decorator above `export` and a comment between
  // `export` and `default`, in a module with no trait.
  const modules: ReadonlyArray<readonly [string, string, string]> = [
    [
      'a block comment',
      'sealed-block.ts',
      'const sealed = (_value: unknown, _context: unknown): void => {};\n\n/** Doc. */\n@sealed\nexport /* A note. */ default class Sealed {}\n',
    ],
    [
      'a line comment',
      'sealed-line.ts',
      'const sealed = (_value: unknown, _context: unknown): void => {};\n\n/** Doc. */\n@sealed\nexport // A note.\ndefault class Sealed {}\n',
    ],
  ];
  let dir: string;

  beforeAll(async () => {
    dir = await mkdtemp(join(fileURLToPath(FIXTURES), 'gen-plain-'));
    await Promise.all(
      modules.map(([, file, body]) => writeFile(join(dir, file), body)),
    );
  });

  afterAll(async () => {
    await rm(dir, { recursive: true, force: true });
  });

  /** A rolldown build's output of `file`, with the plugin or without it. */
  const output = async (file: string, plugin: boolean): Promise<string> => {
    const bundle = await rolldown({
      input: join(dir, file),
      plugins: plugin ? viteTraitsPlugin() : [],
      logLevel: 'silent',
    });
    const { output: chunks } = await bundle.generate({});

    return chunks[0].code;
  };

  // The stage moves `export default` for any documented class, so the build
  // keeps the doc, which a build without the plugin drops. Nothing else in
  // the output differs.
  it.each(modules)(
    'should build with %s between export and default, changed only by the kept doc',
    async (_, file) => {
      const without = await output(file, false);

      expect(await output(file, true)).toBe(
        without.replace('var Sealed', '/** Doc. */\nvar Sealed'),
      );
    },
  );
});
