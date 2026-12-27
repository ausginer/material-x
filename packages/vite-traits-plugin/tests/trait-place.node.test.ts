import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  addMapping,
  GenMapping,
  setSourceContent,
  toEncodedMap,
} from '@jridgewell/gen-mapping';
import { rolldown, type Plugin, type RolldownLog } from 'rolldown';
import { createServer, normalizePath, build as viteBuild } from 'vite';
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

/** Joins a path as a host writes it. Vite writes `/` on every system. */
type Join = (...parts: string[]) => string;

const viteJoin: Join = (...parts) => normalizePath(join(...parts));

/** `file:line:column`, each from 1, of the first `at` in `file`'s `text`. */
function placeOf(
  dir: string,
  text: string,
  at: string,
  file = 'refused.ts',
  path: Join = join,
): string {
  const lines = text.slice(0, text.indexOf(at)).split('\n');

  return `${path(dir, file)}:${lines.length}:${lines.at(-1)!.length + 1}`;
}

/** What a rolldown build of `consumer.ts` prints, with its errors. */
type Failure = Readonly<{
  message: string;
  errors: ReadonlyArray<Record<string, unknown>>;
}>;

/**
 * What a rolldown build of `input`, or of `consumer.ts`, fails with, `before`
 * coming first.
 */
async function build(
  dir: string,
  before: Plugin[] = [],
  input = join(dir, 'consumer.ts'),
): Promise<Failure> {
  try {
    const bundle = await rolldown({
      input,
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
            `\\(${code}\\).*, at ${RegExp.escape(placeOf(dir, text, at, 'refused.ts', viteJoin))}$`,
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
  ['a build', failure, join],
  ['the dev server', served, viteJoin],
] as const)(
  "%s's error about the kind of a base's static (#942)",
  (_, fails, path) => {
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
          const dir = await directory({
            'named.ts': NAMED,
            'consumer.ts': text,
          });
          const { line, column } = hostPlaceOf(text, member);
          const error = await fails(dir);

          expect(error).toMatchObject({
            message: `trait-flattener (static-kind): Base.names ${detail}`,
            id: path(dir, 'consumer.ts'),
            loc: { file: path(dir, 'consumer.ts'), line, column },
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
          placeOf(dir, text, member, 'base.ts', path),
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
          placeOf(dir, text, member, 'root.ts', path),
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
        placeOf(dir, text, member, 'base.ts', path),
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
          placeOf(dir, text, 'static readonly', 'base.d.ts', path),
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
        placeOf(dir, text, 'static names', 'base.js', path),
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
        placeOf(dir, text, 'static names', 'base.js', path),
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
          id: path(dir, 'consumer.ts'),
          loc: { line, column },
        });
      },
    );
  },
);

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
    basename(id) === 'consumer.ts'
      ? { code: `${BANNER}${code}`, ...map(code, id) }
      : null,
});

/**
 * The map of the line that `adding` adds before `code` of module `id`, with
 * `text` as the module's text and its places `right` columns further.
 */
function mapOfAdding(
  code: string,
  id: string,
  text?: string,
  right?: number,
): never {
  const map = new GenMapping();
  setSourceContent(map, id, text ?? null);
  mapLines(map, code, 2, id, 1, right);

  return given(map, text !== undefined);
}

const WITHOUT_TEXT = adding((code, id) => ({ map: mapOfAdding(code, id) }));

/** The lines of `partial.ts` before the component's text in it. */
const PARTIAL = '// Partial.\n'.repeat(100);

/**
 * Adds a line from `partial.ts` before the component, with a map that names
 * `partial.ts` first. The component's text is from `source`: its own module, or
 * `partial.ts`, 100 lines down. The map has both texts, `null` for the module's,
 * or no texts.
 */
