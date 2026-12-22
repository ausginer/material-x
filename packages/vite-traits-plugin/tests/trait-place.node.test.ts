import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { rolldown } from 'rolldown';
import { createServer } from 'vite';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { viteTraitsPlugin } from '../src/plugin.ts';
import { FIXTURES } from './helpers.ts';

/**
 * An error about code in another module than the component names the code's
 * place in its file as written: a member of a trait (#931), or a static of the
 * component's base (#942).
 */
const ATTRIBUTE =
  "import { AnyElement, attribute } from '@ydinjs/core/traits/attribute-traits.js';";
const OTHERS = `import { Bool, Str } from '@ydinjs/core/attribute.js';
import { trait } from '@ydinjs/core/traits/composition.js';
`;
const IMPORTS = `${ATTRIBUTE}\n${OTHERS}`;
const ACCESSORS =
  '@attribute(Bool) accessor open!: boolean; @attribute(Str) accessor label!: string | null;';
const NO_STATIC_BLOCK =
  'trait-flattener (trait-member): Refused: a trait has no static block';

const CONSUMER = `import { compose, type Composed } from '@ydinjs/core/traits/composition.js';
import type { Refused } from './refused.ts';

class Base {}

const B: Composed<typeof Base, [typeof Refused]> = compose(Base);
export class C extends B {}
`;

/** The module of the trait `Refused`, with `body`. */
function refused(body: string, before = ''): string {
  return `${IMPORTS}${before}\n@trait\nexport class Refused extends AnyElement {\n  ${body}\n}\n`;
}

let root: string;
let count = 0;

beforeAll(async () => {
  root = await mkdtemp(join(fileURLToPath(FIXTURES), 'gen-place-'));
});

afterAll(async () => {
  await rm(root, { recursive: true, force: true });
});

/** Writes `files`, by name, into a fresh directory. */
async function directory(
  files: Readonly<Record<string, string>>,
): Promise<string> {
  count += 1;
  const dir = await mkdtemp(join(root, `case-${count}-`));
  await Promise.all(
    Object.entries(files).map(([name, text]) =>
      writeFile(join(dir, name), text),
    ),
  );

  return dir;
}

/** Writes the trait's module `text` and its `consumer` into a fresh directory. */
function tree(text: string, consumer = CONSUMER): Promise<string> {
  return directory({ 'refused.ts': text, 'consumer.ts': consumer });
}

/** `file:line:column`, each from 1, of the first `at` in `file`'s `text`. */
function placeOf(
  dir: string,
  text: string,
  at: string,
  file = 'refused.ts',
): string {
  const lines = text.slice(0, text.indexOf(at)).split('\n');

  return `${join(dir, file)}:${lines.length}:${lines.at(-1)!.length + 1}`;
}

