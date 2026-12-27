import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { buildAndImport, BUILDS, writeFiles, type Build } from './builds.ts';
import { FIXTURES } from './helpers.ts';

/**
 * A key that two traits supply, or a trait and the component, in a `.ts`
 * component through each build. Rolldown refuses a TypeScript class that has
 * one key twice, and Vite removes the types before rolldown parses the module,
 * so only a build without Vite shows a member that was left in.
 */
const HEADER = `import { bound, compose, trait, type Composed } from '@ydinjs/core/traits/composition.js';

class Base {}

const Bound = bound<Base>();
`;

/**
 * A component of `First` and, when it has members, `Second`.
 *
 * @param sub - The members of a subclass `Sub`, for an abstract component.
 */
function component(
  first: string,
  second: string,
  own: string,
  sub?: string,
): string {
  const traits = Object.entries({ First: first, Second: second }).filter(
    ([, body]) => body,
  );

  return `${HEADER}${traits
    .map(([name, body]) => `\n@trait\nclass ${name} extends Bound {${body}}\n`)
    .join('')}
const FooBase: Composed<typeof Base, [${traits
    .map(([name]) => `typeof ${name}`)
    .join(', ')}]> = compose(Base);

export ${sub === undefined ? '' : 'abstract '}class Foo extends FooBase {${own}}
${sub === undefined ? '' : `export class Sub extends Foo {${sub}}\n`}`;
}

const method = (text: string): string =>
  `describe(): string { return '${text}'; }`;
const pair = (text: string): string =>
  `get label(): string { return '${text}'; } set label(_value: string) {}`;

const CONFLICT = (key: string): string =>
  `traits First and Second both supply ${key}; Second's wins`;

const staticMethod = (text: string): string =>
  `static make(): string { return '${text}'; }`;
const staticText = (text: string): string => `static make: string = '${text}';`;
const staticPair = (text: string): string =>
  `static get make(): string { return '${text}'; } static set make(_value: string) {}`;
const staticList = (text: string): string =>
  `static make: readonly string[] = ['${text}'];`;
const staticRecord = (text: string): string =>
  `static make: Readonly<Record<string, string>> = { ${text}: '${text}' };`;

type Answers = Readonly<{ describe?: string; label?: string; make?: unknown }>;

/** The built class, as a case's members give it. */
type FooClass = Readonly<{ make?: unknown }> &
  (new () => Readonly<{ describe?: () => string; label?: string }>);

/** The members of each source, what the class gives, and the warnings. */
const CASES: ReadonlyArray<
  readonly [
    name: string,
    source: string,
    answers: Answers,
    warnings: readonly string[],
  ]
> = [
  [
    "the component's method over a trait's",
    component(method('first'), '', method('own')),
    { describe: 'own' },
    [],
  ],
  [
    "the component's method over two traits'",
    component(method('first'), method('second'), method('own')),
    { describe: 'own' },
    [],
  ],
  [
    "the component's field over a trait's method",
    component(method('first'), '', "describe = (): string => 'own';"),
    { describe: 'own' },
    [],
  ],
  [
    "the trait's method under the component's method with no body",
    component(
      "describe?(): string { return 'first'; }",
      '',
      'describe?(): string;',
    ),
    { describe: 'first' },
    [],
  ],
  [
    "the trait's static method under the component's with no body",
    component(
      "static make?(): string { return 'first'; }",
      '',
      'static make?(): string;',
    ),
    { make: 'first' },
    [],
  ],
  [
    "the later trait's method",
    component(method('first'), method('second'), ''),
    { describe: 'second' },
    [CONFLICT('describe')],
  ],
  [
    "the later trait's static method",
    component(
      "static make(): string { return 'first'; }",
      "static make(): string { return 'second'; }",
      '',
    ),
    { make: 'second' },
    [CONFLICT('make')],
  ],
  [
    "the later trait's accessor pair",
    component(pair('first'), pair('second'), ''),
    { label: 'second' },
    [CONFLICT('label')],
  ],
  [
    "the later trait's method over a getter",
    component(
      "get describe(): () => string { return () => 'first'; }",
      method('second'),
      '',
    ),
    { describe: 'second' },
    [CONFLICT('describe')],
  ],
  [
    "the later trait's static method over a simple static",
    component(
      "static make: string = 'first';",
      "static make(): string { return 'second'; }",
      '',
    ),
    { make: 'second' },
    [CONFLICT('make')],
  ],
  [
    "the later trait's simple static over a static method",
    component(
      "static make(): string { return 'first'; }",
      "static make: string = 'second';",
      '',
    ),
    { make: 'second' },
    [CONFLICT('make')],
  ],
];

