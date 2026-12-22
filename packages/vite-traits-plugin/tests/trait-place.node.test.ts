import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import {
  addMapping,
  GenMapping,
  setSourceContent,
  toEncodedMap,
} from '@jridgewell/gen-mapping';
import { rolldown, type Plugin, type RolldownLog } from 'rolldown';
import { createServer, build as viteBuild } from 'vite';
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

/** What a rolldown build of `consumer.ts` prints, with its errors. */
type Failure = Readonly<{
  message: string;
  errors: ReadonlyArray<Record<string, unknown>>;
}>;

/** What a rolldown build of `consumer.ts` fails with, `before` coming first. */
async function build(dir: string, before: Plugin[] = []): Promise<Failure> {
  try {
    const bundle = await rolldown({
      input: join(dir, 'consumer.ts'),
      plugins: [before, viteTraitsPlugin()],
      external: [/^@ydinjs\//u],
      logLevel: 'silent',
    });
    await bundle.generate({});
  } catch (error) {
    return error as Failure;
  }

  throw new Error('the build succeeded');
}

/** The error that a rolldown build of `consumer.ts` fails with. */
async function failure(
  dir: string,
  before: Plugin[] = [],
): Promise<Record<string, unknown>> {
  return (await build(dir, before)).errors[0]!;
}

/** The error that Vite's dev server fails to serve `consumer.ts` with. */
async function served(
  dir: string,
  before: Plugin[] = [],
): Promise<Record<string, unknown>> {
  const server = await createServer({
    root: dir,
    configFile: false,
    logLevel: 'silent',
    plugins: [
      before.map((plugin) => ({ ...plugin, enforce: 'pre' as const })),
      viteTraitsPlugin(),
    ],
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

/** The place in `text` of the first `at`, as a host states it. */
function hostPlaceOf(
  text: string,
  at: string,
): Readonly<{ pos: number; line: number; column: number; frame: string }> {
  const pos = text.indexOf(at);
  const lines = text.split('\n');
  const before = text.slice(0, pos).split('\n');
  const line = before.length;
  const column = before.at(-1)!.length;
  // The frame ends two lines after the place.
  const width = String(Math.min(line + 2, lines.length)).length;

  return {
    pos,
    line,
    column,
    frame: `${String(line).padStart(width)} | ${lines[line - 1]}\n${' '.repeat(width)} | ${' '.repeat(column)}^`,
  };
}

/** The code from the mark of a host's code `frame` to the end of its line. */
function marked(frame: unknown): string {
  const rows = (frame as string).split('\n');
  const mark = rows.findIndex((row) => /^ *\|\s*\^$/u.test(row));

  return rows[mark - 1]!.slice(rows[mark]!.indexOf('^'));
}

/** The component's module with its base in it, `member` being the base's. */
const OWN_MODULES: ReadonlyArray<
  readonly [string, (member: string) => string]
> = [
  [
    'a module that nothing changed',
    (member) => over(`class Base {\n  ${member}\n}`),
  ],
  [
    'a module after its @attribute accessors, on their line',
    (member) =>
      over(
        `${IMPORTS}\n@trait\nexport class Open extends AnyElement { ${ACCESSORS} } class Base { ${member} }`,
      ),
  ],
  [
    "a module after a documented trait's decorator, on the line of its export",
    (member) =>
      over(
        `${IMPORTS}\n/** Doc. */\n@trait\nexport class Open extends AnyElement { run(): void {} } class Base { ${member} }`,
      ),
  ],
];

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

  describe.each(OWN_MODULES)("in the component's module, %s", (__, own) => {
    it.each(REFUSED_STATICS)(
      'should be at the static in the file as written, for a refused %s',
      async (___, member, detail) => {
        const text = own(member);
        const dir = await directory({ 'named.ts': NAMED, 'consumer.ts': text });
        const { line, column } = hostPlaceOf(text, member);
        const error = await fails(dir);

        expect(error).toMatchObject({
          message: `trait-flattener (static-kind): Base.names ${detail}`,
          id: join(dir, 'consumer.ts'),
          loc: { file: join(dir, 'consumer.ts'), line, column },
        });
        expect(marked(error['frame']).startsWith(member)).toBe(true);
      },
    );
  });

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

  it('should name the place in the .js of a refused value that the .d.ts declares with no type', async () => {
    const text = 'export class Base {\n  static names = new Map();\n}\n';
    const dir = await directory({
      'named.ts': NAMED,
      'base.js': text,
      'base.d.ts': 'export declare class Base {\n\n\n  static names;\n}\n',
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
      "a class chain whose superclass can't be read",
      "import { Root } from './root.ts';\n\nexport class Base extends Root {}\n",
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
        'root.ts': 'export const Root = Object(HTMLElement);\n',
        'base.ts': text,
        'consumer.ts': IMPORTED,
      });
      const { line, column } = hostPlaceOf(IMPORTED, 'B: Composed');

      expect(await fails(dir)).toMatchObject({
        message: `trait-flattener (${message}`,
        id: join(dir, 'consumer.ts'),
        loc: { line, column },
      });
    },
  );
});

describe("a build's diagnostic in the component's own module (#942)", () => {
  it.each(OWN_MODULES)(
    "should have the offset and print the line of a base's static, for %s",
    async (_, own) => {
      const [[, member]] = REFUSED_STATICS;
      const text = own(member);
      const dir = await directory({ 'named.ts': NAMED, 'consumer.ts': text });
      const { message, errors } = await build(dir);
      const { pos, line, column, frame } = hostPlaceOf(text, member);

      expect(errors[0]!['pos']).toBe(pos);
      expect(message).toContain(
        `${join(dir, 'consumer.ts')}:${line}:${column}\n`,
      );
      expect(message).toContain(frame);
    },
  );

  it.each([
    ["a trait's member", 'static {}', 'static {}'] as const,
    ...REFUSED_ATTRIBUTES,
  ])(
    'should be at the place in the file as written of %s, after accessors',
    async (_, members, at) => {
      const text = `${IMPORTS}import { compose, type Composed } from '@ydinjs/core/traits/composition.js';

/** Doc. */
@trait
export class Open extends AnyElement { ${ACCESSORS} } @trait export class Refused extends AnyElement { ${members} }
class Base {}
const B: Composed<typeof Base, [typeof Refused]> = compose(Base);
export class C extends B {}
`;
      const dir = await directory({ 'consumer.ts': text });
      const { pos, line, column, frame } = hostPlaceOf(text, at);

      expect(await failure(dir)).toMatchObject({
        pos,
        loc: { line, column },
        frame: expect.stringContaining(frame) as string,
      });
    },
  );

  it('should be at the composition in the file as written, for a static that two traits supply', async () => {
    const text = `${IMPORTS}import { compose, type Composed } from '@ydinjs/core/traits/composition.js';

@trait
export class First extends AnyElement { ${ACCESSORS} static readonly variant: 'a' | 'b' = 'a'; } @trait export class Second extends AnyElement { static readonly variant: 'a' | 'b' = 'b'; }
class Base {}
const B: Composed<typeof Base, [typeof First, typeof Second]> = compose(Base);
export class C extends B {}
`;
    const dir = await directory({ 'consumer.ts': text });
    const logs: RolldownLog[] = [];
    const bundle = await rolldown({
      input: join(dir, 'consumer.ts'),
      plugins: viteTraitsPlugin(),
      external: [/^@ydinjs\//u],
      onLog: (_, log) => {
        logs.push(log);
      },
    });
    await bundle.generate({});
    const { pos, line, column, frame } = hostPlaceOf(text, 'B: Composed');

    expect(logs).toMatchObject([
      {
        message: expect.stringContaining('both supply variant') as string,
        pos,
        loc: { line, column },
        frame: expect.stringContaining(frame) as string,
      },
    ]);
  });

  it('should have the file and no position after a plugin that gives no map of its change', async () => {
    const [[, member]] = REFUSED_STATICS;
    const dir = await directory({
      'named.ts': NAMED,
      'consumer.ts': over(`class Base {\n  ${member}\n}`),
    });
    const { errors } = await build(dir, [
      { name: 'no-map', transform: (code) => ({ code: `\n\n${code}` }) },
    ]);

    expect([
      errors[0]!['id'],
      errors[0]!['pos'],
      errors[0]!['loc'],
      errors[0]!['frame'],
    ]).toEqual([join(dir, 'consumer.ts'), undefined, undefined, undefined]);
  });
});

/**
 * Maps each character of `code`, from line `to` on, to `source` from `from`
 * on, `right` columns further.
 */
function mapLines(
  map: GenMapping,
  code: string,
  to: number,
  source: string,
  from: number,
  right = 0,
): void {
  for (const [index, { length }] of code.split('\n').entries()) {
    for (let column = 0; column <= length; column += 1) {
      addMapping(map, {
        generated: { line: to + index, column },
        source,
        original: { line: from + index, column: column + right },
      });
    }
  }
}

const BANNER = '// A banner.\n';

/** The map as a plugin gives it, with its texts or without them. */
function given(map: GenMapping, texts: boolean): never {
  const { sourcesContent, ...rest } = toEncodedMap(map);

  return (texts ? { ...rest, sourcesContent } : rest) as never;
}

/** Adds a line before the component, and gives the `map` of the change. */
const adding = (
  map: (code: string, id: string) => Readonly<{ map?: null }>,
): Plugin => ({
  name: 'adding',
  transform: (code, id) =>
    id.endsWith('/consumer.ts')
      ? { code: `${BANNER}${code}`, ...map(code, id) }
      : null,
});

const WITHOUT_TEXT = adding((code, id) => {
  const map = new GenMapping();
  mapLines(map, code, 2, id, 1);

  return { map: given(map, false) };
});

/** The lines of `partial.ts` before the component's text in it. */
const PARTIAL = '// Partial.\n'.repeat(100);

/**
 * Adds a line from `partial.ts` before the component, with a map that names
 * `partial.ts` first. The component's text is from `source`: its own module, by
 * a name that the map gives, or `partial.ts`, 100 lines down.
 */
const twoSources = (source: string, texts = true): Plugin => ({
  name: 'two-sources',
  transform(code, id) {
    if (!id.endsWith('/consumer.ts')) {
      return null;
    }
    const partial = join(dirname(id), 'partial.ts');
    const other = source === 'partial.ts';
    const own = source === 'id' ? id : 'consumer.ts';
    const map = new GenMapping();
    setSourceContent(map, partial, `${PARTIAL}${code}`);
    setSourceContent(map, own, code);
    mapLines(map, '', 1, partial, 1);
    mapLines(map, code, 2, other ? partial : own, other ? 101 : 1);

    return { code: `${BANNER}${code}`, map: given(map, texts) };
  },
});

describe("the place in the component's module after a plugin whose map has another form (#942)", () => {
  const [[, MEMBER, DETAIL]] = REFUSED_STATICS;
  const MESSAGE = `trait-flattener (static-kind): Base.names ${DETAIL}`;

  describe.each(OWN_MODULES)('on the dev server, for %s', (_, own) => {
    it.each([
      ['a map with no text', [WITHOUT_TEXT]],
      ['two maps with no text', [WITHOUT_TEXT, WITHOUT_TEXT]],
    ])(
      "should have the static's place as written and mark the static, after %s",
      async (__, before) => {
        const text = own(MEMBER);
        const dir = await directory({ 'named.ts': NAMED, 'consumer.ts': text });
        const { line, column } = hostPlaceOf(text, MEMBER);
        const { loc, frame } = await served(dir, before);

        expect(loc).toEqual({ file: join(dir, 'consumer.ts'), line, column });
        expect(marked(frame).startsWith(MEMBER)).toBe(true);
      },
    );

    it.each([
      ['no map', adding(() => ({}))],
      ['map: null', adding(() => ({ map: null }))],
    ])('should mark the static, after a plugin with %s', async (__, plugin) => {
      const dir = await directory({
        'named.ts': NAMED,
        'consumer.ts': own(MEMBER),
      });
      const { frame } = await served(dir, [plugin]);

      expect(marked(frame).startsWith(MEMBER)).toBe(true);
    });
  });

  it.each([
    ['a build', 'its id', failure, 'id'],
    ['a build', 'its name', failure, 'consumer.ts'],
    ['the dev server', 'its id', served, 'id'],
  ] as const)(
    'should be at the static in its own source in %s, when the map names another source first and the module by %s',
    async (_, __, fails, source) => {
      const text = over(`class Base {\n  ${MEMBER}\n}`);
      const dir = await directory({ 'named.ts': NAMED, 'consumer.ts': text });
      const { line, column } = hostPlaceOf(text, MEMBER);
      const error = await fails(dir, [twoSources(source)]);

      expect(error).toMatchObject({
        message: MESSAGE,
        loc: { file: join(dir, 'consumer.ts'), line, column },
      });
      expect(marked(error['frame']).startsWith(MEMBER)).toBe(true);
    },
  );

  it('should be at the static in a build with no frame, when the map names another source first and has no text', async () => {
    const text = over(`class Base {\n  ${MEMBER}\n}`);
    const dir = await directory({ 'named.ts': NAMED, 'consumer.ts': text });
    const { line, column } = hostPlaceOf(text, MEMBER);
    const error = await failure(dir, [twoSources('id', false)]);

    expect([error['message'], error['loc'], error['frame']]).toEqual([
      MESSAGE,
      { file: join(dir, 'consumer.ts'), line, column },
      undefined,
    ]);
  });

  it.each([
    ['its text', true],
    ['no text', false],
  ])(
    'should name the other source that the static is in, when the map has %s',
    async (_, texts) => {
      const text = over(`class Base {\n  ${MEMBER}\n}`);
      const partial = `${PARTIAL}${text}`;
      const dir = await directory({ 'named.ts': NAMED, 'consumer.ts': text });
      const { line, column } = hostPlaceOf(partial, MEMBER);
      const before = [twoSources('partial.ts', texts)];
      const built = await failure(dir, before);
      const error = await served(dir, before);

      expect([
        built['message'],
        built['pos'],
        built['loc'],
        built['frame'],
      ]).toEqual([
        `${MESSAGE}, at ${placeOf(dir, partial, MEMBER, 'partial.ts')}`,
        undefined,
        undefined,
        undefined,
      ]);
      expect(error['loc']).toEqual({
        file: join(dir, 'partial.ts'),
        line,
        column,
      });
      expect(marked(error['frame']).startsWith(MEMBER)).toBe(true);
    },
  );
});

/** A component of two traits that supply one static, which warns. */
const CONFLICT = `import { AnyElement } from '@ydinjs/core/traits/attribute-traits.js';
import { compose, trait, type Composed } from '@ydinjs/core/traits/composition.js';

@trait
export class First extends AnyElement { static readonly variant: 'a' | 'b' = 'a'; }
@trait
export class Second extends AnyElement { static readonly variant: 'a' | 'b' = 'b'; }
class Base {}
const B: Composed<typeof Base, [typeof First, typeof Second]> = compose(Base);
export class C extends B {}
`;

/** What a plugin gives of the component's module: its code, and a map. */
type Change = (
  code: string,
  id: string,
) => Readonly<{ code: string; map: object }>;

/** Gives `change` of the component's module from `hook`. */
function giving(hook: 'load' | 'transform', change: Change): Plugin {
  const given = (code: string, id: string): never => change(code, id) as never;

  return hook === 'load'
    ? {
        name: 'giving',
        load: async (id) =>
          id.endsWith('/consumer.ts')
            ? given(await readFile(id, 'utf8'), id)
            : null,
      }
    : {
        name: 'giving',
        transform: (code, id) =>
          id.endsWith('/consumer.ts') ? given(code, id) : null,
      };
}

/**
 * The module as it is, with a map to one `source`, `down` lines and `right`
 * columns further, and the members that `more` replaces.
 */
function oneSource(
  code: string,
  source: string,
  {
    down = 0,
    right = 0,
    ...more
  }: Record<string, unknown> & {
    down?: number;
    right?: number;
  } = {},
): ReturnType<Change> {
  const map = new GenMapping();
  mapLines(map, code, 1, source, 1 + down, right);
  const { sourcesContent: _, ...rest } = toEncodedMap(map);

  return { code, map: { ...rest, ...more } };
}

/**
 * A line before the module, with a map to two sources, `partial` first: one has
 * the line, and the other the module's text. That is `own`, or `partial` from
 * 100 lines down on. `text` is what the map has as the text of `own`.
 */
function twoNamed(
  code: string,
  {
    partial = 'partial.ts',
    own = 'consumer.ts',
    inPartial = false,
    text = code,
    root,
  }: Readonly<{
    partial?: string;
    own?: string;
    inPartial?: boolean;
    text?: string | null;
    root?: string;
  }>,
): ReturnType<Change> {
  const map = new GenMapping({ sourceRoot: root ?? null });
  setSourceContent(map, partial, `${PARTIAL}${code}`);
  setSourceContent(map, own, text);
  mapLines(map, '', 1, inPartial ? own : partial, 1);
  mapLines(map, code, 2, inPartial ? partial : own, inPartial ? 101 : 1);

  return { code: `${BANNER}${code}`, map: toEncodedMap(map) };
}

describe("a build's diagnostic after a plugin whose map lacks something (#942)", () => {
  const [[, MEMBER, DETAIL]] = REFUSED_STATICS;
  const MESSAGE = `trait-flattener (static-kind): Base.names ${DETAIL}`;
  const OWN = over(`class Base {\n  ${MEMBER}\n}`);

  describe.each<[string, boolean, Plugin]>([
    [
      'null for the text of the module',
      true,
      giving('transform', (code, id) =>
        twoNamed(code, { own: id, text: null }),
      ),
    ],
    [
      'no list of texts, from a load',
      true,
      giving('load', (code, id) => oneSource(code, id)),
    ],
    [
      'a text of the module that is too short',
      false,
      giving('transform', (code, id) =>
        oneSource(code, id, { sourcesContent: ['x'] }),
      ),
    ],
    [
      "a column past the end of the text's line",
      false,
      giving('transform', (code, id) =>
        oneSource(code, id, { right: 200, sourcesContent: [code] }),
      ),
    ],
    [
      "no text of another file, its only source, past the module's last line",
      false,
      giving('transform', (code, id) =>
        oneSource(code, join(dirname(id), 'partial.ts'), { down: 100 }),
      ),
    ],
    [
      'no name for its source, from a load',
      false,
      giving('load', (code, id) => oneSource(code, id, { sources: [null] })),
    ],
  ])('%s', (_, placed, plugin) => {
    it(`should give the error with ${placed ? 'the line and column and no frame' : 'the file and no position'}`, async () => {
      const dir = await directory({ 'named.ts': NAMED, 'consumer.ts': OWN });
      const { line, column } = hostPlaceOf(OWN, MEMBER);
      const error = await failure(dir, [plugin]);

      expect([
        error['message'],
        error['id'],
        error['loc'],
        error['pos'],
        error['frame'],
      ]).toEqual([
        MESSAGE,
        join(dir, 'consumer.ts'),
        placed ? { file: join(dir, 'consumer.ts'), line, column } : undefined,
        undefined,
        undefined,
      ]);
    });

    it('should succeed with only a warning, and give it the same', async () => {
      const dir = await directory({ 'consumer.ts': CONFLICT });
      const { line, column } = hostPlaceOf(CONFLICT, 'B: Composed');
      const logs: RolldownLog[] = [];
      const bundle = await rolldown({
        input: join(dir, 'consumer.ts'),
        plugins: [plugin, viteTraitsPlugin()],
        external: [/^@ydinjs\//u],
        onLog: (__, log) => {
          logs.push(log);
        },
      });
      await bundle.generate({});

      expect(
        logs.map(({ message, loc, pos, frame }) => [
          /\((?<code>[a-z-]+)\).*Second's wins(?<end>.*)$/u.exec(message)
            ?.groups,
          loc,
          pos,
          frame,
        ]),
      ).toEqual([
        [
          { code: 'trait-member-conflict', end: '' },
          placed ? { file: join(dir, 'consumer.ts'), line, column } : undefined,
          undefined,
          undefined,
        ],
      ]);
    });
  });

  it.each<[string, 'load' | 'transform', Change]>([
    [
      'its path with a query',
      'transform',
      (code, id) => twoNamed(code, { own: `${id}?x` }),
    ],
    [
      'a file: URL',
      'transform',
      (code, id) => twoNamed(code, { own: pathToFileURL(id).href }),
    ],
    [
      'a file: URL, beside a sourceRoot',
      'transform',
      (code, id) =>
        twoNamed(code, { own: pathToFileURL(id).href, root: 'sub' }),
    ],
    [
      'its name under a sourceRoot of the directory above',
      'transform',
      (code, id) =>
        twoNamed(code, {
          own: `${basename(dirname(id))}/consumer.ts`,
          root: '..',
        }),
    ],
    [
      'its name under a sourceRoot of the directory above, from a load',
      'load',
      (code, id) =>
        twoNamed(code, {
          own: `${basename(dirname(id))}/consumer.ts`,
          root: '..',
        }),
    ],
    [
      'its name under a sourceRoot that is a file: URL',
      'transform',
      (code, id) => twoNamed(code, { root: pathToFileURL(dirname(id)).href }),
    ],
  ])(
    'should be at the static in the module, which the map names by %s',
    async (_, hook, change) => {
      const dir = await directory({ 'named.ts': NAMED, 'consumer.ts': OWN });
      const { pos, line, column } = hostPlaceOf(OWN, MEMBER);
      const error = await failure(dir, [giving(hook, change)]);

      expect(error).toMatchObject({
        message: MESSAGE,
        pos,
        loc: { file: join(dir, 'consumer.ts'), line, column },
      });
      expect(marked(error['frame']).startsWith(MEMBER)).toBe(true);
    },
  );

  it.each<[string, Plugin, (dir: string) => string]>([
    [
      'its URL',
      giving('transform', (code, id) =>
        twoNamed(code, {
          partial: pathToFileURL(join(dirname(id), 'partial.ts')).href,
          inPartial: true,
        }),
      ),
      (dir) => pathToFileURL(join(dir, 'partial.ts')).href,
    ],
    [
      'its path without the query',
      giving('transform', (code) =>
        twoNamed(code, { partial: 'partial.ts?raw', inPartial: true }),
      ),
      (dir) => join(dir, 'partial.ts'),
    ],
    [
      'its path under the sourceRoot',
      giving('transform', (code) =>
        twoNamed(code, { inPartial: true, root: 'sub' }),
      ),
      (dir) => join(dir, 'sub', 'partial.ts'),
    ],
    [
      'its path, as the only source of a map from a load',
      giving('load', (code, id) =>
        oneSource(code, join(dirname(id), 'partial.ts'), { down: 100 }),
      ),
      (dir) => join(dir, 'partial.ts'),
    ],
  ])(
    'should name another source that the static is in by %s',
    async (_, plugin, name) => {
      const dir = await directory({ 'named.ts': NAMED, 'consumer.ts': OWN });
      const { line, column } = hostPlaceOf(OWN, MEMBER);
      const error = await failure(dir, [plugin]);

      expect([error['message'], error['loc'], error['frame']]).toEqual([
        `${MESSAGE}, at ${name(dir)}:${line + 100}:${column + 1}`,
        undefined,
        undefined,
      ]);
    },
  );

  it("should have the line of another file, the only source of a transform's map, after the module's file", async () => {
    const dir = await directory({ 'named.ts': NAMED, 'consumer.ts': OWN });
    const { line, column } = hostPlaceOf(OWN, MEMBER);
    const error = await failure(dir, [
      giving('transform', (code, id) =>
        oneSource(code, join(dirname(id), 'partial.ts'), {
          down: 100,
          sourcesContent: [`${PARTIAL}${code}`],
        }),
      ),
    ]);

    expect([error['message'], error['loc']]).toEqual([
      MESSAGE,
      { file: join(dir, 'consumer.ts'), line: line + 100, column },
    ]);
    expect(marked(error['frame']).startsWith(MEMBER)).toBe(true);
  });

  it("should have the line and the frame in Vite's build of a module imported with a query", async () => {
    const dir = await directory({
      'named.ts': NAMED,
      'consumer.ts': OWN,
      'entry.ts': "export * from './consumer.ts?x';\n",
    });
    const { pos, line, column, frame } = hostPlaceOf(OWN, MEMBER);
    const failed = viteBuild({
      root: dir,
      configFile: false,
      logLevel: 'silent',
      plugins: viteTraitsPlugin(),
      build: {
        write: false,
        rolldownOptions: {
          input: join(dir, 'entry.ts'),
          external: [/^@ydinjs\//u],
        },
      },
    });

    await expect(failed).rejects.toMatchObject({
      errors: [
        {
          message: MESSAGE,
          pos,
          loc: { file: join(dir, 'consumer.ts'), line, column },
          frame: expect.stringContaining(frame) as string,
        },
      ],
    });
  });
});
