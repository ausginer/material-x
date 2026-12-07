import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { rolldown } from 'rolldown';
import { build, type Plugin } from 'vite';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { type Code, CODE, FlattenerError } from '../src/diagnostics.ts';
import { flattenModule, viteTraitsPlugin } from '../src/plugin.ts';
import { FIXTURES, loader } from './helpers.ts';

/**
 * The parts step of the flattener over fixture trees on disk: each misuse of
 * `definePart` and `withParts` fails with its own code, at its place.
 */
const IMPORTS = `import { definePart, withParts } from '@ydinjs/core/parts.js';\n`;

/** A part's module that declares `$name` as the part `name`. */
function partModule(name: string, local: string, subParts = ''): string {
  return `${IMPORTS}${subParts}import template from './${name}.tpl.html';\n\nexport const ${local} = definePart('${name}', template${subParts ? `, [${[...subParts.matchAll(/import \{ (\$\w+)/gu)].map(([, sub]) => sub).join(', ')}]` : ''});\n`;
}

let root: string;
let count = 0;

/** Writes `files` into a fresh directory and returns its path. */
async function tree(files: Readonly<Record<string, string>>): Promise<string> {
  count += 1;
  const dir = join(root, `case-${count}`);
  await Promise.all(
    Object.entries(files).map(async ([name, text]) => {
      const file = join(dir, name);
      await mkdir(dirname(file), { recursive: true });
      await writeFile(file, text);
    }),
  );

  return dir;
}

/** The module `name` of `dir` after the flattener's step 2. */
async function transformed(dir: string, name: string): Promise<string> {
  const id = join(dir, name);
  const code = await readFile(id, 'utf8');
  const result = await flattenModule(code, id, 'library', loader());

  return result.magic?.toString() ?? code;
}

/** The error that transforming module `name` of `dir` fails with. */
async function failure(dir: string, name: string): Promise<FlattenerError> {
  const error: unknown = await transformed(dir, name).then(
    () => null,
    (caught: unknown) => caught,
  );
  if (!(error instanceof FlattenerError)) {
    throw new Error(`expected a FlattenerError, got ${String(error)}`);
  }

  return error;
}

/** Asserts the code of `error`, and that its place starts with `at`. */
async function expectFailure(
  error: FlattenerError,
  code: Code,
  file: string,
  at: string,
): Promise<void> {
  expect(error.code).toBe(code);
  const text = await readFile(file, 'utf8');
  expect(text.slice(error.pos)).toMatch(
    new RegExp(`^${at.replace(/[$()*+.?[\\\]^{|}]/gu, '\\$&')}`, 'u'),
  );
}

const RIPPLE = {
  'ripple.ts': partModule('ripple', '$ripple'),
  'ripple.tpl.html': '<div class="ripple"></div>\n',
};

/** A class's module that lists `args` over `template`. */
function classModule(args: string, imports: string, extra = ''): string {
  return `import { withParts } from '@ydinjs/core/parts.js';\n${imports}import template from './host.tpl.html';\n\n@withParts(${args})\nexport default class Host extends HTMLElement {\n  static template = template;\n}\n${extra}`;
}

beforeAll(async () => {
  root = await mkdtemp(join(fileURLToPath(FIXTURES), 'parts-'));
});

afterAll(async () => {
  await rm(root, { recursive: true, force: true });
});

describe('a class with parts', () => {
  it('should import its template as the variant that states its parts', async () => {
    const dir = await tree({
      ...RIPPLE,
      'host.tpl.html': '<button><!--#ripple--></button>\n',
      'host.ts': classModule(
        '$ripple',
        "import { $ripple } from './ripple.ts';\n",
      ),
    });

    expect(await transformed(dir, 'host.ts')).toBe(
      `\n\nimport template from './host.tpl.html?parts=ripple@.%2Fripple.tpl.html';\n\nexport default class Host extends HTMLElement {\n  static template = template;\n}\n`,
    );
  });

  it('should state a sub-part that two parts share under each, and its sub-parts once', async () => {
    const dir = await tree({
      'a.ts': partModule('a', '$a', "import { $c } from './c.ts';\n"),
      'a.tpl.html': '<i><!--#c--></i>\n',
      'b.ts': partModule('b', '$b', "import { $c } from './c.ts';\n"),
      'b.tpl.html': '<b><!--#c--></b>\n',
      'c.ts': partModule('c', '$c', "import { $d } from './d.ts';\n"),
      'c.tpl.html': '<u><!--#d--></u>\n',
      'd.ts': partModule('d', '$d'),
      'd.tpl.html': '<s></s>\n',
      'host.tpl.html': '<div><!--#a--><!--#b--></div>\n',
      'host.ts': classModule(
        '$a, $b',
        "import { $a } from './a.ts';\nimport { $b } from './b.ts';\n",
      ),
    });

    expect(await transformed(dir, 'host.ts')).toContain(
      "'./host.tpl.html?parts=a@.%2Fa.tpl.html,a/c@.%2Fc.tpl.html,c/d@.%2Fd.tpl.html,b@.%2Fb.tpl.html,b/c@.%2Fc.tpl.html'",
    );
  });

  it('should take a part that the class and one of its parts both list as one part', async () => {
    const dir = await tree({
      'a.ts': partModule('a', '$a', "import { $c } from './c.ts';\n"),
      'a.tpl.html': '<i><!--#c--></i>\n',
      'c.ts': partModule('c', '$c'),
      'c.tpl.html': '<u></u>\n',
      'host.tpl.html': '<div><!--#a--><!--#c--></div>\n',
      'host.ts': classModule(
        '$a, $c',
        "import { $a } from './a.ts';\nimport { $c } from './c.ts';\n",
      ),
    });

    expect(await transformed(dir, 'host.ts')).toContain(
      "'./host.tpl.html?parts=a@.%2Fa.tpl.html,a/c@.%2Fc.tpl.html,c@.%2Fc.tpl.html'",
    );
  });

  it("should allow a namespace of a part's module read by a member that isn't a descriptor", async () => {
    const dir = await tree({
      'ripple.ts': `${partModule('ripple', '$ripple')}\nexport function useRipple(): void {}\n`,
      'ripple.tpl.html': '<div class="ripple"></div>\n',
      'use.ts': "import * as r from './ripple.ts';\n\nr.useRipple();\n",
    });

    expect(await transformed(dir, 'use.ts')).toContain('r.useRipple();');
  });

  it('should remove the declaration, its doc and the imports only it reads', async () => {
    const dir = await tree({
      'ripple.ts': `import { definePart } from '@ydinjs/core/parts.js';\nimport template from './ripple.tpl.html';\n\n/** The ripple. */\nexport const $ripple = definePart('ripple', template);\n\nexport function useRipple(): void {}\n`,
      'ripple.tpl.html': '<div class="ripple"></div>\n',
    });

    expect(await transformed(dir, 'ripple.ts')).toBe(
      `\n\n\nexport function useRipple(): void {}\n`,
    );
  });
});

describe('build errors of parts', () => {
  it('should fail when a listed part has no marker in the templates', async () => {
    const dir = await tree({
      ...RIPPLE,
      'host.tpl.html': '<button></button>\n',
      'host.ts': classModule(
        '$ripple',
        "import { $ripple } from './ripple.ts';\n",
      ),
    });

    await expectFailure(
      await failure(dir, 'host.ts'),
      CODE.PART_MARKER,
      join(dir, 'host.ts'),
      '$ripple)',
    );
  });

  it("should fail when a sub-part has no marker in its parent's markup", async () => {
    const dir = await tree({
      ...RIPPLE,
      'outline.ts': partModule(
        'outline',
        '$outline',
        "import { $ripple } from './ripple.ts';\n",
      ),
      'outline.tpl.html': '<div class="outline"></div>\n',
      'host.tpl.html': '<div><!--#outline--></div>\n',
      'host.ts': classModule(
        '$outline',
        "import { $outline } from './outline.ts';\n",
      ),
    });
    const error = await failure(dir, 'host.ts');

    expect(error.id).toBe(join(dir, 'outline.ts'));
    await expectFailure(
      error,
      CODE.PART_MARKER,
      join(dir, 'outline.ts'),
      '$ripple]',
    );
  });

  it('should fail when two parts have one name through a sub-part', async () => {
    const dir = await tree({
      ...RIPPLE,
      'other.ts': partModule('ripple', '$other').replace(
        './ripple.tpl.html',
        './other.tpl.html',
      ),
      'other.tpl.html': '<i></i>\n',
      'outline.ts': partModule(
        'outline',
        '$outline',
        "import { $other } from './other.ts';\n",
      ),
      'outline.tpl.html': '<div><!--#ripple--></div>\n',
      'host.tpl.html': '<div><!--#ripple--><!--#outline--></div>\n',
      'host.ts': classModule(
        '$ripple, $outline',
        "import { $ripple } from './ripple.ts';\nimport { $outline } from './outline.ts';\n",
      ),
    });
    const error = await failure(dir, 'host.ts');

    expect(error.id).toBe(join(dir, 'outline.ts'));
    await expectFailure(
      error,
      CODE.PART_DUPLICATE,
      join(dir, 'outline.ts'),
      '$other]',
    );
  });

  it('should fail when a class lists a part twice', async () => {
    const dir = await tree({
      ...RIPPLE,
      'host.tpl.html': '<button><!--#ripple--></button>\n',
      'host.ts': classModule(
        '$ripple, $again',
        "import { $ripple, $ripple as $again } from './ripple.ts';\n",
      ),
    });

    await expectFailure(
      await failure(dir, 'host.ts'),
      CODE.PART_DUPLICATE,
      join(dir, 'host.ts'),
      '$again)',
    );
  });

  it('should fail when a definePart lists a sub-part twice', async () => {
    const dir = await tree({
      'a.ts': partModule(
        'a',
        '$a',
        "import { $c, $c as $again } from './c.ts';\n",
      ).replace('[$c]', '[$c, $again]'),
      'a.tpl.html': '<i><!--#c--></i>\n',
      'c.ts': partModule('c', '$c'),
      'c.tpl.html': '<u></u>\n',
      'host.tpl.html': '<div><!--#a--></div>\n',
      'host.ts': classModule('$a', "import { $a } from './a.ts';\n"),
    });
    const error = await failure(dir, 'host.ts');

    expect(error.id).toBe(join(dir, 'a.ts'));
    await expectFailure(
      error,
      CODE.PART_DUPLICATE,
      join(dir, 'a.ts'),
      '$again]',
    );
  });

  it('should fail at a cycle of two parts', async () => {
    const dir = await tree({
      'a.ts': partModule('a', '$a', "import { $b } from './b.ts';\n"),
      'a.tpl.html': '<i><!--#b--></i>\n',
      'b.ts': partModule('b', '$b', "import { $a } from './a.ts';\n"),
      'b.tpl.html': '<b><!--#a--></b>\n',
      'host.tpl.html': '<div><!--#a--></div>\n',
      'host.ts': classModule('$a', "import { $a } from './a.ts';\n"),
    });
    const error = await failure(dir, 'host.ts');

    expect(error.id).toBe(join(dir, 'b.ts'));
    await expectFailure(error, CODE.PART_CYCLE, join(dir, 'b.ts'), '$a]');
  });

  it('should fail at a part that lists itself', async () => {
    const dir = await tree({
      'a.ts': partModule(
        'a',
        '$a',
        "import { $a as $self } from './a.ts';\n",
      ).replace('[$a]', '[$self]'),
      'a.tpl.html': '<i><!--#a--></i>\n',
      'host.tpl.html': '<div><!--#a--></div>\n',
      'host.ts': classModule('$a', "import { $a } from './a.ts';\n"),
    });
    const error = await failure(dir, 'host.ts');

    expect(error.id).toBe(join(dir, 'a.ts'));
    await expectFailure(error, CODE.PART_CYCLE, join(dir, 'a.ts'), '$self]');
  });

  describe("in a build, a misuse in a part's module", () => {
    // `a.ts` lists `$c` twice, and the class's module, which the build
    // transforms, lists `$a`.
    const files = {
      'a.ts': partModule(
        'a',
        '$a',
        "import { $c, $c as $again } from './c.ts';\n",
      ).replace('[$c]', '[$c, $again]'),
      'a.tpl.html': '<i><!--#c--></i>\n',
      'c.ts': partModule('c', '$c'),
      'c.tpl.html': '<u></u>\n',
      'host.tpl.html': '<div><!--#a--></div>\n',
      'host.ts': classModule('$a', "import { $a } from './a.ts';\n"),
    };

    /** A `.tpl.html` file as a module that exports its markup. */
    const templates: Plugin = {
      name: 'templates',
      load: async (id) =>
        id.endsWith('.tpl.html')
          ? `export default ${JSON.stringify(await readFile(id, 'utf8'))};`
          : null,
    };

    /** What `run` rejects with. */
    const rejection = (run: () => Promise<unknown>): Promise<unknown> =>
      run().then(
        () => null,
        (caught: unknown) => caught,
      );

    /** `$again]`'s place in `a.ts`, as `file:line:column`, each from 1. */
    const place = async (dir: string): Promise<string> => {
      const file = join(dir, 'a.ts');
      const text = await readFile(file, 'utf8');
      const lines = text.slice(0, text.indexOf('$again]')).split('\n');

      return `${file}:${lines.length}:${lines.at(-1)!.length + 1}`;
    };

    it("should name its place and have no position in the class's module, in rolldown", async () => {
      const dir = await tree(files);
      const error = await rejection(async () => {
        const bundle = await rolldown({
          input: join(dir, 'host.ts'),
          plugins: [viteTraitsPlugin(), templates],
          external: [/^@ydinjs\//u],
          logLevel: 'silent',
        });
        await bundle.generate({});
      });
      const [first] = (error as { errors: Array<Record<string, unknown>> })
        .errors;

      expect(first).toMatchObject({
        message: `trait-flattener (part-duplicate): c is listed twice in the sub-parts of a, at ${await place(dir)}`,
        id: join(dir, 'host.ts'),
      });
      expect(first).not.toHaveProperty('loc');
      expect(first).not.toHaveProperty('pos');
    });

    it("should name its place in the file as written when the part's module lowers an @attribute accessor above it", async () => {
      const dir = await tree({
        ...files,
        'a.ts': `import { AnyElement, attribute } from '@ydinjs/core/traits/attribute-traits.js';\nimport { Bool, Str } from '@ydinjs/core/attribute.js';\nimport { trait } from '@ydinjs/core/traits/composition.js';\n\n@trait\nexport class Open extends AnyElement {\n  @attribute(Bool) accessor open!: boolean;\n  @attribute(Str) accessor label!: string | null;\n}\n\n${files['a.ts']}`,
      });
      const error = await rejection(async () => {
        const bundle = await rolldown({
          input: join(dir, 'host.ts'),
          plugins: [viteTraitsPlugin(), templates],
          external: [/^@ydinjs\//u],
          logLevel: 'silent',
        });
        await bundle.generate({});
      });
      const [first] = (error as { errors: Array<Record<string, unknown>> })
        .errors;

      expect(first?.['message']).toBe(
        `trait-flattener (part-duplicate): c is listed twice in the sub-parts of a, at ${await place(dir)}`,
      );
    });

    // The lowering's edits share the misuse's line: an accessor of a trait on
    // one line before it, and the import that loses `attribute`.
    const ACCESSORS =
      '@trait export class Open extends AnyElement { @attribute(Bool) accessor open!: boolean; @attribute(Str) accessor label!: string | null; }';
    const SUBS =
      "import { $c, $c as $again } from './c.ts';\nimport template from './a.tpl.html';\n";
    const MISUSE = "export const $a = definePart('a', template, [$c, $again]);";
    const DEFINE = "import { definePart } from '@ydinjs/core/parts.js';\n";
    const ATTRIBUTE =
      "import { AnyElement, attribute } from '@ydinjs/core/traits/attribute-traits.js';\n";
    const OTHERS =
      "import { Bool, Str } from '@ydinjs/core/attribute.js';\nimport { trait } from '@ydinjs/core/traits/composition.js';\n";

    it.each([
      [
        'after a trait with @attribute accessors on its line',
        `${ATTRIBUTE}${OTHERS}${DEFINE}${SUBS}\n${ACCESSORS} ${MISUSE}\n`,
      ],
      [
        'on the line of the import that loses attribute',
        `${OTHERS}${DEFINE}${SUBS}${ATTRIBUTE.trimEnd()} ${MISUSE}\n\n${ACCESSORS}\n`,
      ],
    ])(
      'should name its line and column in the file as written when it is %s',
      async (_, text) => {
        const dir = await tree({ ...files, 'a.ts': text });
        const error = await rejection(async () => {
          const bundle = await rolldown({
            input: join(dir, 'host.ts'),
            plugins: [viteTraitsPlugin(), templates],
            external: [/^@ydinjs\//u],
            logLevel: 'silent',
          });
          await bundle.generate({});
        });
        const [first] = (error as { errors: Array<Record<string, unknown>> })
          .errors;

        expect(first?.['message']).toBe(
          `trait-flattener (part-duplicate): c is listed twice in the sub-parts of a, at ${await place(dir)}`,
        );
      },
    );

    it("should name its place in the message of Vite's build", async () => {
      const dir = await tree(files);
      const error = await rejection(() =>
        build({
          configFile: false,
          root: dir,
          logLevel: 'silent',
          plugins: [viteTraitsPlugin(), templates],
          build: {
            write: false,
            rolldownOptions: {
              input: join(dir, 'host.ts'),
              external: [/^@ydinjs\//u],
            },
          },
        }),
      );

      expect((error as Error).message).toContain(
        `(part-duplicate): c is listed twice in the sub-parts of a, at ${await place(dir)}`,
      );
    });
  });

  const definitions: ReadonlyArray<readonly [string, string, string]> = [
    [
      'not exported',
      "const $ripple = definePart('ripple', template);\n",
      'definePart(',
    ],
    [
      'not at module scope',
      "export function make() {\n  return definePart('ripple', template);\n}\n",
      'definePart(',
    ],
    [
      'with a name that is not a literal',
      "const name = 'ripple';\nexport const $ripple = definePart(name, template);\n",
      'name, template',
    ],
    [
      'with a name that has a capital letter',
      "export const $ripple = definePart('Ripple', template);\n",
      "'Ripple'",
    ],
    [
      'with a template that is a string',
      "export const $ripple = definePart('ripple', '<div></div>');\n",
      "'<div></div>'",
    ],
    [
      'with sub-parts given as a variable',
      "const subParts = [];\nexport const $ripple = definePart('ripple', template, subParts);\n",
      'subParts);',
    ],
  ];

  it.each(definitions)(
    'should fail at definePart %s',
    async (_, declaration, at) => {
      const dir = await tree({
        'ripple.ts': `${IMPORTS}import template from './ripple.tpl.html';\n\n${declaration}`,
        'ripple.tpl.html': '<div></div>\n',
      });

      await expectFailure(
        await failure(dir, 'ripple.ts'),
        CODE.PART_DEFINITION,
        join(dir, 'ripple.ts'),
        at,
      );
    },
  );

  const decorators: ReadonlyArray<
    readonly [string, Code, string, Readonly<Record<string, string>>, string]
  > = [
    [
      'on a method',
      CODE.PARTS_DECORATOR,
      `${IMPORTS}import { $ripple } from './ripple.ts';\n\nexport class Host {\n  @withParts($ripple)\n  method(): void {}\n}\n`,
      {},
      'withParts($ripple)\n  method',
    ],
    [
      'called outside a decorator',
      CODE.PARTS_DECORATOR,
      `${IMPORTS}import { $ripple } from './ripple.ts';\n\nwithParts($ripple);\n`,
      {},
      'withParts($ripple);',
    ],
    [
      'with a local descriptor',
      CODE.PARTS_DECORATOR,
      classModule('$local', '', '')
        .replace('{ withParts }', '{ definePart, withParts }')
        .replace(
          "import template from './host.tpl.html';\n",
          "import template from './host.tpl.html';\nimport rippleTemplate from './ripple.tpl.html';\n\nexport const $local = definePart('ripple', rippleTemplate);\n",
        ),
      {},
      '$local)',
    ],
    [
      'with a namespace member',
      CODE.PARTS_DECORATOR,
      classModule('ripple.$ripple', "import * as ripple from './ripple.ts';\n"),
      {},
      'ripple.$ripple)',
    ],
    [
      'with a re-exported descriptor',
      CODE.PARTS_DECORATOR,
      classModule('$ripple', "import { $ripple } from './index.ts';\n"),
      { 'index.ts': "export { $ripple } from './ripple.ts';\n" },
      '$ripple)',
    ],
    [
      'with a call',
      CODE.PARTS_DECORATOR,
      classModule('pick()', "import { pick } from './pick.ts';\n"),
      { 'pick.ts': 'export function pick() {}\n' },
      'pick())',
    ],
  ];

  it.each(decorators)(
    'should fail at withParts %s',
    async (_, code, host, others, at) => {
      const dir = await tree({
        ...RIPPLE,
        'host.tpl.html': '<button><!--#ripple--></button>\n',
        'host.ts': host,
        ...others,
      });

      await expectFailure(
        await failure(dir, 'host.ts'),
        code,
        join(dir, 'host.ts'),
        at,
      );
    },
  );

  it('should fail at a descriptor passed to a function', async () => {
    const dir = await tree({
      ...RIPPLE,
      'use.ts':
        "import { $ripple } from './ripple.ts';\n\nconsole.log($ripple);\n",
    });

    await expectFailure(
      await failure(dir, 'use.ts'),
      CODE.PART_REFERENCE,
      join(dir, 'use.ts'),
      '$ripple);',
    );
  });

  it.each([
    ['export * from', "export * from './ripple.ts';\n", 'export * from'],
    ['export * as', "export * as ripple from './ripple.ts';\n", 'export * as'],
  ])(
    "should fail at a part's module re-exported with %s",
    async (_, index, at) => {
      const dir = await tree({ ...RIPPLE, 'index.ts': index });

      await expectFailure(
        await failure(dir, 'index.ts'),
        CODE.PART_REFERENCE,
        join(dir, 'index.ts'),
        at,
      );
    },
  );

  it("should fail at a namespace of a part's module read whole", async () => {
    const dir = await tree({
      ...RIPPLE,
      'use.ts': "import * as r from './ripple.ts';\n\nconsole.log(r);\n",
    });

    await expectFailure(
      await failure(dir, 'use.ts'),
      CODE.PART_REFERENCE,
      join(dir, 'use.ts'),
      'r);',
    );
  });

  it("should fail at a descriptor from another package's built JavaScript", async () => {
    const dir = await tree({
      'other/package.json': '{ "name": "other", "type": "module" }\n',
      'other/ripple.js': `${IMPORTS}import template from './ripple.tpl.html';\n\nexport const $ripple = definePart('ripple', template);\n`,
      'other/ripple.tpl.html': '<div class="ripple"></div>\n',
      'host.tpl.html': '<button><!--#ripple--></button>\n',
      'host.ts': classModule(
        '$ripple',
        "import { $ripple } from './other/ripple.js';\n",
      ),
    });

    await expectFailure(
      await failure(dir, 'host.ts'),
      CODE.PART_UNRESOLVED,
      join(dir, 'host.ts'),
      '$ripple)',
    );
  });
});
