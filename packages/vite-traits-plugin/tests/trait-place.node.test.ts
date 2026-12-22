import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { rolldown } from 'rolldown';
import { createServer } from 'vite';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { viteTraitsPlugin } from '../src/plugin.ts';
import { FIXTURES } from './helpers.ts';

/**
 * An error about a member of a trait that is in another module than the
 * component names the member's place in the trait's file as written (#931).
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

/** Writes the trait's module `text` and its `consumer` into a fresh directory. */
async function tree(text: string, consumer = CONSUMER): Promise<string> {
  count += 1;
  const dir = await mkdtemp(join(root, `case-${count}-`));
  await writeFile(join(dir, 'refused.ts'), text);
  await writeFile(join(dir, 'consumer.ts'), consumer);

  return dir;
}

/** `file:line:column`, each from 1, of the first `at` in `refused.ts`. */
function placeOf(dir: string, text: string, at: string): string {
  const lines = text.slice(0, text.indexOf(at)).split('\n');

  return `${join(dir, 'refused.ts')}:${lines.length}:${lines.at(-1)!.length + 1}`;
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
      const server = await createServer({
        root: dir,
        configFile: false,
        logLevel: 'silent',
        plugins: [viteTraitsPlugin()],
        server: { middlewareMode: true },
      });

      try {
        const error: unknown = await server.environments.client
          .transformRequest('/consumer.ts')
          .then(
            () => null,
            (caught: unknown) => caught,
          );

        expect(error).toMatchObject({
          message: expect.stringMatching(
            new RegExp(
              `\\(${code}\\).*, at ${RegExp.escape(placeOf(dir, text, at))}$`,
              'u',
            ),
          ) as string,
        });
        expect([
          (error as Rollupish).loc,
          (error as Rollupish).frame,
          (error as Rollupish).pos,
        ]).toEqual([undefined, undefined, undefined]);
      } finally {
        await server.close();
      }
    },
  );
});

/** The fields of an error that Vite's overlay reads a place from. */
type Rollupish = Readonly<{ loc?: unknown; frame?: unknown; pos?: unknown }>;