/** The component's elements that exist only in the types, over a trait's. */
const TYPES_ONLY: typeof CASES = [
  [
    'simple static under a declare field',
    component(staticText('first'), '', 'declare static make: string;'),
    { make: 'first' },
    [],
  ],
  [
    'array static under a declare field',
    component(
      staticList('first'),
      '',
      'declare static make: readonly string[];',
    ),
    { make: ['first'] },
    [],
  ],
  [
    'object static under a declare field',
    component(
      staticRecord('first'),
      '',
      'declare static make: Readonly<Record<string, string>>;',
    ),
    { make: { first: 'first' } },
    [],
  ],
  [
    'static method under a declare field',
    component(staticMethod('first'), '', 'declare static make: () => string;'),
    { make: 'first' },
    [],
  ],
  [
    'method under a declare field',
    component(method('first'), '', 'declare describe: () => string;'),
    { describe: 'first' },
    [],
  ],
  [
    'pair under a declare field, of a trait that lost another key',
    component(
      `${method('first')} ${pair('first')}`,
      method('second'),
      'declare label: string;',
    ),
    { describe: 'second', label: 'first' },
    [CONFLICT('describe')],
  ],
  [
    'later method under a declare field',
    component(
      method('first'),
      method('second'),
      'declare describe: () => string;',
    ),
    { describe: 'second' },
    [CONFLICT('describe')],
  ],
  [
    'later method under a method with no body',
    component(
      "describe?(): string { return 'first'; }",
      "describe?(): string { return 'second'; }",
      'describe?(): string;',
    ),
    { describe: 'second' },
    [CONFLICT('describe')],
  ],
  [
    'later simple static over a static method, under a declare field',
    component(
      staticMethod('first'),
      staticText('second'),
      'declare static make: string;',
    ),
    { make: 'second' },
    [CONFLICT('make')],
  ],
  [
    'later simple static over a static pair, under a declare field',
    component(
      staticPair('first'),
      staticText('second'),
      'declare static make: string;',
    ),
    { make: 'second' },
    [CONFLICT('make')],
  ],
];

/** The abstract members of a component over a trait's, which `Sub` defines. */
const ABSTRACT: ReadonlyArray<
  readonly [
    name: string,
    source: string,
    foo: Answers,
    sub: Answers,
    warnings: readonly string[],
  ]
> = [
  [
    'an abstract field over a method',
    component(
      method('first'),
      '',
      'abstract describe: () => string;',
      "describe = (): string => 'sub';",
    ),
    { describe: 'first' },
    { describe: 'sub' },
    [],
  ],
  [
    'an abstract accessor over a pair',
    component(
      pair('first'),
      '',
      'abstract accessor label: string;',
      pair('sub'),
    ),
    { label: 'first' },
    { label: 'sub' },
    [],
  ],
  [
    "an abstract field over two traits' method",
    component(
      method('first'),
      method('second'),
      'abstract describe: () => string;',
      "describe = (): string => 'sub';",
    ),
    { describe: 'second' },
    { describe: 'sub' },
    [CONFLICT('describe')],
  ],
];

/** The component's field with no value over a trait's member. */
const NO_VALUE: ReadonlyArray<
  readonly [name: string, source: string, field: string, trait: string]
> = [
  [
    'a method',
    component(method('first'), '', 'describe!: () => string;'),
    'describe',
    'First',
  ],
  [
    'an optional method',
    component(
      "describe?(): string { return 'first'; }",
      '',
      'describe?: () => string;',
    ),
    'describe',
    'First',
  ],
  [
    'a static method',
    component(staticMethod('first'), '', 'static make: () => string;'),
    'static make',
    'First',
  ],
  [
    'the pair of a trait that lost another key',
    component(
      `${method('first')} ${pair('first')}`,
      method('second'),
      'label!: string;',
    ),
    'label',
    'First',
  ],
  [
    'a simple static',
    component(staticText('first'), '', 'static make: string;'),
    'static make',
    'First',
  ],
  [
    'an array static',
    component(staticList('first'), '', 'static make: readonly string[];'),
    'static make',
    'First',
  ],
  [
    'an object static',
    component(
      staticRecord('first'),
      '',
      'static make: Readonly<Record<string, string>>;',
    ),
    'static make',
    'First',
  ],
  [
    'a static method and a later simple static',
    component(
      staticMethod('first'),
      staticText('second'),
      'static make: string;',
    ),
    'static make',
    'Second',
  ],
];

