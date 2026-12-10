import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import type { FormatConfig } from 'oxfmt';
import { beforeAll, describe, expect, it } from 'vitest';
import { checkMdxSnippets, readFormatConfig } from './mdx-snippets.ts';

const root = fileURLToPath(new URL('../', import.meta.url));

let config: FormatConfig;

beforeAll(async () => {
  config = await readFormatConfig(root);
});

describe('checkMdxSnippets', () => {
  it('should refuse a snippet whose blank line a CSS comment and rule follow', async () => {
    const path = fileURLToPath(
      new URL('fixtures/mdx-snippets/blank-line.mdx', import.meta.url),
    );

    expect(
      await checkMdxSnippets(path, await readFile(path, 'utf8'), config),
    ).toEqual([{ name: 'cssSnippet', line: 1 }]);
  });

  it('should refuse a snippet that the formatter has already joined to the next export', async () => {
    const source =
      'export const morphSnippet = `.a {\n  color: red;\n}\n\n.b { color: blue; }`; export const overrideSnippet = `:root { --x: 0; }`;\n';

    expect(await checkMdxSnippets('page.mdx', source, config)).toEqual([
      { name: 'morphSnippet', line: 1 },
      { name: 'overrideSnippet', line: 5 },
    ]);
  });

  it('should read a snippet past an escaped backtick', async () => {
    const source =
      'export const scriptSnippet = `el.textContent = \\`results\\`;\n\nel.hidden = false;`;\nexport const nextExport = 0;\n';

    expect(await checkMdxSnippets('page.mdx', source, config)).toEqual([
      { name: 'scriptSnippet', line: 1 },
    ]);
  });

  it('should pass multi-line snippets without a blank line', async () => {
    const source =
      'export const morphSnippet = `.a {\n  color: red;\n}\n.b {\n  color: blue;\n}`;\nexport const scriptSnippet = `el.textContent = \\`results\\`;`;\n\n# Page\n';

    expect(await checkMdxSnippets('page.mdx', source, config)).toEqual([]);
  });

  it('should refuse a snippet without a semicolon that is the last export', async () => {
    const source =
      'export const cssSnippet = `a {\n  color: red;\n}\n\n/* A comment. */\nb {\n  color: blue;\n}`\n\n# Page\n';

    expect(await checkMdxSnippets('page.mdx', source, config)).toEqual([
      { name: 'cssSnippet', line: 1 },
    ]);
  });

  it('should refuse a tagged snippet', async () => {
    const source =
      'export const cssSnippet = String.raw`a {\n  color: red;\n}\n\n/* A comment. */\nb {\n  color: blue;\n}`;\nexport const nextExport = 0;\n';

    expect(await checkMdxSnippets('page.mdx', source, config)).toEqual([
      { name: 'cssSnippet', line: 1 },
    ]);
  });

  it('should refuse a snippet on the line after its name', async () => {
    const source =
      '# Page\n\nexport const cssSnippet =\n  `a {\n  color: red;\n}\n\n/* A comment. */\nb {\n  color: blue;\n}`;\nexport const nextExport = 0;\n';

    expect(await checkMdxSnippets('page.mdx', source, config)).toEqual([
      { name: 'cssSnippet', line: 3 },
    ]);
  });

  it('should refuse a snippet past a substitution that holds a template literal', async () => {
    const source =
      'export const jsSnippet = `el.title = $' +
      '{`x`};\n\n/* A comment. */\nel.hidden = false;`;\nexport const nextExport = 0;\n';

    expect(await checkMdxSnippets('page.mdx', source, config)).toEqual([
      { name: 'jsSnippet', line: 1 },
    ]);
  });

  it('should refuse an ESM block that does not parse', async () => {
    const source =
      'export const cssSnippet = `a {\n  color: red;\n}\n\n/_ A comment. _/ b { color: blue; }` export const nextExport = 0;\n\n# Page\n';

    expect(await checkMdxSnippets('page.mdx', source, config)).toEqual([
      { name: null, line: 1 },
    ]);
  });

  it('should pass an export whose value is JSX beside a healthy snippet', async () => {
    const source =
      "import { Meta } from '@storybook/addon-docs/blocks';\n\nexport const icon = <span>add</span>;\nexport const cssSnippet = `a {\n  color: red;\n}`;\n\n# Page\n";

    expect(await checkMdxSnippets('page.mdx', source, config)).toEqual([]);
  });

  it('should refuse a snippet beside an export whose value is JSX', async () => {
    const source =
      'export const icon = <span>add</span>;\nexport const cssSnippet = `a {\n  color: red;\n}\n\n/* A comment. */\nb {\n  color: blue;\n}`;\nexport const nextExport = 0;\n';

    expect(await checkMdxSnippets('page.mdx', source, config)).toEqual([
      { name: 'cssSnippet', line: 2 },
    ]);
  });

  it('should pass a snippet without a semicolon or a blank line', async () => {
    const source =
      'export const cssSnippet = `a {\n  color: red;\n}`\n\n# Page\n';

    expect(await checkMdxSnippets('page.mdx', source, config)).toEqual([]);
  });

  it('should pass a tagged snippet and a nested substitution without a blank line', async () => {
    const source =
      'export const taggedSnippet = String.raw`a {\n  color: red;\n}`;\nexport const nestedSnippet = `el.title = $' +
      '{`x`};\nel.hidden = false;`;\n\n# Page\n';

    expect(await checkMdxSnippets('page.mdx', source, config)).toEqual([]);
  });

  it('should not read an export in a fenced code block', async () => {
    const source =
      '# Page\n\n```js\nexport default {\n```\n\nexport const cssSnippet = `a {\n  color: red;\n}`;\n';

    expect(await checkMdxSnippets('page.mdx', source, config)).toEqual([]);
  });
});