const twoSources = (
  source: 'consumer.ts' | 'partial.ts',
  texts: 'both' | 'partial.ts' | 'none' = 'both',
): Plugin => ({
  name: 'two-sources',
  transform(code, id) {
    if (basename(id) !== 'consumer.ts') {
      return null;
    }
    const partial = join(dirname(id), 'partial.ts');
    const other = source === 'partial.ts';
    const map = new GenMapping();
    setSourceContent(map, partial, `${PARTIAL}${code}`);
    setSourceContent(map, id, texts === 'both' ? code : null);
    mapLines(map, '', 1, partial, 1);
    mapLines(map, code, 2, other ? partial : id, other ? 101 : 1);

    return { code: `${BANNER}${code}`, map: given(map, texts !== 'none') };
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

        expect(loc).toEqual({
          file: viteJoin(dir, 'consumer.ts'),
          line,
          column,
        });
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
    ['a build', failure, join],
    ['the dev server', served, viteJoin],
  ] as const)(
    'should be at the static in its own source in %s, when the map names another source first',
    async (_, fails, path) => {
      const text = over(`class Base {\n  ${MEMBER}\n}`);
      const dir = await directory({ 'named.ts': NAMED, 'consumer.ts': text });
      const { line, column } = hostPlaceOf(text, MEMBER);
      const error = await fails(dir, [twoSources('consumer.ts')]);

      expect(error).toMatchObject({
        message: MESSAGE,
        loc: { file: path(dir, 'consumer.ts'), line, column },
      });
      expect(marked(error['frame']).startsWith(MEMBER)).toBe(true);
    },
  );

  it.each([
    ['its text', 'both'],
    ['no text', 'none'],
  ] as const)(
    'should be at the static in the other source that has it on the dev server, when the map has %s',
    async (_, texts) => {
      const text = over(`class Base {\n  ${MEMBER}\n}`);
      const dir = await directory({ 'named.ts': NAMED, 'consumer.ts': text });
      const { line, column } = hostPlaceOf(`${PARTIAL}${text}`, MEMBER);
      const { loc, frame } = await served(dir, [
        twoSources('partial.ts', texts),
      ]);

      expect(loc).toEqual({ file: join(dir, 'partial.ts'), line, column });
      expect(marked(frame).startsWith(MEMBER)).toBe(true);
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

describe("a build's diagnostic by what the host's map has of the module (#942)", () => {
  const [[, MEMBER, DETAIL]] = REFUSED_STATICS;
  const MESSAGE = `trait-flattener (static-kind): Base.names ${DETAIL}`;
  const OWN = over(`class Base {\n  ${MEMBER}\n}`);

  describe.each<[string, Plugin]>([
    [
      'null for the text of the module',
      twoSources('consumer.ts', 'partial.ts'),
    ],
    [
      'no list of texts, from a load',
      {
        name: 'loading',
        async load(id) {
          if (basename(id) !== 'consumer.ts') {
            return null;
          }
          const code = await readFile(id, 'utf8');

          return { code: `${BANNER}${code}`, map: mapOfAdding(code, id) };
        },
      },
    ],
    [
      "a text of the module without the place's line",
      adding((code, id) => ({ map: mapOfAdding(code, id, 'x') })),
    ],
    [
      "a text of the module where the place's line is too short",
      adding((code, id) => ({ map: mapOfAdding(code, id, code, 200) })),
    ],
    ['the place in another source', twoSources('partial.ts')],
  ])('%s', (_, plugin) => {
    it('should give the error with its message, the file and no position', async () => {
      const dir = await directory({ 'named.ts': NAMED, 'consumer.ts': OWN });
      const { message, id, pos, loc, frame } = await failure(dir, [plugin]);

      expect([message, id, pos, loc, frame]).toEqual([
        MESSAGE,
        join(dir, 'consumer.ts'),
        undefined,
        undefined,
        undefined,
      ]);
    });

    it('should succeed with only a warning, and give it the same', async () => {
      const dir = await directory({ 'consumer.ts': CONFLICT });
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
        logs.map(({ message, id, pos, loc, frame }) => [
          message,
          id,
          pos,
          loc,
          frame,
        ]),
      ).toEqual([
        [
          expect.stringMatching(
            /\(trait-member-conflict\).*Second's wins$/u,
          ) as string,
          join(dir, 'consumer.ts'),
          undefined,
          undefined,
          undefined,
        ],
      ]);
    });
  });

  it('should have the line and the frame in a module whose id is no path on the disk', async () => {
    const id = '\0virtual:consumer.ts';
    const dir = await directory({ 'named.ts': NAMED });
    const text = OWN.replace('./named.ts', viteJoin(dir, 'named.ts'));
    const { pos, line, column, frame } = hostPlaceOf(text, MEMBER);
    const { errors } = await build(
      dir,
      [
        {
          name: 'virtual',
          resolveId: (source) => (source === 'virtual' ? id : null),
          load: (loaded) => (loaded === id ? text : null),
        },
      ],
      'virtual',
    );

    expect(errors[0]).toMatchObject({
      message: MESSAGE,
      id,
      pos,
      loc: { file: id, line, column },
      frame: expect.stringContaining(frame) as string,
    });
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
          loc: { file: viteJoin(dir, 'consumer.ts'), line, column },
          frame: expect.stringContaining(frame) as string,
        },
      ],
    });
  });
});