/** A static method or accessor of one source, and a static that merges of another. */
const MERGED_WITH_MEMBER: ReadonlyArray<
  readonly [name: string, source: string, message: string]
> = [
  ...(
    [
      ['an array static', 'array', staticList],
      ['an object static', 'object', staticRecord],
    ] as const
  ).flatMap(([name, kind, field]) =>
    (
      [
        ['a static method', staticMethod('x')],
        ['a static getter', "static get make(): string { return 'x'; }"],
      ] as const
    ).flatMap(
      ([form, member]) =>
        [
          [
            `${name} and then ${form}`,
            component(field('first'), member, ''),
            `make is ${kind} in First and ${form} in Second`,
          ],
          [
            `${form} and then ${name}`,
            component(member, field('second'), ''),
            `make is ${kind} in Second and ${form} in First`,
          ],
        ] as const,
    ),
  ),
  ...(
    [
      [
        'a static getter',
        'static get make(): readonly string[] { return []; }',
      ],
      ['a static setter', 'static set make(_value: readonly string[]) {}'],
      ['a static method', 'static make(): readonly string[] { return []; }'],
      [
        'a static accessor field',
        'static accessor make: readonly string[] = [];',
      ],
    ] as const
  ).map(
    ([form, member]) =>
      [
        `an array static and ${form} of the component`,
        component(staticList('first'), '', member),
        `make is array in First and ${form} in the component, which doesn't merge; write a static field with only the component's own value, which merges with the trait's`,
      ] as const,
  ),
];

/** A component of core's `Nameable`, whose static is `['name']`. */
const named = (
  own: string,
): string => `import { compose, type Composed } from '@ydinjs/core/traits/composition.js';
import { Nameable } from '@ydinjs/core/traits/nameable.js';

class Base {}

const FooBase: Composed<typeof Base, [typeof Nameable]> = compose(Base);

export class Foo extends FooBase {${own}}
`;

/** The class of a component over a base that declares `make`. */
const overBase = (base: string, trait: string): string =>
  component(trait, '', '').replace('class Base {}', `class Base {${base}}`);

const MERGING: ReadonlyArray<
  readonly [name: string, source: string, make: readonly string[]]
> = [
  [
    "a base's static getter and a trait's array",
    overBase(
      "static get make(): readonly string[] { return ['base']; }",
      staticList('first'),
    ),
    ['base', 'first'],
  ],
  [
    "a trait's static getter alone over a base's array",
    overBase(
      staticList('base'),
      "static get make(): readonly string[] { return ['first']; }",
    ),
    ['first'],
  ],
];

let dir: string;

beforeAll(async () => {
  // Core's trait modules read it when they are evaluated.
  vi.stubGlobal('HTMLElement', EventTarget);
  dir = await mkdtemp(join(fileURLToPath(FIXTURES), 'gen-'));
  // Vite reads the nearest manifest for a library's file names.
  await writeFile(join(dir, 'package.json'), '{"type":"module"}');
});

afterAll(async () => {
  vi.unstubAllGlobals();
  await rm(dir, { recursive: true, force: true });
});

type Built = Readonly<{ Foo: FooClass; Sub?: FooClass }>;

/** Builds `source` in the new directory `name`, and runs it. */
async function built<T = Built>(
  build: Build,
  name: string,
  source: string,
  compilerOptions?: Readonly<Record<string, unknown>>,
): ReturnType<typeof buildAndImport<T>> {
  const work = join(dir, name.replaceAll(/\W+/gu, '-'));
  await writeFiles(work, {
    'foo.ts': source,
    ...(compilerOptions && {
      'tsconfig.json': JSON.stringify({ compilerOptions }),
    }),
  });

  return await buildAndImport<T>(
    build,
    join(work, 'foo.ts'),
    compilerOptions && join(work, 'tsconfig.json'),
  );
}

/** What each key of a class gives. */
function answersOf(cls: FooClass): Answers {
  const instance = new cls();
  const { make } = cls;

  return {
    describe: instance.describe?.(),
    label: instance.label,
    make: typeof make === 'function' ? (make as () => unknown)() : make,
  };
}

