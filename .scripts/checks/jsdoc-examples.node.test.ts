import { execFile } from 'node:child_process';
import { mkdir, mkdtemp, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { checkJSDocExamples } from './jsdoc-examples.ts';

const PATH = 'packages/a/src/spring.ts';

const SPRING = `export class Spring {
  to(target: number): void {}
}
`;

// Each check runs TypeScript, which can take longer than Vitest's 5 s when the
// machine is busy.
vi.setConfig({ testTimeout: 60_000 });

let root: string;

async function writeSource(source: string, path = PATH): Promise<void> {
  await mkdir(dirname(join(root, path)), { recursive: true });
  await writeFile(join(root, path), source);
}

/** A class whose JSDoc has the block at its third line, after a paragraph. */
const document = (block: string, declaration = SPRING): string =>
  `/**
 * Moves a property.
${block
  .split('\n')
  .map((line) => ` * ${line}`)
  .join('\n')}
 */
${declaration}`;

const fence = (language: string, code: string): string =>
  `\`\`\`${language}\n${code}\n\`\`\``;

beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), 'jsdoc-examples-'));
});

afterEach(async () => {
  await rm(root, { recursive: true, force: true });
});

describe('checkJSDocExamples', () => {
  it('should accept an example that uses the exports of its module', async () => {
    await writeSource(document(fence('ts', 'new Spring().to(1);')));

    expect(await checkJSDocExamples(root)).toEqual([]);
  });

  it('should report a misspelled member at its line', async () => {
    await writeSource(
      document(fence('ts', 'const spring = new Spring();\n\nspring.too(1);')),
    );

    expect(await checkJSDocExamples(root)).toEqual([
      {
        path: PATH,
        line: 6,
        message: expect.stringContaining("'too' does not exist"),
      },
    ]);
  });

  it('should report a misspelled name', async () => {
    await writeSource(document(fence('ts', 'new Sprng().to(1);')));

    expect(await checkJSDocExamples(root)).toEqual([
      {
        path: PATH,
        line: 4,
        message: expect.stringContaining("Cannot find name 'Sprng'"),
      },
    ]);
  });

  it('should report a name with no declaration and no type', async () => {
    await writeSource(document(fence('ts', 'pressed.to(1);')));

    expect(await checkJSDocExamples(root)).toEqual([
      {
        path: PATH,
        line: 4,
        message: expect.stringContaining("Cannot find name 'pressed'"),
      },
    ]);
  });

  it("should accept names whose types are on the fence's line", async () => {
    await writeSource(
      document(
        fence(
          'ts given pressed: Spring, sizes: Map<string, number>',
          "pressed.to(sizes.get('a') ?? 0);",
        ),
      ),
    );

    expect(await checkJSDocExamples(root)).toEqual([]);
  });

  it("should report a wrong type on the fence's line at that line", async () => {
    await writeSource(
      document(fence('ts given pressed: Sprng', 'pressed.to(1);')),
    );

    expect(await checkJSDocExamples(root)).toEqual([
      {
        path: PATH,
        line: 3,
        message: expect.stringContaining("Cannot find name 'Sprng'"),
      },
    ]);
  });

  it('should check a ts block with the strict settings', async () => {
    await writeSource(
      document(fence('ts', "document.getElementById('a').focus();")),
    );

    expect(await checkJSDocExamples(root)).toEqual([
      {
        path: PATH,
        line: 4,
        message: expect.stringContaining("possibly 'null'"),
      },
    ]);
  });

  it('should accept an example that imports a name which its module exports', async () => {
    await writeSource(
      document(
        fence(
          'ts',
          "import { Spring } from './spring.ts';\nnew Spring().to(1);",
        ),
      ),
    );

    expect(await checkJSDocExamples(root)).toEqual([]);
  });

  it('should check a tsx block', async () => {
    // The types of the elements come from React.
    await symlink(
      resolve(import.meta.dirname, '../../node_modules'),
      join(root, 'node_modules'),
    );
    await writeSource(
      document(
        fence(
          'tsx',
          'export const a = <a href="b" />;\nexport const b = <c />;',
        ),
      ),
    );

    expect(await checkJSDocExamples(root)).toEqual([
      { path: PATH, line: 5, message: expect.stringContaining("'c'") },
    ]);
  });

  it('should accept a js block that uses the result of getElementById', async () => {
    await writeSource(
      document(
        fence(
          'js',
          "const menu = document.getElementById('menu');\nmenu.togglePopover();",
        ),
      ),
    );

    expect(await checkJSDocExamples(root)).toEqual([]);
  });

  it('should report a misspelled member in a js block', async () => {
    await writeSource(
      document(
        fence(
          'js',
          "const menu = document.getElementById('menu');\nmenu.togglePopver();",
        ),
      ),
    );

    expect(await checkJSDocExamples(root)).toEqual([
      {
        path: PATH,
        line: 5,
        message: expect.stringContaining("'togglePopver' does not exist"),
      },
    ]);
  });

  it("should give a js block the default export for the fence's line alone", async () => {
    await writeSource(
      document(
        fence(
          'js given menu: Menu, sizes: Map<string, number>',
          "menu.open(sizes.get('a'));\nmenu.opn();\nnew Menu();",
        ),
        'export default class Menu {\n  open(size: number): void {}\n}\n',
      ),
    );

    expect(await checkJSDocExamples(root)).toMatchObject([
      { line: 5, message: expect.stringContaining("'opn' does not exist") },
      { line: 6, message: expect.stringContaining("'Menu' cannot be used") },
    ]);
  });

  it("should give each name on a js block's fence its type", async () => {
    await writeSource(
      document(
        fence(
          'js given left: Spring, right: Spring, dialog: HTMLDialogElement',
          'left.too(1);\nright.too(1);\ndialog.showModl();',
        ),
      ),
    );

    expect(await checkJSDocExamples(root)).toMatchObject([
      { line: 4, message: expect.stringContaining("'too' does not exist") },
      { line: 5, message: expect.stringContaining("'too' does not exist") },
      {
        line: 6,
        message: expect.stringContaining("'showModl' does not exist"),
      },
    ]);
  });

  it.each(['left: Sprng, right: Spring', 'left: Spring, right: Sprng'])(
    'should report the wrong type in a js block\'s list "%s"',
    async (given) => {
      await writeSource(document(fence(`js given ${given}`, 'right.to(1);')));

      expect(await checkJSDocExamples(root)).toMatchObject([
        {
          line: 3,
          message: expect.stringContaining("Cannot find name 'Sprng'"),
        },
      ]);
    },
  );

  it.each(['menu', 'menu, spring: Spring', 'spring: Spring, menu'])(
    'should report the name without a type in a js block\'s list "%s"',
    async (given) => {
      await writeSource(document(fence(`js given ${given}`, 'menu.open();')));

      expect(await checkJSDocExamples(root)).toMatchObject([{ line: 3 }]);
    },
  );

  it.each([
    [
      "a class that it doesn't export by name",
      'class Spring { to(target: number): void {} }\nexport { Spring as default };',
    ],
    ['a name that it exports too', `${SPRING}export { Spring as default };`],
    ["another module's default", "export { default } from './b.ts';"],
  ])(
    'should accept an example of a module whose default export is %s',
    async (_, declaration) => {
      await writeSource(
        `export default ${SPRING.slice('export '.length)}`,
        'packages/a/src/b.ts',
      );
      await writeSource(
        document(fence('ts', 'new Spring().to(1);'), declaration),
      );

      expect(await checkJSDocExamples(root)).toEqual([]);
    },
  );

  it.each(['html', 'css', 'text', ''])(
    'should not read a block of the language "%s"',
    async (language) => {
      await writeSource(document(fence(language, 'pressed.too(')));

      expect(await checkJSDocExamples(root)).toEqual([]);
    },
  );

  it('should read a block after one of another language', async () => {
    await writeSource(
      document(`${fence('html', '<b></b>')}\n${fence('ts', 'pressed.to(1);')}`),
    );

    expect(await checkJSDocExamples(root)).toMatchObject([{ line: 7 }]);
  });

  it('should report a block that has no closing fence', async () => {
    await writeSource(document('```ts\nnew Spring().to(1);'));

    expect(await checkJSDocExamples(root)).toContainEqual(
      expect.objectContaining({ line: 5 }),
    );
  });

  it("should read the JSDoc of a class's member and of a function's body", async () => {
    await writeSource(`export class Spring {
  /**
   * \`\`\`ts
   * member;
   * \`\`\`
   */
  to(): void {
    /**
     * \`\`\`ts
     * local;
     * \`\`\`
     */
    const a = 1;
  }
}
`);

    expect(await checkJSDocExamples(root)).toMatchObject([
      { line: 4 },
      { line: 10 },
    ]);
  });

  it('should report an example in a source that a changed export of another breaks', async () => {
    await writeSource(SPRING);
    await writeSource(
      document(
        fence('ts', 'createSpring().to(1);'),
        "import { Spring } from './spring.ts';\n\nexport const createSpring = (): Spring => new Spring();\n",
      ),
      'packages/a/src/create.ts',
    );
    const before = await checkJSDocExamples(root);
    await writeSource(SPRING.replace('to(', 'moveTo('));

    expect([before, await checkJSDocExamples(root)]).toEqual([
      [],
      [
        {
          path: 'packages/a/src/create.ts',
          line: 4,
          message: expect.stringContaining("'to' does not exist"),
        },
      ],
    ]);
  });
});

describe('the command', () => {
  it('should print an error with its place and exit with 1', async () => {
    await writeSource(document(fence('ts', 'pressed.to(1);')));

    expect(
      await new Promise((done) => {
        execFile(
          process.execPath,
          [resolve(import.meta.dirname, 'jsdoc-examples.ts'), root],
          (error, _, stderr) => {
            done({ code: error?.code, stderr });
          },
        );
      }),
    ).toEqual({ code: 1, stderr: expect.stringContaining(`${PATH}:4: `) });
  });
});