/** The error that a rolldown build of `consumer.ts` fails with. */
async function failure(dir: string): Promise<Record<string, unknown>> {
  try {
    const bundle = await rolldown({
      input: join(dir, 'consumer.ts'),
      plugins: viteTraitsPlugin(),
      external: [/^@ydinjs\//u],
      logLevel: 'silent',
    });
    await bundle.generate({});
  } catch (error) {
    return (error as { errors: Array<Record<string, unknown>> }).errors[0]!;
  }

  throw new Error('the build succeeded');
}

/** The error that Vite's dev server fails to serve `consumer.ts` with. */
async function served(dir: string): Promise<Record<string, unknown>> {
  const server = await createServer({
    root: dir,
    configFile: false,
    logLevel: 'silent',
    plugins: [viteTraitsPlugin()],
    server: { middlewareMode: true },
  });

  try {
    await server.environments.client.transformRequest('/consumer.ts');
  } catch (error) {
    return error as Record<string, unknown>;
  } finally {
    await server.close();
  }

  throw new Error('the dev server served the module');
}

describe("a build's error about a trait of another module", () => {
  it("should name the member's place, and have no position in the component's module", async () => {
    const text = refused('static {}');
    const dir = await tree(text);
    const error = await failure(dir);

    expect(error).toMatchObject({
      message: `${NO_STATIC_BLOCK}, at ${placeOf(dir, text, 'static {}')}`,
      id: join(dir, 'consumer.ts'),
    });
    expect(error).not.toHaveProperty('loc');
    expect(error).not.toHaveProperty('pos');
  });

  it.each([
    [
      'after a line with @attribute accessors',
      refused(`${ACCESSORS}\n  static {}`),
    ],
    ['on the line of @attribute accessors', refused(`${ACCESSORS} static {}`)],
    [
      'on the line of the import that loses attribute',
      `${OTHERS}${ATTRIBUTE} @trait export class Refused extends AnyElement { static {} }\n\n@trait\nexport class Open extends AnyElement {\n  ${ACCESSORS}\n}\n`,
    ],
  ])(
    'should name the place in the file as written of a member %s',
    async (_, text) => {
      const dir = await tree(text);

      expect((await failure(dir))['message']).toBe(
        `${NO_STATIC_BLOCK}, at ${placeOf(dir, text, 'static {}')}`,
      );
    },
  );

  it.each([
    [
      "a name that the component can't import, where a member reads it",
      'trait-member',
      refused('run(): unknown { return Local; }', 'class Local {}\n'),
      'Local; }',
    ],
    [
      "a converter that the component can't import, at its accessor",
      'trait-member',
      refused(
        '@attribute(Bool) accessor open!: boolean; @attribute(Local) accessor local!: string;',
        'class Local {}\n',
      ),
      '@attribute(Local)',
    ],
    [
      "a static whose type doesn't merge",
      'static-kind',
      refused(
        "run(): void {}\n  static readonly names: readonly ['a'] = ['a'];",
      ),
      'static readonly',
    ],
    [
      "a static whose value's kind can't be read",
      'static-kind',
      refused('run(): void {}\n  static readonly names = new Map();'),
      'static readonly',
    ],
    [
      'a public field',
      'trait-field',
      refused('run(): void {}\n  count = 0;'),
      'count = 0',
    ],
    [
      'super in a member',
      'trait-member',
      refused('run(): unknown { return super.toString(); }'),
      'super.',
    ],
  ])('should name the place of %s', async (_, code, text, at) => {
    const dir = await tree(text);
    const { message } = await failure(dir);

    expect([
      /\((?<code>[a-z-]+)\)/u.exec(message as string)?.groups?.['code'],
      (message as string).split(', at ').at(-1),
    ]).toEqual([code, placeOf(dir, text, at)]);
  });
});

/** Each code that the lowering of `@attribute` fails with, and its place. */
const REFUSED_ATTRIBUTES = [
  [
    'attribute-accessor',
    `${ACCESSORS} accessor plain!: string | null;`,
    'accessor plain',
  ],
  [
    'attribute-decorator',
    `${ACCESSORS} @attribute(make()) accessor made!: string;`,
    'make()',
  ],
] as const;

/** Modules that read `refused.ts` other than to compose its trait. */
const READERS = [
  [
    "a converters() call that reads the trait's table",
    `import { converters } from '@ydinjs/core/traits/attribute-traits.js';
import { Refused } from './refused.ts';

export const table = converters(Refused);
`,
  ],
  [
    'a component whose base class is in the module',
    `import { bound, compose, trait, type Composed } from '@ydinjs/core/traits/composition.js';
import { Base } from './refused.ts';

@trait
export class Named extends bound<object>() {
  static readonly names: readonly string[] = ['a'];
}

const B: Composed<typeof Base, [typeof Named]> = compose(Base);
export class C extends B {}
`,
  ],
  [
    "a component whose trait list is the module's tuple alias",
    `import { compose, type Composed } from '@ydinjs/core/traits/composition.js';
import type { List } from './refused.ts';

class Base {}

const B: Composed<typeof Base, List> = compose(Base);
export class C extends B {}
`,
  ],
] as const;

describe("a build's error about @attribute in another module (#931)", () => {
  it.each(REFUSED_ATTRIBUTES)(
    'should name the place of %s, and have no position in the module that reads it',
    async (code, members, at) => {
      const text = refused(members);
      const dir = await tree(text);
      const error = await failure(dir);

      expect(error).toMatchObject({
        message: expect.stringMatching(
          new RegExp(
            `\\(${code}\\).*, at ${RegExp.escape(placeOf(dir, text, at))}$`,
            'u',
          ),
        ) as string,
        id: join(dir, 'consumer.ts'),
      });
      expect([error['loc'], error['pos']]).toEqual([undefined, undefined]);
    },
  );

  it.each(READERS)('should name the place for %s', async (_, consumer) => {
    const text = refused(
      '@attribute(make()) accessor made!: string;',
      'export class Base {}\nexport type List = [typeof Refused];\n',
    );
    const dir = await tree(text, consumer);
    const error = await failure(dir);

    expect([
      (error['message'] as string).split(', at ').at(-1),
      error['pos'],
    ]).toEqual([placeOf(dir, text, 'make()'), undefined]);
  });
});

describe("the dev server's error about a trait of another module", () => {
  it.each([
    ['trait-member', 'static {}', 'static {}'] as const,
    ...REFUSED_ATTRIBUTES,
  ])(
    "should name the place of %s, and show no line of the component's module",
    async (code, members, at) => {
      const text = refused(members);
      const dir = await tree(
        text,
        `${CONSUMER}${'// A comment.\n'.repeat(40)}`,
      );
      const error = await served(dir);

      expect(error).toMatchObject({
        message: expect.stringMatching(
          new RegExp(
            `\\(${code}\\).*, at ${RegExp.escape(placeOf(dir, text, at))}$`,
            'u',
          ),
        ) as string,
      });
      expect([error['loc'], error['frame'], error['pos']]).toEqual([
        undefined,
        undefined,
        undefined,
      ]);
    },
  );
});

/** The trait whose static each base below declares too. */
const NAMED = `import { AnyElement } from '@ydinjs/core/traits/attribute-traits.js';
import { trait } from '@ydinjs/core/traits/composition.js';

@trait
export class Named extends AnyElement {
  static readonly names: readonly string[] = ['a'];
}
`;

/** A static of a base that the build refuses, and what the message says of it. */
const REFUSED_STATICS = [
  [
    'type',
    "static readonly names: readonly ['a'] = ['a'];",
    "is declared as a tuple, which doesn't merge",
  ],
  [
    'value',
    'static readonly names = new Map();',
    "has a value whose kind can't be read",
  ],
] as const;

/** The component of `Named` over `Base`, which `base` declares or imports. */
function over(base: string): string {
  return `import { compose, type Composed } from '@ydinjs/core/traits/composition.js';
import type { Named } from './named.ts';
${base}

const B: Composed<typeof Base, [typeof Named]> = compose(Base);
export class C extends B {}
${'// A comment.\n'.repeat(40)}`;
}

const IMPORTED = over("import { Base } from './base.ts';");

describe.each([
  ['a build', failure],
  ['the dev server', served],
])("%s's error about the kind of a base's static (#942)", (_, fails) => {
  /** Expects the error's message, and no position in the component's module. */
  const expectPlace = (
    error: Readonly<Record<string, unknown>>,
    detail: string,
    place: string,
  ): void => {
    expect([
      error['message'],
      error['pos'],
      error['loc'],
      error['frame'],
    ]).toEqual([
      `trait-flattener (static-kind): ${detail}, at ${place}`,
      undefined,
      undefined,
      undefined,
    ]);
  };

  it.each(REFUSED_STATICS)(
    "should be at the static in the component's module, for a refused %s",
    async (__, member, detail) => {
      const text = over(`class Base {\n  ${member}\n}`);
      const dir = await directory({ 'named.ts': NAMED, 'consumer.ts': text });

      expect(await fails(dir)).toMatchObject({
        message: `trait-flattener (static-kind): Base.names ${detail}`,
        id: join(dir, 'consumer.ts'),
        pos: text.indexOf(member),
      });
    },
  );

  it.each(REFUSED_STATICS)(
    'should name the place in the file as written in another module, on the line of an @attribute accessor, for a refused %s',
    async (__, member, detail) => {
      const text = `${IMPORTS}
@trait
export class Open extends AnyElement { ${ACCESSORS} } export class Base { ${member} }
`;
      const dir = await directory({
        'named.ts': NAMED,
        'base.ts': text,
        'consumer.ts': IMPORTED,
      });

      expectPlace(
        await fails(dir),
        `Base.names ${detail}`,
        placeOf(dir, text, member, 'base.ts'),
      );
    },
  );

  it.each(REFUSED_STATICS)(
    'should name the superclass that declares the static, and its place, for a refused %s',
    async (__, member, detail) => {
      const text = `export class Root {\n  ${member}\n}\n`;
      const dir = await directory({
        'named.ts': NAMED,
        'root.ts': text,
        'base.ts':
          "import { Root } from './root.ts';\n\nexport class Base extends Root {}\n",
        'consumer.ts': IMPORTED,
      });

      expectPlace(
        await fails(dir),
        `Root.names ${detail}`,
        placeOf(dir, text, member, 'root.ts'),
      );
    },
  );

  it('should name a base that the component imports under another name as its module does', async () => {
    const [[, member, detail]] = REFUSED_STATICS;
    const text = `export class Widget {\n  ${member}\n}\n`;
    const dir = await directory({
      'named.ts': NAMED,
      'base.ts': text,
      'consumer.ts': over("import { Widget as Base } from './base.ts';"),
    });

    expectPlace(
      await fails(dir),
      `Widget.names ${detail}`,
      placeOf(dir, text, member, 'base.ts'),
    );
  });

  it.each([
    [
      'the field in the class',
      "export class Base {\n  static names = ['a'];\n}\n",
    ],
    [
      'an assignment after the class',
      "export class Base {}\nBase.names = ['a'];\n",
    ],
  ])(
    'should name the place in the .d.ts of a refused type in built JavaScript, with %s',
    async (__, code) => {
      const text =
        "export declare class Base {\n  run(): void;\n  static readonly names: readonly ['a'];\n}\n";
      const dir = await directory({
        'named.ts': NAMED,
        'base.js': code,
        'base.d.ts': text,
        'consumer.ts': over("import { Base } from './base.js';"),
      });

      expectPlace(
        await fails(dir),
        "Base.names is declared as a tuple, which doesn't merge",
        placeOf(dir, text, 'static readonly', 'base.d.ts'),
      );
    },
  );

  it('should name the place in the .js of a refused value in built JavaScript with no .d.ts', async () => {
    const text = 'export class Base {\n  static names = new Map();\n}\n';
    const dir = await directory({
      'named.ts': NAMED,
      'base.js': text,
      'consumer.ts': over("import { Base } from './base.js';"),
    });

    expectPlace(
      await fails(dir),
      "Base.names has a value whose kind can't be read",
      placeOf(dir, text, 'static names', 'base.js'),
    );
  });

  it.each([
    [
      "a class chain that can't be read",
      'export const Base = Object(HTMLElement);\n',
      "static-kind): Base.names: the base's class chain can't be read to find its kind",
    ],
    [
      "a kind that differs from the trait's",
      "export class Base {\n  static readonly names: string = 'a';\n}\n",
      'static-kind-mismatch): names is simple in the base Base and array in Named',
    ],
  ])(
    'should stay at the composition, and name the base, for %s',
    async (__, text, message) => {
      const dir = await directory({
        'named.ts': NAMED,
        'base.ts': text,
        'consumer.ts': IMPORTED,
      });

      expect(await fails(dir)).toMatchObject({
        message: `trait-flattener (${message}`,
        id: join(dir, 'consumer.ts'),
        pos: IMPORTED.indexOf('B: Composed'),
      });
    },
  );
});

describe("the dev server's error about the kind of a base's static in the component's module (#942)", () => {
  it.each(REFUSED_STATICS)(
    'should show the line of the static, for a refused %s',
    async (_, member) => {
      const text = over(`class Base {\n  ${member}\n}`);
      const dir = await directory({ 'named.ts': NAMED, 'consumer.ts': text });
      const error = await served(dir);

      expect(error['loc']).toEqual({
        file: join(dir, 'consumer.ts'),
        line: text.slice(0, text.indexOf(member)).split('\n').length,
        column: 2,
      });
      expect(error['frame']).toContain(`${member}\n   |    ^`);
    },
  );
});