describe.each(Object.entries(BUILDS))(
  'a shared key through %s',
  (host, build) => {
    it.each(CASES)(
      'should give %s',
      async (name, source, answers, expected) => {
        const { module, warnings } = await built(
          build,
          `${host}-${name}`,
          source,
        );

        expect(answersOf(module.Foo)).toEqual(answers);
        expect(warnings).toEqual(expected);
      },
    );

    it.each(TYPES_ONLY)(
      "should give the trait's %s",
      async (name, source, answers, expected) => {
        const { module, warnings } = await built(
          build,
          `${host}-types-${name}`,
          source,
        );

        expect(answersOf(module.Foo)).toEqual(answers);
        expect(warnings).toEqual(expected);
      },
    );

    it.each(ABSTRACT)(
      "should give the trait's member, and a subclass its own, under %s",
      async (name, source, foo, sub, expected) => {
        const { module, warnings } = await built(
          build,
          `${host}-${name}`,
          source,
        );

        expect([answersOf(module.Foo), answersOf(module.Sub!)]).toEqual([
          foo,
          sub,
        ]);
        expect(warnings).toEqual(expected);
      },
    );

    it("should give core's Nameable's observedAttributes under a declare field", async () => {
      const { module } = await built<{
        Foo: { observedAttributes: readonly string[] };
      }>(
        build,
        `${host}-nameable-declare`,
        named('declare static observedAttributes: readonly string[];'),
      );

      expect(module.Foo.observedAttributes).toEqual(['name']);
    });

    it.each(MERGED_WITH_MEMBER)(
      'should refuse %s',
      async (name, source, message) => {
        await expect(
          built(build, `${host}-merged-${name}`, source),
        ).rejects.toThrow(`trait-flattener (static-kind-mismatch): ${message}`);
      },
    );

    it.each([
      ['its own value', "['label']"],
      ["the trait's value too", "[...super.observedAttributes, 'label']"],
    ])(
      "should refuse the component's observedAttributes getter over core's Nameable that returns %s",
      async (name, value) => {
        await expect(
          built(
            build,
            `${host}-nameable-getter-${name.replaceAll(/\W+/gu, '-')}`,
            named(
              `static get observedAttributes(): readonly string[] { return ${value}; }`,
            ),
          ),
        ).rejects.toThrow(
          'trait-flattener (static-kind-mismatch): observedAttributes is array in Nameable and a static getter in the component',
        );
      },
    );

    it("should refuse the component's observedAttributes field that reads super over core's Nameable", async () => {
      await expect(
        built(
          build,
          `${host}-nameable-field-super`,
          named(
            "static observedAttributes: readonly string[] = [...super.observedAttributes, 'label'];",
          ),
        ),
      ).rejects.toThrow('trait-flattener (class-super-trait-member)');
    });

    it("should merge the component's observedAttributes field with core's Nameable's", async () => {
      const { module } = await built<{
        Foo: { observedAttributes: readonly string[] };
      }>(
        build,
        `${host}-nameable-field`,
        named("static observedAttributes: readonly string[] = ['label'];"),
      );

      expect(module.Foo.observedAttributes).toEqual(['name', 'label']);
    });

    it.each(MERGING)('should accept %s', async (name, source, make) => {
      const { module } = await built(build, `${host}-${name}`, source);

      expect(module.Foo.make).toEqual(make);
    });

    describe.each([true, false])(
      'with useDefineForClassFields %s',
      (useDefineForClassFields) => {
        const options = { target: 'esnext', useDefineForClassFields };
        const prefix = `${host}-no-value-${useDefineForClassFields}`;

        it.each(NO_VALUE)(
          "should refuse the component's field with no value over %s",
          async (name, source, field, trait) => {
            await expect(
              built(build, `${prefix}-${name}`, source, options),
            ).rejects.toThrow(
              `trait-flattener (component-field): the component's field ${field} has no value, and trait ${trait} supplies the key`,
            );
          },
        );

        it('should accept a field with no value whose key no trait supplies', async () => {
          const { module } = await built(
            build,
            `${prefix}-own-key`,
            component(method('first'), '', 'label!: string;'),
            options,
          );

          expect(answersOf(module.Foo)).toEqual({ describe: 'first' });
        });
      },
    );
  },
);
