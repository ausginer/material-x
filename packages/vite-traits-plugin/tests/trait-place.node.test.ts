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

/** Writes the trait's module `text` and its consumer into a fresh directory. */
async function tree(text: string): Promise<string> {
  count += 1;
  const dir = await mkdtemp(join(root, `case-${count}-`));
  await writeFile(join(dir, 'refused.ts'), text);
  await writeFile(join(dir, 'consumer.ts'), CONSUMER);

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

describe("the dev server's error about a trait of another module", () => {
  it("should name the member's place, and show no line of the component's module", async () => {
    const text = refused('static {}');
    const dir = await tree(text);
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
        message: `${NO_STATIC_BLOCK}, at ${placeOf(dir, text, 'static {}')}`,
      });
      expect([
        (error as Rollupish).loc,
        (error as Rollupish).frame,
        (error as Rollupish).pos,
      ]).toEqual([undefined, undefined, undefined]);
    } finally {
      await server.close();
    }
  });
});

/** The fields of an error that Vite's overlay reads a place from. */
type Rollupish = Readonly<{ loc?: unknown; frame?: unknown; pos?: unknown }>;
